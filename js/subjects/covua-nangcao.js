/* Đảo Cờ Vua, Thế giới 4–13: từ đòn chiến thuật đầu tiên tới kiến thức của kì thủ giỏi.
     4 Đòn chiến thuật · 5 Chiếu hết thật hay · 6 Tàn cuộc · 7 Kì thủ nhí
     8 Đòn phối hợp · 9 Chiếu hết nâng cao · 10 Chiến lược · 11 Khai cuộc · 12 Tàn cuộc khó · 13 Bậc thầy
   Thế cờ lấy từ App.ChessData (js/subjects/covua-data.js: máy tìm sẵn và đã kiểm tra đáp án) hoặc tạo ngẫu nhiên rồi dùng bộ luật kiểm tra.
   Mỗi bài: một trang giới thiệu có diễn thử (demo), rồi các câu luyện khó dần. Cách viết bài: xem js/subjects/covua.js. */
(function (App) {
  'use strict';
  const C = App.Chess, U = App.U, N = C.NAME, D = App.ChessData;
  const { Q, tryMake, pickSq, lesson, scatter, boardWith, posOf, X, Y, rank, dist, light, inner, pawnOk, START_KQ, playLine, names, genMate, moveDevelop, moveCastle, askRookFar } = C.kit;
  const sq = C.sq, nm = C.nameOf;
  const V = (p) => C.VALUE[C.typeOf(p)];
  const nameAt = (pos, s) => N[C.typeOf(pos.b[sq(s)])];
  const isB = (p) => !!p && C.colorOf(p) === 'b', isW = (p) => !!p && C.colorOf(p) === 'w';
  const find = (pos, u) => C.allLegal(pos).find((m) => C.uci(m).slice(0, 4) === u) || null;
  const go = (pos, u) => C.make(pos, find(pos, u));
  const say = (pos, u) => `${nameAt(pos, u.slice(0, 2))} ${u.slice(0, 2)} tới ${u.slice(2, 4)}`;

  Object.assign(C.SKILLS, {
    'chess.trade': 'Đổi quân có lời', 'chess.fork': 'Bắt đôi', 'chess.pin': 'Ghim quân', 'chess.skewer': 'Xiên quân', 'chess.discover': 'Tấn công mở', 'chess.remove': 'Đánh mất quân bảo vệ',
    'chess.mate1': 'Các kiểu chiếu hết', 'chess.mate2': 'Chiếu hết trong 2 nước', 'chess.stop': 'Chặn chiếu hết',
    'chess.draw': 'Nhận ra ván hòa', 'chess.kq': 'Hậu và Vua chiếu hết', 'chess.kr': 'Xe và Vua chiếu hết', 'chess.passed': 'Tốt thông', 'chess.kpk': 'Vua dẫn Tốt',
    'chess.note': 'Đọc và ghi nước đi', 'chess.book': 'Khai cuộc', 'chess.threat': 'Nhìn ra thú cưng dọa gì', 'chess.ahead': 'Hơn quân thì đổi quân', 'chess.best': 'Tìm nước hay nhất',
    'chess.sac': 'Thí quân', 'chess.lure': 'Kéo quân đi chỗ khác', 'chess.trap': 'Nhốt quân', 'chess.quiet': 'Nước đi êm', 'chess.calc': 'Đòn 3–4 nước',
    'chess.mate3': 'Chiếu hết trong 3 nước', 'chess.pawns': 'Tốt mạnh, Tốt yếu', 'chess.file': 'Xe và cột mở', 'chess.outpost': 'Mã tiền đồn', 'chess.bishop': 'Tượng tốt, Tượng xấu', 'chess.ksafe': 'An toàn của Vua',
    'chess.opp': 'Vua đối mặt', 'chess.hold': 'Cầm hòa', 'chess.rookend': 'Tàn cuộc Xe', 'chess.pawnend': 'Tàn cuộc Tốt', 'chess.kbb': 'Hai Tượng chiếu hết', 'chess.kbn': 'Tượng và Mã chiếu hết',
    'chess.viz': 'Tính trong đầu', 'chess.classic': 'Ván cờ nổi tiếng',
  });

  // ===== Lấy thế cờ trong kho =====
  // lo–hi: đoạn trong danh sách (0 là ít quân, dễ nhìn; 1 là nhiều quân). Lật trái – phải ngẫu nhiên, trừ các thế lấy từ ván thật
  const REAL = new Set(['rFork', 'rSkewer', 'rDisc', 'sac', 'lure', 'trap', 'quiet', 'w3', 'w4', 'hang', 'rM1', 'rM2', 'm2sac', 'm3', 'threat', 'stop4']);
  const mirSq = (s) => 'abcdefgh'[7 - (s.charCodeAt(0) - 97)] + s.slice(1);
  const mirMove = (u) => mirSq(u.slice(0, 2)) + mirSq(u.slice(2, 4));
  const recent = {}; // thế vừa dùng: không lặp lại ngay
  function take(key, lo = 0, hi = 1) {
    const list = D[key], a = Math.floor(lo * list.length), b = Math.max(a, Math.ceil(hi * list.length) - 1);
    const old = recent[key] || (recent[key] = []);
    let i = U.rand(a, b);
    for (let k = 0; k < 12 && old.includes(i); k++) i = U.rand(a, b);
    old.push(i);
    if (old.length > Math.max(1, Math.min(10, (b - a) * 0.6))) old.shift();
    const [f, ...rest] = list[i].split('|');
    const flip = !REAL.has(key) && U.chance(0.5);
    const fen = f.includes(' ') ? f : `${f} w - - 0 1`;
    return { fen: flip ? C.mirror(fen) : fen, flip, rest, sq: flip ? mirSq : (s) => s, mv: flip ? mirMove : (u) => u };
  }
  const line = (t, s) => s.split(' ').map((x) => x.split('/').map(t.mv)); // [[nước], [nước], …]
  const pairs = (l) => { const out = []; for (let i = 0; i < l.length; i += 2) out.push({ ok: l[i], re: l[i + 1] ? l[i + 1][0] : null }); return out; };

  // Đòn: bé đi, thú cưng đáp, bé ăn quân
  function combo(key, skill, prompt, o = {}) {
    const t = take(key, o.lo, o.hi), steps = pairs(line(t, t.rest[0]));
    const pos = C.parse(t.fen), u = steps[0].ok[0];
    return Q('combo', skill, prompt, { fen: t.fen, steps, tactic: true, only: o.only ? u.slice(0, 2) : undefined, tip: o.tip, miss: o.miss, done: o.done, explain: o.explain, answerLabel: `${say(pos, u)}` });
  }
  // Chiếu hết trong n nước (n tính theo lời giải). n = 1: đi một nước
  function mateQ(key, skill, o = {}) {
    const t = take(key, o.lo, o.hi), l = line(t, t.rest[0]).map((x) => x[0]), n = (l.length + 1) / 2;
    const pos = C.parse(t.fen);
    if (n === 1) return Q('move', skill, o.prompt || 'Đi một nước chiếu hết Vua đen!', { fen: t.fen, goal: 'mate', hold: 3000, answerLabel: say(pos, l[0]), tip: o.tip });
    return Q('mateIn', skill, o.prompt || `Chiếu hết Vua đen trong ${n} nước nhé!`, { fen: t.fen, n, line: l, theme: 'mate', hold: 3000, miss: o.miss, tip: o.tip, answerLabel: `nước đầu: ${say(pos, l[0])}`, explain: o.explain });
  }
  // Bỏ hai nước đầu của một thế chiếu hết nhiều nước: còn lại thế dễ hơn một bậc
  function mateTail(key, skill, o = {}) {
    const t = take(key), l = line(t, t.rest[0]).map((x) => x[0]);
    const pos = go(go(C.parse(t.fen), l[0]), l[1]);
    return Q('move', skill, 'Đi một nước chiếu hết Vua đen!', { fen: C.fen(pos), goal: 'mate', hold: 3000, answerLabel: say(pos, l[2]), tip: o.tip });
  }
  const intro = (text, fen, demo, lines, o = {}) => Q('intro', 'chess.intro', text, { fen: fen.includes(' ') ? fen : `${fen} w - - 0 1`, demo: demo ? demo.split(' ') : undefined, lines, ...o });

  // Các nước được khen có thật sự ổn không (không để mất quân ở chỗ khác, không bỏ lỡ nước hay hơn hẳn)
  function sound(pos, ms, slack = 120, depth = 3) {
    const r = App.ChessBot.rank(C.fen(pos), { depth });
    return ms.every((m) => { const x = r.find((y) => y.from === m.from && y.to === m.to); return x && r[0].score - x.score <= slack; });
  }
  // ==================== THẾ GIỚI 4: ĐÒN CHIẾN THUẬT ====================
  // Bên đối phương ăn lại ở ô "to" thì được mấy điểm (hai bên cứ ăn qua ăn lại bằng quân rẻ nhất trước)
  function retake(pos, to) {
    const ms = C.allLegal(pos).filter((m) => m.to === to && m.cap).sort((a, b) => V(a.piece) - V(b.piece));
    return ms.length ? Math.max(0, V(ms[0].cap) - retake(C.make(pos, ms[0]), to)) : 0;
  }
  const profit = (pos, m) => V(m.cap) - retake(C.make(pos, m), m.to);
  const calm = (pos) => !['w', 'b'].some((turn) => C.allLegal({ ...pos, turn }).some((m) => m.cap && profit({ ...pos, turn }, m) > 0)); // không bên nào đang bỏ quân
  // Bàn cờ giữa ván ngẫu nhiên: Tốt hai bên, Vua trong góc, vài quân lớn; không quân nào đang bị bỏ không
  const FILE = 'abcdefgh';
  function camp(white, black, o = {}) {
    return tryMake(() => {
      const pieces = {}, used = {}, put = (s, p) => { if (used[s]) return false; pieces[s] = p; used[s] = 1; return true; };
      for (let x = 0; x < 8; x++) {
        if (U.chance(o.pawns || 0.75)) put(FILE[x] + U.pick([2, 2, 2, 3, 4]), 'P');
        if (U.chance(o.pawns || 0.75)) put(FILE[x] + U.pick([7, 7, 7, 6, 5]), 'p');
      }
      if (!put(o.wk || U.pick(['g1', 'g1', 'h1', 'b1', 'c1']), 'K') || !put(o.bk || U.pick(['g8', 'g8', 'h8', 'b8', 'c8']), 'k')) return null;
      if (!scatter(pieces, used, white, (s) => rank(s) <= 3) || !scatter(pieces, used, black, (s) => rank(s) >= 6)) return null;
      const pos = posOf(pieces, 'w');
      return C.sane(pos) && !C.inCheck(pos, 'w') && calm(pos) ? pos : null;
    }, 300);
  }
  const tapHanging = () => tryMake(() => {
    const pos = boardWith(U.sample(['N', 'B', 'R'], 1), U.sample(['n', 'b', 'r', 'p', 'n', 'p'], 3), U.pick(['d6', 'e6', 'd5', 'e5']));
    if (!pos) return null;
    const bl = pos.b.map((p, i) => i).filter((i) => isB(pos.b[i]) && pos.b[i] !== 'k');
    const free = bl.filter((i) => !C.attacked(pos, i, 'b'));
    if (free.length !== 1) return null;
    return Q('tap', 'chess.trade', 'Quân đen nào không có ai bảo vệ? Chạm vào nó.', { fen: C.fen(pos), answer: free.map(nm), answerLabel: `${N[C.typeOf(pos.b[free[0]])]} đen ở ô ${nm(free[0])}`, explain: 'Các quân kia đều có một quân đen khác canh. Quân không ai canh thì ăn được mà không mất gì.' });
  }, 3000);
  const askTrade = () => {
    const want = U.pick(['Lời', 'Lỗ', 'Bằng nhau']);
    return tryMake(() => {
      const pos = boardWith([U.pick(['N', 'B', 'R', 'Q', 'R'])], [U.pick(['n', 'b', 'r', 'q', 'p']), U.pick(['p', 'n', 'b', 'r'])], U.pick(['d5', 'e5', 'd4', 'e4']));
      if (!pos) return null;
      const m = C.allLegal(pos).filter((x) => x.cap && C.typeOf(x.piece) !== 'k');
      if (m.length !== 1) return null;
      const next = C.make(pos, m[0]), re = C.allLegal(next).filter((x) => x.to === m[0].to);
      if (re.length !== 1 || C.allLegal(C.make(next, re[0])).some((x) => x.to === m[0].to)) return null;
      const got = V(m[0].cap), lost = V(m[0].piece), d = got - lost;
      if ((d > 0 ? 'Lời' : d < 0 ? 'Lỗ' : 'Bằng nhau') !== want) return null;
      const a = N[C.typeOf(m[0].piece)], b = N[C.typeOf(m[0].cap)], c = N[C.typeOf(re[0].piece)];
      return Q('ask', 'chess.trade', `${a} trắng ăn ${b} đen, rồi ${c} đen ăn lại ${a}. Bé lời hay lỗ?`, {
        fen: C.fen(pos), hl: [nm(m[0].from), nm(m[0].to)], options: ['Lời', 'Lỗ', 'Bằng nhau'], answer: want, explain: `Được ${b} ${got} điểm, mất ${a} ${lost} điểm.`,
      });
    }, 4000);
  };
  const moveTrade = () => tryMake(() => {
    const pos = boardWith(U.sample(['N', 'B', 'R', 'Q', 'P'], 3), U.sample(['n', 'b', 'r', 'p', 'p', 'q', 'n'], 4), U.pick(['d5', 'e5', 'd4', 'e4']));
    if (!pos) return null;
    const caps = C.allLegal(pos).filter((m) => m.cap).map((m) => [m, profit(pos, m)]);
    const ok = caps.filter(([, g]) => g > 0);
    if (caps.length < 2 || ok.length !== 1 || ok[0][1] < 2 || !sound(pos, [ok[0][0]])) return null;
    const m = ok[0][0];
    return Q('move', 'chess.trade', 'Ăn quân có lời nhé! Nhớ đếm điểm trước khi ăn.', { fen: C.fen(pos), goal: 'list', target: [C.uci(m).slice(0, 4)], answerLabel: `${N[C.typeOf(m.piece)]} ăn ${N[C.typeOf(m.cap)]} ở ô ${nm(m.to)}`, miss: 'Nước này chưa lời. Đếm xem mình được mấy điểm, mất mấy điểm nhé!' });
  }, 4000);
  const askAimers = () => tryMake(() => {
    const pos = boardWith(U.sample(['N', 'B', 'R', 'Q', 'P'], 4), [U.pick(['n', 'b', 'r'])], U.pick(['d5', 'e5', 'd4', 'e4']));
    if (!pos) return null;
    const t = pos.b.findIndex((p) => p && 'nbr'.includes(p)), a = C.attackers(pos, t, 'w').filter((i) => pos.b[i] !== 'K');
    if (a.length < 1 || a.length > 3 || (a.length === 1 && U.chance(0.7))) return null;
    return Q('ask', 'chess.trade', `Có mấy quân trắng đang nhắm vào ${N[pos.b[t]]} đen (ô vàng)?`, { fen: C.fen(pos), hl: [nm(t)], options: ['1', '2', '3'], answer: String(a.length), explain: 'Đó là ' + a.map((i) => `${N[C.typeOf(pos.b[i])]} ${nm(i)}`).join(', ') + '.' });
  }, 2000);
  const askTargets = (t) => tryMake(() => {
    const at = pickSq(inner), pos = boardWith([], U.sample(['n', 'b', 'r', 'p', 'q', 'p'], 4), at);
    if (!pos || pos.b[sq(at)]) return null;
    pos.b[sq(at)] = t.toUpperCase();
    if (!C.sane(pos)) return null;
    const hit = C.attacks(pos, sq(at)).filter((i) => isB(pos.b[i]));
    if (hit.length < 1 || hit.length > 3) return null;
    return Q('ask', 'chess.fork', `${N[t]} trắng đang nhắm vào mấy quân đen?`, { fen: C.fen(pos), hl: [at], options: ['1', '2', '3'], answer: String(hit.length), explain: 'Đó là ' + hit.map((i) => `${N[C.typeOf(pos.b[i])]} ${nm(i)}`).join(', ') + '.' + (hit.length > 1 ? ' Nhắm hai quân một lúc là bắt đôi!' : '') });
  }, 2000);

  // Dựng một đường thẳng: Vua đen (hoặc quân đứng sau) – quân đứng giữa – quân trắng đi xa
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function ray(back, front, white, more = []) { // → { pos, back, front, white } là tên các ô
    const d = U.pick(DIRS), diag = d[0] && d[1], from = pickSq(() => true), g1 = U.rand(1, 3), g2 = U.rand(1, 3);
    const at = (k) => C.at(X(from) + d[0] * k, Y(from) + d[1] * k);
    const a = at(g1), b = at(g1 + g2);
    if (a < 0 || b < 0) return null;
    const w = white || (diag ? U.pick(['B', 'B', 'Q']) : U.pick(['R', 'R', 'Q']));
    if ((w === 'B' && !diag) || (w === 'R' && diag)) return null;
    const pieces = { [from]: back, [nm(a)]: front, [nm(b)]: w }, used = { ...pieces };
    if (front === 'p' && !pawnOk(nm(a))) return null;
    if (!Object.values(pieces).includes('k')) { const k = pickSq((s) => rank(s) >= 7, used); used[k] = 1; pieces[k] = 'k'; }
    const bk = Object.keys(pieces).find((s) => pieces[s] === 'k');
    const wk = pickSq((s) => rank(s) <= 2 && dist(s, bk) > 1, used); if (!wk) return null;
    used[wk] = 1; pieces[wk] = 'K';
    if (!scatter(pieces, used, more)) return null;
    return { pos: posOf(pieces, 'w'), back: from, front: nm(a), white: nm(b) };
  }
  // Quân đen ở ô i có bị ghim vào Vua không
  function pinned(pos, i) {
    if (!isB(pos.b[i]) || pos.b[i] === 'k' || C.kingOf(pos, 'b') < 0 || C.inCheck(pos, 'b')) return false;
    const b = pos.b.slice(); b[i] = null;
    return C.attacked({ ...pos, b }, C.kingOf(pos, 'b'), 'w');
  }
  const pins = (pos) => pos.b.map((p, i) => i).filter((i) => pinned(pos, i));
  const tapPinned = () => tryMake(() => {
    const r = ray('k', U.pick(['n', 'b', 'r', 'q', 'n']), null, U.sample(['n', 'b', 'r', 'p'], 3));
    if (!r || !C.sane(r.pos) || C.inCheck(r.pos, 'w')) return null;
    const p = pins(r.pos);
    if (p.length !== 1) return null;
    return Q('tap', 'chess.pin', 'Quân đen nào đang bị ghim? Chạm vào nó.', { fen: C.fen(r.pos), answer: [nm(p[0])], answerLabel: `${N[C.typeOf(r.pos.b[p[0]])]} đen ở ô ${nm(p[0])}`, explain: 'Nó đứng giữa quân trắng và Vua đen. Nó chạy đi là Vua bị chiếu.' });
  }, 2000);
  const askPinned = () => {
    const want = U.chance(0.6);
    return tryMake(() => {
      const r = ray('k', 'n', null, U.sample(['n', 'b', 'r'], 2));
      if (!r || !C.sane(r.pos) || C.inCheck(r.pos, 'w')) return null;
      const list = r.pos.b.map((p, i) => i).filter((i) => 'nbr'.includes(r.pos.b[i] || '-'));
      const i = want ? sq(r.front) : U.pick(list.filter((j) => !pinned(r.pos, j)).concat(-1));
      if (i < 0 || pinned(r.pos, i) !== want || (C.legal(r.pos, i).length > 0) === want) return null;
      const t = N[C.typeOf(r.pos.b[i])];
      return Q('ask', 'chess.pin', `${t} đen (ô vàng) có được đi không?`, { fen: C.fen(r.pos), hl: [nm(i)], options: ['Được', 'Không được'], answer: want ? 'Không được' : 'Được', explain: want ? `${t} đang bị ghim. Đi là Vua đen bị chiếu nên không được đi.` : `${t} không bị ghim nên đi được.` });
    }, 3000);
  };
  const movePin = () => tryMake(() => {
    const r = ray('k', U.pick(['n', 'b', 'r', 'n']), null, U.sample(['p', 'p', 'n'], 1));
    if (!r) return null;
    const w = r.pos.b[sq(r.white)], at = pickSq((s) => !r.pos.b[sq(s)] && s !== r.white);
    r.pos.b[sq(r.white)] = null; r.pos.b[sq(at)] = w;
    if (!C.sane(r.pos) || C.inCheck(r.pos, 'w') || pins(r.pos).length) return null;
    const all = C.legal(r.pos, sq(at));
    const ok = all.filter((m) => { const n = C.make(r.pos, m); return !m.cap && !C.attacked(n, m.to, 'b') && pins(n).some((i) => n.b[i] !== 'p'); });
    if (!ok.length || ok.length > 3 || all.length < 5 || !sound(r.pos, ok, 150)) return null;
    return Q('move', 'chess.pin', `Đưa ${N[C.typeOf(w)]} tới ghim một quân đen vào Vua đen nhé!`, { fen: C.fen(r.pos), goal: 'list', target: ok.map((m) => C.uci(m)), only: at, answerLabel: `${N[C.typeOf(w)]} tới ô ${names(ok)}`, miss: 'Tìm ô mà quân trắng, quân đen và Vua đen đứng thẳng một hàng!' });
  }, 5000);
  const askPinSkewer = () => tryMake(() => {
    const [back, front, ans] = U.pick([['k', 'n', 'Ghim'], ['k', 'b', 'Ghim'], ['q', 'n', 'Ghim'], ['r', 'k', 'Xiên'], ['b', 'k', 'Xiên'], ['r', 'q', 'Xiên'], ['n', 'q', 'Xiên']]);
    const r = ray(back, front, U.pick(['B', 'R']));
    if (!r) return null;
    const pos = { ...r.pos, turn: 'b' };
    if (!C.sane(pos)) return null;
    return Q('ask', 'chess.skewer', 'Đây là đòn ghim hay đòn xiên?', { fen: C.fen(pos), hl: [r.white, r.front, r.back], options: ['Ghim', 'Xiên'], answer: ans, explain: ans === 'Ghim' ? `Quân quý hơn (${N[back]}) đứng sau: ${N[front]} bị ghim, không dám chạy.` : `Quân quý hơn (${N[front]}) đứng trước: nó phải chạy, để lộ ${N[back]} phía sau.` });
  }, 2000);
  const tapBehind = () => tryMake(() => {
    const t = U.pick(['N', 'N', 'B']);
    const r = ray('k', 'p', null, []);
    if (!r) return null;
    const pos = r.pos; pos.b[sq(r.front)] = t;
    const used = {}; pos.b.forEach((p, i) => { if (p) used[nm(i)] = 1; });
    for (const p of U.sample(['R', 'B', 'N', 'P'], 2)) { const s = pickSq((x) => p !== 'P' || pawnOk(x), used); used[s] = 1; pos.b[sq(s)] = p; }
    if (!C.sane(pos) || C.inCheck(pos, 'b')) return null;
    const b = pos.b.slice(); b[sq(r.front)] = null;
    const a = C.attackers({ ...pos, b }, C.kingOf(pos, 'b'), 'w');
    if (a.length !== 1) return null;
    return Q('tap', 'chess.discover', `Nếu ${N[t.toLowerCase()]} trắng (ô vàng) đi chỗ khác, quân trắng nào sẽ chiếu Vua đen?`, { fen: C.fen(pos), hl: [r.front], answer: [nm(a[0])], answerLabel: `${N[C.typeOf(pos.b[a[0]])]} trắng ở ô ${nm(a[0])}`, explain: 'Nó đang nấp phía sau, đường đi mở ra là chiếu ngay!' });
  }, 3000);
  const tapGuard = () => tryMake(() => {
    const pos = boardWith(U.sample(['R', 'B', 'N', 'Q'], 1), U.sample(['n', 'b', 'r', 'q', 'p', 'n'], 4), U.pick(['d5', 'e5', 'd6', 'e6']));
    if (!pos) return null;
    const t = pos.b.map((p, i) => i).filter((i) => 'nbr'.includes(pos.b[i] || '-') && C.attacked(pos, i, 'w') && C.attackers(pos, i, 'b').length === 1);
    if (t.length !== 1) return null;
    const g = C.attackers(pos, t[0], 'b')[0], a = N[C.typeOf(pos.b[t[0]])];
    return Q('tap', 'chess.remove', `Quân đen nào đang bảo vệ ${a} đen (ô vàng)? Chạm vào nó.`, { fen: C.fen(pos), hl: [nm(t[0])], answer: [nm(g)], answerLabel: `${N[C.typeOf(pos.b[g])]} đen ở ô ${nm(g)}`, explain: `Nếu nó bị ăn hoặc bị đuổi đi thì ${a} không còn ai canh.` });
  }, 3000);

  const FORK = 'Tìm nước bắt đôi: dọa hai quân đen một lúc!', EAT = 'Tìm đòn ăn quân nhé!';
  const fork = (key, o = {}) => () => combo(key, 'chess.fork', o.easy ? `Đi ${o.easy} để bắt đôi: dọa hai quân đen một lúc!` : FORK, { miss: 'Tìm ô mà quân của bé nhắm vào hai quân đen cùng lúc nhé!', only: !!o.easy, ...o });
  const skew = (key, o) => () => combo(key, 'chess.skewer', 'Tìm đòn xiên: đuổi quân quý phía trước, ăn quân phía sau!', { miss: 'Tìm hai quân đen đứng thẳng hàng, rồi đưa quân trắng vào đúng hàng đó!', ...o });
  const disc = (key, o) => () => combo(key, 'chess.discover', 'Tìm đòn tấn công mở: một quân đi, quân phía sau tấn công!', { miss: 'Quân trắng nào đang chắn đường quân trắng phía sau? Cho nó đi tới chỗ thật lợi hại!', ...o });
  const remv = (o) => () => combo('remove', 'chess.remove', 'Ăn quân bảo vệ trước, rồi ăn quân hết người canh!', { miss: 'Quân đen nào đang làm nhiệm vụ canh gác? Ăn nó trước!', ...o });
  const pinWin = (o) => () => combo('pinned', 'chess.pin', 'Một quân đen đang bị ghim. Dùng Tốt đánh nó nhé!', { miss: 'Quân bị ghim không chạy được. Đẩy Tốt lên dọa nó!', ...o });
  const tactic = (key, skill, o) => () => combo(key, skill, EAT, o);

  const W4 = [
    lesson('s1', 'Bài 1', 'Ăn quân có lời', '💰', [() => intro('Trước khi ăn, bé đếm: được mấy điểm, mất mấy điểm?', '4k3/8/4p3/3n4/8/8/8/3RK3', 'd1d5 e6d5', ['Xe ăn Mã: được 3 điểm.', 'Tốt đen ăn lại Xe: mất 5 điểm.', '→ Lỗ 2 điểm, không nên ăn!'], { hl: ['d1', 'd5'] }),
      askTrade, tapHanging, moveTrade, askTrade, askAimers, moveTrade, moveTrade]),
    lesson('s2', 'Bài 2', 'Mã bắt đôi', '🍴', [() => intro('Bắt đôi: một quân dọa hai quân cùng lúc. Bên kia chỉ cứu được một!', 'r3k3/8/8/3N4/8/8/8/4K3', 'd5c7 e8d7 c7a8', ['Mã nhảy tới c7: vừa chiếu Vua, vừa dọa Xe.', 'Vua phải chạy, thế là Mã ăn được Xe!']),
      fork('forkN', { easy: 'Mã', hi: 0.5 }), () => askTargets('n'), fork('forkN', { easy: 'Mã' }), fork('forkN', { lo: 0.4 }), () => askTargets('n'), fork('forkNx', { hi: 0.6 }), fork('forkNx', { lo: 0.3 })]),
    lesson('s3', 'Bài 3', 'Quân nào cũng bắt đôi được', '⚡', [() => intro('Không chỉ Mã: Tốt, Hậu, Xe, Tượng đều bắt đôi được!', '4k3/8/2n1n3/8/3P4/8/8/4K3', 'd4d5 c6b4 d5e6', ['Tốt bé xíu dọa hai Mã một lúc.', 'Hậu nhìn được 8 hướng nên bắt đôi rất giỏi.']),
      fork('forkP', { easy: 'Tốt' }), fork('forkQ', { easy: 'Hậu', hi: 0.6 }), fork('forkL', { hi: 0.7 }), () => askTargets('q'), fork('forkP', { lo: 0.3 }), fork('forkQ', { lo: 0.4 }), fork('rFork', { hi: 0.4 })]),
    lesson('s4', 'Bài 4', 'Ghim quân', '📌', [() => intro('Ghim: Mã đen đứng giữa Tượng trắng và Vua đen. Nó không được chạy!', '4k3/8/2n5/8/B7/8/8/4K3', null, ['Mã chạy đi là Vua đen bị Tượng chiếu.', 'Quân bị ghim đứng yên một chỗ: rủ thêm bạn tới đánh nó!'], { hl: ['a4', 'c6', 'e8'] }),
      tapPinned, askPinned, movePin, tapPinned, movePin, pinWin({ hi: 0.6 }), pinWin({ lo: 0.4 })]),
    lesson('s5', 'Bài 5', 'Xiên quân', '🍢', [() => intro('Xiên: đuổi quân quý đứng trước, rồi ăn quân đứng sau nó.', '3q4/8/8/3k4/8/8/8/R3K3', 'a1d1 d5c6 d1d8', ['Xe chiếu Vua, Vua phải chạy.', 'Hậu đứng sau lộ ra: Xe ăn luôn!']),
      skew('skewer', { hi: 0.4 }), skew('skewer', {}), askPinSkewer, skew('skewer', { lo: 0.4 }), askPinSkewer, skew('rSkewer', { hi: 0.4 }), skew('rSkewer', { lo: 0.3, hi: 0.8 })]),
    lesson('s6', 'Bài 6', 'Tấn công mở', '🚪', [() => intro('Tấn công mở: Mã đi ra, mở đường cho Xe phía sau chiếu Vua!', '4k3/7q/8/8/4N3/8/8/K3R3', 'e4f6 e8d8 f6h7', ['Xe chiếu Vua, còn Mã dọa Hậu: hai việc trong một nước!', 'Vua chạy thì Mã ăn Hậu.']),
      tapBehind, disc('discover', { hi: 0.5 }), disc('discover', { lo: 0.2 }), tapBehind, disc('discover', { lo: 0.4 }), disc('rDisc', { hi: 0.4 }), disc('rDisc', { lo: 0.3, hi: 0.8 })]),
    lesson('s7', 'Bài 7', 'Đánh mất quân bảo vệ', '🧹', [() => intro('Tượng đen có Mã canh nên chưa ăn được. Ăn Mã trước đã!', '4k3/6p1/5n2/3b2B1/8/8/8/3RK3', 'g5f6 g7f6 d1d5', ['Tượng ăn Mã: mất người canh.', 'Tượng đen hết ai bảo vệ, Xe trắng ăn luôn!']),
      tapGuard, remv({ hi: 0.4 }), remv({}), tapGuard, remv({ lo: 0.3 }), remv({ lo: 0.3 }), tactic('hang', 'chess.best', { hi: 0.4 })]),
    lesson('s8', 'Ôn tập', 'Ôn tập: tìm đòn', '🏆', [moveTrade, tactic('forkN', 'chess.fork'), tactic('skewer', 'chess.skewer'), tactic('discover', 'chess.discover'), tactic('remove', 'chess.remove'), tactic('pinned', 'chess.pin'), tactic('rFork', 'chess.fork', { hi: 0.6 }), tactic('rSkewer', 'chess.skewer', { hi: 0.6 })], { review: true }),
  ];

  // ==================== THẾ GIỚI 5: CHIẾU HẾT THẬT HAY ====================
  // Thú cưng dọa chiếu hết ngay nước sau: chặn lại
  function stopQ(key, prompt, o = {}) {
    const t = take(key, o.lo, o.hi), ok = t.rest[0].split('/').map(t.mv), pos = C.parse(t.fen);
    return Q('move', 'chess.stop', prompt || 'Thú cưng sắp chiếu hết! Tìm cách chặn nhé.', { fen: t.fen, goal: 'list', target: ok, threat: true, tip: o.tip, answerLabel: `ví dụ ${say(pos, ok[0])}`, miss: 'Chặn được chiếu hết rồi, nhưng mất quân quý. Tìm cách khác nhé!' });
  }
  const luft = (o) => () => stopQ('luft', 'Thú cưng sắp chiếu hết ở hàng cuối! Cứu Vua nhé.', o);
  const tapMater = () => {
    const t = take('stop'), th = t.mv(t.rest[1]), pos = C.parse(t.fen);
    return Q('tap', 'chess.stop', 'Quân đen nào sắp chiếu hết Vua trắng? Chạm vào nó.', { fen: t.fen, answer: [th.slice(0, 2)], answerLabel: `${nameAt(pos, th.slice(0, 2))} đen ở ô ${th.slice(0, 2)}`, explain: `Nó đi tới ô ${th.slice(2)} là chiếu hết.` });
  };
  const HELP = ['helpN', 'helpB', 'helpP', 'helpR'];
  const helped = (key, o = {}) => () => mateQ(key || U.pick(HELP), 'chess.mate1', o);
  const tapHelper = () => tryMake(() => {
    const t = take(U.pick(HELP)), u = t.mv(t.rest[0]), pos = C.parse(t.fen), next = go(pos, u);
    const a = C.attackers(next, sq(u.slice(2, 4)), 'w');
    if (a.length !== 1) return null;
    return Q('tap', 'chess.mate1', 'Hậu trắng chiếu hết. Quân trắng nào đang bảo vệ Hậu?', { fen: C.fen(next), hl: [u.slice(2, 4)], answer: [nm(a[0])], answerLabel: `${N[C.typeOf(next.b[a[0]])]} trắng ở ô ${nm(a[0])}`, explain: 'Có bạn bảo vệ nên Vua đen không ăn được Hậu.' });
  });
  const mate1 = (key, o) => () => mateQ(key, 'chess.mate1', o);
  const mate2 = (key, o) => () => mateQ(key, 'chess.mate2', o);

  // Đi theo một chuỗi nước có sẵn (khai cuộc, ván nổi tiếng). from: bỏ qua mấy nước đầu · n: số nước của bé · guide: có lời chỉ từng nước
  function follow(ucis, skill, prompt, o = {}) {
    const all = ucis.split(' ');
    let pos = C.parse(o.fen || START_KQ);
    for (const u of all.slice(0, o.from || 0)) pos = go(pos, u);
    const fen = C.fen(pos), rest = all.slice(o.from || 0, o.n ? (o.from || 0) + o.n * 2 : undefined);
    if (rest.length % 2 === 0) rest.pop();
    const steps = [], tell = [];
    rest.forEach((u, i) => {
      if (i % 2) { steps[steps.length - 1].re = u; } else {
        const m = find(pos, u);
        steps.push({ ok: [u], re: null });
        tell.push(m.castle ? 'Nhập thành: Vua đi 2 ô về phía Xe!' : `Đi ${N[C.typeOf(m.piece)]} ${u.slice(0, 2)} ${m.cap ? `ăn ${N[C.typeOf(m.cap)]} ở` : 'tới'} ${u.slice(2, 4)}.`);
      }
      pos = go(pos, u);
    });
    const idea = o.ideas || {};
    return Q('combo', skill, prompt, { fen, steps, book: true, texts: o.guide ? tell.map((t, i) => t + (idea[i] ? ' ' + idea[i] : '')) : undefined, hints: tell, done: o.done, explain: o.explain, answerLabel: tell[0].replace(/^Đi |\.$/g, ''), hold: o.hold });
  }
  const L = D.lines, SP = D.spot;
  const spotQ = (key, skill, prompt, o = {}) => { // thế riêng trong D.spot
    const [fen, l] = SP[key].split('|');
    return follow(l, skill, prompt, { fen, ...o });
  };
  const W5 = [
    lesson('s1', 'Bài 1', 'Chiếu hết hàng cuối', '🧱', [() => intro('Ba Tốt đen chắn hết đường chạy của chính Vua mình!', '6k1/5ppp/8/8/8/8/8/R5K1', 'a1a8', ['Hàng cuối không có ai canh.', 'Xe tới hàng 8 là chiếu hết!']),
      () => genMate('back'), () => intro('Vua của bé cũng có thể bị như vậy. Mở cho Vua một cửa sổ!', '3r2k1/5ppp/8/8/8/8/R4PPP/6K1', 'h2h3 d8d1 g1h2', ['Xe đen định tới d1 chiếu hết.', 'Đẩy một Tốt trước mặt Vua lên 1 ô là Vua có đường chạy.']),
      luft({ hi: 0.6, tip: 'Mở cửa sổ cho Vua, hoặc canh hàng cuối!' }), () => genMate('back'), luft({ lo: 0.3 }), mate2('back2', { hi: 0.6 }), mate2('back2', { lo: 0.3 })]),
    lesson('s2', 'Bài 2', 'Hậu có bạn giúp', '👯', [() => intro('Hậu tới sát Vua đen, có Mã đứng sau bảo vệ: chiếu hết!', '5rk1/5ppp/8/6N1/7Q/8/8/6K1', 'h4h7', ['Vua đen không ăn được Hậu, vì có Mã canh.', 'Hậu một mình thì chưa đủ, phải có bạn!']),
      helped('helpN', { hi: 0.6 }), helped('helpB', { hi: 0.6 }), tapHelper, helped('helpP'), helped('helpR'), tapHelper, helped(null, { lo: 0.4 })]),
    lesson('s3', 'Bài 3', 'Chiếu hết 4 nước', '🎣', [() => intro('Hậu và Tượng cùng nhắm ô f7, ô yếu nhất của bên đen lúc đầu ván.', START_KQ, L.hoc1, ['Ô f7 chỉ có mỗi Vua đen canh.', 'Thú cưng quên chặn là thua ngay!']),
      () => follow(L.hoc1, 'chess.mate1', 'Chiếu hết trong 4 nước! Đi theo lời thú cưng nhé.', { guide: true }),
      () => Q('tap', 'chess.stop', 'Hậu và Tượng đen đang cùng nhắm vào ô nào cạnh Vua trắng? Chạm vào ô đó.', { fen: D.stop4[0].split('|')[0], squares: true, answer: ['f2'], answerLabel: 'ô f2 (ô tô xanh)', miss: 'Nhìn theo đường đi của Hậu và Tượng đen nhé!', explain: 'Ô f2 chỉ có Vua trắng canh. Bên đen f7, bên trắng f2: hai ô yếu nhất đầu ván.' }),
      () => stopQ('stop4', 'Thú cưng định chiếu hết ở ô f2! Chặn lại nhé.'), () => follow(U.pick([L.hoc2, L.hoc3]), 'chess.mate1', 'Hậu và Tượng cùng đánh ô f7, bé tự đi nhé!', { from: 2 }),
      () => stopQ('stop4', 'Thú cưng định chiếu hết ở ô f2! Chặn lại nhé.'),
      () => Q('ask', 'chess.stop', 'Gặp bạn chơi giỏi, đòn chiếu hết 4 nước có chắc thắng không?', { fen: C.fen(playLine('e2e4 e7e5 f1c4 b8c6 d1h5 g7g6')), hl: ['g6', 'h5'], options: ['Chắc thắng', 'Không, bạn ấy chặn được'], answer: 'Không, bạn ấy chặn được', explain: 'Tốt g6 vừa chặn vừa đuổi Hậu. Hậu ra sớm mà không thắng thì mất lượt.' }),
      mate1('rM1', { hi: 0.4 })]),
    lesson('s4', 'Bài 4', 'Mã, Tượng, Xe, Tốt chiếu hết', '🐴', [() => intro('Vua đen bị chính quân mình bịt kín. Mã nhảy vào là chiếu hết!', '6rk/6pp/8/6N1/8/8/8/6K1', 'g5f7', ['Mã nhảy qua đầu quân khác nên không ai chặn được.', 'Quân nào cũng chiếu hết được nếu Vua hết đường chạy!']),
      mate1('mateN', { hi: 0.6 }), mate1('mateRN', { hi: 0.6 }), mate1('mateB'), mate1('mateP'), mate1('mateN', { lo: 0.4 }), mate1('mateRN', { lo: 0.4 }), mate1('rM1', { hi: 0.6 })]),
    lesson('s5', 'Bài 5', 'Chặn chiếu hết', '🧯', [() => intro('Trước mỗi nước, bé hỏi: "Thú cưng có chiếu hết mình được không?"', '6k1/1R3ppp/8/8/8/3b4/4qPPP/6K1', null, ['Hậu đen định xuống hàng cuối: chiếu hết!', 'Có 4 cách chặn: ăn quân dọa, canh ô đó, chắn đường, mở cửa sổ cho Vua.'], { hl: ['e2', 'e1', 'f1'] }),
      tapMater, () => stopQ('stop', null, { hi: 0.4 }), () => stopQ('stop', null, { hi: 0.7 }), tapMater, () => stopQ('stop', null, { lo: 0.3 }), () => stopQ('stop4'), () => stopQ('stop', null, { lo: 0.5 })]),
    lesson('s6', 'Bài 6', 'Chiếu hết trong 2 nước', '🧠', [() => intro('Tính trước: mình đi, bạn đáp, mình chiếu hết!', 'r5k1/5ppp/8/8/8/8/3R2PP/3R2K1', 'd2d8 a8d8 d1d8', ['Tìm nước chiếu trước: Vua đen có ít cách đáp.', 'Rồi nghĩ xem nước sau chiếu hết bằng quân nào.']),
      mate2('back2', { hi: 0.4 }), mate2('m2a', { hi: 0.3 }), mate2('m2a', { hi: 0.5 }), mate2('back2', { lo: 0.4 }), mate2('m2a', { lo: 0.3, hi: 0.8 }), mate2('m2a', { lo: 0.5 }), mate2('rM2', { hi: 0.4 })]),
    lesson('s7', 'Ôn tập', 'Ôn tập: chiếu hết', '🏆', [mate1('rM1', { hi: 0.6 }), helped(), () => stopQ('stop'), mate1('mateN'), mate2('back2'), luft(), mate2('m2a'), mate2('rM2', { hi: 0.6 })], { review: true }),
  ];

  // ==================== THẾ GIỚI 6: TÀN CUỘC ====================
  const askEnd = () => {
    const want = U.pick(['Chiếu hết', 'Hòa', 'Đi tiếp']);
    let fen;
    if (want === 'Hòa') { const t = take('dead'); fen = t.fen.replace(' w ', ' b '); } else {
      const t = take(U.pick(['kq2', 'kr2'])), l = line(t, t.rest[0]).map((x) => x[0]);
      let p = go(C.parse(t.fen), l[0]);
      if (want === 'Chiếu hết') p = go(go(p, l[1]), l[2]);
      fen = C.fen(p);
    }
    const chk = C.inCheck(C.parse(fen), 'b');
    return Q('ask', 'chess.draw', 'Tới lượt đen đi. Ván cờ thế nào rồi?', { fen, noCheckMark: true, options: ['Chiếu hết', 'Hòa', 'Đi tiếp'], answer: want,
      explain: want === 'Hòa' ? 'Vua đen không bị chiếu nhưng hết nước đi: hòa!' : want === 'Chiếu hết' ? 'Vua đen bị chiếu và hết đường chạy: chiếu hết!' : `Vua đen ${chk ? 'bị chiếu nhưng ' : ''}vẫn còn ô để đi.` });
  };
  const notStale = (o = {}) => {
    const t = take('stale', o.lo, o.hi), ok = t.rest[0].split('/').map(t.mv);
    return Q('move', 'chess.draw', 'Chiếu hết ngay! Cẩn thận, đi nhầm là hòa đấy.', { fen: t.fen, goal: 'mate', hold: 3000, answerLabel: say(C.parse(t.fen), ok[0]) });
  };
  const askFew = () => {
    const [p, ans, why] = U.pick([['', 'Hòa', 'Chỉ còn hai Vua thì không ai chiếu hết được ai.'], ['N', 'Hòa', 'Một Mã và Vua không đủ sức chiếu hết.'], ['B', 'Hòa', 'Một Tượng và Vua không đủ sức chiếu hết.'], ['R', 'Trắng thắng được', 'Vua và Xe chiếu hết được, bài sau bé sẽ học!'], ['Q', 'Trắng thắng được', 'Vua và Hậu chiếu hết được, bài sau bé sẽ học!']]);
    return tryMake(() => {
      const used = {}, pieces = {}, bk = pickSq(inner); used[bk] = 1; pieces[bk] = 'k';
      const wk = pickSq((s) => dist(s, bk) > 2, used); used[wk] = 1; pieces[wk] = 'K';
      if (p) { const s = pickSq((x) => dist(x, bk) > 1, used); pieces[s] = p; }
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos)) return null;
      return Q('ask', 'chess.draw', p ? `Bé chỉ còn Vua và ${N[p.toLowerCase()]}, thú cưng chỉ còn Vua. Kết quả sẽ là gì?` : 'Hai bên chỉ còn Vua. Kết quả là gì?', { fen: C.fen(pos), options: ['Hòa', 'Trắng thắng được'], answer: ans, explain: why });
    });
  };
  // Hậu nhốt Vua: đứng cách Vua đen đúng một bước nhảy của Mã
  const boxQueen = () => tryMake(() => {
    const bk = pickSq((s) => X(s) > 1 && X(s) < 6 && Y(s) > 1 && Y(s) < 6), wk = pickSq((s) => dist(s, bk) > 2), wq = pickSq((s) => s !== wk && dist(s, bk) > 1);
    const pos = posOf({ [bk]: 'k', [wk]: 'K', [wq]: 'Q' }, 'w');
    if (!C.sane(pos) || C.inCheck(pos, 'b')) return null;
    const L1 = (s) => { const a = Math.abs(X(s) - X(bk)), b = Math.abs(Y(s) - Y(bk)); return a + b === 3 && a && b; };
    if (L1(wq)) return null;
    const ok = C.legal(pos, sq(wq)).filter((m) => L1(nm(m.to)));
    if (!ok.length) return null;
    return Q('move', 'chess.kq', 'Nhốt Vua đen: đưa Hậu tới ô cách Vua đen đúng một bước nhảy của Mã!', { fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), only: wq, answerLabel: `Hậu tới ô ${names(ok.slice(0, 3))}`, miss: 'Từ Vua đen, đi 2 ô thẳng rồi rẽ 1 ô, như Mã nhảy. Hậu đứng ở đó nhé!' });
  });
  const kq = (k, o) => () => mateQ(k, 'chess.kq', { miss: 'Đưa Vua lại gần giúp Hậu, và nhớ chừa cho Vua đen một ô để khỏi hòa!', ...o });
  const kr = (k, o) => () => mateQ(k, 'chess.kr', { miss: 'Hai Vua đứng đối mặt thì Xe mới chiếu hết được!', ...o });
  const free = (pos, i) => { // Tốt trắng ở ô i có phải Tốt thông không
    const x = i & 7, y = i >> 3;
    for (let r = y - 1; r >= 0; r--) for (let c = x - 1; c <= x + 1; c++) { const j = C.at(c, r); if (j >= 0 && pos.b[j] === 'p') return false; }
    return true;
  };
  const tapPassed = () => tryMake(() => {
    const pieces = {}, used = {};
    if (!scatter(pieces, used, ['P', 'P', 'P', 'P'], (s) => rank(s) >= 2 && rank(s) <= 6) || !scatter(pieces, used, ['p', 'p', 'p', 'p'], (s) => rank(s) >= 3 && rank(s) <= 7)) return null;
    const bk = pickSq((s) => rank(s) === 8, used); pieces[bk] = 'k'; pieces[pickSq((s) => rank(s) === 1, used)] = 'K';
    const pos = posOf(pieces, 'w');
    const p = pos.b.map((_, i) => i).filter((i) => pos.b[i] === 'P'), ok = p.filter((i) => free(pos, i));
    if (new Set(p.map((i) => i & 7)).size < 4 || ok.length !== 1 || !C.sane(pos)) return null;
    return Q('tap', 'chess.passed', 'Tốt trắng nào là Tốt thông? Chạm vào nó.', { fen: C.fen(pos), answer: ok.map(nm), answerLabel: `Tốt ${nm(ok[0])} (ô tô xanh)`, explain: 'Phía trước nó, và hai cột bên cạnh, không còn Tốt đen nào chặn.' });
  }, 3000);
  // Vua đen có đuổi kịp Tốt không (Vua trắng đứng xa): đếm số nước tới ô phong cấp
  const catches = (p, bk, turn) => { const n = Math.min(5, 8 - rank(p)); return dist(bk, p[0] + 8) <= n + (turn === 'b' ? 1 : 0); };
  const askCatch = () => {
    const want = U.chance(0.5);
    return tryMake(() => {
      const p = pickSq((s) => rank(s) >= 3 && rank(s) <= 5), bk = pickSq((s) => dist(s, p) > 1 && X(s) !== X(p) && rank(s) >= 2), turn = U.pick(['w', 'b']);
      const wk = pickSq((s) => rank(s) === 1 && dist(s, p) > 2 && dist(s, bk) > 2 && Math.abs(X(s) - X(p)) > 2);
      if (!wk || catches(p, bk, turn) !== want) return null;
      const n = Math.min(5, 8 - rank(p)), d = dist(bk, p[0] + 8);
      if (Math.abs(d - n) > 2) return null;
      const pos = posOf({ [p]: 'P', [bk]: 'k', [wk]: 'K' }, turn);
      if (!C.sane(pos) || C.inCheck(pos, turn)) return null;
      return Q('ask', 'chess.passed', `Tới lượt ${turn === 'w' ? 'trắng' : 'đen'} đi. Tốt cứ chạy thẳng, Vua đen có đuổi kịp không?`, { fen: C.fen(pos), hl: [p, p[0] + 8], options: ['Đuổi kịp', 'Không kịp'], answer: want ? 'Đuổi kịp' : 'Không kịp', explain: `Tốt cần ${n} nước để thành Hậu, Vua đen cần ${d} nước để tới ô ${p[0]}8${turn === 'b' ? ', và đen được đi trước' : ''}.` });
    }, 2000);
  };
  const tapRunner = () => tryMake(() => {
    const a = pickSq((s) => rank(s) >= 3 && rank(s) <= 6), b = pickSq((s) => rank(s) >= 3 && rank(s) <= 6 && Math.abs(X(s) - X(a)) > 2), bk = pickSq((s) => rank(s) >= 4 && dist(s, a) > 1 && dist(s, b) > 1);
    if (!b || !bk || catches(a, bk, 'w') || !catches(b, bk, 'w')) return null;
    const wk = pickSq((s) => rank(s) === 1 && dist(s, bk) > 2);
    const pos = posOf({ [a]: 'P', [b]: 'P', [bk]: 'k', [wk]: 'K' }, 'w');
    if (!C.sane(pos)) return null;
    return Q('tap', 'chess.passed', 'Bé đi trước. Tốt nào chạy thẳng tới đích mà Vua đen không đuổi kịp?', { fen: C.fen(pos), answer: [a], answerLabel: `Tốt ${a} (ô tô xanh)`, explain: `Tốt ${b} ở gần Vua đen quá, bị đuổi kịp.` });
  }, 2000);
  const run = (o = {}) => () => {
    const t = take('kpkRun', o.lo, o.hi), l = t.rest[0].split(' ').map(t.mv), n = Number(t.rest[1]) + 2;
    return Q('mateIn', 'chess.kpk', 'Đưa Tốt về đích để thành Hậu nhé!', { fen: t.fen, n, line: l, theme: 'promote', answerLabel: `nước đầu: ${say(C.parse(t.fen), l[0])}`, explain: 'Vua đi trước dọn đường, Tốt theo sau.' });
  };
  const kingOnly = (key, skill, prompt, miss) => (o = {}) => () => {
    const t = take(key, o.lo, o.hi), u = t.mv(t.rest[0]);
    return Q('move', skill, prompt, { fen: t.fen, goal: 'list', target: [u], answerLabel: say(C.parse(t.fen), u), miss });
  };
  const keepWin = kingOnly('kpkOnly', 'chess.opp', 'Chỉ có một nước Vua giữ được thế thắng. Tìm nước đó!', 'Đi vậy thì chỉ hòa thôi. Vua trắng phải giành chỗ đứng trước mặt Tốt!');
  const holdDraw = kingOnly('kpkHold', 'chess.hold', 'Bé ít quân hơn. Tìm nước duy nhất giữ được hòa!', 'Đi vậy thì Tốt đen sẽ thành Hậu. Đứng chặn trước mặt Tốt, hoặc đối mặt với Vua đen!');
  const askKpk = () => {
    const want = U.chance(0.5), t = take(want ? 'kpkWin' : 'kpkDraw');
    return Q('ask', 'chess.kpk', 'Trắng đi trước, hai bên đều đi giỏi. Kết quả là gì?', { fen: t.fen, options: ['Trắng thắng', 'Hòa'], answer: want ? 'Trắng thắng' : 'Hòa', explain: want ? 'Vua trắng dẫn được Tốt tới đích, hoặc Vua đen ở quá xa.' : 'Vua đen chặn kịp trước mặt Tốt nên hòa.' });
  };
  const W6 = [
    lesson('s1', 'Bài 1', 'Khi nào ván cờ hòa?', '🤝', [() => intro('Vua đen không bị chiếu, nhưng hết nước đi: ván cờ hòa!', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', null, ['Đang thắng mà để hòa thì tiếc lắm!', 'Chỉ còn hai Vua cũng hòa.', 'Một thế cờ lặp lại 3 lần cũng hòa.'], { hl: ['h8'] }),
      askEnd, askEnd, () => notStale({ hi: 0.5 }), askFew, askEnd, notStale, () => notStale({ lo: 0.4 })]),
    lesson('s2', 'Bài 2', 'Hậu và Vua chiếu hết', '👸', [() => intro('Hậu nhốt Vua đen, Vua trắng tới giúp, rồi chiếu hết!', '4k3/8/8/4K3/8/8/8/1Q6', 'e5e6 e8d8 b1b8', ['Hậu đứng cách Vua đen một bước nhảy của Mã: Vua đen bị nhốt dần ra mép.', 'Vua trắng lại gần rồi mới chiếu hết được.']),
      boxQueen, () => genMate('queen'), boxQueen, kq('kq2', { hi: 0.6 }), kq('kq2'), notStale, kq('kq3')]),
    lesson('s3', 'Bài 3', 'Xe và Vua chiếu hết', '🏰', [() => intro('Hai Vua đứng đối mặt, Xe chiếu ngang: hết đường chạy!', '4k3/8/4K3/8/8/8/8/R7', 'a1a8', ['Vua trắng canh 3 ô trước mặt Vua đen.', 'Xe canh cả hàng cuối.']),
      () => mateTail('kr2', 'chess.kr'), () => mateTail('kr3', 'chess.kr', { tip: 'Hai Vua đối mặt rồi đó!' }) && mateTail('kr2', 'chess.kr'), kr('kr2', { hi: 0.6 }), askRookFar, kr('kr2'), kr('kr2'), kr('kr3')]),
    lesson('s4', 'Bài 4', 'Tốt thông chạy đua', '🏃', [() => intro('Tốt thông: không còn Tốt đen nào chặn phía trước hay hai cột bên cạnh.', '4k3/p5p1/8/3P4/8/6P1/P7/4K3', null, ['Tốt d5 là Tốt thông: cứ thế chạy tới đích!', 'Tốt thông rất quý, hãy giữ gìn nó.'], { hl: ['d5'], dots: ['d6', 'd7', 'd8'] }),
      tapPassed, tapPassed, () => intro('Vẽ hình vuông từ Tốt tới hàng cuối. Vua đen ở trong thì đuổi kịp, ở ngoài thì không!', '8/8/7k/8/2P5/8/8/K7', 'c4c5 h6g6 c5c6 g6f6 c6c7 f6e7 c7c8', ['Hình vuông của Tốt c4 có góc ở c8, g8, g4.', 'Vua đen ở h6: ngoài hình vuông, không kịp!'], { dots: ['c5', 'c6', 'c7', 'c8', 'd8', 'e8', 'f8', 'g8', 'g7', 'g6', 'g5', 'g4', 'f4', 'e4', 'd4'] }),
      askCatch, askCatch, tapRunner, tapRunner]),
    lesson('s5', 'Bài 5', 'Vua dẫn Tốt về đích', '👑', [() => intro('Vua đi trước mở đường, Tốt theo sau. Đừng để Tốt chạy một mình!', '4k3/8/4K3/4P3/8/8/8/8', 'e6d6 e8d8 e5e6 d8e8 e6e7 e8f7 d6d7 f7f6 e7e8', ['Vua trắng đứng trước Tốt, đẩy Vua đen sang một bên.', 'Đường trống rồi Tốt mới tiến.']),
      run({ hi: 0.4 }), run({ hi: 0.6 }), askKpk, keepWin({ hi: 0.5 }), run({ lo: 0.2 }), askKpk, run({ lo: 0.4 })]),
    lesson('s6', 'Ôn tập', 'Ôn tập: tàn cuộc', '🏆', [askEnd, notStale, kq('kq2'), tapPassed, kr('kr2'), askCatch, run(), kq('kq3')], { review: true }),
  ];

  // ==================== THẾ GIỚI 7: KÌ THỦ NHÍ ====================
  const LET = { k: 'V', q: 'H', r: 'X', b: 'T', n: 'M', p: '' };
  const note = (pos, m) => { const n = C.make(pos, m); return m.castle ? (m.to > m.from ? 'O-O' : 'O-O-O') : `${LET[C.typeOf(m.piece)]}${m.cap ? '×' : ''}${nm(m.to)}${C.isMate(n) ? '#' : C.inCheck(n, 'b') ? '+' : ''}`; };
  const realBoard = () => C.parse(`${U.pick(D.boards)} w - - 0 1`);
  const noted = () => { const pos = realBoard(), all = C.allLegal(pos).filter((m) => C.typeOf(m.piece) !== 'p'), seen = {}; all.forEach((m) => { const s = note(pos, m); (seen[s] = seen[s] || []).push(m); }); const ok = Object.keys(seen).filter((s) => seen[s].length === 1); return { pos, ok, seen }; };
  const moveNote = () => {
    const { pos, ok, seen } = noted(), s = U.pick(U.chance(0.4) && ok.some((x) => x.includes('×')) ? ok.filter((x) => x.includes('×')) : ok), m = seen[s][0], t = N[C.typeOf(m.piece)];
    return Q('move', 'chess.note', `Đi nước này: ${s}`, { fen: C.fen(pos), speakText: `Đi nước ${t} ${m.cap ? 'ăn' : ''} ${nm(m.to)}`, goal: 'list', target: [C.uci(m).slice(0, 4)], answerLabel: `${t} ${nm(m.from)} ${m.cap ? 'ăn quân ở' : 'tới'} ${nm(m.to)}`, miss: `${s[0]} là ${t}, đi tới ô ${nm(m.to)}.` });
  };
  const askNote = () => tryMake(() => {
    const { pos, ok, seen } = noted(), s = U.pick(ok), m = seen[s][0], t = C.typeOf(m.piece);
    const l2 = U.pick(['V', 'H', 'X', 'T', 'M'].filter((x) => x !== LET[t]));
    const opts = [s, l2 + s.slice(1), LET[t] + (m.cap ? '×' : '') + nm(m.from), m.cap ? s.replace('×', '') : s[0] + '×' + s.slice(1)];
    if (new Set(opts).size < 4) return null;
    return Q('ask', 'chess.note', `${N[t]} trắng ở ${nm(m.from)} ${m.cap ? 'ăn quân ở' : 'đi tới'} ${nm(m.to)}. Ghi thế nào?`, { fen: C.fen(pos), hl: [nm(m.from), nm(m.to)], options: U.shuffle(opts), answer: s, explain: 'Ghi chữ của quân, rồi tên ô tới. Có ăn quân thì thêm dấu ×, chiếu thì thêm dấu +.' });
  });
  const BOOK = D.book;
  const bookLine = (key, i, name, o = {}) => () => follow(BOOK[key][i], 'chess.book', o.guide === false ? `${name}: bé tự đi nhé!` : `${name}: đi theo lời thú cưng nhé!`, { guide: true, done: '🎉 Vào khai cuộc đẹp lắm!', ...o });
  // Một thế trong khai cuộc: nước tiếp theo là gì (mọi nước có trong sách đều tính đúng)
  const bookMove = (key, name, o = {}) => () => {
    const old = recent['book' + key] || (recent['book' + key] = []);
    let l, at, pre;
    for (let k = 0; k < 12; k++) {
      l = U.pick(BOOK[key]).split(' ');
      at = U.pick(l.map((_, i) => i).filter((i) => i % 2 === 0 && i >= (o.min || 2)));
      pre = l.slice(0, at).join(' ');
      if (!old.includes(pre)) break;
    }
    old.push(pre);
    if (old.length > 4) old.shift();
    let pos = C.parse(START_KQ);
    for (const u of l.slice(0, at)) pos = go(pos, u);
    const ok = [...new Set(BOOK[key].map((x) => x.split(' ')).filter((x) => x.slice(0, at).join(' ') === pre && x[at]).map((x) => x[at]))];
    const m = find(pos, ok[0]);
    return Q('move', 'chess.book', `${name}: nước tiếp theo của trắng là gì?`, { fen: C.fen(pos), goal: 'list', target: ok, answerLabel: m.castle ? 'nhập thành' : say(pos, ok[0]), miss: m.castle ? 'Tới lúc giấu Vua vào góc rồi!' : `Nhìn ${N[C.typeOf(m.piece)]} xem, nó đi đâu thì đẹp?` });
  };
  const tapThreatR = (o = {}) => () => {
    const t = take('threat', o.lo, o.hi), at = t.rest[0], last = t.rest[2], pos = C.parse(t.fen);
    return Q('tap', 'chess.threat', 'Thú cưng vừa đi (ô vàng). Nó định ăn quân nào của bé?', { fen: t.fen, hl: [last], answer: [at], answerLabel: `${nameAt(pos, at)} trắng ở ô ${at}`, explain: 'Quân đó đang bị nhắm mà chưa được bảo vệ đủ.' });
  };
  const saveR = (o = {}) => () => {
    const t = take('threat', o.lo, o.hi), at = t.rest[0], ok = t.rest[1].split('/'), pos = C.parse(t.fen);
    return Q('move', 'chess.threat', o.plain ? BEST : `Thú cưng định ăn ${nameAt(pos, at)} trắng (ô vàng). Tìm nước đi hay để cứu!`, { fen: t.fen, goal: 'list', target: ok, hl: o.plain ? undefined : [at], answerLabel: `ví dụ ${say(pos, ok[0])}`, miss: 'Nước này vẫn để mất quân. Chạy đi, nhờ bạn bảo vệ, hoặc ăn quân đang dọa!' });
  };
  const BEST = 'Tìm nước hay nhất! Chiếu? Ăn? Dọa?';
  const sum = (pos, c) => pos.b.reduce((s, p) => s + (p && C.colorOf(p) === c && C.typeOf(p) !== 'k' ? V(p) : 0), 0);
  const askAhead = () => { const want = U.pick(['Trắng', 'Đen', 'Bằng nhau']); return tryMake(() => {
    const pos = camp(U.sample(['Q', 'R', 'R', 'B', 'N'], U.rand(1, 3)), U.sample(['q', 'r', 'r', 'b', 'n'], U.rand(1, 3)), { pawns: 0.4 });
    if (!pos) return null;
    const w = sum(pos, 'w'), b = sum(pos, 'b'), ans = w > b ? 'Trắng' : w < b ? 'Đen' : 'Bằng nhau';
    if (ans !== want || Math.abs(w - b) === 1) return null;
    return Q('ask', 'chess.ahead', 'Đếm điểm các quân: bên nào đang hơn?', { fen: C.fen(pos), options: ['Trắng', 'Đen', 'Bằng nhau'], answer: ans, explain: `Trắng ${w} điểm, đen ${b} điểm. (Tốt 1, Mã 3, Tượng 3, Xe 5, Hậu 9)` });
  }, 400); };
  const tradeDown = () => tryMake(() => {
    const t = U.pick(['r', 'q', 'r', 'b', 'n']);
    const pos = boardWith([t.toUpperCase(), U.pick(['R', 'B', 'N', 'R']), 'P', 'P'], [t, 'p', 'p'], U.pick(['d5', 'e5', 'd4', 'e4']));
    if (!pos || sum(pos, 'w') - sum(pos, 'b') < 3) return null;
    const ok = C.allLegal(pos).filter((m) => m.cap === t && C.typeOf(m.piece) === t);
    if (ok.length !== 1 || C.allLegal(pos).some((m) => m.cap && profit(pos, m) > 0) || profit(pos, ok[0]) !== 0 || !sound(pos, ok)) return null;
    return Q('move', 'chess.ahead', `Bé đang hơn quân. Đổi ${N[t]} để ván cờ dễ thắng hơn nhé!`, { fen: C.fen(pos), goal: 'list', target: [C.uci(ok[0])], answerLabel: `${N[t]} trắng ăn ${N[t]} đen`, miss: `Lần này mình đổi ${N[t]} lấy ${N[t]} nhé!`, explain: 'Hơn quân thì đổi bớt quân: thú cưng càng ít quân, bé càng dễ thắng.' });
  }, 6000);
  const best = (key, skill, o) => () => (D[key][0].split('|')[1].split(' ').length === 1 && key === 'rM1' ? mateQ(key, 'chess.best', { prompt: BEST, ...o }) : combo(key, skill || 'chess.best', BEST, o));

  const W7 = [
    lesson('s1', 'Bài 1', 'Đọc và ghi nước đi', '📝', [() => intro('Kì thủ ghi lại ván cờ bằng chữ. Mf3 nghĩa là Mã đi tới ô f3.', START_KQ, 'g1f3', ['V là Vua, H là Hậu, X là Xe, T là Tượng, M là Mã. Tốt thì chỉ ghi tên ô.', 'Dấu × là ăn quân, + là chiếu, # là chiếu hết.', 'O-O là nhập thành.']),
      moveNote, askNote, moveNote, askNote, moveNote, askNote, moveNote]),
    lesson('s2', 'Bài 2', 'Hai cách mở đầu ván', '🚀', [() => intro('Khai cuộc Ý: Tốt chiếm giữa, Mã và Tượng ra nhanh, rồi nhập thành.', START_KQ, BOOK.y[1].split(' ').slice(0, 7).join(' '), ['Tượng nhìn vào ô f7, ô yếu của bên đen.', 'Nhanh, gọn, an toàn!']),
      bookLine('y', 1, 'Khai cuộc Ý', { ideas: { 0: 'Chiếm giữa!', 1: 'Dọa Tốt e5.', 2: 'Nhắm ô f7.', 5: 'Vua an toàn!' } }), bookMove('y', 'Khai cuộc Ý'), () => intro('Khai cuộc London: Tốt d4, Tượng ra f4, rồi xây thành trì Tốt e3.', START_KQ, BOOK.ldn[0].split(' ').slice(0, 7).join(' '), ['Lần nào cũng đi gần giống nhau nên dễ nhớ.']),
      bookLine('ldn', 0, 'Khai cuộc London', { ideas: { 0: 'Chiếm giữa!', 1: 'Tượng ra trước khi đóng cửa.', 2: 'Giữ chắc Tốt d4.' } }), bookMove('ldn', 'Khai cuộc London'), moveDevelop, () => moveCastle()]),
    lesson('s3', 'Bài 3', 'Thú cưng định làm gì?', '🔍', [() => intro('Sau mỗi nước của thú cưng, bé hỏi: "Bạn ấy định làm gì?"', 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 1', null, ['Nhìn quân vừa đi: nó đang nhắm vào đâu?', 'Rồi nhìn xem đường nào vừa mở ra.', 'Biết bạn dọa gì thì mới cứu kịp!'], { hl: ['f6', 'e4'] }),
      tapThreatR({ hi: 0.4 }), tapThreatR({ hi: 0.6 }), saveR({ hi: 0.4 }), tapThreatR({ lo: 0.3 }), saveR({ hi: 0.6 }), tapMater, saveR({ lo: 0.3 })]),
    lesson('s4', 'Bài 4', 'Đang hơn quân thì làm gì?', '⚖️', [() => intro('Hơn quân rồi thì đổi bớt quân. Ít quân hơn, dễ thắng hơn!', '3r2k1/4bpp1/7p/8/8/5N2/3R1PPP/R5K1', 'd2d8 e7d8', ['Đổi Xe xong: bé còn Xe và Mã, thú cưng chỉ còn Tượng.', 'Đổi quân thì tốt, đổi hết Tốt thì đừng: Tốt sẽ thành Hậu.', 'Cẩn thận, đừng để hòa vì hết nước đi!']),
      askAhead, tradeDown, askAhead, tradeDown, best('hang', null, { hi: 0.4 }), notStale, kq('kq2')]),
    lesson('s5', 'Bài 5', 'Chiếu? Ăn? Dọa?', '💡', [() => intro('Trước mỗi nước, hỏi ba câu: Chiếu được không? Ăn được không? Dọa được không?', 'r3k2r/ppp2ppp/2n5/3Npq2/8/8/PPP2PPP/R2QK2R', 'd5c7 e8e7 c7a8', ['Chiếu: thú cưng bắt buộc phải đáp.', 'Ăn: nhớ đếm điểm.', 'Dọa: tìm nước dọa hai thứ một lúc.']),
      best('rM1', null, { hi: 0.4 }), best('hang', null, { hi: 0.6 }), best('rFork', null, { hi: 0.4 }), saveR({ hi: 0.5, plain: true }), best('rM1', null, { lo: 0.3 }), best('rSkewer', null, { hi: 0.5 }), best('hang', null, { lo: 0.4 })]),
    lesson('s6', 'Thi', 'Thi tốt nghiệp Kì thủ nhí', '🎓', [askNoteOr, best('rM1'), best('hang'), () => stopQ('stop'), best('rFork'), saveR(), kr('kr2'), best('rSkewer'), run(), mate2('m2a')], { review: true }),
  ];
  function askNoteOr() { return U.pick([askNote, moveNote])(); }

  // ==================== THẾ GIỚI 8: ĐÒN PHỐI HỢP ====================
  const nth = (n) => `Tìm đòn thắng quân trong ${n} nước!`;
  const co = (key, skill, prompt, miss, o) => () => { const q = combo(key, skill, prompt, { miss, ...o }); if (!prompt) { q.prompt = nth(q.steps.length); q.speak = q.prompt; } return q; };
  const sacQ = (o) => co('sac', 'chess.sac', 'Dám cho một quân để lấy về nhiều hơn!', 'Cho một quân đi, rồi xem mình lấy lại được gì?', o);
  const lureQ = (o) => co('lure', 'chess.lure', 'Kéo quân đen đi chỗ khác, rồi ăn quân!', 'Quân đen nào đang bận canh? Bắt nó phải đi chỗ khác!', o);
  const trapQ = (o) => co('trap', 'chess.trap', 'Bắt một quân đen hết đường chạy!', 'Quân đen nào còn ít ô để chạy nhất? Đánh vào nó!', o);
  const quietQ = (o) => co('quiet', 'chess.quiet', 'Không chiếu, không ăn: tìm nước êm mà lợi hại!', 'Tìm nước dọa một điều mà thú cưng không đỡ nổi!', o);
  const calc = (k, o) => co(k, 'chess.calc', null, 'Bắt đầu bằng nước chiếu, ăn, hoặc dọa thật mạnh nhé!', o);
  const W8 = [
    lesson('s1', 'Bài 1', 'Thí quân', '🎁', [() => intro('Thí quân: cho Xe để lấy Hậu!', '8/8/8/3K2R1/8/2q4k/5P2/8', 'g5g3 c3g3 f2g3', ['Xe chiếu Vua. Hậu phải ăn Xe.', 'Tốt ăn lại Hậu: mất 5 điểm, được 9 điểm!']),
      sacQ({ hi: 0.3 }), sacQ({ hi: 0.5 }), sacQ({ lo: 0.2, hi: 0.6 }), sacQ({ lo: 0.3, hi: 0.8 }), sacQ({ lo: 0.4 }), sacQ({ lo: 0.5 })]),
    lesson('s2', 'Bài 2', 'Kéo quân đi chỗ khác', '🧲', [() => intro('Vua đen đang canh Xe d8. Kéo Vua đi, rồi ăn Xe!', '3rk3/8/8/8/2B5/8/8/3R2K1', 'c4f7 e8f7 d1d8', ['Tượng chiếu Vua. Vua ăn Tượng thì Xe đen hết người canh.', 'Một quân không thể canh hai chỗ cùng lúc!'], { hl: ['d8'] }),
      lureQ({ hi: 0.4 }), lureQ({ hi: 0.6 }), lureQ({ lo: 0.2 }), remv({ lo: 0.4 }), lureQ({ lo: 0.4 }), lureQ({ lo: 0.4 })]),
    lesson('s3', 'Bài 3', 'Nhốt quân', '🪤', [() => intro('Tượng đen tham ăn Tốt, giờ bị nhốt: không còn đường ra!', '4k3/8/8/8/8/8/bPP5/2K5', 'b2b3 e8d7 c1b2 d7c6 b2a2', ['Tốt đóng cửa, Vua thong thả tới ăn.', 'Trước khi ăn, nhớ xem mình có đường về không!']),
      trapQ({ hi: 0.4 }), trapQ({ hi: 0.6 }), trapQ({ lo: 0.2, hi: 0.8 }), trapQ({ lo: 0.3 }), trapQ({ lo: 0.5 }), trapQ({ lo: 0.5 })]),
    lesson('s4', 'Bài 4', 'Nước đi êm', '🤫', [() => intro('Nước hay nhất đôi khi không chiếu, không ăn, mà chỉ lặng lẽ dọa.', '8/4P3/8/5k2/3K4/8/3r4/8', 'd4e3 d2d5 e7e8', ['Vua bước sang dọa Xe, và Tốt sắp thành Hậu.', 'Thú cưng chỉ kịp lo một việc!']),
      quietQ({ hi: 0.4 }), quietQ({ hi: 0.6 }), quietQ({ lo: 0.2, hi: 0.8 }), quietQ({ lo: 0.3 }), quietQ({ lo: 0.4 }), quietQ({ lo: 0.5 })]),
    lesson('s5', 'Bài 5', 'Đòn 3 nước', '🥉', [() => intro('Tính theo cây: mình đi, bạn đáp, mình đi, bạn đáp, mình ăn!', 'r3k3/8/8/3N4/8/8/8/4K3', 'd5c7 e8d7 c7a8', ['Bắt đầu bằng nước chiếu: bạn chỉ có ít cách đáp.', 'Nhìn tới lúc bàn cờ yên rồi mới đếm điểm.']),
      calc('w3', { hi: 0.3 }), calc('w3', { hi: 0.5 }), calc('w3', { lo: 0.2, hi: 0.7 }), calc('w3', { lo: 0.3, hi: 0.8 }), calc('w3', { lo: 0.4 }), calc('w3', { lo: 0.5 })]),
    lesson('s6', 'Bài 6', 'Đòn 4 nước', '🏅', [calc('w3'), calc('w4', { hi: 0.4 }), calc('w4', { hi: 0.6 }), calc('w4', { lo: 0.2, hi: 0.8 }), calc('w4', { lo: 0.3 }), calc('w4', { lo: 0.5 })]),
    lesson('s7', 'Ôn tập', 'Ôn tập: đòn phối hợp', '🏆', [co('sac', 'chess.sac', EAT), co('lure', 'chess.lure', EAT), co('trap', 'chess.trap', EAT), co('rDisc', 'chess.discover', EAT), co('quiet', 'chess.quiet', EAT), calc('w3'), calc('w4', { hi: 0.6 }), calc('w3', { lo: 0.5 })], { review: true }),
  ];

  // ==================== THẾ GIỚI 9: CHIẾU HẾT NÂNG CAO ====================
  const sm = (k, o) => () => mateQ(k, 'chess.mate2', { miss: 'Bịt kín Vua đen bằng chính quân của nó, rồi Mã nhảy vào!', ...o });
  const m2s = (o) => () => mateQ('m2sac', 'chess.mate2', { miss: 'Dám cho quân! Mỗi nước phải làm Vua đen hết đường chạy.', ...o });
  const m3 = (o) => () => mateQ('m3', 'chess.mate3', { miss: 'Bắt đầu bằng nước chiếu, và nhớ xem Vua đen chạy được đâu!', ...o });
  const W9 = [
    lesson('s1', 'Bài 1', 'Mã bịt đường', '🐴', [() => intro('Thí cả Hậu để Xe đen tự bịt đường Vua mình. Rồi Mã chiếu hết!', SP.philidor.split('|')[0], SP.philidor.split('|')[1], ['Kiểu chiếu hết này đã hơn 500 tuổi.', 'Vua đen bị quân nhà vây kín, không còn ô nào.']),
      sm('sm1', { hi: 0.6 }), sm('sm1', { lo: 0.3 }), sm('sm2', { hi: 0.4 }), sm('sm2', { hi: 0.7 }), sm('sm2', { lo: 0.4 }), () => spotQ('philidor', 'chess.mate3', 'Chiếu hết trong 4 nước như lúc nãy, bé tự đi nhé!')]),
    lesson('s2', 'Bài 2', 'Thí quân để chiếu hết', '💥', [() => intro('Thí Hậu ở h7, Vua đen ra khỏi nhà là Xe chiếu hết!', SP.anastasia.split('|')[0], SP.anastasia.split('|')[1], ['Mã canh g8 và g6, Tốt g7 chặn đường.', 'Chiếu hết thì cho quân bao nhiêu cũng không tiếc!']),
      m2s({ hi: 0.4 }), m2s({ hi: 0.6 }), () => spotQ('anastasia', 'chess.mate2', 'Thí quân rồi chiếu hết trong 2 nước!'), m2s({ lo: 0.2, hi: 0.8 }), m2s({ lo: 0.4 }), m2s({ lo: 0.5 })]),
    lesson('s3', 'Bài 3', 'Những đòn nổi tiếng', '🌟', [() => intro('Đòn Boden: thí Hậu, rồi hai Tượng bắt chéo nhau chiếu hết!', SP.boden.split('|')[0], SP.boden.split('|')[1], ['Hai Tượng như hai lưỡi kéo.']),
      () => spotQ('boden', 'chess.mate2', 'Đòn Boden: chiếu hết trong 2 nước!'), mate1('mateB'), () => intro('Quà tặng Hy Lạp: thí Tượng ở h7 để kéo Vua đen ra ngoài!', SP.qua.split('|')[0], SP.qua.split('|')[1], ['Mã tới g5, Hậu tới h5 cùng đuổi Vua.', 'Cứ chiếu liên tục cho tới khi Vua hết đường.']),
      () => spotQ('qua', 'chess.mate3', 'Tặng quà Hy Lạp: Tượng ăn h7, rồi đuổi Vua đen!', { guide: true, ideas: { 0: 'Mở cửa nhà Vua!', 1: 'Mã vào cuộc.', 2: 'Dọa chiếu hết ở h7!' } }), () => intro('Kì thủ Carlsen đã thắng trận tranh ngôi vô địch thế giới năm 2016 bằng nước này!', SP.carlsen.split('|')[0], SP.carlsen.split('|')[1], ['Vua ăn Hậu thì Xe chiếu hết ở h8.', 'Tốt ăn Hậu thì Xe kia chiếu hết ở f7.']),
      () => spotQ(U.pick(['carlsen', 'carlsen2']), 'chess.mate2', 'Nước đi của nhà vô địch: chiếu hết trong 2 nước!')]),
    lesson('s4', 'Bài 4', 'Chiếu hết trong 3 nước', '🧠', [m2s(), m3({ hi: 0.25 }), m3({ hi: 0.4 }), m3({ lo: 0.1, hi: 0.5 }), m3({ lo: 0.2, hi: 0.6 }), m3({ lo: 0.3, hi: 0.7 })]),
    lesson('s5', 'Bài 5', 'Chiếu hết 3 nước, khó hơn', '🌋', [m3({ hi: 0.5 }), m3({ lo: 0.3, hi: 0.7 }), m3({ lo: 0.4, hi: 0.8 }), m3({ lo: 0.5 }), m3({ lo: 0.6 }), m3({ lo: 0.6 })]),
    lesson('s6', 'Ôn tập', 'Ôn tập: chiếu hết', '🏆', [mate1('rM1', { lo: 0.4 }), sm('sm2'), m2s(), mate2('rM2', { lo: 0.3 }), () => stopQ('stop', null, { lo: 0.4 }), m2s({ lo: 0.4 }), m3(), m3({ lo: 0.4 })], { review: true }),
  ];

  // ==================== THẾ GIỚI 10: CHIẾN LƯỢC ====================
  const filePawns = (pos, x, p) => [0, 1, 2, 3, 4, 5, 6, 7].filter((y) => pos.b[y * 8 + x] === p).length;
  const lonely = (pos, i) => { const x = i & 7, p = pos.b[i]; return !(x > 0 && filePawns(pos, x - 1, p)) && !(x < 7 && filePawns(pos, x + 1, p)); };
  const pawnsOf = (pos, p) => pos.b.map((_, i) => i).filter((i) => pos.b[i] === p);
  const tapLonely = (c) => tryMake(() => {
    const pos = realBoard(), p = c === 'w' ? 'P' : 'p', all = pawnsOf(pos, p), ok = all.filter((i) => lonely(pos, i));
    if (!ok.length || ok.length > 2 || all.length - ok.length < 2) return null;
    return Q('tap', 'chess.pawns', `Tốt ${c === 'w' ? 'trắng' : 'đen'} nào là Tốt cô đơn? Chạm vào nó.`, { fen: C.fen(pos), answer: ok.map(nm), answerLabel: `Tốt ${ok.map(nm).join(', ')} (ô tô xanh)`, explain: 'Hai cột bên cạnh không có Tốt bạn, nên không Tốt nào bảo vệ được nó.' });
  }, 3000);
  const tapDouble = () => tryMake(() => {
    const pos = realBoard(), c = U.pick(['P', 'p']), all = pawnsOf(pos, c), ok = all.filter((i) => filePawns(pos, i & 7, c) > 1);
    if (ok.length !== 2 || all.length < 4) return null;
    return Q('tap', 'chess.pawns', `Bên ${c === 'P' ? 'trắng' : 'đen'} có hai Tốt chồng nhau trên một cột. Chạm vào một Tốt đó.`, { fen: C.fen(pos), answer: ok.map(nm), answerLabel: `Tốt ${ok.map(nm).join(' hoặc ')}`, explain: 'Tốt chồng không bảo vệ được nhau, và Tốt sau bị Tốt trước chắn đường.' });
  }, 5000);
  const tapPassedR = () => tryMake(() => {
    const pos = camp(U.sample(['R', 'N', 'B'], 2), U.sample(['r', 'n', 'b'], 2), { pawns: 0.65 });
    if (!pos) return null;
    const all = pawnsOf(pos, 'P'), ok = all.filter((i) => free(pos, i) && !all.some((j) => (j & 7) === (i & 7) && j < i));
    if (ok.length !== 1 || all.length < 3) return null;
    return Q('tap', 'chess.pawns', 'Tốt trắng nào là Tốt thông? Chạm vào nó.', { fen: C.fen(pos), answer: ok.map(nm), answerLabel: `Tốt ${nm(ok[0])}`, explain: 'Không còn Tốt đen nào chặn nó: hãy bảo vệ và đẩy nó lên!' });
  }, 5000);
  const openFile = (pos, x) => !filePawns(pos, x, 'P') && !filePawns(pos, x, 'p');
  const rookMove = (test, need, prompt, miss, explain) => () => tryMake(() => {
    const pos = camp(['R', U.pick(['R', 'N', 'B'])], U.sample(['r', 'n', 'b'], 2), { pawns: 0.68 });
    if (!pos) return null;
    const rooks = pos.b.map((_, i) => i).filter((i) => pos.b[i] === 'R');
    const ms = rooks.flatMap((i) => C.legal(pos, i));
    const ok = ms.filter((m) => !m.cap && test(pos, m) && !C.attacked(C.make(pos, m), m.to, 'b'));
    if (!ok.length || ok.length > need || ms.length - ok.length < 3 || !sound(pos, ok)) return null;
    return Q('move', 'chess.file', prompt, { fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), answerLabel: `Xe tới ô ${names(ok.slice(0, 3))}`, miss, explain });
  }, 400);
  const toOpen = rookMove((pos, m) => openFile(pos, m.to & 7) && !openFile(pos, m.from & 7), 4, 'Đưa một Xe tới cột mở (cột không còn Tốt nào) nhé!', 'Tìm cột không có Tốt trắng, cũng không có Tốt đen!', 'Ở cột mở, Xe nhìn được suốt cả bàn cờ.');
  const toSeventh = rookMove((pos, m) => (m.to >> 3) === 1 && (m.from >> 3) !== 1, 3, 'Đưa Xe lên hàng 7, chỗ các Tốt đen đang đứng!', 'Hàng 7 là hàng thứ hai từ trên xuống. Chọn ô không bị ăn nhé!', 'Xe ở hàng 7 vừa dọa các Tốt, vừa nhốt Vua đen ở hàng cuối.');
  const askOpen = () => tryMake(() => {
    const pos = camp(['R', U.pick(['N', 'B'])], ['r', U.pick(['n', 'b'])], { pawns: 0.72 });
    if (!pos) return null;
    const op = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => openFile(pos, x)), no = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !openFile(pos, x));
    if (op.length !== 1 || no.length < 2) return null;
    const F = (x) => 'cột ' + 'abcdefgh'[x];
    return Q('ask', 'chess.file', 'Cột nào là cột mở (không còn Tốt nào)?', { fen: C.fen(pos), options: U.shuffle([op[0], ...U.sample(no, 2)]).map(F), answer: F(op[0]), explain: 'Xe rất thích cột mở!' });
  }, 5000);
  // Tiền đồn: ô ở hàng 5–6 có Tốt trắng canh, Tốt đen không bao giờ đuổi được
  const isPost = (pos, i) => { const x = i & 7, y = i >> 3; if (y < 2 || y > 3 || x < 1 || x > 6) return false; for (const c of [x - 1, x + 1]) for (let r = y - 1; r >= 0; r--) if (pos.b[r * 8 + c] === 'p') return false; return [x - 1, x + 1].some((c) => pos.b[(y + 1) * 8 + c] === 'P'); };
  const toPost = () => tryMake(() => {
    const pieces = {}, used = {};
    const F = (x) => 'abcdefgh'[x];
    for (let x = 0; x < 8; x++) { // mỗi cột: có thể có Tốt trắng, Tốt đen
      if (U.chance(0.75)) { const s = F(x) + U.pick([2, 2, 3, 4, 5]); pieces[s] = 'P'; used[s] = 1; }
      if (U.chance(0.65)) { const s = F(x) + U.pick([7, 7, 6, 5]); if (!used[s]) { pieces[s] = 'p'; used[s] = 1; } }
    }
    for (const [p, r] of [['K', 1], ['k', 8]]) { const s = U.pick(['g', 'h', 'b']) + r; pieces[s] = p; used[s] = 1; }
    if (!scatter(pieces, used, ['N'], (s) => rank(s) <= 4) || !scatter(pieces, used, [U.pick(['R', 'B'])], (s) => rank(s) <= 2) || !scatter(pieces, used, U.sample(['r', 'b', 'n'], 2), (s) => rank(s) >= 6)) return null;
    const pos = posOf(pieces, 'w');
    if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
    const at = pos.b.indexOf('N'), all = C.legal(pos, at), ok = all.filter((m) => !m.cap && isPost(pos, m.to));
    if (ok.length !== 1 || all.length < 4 || isPost(pos, at) || C.attacked(pos, at, 'b') || C.allLegal(pos).some((m) => m.cap && profit(pos, m) > 0) || C.attackers(C.make(pos, ok[0]), ok[0].to, 'b').some((i) => pos.b[i] === 'p') || !sound(pos, ok)) return null;
    return Q('move', 'chess.outpost', 'Đưa Mã tới tiền đồn: ô có Tốt trắng canh, mà Tốt đen không đuổi được!', { fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), only: nm(at), answerLabel: `Mã tới ô ${names(ok)}`, miss: 'Ô đó chưa phải tiền đồn. Tìm ô ở hàng 5 hoặc 6 có Tốt trắng đứng canh phía sau!', explain: 'Mã đứng ở tiền đồn mạnh gần bằng Xe!' });
  }, 20000);
  const askPost = () => {
    const want = U.chance(0.5);
    return tryMake(() => {
      const at = pickSq((s) => rank(s) === 5 && X(s) > 0 && X(s) < 7), x = X(at), f = (c) => 'abcdefgh'[c];
      const pieces = { [at]: 'N', [f(x + U.pick([-1, 1])) + 4]: 'P', g1: 'K', g8: 'k' }, side = U.pick([-1, 1]);
      if (Object.keys(pieces).length < 4) return null;
      if (!want) pieces[f(x + side) + 7] = 'p'; else if (U.chance(0.7)) pieces[f(x) + 7] = 'p';
      for (let c = 0; c < 8; c++) if (Math.abs(c - x) > 1) { if (U.chance(0.6) && !pieces[f(c) + 7]) pieces[f(c) + 7] = 'p'; if (U.chance(0.6) && !pieces[f(c) + 2]) pieces[f(c) + 2] = 'P'; }
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos) || isPost(pos, sq(at)) !== want || C.attacked(pos, sq(at), 'b')) return null;
      return Q('ask', 'chess.outpost', 'Mã trắng (ô vàng) có đang đứng ở tiền đồn vững chắc không?', { fen: C.fen(pos), hl: [at], options: ['Có', 'Không'], answer: want ? 'Có' : 'Không', explain: want ? 'Có Tốt trắng canh, và không Tốt đen nào tới đuổi được.' : 'Tốt đen ở cột bên cạnh có thể tiến lên đuổi Mã đi.' });
    }, 2000);
  };
  const askBishop = () => {
    const bad = U.chance(0.5);
    return tryMake(() => {
      const f = (c) => 'abcdefgh'[c], pieces = { g1: 'K', g8: 'k' }, at = pickSq((s) => rank(s) <= 3 && rank(s) >= 2 && X(s) > 1 && X(s) < 6);
      pieces[at] = 'B';
      let same = 0, n = 0;
      for (let c = 0; c < 8; c++) {
        if (U.chance(0.3)) continue;
        const s = f(c) + U.rand(2, 5); if (pieces[s] || C.at(c, 7 - Number(s[1])) < 0) continue;
        pieces[s] = 'P'; n++; if (light(s) === light(at)) same++;
        const e = f(c) + (Number(s[1]) + 1); if (!pieces[e]) pieces[e] = 'p';
      }
      const pos = posOf(pieces, 'w');
      if (n < 5 || !C.sane(pos) || C.inCheck(pos, 'w') || (bad ? same < n - 1 : same > 1)) return null;
      const k = C.legal(pos, sq(at)).length;
      if (bad ? k > 3 : k < 6) return null;
      return Q('ask', 'chess.bishop', 'Tượng trắng (ô vàng) là Tượng tốt hay Tượng xấu?', { fen: C.fen(pos), hl: [at], options: ['Tượng tốt', 'Tượng xấu'], answer: bad ? 'Tượng xấu' : 'Tượng tốt', explain: bad ? 'Tốt nhà mình đứng cùng màu ô với Tượng, chắn hết đường đi.' : 'Tốt nhà mình đứng khác màu ô với Tượng, nên đường đi thông thoáng.' });
    }, 20000);
  };
  const pawnFix = () => tryMake(() => { // giúp Tượng: đặt Tốt sang ô khác màu
    const at = pickSq((s) => rank(s) <= 3 && X(s) > 0 && X(s) < 7 && s !== 'g1'), p = pickSq((s) => rank(s) >= 2 && rank(s) <= 4 && s !== at && light(s) === light(at) && C.attacks(posOf({ [at]: 'B' }), sq(at)).includes(sq(s)));
    if (!p) return null;
    const pieces = { [at]: 'B', [p]: 'P', g1: 'K', g8: 'k' };
    for (const x of U.sample([0, 1, 2, 3, 4, 5, 6, 7], 5)) { if (!pieces[FILE[x] + 7]) pieces[FILE[x] + 7] = 'p'; if (Math.abs(x - X(p)) > 1 && x > 4 && !pieces[FILE[x] + 2]) pieces[FILE[x] + 2] = 'P'; }
    const pos = posOf(pieces, 'w');
    if (pos.b[sq(at)] !== 'B' || !C.sane(pos)) return null;
    const ok = C.legal(pos, sq(p)).filter((m) => light(nm(m.to)) !== light(at) && C.legal(C.make(pos, m), sq(at)).length > C.legal(pos, sq(at)).length);
    if (ok.length !== 1 || C.legal(pos, sq(p)).length < 2 || !sound(pos, ok, 80)) return null;
    return Q('move', 'chess.bishop', 'Tốt đang chắn đường Tượng. Đẩy Tốt sang ô khác màu với Tượng nhé!', { fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), only: p, hl: [at], answerLabel: `Tốt tới ô ${names(ok)}`, miss: 'Ô này cùng màu với ô của Tượng, Tốt vẫn vướng đường!' });
  }, 5000);
  const askKing = () => tryMake(() => {
    const w = U.chance(0.5), side = U.pick(['g', 'g', 'b']), at = U.pick(['d', 'e', 'f']) + (w ? U.pick([2, 3, 4]) : U.pick([7, 6, 5]));
    const home = side + (w ? 8 : 1), row = w ? 7 : 2, pieces = { [at]: w ? 'K' : 'k', [home]: w ? 'k' : 'K' }, used = {};
    for (const x of side === 'g' ? 'fgh' : 'abc') pieces[x + row] = w ? 'p' : 'P';
    for (let x = 0; x < 8; x++) if (Math.abs(x - X(at)) > 1) for (const [r, p] of [[2, 'P'], [7, 'p']]) if (U.chance(0.6) && !pieces[FILE[x] + r]) pieces[FILE[x] + r] = p;
    Object.keys(pieces).forEach((k) => { used[k] = 1; });
    if (!scatter(pieces, used, U.sample(['Q', 'R', 'N', 'B'], 2), (s) => rank(s) <= 3) || !scatter(pieces, used, U.sample(['q', 'r', 'n', 'b'], 2), (s) => rank(s) >= 6)) return null;
    const pos = posOf(pieces, 'w');
    if (!C.sane(pos) || C.inCheck(pos, 'w') || C.inCheck(pos, 'b')) return null;
    return Q('ask', 'chess.ksafe', 'Vua nào dễ bị tấn công hơn?', { fen: C.fen(pos), hl: [at, home], options: ['Vua trắng', 'Vua đen'], answer: w ? 'Vua trắng' : 'Vua đen', explain: 'Vua đó đã ra khỏi nhà và không có Tốt che phía trước.' });
  });
  const W10 = [
    lesson('s1', 'Bài 1', 'Tốt mạnh, Tốt yếu', '♟️', [() => intro('Tốt cô đơn không có Tốt bạn ở cột bên cạnh, nên dễ bị ăn.', '4k3/pp3ppp/8/3p4/8/8/PPP2PPP/4K3', null, ['Tốt d5 đen là Tốt cô đơn: phải nhờ quân lớn canh.', 'Hai Tốt trên cùng một cột là Tốt chồng, cũng yếu.', 'Tốt đứng cạnh nhau thì bảo vệ nhau, rất mạnh!'], { hl: ['d5'] }),
      () => tapLonely('b'), tapDouble, tapPassedR, () => tapLonely('w'), tapDouble, () => tapLonely('b'), tapPassedR]),
    lesson('s2', 'Bài 2', 'Xe thích cột mở', '🛣️', [() => intro('Cột mở là cột không còn Tốt nào. Xe đứng ở đó nhìn suốt bàn cờ!', '2r3k1/pp3ppp/8/8/8/8/PP3PPP/R5K1', 'a1d1', ['Ở đây cột d và cột e là cột mở.', 'Ai chiếm cột mở trước, người đó mạnh hơn.'], { hl: ['d1', 'e1'] }),
      askOpen, toOpen, toOpen, askOpen, toOpen, toOpen]),
    lesson('s3', 'Bài 3', 'Xe lên hàng 7', '7️⃣', [() => intro('Xe lên hàng 7: dọa cả hàng Tốt, và nhốt Vua đen lại!', '6k1/ppp2pp1/7p/8/8/8/5PPP/3R2K1', 'd1d7', ['Các Tốt đen đứng ở hàng 7, Xe tới là ăn dần.', 'Hai Xe cùng ở hàng 7 thì càng khủng khiếp.']),
      toSeventh, toSeventh, askOpen, toSeventh, toOpen, toSeventh]),
    lesson('s4', 'Bài 4', 'Tiền đồn của Mã', '🗼', [() => intro('Tiền đồn: ô sâu bên đất địch, có Tốt mình canh, Tốt địch không đuổi được.', '6k1/pp3ppp/8/8/2P5/5N2/PP3PPP/6K1', 'f3e5 g8f8 e5d3 f8e8 d3c5', ['Mã đi chậm nên cần một chỗ đứng thật tốt.', 'Mã ở tiền đồn nhìn được 8 ô, làm thú cưng rất khó chịu.']),
      askPost, toPost, toPost, askPost, toPost, toPost]),
    lesson('s5', 'Bài 5', 'Tượng tốt, Tượng xấu', '⛪', [() => intro('Tượng bị chính Tốt nhà mình chắn đường: đó là Tượng xấu.', '6k1/pp3ppp/4p3/3pP3/3P1P2/2P3P1/PP1B3P/6K1', null, ['Tượng này đi ô tối, mà Tốt nhà cũng đứng ô tối.', 'Muốn Tượng mạnh: đặt Tốt ở ô khác màu với Tượng.'], { hl: ['d2'] }),
      askBishop, pawnFix, askBishop, askBishop, pawnFix, askBishop]),
    lesson('s6', 'Bài 6', 'Vua ai an toàn hơn?', '🛡️', [() => intro('Vua nào không có Tốt che thì bên kia nên tấn công ngay!', 'r2q3r/pp4pp/2n1k3/3p4/3Q4/2N5/PP3PPP/R4RK1', null, ['Vua đen đứng giữa bàn, không ai che.', 'Vua trắng ngồi trong góc, có ba Tốt canh cửa.'], { hl: ['e6', 'g1'] }),
      askKing, luft({}), best('rM1', 'chess.ksafe', { lo: 0.3 }), askKing, () => stopQ('stop'), mate2('rM2')]),
    lesson('s7', 'Ôn tập', 'Ôn tập: chiến lược', '🏆', [() => tapLonely('b'), toOpen, askPost, toSeventh, askBishop, toPost, askKing, tapPassedR], { review: true }),
  ];

  // ==================== THẾ GIỚI 11: KHAI CUỘC ====================
  const idea = (prompt, key, i, ply, options, answer, explain, hl) => () => { let pos = C.parse(START_KQ); for (const u of BOOK[key][i].split(' ').slice(0, ply)) pos = go(pos, u); return Q('ask', 'chess.book', prompt, { fen: C.fen(pos), hl, options: U.shuffle(options), answer, explain }); };
  const open = (key, i, plies, text, lines) => () => intro(text, START_KQ, BOOK[key][i].split(' ').slice(0, plies).join(' '), lines);
  const trapQ2 = (key, prompt, o) => () => follow(L[key], 'chess.book', prompt, o);
  const W11 = [
    lesson('s1', 'Bài 1', 'Khai cuộc Ý', '🍕', [open('y', 0, 7, 'Khai cuộc Ý: Tượng ra c4 nhìn ô f7, rồi Tốt c3 chuẩn bị chiếm giữa.', ['Đã được chơi hơn 400 năm.', 'Kế hoạch: c3, d3 hoặc d4, nhập thành.']),
      bookLine('y', 0, 'Khai cuộc Ý', { ideas: { 2: 'Nhắm ô f7.', 3: 'Chuẩn bị đẩy d4.', 5: 'Vua an toàn!' } }), idea('Tượng trắng ở c4 đang nhắm vào ô yếu nào?', 'y', 0, 5, ['f7', 'a6', 'h7'], 'f7', 'Ô f7 chỉ có Vua đen canh.', ['c4']), bookMove('y', 'Khai cuộc Ý', { min: 4 }), bookLine('y', 2, 'Khai cuộc Ý, tấn công giữa', { ideas: { 4: 'Đánh thẳng vào giữa!' } }), bookMove('y', 'Khai cuộc Ý', { min: 6 }), bookLine('y', 0, 'Khai cuộc Ý', { guide: false })]),
    lesson('s2', 'Bài 2', 'Khai cuộc Tây Ban Nha', '🐂', [open('tbn', 0, 9, 'Khai cuộc Tây Ban Nha: Tượng ra b5 dọa Mã, quân đang giữ Tốt e5.', ['Các nhà vô địch thế giới rất hay chơi.', 'Bị Tốt a6 đuổi thì Tượng lùi về a4.']),
      bookLine('tbn', 0, 'Khai cuộc Tây Ban Nha', { ideas: { 2: 'Dọa Mã c6.', 3: 'Lùi mà vẫn nhắm.', 5: 'Xe giữ Tốt e4.', 7: 'Chuẩn bị d4.' } }), idea('Tượng trắng ra b5 để làm gì?', 'tbn', 0, 5, ['Dọa Mã đang giữ Tốt e5', 'Chiếu hết ngay', 'Ăn Tốt a7'], 'Dọa Mã đang giữ Tốt e5', 'Mã c6 mà mất thì Tốt e5 yếu đi.', ['b5', 'c6']), bookMove('tbn', 'Khai cuộc Tây Ban Nha', { min: 4 }), bookLine('tbn', 1, 'Tây Ban Nha, đổi Tượng lấy Mã', { ideas: { 3: 'Làm đen có Tốt chồng!' } }), bookMove('tbn', 'Khai cuộc Tây Ban Nha', { min: 6 }), bookLine('tbn', 2, 'Tây Ban Nha, bức tường Berlin')]),
    lesson('s3', 'Bài 3', 'Gambit Hậu', '👸', [open('hau', 0, 7, 'Gambit Hậu: mời đen ăn Tốt c4, để trắng chiếm hết giữa bàn.', ['Gambit nghĩa là cho Tốt để được thế cờ đẹp.', 'Đen ăn Tốt thì trắng lấy lại dễ dàng.']),
      bookLine('hau', 0, 'Gambit Hậu', { ideas: { 1: 'Mời ăn Tốt!', 3: 'Ghim Mã đen.', 4: 'Mở đường cho Tượng.' } }), idea('Trắng cho Tốt c4 để được gì?', 'hau', 1, 4, ['Chiếm giữa bàn', 'Chiếu hết nhanh', 'Không được gì'], 'Chiếm giữa bàn', 'Tốt đen bỏ giữa đi ăn Tốt, trắng chiếm giữa rồi lấy lại Tốt bằng Tượng.', ['c4']), bookLine('hau', 1, 'Gambit Hậu, đen nhận quà', { ideas: { 4: 'Lấy lại Tốt rồi!' } }), bookMove('hau', 'Gambit Hậu', { min: 4 }), trapQ2('xe', 'Đen tham giữ Tốt c4. Dạy cho đen một bài học nhé!', { from: 4, guide: true, ideas: { 1: 'Đánh hàng rào Tốt.', 3: 'Dọa Xe a8, không đỡ được!' } }), bookLine('hau', 2, 'Phòng thủ Slav')]),
    lesson('s4', 'Bài 4', 'Chống phòng thủ Sicilia', '🌋', [open('sic', 0, 9, 'Phòng thủ Sicilia: đen đi Tốt c5. Trắng mở giữa bằng d4 để ra quân nhanh.', ['Đây là cách đáp e4 được chơi nhiều nhất.', 'Trắng ra quân nhanh hơn, nên tấn công trước.']),
      bookLine('sic', 0, 'Sicilia, kiểu Najdorf', { ideas: { 2: 'Mở giữa!', 3: 'Mã đứng giữa bàn.' } }), bookMove('sic', 'Phòng thủ Sicilia', { min: 2 }), bookLine('sic', 1, 'Sicilia, kiểu Con Rồng', { ideas: { 6: 'Xây tường cho giữa.', 7: 'Chuẩn bị nhập thành cánh Hậu.' } }), idea('Vì sao trắng đẩy Tốt lên d4?', 'sic', 0, 5, ['Mở giữa để ra quân nhanh', 'Để mất Tốt', 'Để nhốt Hậu mình'], 'Mở giữa để ra quân nhanh', 'Giữa mở ra thì Tượng, Hậu, Mã trắng đều có đường.', ['d4']), bookLine('sic', 2, 'Sicilia, Mã nhảy b5', { ideas: { 5: 'Nhắm ô d6 yếu!' } }), bookMove('sic', 'Phòng thủ Sicilia', { min: 6 })]),
    lesson('s5', 'Bài 5', 'Chống Pháp và Caro-Kann', '🥖', [open('phap', 0, 7, 'Phòng thủ Pháp: đen đi e6 rồi d5. Trắng đẩy e5 để ép đen chật chỗ.', ['Tượng ô sáng của đen bị nhốt sau Tốt e6.', 'Trắng giữ chắc Tốt d4 bằng c3 và Mã f3.']),
      bookLine('phap', 0, 'Phòng thủ Pháp', { ideas: { 2: 'Chiếm chỗ!', 3: 'Giữ Tốt d4.' } }), bookMove('phap', 'Phòng thủ Pháp', { min: 4 }), open('caro', 0, 9, 'Caro-Kann: đen đi c6 rồi d5, Tượng đen ra ngoài trước khi đóng cửa.', ['Trắng đổi Tốt, rồi đuổi Tượng đen bằng Mã và Tốt h.']),
      bookLine('caro', 0, 'Phòng thủ Caro-Kann', { ideas: { 4: 'Đuổi Tượng!', 5: 'Lại đuổi tiếp!' } }), bookMove('caro', 'Phòng thủ Caro-Kann', { min: 4 }), bookLine('phap', 1, 'Phòng thủ Pháp cổ điển')]),
    lesson('s6', 'Bài 6', 'Bẫy khai cuộc', '🪤', [() => intro('Bẫy Légal: bỏ cả Hậu, rồi ba quân nhỏ chiếu hết!', START_KQ, L.legal, ['Đen tham ăn Hậu là thua ngay.', 'Nhớ nhé: thấy quà to, phải hỏi "có bẫy không?"']),
      trapQ2('legal', 'Bẫy Légal: thí Hậu rồi chiếu hết!', { from: 10 }), trapQ2('nga', 'Đen bắt chước nước đi của bé. Phạt đen nhé!', { from: 4, guide: true, ideas: { 1: 'Dọa Mã, và Hậu nhìn thẳng Vua đen.', 2: 'Chiếu mở: Hậu đen mất rồi!' } }), trapQ2('bit', 'Đen ra quân tự bịt đường Vua. Chiếu hết nhé!', { from: 8 }), trapQ2('gan', 'Đòn Gan rán: thí Mã ở f7 để kéo Vua đen ra giữa bàn!', { from: 6, guide: true, ideas: { 0: 'Nhắm f7!', 2: 'Kéo Vua ra!', 3: 'Chiếu, và dọa Mã d5.', 4: 'Thêm quân tấn công.' } }), () => stopQ('stop4', 'Thú cưng giăng bẫy ở ô f2! Chặn lại nhé.'), trapQ2('xe', 'Bẫy Gambit Hậu: bắt Xe a8!', { from: 6 })]),
    lesson('s7', 'Ôn tập', 'Ôn tập: khai cuộc', '🏆', [bookMove('y', 'Khai cuộc Ý', { min: 4 }), bookMove('tbn', 'Khai cuộc Tây Ban Nha', { min: 4 }), bookMove('hau', 'Gambit Hậu'), bookMove('sic', 'Phòng thủ Sicilia'), bookLine('an', 0, 'Phòng thủ Ấn Độ Vua', { ideas: { 3: 'Chiếm cả giữa bàn!' } }), bookMove('phap', 'Phòng thủ Pháp'), bookMove('caro', 'Phòng thủ Caro-Kann'), trapQ2('legal', 'Còn nhớ bẫy Légal không?', { from: 10 })], { review: true }),
  ];

  // ==================== THẾ GIỚI 12: TÀN CUỘC KHÓ ====================
  // Tượng và Tốt biên: Tượng có canh được ô phong cấp không
  const askWrongBishop = () => {
    const right = U.chance(0.5);
    return tryMake(() => {
      const f = U.pick(['a', 'h']), corner = f + 8, r = U.rand(4, 6);
      const b = pickSq((s) => light(s) === (right ? light(corner) : !light(corner)) && rank(s) <= 5 && s[0] !== f);
      const wk = (f === 'a' ? 'b' : 'g') + (r - 1), near = (f === 'a' ? 'b' : 'g') + 7;
      const pos = posOf({ [f + r]: 'P', [b]: 'B', [wk]: 'K', [U.pick([corner, near])]: 'k' }, 'w');
      if (pos.b.filter(Boolean).length < 4 || !C.sane(pos) || C.inCheck(pos, 'b')) return null;
      return Q('ask', 'chess.hold', 'Trắng có Tượng và Tốt biên, Vua đen đứng trong góc. Kết quả là gì?', { fen: C.fen(pos), hl: [corner, b], options: ['Trắng thắng', 'Hòa'], answer: right ? 'Trắng thắng' : 'Hòa', explain: right ? `Tượng canh được ô ${corner} nên đuổi được Vua đen ra.` : `Tượng khác màu với ô ${corner}, không đuổi được Vua đen khỏi góc.` });
    }, 2000);
  };
  const askQP = () => {
    const want = U.chance(0.5), t = take(want ? 'qpWin' : 'qpDraw');
    return Q('ask', 'chess.pawnend', 'Tốt đen sắp thành Hậu, Vua trắng ở xa. Trắng đi trước thì kết quả là gì?', { fen: t.fen, options: ['Trắng thắng', 'Hòa'], answer: want ? 'Trắng thắng' : 'Hòa', explain: want ? 'Hậu chiếu dần, ép Vua đen đứng chắn Tốt của mình, để Vua trắng kịp tới.' : 'Tốt ở cột a, c, f, h: đen có mẹo hết nước đi nên giữ được hòa.' });
  };
  const rookBehind = () => tryMake(() => {
    const p = pickSq((s) => rank(s) >= 4 && rank(s) <= 6), pieces = { [p]: 'P' }, used = { [p]: 1 };
    const bk = pickSq((s) => rank(s) >= 6 && dist(s, p) > 2, used); used[bk] = 1; pieces[bk] = 'k';
    const wk = pickSq((s) => rank(s) <= 2 && X(s) !== X(p) && dist(s, bk) > 1, used); used[wk] = 1; pieces[wk] = 'K';
    const r = pickSq((s) => X(s) !== X(p) && rank(s) <= 3, used); used[r] = 1; pieces[r] = 'R';
    const e = pickSq((s) => X(s) !== X(p) && rank(s) >= 3 && dist(s, p) > 1, used); pieces[e] = 'r';
    const pos = posOf(pieces, 'w');
    if (!C.sane(pos) || C.inCheck(pos, 'w') || C.attacked(pos, sq(r), 'b')) return null;
    const all = C.legal(pos, sq(r)), ok = all.filter((m) => { const n = C.make(pos, m); return !m.cap && (m.to & 7) === X(p) && (m.to >> 3) > Y(p) && C.attacks(n, m.to).includes(sq(p)) && !C.attacked(n, m.to, 'b'); });
    if (ok.length !== 1 || all.some((m) => m.cap) || !sound(pos, ok)) return null;
    return Q('move', 'chess.rookend', 'Đưa Xe ra đứng phía sau Tốt thông nhé!', { fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), only: r, hl: [p], answerLabel: `Xe tới ô ${names(ok)}`, miss: 'Phía sau Tốt là phía dưới nó, cùng một cột!', explain: 'Tốt càng tiến, Xe phía sau càng có nhiều chỗ đi.' });
  }, 5000);
  const kbb = (k, o) => () => mateQ(k, 'chess.kbb', { miss: 'Hai Tượng canh hai đường chéo cạnh nhau, Vua trắng chặn lối ra!', ...o });
  const kbn = (k, o) => () => mateQ(k, 'chess.kbn', { miss: 'Mỗi quân canh một ô chạy của Vua đen. Đếm xem ô nào còn trống!', ...o });
  const W12 = [
    lesson('s1', 'Bài 1', 'Hai Vua đối mặt', '🤴', [() => intro('Hai Vua đứng đối mặt, ai phải đi trước thì phải nhường đường!', '8/8/4k3/8/4K3/4P3/8/8 b - - 0 1', 'e6d6 e4f5 d6e7 f5e5 e7d7 e5f6', ['Tới lượt đen, nên Vua đen phải tránh sang bên.', 'Vua trắng lấn lên, mở đường cho Tốt.'], { hl: ['e4', 'e6'] }),
      keepWin({ hi: 0.5 }), keepWin(), askKpk, keepWin(), run({ lo: 0.3 }), keepWin({ lo: 0.4 }), run({ lo: 0.5 })]),
    lesson('s2', 'Bài 2', 'Cầm hòa khi ít quân', '🧗', [() => intro('Ít quân hơn vẫn cứu được hòa: Vua đứng chặn ngay trước mặt Tốt!', '8/8/8/3k4/3p4/8/3K4/8', 'd2d3 d5e5 d3d2 e5e4 d2e2 d4d3 e2d2 e4d4 d2d1', ['Luôn lùi thẳng xuống, để khi Vua đen tiến thì mình lại đối mặt.', 'Đừng bỏ cuộc, hòa cũng là giỏi!']),
      holdDraw({ hi: 0.5 }), holdDraw(), askWrongBishop, holdDraw(), askWrongBishop, holdDraw({ lo: 0.4 }), askKpk]),
    lesson('s3', 'Bài 3', 'Xe và Vua, tính xa hơn', '🏰', [() => mateTail('kr3', 'chess.kr') && kr('kr2')(), kr('kr2'), kr('kr3', { hi: 0.5 }), kr('kr3'), kr('kr3', { lo: 0.4 }), kr('kr4'), kr('kr4')]),
    lesson('s4', 'Bài 4', 'Tàn cuộc Xe', '🌉', [() => intro('Xây cầu: Xe lên hàng 4 làm cầu, che cho Vua khỏi bị chiếu mãi.', SP.lucena.split('|')[0], SP.lucena.split('|')[1], ['Thế cờ Lucena, ai chơi cờ giỏi cũng thuộc.', 'Xe che xong thì Tốt thành Hậu.']),
      () => spotQ('lucena', 'chess.rookend', 'Xây cầu Lucena: đưa Vua ra rồi lấy Xe che!', { guide: true, ideas: { 0: 'Đặt móng cầu.', 1: 'Vua bước ra.', 5: 'Cầu đã xong!' } }), rookBehind, () => Q('move', 'chess.rookend', 'Bé ít hơn một Tốt. Đưa Xe tới hàng 3 để chặn Vua đen!', { fen: 'R7/8/8/8/3pk3/8/7r/3K4 w - - 0 1', goal: 'list', target: ['a8a3'], only: 'a8', answerLabel: 'Xe a8 tới a3', miss: 'Hàng 3 là hàng ngay trước mặt Tốt đen!', explain: 'Thế thủ Philidor: Vua đen không tiến lên được, nên bé giữ hòa.' }), rookBehind,
      () => spotQ('lucena', 'chess.rookend', 'Xây cầu Lucena, lần này bé tự đi nhé!'), rookBehind]),
    lesson('s5', 'Bài 5', 'Tốt xuyên phá', '🚀', [() => intro('Ba Tốt đánh ba Tốt: hi sinh hai Tốt để một Tốt chạy thoát!', SP.pha.split('|')[0], SP.pha.split('|')[1] + ' b6b5 a6a7 b5b4 a7a8', ['Đẩy Tốt giữa lên trước.', 'Đen ăn bên nào, mình phá bên kia!']),
      () => spotQ('pha', 'chess.pawnend', 'Phá hàng rào: đưa một Tốt chạy thoát!'), () => spotQ('pha2', 'chess.pawnend', 'Lần này đen ăn bên kia. Phá tiếp nhé!'), () => intro('Hậu chống Tốt sắp phong: Tốt cột b, d, e, g thì thắng; cột a, c, f, h thì thường hòa.', '8/8/8/8/8/1Q6/p7/k7 b - - 0 1', null, ['Ở đây Vua đen hết nước đi mà không bị chiếu: hòa!', 'Đó là mẹo cứu ván của bên đen.'], { hl: ['a1', 'a2'] }), askQP, askQP, tapRunner, askQP]),
    lesson('s6', 'Bài 6', 'Hai Tượng chiếu hết', '✂️', [() => intro('Hai Tượng canh hai đường chéo cạnh nhau, dồn Vua đen vào góc.', '8/8/8/1B6/1B6/8/k7/2K5', 'b5c4 a2a1 b4c3', ['Vua trắng phải tới góc giúp.', 'Chỉ chiếu hết được khi Vua đen ở góc hoặc sát góc.']),
      kbb('kbb2', { hi: 0.5 }), kbb('kbb2'), kbb('kbb2', { lo: 0.4 }), kbb('kbb3'), kbb('kbb3'), kbb('kbb3')]),
    lesson('s7', 'Bài 7', 'Tượng và Mã chiếu hết', '🦄', [() => intro('Khó nhất trong các tàn cuộc cơ bản: Tượng và Mã cùng Vua chiếu hết!', '8/8/8/8/8/K7/3N4/k6B', 'd2b3 a1b1 h1e4', ['Chỉ chiếu hết được ở góc cùng màu ô với Tượng.', 'Nhiều kì thủ lớn cũng từng lúng túng ở đây!']),
      kbn('kbn2', { hi: 0.5 }), kbn('kbn2'), kbn('kbn2'), kbn('kbn3'), kbn('kbn3'), kbn('kbn3')]),
    lesson('s8', 'Ôn tập', 'Ôn tập: tàn cuộc khó', '🏆', [keepWin(), holdDraw(), askWrongBishop, kr('kr3'), rookBehind, askQP, kbb('kbb2'), kbn('kbn2')], { review: true }),
  ];

  // ==================== THẾ GIỚI 13: BẬC THẦY ====================
  // Tính trong đầu: quân trắng đi mấy nước (chỉ kể, bàn cờ đứng yên), rồi hỏi nó nhắm vào quân nào
  const viz = (n) => () => tryMake(() => {
    const t = U.pick(['N', 'N', 'B', 'R']), at = pickSq((s) => rank(s) <= 4);
    const pos = boardWith([], U.sample(['r', 'b', 'q', 'n', 'p'], 4));
    if (!pos || pos.b[sq(at)]) return null;
    pos.b[sq(at)] = t;
    if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
    let p = pos, i = sq(at); const path = [];
    for (let k = 0; k < n; k++) {
      const ms = C.pseudo(p, i).filter((m) => !m.cap && !path.includes(m.to) && m.to !== sq(at) && !C.attacked(C.make(p, m), m.to, 'b'));
      if (!ms.length) return null;
      const m = U.pick(ms); p = { ...C.make(p, m), turn: 'w' }; i = m.to; path.push(i);
    }
    const before = C.attacks(pos, sq(at)).filter((j) => isB(pos.b[j])), hit = C.attacks(p, i).filter((j) => isB(p.b[j]) && p.b[j] !== 'k');
    if (hit.length !== 1 || before.includes(hit[0]) || C.attacks(p, i).includes(C.kingOf(p, 'b'))) return null;
    const way = path.map((j, k) => (k ? 'rồi ' : 'tới ') + nm(j)).join(', ');
    return Q('tap', 'chess.viz', `Nghĩ trong đầu: ${N[t.toLowerCase()]} trắng đi ${way}. Lúc đó nó nhắm vào quân đen nào?`, { fen: C.fen(pos), hl: [at], answer: [nm(hit[0])], answerLabel: `${N[C.typeOf(p.b[hit[0]])]} đen ở ô ${nm(hit[0])}`, explain: `Từ ô ${nm(i)}, ${N[t.toLowerCase()]} nhìn thấy ô ${nm(hit[0])}.` });
  }, 4000);
  // Kể trước hai nước, hỏi nước chiếu hết tiếp theo
  const vizMate = (key, o = {}) => () => tryMake(() => {
    const t = take(key, o.lo, o.hi), l = line(t, t.rest[0]).map((x) => x[0]), pos = C.parse(t.fen);
    const cut = l.length - 3, p0 = l.slice(0, cut).reduce(go, pos), p1 = go(p0, l[cut]), p2 = go(p1, l[cut + 1]);
    const mates = C.allLegal(p2).filter((m) => C.isMate(C.make(p2, m)));
    if (mates.length !== 1) return null;
    const lab = (m) => `${N[C.typeOf(m.piece)]} ${nm(m.from)} tới ${nm(m.to)}`, good = lab(mates[0]);
    const other = U.shuffle(C.allLegal(p2).filter((m) => lab(m) !== good)).sort((a, b) => (C.inCheck(C.make(p2, b), 'b') ? 1 : 0) - (C.inCheck(C.make(p2, a), 'b') ? 1 : 0)).slice(0, 2).map(lab);
    if (other.length < 2) return null;
    return Q('ask', 'chess.viz', `Nghĩ trong đầu: ${say(p0, l[cut])}, ${say(p1, l[cut + 1])}. Rồi nước nào chiếu hết?`, { fen: C.fen(p0), options: U.shuffle([good, ...other]), answer: good, explain: 'Bé tính trước được như kì thủ thật rồi đó!' });
  }, 60);
  const game = (key, who, from, n, o = {}) => () => { const q = follow(L[key], 'chess.classic', o.prompt || `Bé là ${who}. Đi tiếp ${n > 1 ? n + ' nước' : 'nước hay nhất'} nhé!`, { from, n, ...o }); return q; };
  const cutTo = (key, k) => L[key].split(' ').slice(0, k).join(' ');
  const after = (key, k) => { let pos = C.parse(START_KQ); for (const u of L[key].split(' ').slice(0, k)) pos = go(pos, u); return C.fen(pos); };
  const W13 = [
    lesson('s1', 'Bài 1', 'Nhìn trong đầu', '👁️', [() => intro('Kì thủ giỏi nhìn được bàn cờ trong đầu, trước khi chạm vào quân.', '4k3/8/3r4/8/8/8/8/1N2K3', 'b1c3 e8f8 c3b5', ['Nghe thú cưng kể các nước đi, bàn cờ vẫn đứng yên.', 'Bé tưởng tượng quân đang ở đâu, rồi trả lời.']),
      viz(1), viz(1), viz(2), viz(2), viz(3), viz(3), vizMate('m2a', { hi: 0.4 })]),
    lesson('s2', 'Bài 2', 'Tính trước như bậc thầy', '🧠', [viz(2), vizMate('m2a', { hi: 0.4 }), vizMate('back2'), vizMate('m2a', { lo: 0.3 }), vizMate('rM2', { hi: 0.5 }), viz(3), vizMate('m2sac', { hi: 0.6 }), vizMate('m3')]),
    lesson('s3', 'Bài 3', 'Ván cờ ở nhà hát', '🎭', [() => intro('Paris, năm 1858. Morphy vừa xem hát vừa chơi cờ, và thắng ván này!', START_KQ, cutTo('opera', 17), ['Morphy ra quân thật nhanh, không phí nước nào.', 'Xem hết rồi bé đóng vai Morphy nhé!']),
      game('opera', 'Morphy', 6, 2), game('opera', 'Morphy', 10, 3), game('opera', 'Morphy', 16, 2, { prompt: 'Morphy đưa Tượng ra ghim Mã, rồi thí Mã. Bé đi nhé!' }), game('opera', 'Morphy', 22, 3, { prompt: 'Nhập thành để đưa Xe vào cuộc, rồi thí Xe!' }), game('opera', 'Morphy', 28, 3, { prompt: 'Đòn kết thúc: chiếu hết trong 3 nước, thí cả Hậu!', hold: 3500 })]),
    lesson('s4', 'Bài 4', 'Ván cờ bất tử', '🔥', [() => intro('Luân Đôn, năm 1851. Anderssen thí Tượng, hai Xe và Hậu, rồi chiếu hết!', after('battu', 32), L.battu.split(' ').slice(32).join(' '), ['Ván này được gọi là "Ván cờ bất tử".', 'Cuối ván, trắng chỉ còn ba quân nhỏ mà vẫn thắng.']),
      game('battu', 'Anderssen', 32, 1, { prompt: 'Mã nhảy vào giữa bàn. Bé là Anderssen, đi nhé!' }), game('battu', 'Anderssen', 34, 2, { prompt: 'Bỏ mặc hai Xe, đem quân tấn công Vua đen!' }), game('battu', 'Anderssen', 38, 1, { prompt: 'Vua tránh chiếu, và chuẩn bị đòn cuối!' }), game('battu', 'Anderssen', 40, 3, { prompt: 'Chiếu hết trong 3 nước, thí cả Hậu!', hold: 3500 })]),
    lesson('s5', 'Bài 5', 'Ván cờ thường xanh', '🌿', [() => intro('Berlin, năm 1852. Lại là Anderssen, với một đòn chiếu đôi tuyệt đẹp!', after('xanh', 36), L.xanh.split(' ').slice(36).join(' '), ['Trắng thí Xe, rồi thí cả Hậu.', 'Hai Tượng và một Tốt kết thúc ván cờ.']),
      game('xanh', 'Anderssen', 32, 2, { prompt: 'Thí Mã để mở cột e về phía Vua đen!' }), game('xanh', 'Anderssen', 36, 1, { prompt: 'Đưa Xe cuối cùng vào trận. Nước này rất nổi tiếng!' }), game('xanh', 'Anderssen', 38, 2, { prompt: 'Thí Xe, rồi thí Hậu!' }), game('xanh', 'Anderssen', 42, 3, { prompt: 'Chiếu đôi, rồi chiếu hết trong 3 nước!', hold: 3500 })]),
    lesson('s6', 'Bài 6', 'Những cuộc săn Vua', '🏹', [() => intro('Vienna, năm 1910. Réti thí Hậu rồi chiếu đôi, thắng chỉ sau 11 nước!', after('reti', 16), L.reti.split(' ').slice(16).join(' '), ['Chiếu đôi: hai quân cùng chiếu, Vua chỉ còn cách chạy.']),
      game('reti', 'Réti', 16, 3, { prompt: 'Bé là Réti: thí Hậu rồi chiếu hết trong 3 nước!', hold: 3500 }), () => intro('Luân Đôn, năm 1912. Edward Lasker săn Vua đen đi hết cả bàn cờ!', after('lasker', 20), L.lasker.split(' ').slice(20).join(' '), ['Vua đen bị đuổi từ g8 tới tận g1.', 'Nước cuối cùng, Vua trắng bước sang bên và chiếu hết!']),
      game('lasker', 'Lasker', 20, 2, { prompt: 'Thí Hậu ở h7, rồi chiếu đôi!' }), game('lasker', 'Lasker', 24, 3, { prompt: 'Đuổi Vua đen xuống nào!' }), game('lasker', 'Lasker', 30, 3, { prompt: 'Vua đen sắp hết đường. Kết thúc nhé!', hold: 3500 }), () => spotQ(U.pick(['carlsen', 'carlsen2']), 'chess.classic', 'Bé là Carlsen năm 2016: chiếu hết trong 2 nước!')]),
    lesson('s7', 'Thi', 'Thi lấy đai Bậc thầy', '👑', [m2s({ lo: 0.3 }), calc('w3', { lo: 0.4 }), keepWin({ lo: 0.3 }), quietQ({ lo: 0.4 }), viz(3), sacQ({ lo: 0.5 }), m3({ lo: 0.4 }), kbn('kbn2'), calc('w4', { lo: 0.3 }), m3({ lo: 0.5 })], { review: true }),
  ];

  App.Curriculum.chess.topics.push(
    { id: 't4', short: 'Thế giới 4', name: 'Đòn chiến thuật', icon: '🎯', idea: 'Đổi quân có lời, bắt đôi, ghim, xiên, tấn công mở.', stages: W4 },
    { id: 't6', short: 'Thế giới 5', name: 'Chiếu hết thật hay', icon: '🏁', idea: 'Các kiểu chiếu hết, chặn chiếu hết, chiếu hết 2 nước.', stages: W5 },
    { id: 't7', short: 'Thế giới 6', name: 'Tàn cuộc', icon: '🌅', idea: 'Khi nào hòa, Hậu hoặc Xe chiếu hết, đưa Tốt về đích.', stages: W6 },
    { id: 't8', short: 'Thế giới 7', name: 'Kì thủ nhí', icon: '🎓', idea: 'Ghi nước đi, mở đầu ván, nhìn ra ý bạn chơi, tìm nước hay nhất.', stages: W7 },
    { id: 't9', short: 'Thế giới 8', name: 'Đòn phối hợp', icon: '🧩', idea: 'Thí quân, kéo quân, nhốt quân, đòn 3–4 nước.', stages: W8 },
    { id: 't10', short: 'Thế giới 9', name: 'Chiếu hết nâng cao', icon: '💥', idea: 'Mã bịt đường, thí quân để chiếu hết, chiếu hết 3 nước.', stages: W9 },
    { id: 't11', short: 'Thế giới 10', name: 'Chiến lược', icon: '🗺️', idea: 'Tốt mạnh yếu, cột mở, tiền đồn, Tượng tốt xấu, an toàn của Vua.', stages: W10 },
    { id: 't12', short: 'Thế giới 11', name: 'Khai cuộc', icon: '📖', idea: 'Ý, Tây Ban Nha, Gambit Hậu, chống Sicilia, Pháp, Caro-Kann, bẫy khai cuộc.', stages: W11 },
    { id: 't13', short: 'Thế giới 12', name: 'Tàn cuộc khó', icon: '🏔️', idea: 'Hai Vua đối mặt, cầm hòa, tàn cuộc Xe, hai Tượng, Tượng và Mã.', stages: W12 },
    { id: 't14', short: 'Thế giới 13', name: 'Bậc thầy', icon: '👑', idea: 'Tính trong đầu, các ván cờ nổi tiếng, thi lấy đai Bậc thầy.', stages: W13 },
  );
  Object.assign(C.gen, { askCatch, tapRunner, catches });
})(typeof window !== 'undefined' ? window.App : globalThis.App);
