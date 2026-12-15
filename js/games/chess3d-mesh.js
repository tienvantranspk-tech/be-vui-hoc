/* Đảo Cờ Vua 3D – phần 1: hình khối (quân cờ, bàn cờ, ngôi sao, cây cối trên đảo).
   Mọi hình đều do app tự tạo bằng toán khi mở lần đầu (không tải tệp mô hình nào), nên chơi được khi không có mạng.
   Đơn vị: 1 = một ô cờ. y hướng lên trên, chân quân cờ ở y = 0.
   Hai cách tạo khối:
     revolve – xoay một đường viền quanh trục đứng (như tiện gỗ): thân các quân cờ, cây, nấm…
     sdf     – nặn khối từ các hình tròn, hình hộp hòa vào nhau: đầu Mã, mũ Tượng, thánh giá của Vua, ngôi sao
   Mỗi đỉnh: vị trí (3 số thực) · hướng mặt (3 byte) · chất liệu (vàng, mắt, bờm) và độ tối ở khe (4 byte) = 20 byte. */
(function (App) {
  'use strict';
  const M = {};
  const STRIDE = 20;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ===== Chất liệu: [vàng, mắt, màu phụ] =====
  const BODY = [0, 0, 0], GOLD = [1, 0, 0], EYE = [0, 1, 0], ALT = [0, 0, 1];

  function Builder() {
    const pos = [], nor = [], mat = [], idx = [];
    const B = {
      vert(x, y, z, nx, ny, nz, m, ao) {
        pos.push(x, y, z);
        const l = Math.hypot(nx, ny, nz) || 1;
        nor.push(nx / l, ny / l, nz / l);
        mat.push(m[0], m[1], m[2], ao);
        return pos.length / 3 - 1;
      },
      tri(a, b, c) { idx.push(a, b, c); },
      quad(a, b, c, d) { idx.push(a, b, c, a, c, d); },
      done() {
        const n = pos.length / 3;
        const buf = new ArrayBuffer(n * STRIDE);
        const f = new Float32Array(buf), s8 = new Int8Array(buf), u8 = new Uint8Array(buf);
        let h = 0, r = 0;
        for (let i = 0; i < n; i++) {
          const o = i * 5, b = i * STRIDE;
          f[o] = pos[i * 3]; f[o + 1] = pos[i * 3 + 1]; f[o + 2] = pos[i * 3 + 2];
          for (let k = 0; k < 3; k++) s8[b + 12 + k] = Math.round(nor[i * 3 + k] * 127);
          for (let k = 0; k < 4; k++) u8[b + 16 + k] = Math.round(clamp(mat[i * 4 + k], 0, 1) * 255);
          h = Math.max(h, pos[i * 3 + 1]);
          r = Math.max(r, Math.hypot(pos[i * 3], pos[i * 3 + 2]));
        }
        return { vertices: buf, indices: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), verts: n, tris: idx.length / 3, height: h, radius: r };
      },
    };
    return B;
  }

  // ===== Đường viền để tiện =====
  // Danh sách từ chân lên đỉnh: [bán kính, cao, độ bo góc] · ['q', r1, y1, r, y] đường cong · ['mat', chất liệu] đổi chất liệu từ đây
  function outline(list) {
    const pts = [];
    let mat = BODY;
    for (const it of list) {
      if (it[0] === 'mat') { mat = it[1]; continue; }
      if (it[0] === 'q') {
        const p = pts[pts.length - 1];
        for (let k = 1; k <= 7; k++) {
          const t = k / 7, u = 1 - t;
          pts.push({ r: u * u * p.r + 2 * u * t * it[1] + t * t * it[3], y: u * u * p.y + 2 * u * t * it[2] + t * t * it[4], f: 0, mat });
        }
        continue;
      }
      if (it[0] === 'ball') { // nửa trên và dưới của quả cầu: tâm y, bán kính, góc bắt đầu
        const [, cy, rad, from] = it;
        for (let k = 0; k <= 14; k++) { const a = lerp(from, Math.PI / 2, k / 14); pts.push({ r: Math.max(0, Math.cos(a) * rad), y: cy + Math.sin(a) * rad, f: 0, mat }); }
        continue;
      }
      pts.push({ r: it[0], y: it[1], f: it[2] || 0, mat });
    }
    // Bo tròn góc
    const out = [];
    pts.forEach((p, i) => {
      const a = pts[i - 1], b = pts[i + 1];
      if (!p.f || !a || !b) { out.push(p); return; }
      const la = Math.hypot(a.r - p.r, a.y - p.y), lb = Math.hypot(b.r - p.r, b.y - p.y);
      const da = Math.min(p.f, la * 0.48), db = Math.min(p.f, lb * 0.48);
      const s = { r: p.r + ((a.r - p.r) / la) * da, y: p.y + ((a.y - p.y) / la) * da };
      const e = { r: p.r + ((b.r - p.r) / lb) * db, y: p.y + ((b.y - p.y) / lb) * db };
      for (let k = 0; k <= 3; k++) {
        const t = k / 3, u = 1 - t;
        out.push({ r: u * u * s.r + 2 * u * t * p.r + t * t * e.r, y: u * u * s.y + 2 * u * t * p.y + t * t * e.y, f: 0, mat: p.mat });
      }
    });
    return out;
  }
  // Khoảng cách từ điểm tới đường viền (âm nếu nằm trong khối): để tính độ tối ở các khe
  function outlineDist(pts, r, y) {
    let d = 1e9, inside = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const ex = b.r - a.r, ey = b.y - a.y, wx = r - a.r, wy = y - a.y;
      if (i < pts.length - 1) {
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
      }
      if ((a.y > y) !== (b.y > y) && r < ((b.r - a.r) * (y - a.y)) / (b.y - a.y) + a.r) inside = !inside;
    }
    return inside ? -d : d;
  }
  const AO_STEPS = [0.03, 0.08, 0.16, 0.28];
  const occlusion = (dist) => {
    let o = 0;
    AO_STEPS.forEach((h, k) => { o += Math.max(0, h - dist(h)) / h * [0.3, 0.28, 0.24, 0.18][k]; });
    return clamp(1 - o * 1.05, 0.12, 1);
  };

  // wave(góc, bán kính, cao) → [bán kính, cao]: làm gợn sóng (vành mũ Hậu)
  function revolve(B, list, seg, { wave, from = 0, to = Math.PI * 2, caps = false } = {}) {
    const pts = outline(list);
    // Hướng mặt của từng đoạn; hai đoạn gặp nhau êm thì trộn hướng, gặp nhau gắt thì tách đỉnh (giữ cạnh sắc)
    const seg2 = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dr = pts[i + 1].r - pts[i].r, dy = pts[i + 1].y - pts[i].y, l = Math.hypot(dr, dy);
      seg2.push(l < 1e-6 ? null : [dy / l, -dr / l]);
    }
    const ring = (p, n, mat) => {
      const ao = occlusion((h) => Math.min(outlineDist(pts, Math.abs(p.r + n[0] * h), p.y + n[1] * h), from === 0 && to > 6 ? p.y + n[1] * h + 0.015 : 1));
      const ids = [];
      for (let s = 0; s <= seg; s++) {
        const a = lerp(from, to, s / seg), c = Math.cos(a), k = Math.sin(a);
        let r = p.r, y = p.y, nr = n[0], ny = n[1], nt = 0;
        if (wave) {
          [r, y] = wave(a, p.r, p.y);
          const y2 = wave(a + 0.02, p.r, p.y)[1];
          nt = r > 0.01 ? -((y2 - y) / (0.02 * r)) * Math.max(0, n[1]) * 0.8 : 0;
        }
        ids.push(B.vert(r * c, y, r * k, nr * c - nt * k, ny, nr * k + nt * c, mat, ao));
      }
      return ids;
    };
    for (let i = 0; i < pts.length - 1; i++) {
      const n = seg2[i];
      if (!n) continue;
      const near = (m) => m && m[0] * n[0] + m[1] * n[1] > 0.72;
      const mix = (m) => (near(m) ? [(n[0] + m[0]) / 2, (n[1] + m[1]) / 2] : n);
      const a = ring(pts[i], mix(seg2[i - 1]), pts[i + 1].mat), b = ring(pts[i + 1], mix(seg2[i + 1]), pts[i + 1].mat);
      for (let s = 0; s < seg; s++) {
        if (pts[i].r > 1e-5) B.tri(a[s], b[s], a[s + 1]);
        if (pts[i + 1].r > 1e-5) B.tri(a[s + 1], b[s], b[s + 1]);
      }
    }
    if (caps) { // bịt hai đầu (khối chỉ xoay một phần, như lỗ châu mai của Xe)
      for (const [a, sgn] of [[from, 1], [to, -1]]) {
        const c = Math.cos(a), k = Math.sin(a), n = [k * sgn, 0, -c * sgn];
        const ids = pts.map((p) => B.vert(p.r * c, p.y, p.r * k, n[0], 0, n[2], p.mat, 0.8));
        const mid = pts.reduce((m, p) => [m[0] + p.r / pts.length, m[1] + p.y / pts.length], [0, 0]);
        const m = B.vert(mid[0] * c, mid[1], mid[0] * k, n[0], 0, n[2], pts[0].mat, 0.8);
        for (let i = 0; i < ids.length; i++) { const j = (i + 1) % ids.length; if (sgn > 0) B.tri(m, ids[j], ids[i]); else B.tri(m, ids[i], ids[j]); }
      }
    }
  }

  // ===== Nặn khối (hàm khoảng cách → lưới) =====
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z); // nhanh hơn Math.hypot nhiều lần
  const sphere = (x, y, z, cx, cy, cz, r) => len3(x - cx, y - cy, z - cz) - r;
  const ellipsoid = (x, y, z, cx, cy, cz, a, b, c) => {
    const px = (x - cx) / a, py = (y - cy) / b, pz = (z - cz) / c;
    const k0 = len3(px, py, pz), k1 = len3(px / a, py / b, pz / c);
    return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
  };
  // Thanh tròn đầu to đầu nhỏ từ A (bán kính ra) tới B (bán kính rb)
  const cone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => {
    const ex = bx - ax, ey = by - ay, ez = bz - az, wx = x - ax, wy = y - ay, wz = z - az;
    const t = clamp((wx * ex + wy * ey + wz * ez) / (ex * ex + ey * ey + ez * ez), 0, 1);
    return len3(wx - ex * t, wy - ey * t, wz - ez * t) - lerp(ra, rb, t);
  };

  // f(x,y,z): khoảng cách · matOf(x,y,z): chất liệu · place(điểm) để đặt khối vào đúng chỗ
  function sdf(B, f, lo, hi, cell, matOf = () => BODY, place = null) {
    const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
    const v = new Float32Array(nx * ny * nz);
    const at = (i, j, k) => i + nx * (j + ny * k);
    // Chia thành khối 4 × 4 × 4 ô: khối nằm xa mặt thì khỏi tính từng điểm (nhanh hơn nhiều lần)
    const S = 4, far = cell * S * 1.45;
    for (let K = 0; K < nz; K += S) for (let J = 0; J < ny; J += S) for (let I = 0; I < nx; I += S) {
      const d = f(lo[0] + (I + 1.5) * cell, lo[1] + (J + 1.5) * cell, lo[2] + (K + 1.5) * cell);
      const skip = Math.abs(d) > far;
      for (let k = K; k < Math.min(nz, K + S); k++) for (let j = J; j < Math.min(ny, J + S); j++) for (let i = I; i < Math.min(nx, I + S); i++) {
        v[at(i, j, k)] = skip ? d : f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
      }
    }
    const id = new Int32Array(nx * ny * nz).fill(-1);
    const E = cell * 0.35;
    const grad = (x, y, z) => {
      const gx = f(x + E, y, z) - f(x - E, y, z), gy = f(x, y + E, z) - f(x, y - E, z), gz = f(x, y, z + E) - f(x, y, z - E);
      const l = len3(gx, gy, gz) || 1;
      return [gx / l, gy / l, gz / l, l / (2 * E)];
    };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      // Điểm giữa các chỗ mặt khối cắt cạnh ô lưới
      let sx = 0, sy = 0, sz = 0, n = 0;
      const c = [];
      for (let q = 0; q < 8; q++) c.push(v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
      let mask = 0;
      c.forEach((d, q) => { if (d < 0) mask |= 1 << q; });
      if (mask === 0 || mask === 255) continue;
      for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) {
        if (q & b) continue;
        const d0 = c[q], d1 = c[q | b];
        if ((d0 < 0) === (d1 < 0)) continue;
        const t = d0 / (d0 - d1);
        sx += (q & 1) + (b === 1 ? t : 0); sy += ((q >> 1) & 1) + (b === 2 ? t : 0); sz += (q >> 2) + (b === 4 ? t : 0);
        n++;
      }
      let x = lo[0] + (i + sx / n) * cell, y = lo[1] + (j + sy / n) * cell, z = lo[2] + (k + sz / n) * cell;
      // Kéo điểm về sát mặt khối cho mịn
      for (let it = 0; it < 2; it++) {
        const g = grad(x, y, z), d = clamp(f(x, y, z) / Math.max(g[3], 0.5), -cell, cell) * 0.9;
        x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
      }
      const g = grad(x, y, z);
      const ao = occlusion((h) => f(x + g[0] * h, y + g[1] * h, z + g[2] * h));
      const p = place ? place(x, y, z, g) : [x, y, z, g[0], g[1], g[2]];
      id[at(i, j, k)] = B.vert(p[0], p[1], p[2], p[3], p[4], p[5], matOf(x, y, z), ao);
    }
    const face = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) B.quad(a, d, c, b); else B.quad(a, b, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s = v[at(i, j, k)] < 0;
      if (s !== v[at(i + 1, j, k)] < 0) face(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
      if (s !== v[at(i, j + 1, k)] < 0) face(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
      if (s !== v[at(i, j, k + 1)] < 0) face(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
    }
  }

  // ===== Quân cờ: lùn, mập như đồ chơi để bé dễ nhận và không che ô phía sau =====
  // Chân đế chung, có một vòng vàng (s: cỡ)
  const foot = (s) => [[0, 0], [0.365 * s, 0, 0.02], [0.395 * s, 0.035, 0.03], [0.385 * s, 0.1, 0.035], [0.325 * s, 0.125, 0.012],
    ['mat', GOLD], [0.348 * s, 0.14, 0.016], [0.348 * s, 0.166, 0.016], [0.315 * s, 0.18, 0.01], ['mat', BODY]];

  const PIECES = {
    p(B, q) {
      revolve(B, [...foot(0.84), [0.245, 0.19, 0.02], ['q', 0.125, 0.27, 0.115, 0.43], ['mat', GOLD], [0.185, 0.45, 0.018], [0.185, 0.483, 0.018], [0.1, 0.5, 0.01], ['mat', BODY],
        ['ball', 0.635, 0.168, -0.92]], q.seg);
    },
    r(B, q) {
      revolve(B, [...foot(0.96), [0.285, 0.195, 0.02], ['q', 0.215, 0.27, 0.2, 0.54], [0.205, 0.565, 0.02], ['mat', GOLD], [0.262, 0.585, 0.018], [0.262, 0.617, 0.018], [0.25, 0.63, 0.01], ['mat', BODY],
        [0.292, 0.66, 0.03], [0.292, 0.76, 0.012], [0.2, 0.765, 0.01], [0.195, 0.69, 0.03], [0, 0.68]], q.seg);
      const n = 6, gap = 0.2;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2, w = Math.PI / n - gap;
        revolve(B, [[0.2, 0.745], [0.292, 0.745], [0.292, 0.9, 0.022], [0.2, 0.9, 0.022], [0.2, 0.745]], Math.max(3, q.seg >> 3), { from: a - w, to: a + w, caps: true });
      }
    },
    b(B, q) {
      revolve(B, [...foot(0.92), [0.265, 0.195, 0.02], ['q', 0.135, 0.3, 0.112, 0.56], ['mat', GOLD], [0.195, 0.58, 0.018], [0.195, 0.612, 0.018], [0.13, 0.63, 0.01], ['mat', BODY], [0.13, 0.66, 0.02], [0, 0.67]], q.seg);
      // Mũ nhọn có rãnh cắt chéo
      const slot = (x, y) => Math.abs((x * 0.82 + (y - 0.93) * 0.57)) - 0.023;
      const hat = (x, y, z) => {
        const all = smin(ellipsoid(x, y, z, 0, 0.815, 0, 0.205, 0.185, 0.205), cone(x, y, z, 0, 0.88, 0, 0, 1.13, 0, 0.155, 0.03), 0.06);
        return smax(all, -Math.max(slot(x, y), -(x + 0.015)), 0.012);
      };
      sdf(B, hat, [-0.25, 0.58, -0.25], [0.25, 1.2, 0.25], q.cell * 0.9);
      sdf(B, (x, y, z) => sphere(x, y, z, 0, 1.18, 0, 0.056), [-0.08, 1.1, -0.08], [0.08, 1.26, 0.08], q.cell, () => GOLD);
    },
    q(B, q) {
      const N = 8;
      const tip = (a) => 0.5 + 0.5 * Math.cos(a * N);
      revolve(B, [...foot(1), [0.29, 0.195, 0.02], ['q', 0.145, 0.32, 0.122, 0.66], ['mat', GOLD], [0.215, 0.685, 0.018], [0.215, 0.72, 0.018], [0.14, 0.74, 0.01], ['mat', BODY],
        [0.15, 0.775, 0.02], ['q', 0.18, 0.93, 0.262, 1.05], [0.225, 1.055, 0.008], ['q', 0.185, 1.0, 0.175, 0.985], ['q', 0.14, 1.07, 0, 1.1]], q.seg, {
        wave: (a, r, y) => { const w = clamp((y - 0.95) / 0.1, 0, 1) * clamp((r - 0.19) / 0.03, 0, 1); return [r + 0.012 * w * tip(a), y + w * (tip(a) * 0.075 - 0.02)]; },
      });
      // Các hạt ngọc trên vành mũ và viên ngọc lớn ở giữa
      for (let k = 0; k < N; k++) {
        const a = (k / N) * Math.PI * 2, cx = Math.cos(a) * 0.262, cz = Math.sin(a) * 0.262;
        ball(B, cx, 1.122, cz, 0.034, q.seg >> 2, GOLD);
      }
      ball(B, 0, 1.15, 0, 0.072, q.seg >> 1, GOLD);
    },
    k(B, q) {
      revolve(B, [...foot(1.04), [0.3, 0.195, 0.02], ['q', 0.16, 0.34, 0.138, 0.72], ['mat', GOLD], [0.232, 0.745, 0.018], [0.232, 0.78, 0.018], [0.155, 0.8, 0.01], ['mat', BODY],
        [0.165, 0.835, 0.02], ['q', 0.19, 0.98, 0.258, 1.08], [0.262, 1.12, 0.02], ['mat', GOLD], [0.245, 1.135, 0.01], [0.2, 1.14, 0.01], ['mat', ALT], ['q', 0.17, 1.215, 0.045, 1.235], ['mat', GOLD], [0.045, 1.26, 0.01], [0, 1.265]], q.seg);
      // Thánh giá loe bốn cánh
      const box = (x, y, hx, hy) => { const dx = Math.abs(x) - hx, dy = Math.abs(y) - hy; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0); };
      const cross = (x, y, z) => {
        const Y = y - 1.37;
        const a = box(x, Y, 0.028 + Math.abs(Y) * 0.3, 0.115), b = box(x, Y, 0.1, 0.028 + Math.abs(x) * 0.3);
        return smax(Math.min(a, b) * 0.9 - 0.004, Math.abs(z) - 0.036, 0.022);
      };
      sdf(B, cross, [-0.15, 1.22, -0.07], [0.15, 1.52, 0.07], q.cell * 0.72, () => GOLD);
    },
    n(B, q) {
      revolve(B, [...foot(0.96), [0.29, 0.195, 0.02], [0.28, 0.225, 0.02], [0.22, 0.25, 0.02], [0, 0.27]], q.seg);
      // Đầu ngựa nhìn về phía +x
      const MANE = [[0.035, 0.985, 0.05], [-0.06, 1.0, 0.062], [-0.145, 0.955, 0.066], [-0.205, 0.875, 0.068], [-0.24, 0.775, 0.07], [-0.255, 0.665, 0.072], [-0.255, 0.55, 0.072], [-0.24, 0.44, 0.068], [-0.215, 0.345, 0.06]];
      const maneD = (x, y, z) => {
        let d = 9;
        for (const m of MANE) { const cx = m[0], cy = m[1], r = m[2]; d = smin(d, ellipsoid(x, y, z, cx, cy, 0, r, r * 0.98, r * 0.92), 0.016); }
        return d;
      };
      const head = (x, y, z0) => {
        const z = Math.abs(z0);
        let d = cone(x, y, z * 1.18, 0.0, 0.24, 0, -0.085, 0.72, 0, 0.225, 0.155); // cổ
        d = smin(d, ellipsoid(x, y, z, 0.1, 0.36, 0, 0.165, 0.17, 0.165), 0.12);      // ngực
        let h = cone(x, y, z * 1.06, -0.02, 0.8, 0, 0.235, 0.66, 0, 0.148, 0.09);      // đầu
        h = smin(h, ellipsoid(x, y, z, 0.285, 0.625, 0, 0.1, 0.088, 0.094), 0.06);     // mõm
        h = smin(h, ellipsoid(x, y, z, 0.0, 0.755, 0, 0.125, 0.13, 0.142), 0.06);      // má
        h = smin(h, ellipsoid(x, y, z, 0.085, 0.865, 0.072, 0.06, 0.034, 0.045), 0.04); // gờ trán
        d = smin(d, h, 0.075);
        d = smin(d, cone(x, y, z, -0.04, 0.9, 0.078, -0.015, 1.06, 0.098, 0.05, 0.012), 0.025); // tai
        d = smax(d, -cone(x, y, z, 0.0, 0.94, 0.092, 0.02, 1.05, 0.112, 0.02, 0.004), 0.012);  // lòng tai
        d = smax(d, -ellipsoid(x, y, z, 0.362, 0.655, 0.048, 0.024, 0.018, 0.02), 0.014);        // lỗ mũi
        d = smax(d, -cone(x, y, z * 0.2, 0.43, 0.582, 0, 0.215, 0.6, 0, 0.009, 0.006), 0.012);  // miệng
        return d;
      };
      const eye = (x, y, z) => sphere(x, y, Math.abs(z), 0.092, 0.805, 0.118, 0.036);
      const all = (x, y, z) => Math.min(smin(head(x, y, z), maneD(x, y, z), 0.014), eye(x, y, z));
      sdf(B, all, [-0.36, 0.2, -0.26], [0.42, 1.12, 0.26], q.cell * 1.05, (x, y, z) => {
        const h = head(x, y, z), m = maneD(x, y, z), e = eye(x, y, z);
        if (e < h + 0.002 && e < m) return EYE;
        return m < h ? ALT : BODY;
      });
    },
  };
  function ball(B, x, y, z, r, seg, mat) {
    const S = Math.max(8, seg), R = Math.max(5, seg >> 1);
    const rows = [];
    for (let j = 0; j <= R; j++) {
      const a = -Math.PI / 2 + (j / R) * Math.PI, row = [];
      for (let i = 0; i <= S; i++) {
        const b = (i / S) * Math.PI * 2, nx = Math.cos(a) * Math.cos(b), ny = Math.sin(a), nz = Math.cos(a) * Math.sin(b);
        row.push(B.vert(x + nx * r, y + ny * r, z + nz * r, nx, ny, nz, mat, 0.72 + 0.28 * (ny * 0.5 + 0.5)));
      }
      rows.push(row);
    }
    for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) B.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
  }

  // q: { seg: số múi của khối tiện, cell: cỡ ô lưới khi nặn } – bản nhẹ dùng cho bóng đổ và hình phản chiếu
  const FULL = { seg: 36, cell: 0.0175 }, LITE = { seg: 18, cell: 0.036 };
  M.piece = (t, lite) => { const B = Builder(); PIECES[t](B, lite ? LITE : FULL); return B.done(); };

  // ===== Ngôi sao năm cánh phồng (bài "ăn sao") =====
  M.star = function () {
    const B = Builder();
    const K1 = [0.809016994, -0.587785252], K2 = [-0.809016994, -0.587785252];
    const star2 = (x, y, r, rf) => { // khoảng cách tới ngôi sao phẳng
      x = Math.abs(x);
      let d = 2 * Math.max(K1[0] * x + K1[1] * y, 0); x -= d * K1[0]; y -= d * K1[1];
      d = 2 * Math.max(K2[0] * x + K2[1] * y, 0); x -= d * K2[0]; y -= d * K2[1];
      x = Math.abs(x); y -= r;
      const bx = rf * 0.587785252, by = rf * 0.809016994 - 1;
      const h = clamp((x * bx + y * by) / (bx * bx + by * by), 0, r);
      return Math.hypot(x - bx * h, y - by * h) * Math.sign(y * bx - x * by);
    };
    sdf(B, (x, y, z) => smax(star2(x, y, 0.235, 0.52) - 0.03, Math.abs(z) - 0.075 + Math.max(0, star2(x, y, 0.235, 0.52) + 0.12) * 0.35, 0.07), [-0.34, -0.32, -0.14], [0.34, 0.34, 0.14], 0.02, () => GOLD);
    return B.done();
  };

  // ===== Mặt bàn cờ: tấm gỗ vuông bo góc, half = nửa cạnh, dày h =====
  M.board = function (half, h, corner = 0.28) {
    const B = Builder();
    const n = 8, ring = [];
    for (let c = 0; c < 4; c++) {
      const cx = (c === 0 || c === 3 ? 1 : -1) * (half - corner), cz = (c < 2 ? 1 : -1) * (half - corner);
      for (let k = 0; k <= n; k++) { const a = (c + k / n) * (Math.PI / 2); ring.push([cx, cz, Math.cos(a), Math.sin(a)]); }
    }
    const prof = [];
    for (let k = 0; k <= 5; k++) { const a = (k / 5) * (Math.PI / 2); prof.push([-0.1 + Math.sin(a) * 0.1, -0.1 + Math.cos(a) * 0.1, Math.sin(a), Math.cos(a)]); }
    prof.push([0, -h * 0.62, 1, 0], [-0.04, -h * 0.66, 0.5, -0.5], [0.07, -h * 0.74, 0.8, 0.5], [0.09, -h, 1, 0]);
    const rows = prof.map(([o, y, no, ny], j) => ring.map(([cx, cz, nx, nz]) => B.vert(cx + nx * (corner + o), y, cz + nz * (corner + o), nx * no, ny, nz * no, BODY, j < 7 ? 1 : 0.65)));
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < ring.length; i++) { const k = (i + 1) % ring.length; B.quad(rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]); }
    const mid = B.vert(0, 0, 0, 0, 1, 0, BODY, 1);
    for (let i = 0; i < ring.length; i++) B.tri(mid, rows[0][(i + 1) % ring.length], rows[0][i]);
    return B.done();
  };

  // ===== Đồ vật trên đảo =====
  // Cây thông: ALT = thân gỗ · Cây tròn · Đá · Nấm · Thuyền buồm · Cá · Bướm (một cánh)
  const PROPS = {
    pine(B) {
      revolve(B, [['mat', ALT], [0, 0], [0.12, 0], [0.09, 0.4], [0, 0.42]], 10);
      [[0.62, 0.3, 0.6], [0.5, 0.68, 0.56], [0.36, 1.04, 0.56]].forEach(([r, y, h]) => revolve(B, [[0, y + 0.06], [r * 0.86, y, 0.05], [r, y + 0.05, 0.05], [r * 0.42, y + h * 0.52, 0.1], [0, y + h]], 14, { wave: (a, rr, yy) => [rr * (1 + 0.06 * Math.sin(a * 5 + y * 9)), yy] }));
    },
    tree(B) {
      revolve(B, [['mat', ALT], [0, 0], [0.13, 0], [0.085, 0.3], [0.1, 0.7], [0, 0.72]], 10);
      const f = (x, y, z) => smin(smin(sphere(x, y, z, 0, 1.0, 0, 0.46), sphere(x, y, z, 0.3, 0.84, 0.12, 0.3), 0.12), smin(sphere(x, y, z, -0.28, 0.86, -0.1, 0.32), sphere(x, y, z, 0.04, 0.82, -0.3, 0.28), 0.12), 0.12);
      sdf(B, f, [-0.75, 0.45, -0.75], [0.75, 1.6, 0.75], 0.085);
    },
    bush(B) {
      const f = (x, y, z) => smax(smin(smin(sphere(x, y, z, 0, 0.14, 0, 0.3), sphere(x, y, z, 0.26, 0.08, 0.06, 0.22), 0.08), sphere(x, y, z, -0.24, 0.1, 0.04, 0.24), 0.08), -y, 0.03);
      sdf(B, f, [-0.58, -0.08, -0.42], [0.58, 0.54, 0.42], 0.06);
    },
    rock(B) {
      const f = (x, y, z) => smax(smax(ellipsoid(x, y, z, 0, 0.05, 0, 0.36, 0.3, 0.3), x * 0.55 + y * 0.8 - 0.22, 0.04), -x * 0.7 + y * 0.6 + z * 0.4 - 0.25, 0.04);
      sdf(B, f, [-0.42, -0.1, -0.38], [0.42, 0.42, 0.38], 0.05);
    },
    mushroom(B) {
      revolve(B, [['mat', ALT], [0, 0], [0.07, 0], [0.055, 0.16], [0.06, 0.2], ['mat', BODY], [0.17, 0.18, 0.02], ['q', 0.17, 0.36, 0, 0.37]], 16);
      [[0.4, 0.24], [2.4, 0.26], [4.4, 0.23], [1.4, 0.32]].forEach(([a, y]) => { const r = y > 0.3 ? 0.085 : 0.142; ball(B, Math.cos(a) * r, y + 0.015, Math.sin(a) * r, 0.028, 8, ALT); });
    },
    flower(B) {
      revolve(B, [['mat', EYE], [0, 0], [0.014, 0], [0.014, 0.16], [0, 0.165]], 6);
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ball(B, Math.cos(a) * 0.055, 0.175, Math.sin(a) * 0.055, 0.036, 8, BODY); }
      ball(B, 0, 0.19, 0, 0.032, 8, ALT);
    },
    boat(B) {
      const hull = (x, y, z) => { const w = 0.2 * (1 - Math.pow(Math.abs(x) / 0.56, 2.4)); return smax(smax(Math.abs(z) - Math.max(w, 0.01) * (0.75 + y * 1.6), Math.abs(y - 0.06) - 0.12, 0.03), -smax(smax(Math.abs(z) - Math.max(w - 0.05, 0), Math.abs(x) - 0.42, 0.02), -(y - 0.08), 0.02), 0.02); };
      sdf(B, hull, [-0.64, -0.12, -0.32], [0.64, 0.28, 0.32], 0.045, () => ALT);
      revolve(B, [['mat', ALT], [0, 0.1], [0.02, 0.1], [0.018, 1.06], [0, 1.07]], 8);
      // Hai cánh buồm căng gió
      const sail = (x0, x1, y0, y1, bulge) => {
        const N = 8;
        for (const s of [1, -1]) {
          const g = [];
          for (let j = 0; j <= N; j++) { g.push([]); for (let i = 0; i <= N; i++) { const t = j / N, u = (i / N) * (1 - t * 0.97), b = Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.15)) * bulge; g[j].push(B.vert(lerp(x0, x1, u), lerp(y0, y1, t), b, -0.2 * s, 0.1 * s, s, BODY, 1)); } }
          for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if ((s > 0) === (x1 > x0)) B.quad(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]); else B.quad(g[j][i], g[j + 1][i], g[j + 1][i + 1], g[j][i + 1]); }
        }
      };
      sail(0.04, 0.5, 0.24, 1.0, 0.12);
      sail(-0.04, -0.38, 0.24, 0.84, 0.1);
    },
    fish(B) {
      const f = (x, y, z) => {
        let d = ellipsoid(x, y, z, 0, 0, 0, 0.26, 0.13, 0.085);
        d = smin(d, smax(ellipsoid(x, y, z, -0.32, 0, 0, 0.13, 0.15, 0.03), x + 0.24, 0.02), 0.05);
        return smin(d, ellipsoid(x, y, z, -0.02, 0.14, 0, 0.1, 0.07, 0.018), 0.03);
      };
      const eye = (x, y, z) => sphere(x, y, Math.abs(z), 0.15, 0.03, 0.062, 0.028);
      sdf(B, (x, y, z) => Math.min(f(x, y, z), eye(x, y, z)), [-0.48, -0.2, -0.13], [0.32, 0.26, 0.13], 0.028, (x, y, z) => (eye(x, y, z) < f(x, y, z) ? EYE : x < -0.2 || y > 0.12 ? ALT : BODY));
    },
    wing(B) { // một cánh bướm, gốc cánh ở x = 0, xòe về phía +x
      const N = 10, shape = (a) => 0.2 * (0.62 + 0.38 * Math.sin(a * 3 + 0.4)) * Math.max(0, Math.cos(a)) ** 0.35;
      for (const s of [1, -1]) {
        const mid = B.vert(0.02, 0.002 * s, 0, 0, s, 0, ALT, 1), edge = [];
        for (let i = 0; i <= N; i++) { const a = lerp(-1.5, 1.5, i / N), r = shape(a); edge.push(B.vert(Math.cos(a) * r, 0.002 * s, -Math.sin(a) * r, 0, s, 0, BODY, 1)); }
        for (let i = 0; i < N; i++) { if (s > 0) B.tri(mid, edge[i], edge[i + 1]); else B.tri(mid, edge[i + 1], edge[i]); }
      }
    },
  };
  M.prop = (name) => { const B = Builder(); PROPS[name](B); return B.done(); };
  M.STRIDE = STRIDE;
  M.kit = { Builder, revolve, sdf, smin, smax, len3, sphere, ellipsoid, cone, ball, lerp, clamp, BODY, GOLD, EYE, ALT }; // Đảo Lập Trình 3D dùng chung (code3d-mesh.js)
  M.PIECES = Object.keys(PIECES);
  M.PROPS = Object.keys(PROPS);

  App.Chess3DMesh = M;
})(typeof window !== 'undefined' ? window.App : globalThis.App);
