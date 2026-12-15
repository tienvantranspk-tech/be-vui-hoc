/* Đảo Lập Trình 3D – phần 1: hình khối (thú cưng của bé, món ăn, hòn đảo bay, đồ vật trên đảo).
   Dùng chung cách nặn khối với quân cờ (js/games/chess3d-mesh.js). Đơn vị: 1 = một ô. Mọi vật quay mặt về phía +x.
   Thú cưng gồm nhiều phần rời (thân, đầu, mắt, đuôi, tay, chân) để cử động được: chớp mắt, ngoái đầu, vẫy đuôi…
   Mỗi khối có bốn màu: thân · màu thứ hai (bụng, má) · màu tối (mũi) · màu phụ (tai, sọc). Bảng màu ở SKINS cuối tệp. */
(function (App) {
  'use strict';
  const { Builder, revolve, sdf, smin, smax, sphere, ellipsoid, cone, ball, lerp, clamp, BODY, GOLD, EYE, ALT } = App.Chess3DMesh.kit;
  const M = {};
  const PI = Math.PI, TAU = PI * 2;
  const hyp = Math.hypot;
  const torus = (x, y, z, R, r) => hyp(hyp(y, z) - R, x) - r; // vòng tròn quay mặt về phía x
  const ring = (x, y, z, R, r) => hyp(hyp(x, z) - R, y) - r;  // vòng tròn nằm ngang
  const part = (f) => { const B = Builder(); f(B); return B.done(); };
  const stripe = (v, w) => Math.abs((((v % 1) + 1) % 1) - 0.5) < w;

  // ===== Thú cưng =====
  // head(x, y, z ≥ 0): đầu và tai · col: chọn màu theo vị trí · tail: các đốt đuôi [x, y, bán kính]
  const headBall = (x, y, z) => ellipsoid(x, y, z, 0, 0, 0, 0.275, 0.25, 0.295);
  const cheeks = (x, y, z, k = 1) => ellipsoid(x, y, z, 0.2, -0.085, 0.065, 0.085 * k, 0.062 * k, 0.085 * k);
  const pointy = (x, y, z, h, w, lean = 0) => cone(x, y, z, -0.01, 0.13, 0.17, -0.03, 0.13 + h, 0.2 + lean, w, 0.018); // tai nhọn
  const longEar = (x, y, z, dx, a, b, c) => ellipsoid(x, y, z - (y - 0.2) * 0.12, -0.03 + dx, 0.42, 0.115, a, b, c);
  const KIND = {
    cat: {
      head(x, y, z) {
        let d = smin(headBall(x, y, z), cheeks(x, y, z), 0.05);
        d = smin(d, pointy(x, y, z, 0.23, 0.115), 0.03);
        return smax(d, -cone(x, y, z, 0.075, 0.2, 0.178, 0.03, 0.31, 0.197, 0.05, 0.008), 0.015);
      },
      col(x, y, z) {
        if (cheeks(x, y, z, 1.06) < 0.004) return GOLD;
        if (x > 0 && cone(x, y, z, 0.055, 0.19, 0.178, 0.02, 0.32, 0.197, 0.062, 0.014) < 0.006) return GOLD;
        if (y > 0.13 && y + x * 0.25 > 0.16 && (z < 0.02 || Math.abs(z - 0.075) < 0.018) && x > -0.2) return ALT;
        return z > 0.25 && Math.abs(y + 0.03) < 0.014 ? ALT : BODY;
      },
      tail: [[0, 0, 0.045], [-0.14, 0.03, 0.045], [-0.2, 0.14, 0.045], [-0.18, 0.27, 0.05]], tip: 0.2, stripes: true,
    },
    dog: {
      head(x, y, z) {
        const d = smin(headBall(x, y, z), ellipsoid(x, y, z, 0.22, -0.07, 0, 0.12, 0.085, 0.12), 0.06);
        return smin(d, ellipsoid(x, y, z, -0.01, -0.02, 0.315, 0.095, 0.19, 0.045), 0.03); // tai cụp
      },
      col(x, y, z) {
        if (ellipsoid(x, y, z, -0.01, -0.02, 0.325, 0.11, 0.21, 0.06) < 0.004) return ALT;
        return ellipsoid(x, y, z, 0.23, -0.07, 0, 0.14, 0.1, 0.14) < 0.004 || (z < 0.045 && x > 0.1 && y > -0.05) ? GOLD : BODY;
      },
      nose: [0.335, -0.035, 0.034], tail: [[0, 0, 0.04], [-0.1, 0.08, 0.042], [-0.13, 0.19, 0.035]], tip: 0.15,
    },
    bunny: {
      head(x, y, z) {
        const d = smin(headBall(x, y, z), cheeks(x, y, z), 0.05);
        return smin(d, smax(longEar(x, y, z, 0, 0.05, 0.23, 0.075), -longEar(x, y, z, 0.06, 0.028, 0.18, 0.045), 0.012), 0.03);
      },
      col(x, y, z) {
        if (y > 0.26 && x > -0.02 && longEar(x, y, z, 0.05, 0.06, 0.18, 0.048) < 0) return GOLD;
        return ellipsoid(x, y, z, 0.17, -0.07, 0.2, 0.07, 0.045, 0.06) < 0.004 ? GOLD : BODY;
      },
      noseMat: GOLD, tail: [[-0.02, 0, 0.085], [-0.04, 0.01, 0.085]],
    },
    panda: {
      head(x, y, z) { return smin(smin(headBall(x, y, z), cheeks(x, y, z), 0.05), sphere(x, y, z, -0.03, 0.215, 0.195, 0.095), 0.02); },
      col(x, y, z) {
        if (sphere(x, y, z, -0.03, 0.225, 0.2, 0.1) < 0.004) return ALT;
        return ellipsoid(x, y + (z - 0.12) * 0.5, z, 0.24, 0.02, 0.122, 0.12, 0.085, 0.068) < 0 ? ALT : BODY; // quầng mắt
      },
      tail: [[-0.02, 0, 0.06], [-0.04, 0.01, 0.06]], dark: true,
    },
    fox: {
      head(x, y, z) {
        let d = smin(headBall(x, y, z), cone(x, y, z, 0.14, -0.06, 0, 0.345, -0.085, 0, 0.13, 0.035), 0.06);
        d = smin(d, ellipsoid(x, y, z, 0.0, -0.07, 0.25, 0.12, 0.09, 0.075), 0.05);
        d = smin(d, pointy(x, y, z, 0.28, 0.12, 0.02), 0.03);
        return smax(d, -cone(x, y, z, 0.075, 0.2, 0.18, 0.03, 0.34, 0.21, 0.05, 0.008), 0.015);
      },
      col(x, y, z) {
        if (y > 0.31) return ALT;
        if (x > 0 && cone(x, y, z, 0.055, 0.19, 0.18, 0.02, 0.35, 0.21, 0.062, 0.014) < 0.006) return GOLD;
        return y < -0.035 - Math.max(0, 0.16 - z) * 0.35 + (x > 0.28 ? 0.06 : 0) && x > -0.08 ? GOLD : BODY;
      },
      nose: [0.372, -0.07, 0.028], tail: [[0, 0, 0.05], [-0.12, 0.03, 0.085], [-0.23, 0.12, 0.09], [-0.27, 0.25, 0.03]], tip: 0.15, boots: true,
    },
    dragon: {
      head(x, y, z) {
        let d = smin(headBall(x, y, z), ellipsoid(x, y, z, 0.21, -0.075, 0, 0.125, 0.085, 0.165), 0.06);
        d = smin(d, cone(x, y, z, -0.03, 0.18, 0.12, -0.12, 0.36, 0.17, 0.055, 0.014), 0.012); // sừng
        d = smin(d, ellipsoid(x, y, z, -0.06, 0.02, 0.31, 0.1, 0.07, 0.055), 0.03);
        for (let k = 0; k < 3; k++) d = smin(d, cone(x, y, z, -0.1 - k * 0.1, 0.2 - k * 0.08, 0, -0.16 - k * 0.12, 0.31 - k * 0.1, 0, 0.05, 0.012), 0.012);
        return smax(d, -sphere(x, y, z, 0.335, -0.035, 0.055, 0.018), 0.01);
      },
      col(x, y, z) {
        if (cone(x, y, z, -0.03, 0.21, 0.12, -0.12, 0.36, 0.17, 0.055, 0.016) < 0.004) return ALT;
        if (z < 0.05 && x < -0.06 && hyp(x / 1.02, y) > 0.262) return ALT;
        return ellipsoid(x, y, z, 0.23, -0.1, 0, 0.13, 0.085, 0.17) < 0.004 ? GOLD : BODY;
      },
      noNose: true, nose: [0.335, -0.06, 0.02], tail: [[0, 0, 0.08], [-0.15, -0.03, 0.065], [-0.28, 0.04, 0.045], [-0.34, 0.14, 0.02]], wings: true, spikes: true,
    },
  };
  M.KINDS = Object.keys(KIND);
  M.wings = (k) => !!KIND[k].wings;
  const CELL = 0.021;
  M.pet = {
    head: (k) => part((B) => {
      const K = KIND[k], [nx, ny, nr] = K.nose || [0.287, -0.035, 0.026];
      const nose = (x, y, z) => (K.noNose ? 9 : ellipsoid(x, y, z, nx, ny, 0, nr, nr * 0.8, nr * 1.35));
      const my = ny - 0.036; // miệng cười: hai nét cong dưới mũi
      const smile = (x, y, z) => (x < nx - 0.1 || y > my + 0.004 ? 9 : Math.abs(hyp(y - my, z - 0.033) - 0.033) - 0.0085);
      const f = (x, y, z0) => { const z = Math.abs(z0); return Math.min(smax(K.head(x, y, z), -smile(x, y, z) * 0.6 - 0.004, 0.006), nose(x, y, z)); };
      sdf(B, f, [-0.42, -0.3, -0.42], [0.46, k === 'bunny' ? 0.7 : 0.48, 0.42], CELL, (x, y, z0) => {
        const z = Math.abs(z0);
        if (nose(x, y, z) < 0.004) return K.noseMat || EYE;
        return smile(x, y, z) < 0.004 ? EYE : K.col(x, y, z);
      });
    }),
    // Mắt để riêng để chớp được; có hai đốm sáng
    eyes: () => part((B) => {
      for (const s of [1, -1]) {
        ball(B, 0, 0, s * 0.112, 0.046, 16, EYE);
        ball(B, 0.031, 0.02, s * 0.112 + 0.012, 0.016, 8, BODY);
        ball(B, 0.036, -0.014, s * 0.112 - 0.012, 0.008, 6, BODY);
      }
    }),
    body: (k) => part((B) => {
      const K = KIND[k];
      const f = (x, y, z) => {
        let d = smin(ellipsoid(x, y, z, 0, 0.2, 0, 0.17, 0.17, 0.18), ellipsoid(x, y, z, 0, 0.33, 0, 0.12, 0.12, 0.125), 0.08);
        if (K.spikes) for (let i = 0; i < 3; i++) d = smin(d, cone(x, y, z, -0.13, 0.38 - i * 0.1, 0, -0.215, 0.42 - i * 0.1, 0, 0.035, 0.01), 0.01);
        return d;
      };
      sdf(B, f, [-0.26, 0, -0.22], [0.2, 0.5, 0.22], CELL * 1.15, (x, y, z) => {
        if (K.spikes && x < -0.14 && Math.abs(z) < 0.05 && hyp(x / 0.17, (y - 0.2) / 0.17) > 1.1) return ALT;
        if (K.dark) return y > 0.28 ? ALT : BODY;
        if (ellipsoid(x, y, z, 0.12, 0.2, 0, 0.1, 0.135, 0.12) < 0) return GOLD;
        return K.stripes && x < 0.02 && stripe(y * 11, 0.16) && Math.abs(z) > 0.06 ? ALT : BODY;
      });
    }),
    arm: (k) => part((B) => {
      const K = KIND[k];
      sdf(B, (x, y, z) => cone(x, y, z, 0, 0, 0, 0.035, -0.13, 0.02, 0.05, 0.055), [-0.08, -0.21, -0.08], [0.12, 0.08, 0.1], 0.026,
        (x, y) => (K.dark || (K.boots && y < -0.08) ? ALT : y < -0.12 ? GOLD : BODY));
    }),
    foot: (k) => part((B) => {
      const K = KIND[k];
      sdf(B, (x, y, z) => smax(ellipsoid(x, y, z, 0.035, 0.045, 0, 0.105, 0.062, 0.07), -y, 0.015), [-0.1, -0.02, -0.1], [0.17, 0.13, 0.1], 0.026,
        (x) => (K.dark || K.boots ? ALT : x > 0.085 ? GOLD : BODY));
    }),
    tail: (k) => part((B) => {
      const K = KIND[k], T = K.tail;
      const f = (x, y, z) => { let d = 9; for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1]; d = smin(d, cone(x, y, z, a[0], a[1], 0, b[0], b[1], 0, a[2], b[2]), 0.02); } return d; };
      sdf(B, f, [-0.42, -0.14, -0.14], [0.12, 0.36, 0.14], 0.026, (x, y) => (K.tip && y > K.tip ? GOLD : K.stripes && stripe(x * 9 + y * 8, 0.17) ? ALT : BODY));
    }),
    wing: () => part((B) => {
      const f = (x, y, z) => smax(smax(ellipsoid(x, y, z, -0.06, 0.06, 0.15, 0.1, 0.16, 0.2), -sphere(x, y, z, -0.06, -0.08, 0.13, 0.11), 0.02), Math.abs(x + 0.06) - 0.016, 0.01);
      sdf(B, f, [-0.14, -0.1, -0.06], [0.02, 0.24, 0.36], 0.022, (x, y, z) => (stripe(z * 11, 0.12) ? BODY : ALT));
    }),
  };

  // ===== Phụ kiện bé đã mua: gốc tọa độ là tâm đầu (khăn, huy chương: gốc ở cổ) =====
  M.acc = {
    flower: () => part((B) => {
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; ball(B, 0.17 + Math.cos(a) * 0.02, 0.2 + Math.sin(a) * 0.062, 0.17 + Math.cos(a) * 0.058, 0.045, 10, BODY); }
      ball(B, 0.2, 0.205, 0.185, 0.034, 10, GOLD);
    }),
    bow: () => part((B) => {
      const f = (x, y, z) => smin(smax(cone(x, y, Math.abs(z), 0.1, 0.27, 0.02, 0.1, 0.28, 0.14, 0.02, 0.085), Math.abs(x - 0.1) - 0.035, 0.02), sphere(x, y, z, 0.11, 0.27, 0, 0.042), 0.01);
      sdf(B, f, [0.02, 0.14, -0.26], [0.2, 0.4, 0.26], 0.024, (x, y, z) => (Math.abs(z) < 0.035 ? ALT : BODY));
    }),
    glasses: () => part((B) => {
      const f = (x, y, z0) => { const z = Math.abs(z0); return Math.min(torus(x - 0.272, y - 0.03, z - 0.112, 0.08, 0.014), cone(x, y, z, 0.272, 0.04, 0, 0.272, 0.04, 0.034, 0.012, 0.012), cone(x, y, z, 0.272, 0.04, 0.192, 0.02, 0.05, 0.31, 0.012, 0.012)); };
      sdf(B, f, [-0.02, -0.09, -0.36], [0.33, 0.16, 0.36], 0.018);
    }),
    shades: () => part((B) => {
      const f = (x, y, z0) => { const z = Math.abs(z0); return Math.min(smax(ellipsoid(x, y, z, 0.275, 0.025, 0.112, 0.035, 0.085, 0.1), y - 0.075, 0.01), cone(x, y, z, 0.28, 0.07, 0, 0.27, 0.07, 0.2, 0.014, 0.014), cone(x, y, z, 0.27, 0.07, 0.2, 0.02, 0.05, 0.31, 0.014, 0.012)); };
      sdf(B, f, [-0.02, -0.09, -0.36], [0.34, 0.12, 0.36], 0.019);
    }),
    cap: () => part((B) => {
      const f = (x, y, z) => Math.min(smax(ellipsoid(x, y, z, -0.01, 0.1, 0, 0.275, 0.215, 0.285), 0.135 - y, 0.015), smax(ellipsoid(x, y, z, 0.2, 0.135, 0, 0.25, 0.03, 0.2), 0.05 - x, 0.01));
      sdf(B, f, [-0.32, 0.08, -0.32], [0.48, 0.36, 0.32], 0.026, (x, y) => (x > 0.27 && y < 0.18 ? ALT : BODY));
      ball(B, -0.01, 0.318, 0, 0.026, 8, ALT);
    }),
    tophat: () => part((B) => revolve(B, [[0, 0.17], [0.26, 0.17, 0.01], [0.26, 0.19, 0.01], [0.17, 0.2, 0.01], ['mat', ALT], [0.166, 0.25], ['mat', BODY], [0.178, 0.44, 0.02], [0, 0.45]], 24)),
    grad: () => part((B) => {
      const f = (x, y, z) => { const u = (x + z) * 0.7071, v = (x - z) * 0.7071; return Math.min(Math.max(Math.abs(u) - 0.235, Math.abs(v) - 0.235, Math.abs(y - 0.29) - 0.014), smax(hyp(x, z) - 0.19, Math.abs(y - 0.22) - 0.06, 0.01)); };
      sdf(B, f, [-0.36, 0.13, -0.36], [0.36, 0.33, 0.36], 0.026);
      ball(B, 0, 0.308, 0, 0.022, 8, GOLD);
      sdf(B, (x, y, z) => Math.min(cone(x, y, z, 0, 0.312, 0, 0.19, 0.312, 0.19, 0.011, 0.011), cone(x, y, z, 0.19, 0.31, 0.19, 0.2, 0.16, 0.2, 0.013, 0.026)), [-0.03, 0.11, -0.03], [0.25, 0.35, 0.25], 0.018, () => GOLD);
    }),
    crown: () => part((B0) => {
      const N = 6, B = { ...B0, vert: (x, y, z, ...r) => B0.vert(x * 0.86, y * 0.86 + 0.035, z * 0.86, ...r) }, tip = (a) => 0.5 + 0.5 * Math.cos(a * N);
      revolve(B, [['mat', GOLD], [0.175, 0.17], [0.19, 0.17, 0.01], [0.195, 0.23], [0.215, 0.33, 0.01], [0.2, 0.33, 0.01], [0.178, 0.22], [0.175, 0.17]], 36, { wave: (a, r, y) => [r, y + clamp((y - 0.26) / 0.07, 0, 1) * (tip(a) * 0.1 - 0.05)] });
      for (let k = 0; k < N; k++) { const a = (k / N) * TAU; ball(B, Math.cos(a) * 0.212, 0.388, Math.sin(a) * 0.212, 0.022, 8, k % 2 ? ALT : BODY); }
    }),
    scarf: () => part((B) => sdf(B, (x, y, z) => smin(ring(x, y, z, 0.135, 0.05), cone(x, y, z, 0.14, 0, 0.07, 0.2, -0.17, 0.1, 0.04, 0.045), 0.02), [-0.21, -0.24, -0.21], [0.27, 0.08, 0.21], 0.026,
      (x, y, z) => (stripe(y < -0.06 ? y * 9 : Math.atan2(z, x) * 1.6, 0.2) ? ALT : BODY))),
    medal: () => part((B) => {
      sdf(B, (x, y, z) => ring(x, y + Math.max(0, x) * 0.35, z, 0.13, 0.018), [-0.17, -0.1, -0.17], [0.17, 0.05, 0.17], 0.02);
      sdf(B, (x, y, z) => smax(hyp(y + 0.11, z) - 0.062, Math.abs(x - 0.19) - 0.014, 0.01), [0.15, -0.19, -0.08], [0.23, -0.03, 0.08], 0.018, () => GOLD);
    }),
  };
  M.NECK = ['scarf', 'medal'];

  // ===== Món khoái khẩu ở ô đích (cao khoảng 0,6 ô, gốc tọa độ ở giữa) =====
  M.food = {
    fish: () => App.Chess3DMesh.prop('fish'),
    bone: () => part((B) => {
      const f = (x, y, z) => { const u = Math.abs(x); return smin(cone(u, y, z, 0, 0, 0, 0.2, 0, 0, 0.055, 0.06), Math.min(sphere(u, y, z, 0.24, 0.062, 0, 0.082), sphere(u, y, z, 0.24, -0.062, 0, 0.082)), 0.03); };
      sdf(B, f, [-0.36, -0.18, -0.12], [0.36, 0.18, 0.12], 0.03);
    }),
    carrot: () => part((B) => {
      sdf(B, (x, y, z) => cone(x, y, z, 0, 0.1, 0, 0, -0.3, 0, 0.135, 0.022) + (stripe(y * 9, 0.07) ? 0.006 : 0), [-0.17, -0.36, -0.17], [0.17, 0.26, 0.17], 0.028);
      for (const [a, l] of [[0, 0.24], [2.1, 0.2], [4.2, 0.22]]) sdf(B, (x, y, z) => cone(x, y, z, 0, 0.18, 0, Math.cos(a) * 0.1, 0.18 + l, Math.sin(a) * 0.1, 0.022, 0.05), [-0.18, 0.12, -0.18], [0.18, 0.5, 0.18], 0.032, () => ALT);
    }),
    bamboo: () => part((B) => {
      for (const [x, z, h] of [[0, 0, 0.62], [0.11, 0.05, 0.46], [-0.1, 0.06, 0.4]]) {
        const o = [];
        for (let y = 0; y < h; y += 0.15) o.push([0.04, y - 0.3, 0.01], [0.048, y - 0.29, 0.005], [0.036, y - 0.27], [0.037, y - 0.17]);
        revolve(shift(B, x, 0, z), [[0, -0.3], ...o, [0, h - 0.28]], 10);
      }
      for (const [a, y] of [[0.3, 0.2], [2.4, 0.28], [4.4, 0.12], [5.5, 0.3]]) {
        const c = Math.cos(a), s = Math.sin(a);
        sdf(B, (x, yy, z) => { const u = x * c + z * s; return ellipsoid(u, yy + u * 0.5, -x * s + z * c, 0.14, y, 0, 0.13, 0.022, 0.045); }, [-0.3, y - 0.2, -0.3], [0.3, y + 0.12, 0.3], 0.03, () => ALT);
      }
    }),
    grape: () => part((B) => {
      [[0, 0.14, 0], [0.11, 0.12, 0.05], [-0.1, 0.12, 0.06], [0.02, 0.12, -0.11], [0.07, 0, 0.09], [-0.08, 0, 0.07], [0.0, -0.01, -0.09], [0.1, 0.01, -0.04], [-0.1, 0.01, -0.04], [0.04, -0.11, 0.04], [-0.04, -0.11, -0.02], [0, -0.21, 0.01]]
        .forEach(([x, y, z]) => ball(B, x, y, z, 0.082, 14, BODY));
      sdf(B, (x, y, z) => smin(cone(x, y, z, 0, 0.18, 0, 0.02, 0.34, 0, 0.018, 0.022), ellipsoid(x, y, z, 0.1, 0.25, 0.03, 0.11, 0.024, 0.09), 0.02), [-0.06, 0.14, -0.1], [0.25, 0.4, 0.16], 0.026, () => ALT);
    }),
    pepper: () => part((B) => {
      const P = [[0.1, 0.16, 0.085], [0.06, 0.02, 0.085], [-0.02, -0.12, 0.065], [-0.16, -0.22, 0.015]];
      sdf(B, (x, y, z) => { let d = 9; for (let i = 0; i < 3; i++) d = smin(d, cone(x, y, z, P[i][0], P[i][1], 0, P[i + 1][0], P[i + 1][1], 0, P[i][2], P[i + 1][2]), 0.03); return d; }, [-0.22, -0.28, -0.13], [0.22, 0.28, 0.13], 0.028);
      sdf(B, (x, y, z) => smin(smax(ellipsoid(x, y, z, 0.1, 0.2, 0, 0.09, 0.06, 0.09), 0.17 - y, 0.01), cone(x, y, z, 0.1, 0.23, 0, 0.16, 0.36, 0, 0.018, 0.022), 0.02), [-0.02, 0.14, -0.12], [0.22, 0.42, 0.12], 0.026, () => ALT);
    }),
  };
  function shift(B, dx, dy, dz) { return { ...B, vert: (x, y, z, ...r) => B.vert(x + dx, y + dy, z + dz, ...r) }; }
  const standUp = (B) => ({ ...B, vert: (x, y, z, nx, ny, nz, m, ao) => B.vert(y, -x, z, ny, -nx, nz, m, ao) }); // trục đứng → trục x

  // ===== Khối chữ nhật bo góc =====
  // prof: từ mép mặt trên đi xuống [lùi ra ngoài, cao, hướng ra, hướng lên, chất liệu, độ tối] · wave(chỗ trên mép, hàng): làm mép gồ ghề
  function plate(B, hx, hz, corner, prof, { n = 5, wave = null, side = 1 } = {}) {
    const rim = [], cx = hx - corner, cz = hz - corner, sgn = (c) => [c === 0 || c === 3 ? 1 : -1, c < 2 ? 1 : -1];
    for (let c = 0; c < 4; c++) {
      const [sx, sz] = sgn(c), [ex, ez] = sgn((c + 1) % 4), a1 = (c + 1) * (PI / 2);
      for (let k = 0; k <= n; k++) { const a = (c + k / n) * (PI / 2); rim.push([sx * cx, sz * cz, Math.cos(a), Math.sin(a)]); }
      for (let k = 1; k < side; k++) rim.push([lerp(sx * cx, ex * cx, k / side), lerp(sz * cz, ez * cz, k / side), Math.cos(a1), Math.sin(a1)]); // chia nhỏ cạnh dài để mép gồ ghề được
    }
    const N = rim.length;
    const rows = prof.map(([o, y, no, ny, m, ao], j) => {
      const squeeze = o < -corner ? Math.max(0.05, 1 + (o + corner) / Math.max(cx, cz, 0.1)) : 1; // thu nhỏ quá góc bo thì co cả khối về giữa
      return rim.map(([x, z, nx, nz], i) => { const w = wave ? wave(i / N, j) : 0, r = Math.max(corner + o + w, 0.02); return B.vert(x * squeeze + nx * r, y + w * 0.3, z * squeeze + nz * r, nx * no, ny, nz * no, m, ao == null ? 1 : ao); });
    });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N; B.quad(rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]); }
    const mid = B.vert(0, prof[0][1], 0, 0, 1, 0, BODY, 1);
    for (let i = 0; i < N; i++) B.tri(mid, rows[0][(i + 1) % N], rows[0][i]);
  }
  // Hòn đảo bay: mặt cỏ, lớp đất, đá thon dần xuống dưới
  M.island = (hx, hz) => part((B) => {
    const rnd = (u, s) => { const v = Math.sin(u * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
    const rough = [0, 0, 0.02, 0.05, 0.08, 0.2, 0.3, 0.34, 0.3, 0.1], s = Math.min(hx, hz);
    const wave = (u, j) => (Math.sin(u * TAU * 5 + 1) * 0.07 + Math.sin(u * TAU * 11 + 2) * 0.04) * (j < 5 ? 1 : 0.6) + (j > 2 ? (rnd(Math.round(u * 400), j) - 0.5) * rough[j] : 0);
    plate(B, hx, hz, Math.min(1.05, s - 0.05), [[-0.06, 0, 0.2, 1, BODY], [0, -0.04, 0.8, 0.6, BODY], [0.03, -0.14, 1, 0, BODY], [0, -0.27, 0.9, -0.4, BODY, 0.8], [-0.07, -0.29, 1, 0, ALT, 0.6], [-0.12, -0.62, 1, -0.15, ALT, 0.95], [-0.34, -0.95, 0.85, -0.5, GOLD, 0.9],
      [-s * 0.42, -1.5, 0.75, -0.65, GOLD, 0.85], [-s * 0.7, -2.15, 0.6, -0.8, GOLD, 0.75], [-s * 0.92, -2.8, 0.2, -1, GOLD, 0.7]], { n: 8, side: 9, wave });
  });

  // ===== Đồ vật =====
  M.things = {
    // Ô đường đi: viên gạch bo góc, mặt trên ở y = 0
    tile: () => part((B) => plate(B, 0.47, 0.47, 0.13, [[-0.03, 0, 0.15, 1, BODY], [-0.009, -0.008, 0.7, 0.7, BODY], [0, -0.03, 1, 0.1, BODY, 0.95], [0, -0.16, 1, 0, BODY, 0.6]])),
    pool: () => part((B) => { const v = [[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, -0.5]].map(([x, z]) => B.vert(x, 0, z, 0, 1, 0, BODY, 1)); B.quad(v[0], v[1], v[2], v[3]); }),
    coin: () => part((B) => { // đồng xu đứng, mặt quay về phía x, ngôi sao nổi ở giữa
      revolve(standUp(B), [['mat', GOLD], [0, -0.028], [0.15, -0.028], [0.16, -0.045, 0.012], [0.21, -0.045, 0.02], [0.21, 0.045, 0.02], [0.16, 0.045, 0.012], [0.15, 0.028], [0, 0.028]], 28);
      for (const s of [1, -1]) for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU + PI / 2, b = a + TAU / 10, p = (t, i) => { const r = i % 2 ? 0.055 : 0.125; return [s * 0.032, Math.sin(t) * r, Math.cos(t) * r]; };
        const q = [[s * 0.05, 0, 0], p(a, k), p(b, k + 1)];
        if (s > 0) q.reverse();
        const id = q.map((v) => B.vert(v[0], v[1], v[2], s, 0.25, 0, ALT, 1));
        B.tri(id[0], id[1], id[2]);
      }
    }),
    cloud: () => part((B) => {
      const f = (x, y, z) => smax(smin(smin(sphere(x, y, z, 0, 0.1, 0, 0.55), sphere(x, y, z, 0.6, 0, 0.1, 0.4), 0.2), smin(sphere(x, y, z, -0.62, 0.02, 0.05, 0.42), sphere(x, y, z, 0.2, -0.05, 0.42, 0.34), 0.2), 0.2), -y - 0.22, 0.12);
      sdf(B, f, [-1.15, -0.45, -0.7], [1.15, 0.8, 0.9], 0.11);
    }),
    balloon: () => part((B) => { // khinh khí cầu: quả bóng sọc, giỏ mây
      revolve(B, [['mat', BODY], [0.08, 0.62], ['q', 0.42, 0.82, 0.46, 1.16], ['q', 0.46, 1.6, 0, 1.64]], 24);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; revolve(B, [['mat', ALT], [0.083, 0.62], ['q', 0.428, 0.82, 0.468, 1.16], ['q', 0.468, 1.61, 0, 1.65]], 4, { from: a, to: a + TAU / 12 }); }
      revolve(B, [['mat', GOLD], [0, 0], [0.13, 0, 0.03], [0.16, 0.2, 0.01], [0.14, 0.21, 0.01], [0.12, 0.04], [0, 0.03]], 14);
      for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4, c = Math.cos(a), s = Math.sin(a); sdf(B, (x, y, z) => cone(x, y, z, c * 0.145, 0.2, s * 0.145, c * 0.09, 0.64, s * 0.09, 0.014, 0.014), [-0.18, 0.18, -0.18], [0.18, 0.66, 0.18], 0.03, () => GOLD); }
    }),
    mill: () => part((B) => { // cối xay gió
      revolve(B, [['mat', BODY], [0, 0], [0.3, 0], [0.2, 0.95], ['mat', ALT], [0.27, 0.96, 0.02], ['q', 0.2, 1.22, 0, 1.3]], 18);
      sdf(B, (x, y, z) => smax(smax(Math.abs(z) - 0.075, Math.abs(y - 0.12) - 0.15, 0.03), Math.abs(x - 0.28) - 0.03, 0.01), [0.22, -0.04, -0.12], [0.34, 0.32, 0.12], 0.03, () => GOLD);
      ball(B, 0.19, 0.62, 0, 0.065, 10, GOLD);
      ball(B, 0.27, 0.98, 0, 0.05, 10, GOLD);
    }),
    blades: () => part((B) => {
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU, c = Math.cos(a), s = Math.sin(a), Y = (y, z) => y * c + z * s, Z = (y, z) => -y * s + z * c;
        sdf(B, (x, y0, z0) => { const y = Y(y0, z0), z = Z(y0, z0); return Math.min(Math.max(Math.abs(x) - 0.016, Math.abs(y - 0.32) - 0.24, Math.abs(z - 0.06) - 0.06), cone(x, y, z, 0, 0, 0, 0, 0.56, 0, 0.02, 0.018)); },
          [-0.05, -0.62, -0.62], [0.05, 0.62, 0.62], 0.032, (x, y0, z0) => (Math.abs(Z(y0, z0)) < 0.022 ? GOLD : BODY));
      }
      ball(B, 0.02, 0, 0, 0.05, 10, ALT);
    }),
    duck: () => part((B) => {
      const f = (x, y, z) => smin(smin(ellipsoid(x, y, z, 0, 0.07, 0, 0.17, 0.1, 0.125), sphere(x, y, z, 0.1, 0.22, 0, 0.088), 0.03), cone(x, y, z, -0.12, 0.1, 0, -0.2, 0.17, 0, 0.05, 0.015), 0.03);
      const bill = (x, y, z) => ellipsoid(x, y, z, 0.2, 0.205, 0, 0.05, 0.022, 0.042), eye = (x, y, z) => sphere(x, y, Math.abs(z), 0.155, 0.25, 0.05, 0.018);
      sdf(B, (x, y, z) => Math.min(f(x, y, z), bill(x, y, z), eye(x, y, z)), [-0.26, -0.06, -0.16], [0.28, 0.34, 0.16], 0.024, (x, y, z) => (eye(x, y, z) < 0.004 ? EYE : bill(x, y, z) < f(x, y, z) ? ALT : BODY));
    }),
    flag: () => part((B) => { // cờ ở chỗ xuất phát
      revolve(B, [['mat', GOLD], [0, 0], [0.018, 0], [0.015, 0.62], [0, 0.63]], 8);
      ball(B, 0, 0.64, 0, 0.028, 8, GOLD);
      for (const s of [1, -1]) {
        const N = 8, id = [];
        for (let i = 0; i <= N; i++) { const t = i / N, z = s * 0.004 + Math.sin(t * 5) * 0.03 * t, n = -Math.cos(t * 5) * 0.4 * s; id.push([B.vert(0.015 + t * 0.3, 0.6 - t * 0.07, z, n, 0, s, BODY, 1), B.vert(0.015 + t * 0.3, 0.38 + t * 0.07, z, n, 0, s, BODY, 1)]); }
        for (let i = 0; i < N; i++) { const [a, b] = id[i], [c, d] = id[i + 1]; if (s > 0) B.quad(b, d, c, a); else B.quad(a, c, d, b); }
      }
    }),
    // Mũi tên nằm trên mặt gạch, chỉ phía trước mặt thú cưng
    arrow: () => part((B) => {
      const P = [[0.66, 0], [0.4, 0.2], [0.47, 0], [0.4, -0.2]], top = P.map(([x, z]) => B.vert(x, 0, z, 0, 1, 0, BODY, 1)), low = P.map(([x, z]) => B.vert(x, -0.028, z, 0, 0.3, 0, ALT, 0.7));
      B.tri(top[0], top[2], top[1]); B.tri(top[0], top[3], top[2]);
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) B.quad(top[a], top[b], low[b], low[a]);
    }),
    // Một nét vẽ dài đúng một ô, từ gốc tọa độ về phía +x; bút chì
    bar: () => part((B) => sdf(B, (x, y, z) => smax(cone(x, y, z, 0, 0, 0, 1, 0, 0, 0.075, 0.075), Math.abs(y) - 0.032, 0.02), [-0.11, -0.06, -0.11], [1.11, 0.06, 0.11], 0.036)),
    pencil: () => part((B) => revolve(B, [['mat', EYE], [0, 0], [0.012, 0.035], ['mat', GOLD], [0.04, 0.11], ['mat', BODY], [0.04, 0.42], ['mat', GOLD], [0.042, 0.42], [0.042, 0.46], ['mat', ALT], [0.038, 0.46], [0.038, 0.5, 0.012], [0, 0.505]], 10)),
  };

  // ===== Bảng màu: [thân, màu thứ hai, màu tối, màu phụ], [độ nhám, phần hai có là kim loại, vân] =====
  const lin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
  const K0 = '#000000', W = '#ffffff';
  const S = (a, b, c, d, m = [0.55, 0, 0]) => ({ c: [lin(a), lin(b), lin(c), lin(d)], m });
  const metal = (a, b, d, m) => ({ c: [lin(a), b, [0, 0, 0], d], m });
  M.SKINS = {
    cat: S('#f9b13c', '#fff1d8', '#3a2418', '#d97f22'), dog: S('#dba56a', '#fff5e6', '#2f2019', '#7d4c28'), bunny: S('#fbf7f4', '#ffb3c8', '#4a2f35', '#ffd9e4'),
    panda: S('#fbfaf6', '#fbfaf6', '#1b1b22', '#2b2c36'), fox: S('#f0782b', '#fff6ea', '#2a1a15', '#5b2f1e'), dragon: S('#52bd5c', '#ffe9a3', '#1d3a20', '#f47b30'),
    eyes: S(W, W, '#1d1512', W, [0.12, 0, 0]),
    flower: S('#ff9ccb', '#ffd23e', K0, '#ff7fb8'), bow: S('#ff5d8f', W, K0, '#e0336b'), glasses: S('#3b3f52', K0, K0, K0, [0.3, 0, 0]), shades: S('#14151d', K0, K0, K0, [0.12, 0, 0]),
    cap: S('#2f8fe8', W, K0, '#1d63b8'), tophat: S('#23242e', W, K0, '#e23b4b', [0.4, 0, 0]), grad: S('#2a2d45', '#ffc531', K0, W), crown: metal('#ff4d6d', [1, 0.66, 0.12], lin('#3fa7ff'), [0.25, 0.35, 0]),
    scarf: S('#e8433f', W, K0, '#fff2dc', [0.8, 0, 0]), medal: metal('#e8433f', [1, 0.62, 0.15], lin(W), [0.35, 1, 0]),
    'f-fish': S('#ff8a2b', K0, '#15100c', '#ffe08a', [0.25, 0, 0]), 'f-bone': S('#fff8ea', K0, K0, W, [0.4, 0, 0]), 'f-carrot': S('#ff8326', K0, K0, '#3fae49', [0.45, 0, 0]),
    'f-bamboo': S('#8ccf4d', K0, K0, '#3c9c3f', [0.4, 0, 0]), 'f-grape': S('#8a4fd0', K0, K0, '#4caf50', [0.2, 0, 0]), 'f-pepper': S('#ef3328', K0, K0, '#3f9b3c', [0.18, 0, 0]),
    isle: S('#7ccb52', '#a08d86', K0, '#9a6a43', [0.9, 0, -0.16]), pool: S('#33b5ea', K0, K0, W, [0.1, 0, -2]),
    coin: metal(W, [1, 0.6, 0.06], [1, 0.86, 0.42], [0.3, 0.12, 0]),
    cloud: S(W, W, K0, W, [0.95, 0, 0]), balloonA: S('#ff5a5f', '#b57a45', K0, '#ffd65a'), balloonB: S('#4d9dff', '#b57a45', K0, W),
    mill: S('#fff4e0', '#8a5a34', K0, '#e8554a', [0.8, 0, 0]), duck: S('#ffd43b', K0, '#1a1a1a', '#ff8a2b', [0.3, 0, 0]), flagS: S('#ff5a4f', '#f7efe2', K0, W),
    arrow: S('#ff7a1a', K0, K0, '#c24f00', [0.4, 0, 0]), inkBad: S('#8d93a3', K0, K0, '#8d93a3', [0.5, 0, 0]),
    pencil: S('#ffc531', '#f3d7ae', '#33343d', '#ff8fa3', [0.45, 0, 0]),
  };
  // Màu gạch của từng thế giới (hai màu xen kẽ), bảy màu mực của bút vẽ
  [['#ffe7b0', '#f5cf8c'], ['#ffd9c2', '#f3b596'], ['#cfeeff', '#9fd6f5'], ['#e9dcff', '#cdb6f7'], [W, '#eef2f8']].forEach(([a, b], i) => {
    M.SKINS[`t${i + 1}a`] = S(a, K0, K0, W, [0.7, 0, -0.05]);
    M.SKINS[`t${i + 1}b`] = S(b, K0, K0, W, [0.7, 0, -0.05]);
  });
  M.INK = ['#ff5a5f', '#ff9f1c', '#ffd21f', '#2fbf71', '#2d9cff', '#9b5de5', '#ff6fb5'];
  M.INK.forEach((c, i) => { M.SKINS['ink' + i] = S(c, c, c, c, [0.3, 0, 0]); });

  App.Code3DMesh = M;
})(typeof window !== 'undefined' ? window.App : globalThis.App);
