/* Đảo Cờ Vua: luật và cách chấm của các trận đấu với thú cưng (không có giao diện, chạy được trong node để kiểm tra).
   Bé cầm quân trắng và đi trước, thú cưng cầm quân đen. Có bốn kiểu trận:
     pawns – Tốt đấu Tốt: ai đưa được một Tốt tới hàng cuối trước thì thắng (ăn hết Tốt của bạn cũng thắng)
     fight – Vài quân mỗi bên, không có Vua: ăn hết quân của bạn, hoặc sau 15 lượt ai nhiều điểm hơn thì thắng
     mate  – Hậu và Vua đấu với một Vua: chiếu hết trong 30 nước
     full  – Ván cờ đầy đủ, đúng luật cờ vua
   Mức của thú cưng (lv 0–3, có cả mức lẻ như 0,5 hay 1,75) vừa quyết định cách đi của nó (js/games/chess-bot.js), vừa quyết định số quân ở các trận nhỏ. */
(function (App) {
  'use strict';
  const C = App.Chess;
  const rand = (n) => Math.floor(Math.random() * n);
  const shuffled = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const G = {};

  // hints: số lần được gợi ý mỗi ván · turns: số lượt tối đa (mỗi bên)
  G.KINDS = {
    pawns: { hints: 3 },
    fight: { hints: 3, turns: 15 },
    mate: { hints: 5, turns: 30 },
    full: { hints: 6 },
  };
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

  // ===== Bày quân =====
  const empty = () => ({ b: new Array(64).fill(null), turn: 'w', castle: '', ep: -1 });
  const SETUP = {
    full: () => START,
    // Mức 1: 4 Tốt, mức 2: 6 Tốt, mức 3: 8 Tốt mỗi bên, đứng liền nhau và đối diện nhau
    pawns(lv) {
      const n = [4, 6, 8][lv - 1], x0 = rand(8 - n + 1), p = empty();
      for (let x = x0; x < x0 + n; x++) { p.b[8 + x] = 'p'; p.b[48 + x] = 'P'; }
      return C.fen(p);
    },
    // Hai bên đứng đối xứng; lúc đầu chưa quân nào bị nhắm. Mức 1 thú cưng không có Xe
    fight(lv) {
      const back = [['R', 'B', 'N'], ['R', 'B', 'N'], ['Q', 'R', 'B', 'N']][lv - 1], n = lv === 1 ? 4 : 5;
      for (let k = 0; k < 500; k++) {
        const p = empty();
        shuffled([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, back.length).forEach((x, i) => { p.b[56 + x] = back[i]; if (lv > 1 || back[i] !== 'R') p.b[x] = back[i].toLowerCase(); });
        shuffled([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, n).forEach((x) => { p.b[48 + x] = 'P'; p.b[8 + x] = 'p'; });
        if (p.b.every((q, i) => !q || !C.attacked(p, i, C.other(C.colorOf(q))))) return C.fen(p);
      }
      return '2nb4/2ppp3/8/8/8/8/2PPP3/R1NB4 w - -';
    },
    // Mức 1: Vua đen ở sát mép, Vua trắng đã đứng gần · mức 2: Vua đen ở mép · mức 3: Vua đen ở giữa bàn
    mate(lv) {
      for (let k = 0; k < 3000; k++) {
        const p = empty();
        const bk = lv === 1 ? 1 + rand(6) : lv === 2 ? (rand(2) ? rand(8) : 8 * (1 + rand(4)) + 7 * rand(2)) : 8 * (2 + rand(3)) + 2 + rand(4);
        const wk = lv === 1 ? 8 * (2 + rand(2)) + Math.min(7, Math.max(0, (bk & 7) - 2 + rand(5))) : 8 * (6 + rand(2)) + rand(8);
        const wq = rand(64);
        if (bk === wk || wq === bk || wq === wk) continue;
        p.b[bk] = 'k'; p.b[wk] = 'K'; p.b[wq] = 'Q';
        if (!C.sane(p) || C.attacks(p, bk).includes(wq) || C.inCheck(p, 'b')) continue;
        if (C.allLegal(p).some((m) => C.isMate(C.make(p, m)))) continue; // chưa chiếu hết được ngay
        return C.fen(p);
      }
      return '4k3/8/8/4K3/8/8/8/Q7 w - -';
    },
  };

  // Cách bày quân theo mức. Tốt đấu Tốt và Trận ăn quân: tới mức 2,5 mới thêm quân cho thú cưng (trước đó thú cưng giỏi lên bằng cách đi khôn hơn)
  const setupLv = (kind, lv) => kind === 'mate' ? Math.min(3, Math.max(1, Math.floor(lv))) : lv >= 3 ? 3 : lv >= 2.5 ? 2 : 1;
  // Số lần thú cưng nhắc "Khoan đã!" mỗi ván: mức thấp nhắc mãi, mức cao nhắc ít dần
  G.warnLimit = (g) => g.lv < 1.5 ? Infinity : (4 - Math.floor(g.lv)) * (g.kind === 'full' ? 2 : 1);

  // ===== Một ván đấu =====
  // { kind, lv, fen (lúc bày quân), pos, moves: [uci], caps: { w: quân bé ăn được, b: quân thú cưng ăn được }, seen, quiet, snaps }
  const keyOf = (pos) => pos.turn + pos.b.map((p) => p || '.').join('');
  const snap = (g) => ({ pos: g.pos, n: g.moves.length, caps: { w: g.caps.w.slice(), b: g.caps.b.slice() }, seen: { ...g.seen }, quiet: g.quiet });

  G.start = function (kind, lv = 1, fen = null) {
    const f = fen || SETUP[kind](setupLv(kind, lv));
    const pos = C.parse(f);
    const g = { kind, lv, fen: f, pos, moves: [], caps: { w: [], b: [] }, seen: {}, quiet: 0, snaps: [] };
    g.seen[keyOf(pos)] = 1;
    return g;
  };
  // Nước đi hợp lệ, và thế cờ sau khi đi (Tốt đấu Tốt không có luật bắt Tốt qua đường)
  G.legal = (g, i) => C.legal(g.pos, i);
  G.next = (g, m) => { const n = C.make(g.pos, m); if (g.kind === 'pawns') n.ep = -1; return n; };
  // Ghi nước m vào ván. Trước mỗi nước của bé thì cất lại thế cờ để "Đi lại" được
  G.play = function (g, m) {
    if (g.pos.turn === 'w') g.snaps.push(snap(g));
    if (m.cap) g.caps[g.pos.turn].push(m.cap);
    g.quiet = m.cap || C.typeOf(m.piece) === 'p' ? 0 : g.quiet + 1;
    g.pos = G.next(g, m);
    g.moves.push(C.uci(m));
    g.last = m;
    const k = keyOf(g.pos);
    g.seen[k] = (g.seen[k] || 0) + 1;
    return g.pos;
  };
  // Về lại lượt gần nhất của bé
  G.undo = function (g) {
    const s = g.snaps.pop();
    if (!s) return false;
    Object.assign(g, { pos: s.pos, caps: s.caps, seen: s.seen, quiet: s.quiet, last: null });
    g.moves.length = s.n;
    return true;
  };
  // Lượt thứ mấy của bé (đếm từ 1)
  G.turnNo = (g) => Math.floor(g.moves.length / 2) + 1;
  G.points = (g) => { const sum = (a) => a.reduce((s, p) => s + C.VALUE[C.typeOf(p)], 0); return { w: sum(g.caps.w), b: sum(g.caps.b) }; };

  // ===== Ván đã xong chưa? → null hoặc { res: 'win' | 'loss' | 'draw' (tính cho bé), why } =====
  G.judge = function (g) {
    const { pos, kind, last } = g;
    if (!last) return null;
    const me = pos.turn, won = me === 'b' ? 'win' : 'loss'; // bên vừa đi là bên thắng (nếu thắng)
    const left = pos.b.filter((p) => p && C.colorOf(p) === me);
    if (kind === 'pawns') {
      if (last.promo) return { res: won, why: 'promo' };
      if (!left.length) return { res: won, why: 'all' };
      return C.allLegal(pos).length ? null : { res: 'draw', why: 'stuck' };
    }
    if (kind === 'fight') {
      if (!left.length) return { res: won, why: 'all' };
      if (g.moves.length < G.KINDS.fight.turns * 2 && C.allLegal(pos).length) return null;
      const s = G.points(g);
      return { res: s.w > s.b ? 'win' : s.w < s.b ? 'loss' : 'draw', why: 'points' };
    }
    if (C.isMate(pos)) return { res: won, why: 'mate' };
    if (C.isStalemate(pos)) return { res: 'draw', why: 'stalemate' };
    const heavy = pos.b.filter((p) => p && C.typeOf(p) !== 'k');
    if (kind === 'mate') {
      if (!heavy.length) return { res: 'draw', why: 'noqueen' };
      return g.moves.length >= G.KINDS.mate.turns * 2 ? { res: 'draw', why: 'slow' } : null;
    }
    // Không đủ quân để chiếu hết: chỉ còn hai Vua, hoặc thêm đúng một Mã hay một Tượng
    if (!heavy.length || (heavy.length === 1 && 'nb'.includes(C.typeOf(heavy[0])))) return { res: 'draw', why: 'few' };
    if (g.seen[keyOf(pos)] >= 3) return { res: 'draw', why: 'repeat' };
    if (g.quiet >= 100) return { res: 'draw', why: 'fifty' };
    return null;
  };
  // Dừng sớm ván cờ đầy đủ và đếm điểm quân ăn được: hơn từ 3 điểm là thắng
  G.count = function (g) {
    const s = G.points(g), d = s.w - s.b;
    return { res: d >= 3 ? 'win' : d <= -3 ? 'loss' : 'draw', why: 'count' };
  };

  // ===== Cất ván đang dở và mở lại =====
  G.pack = (g, extra = {}) => ({ kind: g.kind, lv: g.lv, fen: g.fen, moves: g.moves.slice(), ...extra });
  G.unpack = function (s) {
    try {
      if (!s || !SETUP[s.kind] || !Array.isArray(s.moves)) return null;
      const g = G.start(s.kind, s.lv, s.fen);
      for (const u of s.moves) { const m = C.find(g.pos, u); if (!m) return null; G.play(g, m); }
      return g.pos.turn === 'w' && !G.judge(g) ? g : null;
    } catch (e) { return null; }
  };

  // ===== Nói cho bé biết vì sao nên đi nước này (nước do "bộ não" chọn) =====
  // Trả về { piece: lời gợi ý thứ nhất (nhìn quân nào), move: lời gợi ý thứ hai (đi tới đâu) }
  G.explain = function (g, m) {
    const pos = g.pos, next = G.next(g, m), nm = C.NAME[C.typeOf(m.piece)];
    const say = (piece, move) => ({ piece, move: move || piece });
    const guarded = C.attacked(next, m.to, 'b');
    if (g.kind !== 'pawns' && g.kind !== 'fight' && C.isMate(next)) return say('Có nước chiếu hết đó! Bạn nhìn quân này xem.', `${nm} tới đây là chiếu hết!`);
    if (m.promo) return say('Tốt này sắp tới hàng cuối rồi!', g.kind === 'pawns' ? 'Tiến một bước nữa là thắng!' : 'Tốt tới hàng cuối thì thành Hậu!');
    if (m.cap) {
      const cn = C.NAME[C.typeOf(m.cap)], gain = C.VALUE[C.typeOf(m.cap)] - C.VALUE[C.typeOf(m.piece)];
      if (!guarded) return say(`${nm} ăn được một quân không ai canh đó!`, `Ăn ${cn} đi, không ai ăn lại được!`);
      if (gain > 0) return say(`${nm} đổi được một quân quý hơn đó!`, `Ăn ${cn}! ${cn} quý hơn ${nm}, đổi quân là có lời.`);
      return say(`${nm} ăn được quân đó, bạn tìm xem!`, `Ăn ${cn} là nước tốt!`);
    }
    if (g.kind !== 'pawns' && C.inCheck(pos, 'w')) return say('Vua đang bị chiếu. Quân này giúp được Vua!', C.typeOf(m.piece) === 'k' ? 'Vua chạy tới ô này là an toàn.' : `${nm} tới đây là che được cho Vua.`);
    if (m.castle) return say('Vua nhập thành được đó!', 'Nhập thành: Vua đi hai ô, Xe nhảy qua đứng cạnh Vua. Vua sẽ an toàn hơn!');
    if (C.typeOf(m.piece) !== 'k' && C.attacked(pos, m.from, 'b') && !guarded) return say(`${nm} đang bị nhắm, mau đưa đi chỗ khác!`, `${nm} tới ô này là an toàn.`);
    if (g.kind === 'mate') return C.typeOf(m.piece) === 'k' ? say('Đưa Vua trắng lại gần để giúp Hậu nhé!', 'Vua tới đây để giúp Hậu chặn đường chạy.')
      : say('Dùng Hậu dồn Vua đen vào góc!', C.inCheck(next, 'b') ? 'Hậu tới đây vừa chiếu vừa dồn Vua đen.' : 'Hậu tới đây thì Vua đen còn ít ô để chạy.');
    if (g.kind === 'pawns') return say('Nhìn Tốt này xem!', 'Cho Tốt tới đây là hay nhất!');
    if (C.inCheck(next, 'b')) return say(`${nm} chiếu được Vua đen đó!`, `${nm} tới đây là chiếu Vua!`);
    const aim = C.attacks(next, m.to).filter((j) => next.b[j] && C.colorOf(next.b[j]) === 'b' && C.VALUE[C.typeOf(next.b[j])] > C.VALUE[C.typeOf(m.piece)])[0];
    if (aim != null) return say(`${nm} có thể dọa một quân quý của mình đó!`, `${nm} tới đây là nhắm vào ${C.NAME[C.typeOf(next.b[aim])]}!`);
    if (g.kind === 'full' && g.moves.length < 16) return say('Đưa quân này ra trận nhé!', 'Ra giữa bàn cờ, quân sẽ mạnh hơn.');
    const t = C.typeOf(m.piece);
    return say(t === 'p' ? 'Đẩy Tốt này tiến lên nhé!' : t === 'k' ? 'Đưa Vua ra giúp sức nào!' : `${nm} này có chỗ đứng tốt hơn đó!`, `${nm} tới đây là nước tốt nhất.`);
  };

  C.Game = G;
})(typeof window !== 'undefined' ? window.App : globalThis.App);
