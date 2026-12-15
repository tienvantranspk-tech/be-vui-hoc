/* Đảo Cờ Vua 3D – phần 3: sân khấu (máy quay, quân cờ "có hồn", hiệu ứng) và lớp View3D để js/games/chess-ui.js dùng thay bàn cờ 2D.
   View3D chỉ lo phần NHÌN: luật cờ, đáp án và thế cờ vẫn nằm ở chess-core.js và chess-ui.js.
   Chuyển động cho bé thích thú (sửa ở đây):
     TRAVEL  – mỗi loại quân có một kiểu đi riêng (Mã nhảy cao và lộn nhào, Hậu xoay tròn rắc sao, Tượng lướt, Xe lao ầm ầm…)
     ACT     – các động tác nhỏ: nhún nhảy, lắc đầu, run sợ, cúi chào, chồm lên…
     idle()  – thỉnh thoảng một quân tự làm trò; cá nhảy, thuyền chạy, bướm bay
     fling() – quân bị ăn văng ra biển, rơi tõm xuống nước rồi nổi bập bềnh
   Tiết kiệm pin: không có gì chuyển động nhanh thì vẽ khoảng 30 hình mỗi giây, bé không chạm 60 giây thì dừng hẳn. */
(function (App) {
  'use strict';
  const C = App.Chess;
  const E = App.Chess3DGL;
  const { h } = App.U;
  const { clamp } = App.U;
  const PI = Math.PI, TAU = PI * 2;
  const G = E.GROUND;
  const R = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const X = (i) => (i & 7) - 3.5, Z = (i) => (i >> 3) - 3.5;
  const HEIGHT = { p: 0.8, n: 1.07, b: 1.24, r: 0.9, q: 1.22, k: 1.49 };
  const ease = {
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t,
    back: (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2),
    bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
  };
  const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ===== Sân khấu dùng chung =====
  const S = {
    view: null, time: 0, parts: [], tweens: [], decals: [], raf: 0, last: 0, drawn: 0, touched: 0, flew: false,
    cam: { az: 0, el: 0.95, taz: 0, tel: 0.95, focus: 0, tfocus: 0, fx: 0, fz: 0, shake: 0 },
    state: new Uint8Array(8 * 24 * 4), cur: new Float32Array(64 * 12), aim: new Float32Array(64 * 12), stateDirty: true,
    ema: 0, samples: 0,
  };
  // Góc nhìn: nghiêng (mặc định) và từ trên cao (dễ chạm ô hơn)
  const EYES = { '3d': { el: 0.87, fov: 0.36 }, top: { el: 1.33, fov: 0.28 } };

  // Chạy một chuyển động: fn(t) với t từ 0 tới 1; trả về Promise khi xong (hoặc khi rời màn hình)
  function tween(dur, fn, { delay = 0, shadow = true } = {}) {
    return new Promise((resolve) => { S.tweens.push({ t: -delay, dur, fn, resolve, shadow }); wake(); });
  }
  const endAll = () => { const l = S.tweens; S.tweens = []; l.forEach((w) => w.resolve()); };

  // ---- Hạt nhỏ: kind 0 tia sáng · 1 pháo giấy · 2 sao · 3 giọt nước · 4 trái tim · 5 bụi ----
  const FUN = [[1, 0.42, 0.42], [1, 0.77, 0.19], [0.2, 0.77, 0.39], [0.24, 0.55, 1], [0.64, 0.35, 0.94], [1, 0.49, 0.71], [1, 0.62, 0.26]];
  function part(kind, x, y, z, o = {}) {
    if (S.parts.length >= E.NPART) return;
    const life = o.life || 0.8;
    S.parts.push({ kind, x, y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g == null ? 5 : o.g, drag: o.drag || 0, size: o.size || 0.12, grow: o.grow || 0, c: o.c || [1, 0.85, 0.4], a: o.a == null ? 1 : o.a, rot: o.rot == null ? R(0, TAU) : o.rot, vr: o.vr || 0, life, max: life, fade: o.fade || life * 0.5, floor: o.floor });
  }
  const FX = {
    dust(x, z, n = 8, y = 0.04) { for (let k = 0; k < n; k++) { const a = R(0, TAU), s = R(0.5, 1.3); part(5, x + Math.cos(a) * 0.3, y, z + Math.sin(a) * 0.3, { vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: R(0.2, 0.7), g: 0.6, drag: 3.5, size: R(0.16, 0.3), grow: 1.1, c: [0.98, 0.9, 0.76], a: 0.5, life: R(0.35, 0.6) }); } },
    sparkle(x, y, z, n = 16, c = [1, 0.82, 0.3]) { for (let k = 0; k < n; k++) { const a = R(0, TAU), b = R(-0.3, 1.2), s = R(1, 3); part(k % 3 ? 0 : 2, x, y, z, { vx: Math.cos(a) * Math.cos(b) * s, vy: Math.sin(b) * s + 0.8, vz: Math.sin(a) * Math.cos(b) * s, g: 3.4, drag: 1.6, size: k % 3 ? R(0.16, 0.34) : R(0.13, 0.22), c: k % 3 ? c : [1, 0.86, 0.25], vr: R(-5, 5), life: R(0.5, 0.95) }); } },
    confetti(n = 70) { for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1; part(k % 7 === 0 ? 2 : 1, s * R(3.6, 4.6), 0.1, R(-1, 4.2), { vx: -s * R(0.6, 3.6), vy: R(5, 9), vz: R(-2.4, 0.6), g: 6.4, drag: 0.8, size: R(0.13, 0.22), c: App.U.pick(FUN), vr: R(-7, 7), life: R(1.4, 2.2), fade: 0.4 }); } },
    hearts(x, y, z, n = 5) { for (let k = 0; k < n; k++) part(4, x + R(-0.25, 0.25), y + R(0, 0.2), z, { vx: R(-0.4, 0.4), vy: R(0.8, 1.5), g: -0.2, drag: 0.8, size: R(0.18, 0.28), c: [1, 0.36, 0.55], rot: R(-0.35, 0.35), vr: R(-0.6, 0.6), life: R(0.9, 1.4) }); },
    splash(x, z, n = 26) {
      for (let k = 0; k < n; k++) { const a = R(0, TAU), s = R(0.3, 1.7); part(3, x + Math.cos(a) * 0.15, G + 0.02, z + Math.sin(a) * 0.15, { vx: Math.cos(a) * s, vy: R(2.2, 5), vz: Math.sin(a) * s, g: 9, size: R(0.08, 0.2), c: [0.86, 0.97, 1], a: 0.95, life: R(0.6, 1.05), floor: G }); }
      for (let k = 0; k < 3; k++) ripple(x, z, 1.25 + k * 0.25, 1.1, k * 0.16);
    },
    firework(x, y, z) { const c = App.U.pick(FUN); for (let k = 0; k < 34; k++) { const a = R(0, TAU), b = Math.asin(R(-1, 1)), s = R(2.2, 3.1); part(k % 4 ? 0 : 2, x, y, z, { vx: Math.cos(a) * Math.cos(b) * s, vy: Math.sin(b) * s, vz: Math.sin(a) * Math.cos(b) * s, g: 2.2, drag: 1.9, size: R(0.2, 0.36), c, life: R(0.7, 1.15), vr: R(-4, 4) }); } },
  };
  function ripple(x, z, size, dur, delay = 0, y = G + 0.01, c = [1, 1, 1], a = 0.8) {
    const d = { kind: 3, x, y, z, size, c, a, t: 0 };
    tween(dur, (t) => { d.t = t; if (!S.decals.includes(d) && t < 1) S.decals.push(d); if (t >= 1) S.decals = S.decals.filter((q) => q !== d); }, { delay, shadow: false })
      .then(() => { S.decals = S.decals.filter((q) => q !== d); });
  }
  const shake = (a) => { if (!calm()) S.cam.shake = Math.max(S.cam.shake, a); };

  // ===== Động tác nhỏ của quân cờ: t từ 0 tới 1 → độ lệch so với tư thế đứng =====
  // y: cao thêm · yaw: xoay · rx, rz: nghiêng · pt: ngửa / cúi theo hướng mặt · sq: co giãn · x: rung ngang
  const hop = (t, n, hh) => { const u = (t * n) % 1; return { y: Math.sin(PI * u) * hh * (1 - t * 0.35), sq: 0.16 * Math.sin(PI * u) - 0.22 * Math.pow(Math.cos(PI * u), 10) }; };
  const ACT = {
    hop: [0.55, (t) => hop(t, 2, 0.2)],
    joy: [0.85, (t) => ({ ...hop(t, 2, 0.5), yaw: ease.io(t) * TAU })],
    cheer: [1.1, (t) => ({ ...hop(t, 3, 0.36), rz: Math.sin(t * PI * 6) * 0.14 * (1 - t) })],
    land: [0.34, (t) => ({ sq: -0.30 * Math.exp(-t * 5) * Math.cos(t * 15) })],
    no: [0.6, (t) => ({ yaw: Math.sin(t * PI * 6) * 0.42 * (1 - t), y: 0 })],
    fear: [0.7, (t) => ({ x: Math.sin(t * 95) * 0.035 * Math.sin(PI * t), sq: -0.07 * Math.sin(PI * t) })],
    // Trò riêng của từng quân lúc rảnh
    p: [0.7, (t) => hop(t, 2, 0.26)],
    n: [1.15, (t) => { const u = Math.sin(PI * clamp(t * 1.15, 0, 1)); return { pt: u * 0.5 + Math.sin(t * 34) * 0.05 * u, y: u * 0.12 }; }],
    b: [1.1, (t) => ({ pt: -0.42 * Math.sin(PI * t) ** 2 })],
    r: [0.8, (t) => { const q = hop(t, 2, 0.16); q.rz = Math.sin(t * PI * 4) * 0.1; return q; }],
    q: [1.0, (t) => ({ yaw: ease.io(t) * TAU, y: Math.sin(PI * t) * 0.22 })],
    k: [1.2, (t) => ({ rz: Math.sin(t * PI * 4) * 0.13 * (1 - t * 0.4), y: Math.abs(Math.sin(t * PI * 4)) * 0.07 })],
  };

  // ===== Cách đi của từng loại quân =====
  // d: quãng đường (ô) → thời gian, và tư thế tại thời điểm t
  const face = (dx, dz) => Math.atan2(-dz, dx);
  const turnTo = (from, to) => { let a = (to - from) % TAU; if (a > PI) a -= TAU; if (a < -PI) a += TAU; return a; };
  const TRAVEL = {
    p: (d) => { const n = Math.max(1, Math.round(d)); return { dur: 0.24 + n * 0.17, f: (t) => { const q = hop(t, n, 0.42); return { k: t, y: q.y, sq: q.sq * 0.8 }; } }; },
    n: (d, o) => {
      const flip = !calm() && Math.random() < 0.45, turn = turnTo(o.yaw, face(o.dx, o.dz));
      return { dur: flip ? 0.8 : 0.66, pv: flip ? 0.5 : 0, f: (t) => ({
        k: ease.io(clamp((t - 0.08) / 0.86, 0, 1)), y: Math.sin(PI * clamp((t - 0.08) / 0.88, 0, 1)) * (flip ? 1.75 : 1.25), yaw: turn * Math.sin(PI * clamp(t * 1.04, 0, 1)) ** 0.5,
        pt: flip ? -ease.io(clamp((t - 0.16) / 0.66, 0, 1)) * TAU : 0.55 * Math.cos(PI * clamp(t, 0, 1)) * Math.sin(PI * t), sq: t < 0.12 ? -0.3 * Math.sin((t / 0.12) * PI) : 0.1 * Math.sin(PI * t) }) };
    },
    b: (d, o) => ({ dur: 0.3 + d * 0.062, trail: 'glide', f: (t) => { const s = Math.sin(PI * t); return { k: ease.io(t), y: 0.05 + s * 0.12, rz: -Math.sign(o.dx) * 0.3 * Math.cos(PI * t) * s, rx: Math.sign(o.dz) * 0.3 * Math.cos(PI * t) * s }; } }),
    r: (d, o) => ({ dur: 0.34 + d * 0.052, trail: 'dust', heavy: 0.07, f: (t) => { const k = t < 0.2 ? -0.05 * Math.sin((t / 0.2) * PI * 0.5) : lerp(-0.05, 1, ease.in((t - 0.2) / 0.8)); const L = t < 0.2 ? -0.16 * (t / 0.2) : 0.2 * Math.sin(((t - 0.2) / 0.8) * PI); return { k, y: 0.02, rz: -Math.sign(o.dx) * L, rx: Math.sign(o.dz) * L, j: t > 0.2 ? Math.sin(t * 60) * 0.012 : 0 }; } }),
    q: (d) => ({ dur: 0.44 + d * 0.06, trail: 'stars', f: (t) => ({ k: ease.io(t), y: Math.sin(PI * t) * (0.4 + d * 0.06), yaw: ease.io(t) * TAU }) }),
    k: () => ({ dur: 0.5, heavy: 0.03, f: (t) => ({ k: ease.io(t), y: Math.sin(PI * t) * 0.32, rz: Math.sin(t * TAU) * 0.16 }) }),
  };

  // ===== Cảnh trên đảo =====
  // [tên khối, màu, x, z, cỡ, hướng, độ đung đưa]
  const PROPS = [
    ['pine', 'pine', -5.75, -5.1, 0.95, 0.3, 0.03], ['pine', 'pine2', -6.35, -3.75, 0.72, 1.1, 0.035], ['tree', 'tree', -4.35, -5.95, 0.72, 2, 0.02],
    ['tree', 'tree', 5.7, -5.15, 0.88, 0.8, 0.02], ['pine', 'pine2', 6.4, -3.8, 0.75, 2.1, 0.035], ['pine', 'pine', 4.35, -5.95, 0.7, 0, 0.03],
    ['bush', 'bush', 2.6, -5.75, 0.78, 0.4, 0.01], ['rock', 'rock', -2.2, -5.8, 0.8, 0.6, 0], ['bush', 'bush', -0.4, -5.95, 0.62, 2.4, 0.01],
    ['mushroom', 'mushroom', -1.35, -5.5, 1.1, 0, 0.02], ['mushroom', 'mushroom', -1.05, -5.75, 0.75, 1, 0.02], ['flower', 'flowerA', 1.0, -5.45, 1.4, 0, 0.06], ['flower', 'flowerB', 1.4, -5.7, 1.3, 1, 0.06],
    ['bush', 'bush', -6.1, 1.4, 0.75, 1.2, 0.01], ['rock', 'rock', 6.15, 2.9, 0.75, 2, 0], ['mushroom', 'mushroom', 5.55, 1.2, 1.1, 2, 0.02], ['flower', 'flowerB', 5.6, -1.2, 1.4, 0, 0.06], ['flower', 'flowerA', 5.85, -0.8, 1.2, 2, 0.06],
    ['flower', 'flowerA', -5.5, -0.9, 1.4, 1, 0.06], ['flower', 'flowerB', -5.7, 3.4, 1.3, 1, 0.06], ['flower', 'flowerA', -3.2, 5.45, 1.4, 0, 0.06], ['flower', 'flowerB', 2.5, 5.5, 1.4, 1, 0.06], ['mushroom', 'mushroom', -5.4, 5.2, 1.1, 2, 0.02], ['bush', 'bush', 5.5, 5.3, 0.7, 0, 0.01],
  ];
  const IS1 = [1, 1, 1];
  const still = PROPS.map(([mesh, skin, x, z, s, yaw, sway], i) => ({ mesh, skin, x, z, s, yaw, sway, ph: i * 1.7, m: null, is: IS1 }));
  const boat = { mesh: 'boat', skin: 'boat', is: IS1, m: null, x: 0, z: 0, s: 1.15 };
  let fish = null, nextFish = 3;
  const flies = [{ skin: 'wingA', ph: 0, r: 5.6, sp: 0.21 }, { skin: 'wingB', ph: 3.4, r: 5.9, sp: -0.17 }];

  function propItems() {
    const T = S.time, out = [];
    for (const p of still) {
      const k = p.wob || {}, sq = 1 + (k.sq || 0), w = p.s / Math.sqrt(sq); // wob: đang lắc, đang nảy vì bé vừa chạm
      p.m = E.mat.model({ x: p.x, y: G + (k.y || 0), z: p.z, yaw: p.yaw + (k.yaw || 0), rz: Math.sin(T * 1.1 + p.ph) * p.sway + (k.rz || 0), rx: Math.cos(T * 0.8 + p.ph) * p.sway * 0.6, sx: w, sy: p.s * sq, sz: w });
      out.push(p);
    }
    // Thuyền buồm chạy chậm quanh đảo
    const a = T * 0.055 - 2.2, bw = boat.wob || {};
    boat.x = Math.cos(a) * 10.4; boat.z = Math.sin(a) * 9.4;
    boat.m = E.mat.model({ x: boat.x, y: G + 0.02 + Math.sin(T * 1.6) * 0.035 + (bw.y || 0), z: boat.z, yaw: -a - PI / 2 + PI, rz: Math.sin(T * 1.3) * 0.07 + (bw.rz || 0), rx: Math.cos(T * 1.1) * 0.05, sx: 1.15, sy: 1.15, sz: 1.15 });
    out.push(boat);
    if (fish) out.push(fish);
    // Bướm bay lượn ngoài mép bàn
    for (const f of flies) {
      const b = T * f.sp + f.ph, x = Math.cos(b) * f.r + Math.sin(T * 0.9 + f.ph) * 0.35, z = Math.sin(b) * (f.r - 0.3) + Math.cos(T * 1.2 + f.ph) * 0.3;
      const y = 0.25 + Math.sin(T * 1.7 + f.ph) * 0.22, flap = Math.sin(T * 15 + f.ph) * 0.95 + 0.15, dir = -b - (f.sp > 0 ? PI / 2 : -PI / 2);
      for (const s of [0, PI]) out.push({ mesh: 'wing', skin: f.skin, is: IS1, m: E.mat.model({ x, y, z, yaw: dir + PI / 2 + s, pt: flap, sx: 1.1, sy: 1.1, sz: 1.1 }) });
    }
    return out;
  }
  // Tìm một chỗ trên biển mà bé đang nhìn thấy (gần hướng dx nhất)
  function seaSpot(dx = 0) {
    let best = null, score = -1e9;
    for (let k = 0; k < 60; k++) {
      const a = R(0, TAU), r = R(8.3, 10), x = Math.cos(a) * r, z = Math.sin(a) * r, p = project(x, G, z);
      if (!p || p.x < 0.06 || p.x > 0.94 || p.y < 0.05 || p.y > 0.95) continue;
      const s = (dx ? Math.sign(x) === Math.sign(dx) ? 2 : 0 : 0) + Math.random();
      if (s > score) { score = s; best = { x, z }; }
    }
    return best;
  }
  // ---- Bé chạm vào cảnh vật: mỗi thứ đáp lại một kiểu ----
  // Cao · rộng (để biết ngón tay có trúng không) · cách lắc, nảy · tiếng kêu · hạt bay ra
  const LEAF = [[0.35, 0.78, 0.3], [0.55, 0.86, 0.35], [1, 0.8, 0.3]];
  const leaves = (p, h, n) => { for (let k = 0; k < n; k++) part(k % 5 ? 1 : 2, p.x + R(-0.5, 0.5), G + h * R(0.6, 1), p.z + R(-0.4, 0.4), { vx: R(-0.9, 0.9), vy: R(0.4, 2), vz: R(-0.3, 1), g: 2.2, drag: 1.5, size: R(0.1, 0.17), c: App.U.pick(LEAF), vr: R(-6, 6), life: R(0.9, 1.5) }); };
  const sway = (amp) => (t) => ({ rz: Math.sin(t * PI * 7) * amp * (1 - t) * (1 - t), sq: -0.08 * Math.sin(t * PI * 5) * (1 - t) });
  const bounce = (n, hh) => (t) => hop(t, n, hh);
  const TOY = {
    pine: { h: 1.9, r: 0.6, dur: 0.9, f: sway(0.2), sound: 'whoosh', fx: (p) => leaves(p, 1.6 * p.s, 14) },
    tree: { h: 1.7, r: 0.65, dur: 0.9, f: sway(0.18), sound: 'whoosh', fx: (p) => leaves(p, 1.5 * p.s, 16) },
    bush: { h: 0.8, r: 0.65, dur: 0.7, f: bounce(2, 0.22), sound: 'pop', fx: (p) => leaves(p, 0.6, 9) },
    rock: { h: 0.7, r: 0.6, dur: 0.6, f: bounce(1, 0.35), sound: 'knock', fx: (p) => FX.dust(p.x, p.z, 8, G + 0.05) },
    mushroom: { h: 0.8, r: 0.5, dur: 0.8, f: bounce(3, 0.4), sound: 'boing', fx: (p) => FX.hearts(p.x, G + 0.7, p.z, 4) },
    flower: { h: 0.7, r: 0.45, dur: 0.9, f: (t) => ({ ...hop(t, 2, 0.16), yaw: ease.io(t) * TAU }), sound: 'star', fx: (p) => FX.sparkle(p.x, G + 0.5, p.z, 10, App.U.pick(FUN)) },
    boat: { h: 2, r: 1.1, dur: 1.5, f: (t) => ({ y: Math.abs(Math.sin(t * PI * 2)) * 0.7 * (1 - t), rz: Math.sin(t * PI * 6) * 0.34 * (1 - t) }), sound: 'splash', fx: (p) => { FX.splash(p.x, p.z, 18); FX.hearts(p.x, G + 1.9, p.z, 3); } },
  };
  // Chạm ngoài bàn cờ (sx, sy: 0..1). Trả về true nếu có thứ đáp lại
  function pokeIsland(sx, sy) {
    if (!camNow) return false;
    const { o, d } = ray(sx, sy);
    const at = (y) => { const t = (y - o[1]) / d[1]; return { x: o[0] + d[0] * t, z: o[2] + d[2] * t, t }; };
    let hit = null, near = 1e9;
    for (const p of [...still, boat]) {
      const toy = TOY[p.mesh];
      for (let k = 0; k <= 6; k++) {
        const q = at(G + (toy.h * p.s * k) / 6);
        if (q.t > 0 && q.t < near && Math.hypot(q.x - p.x, q.z - p.z) < toy.r * p.s + 0.12) { near = q.t; hit = p; }
      }
    }
    if (hit) {
      const toy = TOY[hit.mesh];
      if (hit.wob) return true;
      hit.wob = {};
      App.Sound.play(toy.sound);
      toy.fx(hit);
      tween(toy.dur, (t) => { hit.wob = toy.f(t); }, { shadow: false }).then(() => { hit.wob = null; });
      return true;
    }
    const q = at(G);
    if (q.t <= 0 || Math.max(Math.abs(q.x), Math.abs(q.z)) < 4.8) return false;
    // Bờ biển: cùng công thức với coast() trong chess3d-gl.js
    const far = Math.pow(Math.pow(Math.abs(q.x), 2.7) + Math.pow(Math.abs(q.z), 2.7), 1 / 2.7), b = Math.atan2(q.z, q.x);
    if (far > 7.6 + 0.34 * Math.sin(b * 3 + 1.2) + 0.22 * Math.sin(b * 5 + 0.4) + 0.12 * Math.sin(b * 9 + 2)) { // mặt biển: nước bắn lên, có khi cá nhảy ra
      App.Sound.play('splash');
      if (!fish && Math.random() < 0.6) leapFish(q); else FX.splash(q.x, q.z, 14);
    } else FX.sparkle(q.x, G + 0.1, q.z, 7, [0.75, 1, 0.5]); // bãi cỏ, bãi cát
    return true;
  }

  function leapFish(spot) {
    const at = spot || seaSpot();
    nextFish = R(5, 10);
    if (!at) return;
    const a = R(0, TAU), f = { mesh: 'fish', skin: 'fish', is: IS1, m: null };
    FX.splash(at.x, at.z, 9);
    tween(0.95, (t) => {
      fish = t < 1 ? f : null;
      f.m = E.mat.model({ x: at.x + Math.cos(a) * (t - 0.5) * 1.1, y: G - 0.2 + Math.sin(PI * t) * 1.25, z: at.z - Math.sin(a) * (t - 0.5) * 1.1, yaw: a, pt: lerp(1.1, -1.1, t), sx: 1.15, sy: 1.15, sz: 1.15 });
    }, { shadow: false }).then(() => { fish = null; if (S.view) FX.splash(at.x + Math.cos(a) * 0.55, at.z - Math.sin(a) * 0.55, 12); });
  }

  // ===== Máy quay: luôn tự lùi đủ xa để thấy trọn bàn cờ, dù khung vuông hay chữ nhật, dù xoay góc nào =====
  const FIT = [];
  for (const x of [-4.72, 4.72]) for (const z of [-4.72, 4.72]) FIT.push([x, 0, z], [x, -0.42, z]);
  for (const x of [-3.7, 0, 3.7]) FIT.push([x, 1.5, -3.5]);
  let camNow = null, aspect = 1;
  // Bàn cờ chiếm khoảng nào trong tầm nhìn khi đứng ở góc az, độ cao el
  function frame(fov, el, az) {
    const f = [-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)];
    const r = [Math.cos(az), 0, -Math.sin(az)];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const ty = Math.tan(fov / 2) * 0.965, tx = ty * aspect;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of FIT) {
      const w = dot(p, f), px = dot(p, r), py = dot(p, u);
      x1 = Math.max(x1, px - tx * w); x0 = Math.min(x0, px + tx * w);
      y1 = Math.max(y1, py - ty * w); y0 = Math.min(y0, py + ty * w);
    }
    return { f, r, u, dot, tx, ty, x0, x1, y0, y1, dx: (x1 - x0) / (2 * tx), dy: (y1 - y0) / (2 * ty) };
  }
  // Khung hình còn dư chiều cao thì đứng cao thêm một chút: các ô to hơn, quân hàng sau ít bị che, vẫn chừa một dải biển
  function tiltUp() {
    let el = 0.87;
    while (el < 1) { const q = frame(EYES['3d'].fov, el + 0.01, 0); if (q.dy > q.dx * 0.895) break; el += 0.01; }
    EYES['3d'].el = el;
  }
  function camera() {
    const c = S.cam, mode = EYES[S.view && S.view.eye] || EYES['3d'], fov = mode.fov;
    const { f, r, u, dot, ty, x0, x1, y0, y1, dx, dy } = frame(fov, c.el, c.az);
    let D = Math.max(dx, dy), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    cy = lerp(cy, y0 + ty * D, 0.8); // còn dư chỗ theo chiều dọc thì chừa phía trên, để thấy biển
    if (c.focus > 0.001) { // tiến lại gần một ô (lúc chiếu hết)
      const p = [c.fx, 0.5, c.fz], k = c.focus;
      D *= 1 - 0.2 * k; cx = lerp(cx, dot(p, r), k * 0.42); cy = lerp(cy, dot(p, u), k * 0.42);
    }
    if (c.shake > 0.0005) { cx += Math.sin(S.time * 71) * c.shake; cy += Math.cos(S.time * 83) * c.shake; }
    const eye = [0, 1, 2].map((i) => r[i] * cx + u[i] * cy - f[i] * D);
    const vp = E.mat.mul(E.mat.persp(fov, aspect, Math.max(1, D - 12), D + 60), E.mat.view(r, u, f, eye));
    camNow = { vp, eye, r, u, f, fov, px: 0.5 / Math.tan(fov / 2) * 2 };
    return camNow;
  }
  // Điểm 3D → vị trí trên khung hình (0..1)
  function project(x, y, z) {
    if (!camNow) return null;
    const m = camNow.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w <= 0) return null;
    return { x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5, y: 0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5, w };
  }
  // Điểm chạm (0..1) → tia nhìn
  function ray(sx, sy) {
    const t = Math.tan(camNow.fov / 2), a = (sx * 2 - 1) * t * aspect, b = (1 - sy * 2) * t;
    const d = [0, 1, 2].map((i) => camNow.f[i] + camNow.r[i] * a + camNow.u[i] * b);
    return { o: camNow.eye, d };
  }

  // ===== Vòng lặp vẽ =====
  function wake() { if (S.view && !S.raf) S.raf = requestAnimationFrame(tick); }
  const busy = () => S.tweens.length > 0 || S.parts.length > 0 || S.view.pressing || S.view.unsettled
    || Math.abs(S.cam.az - S.cam.taz) + Math.abs(S.cam.el - S.cam.tel) + Math.abs(S.cam.focus - S.cam.tfocus) > 0.002 || S.cam.shake > 0.001;

  function tick(now) {
    S.raf = 0;
    const v = S.view;
    if (!v || !E.ready) return;
    if (!v.w) { v.layout(); if (!v.w) { wake(); return; } } // trang chưa hiện ra
    const fast = busy();
    if (!fast && now - S.last < 30) { wake(); return; }
    const gap = now - S.last;
    const dt = clamp(gap / 1000, 0.001, 0.05);
    S.last = now;
    if (fast && S.wasFast) govern(gap); else S.samples = 0;
    S.wasFast = fast;
    update(dt);
    draw();
    if (now - S.touched < 60000 || busy()) wake(); // bé không chạm một lúc lâu: dừng hẳn cho đỡ tốn pin
  }
  // Máy vẽ không kịp thì giảm dần chất lượng (chỉ giảm, không tăng lại, để hình không chập chờn)
  function govern(gap) {
    if (gap > 250) return;
    S.ema = S.samples ? S.ema * 0.92 + gap * 0.08 : 16;
    if (++S.samples > 40 && S.ema > 38 && E.level < 3) { // 38 ms: dưới 26 hình mỗi giây (chế độ tiết kiệm pin của Android giữ đúng 30 hình nên không tính)
      E.level++;
      S.samples = 0;
      E.shadowDirty = true;
      S.view.layout();
    }
  }

  const damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
  function update(dt) {
    const v = S.view;
    S.time += dt;
    // Các chuyển động có thời hạn
    const now = S.tweens.slice();
    for (const w of now) {
      w.t += dt;
      if (w.t < 0) continue;
      const t = Math.min(1, w.dur ? w.t / w.dur : 1);
      w.fn(t, dt);
      if (w.shadow) E.shadowDirty = true;
      if (t >= 1) { const i = S.tweens.indexOf(w); if (i >= 0) S.tweens.splice(i, 1); w.resolve(); }
    }
    for (const p of S.parts) {
      p.life -= dt;
      p.vy -= p.g * dt;
      if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
      if (p.floor != null && p.y < p.floor) p.life = 0;
    }
    if (S.parts.length) S.parts = S.parts.filter((p) => p.life > 0);
    const c = S.cam;
    c.az = damp(c.az, c.taz, 9, dt); c.el = damp(c.el, c.tel, 9, dt);
    c.focus = damp(c.focus, c.tfocus, 3.2, dt);
    c.shake *= Math.exp(-9 * dt);
    v.update(dt);
    nextFish -= dt;
    if (nextFish < 0 && !calm()) leapFish();
  }

  // ===== Màu từng ô theo dấu trên bàn =====
  // f: nền [r, g, b, đậm] · b: viền · radial: loang từ giữa · dash: viền nét đứt chạy quanh · pulse: nhấp nháy
  const LOOK = {
    went: { f: [90, 190, 255, 0.5], b: [40, 130, 220, 0.75] },
    danger: { f: [255, 50, 50, 0.78], radial: 1 },
    cand: { f: [255, 255, 255, 0.30], b: [36, 66, 150, 1], dash: 1 },
    hl: { f: [255, 205, 20, 0.72], b: [255, 150, 0, 1] },
    sel: { f: [255, 214, 70, 0.85], b: [255, 160, 0, 1] },
    hover: { f: [120, 235, 150, 0.92], b: [20, 150, 70, 1] },
    pick: { f: [105, 185, 255, 0.94], b: [20, 80, 210, 1] },
    chk: { f: [255, 48, 40, 0.95], b: [176, 0, 0, 1], pulse: 1 },
    mate: { f: [255, 70, 70, 0.95], b: [170, 0, 0, 1], pulse: 1 },
    no: { f: [255, 110, 110, 0.95], b: [200, 25, 25, 1] },
    ok: { f: [85, 220, 125, 0.95], b: [15, 130, 60, 1] },
  };
  const ORDER = Object.keys(LOOK);
  function aimState(marks) {
    for (let i = 0; i < 64; i++) {
      const L = { f: [0, 0, 0, 0], b: [0, 0, 0, 0], radial: 0, dash: 0, pulse: 0 };
      for (const k of ORDER) if (marks[i].has(k)) { const s = LOOK[k]; L.f = s.f; if (s.b) { L.b = s.b; L.dash = s.dash || 0; } L.radial = s.radial || 0; L.pulse = s.pulse || 0; }
      const o = i * 12, A = S.aim, cur = S.cur;
      // Ô đang không có màu: đặt sẵn màu mới để chỉ độ đậm thay đổi (khỏi ngả màu lạ lúc chuyển)
      const set = (k, c) => { for (let j = 0; j < 3; j++) { A[o + k + j] = c[3] ? c[j] / 255 : cur[o + k + j]; if (cur[o + k + 3] < 0.02) cur[o + k + j] = A[o + k + j]; } A[o + k + 3] = c[3]; };
      set(0, L.f); set(4, L.b);
      if (L.f[3]) { A[o + 8] = L.radial; if (cur[o + 3] < 0.02) cur[o + 8] = L.radial; }
      A[o + 9] = L.dash; if (L.b[3]) cur[o + 9] = L.dash;
      A[o + 10] = L.pulse; A[o + 11] = marks[i].has('dim') ? 1 : 0;
    }
    S.stateMoving = true;
    wake();
  }
  function stepState(dt) {
    if (!S.stateMoving) return false;
    const k = Math.exp(-13 * dt);
    let far = 0;
    for (let i = 0; i < S.cur.length; i++) { const d = S.cur[i] - S.aim[i]; S.cur[i] = S.aim[i] + d * k; far = Math.max(far, Math.abs(d)); }
    for (let i = 0; i < 64; i++) for (let b = 0; b < 3; b++) for (let j = 0; j < 4; j++) S.state[(((i >> 3) + b * 8) * 8 + (i & 7)) * 4 + j] = clamp(S.cur[i * 12 + b * 4 + j], 0, 1) * 255;
    S.stateDirty = true;
    if (far < 0.004) S.stateMoving = false;
    return S.stateMoving;
  }

  // ===== Vẽ một khung hình =====
  const SHADE = [0.16, 0.08, 0.02];
  function draw() {
    const v = S.view;
    const cam = camera();
    const items = [], decals = [];
    for (const p of v.all()) {
      items.push(p.item);
      const up = Math.max(0, p.wy);
      if (p.wy > -0.2 && Math.max(Math.abs(p.wx), Math.abs(p.wz)) < 4.6) decals.push({ kind: 0, x: p.wx, y: 0.006, z: p.wz, size: (0.60 + up * 0.22) * p.sc, c: SHADE, a: 0.62 / (1 + up * 2.6) });
      if (p.halo > 0.01) decals.push({ kind: 4, x: p.wx, y: 0.009, z: p.wz, size: 0.85, c: p.haloC, a: p.halo });
    }
    for (const s of v.stars) {
      if (s.gone) continue;
      items.push(s.item);
      decals.push({ kind: 0, x: s.x, y: 0.006, z: s.z, size: 0.4, c: SHADE, a: 0.35 * s.k }, { kind: 4, x: s.x, y: 0.008, z: s.z, size: 0.75 + 0.08 * Math.sin(S.time * 3 + s.ph), c: [1, 0.72, 0.18], a: 0.75 * s.k });
    }
    for (const p of still) decals.push({ kind: 0, x: p.x + 0.06, y: G + 0.005, z: p.z - 0.05, size: p.s * (p.mesh === 'flower' ? 0.16 : p.mesh === 'mushroom' ? 0.3 : 0.75), c: [0.04, 0.12, 0.02], a: 0.55 });
    decals.push(...S.decals);
    const dots = v.dots.map((d) => ({ x: d.x, z: d.z, ring: d.ring, size: (d.ring ? 0.5 : 0.185) * d.k * (1 + 0.06 * Math.sin(S.time * 4.2 + d.ph)), c: d.ring ? [0.13, 0.72, 0.33] : [0.16, 0.74, 0.36], a: 0.95 }));
    E.render({ time: S.time, items, props: propItems(), decals, dots, parts: S.parts, state: S.state, stateDirty: S.stateDirty }, cam);
    S.stateDirty = false;
    v.placeTags();
  }
  E.onStolen = () => { // khung vẽ vừa được mượn để chụp quân cờ: vẽ lại bàn cờ ngay, bé không thấy nháy
    if (S.view && E.canvas.isConnected) { S.view.layout(); S.stateDirty = true; draw(); }
  };

  // ===== Quân cờ =====
  function Piece(code, i) {
    const t = C.typeOf(code), side = C.colorOf(code);
    return {
      code, t, side, sq: i, x: X(i), z: Z(i), y: 0, yaw: E.faceYaw(t), rx: 0, rz: 0, pt: 0, pv: 0, sq2: 0, sc: 1,
      lift: 0, liftTo: 0, act: null, run: 0, halo: 0, haloTo: 0, haloC: [1, 0.75, 0.2], glow: 0, glowTo: 0, glowC: [1, 0.8, 0.3], loose: false, afloat: false, fallen: false,
      wx: X(i), wy: 0, wz: Z(i), item: { mesh: t, skin: side, m: null, is: IS1, glow: null },
    };
  }
  const play = (p, name, delay = 0) => { const [dur, f] = ACT[name]; p.act = { t: -delay, dur: calm() ? dur * 0.6 : dur, f }; wake(); };

  // Máy lấy lại quyền vẽ giữa chừng: có lại thì vẽ tiếp, chờ mãi không có thì chuyển sang bàn cờ 2D
  let lostT = 0;
  E.onLost = () => { clearTimeout(lostT); lostT = setTimeout(giveUp, 4000); };
  function giveUp() {
    if (E.ready) return;
    if (document.hidden) { lostT = setTimeout(giveUp, 2000); return; }
    E.ok = false;
    if (S.view) S.view.toFlat();
  }
  E.onRestored = () => {
    clearTimeout(lostT);
    E.ok = true;
    S.stateMoving = S.stateDirty = true;
    if (S.view) { S.view.layout(); S.last = S.touched = performance.now(); wake(); }
  };

  // ===== Bàn cờ 3D cho một câu hỏi =====
  // B: bàn cờ chung của chess-ui.js (giữ thế cờ, các dấu, huy hiệu) · host: phần tử .ch-board
  function View3D(B, host, eyeMode) {
    let pcs = {};            // ô → quân cờ
    let extra = [];          // quân bị ăn: đang bay hoặc đang nổi trên biển
    let drag = null, orbit = null, nextIdle = R(2.2, 4), lastAct = null, first = true, dizzy = null, sweat = 0;
    const tags = new Set();
    const over = h('div.ch-over');
    const bReset = h('button.ch-reset', { type: 'button', 'aria-label': 'Về góc nhìn ban đầu', onclick: (e) => { e.stopPropagation(); App.Sound.play('tap'); V.home(); } }, '🎯');
    bReset.addEventListener('pointerdown', (e) => e.stopPropagation());

    const V = {
      kind: eyeMode, is3D: true, eye: eyeMode, stars: [], dots: [], pressing: false, unsettled: false,
      all: () => Object.values(pcs).concat(extra),

      mount() {
        host.classList.add('d3');
        const old = S.view;
        S.view = V;
        if (old && old !== V) old.dropped = true;
        if (performance.now() - (S.left || 0) > 900) S.parts = []; // sang câu ngay sau đó: pháo giấy vẫn rơi tiếp
        S.decals = []; endAll(); fish = null;
        S.cur.fill(0); S.aim.fill(0); S.stateMoving = true;
        host.append(E.canvas, over, bReset);
        V.layout();
        const go = EYES[eyeMode];
        S.cam.taz = 0; S.cam.tel = go.el; S.cam.tfocus = 0; S.cam.focus = 0; S.cam.shake = 0;
        if (!S.flew && !calm()) { S.flew = true; S.cam.az = -0.75; S.cam.el = 0.5; } // lần đầu vào bài: máy quay lượn vào
        S.touched = S.last = performance.now();
        document.addEventListener('pointerdown', touched, true);
        if (window.ResizeObserver) { V.ro = new ResizeObserver(() => { V.layout(); wake(); }); V.ro.observe(host); }
      },
      unmount() {
        document.removeEventListener('pointerdown', touched, true);
        if (V.ro) V.ro.disconnect();
        host.classList.remove('d3');
        over.remove(); bReset.remove();
        if (S.view === V) { endAll(); S.view = null; S.left = performance.now(); E.canvas.remove(); if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
      },
      layout() {
        const w = host.clientWidth, hh = host.clientHeight;
        if (!w || !hh) return;
        aspect = w / hh;
        V.w = w; V.h = hh;
        E.resize(w, hh);
        const was = EYES['3d'].el;
        tiltUp();
        if (V.eye === '3d' && Math.abs(S.cam.tel - was) < 0.001) S.cam.tel = EYES['3d'].el;
      },
      toFlat() { B.setView('2d'); },
      home() { const go = EYES[V.eye]; S.cam.taz = 0; S.cam.tel = go.el; bReset.classList.remove('on'); wake(); },
      setEye(m) { V.eye = V.kind = m; V.home(); },

      // ---- Thế cờ ----
      draw(pos) {
        extra = []; dizzy = null; S.cam.tfocus = 0;
        const old = Object.values(pcs), left = new Set(old);
        pcs = {};
        const want = [];
        pos.b.forEach((c, i) => { if (c) want.push([c, i]); });
        const take = (p, i) => { left.delete(p); p.sq = i; pcs[i] = p; p.run++; p.act = null; p.liftTo = 0; p.haloTo = p.glowTo = 0; };
        const rest = want.filter(([c, i]) => { const p = old.find((q) => left.has(q) && q.code === c && q.sq === i); if (p) take(p, i); return !p; });
        rest.forEach(([c, i]) => {
          const p = old.find((q) => left.has(q) && q.code === c);
          if (p) take(p, i); else pcs[i] = Object.assign(Piece(c, i), { fresh: true });
        });
        // Quân cũ trượt về chỗ, quân mới rơi từ trên trời xuống
        const all = Object.values(pcs);
        all.forEach((p) => {
          const run = p.run, x0 = p.x, y0 = p.y, z0 = p.z, rz0 = p.rz, rx0 = p.rx, yaw = E.faceYaw(p.t), yaw0 = p.yaw, x1 = X(p.sq), z1 = Z(p.sq);
          p.fallen = p.afloat = false; p.sc = 1; p.pv = 0; p.pt = 0; p.sq2 = 0;
          if (p.fresh) {
            p.fresh = false;
            if (calm()) return;
            const wait = first ? ((p.sq & 7) + (7 - (p.sq >> 3))) * (all.length > 12 ? 0.022 : 0.04) + R(0, 0.04) : 0;
            p.y = first ? 5 : 0; p.sc = first ? 1 : 0.01;
            if (first) tween(0.62, (t) => { if (p.run !== run) return; p.y = (1 - ease.bounce(t)) * 4.2; }, { delay: wait });
            else tween(0.3, (t) => { if (p.run === run) p.sc = Math.max(0.01, ease.back(t)); });
          } else if (Math.hypot(x1 - x0, z1 - z0) > 0.01 || y0 > 0.01 || rz0 || rx0) {
            tween(0.38, (t) => { if (p.run !== run) return; const k = ease.io(t); p.x = lerp(x0, x1, k); p.z = lerp(z0, z1, k); p.y = lerp(y0, 0, k) + Math.sin(PI * t) * 0.35; p.rz = lerp(rz0, 0, k); p.rx = lerp(rx0, 0, k); p.yaw = lerp(yaw0, yaw, k); });
          }
        });
        first = false;
        E.shadowDirty = true;
        wake();
      },
      lift(i) {
        for (const p of Object.values(pcs)) if (p.sq !== i) { p.liftTo = 0; p.haloTo = 0; p.glowTo = 0; }
        const p = pcs[i];
        if (p) { p.liftTo = 0.2; p.haloTo = 0.8; p.glowTo = 0.3; p.haloC = [1, 0.72, 0.15]; p.glowC = [1, 0.75, 0.25]; if (!p.act) play(p, 'hop'); }
        wake();
      },

      // ---- Đi quân ----
      async move(m, next) {
        const p = pcs[m.from];
        const capAt = m.epCap != null ? m.epCap : m.to;
        const victim = capAt !== m.from ? pcs[capAt] : null;
        delete pcs[m.from];
        if (victim) { delete pcs[capAt]; extra.push(victim); victim.loose = true; }
        if (!p) return;
        pcs[m.to] = p;
        p.sq = m.to;
        let mate = null;
        if (m.castle) { const r = pcs[m.castle[0]]; if (r) { delete pcs[m.castle[0]]; pcs[m.castle[1]] = r; r.sq = m.castle[1]; mate = V.travel(r, null, 0.12); } }
        await V.travel(p, victim);
        if (mate) await mate;
        if (V.dropped || S.view !== V) return;
        if (m.promo) await V.promote(p, next.b[m.to]);
      },
      // Một quân đi tới ô p.sq; victim: quân bị ăn ở ô đó
      async travel(p, victim, delay = 0) {
        const run = ++p.run, x0 = p.x, z0 = p.z, y0 = p.y + p.lift, x1 = X(p.sq), z1 = Z(p.sq);
        const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz), yaw0 = E.faceYaw(p.t);
        p.act = null; p.liftTo = 0; p.lift = 0; p.haloTo = 0; p.glowTo = 0; p.y = y0;
        let hit = !victim;
        const strike = () => { if (hit) return; hit = true; V.fling(victim, dx || R(-1, 1), dz); };
        if (p.dropped && d < 0.9) { // bé vừa kéo quân tới nơi: chỉ cần đặt xuống
          p.dropped = false;
          strike();
          await tween(0.15, (t) => { if (p.run !== run) return; p.x = lerp(x0, x1, ease.out(t)); p.z = lerp(z0, z1, ease.out(t)); p.y = y0 * (1 - ease.in(t)); p.pt = 0; });
        } else {
          p.dropped = false;
          const way = TRAVEL[p.t](d, { dx, dz, yaw: yaw0 });
          const jumper = p.t === 'n' || p.t === 'p' || p.t === 'k';
          if (p.t === 'n') App.Sound.play('whoosh');
          let step = 0;
          p.pv = way.pv || 0;
          await tween(way.dur * (calm() ? 0.7 : 1), (t, dt) => {
            if (p.run !== run) return;
            const q = way.f(t);
            p.x = lerp(x0, x1, q.k) + (q.j || 0); p.z = lerp(z0, z1, q.k);
            p.y = q.y + y0 * Math.max(0, 1 - t * 4);
            p.yaw = yaw0 + (q.yaw || 0); p.rx = q.rx || 0; p.rz = q.rz || 0; p.pt = q.pt || 0; p.sq2 = q.sq || 0;
            if (way.trail && !calm() && (step += dt) > 0.022) {
              step = 0;
              if (way.trail === 'dust') part(5, p.x + R(-0.2, 0.2), 0.06, p.z + R(-0.2, 0.2), { vy: R(0.2, 0.6), g: 0.4, drag: 2, size: R(0.2, 0.34), grow: 1.2, c: [0.98, 0.9, 0.76], a: 0.5, life: 0.5 });
              else if (way.trail === 'stars') part(Math.random() < 0.4 ? 2 : 0, p.x + R(-0.25, 0.25), p.y + R(0.1, 1), p.z + R(-0.25, 0.25), { vy: R(-0.4, 0.4), g: 1, size: R(0.14, 0.26), c: App.U.pick([[1, 0.82, 0.3], [1, 0.55, 0.8], [0.6, 0.8, 1]]), life: R(0.4, 0.8), vr: R(-4, 4) });
              else part(0, p.x + R(-0.15, 0.15), p.y + R(0.05, 0.5), p.z + R(-0.15, 0.15), { vy: 0.2, g: 0, size: R(0.16, 0.28), c: [0.55, 0.85, 1], life: 0.45 });
            }
            const left = Math.hypot(x1 - p.x, z1 - p.z);
            if (!hit && (jumper ? t > 0.9 : left < 0.62)) { if (jumper) victim.sq2 = -0.5; strike(); }
          }, { delay });
          if (p.run === run && way.heavy) shake(way.heavy);
        }
        strike();
        if (p.run !== run || V.dropped) return;
        Object.assign(p, { x: x1, z: z1, y: 0, yaw: yaw0, rx: 0, rz: 0, pt: 0, pv: 0, sq2: 0 });
        play(p, 'land');
        FX.dust(x1, z1, 9);
        App.Sound.play('knock');
      },
      // Quân bị ăn: văng lên, lộn mấy vòng, rơi tõm xuống biển rồi nổi bập bềnh
      fling(p, dx, dz) {
        const run = ++p.run, at = seaSpot(dx) || { x: Math.sign(dx || 1) * 9.4, z: -4 };
        const x0 = p.x, z0 = p.z, spin = R(7, 11) * (Math.random() < 0.5 ? -1 : 1), spin2 = R(-5, 5);
        FX.sparkle(x0, 0.6, z0, 16);
        ripple(x0, z0, 1.0, 0.45, 0, 0.02, [1, 0.9, 0.6], 0.9);
        App.Sound.play('boing');
        p.act = null; p.pv = 0.45; p.haloTo = p.glowTo = 0; p.item.noRefl = false;
        if (calm()) { extra = extra.filter((q) => q !== p); return; }
        tween(1.0, (t) => {
          if (p.run !== run) return;
          const k = t < 0.06 ? 0 : (t - 0.06) / 0.94;
          p.sq2 = t < 0.14 ? -0.45 * Math.sin((t / 0.14) * PI) : 0.12;
          p.x = lerp(x0, at.x, k); p.z = lerp(z0, at.z, k);
          p.y = lerp(0, G - 0.3, k) + Math.sin(PI * k) * 2.1;
          p.rz = spin * k; p.rx = spin2 * k;
          if (k > 0.5) p.item.noShadow = p.item.noRefl = true;
        }).then(() => {
          if (p.run !== run || V.dropped || S.view !== V) return;
          FX.splash(at.x, at.z);
          App.Sound.play('splash');
          p.afloat = true; p.ph = R(0, TAU); p.sq2 = 0; p.rx = 0; p.rz = 0; p.pv = 0.3; p.y = G - 1.5; p.up = 0;
          ripple(at.x, at.z, 0.9, 1.6, 0.9);
        });
      },
      // Tốt hóa Hậu: xoay tít bay lên trong cột sáng rồi đáp xuống thành Hậu
      async promote(p, code) {
        const run = ++p.run, x = p.x, z = p.z;
        App.Sound.play('levelup');
        p.act = null; p.haloC = [1, 0.8, 0.25]; p.haloTo = 1; p.glowC = [1, 0.85, 0.4]; p.glowTo = 1.6;
        for (let k = 0; k < 3; k++) ripple(x, z, 1.5, 0.7, k * 0.2, 0.02, [1, 0.85, 0.35], 0.95);
        await tween(0.55, (t) => { if (p.run !== run) return; p.y = ease.out(t) * 1.15; p.yaw = ease.in(t) * TAU * 1.5; p.sc = 1 - 0.75 * ease.in(t); if (Math.random() < 0.7) part(0, x + Math.cos(t * 30) * 0.55, t * 1.8, z + Math.sin(t * 30) * 0.55, { vy: 1, g: 0, size: 0.28, c: [1, 0.85, 0.35], life: 0.6 }); });
        if (p.run !== run) return;
        p.code = code; p.t = C.typeOf(code); p.item.mesh = p.t;
        FX.sparkle(x, 1.5, z, 36);
        const yaw = E.faceYaw(p.t);
        await tween(0.6, (t) => { if (p.run !== run) return; p.sc = 0.25 + 0.75 * ease.back(t); p.y = 1.15 * (1 - ease.bounce(t)); p.yaw = yaw + (1 - ease.out(t)) * TAU; });
        if (p.run !== run) return;
        p.y = 0; p.sc = 1; p.yaw = yaw; p.haloTo = 0; p.glowTo = 0;
        play(p, 'land');
        FX.firework(x, 1.6, z);
      },
      // Vua bị chiếu hết: lảo đảo rồi ngã lăn ra, sao bay quanh đầu
      topple(i, quiet) {
        const p = pcs[i];
        if (!p || p.fallen) return;
        const run = ++p.run, s = p.x > 0 ? 1 : -1;
        p.fallen = true; p.act = null;
        S.cam.fx = p.x; S.cam.fz = p.z; S.cam.tfocus = calm() ? 0 : 1;
        const x0 = p.x;
        tween(0.55, (t) => { if (p.run === run) { p.rz = Math.sin(t * PI * 4) * 0.22 * (0.4 + t); p.y = Math.abs(p.rz) * 0.3; } })
          .then(() => p.run === run && tween(0.75, (t) => { if (p.run !== run) return; const k = ease.bounce(t); p.rz = -s * k * 1.46; p.y = Math.sin(Math.min(1.5, k * 1.46)) * 0.36; p.x = x0 + s * k * 0.1; }))
          .then(() => {
            if (p.run !== run || S.view !== V) return;
            App.Sound.play('thud');
            shake(0.06); FX.dust(p.x + s * 0.6, p.z, 14);
            dizzy = { p, s, t: 0 };
            if (quiet) return;
            V.party(p.side === 'w' ? 'b' : 'w');
            [0, 0.35, 0.7].forEach((d, k) => tween(0.01, () => {}, { delay: d }).then(() => { if (S.view === V) { FX.firework(R(-3, 3), R(2, 3.2), R(-3, 1)); App.Sound.play('boom'); } }));
          });
        wake();
      },
      // Cả đội nhảy mừng theo làn sóng
      party(side, from = null) {
        Object.values(pcs).forEach((p) => {
          if (p.fallen || (side && p.side !== side)) return;
          const d = from == null ? (p.sq & 7) * 0.07 : Math.hypot(p.x - X(from), p.z - Z(from)) * 0.06;
          play(p, Math.random() < 0.5 ? 'joy' : 'cheer', d);
        });
      },
      // Bé trả lời xong: đúng thì quân cờ ăn mừng, sai thì quân vừa đi lắc đầu
      react(ok, i = -1) {
        if (ok) {
          if (!dizzy) FX.confetti(calm() ? 20 : 64);
          const p = pcs[i];
          if (p) { FX.hearts(p.x, HEIGHT[p.t] + 0.15, p.z); play(p, 'joy'); }
          if (!Object.values(pcs).some((q) => q.fallen)) V.party(p ? p.side : null, p ? i : null);
        } else {
          const p = pcs[i];
          if (p) { play(p, 'no'); for (let k = 0; k < 3; k++) part(3, p.x + R(-0.2, 0.2), HEIGHT[p.t], p.z, { vx: R(-0.7, 0.7), vy: R(1, 1.8), g: 6, size: 0.11, c: [0.6, 0.85, 1], life: 0.6 }); }
        }
      },
      // Chạm vào một quân không được đi: nó lắc mình trả lời
      poke(i) { const p = pcs[i]; if (p && !p.act && !p.fallen) play(p, 'no'); },
      burst(i, text) { if (text === '✨') FX.sparkle(X(i), 0.5, Z(i), 20); else FX.sparkle(X(i), 0.4, Z(i), 14, [1, 0.6, 0.3]); wake(); },

      // ---- Dấu trên ô ----
      marks(marks) {
        aimState(marks);
        const old = V.dots;
        V.dots = [];
        for (let i = 0; i < 64; i++) if (marks[i].has('mv')) {
          const ring = marks[i].has('cap'), was = old.find((d) => d.i === i && d.ring === ring);
          V.dots.push(was || { i, x: X(i), z: Z(i), ring, k: 0, ph: i, wait: B.lifted >= 0 ? Math.hypot(X(i) - X(B.lifted), Z(i) - Z(B.lifted)) * 0.028 : 0 });
        }
        wake();
      },
      badge(b) {
        if (/ch-star/.test(b.cls)) {
          const s = { i: b.i, x: X(b.i), z: Z(b.i), k: 0, ph: b.i * 0.9, up: 0, item: { mesh: 'star', skin: 'star', m: null, is: IS1, glow: null } };
          V.stars.push(s);
          b.view = { set() {}, remove() { V.stars = V.stars.filter((q) => q !== s); }, got(now) {
            if (now) { s.gone = true; return; }
            FX.sparkle(s.x, 0.7, s.z, 22);
            tween(0.6, (t) => { s.up = ease.out(t) * 1.5; s.spin = t * 14; s.fade = 1 - ease.in(t); }).then(() => { s.gone = true; });
            const p = pcs[s.i]; if (p) { play(p, 'joy', 0.1); FX.hearts(p.x, HEIGHT[p.t] + 0.1, p.z, 3); }
          } };
        } else {
          const el = h('div.ch-tag', { class: b.cls || '' }, h('span', b.text));
          over.appendChild(el);
          const t = { el, i: b.i };
          tags.add(t);
          b.view = { set(x) { el.firstChild.textContent = x; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }, remove() { tags.delete(t); el.remove(); }, got() { el.classList.add('got'); } };
        }
        wake();
      },
      placeTags() {
        for (const t of tags) {
          const p = pcs[t.i], q = project(X(t.i), p ? HEIGHT[p.t] + 0.3 : 0.12, Z(t.i));
          if (q) t.el.style.transform = `translate(${(q.x * V.w).toFixed(1)}px, ${(q.y * V.h).toFixed(1)}px) translate(-50%, -50%)`;
        }
      },

      // ---- Bé chạm vào đâu ----
      where(e) { const r = host.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; },
      // { plane: ô trên mặt bàn, piece: ô của quân cờ bị chạm trúng thân, mid: chạm gần giữa ô }
      hit(e) {
        if (!camNow) camera();
        const { o, d } = ray(...V.where(e));
        const t = -o[1] / d[1], px = o[0] + d[0] * t, pz = o[2] + d[2] * t;
        const x = Math.floor(px + 4), y = Math.floor(pz + 4);
        const plane = x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1;
        const mid = plane >= 0 && Math.hypot(px - X(plane), pz - Z(plane)) < 0.3;
        let piece = -1, best = 1e9;
        const n = 34, y0 = 1.55;
        for (const p of Object.values(pcs)) {
          const f = E.profile(p.t);
          if (!f) continue;
          for (let k = 0; k < n; k++) {
            const yy = y0 * (1 - k / (n - 1)), s = (yy - o[1]) / d[1];
            if (yy > f.h || s >= best) continue;
            const r = f.r[Math.min(f.N - 1, Math.floor((yy / f.h) * f.N))] * (p.t === 'n' ? 0.85 : 1) + 0.05;
            if (Math.hypot(o[0] + d[0] * s - X(p.sq), o[2] + d[2] * s - Z(p.sq)) < r) { best = s; piece = p.sq; break; }
          }
        }
        return { plane, piece, mid };
      },
      // Chọn ô hợp lý nhất: ưu tiên ô mà ok(i) đúng (vừa xét thân quân cờ, vừa xét mặt bàn phía sau nó)
      pick(e, ok) {
        const q = V.hit(e);
        if (ok) {
          if (q.piece >= 0 && ok(q.piece, q)) return q.piece;
          if (q.plane >= 0 && ok(q.plane, q)) return q.plane;
        }
        return q.piece >= 0 ? q.piece : q.plane;
      },
      // Kéo quân bằng ngón tay
      dragTo(i, e) {
        const p = pcs[i];
        if (!p) return -1;
        if (drag !== p) { drag = p; p.run++; p.act = null; }
        const { o, d } = ray(...V.where(e)), t = -o[1] / d[1];
        const x = clamp(o[0] + d[0] * t, -4.5, 4.5), z = clamp(o[2] + d[2] * t, -4.5, 4.5);
        p.tx = x; p.tz = z; p.liftTo = 0.5;
        V.pressing = true;
        const a = Math.floor(x + 4), b = Math.floor(z + 4);
        wake();
        return a >= 0 && a < 8 && b >= 0 && b < 8 ? b * 8 + a : -1;
      },
      dragEnd(i, going) {
        const p = drag;
        drag = null; V.pressing = false;
        if (!p) return;
        if (going) { p.dropped = true; return; }
        const run = ++p.run, x0 = p.x, z0 = p.z;
        p.liftTo = 0.2;
        tween(0.28, (t) => { if (p.run !== run) return; const k = ease.back(t); p.x = lerp(x0, X(p.sq), k); p.z = lerp(z0, Z(p.sq), k); });
      },
      // Chạm nhanh = tap; giữ rồi kéo trên nền = xoay bàn cờ
      press(e, tap) {
        const x = e.clientX, y = e.clientY, az = S.cam.taz, el = S.cam.tel, id = e.pointerId;
        orbit = { moved: false };
        const me = orbit;
        try { host.setPointerCapture(id); } catch (err) { /* vẫn chạm được */ }
        const mv = (q) => {
          if (q.pointerId !== id || orbit !== me) return;
          const dx = q.clientX - x, dy = q.clientY - y;
          if (!me.moved && Math.hypot(dx, dy) < 12) return;
          me.moved = true; V.pressing = true;
          S.cam.taz = clamp(az - (dx / V.w) * 2.4, -1.15, 1.15);
          S.cam.tel = clamp(el + (dy / V.h) * 1.5, 0.5, 1.42);
          bReset.classList.add('on');
          wake();
        };
        const up = (q) => {
          if (q.pointerId !== id) return;
          host.removeEventListener('pointermove', mv); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
          V.pressing = false;
          if (orbit === me) orbit = null;
          if (me.moved || q.type !== 'pointerup') return;
          const at = V.hit(q);
          if (at.plane < 0 && at.piece < 0) pokeIsland(...V.where(q));
          if (tap) tap();
        };
        host.addEventListener('pointermove', mv); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
      },

      // ---- Mỗi khung hình ----
      update(dt) {
        const T = S.time;
        let loose = stepState(dt);
        for (const d of V.dots) { if (d.wait > 0) { d.wait -= dt; loose = true; continue; } if (d.k < 1) { d.k = Math.min(1, d.k + dt * 6); loose = true; } }
        for (const s of V.stars) {
          if (s.k < 1) { s.k = Math.min(1, s.k + dt * 3); loose = true; }
          const k = ease.back(s.k) * (s.fade == null ? 1 : s.fade) * 1.5 + 0.001;
          s.item.m = E.mat.model({ x: s.x, y: 0.55 + Math.sin(T * 2.4 + s.ph) * 0.07 + s.up, z: s.z, yaw: Math.sin(T * 1.5 + s.ph) * 0.75 + (s.spin || 0), rx: -0.45, sx: k, sy: k, sz: k });
          s.item.glow = [1, 0.55, 0.08, 1.1];
          s.item.noShadow = true;
        }
        let dirty = false;
        for (const p of V.all()) {
          // Nhấc lên / hạ xuống, quầng sáng: đuổi dần tới đích
          const l0 = p.lift;
          p.lift = damp(p.lift, p.liftTo, 13, dt); p.halo = damp(p.halo, p.haloTo, 9, dt); p.glow = damp(p.glow, p.glowTo, 9, dt);
          if (Math.abs(l0 - p.lift) > 0.0006) { loose = true; dirty = true; }
          if (p === drag) { p.x = damp(p.x, p.tx, 26, dt); p.z = damp(p.z, p.tz, 26, dt); p.rz = damp(p.rz, clamp((p.x - p.tx) * 0.8, -0.4, 0.4), 14, dt); p.rx = damp(p.rx, clamp((p.tz - p.z) * 0.8, -0.4, 0.4), 14, dt); dirty = true; }
          let a = null;
          if (p.act) {
            p.act.t += dt;
            if (p.act.t >= p.act.dur) p.act = null;
            else if (p.act.t > 0) a = p.act.f(p.act.t / p.act.dur);
            loose = true; dirty = true;
          }
          if (p.afloat) { // nổi bập bềnh trên biển
            p.up = Math.min(1, p.up + dt * 1.4);
            p.y = lerp(G - 1.5, G - 0.42, ease.back(p.up)) + Math.sin(T * 1.9 + p.ph) * 0.05;
            p.rz = Math.sin(T * 1.4 + p.ph) * 0.22; p.rx = 0.16 + Math.cos(T * 1.1 + p.ph) * 0.16;
          }
          const bob = p.liftTo > 0 && p !== drag ? Math.sin(T * 4.4) * 0.035 : 0;
          const s = clamp(1 + (p.sq2 || 0) + (a && a.sq ? a.sq : 0), 0.3, 1.5), w = 1 / Math.sqrt(s);
          p.wx = p.x + (a && a.x ? a.x : 0); p.wz = p.z; p.wy = p.y + p.lift + bob + (a && a.y ? a.y : 0);
          p.item.m = E.mat.model({ x: p.wx, y: p.wy, z: p.wz, yaw: p.yaw + (a && a.yaw ? a.yaw : 0), rx: p.rx + (a && a.rx ? a.rx : 0), rz: p.rz + (a && a.rz ? a.rz : 0), pt: p.pt + (a && a.pt ? a.pt : 0), pv: p.pv, sx: w * p.sc, sy: s * p.sc, sz: w * p.sc });
          p.item.is = [1 / (w * w), 1 / (s * s), 1 / (w * w)];
          p.item.glow = p.glow > 0.01 ? [p.glowC[0], p.glowC[1], p.glowC[2], p.glow] : null;
        }
        if (dirty) E.shadowDirty = true;
        // Vua đang bị chiếu: run cầm cập, toát mồ hôi
        sweat -= dt;
        if (sweat < 0) {
          sweat = 1.5;
          for (let i = 0; i < 64; i++) if (B.marks[i].has('chk') && !B.marks[i].has('mate')) {
            const p = pcs[i];
            if (p && !p.act && !p.fallen && p.liftTo === 0) { play(p, 'fear'); for (let k = 0; k < 3; k++) part(3, p.x + R(-0.25, 0.25), HEIGHT.k, p.z, { vx: R(-0.9, 0.9), vy: R(0.8, 1.7), g: 5, size: 0.12, c: [0.55, 0.85, 1], life: 0.7 }); }
          }
        }
        // Vua ngã: ba ngôi sao quay quanh đầu
        if (dizzy) {
          dizzy.t += dt;
          if (dizzy.t > 0.07) { dizzy.t = 0; for (let k = 0; k < 3; k++) { const b = T * 4 + (k * TAU) / 3; part(2, dizzy.p.x + dizzy.s * 1.15 + Math.cos(b) * 0.4, 0.95, dizzy.p.z + Math.sin(b) * 0.4, { g: 0, size: 0.17, c: [1, 0.85, 0.2], life: 0.12, fade: 0.1, rot: T * 3 }); } }
        }
        // Lúc rảnh: thỉnh thoảng một quân tự làm trò
        nextIdle -= dt;
        if (nextIdle < 0) {
          nextIdle = R(2.4, 4.6);
          const free = Object.values(pcs).filter((p) => !p.act && !p.fallen && p.liftTo === 0 && p !== lastAct && p !== drag && !B.marks[p.sq].has('chk'));
          if (free.length && !calm() && !S.tweens.some((w) => w.shadow)) {
            const p = App.U.pick(free);
            lastAct = p;
            play(p, p.t);
            if (p.t === 'q') FX.sparkle(p.x, 1.2, p.z, 8, [1, 0.6, 0.85]);
          }
        }
        V.unsettled = loose;
      },
    };
    function touched() { S.touched = performance.now(); wake(); }
    return V;
  }

  App.Chess3D = {
    View: View3D,
    supported: () => E.supported(),
    get ready() { return E.ready; },
    prepare: () => E.prepare(),
    // Chuẩn bị trước khi bé vào bài (gọi lúc mở bản đồ Đảo Cờ Vua), để câu đầu tiên hiện ngay
    warm() { S.flew = false; if (App.Store.state.settings.chessView !== '2d' && E.supported()) setTimeout(() => E.prepare().catch(() => {}), 350); },
    // Quân cờ xoay một vòng trong thẻ (out: khung 2D)
    twirl(out, piece) {
      const t0 = performance.now(), id = (out._spin = (out._spin || 0) + 1), dur = 1000, t = piece.toLowerCase();
      const frame = (now) => {
        if (out._spin !== id || !out.isConnected || !E.ready) return;
        const k = Math.min(1, (now - t0) / dur), q = hop(k, 2, 0.34);
        E.portrait(out, piece, ease.io(k) * TAU, { y: q.y, sy: 1 + q.sq, rz: t === 'r' || t === 'k' ? Math.sin(k * PI * 4) * 0.08 : 0 });
        if (k < 1) requestAnimationFrame(frame); else E.thumb(out, piece);
      };
      requestAnimationFrame(frame);
    },
    thumb: (out, piece) => E.thumb(out, piece),
    stage: S, engine: E, // dùng khi kiểm thử
  };
})(window.App);
