/* Đảo Cờ Vua: "bộ não" chơi cờ của thú cưng (không có giao diện, không dùng thư viện ngoài).
   Tệp này tự đứng một mình: trang web nạp như script thường (App.ChessBot), và cũng chạy được trong Worker
   để lúc thú cưng suy nghĩ thì bàn cờ 3D vẫn mượt (js/games/chess-match.js gọi qua Worker, không được thì gọi thẳng).

   Thế cờ vào bằng chuỗi FEN của App.Chess. Ô cờ trả ra đánh số 0..63 như App.Chess (a8 = 0, h1 = 63).
   rules: 'full' ván cờ đầy đủ · 'mate' Hậu và Vua đấu với Vua · 'pawns' Tốt đấu Tốt (Tốt tới hàng cuối là thắng) · 'fight' vài quân mỗi bên (không có Vua)

   rank(fen, {depth})  chấm điểm mọi nước đi của bên tới lượt, kèm nước đáp trả hay nhất
   coach({fen})        như rank, thêm nước nên gợi ý cho bé (tìm sâu hơn)
   choose({fen, lv})   nước thú cưng chọn theo mức: 0 mới tập chơi · 1 ngây thơ · 2 biết ăn quân · 3 biết tính trước */
(function (root) {
  'use strict';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const CODE = { p: P, n: N, b: B, r: R, q: Q, k: K };
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const MATE = 100000;

  // Điểm cộng theo chỗ đứng (nhìn từ bên trắng, hàng 8 ở trên): khuyến khích ra quân, chiếm giữa, giữ Vua an toàn
  const PST = [null,
    [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 22, 22, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  ];
  // Vua lúc tàn cuộc: ra giữa bàn
  const KEND = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50];

  // Bàn cờ 0x88: ô = hàng * 16 + cột, ra ngoài bàn khi (ô & 0x88) khác 0. Quân trắng số dương, quân đen số âm.
  const bd = new Int8Array(128);
  let side = 1, castle = 0, ep = -1, wk = -1, bk = -1, rules = 'full', nodes = 0, stopAt = 0, stopped = false;
  const U_CAP = new Int8Array(256), U_CASTLE = new Int8Array(256), U_EP = new Int16Array(256);
  let sp = 0;

  const ORTHO = [1, -1, 16, -16], DIAG = [17, 15, -17, -15], ALL = ORTHO.concat(DIAG), KNIGHT = [33, 31, 18, 14, -33, -31, -18, -14];
  const to64 = (s) => (s >> 4) * 8 + (s & 7);
  const to88 = (i) => (i >> 3) * 16 + (i & 7);
  // Nước đi gói trong một số: from | to << 7 | cờ << 14
  const F_EP = 1, F_CASTLE = 2, F_DOUBLE = 4, F_PROMO = 8;
  const mk = (from, to, f) => from | (to << 7) | ((f || 0) << 14);

  function load(fen, rl) {
    const [place, turn, cas = '-', e = '-'] = fen.trim().split(/\s+/);
    bd.fill(0); wk = bk = -1; sp = 0;
    let i = 0;
    for (const ch of place) {
      if (ch === '/') continue;
      if (ch >= '1' && ch <= '8') { i += Number(ch); continue; }
      const low = ch.toLowerCase(), s = to88(i++), c = CODE[low];
      bd[s] = ch === low ? -c : c;
      if (c === K) { if (ch === low) bk = s; else wk = s; }
    }
    side = turn === 'b' ? -1 : 1;
    castle = (cas.includes('K') ? 1 : 0) | (cas.includes('Q') ? 2 : 0) | (cas.includes('k') ? 4 : 0) | (cas.includes('q') ? 8 : 0);
    ep = e === '-' ? -1 : (8 - Number(e[1])) * 16 + 'abcdefgh'.indexOf(e[0]);
    rules = rl || 'full';
  }

  // Ô s có bị bên "by" (1 trắng, -1 đen) tấn công không
  function attacked(s, by) {
    const pw = by > 0 ? 16 : -16; // Tốt trắng đứng dưới ô nó canh, Tốt đen đứng trên
    let t = s + pw + 1; if (!(t & 0x88) && bd[t] === P * by) return true;
    t = s + pw - 1; if (!(t & 0x88) && bd[t] === P * by) return true;
    for (let k = 0; k < 8; k++) { t = s + KNIGHT[k]; if (!(t & 0x88) && bd[t] === N * by) return true; }
    for (let k = 0; k < 8; k++) {
      const d = ALL[k];
      t = s + d;
      if (t & 0x88) continue;
      if (bd[t] === K * by) return true;
      while (!(t & 0x88)) {
        const p = bd[t] * by;
        if (bd[t]) { if (p === Q || (k < 4 ? p === R : p === B)) return true; break; }
        t += d;
      }
    }
    return false;
  }
  const checked = (sd) => { const k = sd > 0 ? wk : bk; return k >= 0 && attacked(k, -sd); };

  // Mọi nước đi (chưa xét chiếu). loud: chỉ các nước ăn quân và phong cấp
  function gen(out, loud) {
    let n = 0;
    const last = side > 0 ? 0 : 7, start = side > 0 ? 6 : 1, up = side > 0 ? -16 : 16;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = bd[s] * side;
      if (p <= 0) continue;
      if (p === P) {
        let t = s + up;
        if (!(t & 0x88) && !bd[t]) {
          const pr = (t >> 4) === last;
          if (pr || !loud) out[n++] = mk(s, t, pr ? F_PROMO : 0);
          if (!loud && (s >> 4) === start && !bd[t + up]) out[n++] = mk(s, t + up, F_DOUBLE);
        }
        for (let k = -1; k < 2; k += 2) {
          t = s + up + k;
          if (t & 0x88) continue;
          if (bd[t] * side < 0) out[n++] = mk(s, t, (t >> 4) === last ? F_PROMO : 0);
          else if (t === ep && !bd[t] && bd[s + k] === -P * side) out[n++] = mk(s, t, F_EP);
        }
        continue;
      }
      const dirs = p === N ? KNIGHT : p === B ? DIAG : p === R ? ORTHO : ALL, slide = p !== N && p !== K;
      for (let k = 0; k < dirs.length; k++) {
        let t = s + dirs[k];
        while (!(t & 0x88)) {
          const q = bd[t] * side;
          if (q > 0) break;
          if (q < 0) { out[n++] = mk(s, t, 0); break; }
          if (!loud) out[n++] = mk(s, t, 0);
          if (!slide) break;
          t += dirs[k];
        }
      }
      if (p === K && !loud && castle) {
        const home = side > 0 ? 0x74 : 0x04, kf = side > 0 ? 1 : 4, qf = kf * 2;
        if (s === home && (castle & (kf | qf)) && !attacked(home, -side)) {
          if ((castle & kf) && bd[home + 3] === R * side && !bd[home + 1] && !bd[home + 2] && !attacked(home + 1, -side) && !attacked(home + 2, -side)) out[n++] = mk(s, home + 2, F_CASTLE);
          if ((castle & qf) && bd[home - 4] === R * side && !bd[home - 1] && !bd[home - 2] && !bd[home - 3] && !attacked(home - 1, -side) && !attacked(home - 2, -side)) out[n++] = mk(s, home - 2, F_CASTLE);
        }
      }
    }
    out.length = n;
    return out;
  }

  const LOSE = new Uint8Array(128);
  LOSE[0x74] = 3; LOSE[0x77] = 1; LOSE[0x70] = 2; LOSE[0x04] = 12; LOSE[0x07] = 4; LOSE[0x00] = 8;
  // Đi một nước. Trả về false (và tự quay lại) nếu để Vua mình bị chiếu
  function make(m) {
    const from = m & 127, to = (m >> 7) & 127, f = m >> 14, p = bd[from];
    U_CAP[sp] = bd[to]; U_CASTLE[sp] = castle; U_EP[sp] = ep; sp++;
    bd[to] = f & F_PROMO ? Q * side : p;
    bd[from] = 0;
    if (f & F_EP) bd[(from & 0x70) | (to & 7)] = 0;
    else if (f & F_CASTLE) { const k = to > from; bd[k ? from + 3 : from - 4] = 0; bd[k ? from + 1 : from - 1] = R * side; }
    if (p === K) wk = to; else if (p === -K) bk = to;
    castle &= ~(LOSE[from] | LOSE[to]);
    ep = (f & F_DOUBLE) && rules !== 'pawns' ? (from + to) >> 1 : -1;
    side = -side;
    if (checked(-side)) { unmake(m); return false; }
    return true;
  }
  function unmake(m) {
    const from = m & 127, to = (m >> 7) & 127, f = m >> 14;
    side = -side; sp--;
    const p = f & F_PROMO ? P * side : bd[to];
    bd[from] = p; bd[to] = U_CAP[sp]; castle = U_CASTLE[sp]; ep = U_EP[sp];
    if (f & F_EP) bd[(from & 0x70) | (to & 7)] = -P * side;
    else if (f & F_CASTLE) { const k = to > from; bd[k ? from + 1 : from - 1] = 0; bd[k ? from + 3 : from - 4] = R * side; }
    if (p === K) wk = from; else if (p === -K) bk = from;
  }

  // Chấm điểm thế cờ cho bên tới lượt
  function evaluate() {
    let s = 0, wm = 0, bm = 0, wp = 0, bp = 0;
    for (let i = 0; i < 120; i++) {
      if (i & 0x88) { i += 7; continue; }
      const p = bd[i];
      if (!p) continue;
      const q = (i >> 4) * 8 + (i & 7);
      if (p > 0) {
        if (p === P) wp++; else wm += VAL[p];
        if (p !== K) s += VAL[p] + PST[p][q];
        if (p === P && rules === 'pawns') s += pawnRace(i, 1);
      } else {
        if (p === -P) bp++; else bm += VAL[-p];
        if (p !== -K) s -= VAL[-p] + PST[-p][q ^ 56];
        if (p === -P && rules === 'pawns') s -= pawnRace(i, -1);
      }
    }
    const end = wm + bm <= 2600; // còn ít quân: tàn cuộc
    if (wk >= 0) s += (end ? KEND : PST[K])[to64(wk)];
    if (bk >= 0) s -= (end ? KEND : PST[K])[to64(bk) ^ 56];
    // Một bên chỉ còn Vua: dồn Vua đó ra góc, đưa Vua mình lại gần
    if (wk >= 0 && bk >= 0) {
      if (!bm && !bp && wm >= 500) s += corner(bk, wk);
      else if (!wm && !wp && bm >= 500) s -= corner(wk, bk);
    }
    return s * side;
  }
  function corner(lose, win) {
    const x = lose & 7, y = lose >> 4;
    const edge = Math.max(3 - x, x - 4) + Math.max(3 - y, y - 4);
    const near = Math.abs(x - (win & 7)) + Math.abs(y - (win >> 4));
    return edge * 22 + (14 - near) * 9;
  }
  // Tốt đấu Tốt: Tốt đi càng xa càng quý, Tốt không còn ai chặn thì rất quý
  function pawnRace(i, c) {
    const x = i & 7, y = i >> 4, gone = c > 0 ? 6 - y : y - 1;
    for (let r = y - c; r >= 0 && r < 8; r -= c) for (let d = -1; d < 2; d++) {
      const t = r * 16 + x + d;
      if (!(t & 0x88) && bd[t] === -P * c) return gone * gone * 4;
    }
    return 60 + gone * gone * 16;
  }

  // Thứ tự xét nước: ăn quân quý bằng quân rẻ trước
  const KILL = new Int32Array(128);
  function order(list, first) {
    const n = list.length, sc = new Array(n);
    for (let i = 0; i < n; i++) {
      const m = list[i], v = Math.abs(bd[(m >> 7) & 127]);
      sc[i] = m === first ? 1e6 : (v ? 1000 + VAL[v] * 10 - VAL[Math.abs(bd[m & 127])] : 0) + ((m >> 14) & F_PROMO ? 9000 : 0) + (m === KILL[sp] ? 500 : 0);
    }
    for (let i = 1; i < n; i++) {
      const m = list[i], s = sc[i];
      let j = i - 1;
      while (j >= 0 && sc[j] < s) { list[j + 1] = list[j]; sc[j + 1] = sc[j]; j--; }
      list[j + 1] = m; sc[j + 1] = s;
    }
    return list;
  }
  const timeUp = () => { if (stopAt && !(nodes & 1023) && Date.now() > stopAt) stopped = true; return stopped; };
  const pieces = (c) => { for (let i = 0; i < 120; i++) { if (i & 0x88) { i += 7; continue; } if (bd[i] * c > 0) return true; } return false; };
  // Bên tới lượt hết nước đi: thua (bị chiếu hết, hoặc hết sạch quân) hay hòa
  const noMoves = (ply) => (checked(side) || !pieces(side) ? -MATE + ply : 0);

  // Chỉ xét tiếp các nước ăn quân cho tới khi thế cờ yên (để không tưởng là được lời khi sắp bị ăn lại)
  function quiet(a, b, ply, qd) {
    nodes++;
    const inC = qd > 0 && checked(side);
    if (!inC) {
      const s = evaluate();
      if (s >= b) return s;
      if (s > a) a = s;
      if (qd < -8) return a;
    }
    const list = order(gen([], !inC), 0);
    let any = false;
    for (let i = 0; i < list.length; i++) {
      if (!make(list[i])) continue;
      any = true;
      const s = rules === 'pawns' && (list[i] >> 14) & F_PROMO ? MATE - ply - 1 : -quiet(-b, -a, ply + 1, qd - 1);
      unmake(list[i]);
      if (s >= b) return s;
      if (s > a) a = s;
    }
    return inC && !any ? -MATE + ply : a;
  }
  function search(depth, a, b, ply) {
    if (depth <= 0) return quiet(a, b, ply, 2);
    nodes++;
    if (timeUp()) return 0;
    const list = order(gen([], false), 0);
    let best = -Infinity;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (!make(m)) continue;
      const s = rules === 'pawns' && (m >> 14) & F_PROMO ? MATE - ply - 1 : -search(depth - 1, -b, -a, ply + 1);
      unmake(m);
      if (stopped) return 0;
      if (s > best) { best = s; if (s > a) { a = s; if (a >= b) { if (!bd[(m >> 7) & 127]) KILL[sp] = m; break; } } }
    }
    return best === -Infinity ? noMoves(ply) : best;
  }

  const legalMoves = () => gen([], false).filter((m) => make(m) && (unmake(m), true));
  const out = (m, score, reply) => ({ from: to64(m & 127), to: to64((m >> 7) & 127), score, reply: reply ? { from: to64(reply & 127), to: to64((reply >> 7) & 127) } : null });
  // Dấu nhận ra thế cờ đã gặp (để không đi vòng vòng): quân trên bàn + bên tới lượt
  const keyNow = () => { let s = side > 0 ? 'w' : 'b'; for (let i = 0; i < 120; i++) { if (i & 0x88) { i += 7; continue; } s += '.PNBRQK'[Math.abs(bd[i])][bd[i] < 0 ? 'toLowerCase' : 'toString'](); } return s; };

  // Chấm từng nước đi ở gốc. depth: tổng số nước nhìn trước (1 = chỉ nước của mình). flat: không xét nước ăn lại (ngây thơ)
  function rankMoves({ depth = 2, flat = false, seen = null }) {
    const res = [];
    for (const m of order(legalMoves(), 0)) {
      make(m);
      let score, reply = 0;
      if (rules === 'pawns' && (m >> 14) & F_PROMO) score = MATE - 1;
      else if (flat) score = -evaluate();
      else if (depth <= 1) score = -quiet(-Infinity, Infinity, 1, 2); // bên kia đứng yên hoặc ăn quân đáp trả
      else {
        const list = order(gen([], false), 0);
        let best = -Infinity;
        for (const r of list) {
          if (!make(r)) continue;
          const s = rules === 'pawns' && (r >> 14) & F_PROMO ? MATE - 2 : -search(depth - 2, -Infinity, -best, 2);
          unmake(r);
          if (s > best) { best = s; reply = r; }
        }
        if (best === -Infinity) best = noMoves(1);
        score = -best;
      }
      if (seen && Math.abs(score) < MATE - 200) { const k = seen[keyNow()]; if (k) score = score > 0 ? score - (k > 1 ? score : 40 + score * 0.3) : score; }
      unmake(m);
      res.push(out(m, score, reply));
    }
    return res.sort((x, y) => y.score - x.score);
  }

  const Bot = {
    MATE,
    rank(fen, o = {}) { load(fen, o.rules); stopAt = 0; stopped = false; return rankMoves(o); },

    // Cho bé: điểm từng nước, nước đáp trả của thú cưng, và nước nên gợi ý (tìm sâu dần trong khoảng ms cho phép)
    coach({ fen, rules: rl, seen, ms = 450 }) {
      load(fen, rl);
      stopAt = 0; stopped = false; nodes = 0;
      const list = rankMoves({ depth: rl === 'pawns' ? 4 : 2, seen });
      if (!list.length) return { list, best: null };
      let best = list[0];
      if (list.length > 1 && best.score < MATE - 200) {
        const roots = list.map((x) => legalMoves().find((m) => to64(m & 127) === x.from && to64((m >> 7) & 127) === x.to));
        const t0 = Date.now();
        stopAt = t0 + ms;
        for (let d = 3; d <= (rl === 'mate' ? 9 : rl === 'pawns' ? 14 : 5); d++) {
          let a = -Infinity, pick = -1;
          for (let i = 0; i < roots.length; i++) {
            const m = roots[i];
            make(m);
            let s = rl === 'pawns' && (m >> 14) & F_PROMO ? MATE - 1 : -search(d - 1, -Infinity, -a, 1);
            if (seen && !stopped && Math.abs(s) < MATE - 200) { const k = seen[keyNow()]; if (k) s = s > 0 ? s - (k > 1 ? s : 40 + s * 0.3) : s; }
            unmake(m);
            if (stopped) break;
            if (s > a) { a = s; pick = i; }
          }
          if (stopped || pick < 0) break;
          const x = list.find((y) => y.from === to64(roots[pick] & 127) && y.to === to64((roots[pick] >> 7) & 127));
          best = { ...x, deep: a, depth: d };
          roots.unshift(...roots.splice(pick, 1)); // xét nước hay nhất trước ở độ sâu kế tiếp
          if (a > MATE - 200 || Date.now() - t0 > ms * 0.5) break;
        }
        stopAt = 0; stopped = false;
      }
      return { list, best };
    },

    // Nước đi của thú cưng
    choose({ fen, rules: rl = 'full', lv = 1, seen, rnd = Math.random }) {
      load(fen, rl);
      stopAt = 0; stopped = false; nodes = 0;
      if (lv % 1) lv = rnd() < lv % 1 ? Math.ceil(lv) : Math.floor(lv); // mức 1,5: lúc chơi như mức 1, lúc như mức 2
      const any = (a) => a[Math.floor(rnd() * a.length)];
      const noisy = (list, noise) => list.map((m) => [m.score + (rnd() - 0.5) * 2 * noise, m]).sort((a, b) => b[0] - a[0])[0][1];
      if (rl === 'mate') {
        // Chỉ còn Vua: mức 1 đi lung tung (hay chạy ra mép), mức 2 chạy vừa phải, mức 3 cố ở giữa và tìm cách ăn Hậu
        const list = rankMoves({ depth: lv >= 3 ? 4 : 1 });
        if (!list.length) return null;
        return lv <= 1 ? any(list) : noisy(list, lv === 2 ? 60 : 3);
      }
      if (lv < 1) {
        // Mức 0 (mới tập chơi): phần lớn đi bừa, thỉnh thoảng mới thấy quân hở để ăn, không bao giờ tính trước
        const list = rankMoves({ flat: true });
        if (!list.length) return null;
        if (rnd() < 0.25) return noisy(list, rl === 'pawns' ? 60 : 110);
        const calm = rl === 'full' ? list.filter((m) => Math.abs(bd[to88(m.from)]) !== K) : list;
        return any(calm.length ? calm : list);
      }
      if (lv <= 1) {
        const list = rankMoves({ flat: true });
        if (!list.length) return null;
        if (rnd() < 0.4) { const calm = rl === 'full' ? list.filter((m) => Math.abs(bd[to88(m.from)]) !== K) : list; return any(calm.length ? calm : list); }
        return noisy(list, rl === 'pawns' ? 60 : 110);
      }
      if (lv === 2) {
        const list = rankMoves({ depth: rl === 'pawns' ? 2 : 1, seen });
        if (!list.length) return null;
        if (rnd() < 0.28) { const ok = list.filter((m) => m.score > list[0].score - 320); return any(ok); }
        return noisy(list, 60);
      }
      const list = rankMoves({ depth: rl === 'pawns' ? 4 : 3, seen });
      if (!list.length) return null;
      if (rnd() < 0.07) { const ok = list.filter((m) => m.score > list[0].score - 140); return any(ok); }
      return noisy(list, 14);
    },

    // Dùng khi kiểm thử
    _perft(fen, d, rl) { load(fen, rl); const go = (k) => { if (!k) return 1; let n = 0; for (const m of gen([], false)) if (make(m)) { n += go(k - 1); unmake(m); } return n; }; return go(d); },
    _moves(fen, rl) { load(fen, rl); return legalMoves().map((m) => out(m, 0)); },
  };

  if (root.document) root.App.ChessBot = Bot;
  else if (typeof root.importScripts === 'function') {
    // Đang chạy trong Worker: { id, op, args } → { id, res }
    root.onmessage = (e) => {
      const { id, op, args } = e.data;
      let res = null, err = null;
      try { res = Bot[op](args); } catch (x) { err = String(x && x.message); }
      root.postMessage({ id, res, err });
    };
  } else root.ChessBot = Bot; // kiểm thử bằng node
})(typeof self !== 'undefined' ? self : globalThis);
