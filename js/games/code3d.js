/* Đảo Lập Trình 3D – phần 2: hòn đảo bay trên mây, thú cưng của bé "có hồn", máy quay và hiệu ứng.
   Lớp Board3D chỉ lo phần NHÌN, dùng thay cho bàn 2D trong js/games/code-ui.js (cùng các hàm: reset, step, mark, cheer, destroy).
   Luật chơi và kết quả từng bước nằm ở code-core.js. Bộ dựng hình (WebGL2) dùng chung với Đảo Cờ Vua: chess3d-gl.js.
   Chuyển động cho bé thích thú (sửa ở đây):
     ACT      – các động tác: nhún nhảy, vẫy tay, lắc đầu, choáng váng, rũ nước, ăn mừng…
     CRASH    – bốn kiểu hỏng: đụng cây (lá rụng, hoa mắt), đụng đá, rơi tõm xuống hồ, hụt chân rơi khỏi đảo rồi được khinh khí cầu chở về
     idle()   – lúc rảnh: chớp mắt, ngoái nhìn món ăn, vẫy đuôi, làm trò
     TOY      – bé chạm vào cây, đá, hoa, cối xay gió, khinh khí cầu… thì mỗi thứ đáp lại một kiểu
   Tiết kiệm pin: đứng yên thì vẽ khoảng 30 hình mỗi giây, bé không chạm 60 giây thì dừng hẳn. */
(function (App) {
  'use strict';
  const C = App.Code;
  const E = App.Chess3DGL;
  const M = App.Code3DMesh, M3 = App.Chess3DMesh;
  const { h, clamp } = App.U;
  const mdl = E.mat.model, mul = E.mat.mul;
  const PI = Math.PI, TAU = PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (l) => App.U.pick(l);
  const ease = {
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t,
    back: (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2),
    bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
  };
  const damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
  const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const turnTo = (from, to) => { let a = (to - from) % TAU; if (a > PI) a -= TAU; if (a < -PI) a += TAU; return a; };
  const YAW = { R: 0, U: PI / 2, L: PI, D: -PI / 2 };
  const IS1 = [1, 1, 1];
  const GRASS = -0.07;        // mặt cỏ thấp hơn mặt gạch một chút
  const SIZE = 0.96;          // cỡ thú cưng so với ô

  // ===== Hình khối cần có: dựng sẵn khi bé mở bản đồ =====
  E.skins(M.SKINS);
  const pet = () => App.Store.state.pet;
  const kindOf = () => App.Rewards.petKind(pet()).id;
  const favOf = () => App.Rewards.petKind(pet()).fav;
  const worn = () => Object.values(pet().wear || {}).filter((id) => id && M.acc[id]);
  function jobs() {
    const k = kindOf(), out = [];
    for (const p of ['head', 'body', 'arm', 'foot', 'tail']) out.push([`pet-${k}-${p}`, () => M.pet[p](k)]);
    out.push(['pet-eyes', M.pet.eyes]);
    if (M.wings(k)) out.push(['pet-wing', M.pet.wing]);
    for (const a of worn()) out.push(['acc-' + a, M.acc[a]]);
    const fav = favOf();
    out.push(['f-' + fav, M.food[fav]]);
    for (const n of Object.keys(M.things)) out.push(['o-' + n, M.things[n]]);
    out.push(['islet', () => M.island(1.35, 1.25)]);
    for (const n of ['pine', 'tree', 'rock', 'bush', 'mushroom', 'flower', 'wing']) out.push([n, () => M3.prop(n)]);
    return out;
  }
  async function prepare() {
    const list = jobs();
    E.group('code', list);
    await E.prepare('code');
    for (const [id, make] of list) E.need(id, make); // thú cưng hay phụ kiện vừa đổi
  }

  // ===== Sân khấu =====
  const S = {
    view: null, time: 0, parts: [], tweens: [], decals: [], raf: 0, last: 0, touched: 0, flew: false, ema: 0, samples: 0, wasFast: false,
    cam: { az: 0, el: 0.95, taz: 0, tel: 0.95, focus: 0, tfocus: 0, fx: 0, fz: 0, shake: 0 },
  };
  const EYES = { '3d': { el: 0.8, fov: 0.42 }, top: { el: 1.36, fov: 0.3 } };
  // Chạy một chuyển động: fn(t) với t từ 0 tới 1; trả về Promise khi xong (hoặc khi rời màn hình)
  function tween(dur, fn, { delay = 0, shadow = true } = {}) {
    return new Promise((resolve) => { S.tweens.push({ t: -delay, dur, fn, resolve, shadow }); wake(); });
  }
  const endAll = () => { const l = S.tweens; S.tweens = []; l.forEach((w) => w.resolve()); };

  // ---- Hạt nhỏ: kind 0 tia sáng · 1 pháo giấy · 2 sao · 3 giọt nước · 4 trái tim · 5 bụi, mây ----
  const FUN = [[1, 0.42, 0.42], [1, 0.77, 0.19], [0.2, 0.77, 0.39], [0.24, 0.55, 1], [0.64, 0.35, 0.94], [1, 0.49, 0.71], [1, 0.62, 0.26]];
  const LEAF = [[0.35, 0.78, 0.3], [0.55, 0.86, 0.35], [1, 0.8, 0.3]];
  function part(kind, x, y, z, o = {}) {
    if (S.parts.length >= E.NPART) return;
    const life = o.life || 0.8;
    S.parts.push({ kind, x, y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g == null ? 5 : o.g, drag: o.drag || 0, size: o.size || 0.12, grow: o.grow || 0, c: o.c || [1, 0.85, 0.4], a: o.a == null ? 1 : o.a, rot: o.rot == null ? R(0, TAU) : o.rot, vr: o.vr || 0, life, max: life, fade: o.fade || life * 0.5 });
  }
  const around = (n, f) => { for (let k = 0; k < n; k++) { const a = R(0, TAU); f(Math.cos(a), Math.sin(a), k); } };
  const FX = {
    dust: (x, z, n = 7, y = 0.04) => around(n, (c, s) => { const v = R(0.4, 1); part(5, x + c * 0.2, y, z + s * 0.2, { vx: c * v, vz: s * v, vy: R(0.2, 0.6), g: 0.6, drag: 3.5, size: R(0.14, 0.26), grow: 1.1, c: [1, 0.95, 0.84], a: 0.5, life: R(0.3, 0.55) }); }),
    sparkle: (x, y, z, n = 16, col = [1, 0.82, 0.3]) => around(n, (c, s, k) => { const b = R(-0.3, 1.2), v = R(0.8, 2.4); part(k % 3 ? 0 : 2, x, y, z, { vx: c * Math.cos(b) * v, vy: Math.sin(b) * v + 0.8, vz: s * Math.cos(b) * v, g: 3.4, drag: 1.6, size: k % 3 ? R(0.14, 0.3) : R(0.1, 0.18), c: k % 3 ? col : [1, 0.86, 0.25], vr: R(-5, 5), life: R(0.5, 0.95) }); }),
    hearts: (x, y, z, n = 5) => { for (let k = 0; k < n; k++) part(4, x + R(-0.25, 0.25), y + R(0, 0.2), z, { vx: R(-0.4, 0.4), vy: R(0.8, 1.5), g: -0.2, drag: 0.8, size: R(0.15, 0.24), c: [1, 0.36, 0.55], rot: R(-0.35, 0.35), vr: R(-0.6, 0.6), life: R(0.9, 1.4) }); },
    confetti(w, d, n = 60) { for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1; part(k % 7 === 0 ? 2 : 1, s * (w / 2 + 0.5), 0.1, R(-0.2, d / 2 + 0.4), { vx: -s * R(0.4, 2.4), vy: R(4, 7), vz: R(-1.8, 0.4), g: 6, drag: 0.8, size: R(0.1, 0.17), c: pick(FUN), vr: R(-7, 7), life: R(1.2, 2), fade: 0.4 }); } },
    splash(x, z, n = 26) { around(n, (c, s) => { const v = R(0.3, 1.3); part(3, x + c * 0.12, -0.04, z + s * 0.12, { vx: c * v, vy: R(1.8, 3.8), vz: s * v, g: 9, size: R(0.07, 0.16), c: [0.86, 0.97, 1], a: 0.95, life: R(0.45, 0.85) }); }); for (let k = 0; k < 3; k++) ripple(x, z, 0.5 + k * 0.12, 0.9, k * 0.15); },
    puff: (x, y, z, n = 16, k = 1) => around(n, (c, s) => { const v = R(0.5, 1.6) * k; part(5, x + c * 0.3 * k, y, z + s * 0.3 * k, { vx: c * v, vz: s * v, vy: R(0.3, 1.3) * k, g: 0.8, drag: 2.4, size: R(0.5, 0.95) * k, grow: 0.9, c: [1, 1, 1], a: 0.85, life: R(0.6, 1.1) }); }),
    leaves: (x, y, z, n) => { for (let k = 0; k < n; k++) part(k % 5 ? 1 : 2, x + R(-0.35, 0.35), y * R(0.6, 1.05), z + R(-0.3, 0.3), { vx: R(-0.9, 0.9), vy: R(0.4, 1.8), vz: R(-0.2, 1), g: 2.2, drag: 1.5, size: R(0.08, 0.14), c: pick(LEAF), vr: R(-6, 6), life: R(0.9, 1.5) }); },
    firework(x, y, z) { const c = pick(FUN); for (let k = 0; k < 30; k++) { const a = R(0, TAU), b = Math.asin(R(-1, 1)), s = R(1.7, 2.5); part(k % 4 ? 0 : 2, x, y, z, { vx: Math.cos(a) * Math.cos(b) * s, vy: Math.sin(b) * s, vz: Math.sin(a) * Math.cos(b) * s, g: 2.2, drag: 1.9, size: R(0.18, 0.3), c, life: R(0.7, 1.15), vr: R(-4, 4) }); } },
  };
  function ripple(x, z, size, dur, delay = 0, y = -0.03, c = [1, 1, 1], a = 0.8) {
    const d = { kind: 3, x, y, z, size, c, a, t: 0 };
    tween(dur, (t) => { d.t = t; if (!S.decals.includes(d) && t < 1) S.decals.push(d); }, { delay, shadow: false }).then(() => { S.decals = S.decals.filter((q) => q !== d); });
  }
  const shake = (a) => { if (!calm()) S.cam.shake = Math.max(S.cam.shake, a); };

  // ===== Động tác của thú cưng: t từ 0 tới 1 → độ lệch so với tư thế đứng =====
  // y: cao thêm · sq: co giãn · yaw: xoay · roll: nghiêng trái phải · pt: ngửa / cúi · hy, hp, hr: đầu ngoái / ngẩng / nghiêng
  // la, ra: tay trái, tay phải (0 = buông xuôi, 2.7 = giơ cao) · sp: dang tay · eye: độ mở mắt · x: rung ngang
  const hop = (t, n, hh) => { const u = (t * n) % 1; return { y: Math.sin(PI * u) * hh * (1 - t * 0.35), sq: 0.12 * Math.sin(PI * u) - 0.2 * Math.pow(Math.cos(PI * u), 10) }; };
  const bell = (t, a = 0.2) => clamp(Math.min(t, 1 - t) / a, 0, 1); // vào từ từ, ra từ từ
  const ACT = {
    hop: [0.5, (t) => hop(t, 2, 0.16)],
    land: [0.34, (t) => ({ sq: -0.26 * Math.exp(-t * 5) * Math.cos(t * 15) })],
    joy: [1.1, (t) => ({ ...hop(t, 2, 0.5), yaw: ease.io(t) * TAU, la: 2.7 * bell(t), ra: 2.7 * bell(t), eye: 0.25 })],
    cheer: [1.3, (t) => ({ ...hop(t, 3, 0.34), roll: Math.sin(t * PI * 6) * 0.14 * (1 - t), la: 2.6 * bell(t), ra: 2.6 * bell(t), eye: 0.25 })],
    wave: [1.3, (t) => ({ ra: (2.5 + Math.sin(t * 26) * 0.4) * bell(t), hr: 0.2 * bell(t), y: Math.abs(Math.sin(t * PI * 2)) * 0.04 })],
    no: [0.8, (t) => ({ hy: Math.sin(t * PI * 6) * 0.55 * (1 - t * 0.6), hp: -0.12 * bell(t) })],
    look: [1.5, (t) => ({ hy: Math.sin(t * TAU) * 0.85, hr: Math.sin(t * TAU) * 0.12, ra: 1.9 * bell(t) })],
    think: [1.4, (t) => ({ hr: 0.3 * bell(t), hp: 0.18 * bell(t), ra: 1.7 * bell(t), sp: 0.1 })],
    dizzy: [1.15, (t) => { const k = bell(t, 0.15); return { roll: Math.sin(t * 13) * 0.13 * k, hr: Math.sin(t * 13 + 1) * 0.3 * k, hy: Math.cos(t * 13) * 0.3 * k, sq: -0.08 * k, la: 0.5 * k, ra: 0.5 * k, eye: 0.45 }; }],
    drip: [0.75, (t) => ({ roll: Math.sin(t * 62) * 0.16 * bell(t, 0.12), hy: Math.sin(t * 62 + 1) * 0.4 * bell(t, 0.12), sp: 0.9 * bell(t), eye: 0.2 })],
    giggle: [0.9, (t) => ({ roll: Math.sin(t * PI * 8) * 0.1 * (1 - t), sq: -0.05 * Math.abs(Math.sin(t * PI * 8)), hp: 0.2 * bell(t), la: 1 * bell(t), ra: 1 * bell(t), eye: 0.22 })],
    stretch: [1.4, (t) => ({ sq: 0.12 * bell(t, 0.35), la: 2.8 * bell(t, 0.35), ra: 2.8 * bell(t, 0.35), hp: 0.25 * bell(t, 0.35), eye: 0.3 })],
    sniff: [1.1, (t) => ({ pt: -0.2 * bell(t), hp: -0.25 * bell(t) + Math.sin(t * 40) * 0.05 * bell(t) })],
    yum: [0.75, (t) => ({ hp: -0.1 + Math.abs(Math.sin(t * PI * 4)) * 0.28, la: 1.5 * bell(t), ra: 1.5 * bell(t), eye: 0.22, sq: 0.05 * Math.sin(t * PI * 8) })],
  };
  const TRICKS = ['wave', 'hop', 'stretch', 'think', 'sniff'];

  // ===== Thú cưng =====
  function makePet(x, z, yaw) {
    const k = kindOf(), id = `pet-${k}-`;
    const it = (mesh, skin) => ({ mesh, skin, m: null, is: IS1 });
    const p = {
      x, y: 0, z, yaw, pt: 0, roll: 0, pv: 0, sc: 1, sq: 0, leg: 0, flail: 0, hy: 0, look: null, act: null, run: 0, glad: 0, blink: 0, nextBlink: 2, hidden: false,
      body: it(id + 'body', k), head: it(id + 'head', k), eyes: it('pet-eyes', 'eyes'), tail: it(id + 'tail', k),
      arms: [it(id + 'arm', k), it(id + 'arm', k)], feet: [it(id + 'foot', k), it(id + 'foot', k)],
      wings: M.wings(k) ? [it('pet-wing', k), it('pet-wing', k)] : [],
      acc: worn().map((a) => ({ ...it('acc-' + a, a), neck: M.NECK.includes(a) })), pen: null,
    };
    p.all = [p.body, p.head, p.eyes, p.tail, ...p.arms, ...p.feet, ...p.wings, ...p.acc];
    return p;
  }
  const act = (p, name, delay = 0) => { const [dur, f] = ACT[name]; p.act = { name, t: -delay, dur, f }; wake(); };
  function posePet(p, dt, size) {
    const T = S.time;
    let a = {};
    if (p.act) {
      p.act.t += dt;
      if (p.act.t >= p.act.dur) p.act = null; else if (p.act.t > 0) a = p.act.f(p.act.t / p.act.dur);
    }
    // Chớp mắt
    p.nextBlink -= dt;
    if (p.nextBlink < 0) { p.nextBlink = R(1.6, 4.5); p.blink = 1; }
    p.blink = Math.max(0, p.blink - dt * 7);
    const open = Math.max(0.08, (a.eye || 1) * (1 - Math.sin(PI * p.blink)));
    // Ngoái đầu nhìn theo một hướng
    const want = p.look == null ? 0 : clamp(turnTo(p.yaw, p.look), -0.95, 0.95);
    p.hy = damp(p.hy, want, 7, dt);
    const s = clamp(1 + p.sq + (a.sq || 0) + 0.012 * Math.sin(T * 2.6), 0.35, 1.5), w = 1 / Math.sqrt(s), K = size * p.sc;
    p.wy = p.y + (a.y || 0);
    const root = mul(mdl({ x: p.x + (a.x || 0), y: p.wy, z: p.z, yaw: p.yaw + (a.yaw || 0), pt: p.pt + (a.pt || 0), pv: p.pv }), mdl({ rx: p.roll + (a.roll || 0), pv: p.pv, sx: w * K, sy: s * K, sz: w * K }));
    const is = [1 / (w * w), 1 / (s * s), 1 / (w * w)];
    for (const q of p.all) q.is = is;
    const at = (o) => mul(root, mdl(o));
    p.body.m = root;
    p.head.m = at({ x: 0.02, y: 0.62, yaw: p.hy + (a.hy || 0), pt: 0.2 + (a.hp || 0) + Math.sin(T * 2.6) * 0.015, rx: a.hr || 0, pv: -0.2 });
    p.eyes.m = mul(p.head.m, mdl({ x: 0.235, y: 0.03, sy: open }));
    p.eyes.is = [1, 1 / (open * open), 1];
    const swing = Math.sin(p.leg) * 0.9, fl = p.flail;
    p.arms.forEach((q, i) => { const g = i ? -1 : 1; q.m = at({ x: 0.03, y: 0.335, z: g * 0.15, pt: (i ? -swing : swing) + (i ? a.la || 0 : a.ra || 0) + fl * (1.6 + Math.sin(T * 34 + i * 2) * 1.1), rx: -g * (0.22 + (a.sp || 0) + fl * 0.9) }); });
    p.feet.forEach((q, i) => { const g = i ? -1 : 1, u = Math.sin(p.leg + (i ? 0 : PI)); q.m = at({ x: u * 0.09, y: Math.max(0, Math.cos(p.leg + (i ? 0 : PI))) * 0.06 * (p.leg ? 1 : 0), z: g * 0.088, pt: fl ? Math.sin(T * 30 + i * 3) * 0.7 * fl : u * 0.35 }); });
    p.glad = Math.max(0, p.glad - dt);
    const wag = p.glad > 0 ? Math.sin(T * 17) * 0.6 : Math.sin(T * 4.2) * 0.22;
    p.tail.m = at({ x: -0.14, y: 0.14, yaw: wag, pt: -0.1 - (p.y > 0.05 ? 0.3 : 0) });
    const flap = (p.wy > 0.06 || fl || p.glad > 0 ? Math.sin(T * 26) * 0.6 : Math.sin(T * 3) * 0.12) - 0.35;
    p.wings.forEach((q, i) => { q.m = i ? at({ x: -0.22, y: 0.33, z: -0.05, yaw: PI - flap }) : at({ x: -0.1, y: 0.33, z: 0.05, yaw: flap }); });
    p.acc.forEach((q) => { q.m = q.neck ? at({ x: 0.01, y: 0.415 }) : p.head.m; });
    if (p.pen) p.pen.m = mul(p.arms[0].m, mdl({ x: 0.075, y: -0.33, z: 0.03, rx: 0.15, pt: 0.35 }));
    return !!p.act || p.blink > 0 || Math.abs(p.hy - want) > 0.01;
  }

  // ===== Bàn chơi 3D cho một màn =====
  // o: { lv, g, host, eye: '3d' | 'top', guessing, onPick(x, y) }
  function Board3D(o) {
    const { lv, g, host } = o;
    const W = g.w, H = g.h, X = (x) => x - (W - 1) / 2, Z = (y) => y - (H - 1) / 2;
    const world = clamp(App.Curriculum.code.topics.findIndex((t) => t.stages.some((s) => (s.levels || []).some((l) => l.id === lv.id))) + 1, 1, 5);
    const size = SIZE * (g.pen ? 0.8 : 1);
    const hx = Math.max(W / 2 + 0.48, 1.25), hz = Math.max(H / 2 + 0.48, 1.2);
    const isle = `isle:${W}x${H}`;
    let dropped = false, falls = 0, crashes = 0, nextTrick = R(3, 5), dizzyT = 0, markAt = null, flying = null, won = false, unsettled = false, busyPet = false, press = null;
    const over = h('div.ch-over');
    const tag = h('div.ch-tag', h('span', '🎯'));
    tag.hidden = true;
    over.appendChild(tag);

    // ---- Đồ vật cố định: đất, gạch, hồ, cây, đá, xu, món ăn ----
    const ground = [], solid = [], soft = [], tiles = [];
    const item = (mesh, skin, q, list, more = {}) => { const it = { mesh, skin, is: IS1, q, m: mdl(q), ...more }; list.push(it); return it; };
    E.need(isle, () => M.island(hx, hz));
    item(isle, 'isle', { y: GRASS }, ground);
    const things = []; // những thứ chạm vào được, hoặc biết lắc
    const thing = (kind, mesh, skin, x, z, s, yaw, list, more = {}) => { const it = item(mesh, skin, { x, y: GRASS, z, yaw, sx: s, sy: s, sz: s }, list, { kind, x, z, s, yaw, y0: GRASS, ph: x * 3 + z * 5, k: 1, ...more }); things.push(it); return it; };
    const blockAt = {};
    const key = (x, y) => x + ',' + y;
    const seed = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + lv.id.charCodeAt(0) * 7.3) * 43758.5453; return v - Math.floor(v); };
    const coins = [];
    let food = null;
    lv.map.forEach((row, y) => row.split('').forEach((ch, x) => {
      const wx = X(x), wz = Z(y), r = seed(x, y);
      if (ch === '#') blockAt[key(x, y)] = r < 0.5 ? thing('tree', 'tree', 'tree', wx, wz, 0.5 + r * 0.12, r * 9, solid) : thing('tree', 'pine', r < 0.75 ? 'pine' : 'pine2', wx, wz, 0.5 + r * 0.1, r * 9, solid);
      else if (ch === '^') blockAt[key(x, y)] = thing('rock', 'rock', 'rock', wx, wz, 0.72 + r * 0.1, r * 6, solid);
      else if (ch === '~') { item('o-pool', 'pool', { x: wx, y: GRASS + 0.018, z: wz, sx: 0.999, sz: 0.999 }, ground); blockAt[key(x, y)] = { kind: 'water' }; if (r < 0.45) thing('duck', 'o-duck', 'duck', wx + 0.1, wz, 0.8, r * 12, solid, { y0: GRASS, swim: 1 }); } else {
        const t = item('o-tile', `t${world}${(x + y) % 2 ? 'b' : 'a'}`, { x: wx, z: wz }, ground);
        Object.assign(t, { x: wx, z: wz, cx: x, cy: y, up: 0, hit: 0 });
        tiles.push(t);
        if (ch === 'o') { const c = { x: wx, z: wz, i: coins.length, got: 0, ph: coins.length * 1.3, it: { mesh: 'o-coin', skin: 'coin', is: IS1, m: null, noShadow: true } }; coins.push(c); }
        if (ch === 'G') food = { x: wx, z: wz, k: 1, y: 0, spin: 0, it: { mesh: 'f-' + favOf(), skin: 'f-' + favOf(), is: IS1, m: null, noShadow: true } };
      }
    }));
    const tileAt = (x, y) => tiles.find((t) => t.cx === x && t.cy === y);
    // Hoa, nấm ở mép cỏ; cờ ở chỗ xuất phát
    const rim = [];
    for (let k = 0; k < 9; k++) {
      const a = seed(k, 31) * TAU, c = Math.cos(a), s = Math.sin(a), t = Math.min((hx - 0.2) / Math.abs(c || 1e-6), (hz - 0.2) / Math.abs(s || 1e-6));
      const x = c * t * 0.985, z = s * t * 0.985;
      if (Math.abs(x) < W / 2 + 0.08 && Math.abs(z) < H / 2 + 0.08) continue;
      if (Math.abs(x) > hx - 0.55 && Math.abs(z) > hz - 0.55) continue;
      if (rim.some((q) => Math.hypot(q.x - x, q.z - z) < 0.5)) continue;
      const m = seed(k, 77);
      rim.push(m < 0.72 ? thing('flower', 'flower', m < 0.36 ? 'flowerA' : 'flowerB', x, z, 0.62, m * 20, soft) : thing('mushroom', 'mushroom', 'mushroom', x, z, 0.5, m * 20, soft));
    }
    const sx = X(g.start.x), sz = Z(g.start.y);

    // ---- Phía xa: đảo nhỏ có cối xay gió, khinh khí cầu, mây ----
    const far = [];
    const islet = (x, y, z, s) => { const it = item('islet', 'isle', { x, y, z, sx: s, sy: s, sz: s }, far); return Object.assign(it, { bob: R(0, 6), s, y0: y, x, z, kids: [] }); };
    const isletL = islet(-hx - 1.5, -1.5, -hz - 1.9, 0.8), isletR = islet(hx + 1.9, -1.9, -hz - 1.1, 0.75), isletF = islet(hx + 1.7, -2.6, hz + 0.5, 0.5);
    const kid = (b, mesh, skin, x, z, s, yaw, kind, y = 0) => { const it = item(mesh, skin, {}, far, { b, lx: x, ly: y, lz: z, s, yaw, kind }); b.kids.push(it); return it; };
    const mill = kid(isletL, 'o-mill', 'mill', 0.1, -0.1, 1.15, -0.75, 'mill');
    const blades = kid(isletL, 'o-blades', 'mill', 0.1, -0.1, 1.15, -0.75, 'blades');
    kid(isletL, 'bush', 'bush', -0.8, 0.5, 0.45, 1, 'bush'); kid(isletL, 'flower', 'flowerA', 0.75, 0.75, 0.8, 1, 'flower');
    kid(isletR, 'tree', 'tree', -0.3, -0.2, 0.85, 2, 'tree'); kid(isletR, 'pine', 'pine', 0.65, 0.1, 0.65, 1, 'tree'); kid(isletR, 'mushroom', 'mushroom', -0.7, 0.75, 0.8, 1, 'mushroom');
    kid(isletF, 'pine', 'pine2', 0, 0, 0.8, 0, 'tree');
    const balloons = [{ skin: 'balloonB', r: hx + 0.8, sp: 0.07, ph: 0.2, y: -2.5, s: 0.95, z: -hz - 2.2 }, { skin: 'balloonA', r: 0.4, sp: 0.23, ph: 2, y: -3.1, s: 0.85, z: hz * 0.3, off: -hx - 1.15 }]
      .map((b) => ({ off: 0, ...b, x: 0, kind: 'balloon', it: { mesh: 'o-balloon', is: IS1, m: null, skin: b.skin } }));
    const clouds = [[-hx - 1.2, -2.6, hz + 0.6, 1.1], [hx + 3.4, -3.4, 0.6, 1.5], [-hx - 3.6, -3, -0.6, 1.3], [0.8, -3.2, -hz - 3.6, 1.6], [1.2, -3.6, hz + 1.5, 1.2]]
      .map(([x, y, z, s], i) => ({ x, y, z, s, ph: i * 2.1, it: { mesh: 'o-cloud', skin: 'cloud', is: IS1, m: null } }));
    const flies = [{ skin: 'wingA', ph: 0, r: 0.62, sp: 0.5 }, { skin: 'wingB', ph: 3.4, r: 0.74, sp: -0.4 }];

    // ---- Nét vẽ (Thế giới 5) ----
    const ink = [], guide = g.pen && !lv.guess ? [...C.target(lv)].map((k) => ({ k, ...C.edgeLine(k), done: false })) : [];
    let pulse = 0;

    // ---- Thú cưng ----
    const strict = g.turns;                                        // màn quay hướng: phải nhìn đúng hướng, có mũi tên chỉ phía trước
    const faceKid = -PI / 2 + 0.35;                                // quay mặt về phía bé
    const home = () => (strict ? YAW[g.face] : faceKid);
    const p = makePet(sx, sz, home());
    if (g.pen) { p.pen = { mesh: 'o-pencil', skin: 'pencil', is: IS1, m: null }; p.all.push(p.pen); }
    const arrow = { mesh: 'o-arrow', skin: 'arrow', is: IS1, m: null, k: strict ? 1 : 0 };
    const flag = item('o-flag', 'flagS', { x: sx - 0.34, z: sz - 0.34, sx: 0.85, sy: 0.85, sz: 0.85 }, soft);
    p.look = food ? Math.atan2(-(food.z - sz), food.x - sx) : null;
    let pace = 1;

    const alive = (run) => !dropped && S.view === V && p.run === run;
    const flat = () => { p.pt = p.roll = p.pv = p.sq = p.leg = p.flail = 0; p.sc = 1; p.hidden = false; };
    // Một cú nhảy từ chỗ đang đứng tới (x, z)
    async function jump(run, x1, z1, dur, high, { y1 = 0, yaw = null, legs = true, half = null } = {}) {
      const x0 = p.x, z0 = p.z, y0 = p.y, w0 = p.yaw, dw = yaw == null ? 0 : turnTo(w0, yaw);
      let did = false;
      await tween(dur, (t) => {
        if (p.run !== run) return;
        const k = clamp((t - 0.1) / 0.84, 0, 1);
        p.x = lerp(x0, x1, ease.io(k)); p.z = lerp(z0, z1, ease.io(k));
        p.y = lerp(y0, y1, k) + Math.sin(PI * k) * high;
        p.yaw = w0 + dw * Math.min(1, t * 2.6);
        p.sq = t < 0.12 ? -0.2 * Math.sin((t / 0.12) * PI) : 0.1 * Math.sin(PI * k);
        p.leg = legs ? t * TAU : 0;
        if (half && !did && t > half[0]) { did = true; half[1](); }
      });
      if (p.run !== run) return;
      p.x = x1; p.z = z1; p.y = y1; p.sq = 0; p.leg = 0;
    }
    const starsOn = (s) => { dizzyT = s; };

    // ===== Bốn kiểu hỏng =====
    const CRASH = {
      // Đụng cây, đụng đá: khựng lại, vật rung lên, bật về chỗ cũ, hoa mắt
      async solid(run, s, kind) {
        const [dx, dz] = C.DIR[s.d], b = blockAt[key(s.x + dx, s.y + dz)], x0 = X(s.x), z0 = Z(s.y);
        await jump(run, x0 + dx * 0.34, z0 + dz * 0.34, 0.26, 0.16, { yaw: YAW[s.d] });
        if (!alive(run)) return;
        App.Sound.play(kind === 'rock' ? 'knock' : 'thud');
        shake(0.05);
        if (b) wobble(b, kind === 'rock' ? 'rock' : 'tree');
        FX.sparkle(x0 + dx * 0.5, 0.45, z0 + dz * 0.5, 10, [1, 0.9, 0.5]);
        await tween(0.1, (t) => { if (p.run === run) p.sq = -0.3 * Math.sin(PI * t); });
        await jump(run, x0, z0, 0.3, 0.24, { legs: false });
        if (!alive(run)) return;
        act(p, 'dizzy'); starsOn(1.1);
        await tween(0.75 / pace, () => {});
      },
      // Gặp nước: tõm! Chìm nghỉm, nổi lên, nhảy về bờ rồi rũ nước
      async water(run, s) {
        const [dx, dz] = C.DIR[s.d], x0 = X(s.x), z0 = Z(s.y), x1 = x0 + dx * 0.95, z1 = z0 + dz * 0.95;
        await jump(run, x1, z1, 0.46, 0.5, { y1: -0.12, yaw: YAW[s.d] });
        if (!alive(run)) return;
        App.Sound.play('splash'); FX.splash(x1, z1);
        await tween(0.32, (t) => { if (p.run === run) p.y = lerp(-0.12, -0.95, ease.out(t)); });
        await tween(0.75 / pace, (t) => { if (p.run !== run) return; p.y = lerp(-0.95, -0.36, ease.back(clamp(t * 1.7, 0, 1))) + Math.sin(t * 9) * 0.03; p.flail = t > 0.2 ? 0.55 : 0; if (Math.random() < 0.2) part(3, x1 + R(-0.3, 0.3), 0, z1 + R(-0.3, 0.3), { vy: R(0.6, 1.6), g: 6, size: 0.08, c: [0.86, 0.97, 1], life: 0.4 }); });
        if (!alive(run)) return;
        p.flail = 0;
        ripple(x1, z1, 0.6, 0.7); App.Sound.play('splash');
        await jump(run, x0, z0, 0.42, 0.45);
        if (!alive(run)) return;
        act(p, 'drip');
        for (let k = 0; k < 4; k++) tween(0.01, () => {}, { delay: 0.08 + k * 0.12, shadow: false }).then(() => alive(run) && around(5, (c, q) => part(3, x0 + c * 0.2, 0.45, z0 + q * 0.2, { vx: c * 1.6, vz: q * 1.6, vy: R(0.5, 1.5), g: 6, size: 0.09, c: [0.8, 0.95, 1], life: 0.5 })));
        await tween(0.7 / pace, () => {});
      },
      // Ra ngoài mép: chới với, rơi xuống mây, rồi khinh khí cầu chở về
      async edge(run, s) {
        const [dx, dz] = C.DIR[s.d], x0 = X(s.x), z0 = Z(s.y);
        const reach = dx ? hx - dx * x0 : hz - dz * z0, x1 = x0 + dx * (reach - 0.1), z1 = z0 + dz * (reach - 0.1), x2 = x1 + dx * 0.95, z2 = z1 + dz * 0.95;
        await jump(run, x1, z1, 0.34, 0.18, { yaw: YAW[s.d] });
        if (!alive(run)) return;
        const quick = falls++ ? 1.5 : 1; // lần sau diễn nhanh hơn
        await tween(0.6 / quick / pace, (t) => { if (p.run !== run) return; p.flail = 1; p.pt = -0.3 * Math.sin(t * PI * 3) * (0.4 + t) - 0.2 * t; });
        if (!alive(run)) return;
        App.Sound.play('whoosh');
        await tween(0.75, (t) => {
          if (p.run !== run) return;
          p.x = lerp(x1, x2, ease.out(t)); p.z = lerp(z1, z2, ease.out(t)); p.y = Math.sin(PI * Math.min(1, t * 1.6)) * 0.28 - 5.2 * t * t;
          p.pv = 0.35; p.pt = -0.2 - ease.in(t) * 5.2; p.sc = 1 - 0.35 * t;
        });
        if (!alive(run)) return;
        FX.puff(p.x, p.y + 0.3, p.z, 18, 0.8);
        App.Sound.play('pop');
        p.hidden = true; p.flail = 0; p.pt = p.pv = 0; p.sc = 1;
        // Khinh khí cầu chở về
        const b = flying = { x: x2, y: -5, z: z2, s: 1.45, it: { mesh: 'o-balloon', skin: 'balloonA', is: IS1, m: null } };
        const ride = () => { p.x = b.x; p.z = b.z; p.y = b.y + 0.05 * b.s; };
        ride(); p.hidden = false; p.yaw = faceKid;
        act(p, 'wave', 0.2);
        await tween(0.95 / quick / pace, (t) => { if (p.run !== run) return; const k = ease.out(t); b.y = lerp(-5, 0.9, k); b.x = x2 + dx * 0.25 * Math.sin(PI * t); b.z = z2 + dz * 0.25 * Math.sin(PI * t); ride(); });
        await tween(0.65 / quick / pace, (t) => { if (p.run !== run) return; const k = ease.io(t); b.x = lerp(x2, x0, k); b.z = lerp(z2, z0, k); b.y = lerp(0.9, 0.45, k); ride(); });
        if (!alive(run)) return;
        tween(1.1, (t) => { if (flying !== b) return; b.y = 0.45 + ease.in(t) * 6; b.x = x0 + t * 1.2; b.z = z0 - t * 1.5; b.s = 1.45 * (1 - 0.5 * t); }, { shadow: false }).then(() => { if (flying === b) flying = null; });
        const y0 = p.y;
        await tween(0.3, (t) => { if (p.run === run) p.y = lerp(y0, 0, ease.in(t)); });
        if (!alive(run)) return;
        p.y = 0; act(p, 'land'); FX.dust(x0, z0, 8); App.Sound.play('knock');
        await tween(0.25, () => {});
      },
    };

    // ===== Các hàm mà code-ui.js gọi =====
    const V = {
      is3D: true, kind: o.eye, eye: o.eye, pressing: false,
      mount() {
        host.classList.add('d3');
        S.view = V;
        if (performance.now() - (S.left || 0) > 900) S.parts = [];
        S.decals = []; endAll();
        host.append(E.canvas, over);
        fitBox();
        V.layout();
        const go = EYES[V.eye], c = S.cam;
        c.taz = 0; c.tel = go.el; c.tfocus = c.focus = 0; c.shake = 0;
        if (!S.flew && !calm()) { S.flew = true; c.az = -0.9; c.el = 0.35; } // lần đầu: máy quay lượn vào
        S.touched = S.last = performance.now();
        document.addEventListener('pointerdown', touched, true);
        host.addEventListener('pointerdown', down);
        if (window.ResizeObserver) { V.ro = new ResizeObserver(() => { V.layout(); wake(); }); V.ro.observe(host); }
        intro();
        wake();
      },
      destroy() {
        dropped = true; p.run++;
        document.removeEventListener('pointerdown', touched, true);
        host.removeEventListener('pointerdown', down);
        if (V.ro) V.ro.disconnect();
        host.classList.remove('d3');
        over.remove();
        if (S.view === V) { endAll(); S.view = null; S.left = performance.now(); E.canvas.remove(); if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
      },
      layout() {
        const w = host.clientWidth, hh = host.clientHeight;
        if (!w || !hh) return;
        aspect = w / hh; V.w = w; V.h = hh;
        E.resize(w, hh);
      },
      setEye(m) { V.eye = V.kind = m; S.cam.taz = 0; S.cam.tel = EYES[m].el; fitBox(); wake(); },
      // Chuẩn bị chạy: số bước nhiều thì đi nhanh hơn
      start(n) { pace = n > 14 ? 1.5 : n > 8 ? 1.2 : 1; busyPet = true; p.act = null; p.look = null; },
      // Về chỗ xuất phát, xu trở lại, xóa vết đi và nét vẽ
      reset() {
        const run = ++p.run;
        busyPet = false; won = false; flying = null; dizzyT = 0; S.cam.tfocus = 0;
        flat(); p.act = null;
        tiles.forEach((t) => { t.on = 0; });
        coins.forEach((c) => { c.got = 0; c.gone = false; });
        if (food) { food.k = 1; food.y = 0; food.gone = false; }
        ink.length = 0; guide.forEach((q) => { q.done = false; });
        pulse = 0;
        const x0 = p.x, z0 = p.z, y0 = Math.max(p.y, -0.4), w0 = p.yaw, dw = turnTo(w0, home()), d = Math.hypot(sx - x0, sz - z0);
        p.look = food ? Math.atan2(-(food.z - sz), food.x - sx) : null;
        if (d < 0.02 && Math.abs(y0) < 0.02) { p.y = 0; tween(0.25, (t) => { if (p.run === run) p.yaw = w0 + dw * ease.io(t); }); return; }
        App.Sound.play('whoosh');
        tween(0.4, (t) => { if (p.run !== run) return; const k = ease.io(t); p.x = lerp(x0, sx, k); p.z = lerp(z0, sz, k); p.y = lerp(y0, 0, k) + Math.sin(PI * t) * (0.4 + d * 0.12); p.yaw = w0 + dw * k; })
          .then(() => { if (p.run === run) { p.x = sx; p.z = sz; p.y = 0; act(p, 'land'); } });
      },
      // Diễn một thẻ lệnh
      async step(s) {
        const run = p.run;
        if (s.bump) { crashes++; await (s.bump === 'water' ? CRASH.water : s.bump === 'edge' ? CRASH.edge : CRASH.solid)(run, s, s.bump); return; }
        if (s.turn) {
          const w0 = p.yaw, dw = s.turn === 'l' ? PI / 2 : -PI / 2;
          App.Sound.play('pop');
          await tween(0.34 / pace, (t) => { if (p.run !== run) return; p.yaw = w0 + dw * ease.back(t); p.y = Math.sin(PI * t) * 0.1; p.leg = t * TAU; p.hy = -0.5 * Math.sin(PI * t) * -Math.sign(dw); });
          if (p.run === run) { p.yaw = w0 + dw; p.y = 0; p.leg = 0; }
          await tween(0.08 / pace, () => {});
          return;
        }
        const x1 = X(s.x), z1 = Z(s.y), t1 = tileAt(s.x, s.y);
        let bar = null;
        if (s.line) {
          const old = ink.find((q) => q.k === s.line);
          if (!old) { bar = { k: s.line, x: p.x, z: p.z, yaw: YAW[s.d], len: 0, bad: s.extra, skin: s.extra ? 'inkBad' : 'ink' + (ink.length % M.INK.length), it: { mesh: 'o-bar', is: IS1, m: null, noShadow: true } }; ink.push(bar); }
        }
        App.Sound.play('tap');
        const dur = 0.42 / pace;
        if (bar) tween(dur, (t) => { if (p.run === run) bar.len = ease.io(clamp((t - 0.1) / 0.84, 0, 1)); }, { shadow: false });
        await jump(run, x1, z1, dur, g.pen ? 0.12 : 0.3, { yaw: YAW[s.d], half: s.coin >= 0 ? [0.72, () => grab(s.coin)] : null });
        if (!alive(run)) return;
        if (bar) { bar.len = 1; const q = guide.find((e) => e.k === s.line); if (q) q.done = true; if (s.fresh) FX.sparkle(x1, 0.1, z1, 5, [1, 0.9, 0.6]); }
        if (t1) { t1.on = 1; t1.hit = 1; }
        act(p, 'land');
        if (!g.pen) FX.dust(x1, z1, 5);
        await tween(0.07 / pace, () => {});
      },
      // Đánh dấu ô bé đoán
      mark(c) { markAt = c; tag.hidden = !c; if (c) { const t = tileAt(c.x, c.y); if (t) t.hit = 1; FX.sparkle(X(c.x), 0.1, Z(c.y), 10, [1, 0.62, 0.2]); } wake(); },
      // Chạy xong. kind: 'win' · 'right' / 'wrong' (màn đoán) · 'short' 'coins' 'over' 'extra' 'missing' 'bump'
      cheer(kind) {
        const run = p.run;
        busyPet = false;
        if (kind === 'win' || kind === 'right') { won = true; celebrate(run, kind); return; }
        if (kind === 'bump') return;
        if (kind === 'coins') { coins.forEach((c) => { if (!c.got) c.call = 1.6; }); act(p, 'look'); } else if (kind === 'missing') { pulse = 2.4; act(p, 'think'); } else if (kind === 'extra') { ink.forEach((b) => { if (b.bad) b.call = 1.6; }); act(p, 'no'); } else act(p, kind === 'short' ? 'look' : 'no');
        if (kind === 'short' && food) food.call = 1.6;
        if (kind === 'short' || kind === 'coins') p.look = food ? Math.atan2(-(food.z - p.z), food.x - p.x) : null;
      },
    };

    // Nhặt xu: xu bay lên xoay tít
    function grab(i) {
      const c = coins[i], run = p.run;
      if (!c || c.got) return;
      c.got = 1;
      App.Sound.play('coin');
      FX.sparkle(c.x, 0.5, c.z, 14);
      tween(0.55, (t) => { if (p.run === run) { c.up = ease.out(t) * 0.9; c.spin = t * 16; c.k = 1 - ease.in(t); } }, { shadow: false }).then(() => { if (p.run === run) c.gone = true; c.up = c.spin = 0; c.k = 1; });
    }
    // Tới đích: ăn món khoái khẩu, rồi ăn mừng
    async function celebrate(run, kind) {
      p.glad = 6;
      if (food && kind === 'win') {
        const w0 = p.yaw, dw = strict ? 0 : turnTo(w0, faceKid);
        await tween(0.45, (t) => {
          if (p.run !== run) return;
          p.yaw = w0 + dw * ease.io(t);
          food.y = 0.25 * Math.sin(PI * t) + t * 0.12; food.k = 1 - 0.75 * ease.in(t);
        });
        if (!alive(run)) return;
        food.gone = true;
        act(p, 'yum');
        around(9, (c, s) => part(1, p.x + c * 0.1, 0.55, p.z + s * 0.1 + 0.1, { vx: c, vz: s, vy: R(0.8, 2), g: 6, size: 0.07, c: pick([[1, 0.8, 0.4], [1, 0.6, 0.3]]), life: 0.5 }));
        await tween(0.6, () => {});
        if (!alive(run)) return;
      }
      act(p, calm() ? 'hop' : kind === 'right' ? 'cheer' : 'joy');
      FX.hearts(p.x, 0.95 * size / SIZE, p.z);
      if (!calm()) {
        FX.confetti(W, H, g.pen ? 40 : 56);
        ink.forEach((b, i) => { b.call = 1 + i * 0.07; });
        things.forEach((t, i) => { if (t.kind !== 'duck' && i % 2 === 0) wobble(t, t.kind, true); });
        if (g.pen || lv.review) [0, 0.3].forEach((d) => tween(0.01, () => {}, { delay: d, shadow: false }).then(() => { if (alive(run)) { FX.firework(R(-1.6, 1.6), R(1.6, 2.4), R(-1.8, 0)); App.Sound.play('boom'); } }));
      }
      tween(0.01, () => {}, { delay: 1.25, shadow: false }).then(() => { if (alive(run)) act(p, 'wave'); });
    }

    // Mở màn: gạch hiện ra lan từ chỗ xuất phát, cây mọc lên, thú cưng nhảy xuống
    function intro() {
      const run = p.run;
      if (calm()) return;
      for (const t of tiles) { t.up = -1; tween(0.4, (k) => { t.up = k < 1 ? ease.back(k) - 1 : 0; }, { delay: 0.05 + Math.hypot(t.x - sx, t.z - sz) * 0.07, shadow: false }); }
      for (const t of things) { t.k = 0.001; tween(0.5, (k) => { t.k = Math.max(0.001, ease.back(k)); }, { delay: 0.2 + Math.hypot(t.x - sx, t.z - sz) * 0.06 }); }
      coins.forEach((c) => { c.k = 0.001; tween(0.45, (k) => { if (!c.got) c.k = Math.max(0.001, ease.back(k)); }, { delay: 0.5 + c.i * 0.12, shadow: false }); });
      if (food) { food.k = 0.001; tween(0.5, (k) => { if (!won) food.k = Math.max(0.001, ease.back(k)); }, { delay: 0.6, shadow: false }); }
      p.y = 3.4;
      tween(0.5, (k) => { if (p.run !== run) return; p.y = 3.4 * (1 - ease.in(k)); p.flail = 1 - k; }, { delay: 0.12 })
        .then(() => { if (!alive(run)) return; p.y = 0; p.flail = 0; act(p, 'land'); FX.dust(sx, sz, 9); tween(0.01, () => {}, { delay: 0.5, shadow: false }).then(() => { if (alive(run) && !busyPet) act(p, 'wave'); }); });
    }

    // ===== Bé chạm vào đồ vật =====
    const sway = (amp) => (t) => ({ rz: Math.sin(t * PI * 7) * amp * (1 - t) * (1 - t), sq: -0.08 * Math.sin(t * PI * 5) * (1 - t) });
    const TOY = {
      tree: { hh: 1.7, r: 0.55, dur: 0.9, f: sway(0.2), sound: 'whoosh', fx: (t) => FX.leaves(t.x, t.y + 1.5 * t.s, t.z, 12) },
      rock: { hh: 0.7, r: 0.5, dur: 0.6, f: (t) => hop(t, 1, 0.22), sound: 'knock', fx: (t) => FX.dust(t.x, t.z, 7, t.y + 0.05) },
      bush: { hh: 0.8, r: 0.6, dur: 0.7, f: (t) => hop(t, 2, 0.15), sound: 'pop', fx: (t) => FX.leaves(t.x, t.y + 0.4, t.z, 8) },
      flower: { hh: 0.7, r: 0.35, dur: 0.9, f: (t) => ({ ...hop(t, 2, 0.12), yaw: ease.io(t) * TAU }), sound: 'star', fx: (t) => FX.sparkle(t.x, t.y + 0.4, t.z, 9, pick(FUN)) },
      mushroom: { hh: 0.8, r: 0.45, dur: 0.8, f: (t) => hop(t, 3, 0.25), sound: 'boing', fx: (t) => FX.hearts(t.x, t.y + 0.5, t.z, 3) },
      duck: { hh: 0.4, r: 0.3, dur: 0.9, f: (t) => ({ ...hop(t, 2, 0.2), yaw: ease.io(t) * TAU }), sound: 'boing', fx: (t) => { FX.splash(t.x, t.z, 12); } },
      mill: { hh: 1.5, r: 0.55, dur: 1.4, f: sway(0.06), sound: 'whoosh', fx: () => { millSpin = 14; } },
      balloon: { hh: 1.7, r: 0.6, dur: 1.2, f: (t) => ({ y: Math.sin(PI * t) * 0.8, rz: Math.sin(t * PI * 5) * 0.2 * (1 - t) }), sound: 'boing', fx: (t) => FX.hearts(t.x, t.y + 1.6, t.z, 4) },
    };
    let millSpin = 1.1, millA = 0;
    function wobble(t, kind, quiet) {
      const toy = TOY[kind];
      if (!toy || t.wob) return;
      t.wob = {};
      t.y = t.y == null ? t.y0 || 0 : t.y;
      if (!quiet) { if (!busyPet) App.Sound.play(toy.sound); toy.fx(t); }
      tween(toy.dur, (k) => { t.wob = toy.f(k); }, { shadow: !!t.y0 && !quiet }).then(() => { t.wob = null; });
    }
    const where = (e) => { const r = host.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    function down(e) {
      if (e.button > 0 || press) return;
      const x = e.clientX, y = e.clientY, id = e.pointerId, me = press = { moved: false };
      try { host.setPointerCapture(id); } catch (err) { /* vẫn chạm được */ }
      const mv = (q) => {
        if (q.pointerId !== id) return;
        const dx = q.clientX - x, dy = q.clientY - y;
        if (!me.moved && Math.hypot(dx, dy) < 12) return;
        me.moved = true; V.pressing = true;
        S.cam.taz = clamp(-(dx / V.w) * 2.2, -0.95, 0.95);
        S.cam.tel = clamp(EYES[V.eye].el + (dy / V.h) * 1.4, 0.45, 1.45);
        wake();
      };
      const up = (q) => {
        if (q.pointerId !== id) return;
        host.removeEventListener('pointermove', mv); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
        V.pressing = false; press = null;
        S.cam.taz = 0; S.cam.tel = EYES[V.eye].el; // thả tay thì về góc nhìn quen thuộc, để trái phải không bị đảo
        wake();
        if (!me.moved && q.type === 'pointerup') tap(...where(q));
      };
      host.addEventListener('pointermove', mv); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    }
    function tap(sxx, syy) {
      if (!camNow) camera();
      const { o: e, d } = ray(sxx, syy), at = (y) => { const t = (y - e[1]) / d[1]; return { x: e[0] + d[0] * t, z: e[2] + d[2] * t, t }; };
      const q = at(0), cx = Math.round(q.x + (W - 1) / 2), cy = Math.round(q.z + (H - 1) / 2), tile = q.t > 0 && tileAt(cx, cy);
      if (o.guessing && tile && o.onPick) { o.onPick(cx, cy); return; } // màn đoán: chạm ô là chọn ô
      // Trúng thân vật nào gần máy quay nhất
      let hit = null, near = 1e9;
      const test = (t, hh, r, y0) => { for (let k = 0; k <= 5; k++) { const c = at(y0 + (hh * k) / 5); if (c.t > 0 && c.t < near && Math.hypot(c.x - t.x, c.z - t.z) < r) { near = c.t; hit = t; } } };
      test(p, 0.85 * size / SIZE, 0.32, p.y);
      for (const t of things) test(t, TOY[t.kind].hh * t.s, TOY[t.kind].r * t.s + 0.08, GRASS);
      for (const b of [isletL, isletR, isletF]) for (const t of b.kids) if (TOY[t.kind]) test(t, TOY[t.kind].hh * t.s * b.s, TOY[t.kind].r * t.s * b.s + 0.15, t.y || 0);
      for (const b of balloons) test(b, 1.7 * b.s, 0.55 * b.s + 0.1, b.y2 || 0);
      if (hit === p) { if (!busyPet && !won) { App.Sound.play('boing'); act(p, 'giggle'); p.glad = 2; FX.hearts(p.x, 0.9 * size / SIZE, p.z, 4); } return; }
      if (hit) { wobble(hit, hit.kind); return; }
      if (tile) { tile.hit = 1; App.Sound.play('tap'); if (food && cx === g.goal.x && cy === g.goal.y) food.call = 1; coins.forEach((c) => { if (Math.hypot(c.x - tile.x, c.z - tile.z) < 0.1) c.call = 1; }); wake(); }
    }
    function touched() { S.touched = performance.now(); wake(); }

    // ===== Máy quay =====
    function fitBox() {
      const w = Math.max(W / 2 + 0.62, 2.25), d = Math.max(H / 2 + 0.62, V.eye === 'top' ? 1.7 : 1.75);
      FIT.length = 0;
      for (const x of [-w, w]) { FIT.push([x, 0, -d], [x, 0, d], [x, -0.45, d]); }
      FIT.push([-w * 0.8, 1.05, -d + 0.4], [w * 0.8, 1.05, -d + 0.4]);
    }

    // ===== Mỗi khung hình =====
    V.unsettled = () => unsettled;
    V.update = (dt) => {
      const T = S.time;
      let loose = posePet(p, dt, size);
      if (p.act && p.act.t > 0) E.shadowDirty = true;
      for (const t of tiles) if (t.hit > 0) { t.hit = Math.max(0, t.hit - dt * 4); loose = true; }
      if (pulse > 0) { pulse -= dt; loose = true; }
      for (const c of [...coins, ...ink, ...(food ? [food] : [])]) if (c.call > 0) { c.call -= dt; loose = true; }
      if (dizzyT > 0) { // sao quay quanh đầu
        dizzyT -= dt; loose = true;
        for (let k = 0; k < 3; k++) { const b = T * 6 + (k * TAU) / 3; part(2, p.x + Math.cos(b) * 0.3, p.wy + 0.82 * size / SIZE, p.z + Math.sin(b) * 0.3, { g: 0, size: 0.15, c: [1, 0.85, 0.2], life: 0.05, fade: 0.01, rot: T * 3 }); }
      }
      millSpin = damp(millSpin, 1.1, 0.7, dt); millA += millSpin * dt;
      // Lúc rảnh: thỉnh thoảng bạn ấy làm trò
      nextTrick -= dt;
      if (nextTrick < 0) {
        nextTrick = R(3.5, 7);
        if (!busyPet && !won && !p.act && !calm() && Math.abs(p.y) < 0.01) { const n = pick(TRICKS); act(p, n); if (n === 'wave') p.glad = 1.5; }
      }
      unsettled = loose;
    };
    V.scene = () => {
      const T = S.time, items = [], props = [], decals = [];
      for (const t of tiles) {
        const dip = t.hit > 0 ? -0.05 * Math.sin(PI * t.hit) : 0;
        t.m = mdl({ x: t.x, y: (t.up || 0) * 0.6 + dip, z: t.z, sx: 1 + (t.up || 0) * 0.4, sz: 1 + (t.up || 0) * 0.4 });
      }
      const put = (t, y, list) => {
        const w = t.wob || {}, sq = 1 + (w.sq || 0), k = t.s * (t.k || 1), q = k / Math.sqrt(sq);
        t.y = y;
        t.m = mdl({ x: t.x, y: y + (w.y || 0), z: t.z, yaw: t.yaw + (w.yaw || 0) + (t.swim ? Math.sin(T * 0.5 + t.ph) * 0.6 : 0), rz: (w.rz || 0) + (t.kind === 'rock' || t.swim ? 0 : Math.sin(T * 1.1 + t.ph) * 0.02), sx: q, sy: k * sq, sz: q });
        list.push(t);
      };
      for (const t of things) put(t, t.y0 + (t.swim ? Math.sin(T * 2 + t.ph) * 0.012 : 0), t.kind === 'flower' || t.kind === 'mushroom' ? props : items);
      items.push(flag);
      // Đảo nhỏ phía xa
      for (const b of [isletL, isletR, isletF]) {
        const y = b.y0 + Math.sin(T * 0.6 + b.bob) * 0.12;
        b.m = mdl({ x: b.x, y, z: b.z, sx: b.s, sy: b.s, sz: b.s });
        props.push(b);
        for (const t of b.kids) {
          const w = t.wob || {}, s = t.s * b.s;
          t.x = b.x + t.lx * b.s; t.z = b.z + t.lz * b.s; t.y = y;
          if (t === blades) { const c = Math.cos(mill.yaw), q = Math.sin(mill.yaw); t.m = mul(mdl({ x: t.x + c * 0.3 * s, y: y + 0.98 * s, z: t.z - q * 0.3 * s, yaw: mill.yaw, sx: s, sy: s, sz: s }), mdl({ rx: millA })); } else t.m = mdl({ x: t.x, y: y + (w.y || 0), z: t.z, yaw: t.yaw + (w.yaw || 0), rz: w.rz || 0, sx: s, sy: s * (1 + (w.sq || 0)), sz: s });
          props.push(t);
        }
      }
      for (const b of balloons) {
        const a = T * b.sp + b.ph, w = b.wob || {};
        b.x = b.off + Math.sin(a) * b.r; b.y2 = b.y + Math.sin(T * 0.4 + b.ph) * 0.35;
        b.it.m = mdl({ x: b.x, y: b.y2 + (w.y || 0), z: b.z, yaw: T * 0.2 + b.ph, rz: Math.sin(T * 0.9 + b.ph) * 0.05 + (w.rz || 0), sx: b.s, sy: b.s, sz: b.s });
        props.push(b.it);
      }
      for (const c of clouds) { const s = c.s * (1 + Math.sin(T * 0.4 + c.ph) * 0.03); c.it.m = mdl({ x: c.x + Math.sin(T * 0.09 + c.ph) * 0.8, y: c.y, z: c.z, yaw: c.ph, sx: s, sy: s * 0.8, sz: s }); props.push(c.it); }
      for (const f of flies) { // bướm lượn quanh đảo
        const b = T * f.sp + f.ph, x = Math.cos(b) * (hx + 0.2) * (0.8 + f.r * 0.3), z = Math.sin(b) * (hz + 0.1) * (0.8 + f.r * 0.3), y = 0.7 + Math.sin(T * 1.7 + f.ph) * 0.22, flap = Math.sin(T * 15 + f.ph) * 0.95 + 0.15, dir = -b - (f.sp > 0 ? PI / 2 : -PI / 2);
        for (const s of [0, PI]) props.push({ mesh: 'wing', skin: f.skin, is: IS1, m: mdl({ x, y, z, yaw: dir + PI / 2 + s, pt: flap, sx: 0.7, sy: 0.7, sz: 0.7 }) });
      }
      if (flying) { flying.it.m = mdl({ x: flying.x, y: flying.y, z: flying.z, yaw: T * 0.3, rz: Math.sin(T * 2) * 0.04, sx: flying.s, sy: flying.s, sz: flying.s }); props.push(flying.it); }
      // Xu, món ăn
      for (const c of coins) {
        if (c.gone) continue;
        const k = (c.k == null ? 1 : c.k) * 1.15, j = c.call > 0 ? Math.abs(Math.sin(c.call * PI * 2.5)) * 0.35 : 0;
        c.it.m = mdl({ x: c.x, y: 0.36 + Math.sin(T * 2.4 + c.ph) * 0.04 + (c.up || 0) + j, z: c.z, yaw: -PI / 2 + Math.sin(T * 1.6 + c.ph) * 0.8 + (c.spin || 0), sx: k, sy: k, sz: k });
        c.it.glow = [1, 0.6, 0.1, 0.35];
        items.push(c.it);
        decals.push({ kind: 0, x: c.x, y: 0.006, z: c.z, size: 0.26, c: SHADE, a: 0.4 * Math.min(1, k) });
      }
      if (food && !food.gone) {
        const j = food.call > 0 ? Math.abs(Math.sin(food.call * PI * 2.5)) * 0.35 : 0, k = food.k * 1.2;
        food.it.m = mdl({ x: food.x, y: 0.42 + Math.sin(T * 2.2) * 0.045 + food.y + j, z: food.z, yaw: -0.5 + Math.sin(T * 0.9) * 0.5, sx: k, sy: k, sz: k });
        food.it.glow = [1, 0.8, 0.4, 0.25];
        items.push(food.it);
        decals.push({ kind: 0, x: food.x, y: 0.006, z: food.z, size: 0.36 * Math.min(1, food.k), c: SHADE, a: 0.4 });
        decals.push({ kind: 4, x: food.x, y: 0.008, z: food.z, size: 0.6 + 0.05 * Math.sin(T * 3), c: [1, 0.66, 0.12], a: 0.4 * Math.min(1, food.k) });
        decals.push({ kind: 3, x: food.x, y: 0.009, z: food.z, size: 0.62, c: [1, 1, 1], a: 0.6, t: (T * 0.5) % 1 });
      }
      // Ô đã đi qua, ô đang đoán
      if (!g.pen) for (const t of tiles) if (t.on) decals.push({ kind: 5, x: t.x, y: 0.004, z: t.z, size: 0.47, c: [1, 0.78, 0.2], a: 0.5 });
      if (markAt) { const x = X(markAt.x), z = Z(markAt.y); decals.push({ kind: 5, x, y: 0.005, z, size: 0.47, c: [1, 0.6, 0.15], a: 0.45 }, { kind: 6, x, y: 0.007, z, size: 0.47, c: [0.95, 0.42, 0.05], a: 1, t: T * 0.6 + 0.01 }); }
      // Giấy kẻ chấm, nét mẫu, nét đã vẽ
      if (g.pen) {
        for (const t of tiles) decals.push({ kind: 1, x: t.x, y: 0.004, z: t.z, size: 0.055, c: [0.62, 0.7, 0.82], a: 0.8 });
        for (const q of guide) if (!q.done) for (let k = 1; k <= 4; k++) { const t = (k - 0.5) / 4, b = pulse > 0 ? 1 + 0.5 * Math.abs(Math.sin(T * 7)) : 1; decals.push({ kind: 1, x: X(lerp(q.x0, q.x1, t)), y: 0.006, z: Z(lerp(q.y0, q.y1, t)), size: 0.062 * b, c: pulse > 0 ? [1, 0.45, 0.1] : [0.25, 0.45, 0.85], a: 0.95 }); }
        for (const b of ink) if (b.len > 0.01) { const j = b.call > 0 && b.call < 1 ? Math.abs(Math.sin(b.call * PI * 2)) * 0.1 : 0; b.it.skin = b.skin; b.it.m = mdl({ x: b.x, y: 0.035 + j, z: b.z, yaw: b.yaw, sx: b.len }); b.it.glow = b.bad ? null : [1, 1, 1, 0.12]; props.push(b.it); }
      }
      // Thú cưng và mũi tên chỉ phía trước
      if (!p.hidden) {
        items.push(...p.all);
        if (p.y > -0.15) decals.push({ kind: 0, x: p.x, y: 0.005, z: p.z, size: (0.34 + p.wy * 0.1) * size / SIZE, c: SHADE, a: 0.6 / (1 + p.wy * 2.4) });
      }
      if (strict && !won && !p.hidden && p.y > -0.1 && p.y < 0.6 && !flying) {
        const k = 1 + 0.09 * Math.sin(T * 4.5);
        arrow.m = mdl({ x: p.x, y: 0.03, z: p.z, yaw: p.yaw, sx: k, sz: k });
        arrow.glow = [1, 0.8, 0.5, 0.35];
        props.push(arrow);
      }
      decals.push(...S.decals);
      if (markAt) { const q = project(X(markAt.x), 0.55, Z(markAt.y)); if (q) tag.style.transform = `translate(${(q.x * V.w).toFixed(1)}px, ${(q.y * V.h).toFixed(1)}px) translate(-50%, -50%)`; }
      return { time: T, sky: true, ground, items, props, decals, dots: [], parts: S.parts };
    };
    // Máy lấy lại quyền vẽ giữa chừng: có lại thì dựng lại và vẽ tiếp, chờ mãi không có thì chuyển sang bàn 2D
    V.onRestored = () => prepare().then(() => { if (dropped) return; E.need(isle, () => M.island(hx, hz)); V.layout(); S.last = S.touched = performance.now(); E.shadowDirty = true; wake(); }).catch(() => V.onGiveUp());
    V.onGiveUp = () => { if (!dropped && o.onGiveUp) o.onGiveUp(); };
    V.debug = { p, tiles, things, coins, food, ink, guide, act: (n) => act(p, n), tap, at: (x, y) => project(X(x), 0, Z(y)) };
    V.mount();
    return V;
  }
  const SHADE = [0.16, 0.1, 0.04];

  // ===== Máy quay: tự lùi đủ xa để thấy trọn hòn đảo (cùng cách tính với chess3d.js) =====
  const FIT = [];
  let camNow = null, aspect = 1;
  function camera() {
    const c = S.cam, fov = EYES[S.view ? S.view.eye : '3d'].fov, el = c.el, az = c.az;
    const f = [-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)], r = [Math.cos(az), 0, -Math.sin(az)];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const ty = Math.tan(fov / 2) * 0.96, tx = ty * aspect;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of FIT) {
      const w = dot(q, f), px = dot(q, r), py = dot(q, u);
      x1 = Math.max(x1, px - tx * w); x0 = Math.min(x0, px + tx * w);
      y1 = Math.max(y1, py - ty * w); y0 = Math.min(y0, py + ty * w);
    }
    const D = Math.max((x1 - x0) / (2 * tx), (y1 - y0) / (2 * ty));
    let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (c.shake > 0.0005) { cx += Math.sin(S.time * 71) * c.shake; cy += Math.cos(S.time * 83) * c.shake; }
    const eye = [0, 1, 2].map((i) => r[i] * cx + u[i] * cy - f[i] * D);
    camNow = { vp: mul(E.mat.persp(fov, aspect, Math.max(0.6, D - 9), D + 40), E.mat.view(r, u, f, eye)), eye, r, u, f, fov, px: 1 / Math.tan(fov / 2) };
    return camNow;
  }
  function project(x, y, z) { // điểm 3D → vị trí trên khung hình (0..1)
    if (!camNow) return null;
    const m = camNow.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return w <= 0 ? null : { x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5, y: 0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5 };
  }
  function ray(sx, sy) { // điểm chạm (0..1) → tia nhìn
    const t = Math.tan(camNow.fov / 2), a = (sx * 2 - 1) * t * aspect, b = (1 - sy * 2) * t;
    return { o: camNow.eye, d: [0, 1, 2].map((i) => camNow.f[i] + camNow.r[i] * a + camNow.u[i] * b) };
  }

  // ===== Vòng lặp vẽ =====
  function wake() { if (S.view && !S.raf) S.raf = requestAnimationFrame(tick); }
  const busy = () => S.tweens.length > 0 || S.parts.length > 0 || S.view.pressing || S.view.unsettled() || Math.abs(S.cam.az - S.cam.taz) + Math.abs(S.cam.el - S.cam.tel) > 0.002 || S.cam.shake > 0.001;
  function tick(now) {
    S.raf = 0;
    const v = S.view;
    if (!v || !E.has('code')) return;
    if (!v.w) { v.layout(); if (!v.w) { wake(); return; } } // trang chưa hiện ra
    const fast = busy();
    if (!fast && now - S.last < 30) { wake(); return; }
    const gap = now - S.last, dt = clamp(gap / 1000, 0.001, 0.05);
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
    if (++S.samples > 40 && S.ema > 38 && E.level < 3) { E.level++; S.samples = 0; E.shadowDirty = true; S.view.layout(); }
  }
  function update(dt) {
    S.time += dt;
    for (const w of S.tweens.slice()) {
      w.t += dt;
      if (w.t < 0) continue;
      const t = Math.min(1, w.dur ? w.t / w.dur : 1);
      w.fn(t, dt);
      if (w.shadow) E.shadowDirty = true;
      if (t >= 1) { const i = S.tweens.indexOf(w); if (i >= 0) S.tweens.splice(i, 1); w.resolve(); }
    }
    for (const q of S.parts) {
      q.life -= dt; q.vy -= q.g * dt;
      if (q.drag) { const k = Math.exp(-q.drag * dt); q.vx *= k; q.vy *= k; q.vz *= k; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.vr * dt;
    }
    if (S.parts.length) S.parts = S.parts.filter((q) => q.life > 0);
    const c = S.cam;
    c.az = damp(c.az, c.taz, 7, dt); c.el = damp(c.el, c.tel, 7, dt);
    c.shake *= Math.exp(-9 * dt);
    S.view.update(dt);
  }
  function draw() { const cam = camera(); E.render(S.view.scene(), cam); }

  // Máy lấy lại quyền vẽ giữa chừng (chess3d.js cũng nghe các sự kiện này cho bàn cờ)
  let lostT = 0;
  const also = (name, f) => { const old = E[name]; E[name] = () => { if (old) old(); f(); }; };
  also('onLost', () => { clearTimeout(lostT); lostT = setTimeout(function wait() { if (!S.view || E.has('code')) return; if (document.hidden) { lostT = setTimeout(wait, 2000); return; } if (S.view.onGiveUp) S.view.onGiveUp(); }, 4000); });
  also('onRestored', () => { clearTimeout(lostT); if (!S.view) return; if (S.view.onRestored) S.view.onRestored(); });

  App.Code3D = {
    Board: Board3D,
    supported: () => E.supported(),
    get ready() { return E.has('code'); },
    prepare,
    // Chuẩn bị trước khi bé vào bài (gọi lúc mở bản đồ Đảo Lập Trình)
    warm() { S.flew = false; if (App.Store.state.settings.codeView !== '2d' && E.supported()) setTimeout(() => prepare().catch(() => {}), 350); },
    stage: S, engine: E, // dùng khi kiểm thử
  };
})(window.App);
