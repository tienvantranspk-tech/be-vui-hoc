/* Đảo Cờ Vua: luật cờ (không có giao diện). Dùng chung cho bàn cờ, bộ tạo bài và bộ kiểm tra.
   Ô cờ đánh số 0..63 theo thứ tự đọc FEN: a8 = 0, h8 = 7, a1 = 56, h1 = 63. x = cột (0 là cột a), y = hàng tính từ trên xuống.
   Quân: chữ hoa là quân trắng (K Q R B N P), chữ thường là quân đen.
   Thế cờ trong bài học có thể không có Vua (bài làm quen quân): khi đó bỏ qua luật "không được để Vua mình bị chiếu". */
(function (App) {
  'use strict';
  const FILES = 'abcdefgh';
  const C = {};

  C.NAME = { k: 'Vua', q: 'Hậu', r: 'Xe', b: 'Tượng', n: 'Mã', p: 'Tốt' };
  C.VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  const sq = (s) => FILES.indexOf(s[0]) + (8 - Number(s[1])) * 8;
  const nameOf = (i) => FILES[i & 7] + (8 - (i >> 3));
  const colorOf = (p) => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
  const typeOf = (p) => (p ? p.toLowerCase() : null);
  const other = (c) => (c === 'w' ? 'b' : 'w');
  const at = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1);
  Object.assign(C, { sq, nameOf, colorOf, typeOf, other, at });

  const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const ALL = ORTHO.concat(DIAG);
  const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

  // ===== Đọc / ghi thế cờ (FEN) =====
  C.parse = function (fen) {
    const [place, turn = 'w', castle = '-', ep = '-'] = String(fen).trim().split(/\s+/);
    const b = new Array(64).fill(null);
    let i = 0;
    for (const ch of place) {
      if (ch === '/') continue;
      if (/\d/.test(ch)) i += Number(ch);
      else b[i++] = ch;
    }
    return { b, turn, castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : sq(ep) };
  };
  C.fen = function (pos) {
    const rows = [];
    for (let y = 0; y < 8; y++) {
      let row = '', gap = 0;
      for (let x = 0; x < 8; x++) {
        const p = pos.b[y * 8 + x];
        if (!p) { gap++; continue; }
        if (gap) { row += gap; gap = 0; }
        row += p;
      }
      rows.push(row + (gap || ''));
    }
    return [rows.join('/'), pos.turn, pos.castle || '-', pos.ep >= 0 ? nameOf(pos.ep) : '-'].join(' ');
  };
  // Dựng thế cờ từ danh sách quân: { e1: 'K', d4: 'R', e8: 'k' }
  C.fenOf = function (pieces, turn = 'w') {
    const b = new Array(64).fill(null);
    for (const [s, p] of Object.entries(pieces)) b[sq(s)] = p;
    return C.fen({ b, turn, castle: '', ep: -1 });
  };
  // Lật trái – phải (cột a ↔ cột h) để có thêm thế cờ mới từ một thế có sẵn
  C.mirror = function (fen) {
    const pos = C.parse(fen);
    const b = pos.b.map((_, i) => pos.b[(i >> 3) * 8 + (7 - (i & 7))]);
    return C.fen({ b, turn: pos.turn, castle: '', ep: -1 });
  };

  // ===== Nước đi =====
  // Các ô mà quân ở ô i đang "nhìn" (tấn công): dùng để biết chiếu, ô bị canh
  C.attacks = function (pos, i) {
    const p = pos.b[i];
    if (!p) return [];
    const c = colorOf(p), t = typeOf(p), x = i & 7, y = i >> 3, out = [];
    if (t === 'p') {
      const dy = c === 'w' ? -1 : 1;
      for (const dx of [-1, 1]) { const j = at(x + dx, y + dy); if (j >= 0) out.push(j); }
      return out;
    }
    const ray = (dirs, slide) => {
      for (const [dx, dy] of dirs) {
        for (let k = 1; ; k++) {
          const j = at(x + dx * k, y + dy * k);
          if (j < 0) break;
          out.push(j);
          if (!slide || pos.b[j]) break;
        }
      }
    };
    if (t === 'n') ray(KNIGHT, false);
    else if (t === 'k') ray(ALL, false);
    else if (t === 'r') ray(ORTHO, true);
    else if (t === 'b') ray(DIAG, true);
    else if (t === 'q') ray(ALL, true);
    return out;
  };
  // Ô i có bị quân màu "by" tấn công không
  C.attacked = function (pos, i, by) {
    for (let j = 0; j < 64; j++) {
      const p = pos.b[j];
      if (p && colorOf(p) === by && C.attacks(pos, j).includes(i)) return true;
    }
    return false;
  };
  // Các quân màu "by" đang tấn công ô i
  C.attackers = function (pos, i, by) {
    const out = [];
    for (let j = 0; j < 64; j++) {
      const p = pos.b[j];
      if (p && colorOf(p) === by && C.attacks(pos, j).includes(i)) out.push(j);
    }
    return out;
  };
  C.kingOf = (pos, c) => pos.b.indexOf(c === 'w' ? 'K' : 'k');
  C.inCheck = function (pos, c) {
    const k = C.kingOf(pos, c);
    return k >= 0 && C.attacked(pos, k, other(c));
  };

  // Nước đi chưa xét chiếu (không cần tới lượt): { from, to, piece, cap, promo?, double?, epCap?, castle? }
  C.pseudo = function (pos, i) {
    const p = pos.b[i];
    if (!p) return [];
    const c = colorOf(p), t = typeOf(p), x = i & 7, y = i >> 3, out = [];
    const add = (to, extra = {}) => out.push({ from: i, to, piece: p, cap: pos.b[to], ...extra });
    if (t === 'p') {
      const dy = c === 'w' ? -1 : 1, start = c === 'w' ? 6 : 1, last = c === 'w' ? 0 : 7;
      const promo = (to) => ((to >> 3) === last ? { promo: c === 'w' ? 'Q' : 'q' } : {});
      const one = at(x, y + dy);
      if (one >= 0 && !pos.b[one]) {
        add(one, promo(one));
        const two = at(x, y + 2 * dy);
        if (y === start && two >= 0 && !pos.b[two]) add(two, { double: true });
      }
      for (const dx of [-1, 1]) {
        const j = at(x + dx, y + dy);
        if (j < 0) continue;
        if (pos.b[j] && colorOf(pos.b[j]) !== c) add(j, promo(j));
        else if (j === pos.ep && !pos.b[j]) { const e = at(x + dx, y); if (pos.b[e] && typeOf(pos.b[e]) === 'p' && colorOf(pos.b[e]) !== c) add(j, { epCap: e, cap: pos.b[e] }); }
      }
      return out;
    }
    for (const j of C.attacks(pos, i)) if (!pos.b[j] || colorOf(pos.b[j]) !== c) add(j);
    if (t === 'k' && pos.castle) {
      const home = c === 'w' ? 60 : 4, opp = other(c);
      const R = c === 'w' ? 'R' : 'r';
      const can = (flag, rook, empty, safe) => pos.castle.includes(flag) && i === home && pos.b[rook] === R
        && empty.every((e) => !pos.b[e]) && safe.every((s) => !C.attacked(pos, s, opp));
      if (can(c === 'w' ? 'K' : 'k', home + 3, [home + 1, home + 2], [home, home + 1, home + 2])) add(home + 2, { castle: [home + 3, home + 1] });
      if (can(c === 'w' ? 'Q' : 'q', home - 4, [home - 1, home - 2, home - 3], [home, home - 1, home - 2])) add(home - 2, { castle: [home - 4, home - 1] });
    }
    return out;
  };

  C.make = function (pos, m) {
    const b = pos.b.slice();
    const p = b[m.from];
    const c = colorOf(p);
    b[m.to] = m.promo ? (c === 'w' ? m.promo.toUpperCase() : m.promo.toLowerCase()) : p;
    b[m.from] = null;
    if (m.epCap != null) b[m.epCap] = null;
    if (m.castle) { const [rf, rt] = m.castle; b[rt] = b[rf]; b[rf] = null; }
    let castle = pos.castle || '';
    const LOSE = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' };
    for (const s of [m.from, m.to]) if (LOSE[s]) castle = castle.replace(new RegExp(`[${LOSE[s]}]`, 'g'), '');
    return { b, turn: other(c), castle, ep: m.double ? (m.from + m.to) / 2 : -1 };
  };

  // Nước đi hợp lệ của quân ở ô i (không để Vua mình bị chiếu)
  C.legal = function (pos, i) {
    const p = pos.b[i];
    if (!p) return [];
    const c = colorOf(p);
    return C.pseudo(pos, i).filter((m) => !C.inCheck(C.make(pos, m), c));
  };
  // Mọi nước đi hợp lệ của bên c (mặc định: bên tới lượt)
  C.allLegal = function (pos, c = pos.turn) {
    const out = [];
    for (let i = 0; i < 64; i++) if (pos.b[i] && colorOf(pos.b[i]) === c) out.push(...C.legal(pos, i));
    return out;
  };
  C.isMate = (pos) => C.inCheck(pos, pos.turn) && !C.allLegal(pos).length;
  C.isStalemate = (pos) => C.kingOf(pos, pos.turn) >= 0 && !C.inCheck(pos, pos.turn) && !C.allLegal(pos).length;

  // Nước đi dạng chữ: "e2e4", phong cấp thêm chữ quân: "e7e8q"
  C.uci = (m) => nameOf(m.from) + nameOf(m.to) + (m.promo ? m.promo.toLowerCase() : '');
  C.find = (pos, u) => C.allLegal(pos).find((m) => C.uci(m) === u) || null;

  // Thế cờ "hợp lệ" để làm bài: mỗi bên tối đa một Vua, hai Vua không đứng sát nhau,
  // bên không tới lượt không bị chiếu, không có Tốt ở hàng 1 / hàng 8
  C.sane = function (pos) {
    const kw = pos.b.filter((p) => p === 'K').length, kb = pos.b.filter((p) => p === 'k').length;
    if (kw > 1 || kb > 1) return false;
    if (pos.b.some((p, i) => p && typeOf(p) === 'p' && ((i >> 3) === 0 || (i >> 3) === 7))) return false;
    if (kw && kb) {
      const a = C.kingOf(pos, 'w'), b = C.kingOf(pos, 'b');
      if (Math.abs((a & 7) - (b & 7)) <= 1 && Math.abs((a >> 3) - (b >> 3)) <= 1) return false;
    }
    return !C.inCheck(pos, other(pos.turn));
  };

  // ===== Bài "ăn sao": một quân trắng đi liền nhiều nước, quân đen đứng yên =====
  // lv: { fen, stars: ['c4', …], guard: true nếu không được đi vào ô quân đen đang canh }
  // Trả về các nước quân ở ô "from" đi được. Đi vào ô bị canh thì đánh dấu danger (sẽ bị ăn).
  C.soloMoves = function (pos, from, guard) {
    return C.pseudo(pos, from).map((m) => {
      const next = C.make(pos, m);
      next.turn = 'w';
      return { ...m, next, danger: !!guard && C.attacked(next, m.to, 'b') };
    });
  };
  // Số nước ít nhất để nhặt hết sao (-1 nếu không được). Tìm theo chiều rộng trên các trạng thái (bàn cờ, sao đã nhặt).
  C.starsPar = function (lv, limit = 9) {
    const start = C.parse(lv.fen);
    start.turn = 'w';
    const from = start.b.findIndex((p) => p && colorOf(p) === 'w');
    if (from < 0) return -1;
    const stars = lv.stars.map(sq);
    const full = (1 << stars.length) - 1;
    const gotAt = (i, got) => { const k = stars.indexOf(i); return k >= 0 ? got | (1 << k) : got; };
    const first = { pos: start, at: from, got: gotAt(from, 0), d: 0 };
    if (first.got === full) return 0;
    const seen = new Set([start.b.join(',') + '|' + first.got]);
    let layer = [first];
    while (layer.length) {
      const nextLayer = [];
      for (const s of layer) {
        if (s.d >= limit) return -1;
        for (const m of C.soloMoves(s.pos, s.at, lv.guard)) {
          if (m.danger) continue;
          const got = gotAt(m.to, s.got);
          if (got === full) return s.d + 1;
          const key = m.next.b.join(',') + '|' + got;
          if (seen.has(key)) continue;
          seen.add(key);
          nextLayer.push({ pos: m.next, at: m.to, got, d: s.d + 1 });
        }
      }
      layer = nextLayer;
    }
    return -1;
  };

  // ===== Bài "đi một nước": các mục tiêu =====
  // goal: capture (ăn quân, target: ô) · best (ăn quân quý nhất) · safe (ăn mà không bị ăn lại) · check (chiếu Vua đen)
  //       mate (chiếu hết) · escape (thoát chiếu) · escapeKing (chạy Vua) · escapeCapture (ăn quân đang chiếu) · escapeBlock (chặn đường chiếu)
  //       promote (phong cấp) · reach (đi tới ô target)
  //       list (một trong các nước ghi ở target: ['e2e4', …]) · castle (nhập thành) · enPassant (bắt Tốt qua đường)
  //       flee (quân ở ô target chạy tới ô không bị ăn) · defend (đi quân khác tới bảo vệ quân ở ô target; quân vừa đi cũng không bị ăn) · save (flee hoặc defend)
  C.goalOk = function (pos, m, goal, target) {
    if (!m) return false;
    const next = C.make(pos, m);
    const me = colorOf(m.piece), opp = other(me);
    switch (goal) {
      case 'capture': return !!m.cap && (!target || m.to === sq(target) || m.epCap === sq(target));
      case 'best': {
        if (!m.cap) return false;
        const best = Math.max(...C.allLegal(pos).filter((x) => x.cap).map((x) => C.VALUE[typeOf(x.cap)]));
        return C.VALUE[typeOf(m.cap)] === best;
      }
      case 'safe': return !!m.cap && !C.attacked(next, m.to, opp);
      case 'check': return C.inCheck(next, opp);
      case 'mate': return C.isMate(next);
      case 'escape': return true; // mọi nước hợp lệ đều đã thoát chiếu
      case 'escapeKing': return typeOf(m.piece) === 'k';
      case 'escapeCapture': {
        const k = C.kingOf(pos, me);
        return !!m.cap && C.attackers(pos, k, opp).includes(m.to);
      }
      case 'escapeBlock': return typeOf(m.piece) !== 'k' && !m.cap;
      case 'promote': return !!m.promo;
      case 'reach': return m.to === sq(target);
      case 'list': return target.includes(C.uci(m)) || target.includes(C.uci(m).slice(0, 4)); // phong cấp luôn thành Hậu nên chỉ cần 4 chữ
      case 'castle': return !!m.castle;
      case 'enPassant': return m.epCap != null;
      case 'flee': return m.from === sq(target) && !C.attacked(next, m.to, opp);
      case 'defend': return m.from !== sq(target) && !!next.b[sq(target)] && C.attacked(next, sq(target), me) && !C.attacked(next, m.to, opp);
      case 'save': return C.goalOk(pos, m, 'flee', target) || C.goalOk(pos, m, 'defend', target);
      default: return false;
    }
  };
  // Các nước đạt mục tiêu (dùng để chỉ đáp án và kiểm tra bài có lời giải)
  C.solutions = function (fen, goal, target, only) {
    const pos = C.parse(fen);
    let list = C.allLegal(pos);
    if (only) list = list.filter((m) => m.from === sq(only));
    return list.filter((m) => C.goalOk(pos, m, goal, target));
  };

  App.Chess = C;
})(typeof window !== 'undefined' ? window.App : globalThis.App);
