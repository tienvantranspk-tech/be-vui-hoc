/* Đảo Cờ Vua: học cờ theo kiểu "mỗi bài vài phút": giới thiệu ngắn → luyện ngay → báo đúng/sai tức thì.
   Mỗi chặng là một bài học khoảng 8 câu. Câu hỏi được tạo ngẫu nhiên mỗi lần chơi (thế cờ khác nhau),
   mọi thế cờ đều được bộ luật trong js/games/chess-core.js kiểm tra: có lời giải, số nước ít nhất, đáp án đúng.
   Thế giới 1: Làm quen quân cờ · Thế giới 2: Ăn quân và chiếu tướng · Sân đấu: đấu với thú cưng
   Thế giới 3: Sẵn sàng chơi ván thật (ra quân, nhập thành, bắt Tốt qua đường, bảo vệ quân, hai Xe leo thang)
   Thế giới 4–13 (đòn chiến thuật … bậc thầy): js/subjects/covua-nangcao.js, dùng chung các hàm ở C.kit cuối tệp này.
   Không tính vào điểm các môn; Góc phụ huynh › Theo môn › Cờ vua cho biết kết quả từng kỹ năng. */
(function (App) {
  'use strict';
  const C = App.Chess;
  const U = App.U;
  const N = C.NAME;
  const SQ = Array.from({ length: 64 }, (_, i) => C.nameOf(i));
  const X = (s) => s.charCodeAt(0) - 97;
  const Y = (s) => 8 - Number(s[1]);
  const rank = (s) => Number(s[1]);
  const dist = (a, b) => Math.max(Math.abs(X(a) - X(b)), Math.abs(Y(a) - Y(b)));
  const light = (s) => (X(s) + Y(s)) % 2 === 0;
  const pawnOk = (s) => rank(s) > 1 && rank(s) < 8;
  const inner = (s) => X(s) > 0 && X(s) < 7 && Y(s) > 0 && Y(s) < 7;
  const pickSq = (ok, used = {}) => { const list = SQ.filter((s) => !used[s] && ok(s)); return list.length ? U.pick(list) : null; };
  const clean = (t) => String(t).replace(/\p{Extended_Pictographic}|️/gu, '').replace(/\s+/g, ' ').trim();
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1';

  C.SKILLS = {
    'chess.name': 'Nhận biết quân cờ', 'chess.coord': 'Đọc tên ô cờ',
    'chess.move.r': 'Cách đi của Xe', 'chess.move.b': 'Cách đi của Tượng', 'chess.move.q': 'Cách đi của Hậu',
    'chess.move.k': 'Cách đi của Vua', 'chess.move.n': 'Cách đi của Mã', 'chess.move.p': 'Cách đi của Tốt',
    'chess.capture': 'Ăn quân', 'chess.value': 'Giá trị quân cờ', 'chess.safe': 'Tránh bị ăn quân',
    'chess.check': 'Chiếu tướng', 'chess.escape': 'Thoát chiếu', 'chess.mate': 'Chiếu hết',
    'chess.open': 'Ra quân đầu ván', 'chess.castle': 'Nhập thành', 'chess.ep': 'Bắt Tốt qua đường', 'chess.defend': 'Bảo vệ quân', 'chess.ladder': 'Chiếu hết bằng hai Xe',
  };

  // Một câu hỏi cờ vua
  const Q = (mode, skill, prompt, extra = {}) => ({
    type: 'chess', mode, skill, noStat: true, split: true, autoSpeak: true,
    prompt, speak: clean(extra.speakText || prompt), answer: mode, ...extra,
  });
  // Thử tạo nhiều lần cho tới khi được thế cờ đạt yêu cầu
  const tryMake = (fn, tries = 400) => { for (let k = 0; k < tries; k++) { const q = fn(); if (q) return q; } return null; };
  const W = (t) => t.toUpperCase();

  // ===== Giới thiệu =====
  const introPieces = () => Q('intro', 'chess.intro', 'Mỗi bên có 6 loại quân cờ. Chạm vào từng quân để nghe tên nhé!', {
    cards: ['K', 'Q', 'R', 'B', 'N', 'P'],
    notes: { k: '1 quân', q: '1 quân', r: '2 quân', b: '2 quân', n: '2 quân', p: '8 quân' },
    say: { k: 'Vua. Quân quan trọng nhất', q: 'Hậu. Quân mạnh nhất', r: 'Xe', b: 'Tượng', n: 'Mã', p: 'Tốt' },
    ok: 'Con nhớ rồi 👍',
  });
  const introStart = () => Q('intro', 'chess.intro', 'Đây là bàn cờ lúc bắt đầu ván. Quân trắng ở dưới, quân đen ở trên.', {
    fen: START,
    lines: ['Bàn cờ có 64 ô, ô sáng và ô tối xen kẽ nhau.', 'Hàng dưới cùng: Xe, Mã, Tượng, Hậu, Vua, Tượng, Mã, Xe.', 'Hàng thứ hai là 8 quân Tốt.', 'Bên trắng luôn được đi trước.'],
  });
  const MOVE_INTRO = {
    r: { at: 'd4', text: 'Xe đi thẳng: lên, xuống, sang trái, sang phải. Đi xa bao nhiêu cũng được.', lines: ['Chạm vào Xe để thấy các chấm xanh, rồi chạm vào một chấm để đi thử.', 'Xe không nhảy qua đầu quân khác được.'] },
    b: { at: 'd4', text: 'Tượng đi chéo, đi xa bao nhiêu cũng được.', lines: ['Tượng đứng ô sáng thì mãi mãi chỉ đi trên ô sáng.', 'Mỗi bên có 2 Tượng: một Tượng ô sáng, một Tượng ô tối.'] },
    q: { at: 'd4', text: 'Hậu là quân mạnh nhất: đi thẳng như Xe và đi chéo như Tượng.', lines: ['Hậu đi được 8 hướng, đi xa bao nhiêu cũng được.', 'Thử cho Hậu đi khắp bàn cờ nhé!'] },
    k: { at: 'e4', text: 'Vua đi 1 ô theo mọi hướng: lên, xuống, ngang và chéo.', lines: ['Vua là quân quan trọng nhất. Mất Vua là thua ván cờ!', 'Vì vậy Vua phải đi thật cẩn thận.'] },
    n: { at: 'd4', text: 'Mã đi hình chữ L: đi 2 ô thẳng rồi rẽ thêm 1 ô.', lines: ['Mã đứng ô sáng thì nhảy sang ô tối, và ngược lại.', 'Thử cho Mã nhảy vài lần nhé!'] },
    p: { at: 'e2', text: 'Tốt đi thẳng về phía trước, mỗi lần 1 ô. Nước đầu tiên được đi 2 ô.', lines: ['Tốt không bao giờ đi lùi.', 'Tốt đi tới hàng cuối cùng thì được phong thành Hậu!'] },
  };
  const introMove = (t) => {
    const m = MOVE_INTRO[t];
    return Q('intro', 'chess.intro', m.text, { fen: C.fenOf({ [m.at]: W(t) }), show: m.at, play: true, lines: m.lines });
  };
  const introKnightJump = () => Q('intro', 'chess.intro', 'Mã nhảy qua được đầu các quân đứng chắn. Thử cho Mã nhảy ra ngoài nhé!', {
    fen: C.fenOf({ b1: 'N', a2: 'P', b2: 'P', c2: 'P', d2: 'P', a1: 'R', c1: 'B' }), show: 'b1', only: 'b1', play: true,
    lines: ['Xe, Tượng, Hậu bị quân khác chắn đường thì phải dừng lại.', 'Riêng Mã thì nhảy qua được!'],
  });
  const introPawnCapture = () => Q('intro', 'chess.intro', 'Tốt đi thẳng nhưng ăn chéo: ăn quân đứng ở ô chéo ngay phía trước.', {
    fen: C.fenOf({ e4: 'P', e5: 'n', d5: 'p', f5: 'b' }), show: 'e4', only: 'e4', play: true,
    lines: ['Có quân chắn ngay trước mặt thì Tốt không đi thẳng được nữa.', 'Thử cho Tốt ăn một quân đen nhé!'],
  });

  // ===== Nhận biết quân cờ =====
  const tapStart = (t) => {
    const pos = C.parse(START);
    const ans = SQ.filter((s) => pos.b[C.sq(s)] === W(t));
    return Q('tap', 'chess.name', `Chạm vào một quân ${N[t]} trắng`, { fen: START, answer: ans, answerLabel: `quân ${N[t]} trắng (ô tô xanh)` });
  };
  const askName = () => tryMake(() => {
    const used = {}, pieces = {};
    const types = U.sample(['k', 'q', 'r', 'b', 'n', 'p'], 5);
    for (const t of types) {
      const s = pickSq(t === 'p' ? pawnOk : () => true, used);
      used[s] = 1;
      pieces[s] = U.chance(0.6) ? W(t) : t;
    }
    const target = U.pick(Object.keys(pieces));
    const t = C.typeOf(pieces[target]);
    const options = U.shuffle([t, ...U.sample(['k', 'q', 'r', 'b', 'n', 'p'].filter((x) => x !== t), 3)]).map((x) => N[x]);
    return Q('ask', 'chess.name', 'Quân được tô vàng tên là gì?', { fen: C.fenOf(pieces), hl: [target], options, answer: N[t] });
  });
  const askWhoFirst = () => Q('ask', 'chess.name', 'Lúc bắt đầu ván cờ, bên nào được đi trước?', {
    fen: START, options: ['Bên trắng', 'Bên đen'], answer: 'Bên trắng', explain: 'Bên trắng luôn đi trước, sau đó hai bên thay nhau đi.',
  });

  // ===== Tên các ô (tọa độ) =====
  const introCoord = () => Q('intro', 'chess.intro', 'Mỗi ô cờ có một cái tên: chữ cái trước, số sau. Ô vàng tên là e4.', {
    fen: '8/8/8/8/8/8/8/8 w - - 0 1', hl: ['e4'], dots: ['e1', 'e2', 'e3', 'a4', 'b4', 'c4', 'd4'],
    lines: ['Chữ cái a tới h nằm ở cạnh dưới bàn cờ.', 'Số 1 tới 8 nằm ở cạnh trái.', 'Từ chữ e đi lên, từ số 4 đi ngang: gặp nhau ở e4!'],
  });
  const tapSquare = (busy) => {
    const s = pickSq(() => true);
    const fen = busy ? U.pick([START, 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w - - 0 1']) : '8/8/8/8/8/8/8/8 w - - 0 1';
    return Q('tap', 'chess.coord', `Chạm vào ô ${s}`, { fen, squares: true, answer: [s], answerLabel: `ô ${s} (ô tô xanh)`, explain: `Từ chữ ${s[0]} đi lên, từ số ${s[1]} đi ngang.` });
  };
  const askSquare = () => {
    const s = pickSq((x) => x[0].charCodeAt(0) - 96 !== Number(x[1]));
    const swap = 'abcdefgh'[Number(s[1]) - 1] + (s.charCodeAt(0) - 96); // đọc nhầm chữ và số
    const other = [pickSq((x) => x[0] === s[0] && x !== s && x !== swap), pickSq((x) => x[1] === s[1] && x !== s && x !== swap)];
    const p = U.pick(['R', 'N', 'B', 'Q', 'K']);
    return Q('ask', 'chess.coord', `${N[p.toLowerCase()]} trắng đang đứng ở ô nào?`, { fen: C.fenOf({ [s]: p }), hl: [s], options: U.shuffle([s, swap, ...other]), answer: s, explain: `Nhìn xuống dưới thấy chữ ${s[0]}, nhìn sang trái thấy số ${s[1]}.` });
  };

  // ===== Ăn sao: một quân đi nhiều nước nhặt hết sao =====
  function genStars(t, n, o = {}) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = o.from || pickSq(o.inner ? inner : () => true);
      used[from] = 1;
      pieces[from] = W(t);
      for (const e of o.enemies || []) {
        const s = pickSq((x) => (e !== 'p' || pawnOk(x)) && dist(x, from) > 1, used);
        if (!s) return null;
        used[s] = 1;
        pieces[s] = e;
      }
      const fen = C.fenOf(pieces);
      const pos = C.parse(fen);
      if (o.guard && C.attacked(pos, C.sq(from), 'b')) return null;
      const stars = [];
      for (let j = 0; j < n; j++) {
        const s = pickSq((x) => (t !== 'b' || light(x) === light(from)) && (!o.guard || !C.attacked(pos, C.sq(x), 'b')) && (!o.near || dist(x, from) <= o.near),
          { ...used, ...Object.fromEntries(stars.map((x) => [x, 1])) });
        if (!s) return null;
        stars.push(s);
      }
      const max = o.max || n + 2;
      const par = C.starsPar({ fen, stars, guard: !!o.guard }, max); // tìm tới số nước tối đa là đủ
      if (par < (o.min || n) || par > max) return null;
      const what = n === 1 ? 'ngôi sao ⭐' : `hết ${n} ngôi sao ⭐`;
      return Q('stars', o.skill || 'chess.move.' + t, `Đi ${N[t]} nhặt ${what}${o.guard ? ', đừng để quân đen ăn mất nhé!' : ''}`, {
        fen, stars, guard: !!o.guard, showDanger: !!o.showDanger, par, tip: o.tip,
      });
    });
  }
  // Ăn sao với Tốt: thế cờ soạn theo từng ý (đi 2 ô, đi tiếp, ăn chéo, phong Hậu)
  function pawnStars(kind) {
    return tryMake(() => {
      const f = U.rand(1, 6), file = 'abcdefgh'[f];
      const side = 'abcdefgh'[f + U.pick([-1, 1])];
      let pieces, stars, tip;
      if (kind === 'double') { pieces = { [file + 2]: 'P' }; stars = [file + 4]; tip = 'Nước đầu tiên Tốt được đi 2 ô đó!'; }
      else if (kind === 'two') { pieces = { [file + 2]: 'P' }; stars = [file + 4, file + U.pick([5, 6])]; }
      else if (kind === 'capture') { pieces = { [file + 2]: 'P', [side + 3]: U.pick(['p', 'n', 'b']) }; stars = [side + U.pick([4, 5])]; tip = 'Muốn sang cột khác thì Tốt phải ăn chéo một quân đen.'; }
      else {
        pieces = { [file + 6]: 'P' };
        const q8 = file + 8;
        const target = pickSq((x) => x !== q8 && rank(x) <= 6 && (X(x) === f || Math.abs(X(x) - f) === 8 - rank(x)), pieces);
        if (!target) return null;
        stars = [q8, target];
        tip = 'Tốt tới hàng cuối thì thành Hậu, rồi đi tiếp bằng Hậu nhé!';
      }
      const fen = C.fenOf(pieces);
      const par = C.starsPar({ fen, stars }, 8);
      if (par < 1) return null;
      return Q('stars', 'chess.move.p', stars.length === 1 ? 'Đi Tốt nhặt ngôi sao ⭐' : `Đi Tốt nhặt hết ${stars.length} ngôi sao ⭐`, { fen, stars, par, tip });
    });
  }

  // ===== Chạm các ô ❓ quân đi tới được =====
  function genReach(t, o = {}) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = pickSq(t === 'p' ? (s) => rank(s) === 2 || rank(s) === 3 : inner);
      used[from] = 1;
      pieces[from] = W(t);
      for (let j = 0; j < (o.blockers || 0); j++) {
        const s = pickSq((x) => pawnOk(x) && dist(x, from) <= 2, used);
        if (!s) return null;
        used[s] = 1;
        pieces[s] = 'P';
      }
      for (const e of o.enemies || []) {
        const s = pickSq((x) => (e !== 'p' || pawnOk(x)) && dist(x, from) <= 2, used);
        if (!s) return null;
        used[s] = 1;
        pieces[s] = e;
      }
      const fen = C.fenOf(pieces);
      const pos = C.parse(fen);
      const reach = new Set(C.pseudo(pos, C.sq(from)).map((m) => C.nameOf(m.to)));
      const near = SQ.filter((s) => s !== from && dist(s, from) <= 3 && (!pos.b[C.sq(s)] || C.colorOf(pos.b[C.sq(s)]) === 'b'));
      const yes = near.filter((s) => reach.has(s)), no = near.filter((s) => !reach.has(s));
      if (!yes.length) return null;
      const ny = U.rand(1, Math.min(3, yes.length));
      if (no.length < 4 - ny) return null;
      const cands = U.shuffle([...U.sample(yes, ny), ...U.sample(no, 4 - ny)]);
      return Q('reach', 'chess.move.' + t, `${N[t]} trắng đi một nước tới được những ô ❓ nào? Chạm chọn rồi bấm Kiểm tra.`, {
        fen, show: from, cands, answer: cands.filter((s) => reach.has(s)).sort(), answerLabel: 'các ô có dấu ✔️ xanh',
        explain: o.blockers ? 'Quân đứng chắn đường thì phải dừng lại trước quân đó (trừ Mã).' : undefined,
      });
    });
  }

  // ===== Câu hỏi về cách đi =====
  const FACT = {
    r: ['Xe có đi chéo được không?', ['Có', 'Không'], 'Không', 'Xe chỉ đi thẳng: lên, xuống, sang ngang.'],
    q: ['Hậu đi được những hướng nào?', ['Chỉ đi thẳng', 'Chỉ đi chéo', 'Cả thẳng và chéo'], 'Cả thẳng và chéo', 'Hậu đi như Xe và Tượng gộp lại.'],
    k: ['Mỗi lần Vua đi được mấy ô?', ['1 ô', '2 ô', 'Xa bao nhiêu cũng được'], '1 ô', 'Vua đi 1 ô theo mọi hướng.'],
    n: ['Mã có nhảy qua đầu quân khác được không?', ['Có', 'Không'], 'Có', 'Mã là quân duy nhất nhảy qua được quân khác.'],
    p: ['Tốt có đi lùi được không?', ['Có', 'Không'], 'Không', 'Tốt chỉ đi về phía trước.'],
  };
  const askFact = (t) => {
    const [prompt, options, answer, explain] = FACT[t];
    const at = t === 'p' ? 'e4' : t === 'n' ? 'd4' : U.pick(['d4', 'e4', 'd5', 'e5']);
    const pieces = { [at]: W(t) };
    if (t === 'n') Object.assign(pieces, { c4: 'P', e4: 'P', d5: 'P', d3: 'P' });
    return Q('ask', 'chess.move.' + t, prompt, { fen: C.fenOf(pieces), show: at, options, answer, explain });
  };
  const askBishopColor = () => {
    const at = pickSq(inner);
    const same = U.chance(0.5);
    const star = pickSq((x) => x !== at && dist(x, at) >= 2 && light(x) === (same ? light(at) : !light(at)));
    return Q('ask', 'chess.move.b', 'Tượng trắng có đi tới được ô ⭐ không? (đi mấy nước cũng được)', {
      fen: C.fenOf({ [at]: 'B' }), stars: [star], options: ['Có', 'Không'], answer: same ? 'Có' : 'Không',
      explain: same ? 'Tượng và ⭐ cùng màu ô nên Tượng đi tới được.' : 'Tượng chỉ đi trên ô cùng màu. ⭐ nằm ở ô khác màu nên Tượng không bao giờ tới được.',
    });
  };
  // Đố vui: chỉ có các chấm xanh, đoán xem quân nào đi được như vậy
  const askMystery = () => {
    const t = U.pick(['r', 'b', 'q', 'k', 'n']);
    const at = pickSq(inner);
    const dots = C.pseudo(C.parse(C.fenOf({ [at]: W(t) })), C.sq(at)).map((m) => C.nameOf(m.to));
    const others = U.sample(['r', 'b', 'q', 'k', 'n'].filter((x) => x !== t), 2);
    return Q('ask', 'chess.move.' + t, 'Đố vui: quân nào đứng ở ô ❓ thì đi tới được đúng các chấm xanh?', {
      fen: '8/8/8/8/8/8/8/8 w - - 0 1', qmark: at, dots, pieces: true, options: U.shuffle([t, ...others]).map(W), answer: W(t),
      answerLabel: N[t], explain: MOVE_INTRO[t].text,
    });
  };

  // ===== Thế giới 2: ăn quân =====
  const BLACK = ['p', 'n', 'b', 'r', 'q'];
  function scatter(pieces, used, types, ok = () => true) {
    for (const e of types) {
      const s = pickSq((x) => (e !== 'p' || pawnOk(x)) && ok(x), used);
      if (!s) return false;
      used[s] = 1;
      pieces[s] = e;
    }
    return true;
  }
  function genCapture(t, o = {}) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = pickSq(t === 'p' ? (s) => rank(s) >= 2 && rank(s) <= 5 : () => true);
      used[from] = 1;
      pieces[from] = W(t);
      if (!scatter(pieces, used, Array.from({ length: 3 }, () => U.pick(BLACK)), (x) => dist(x, from) <= 4)) return null;
      const fen = C.fenOf(pieces);
      const caps = C.pseudo(C.parse(fen), C.sq(from)).filter((m) => m.cap);
      if (caps.length !== 1) return null;
      const v = caps[0];
      if (o.tap) {
        return Q('tap', 'chess.capture', `${N[t]} trắng ăn được quân đen nào? Chạm vào quân đó.`, {
          fen, hl: [from], answer: [C.nameOf(v.to)], answerLabel: `${N[C.typeOf(v.cap)]} đen (ô tô xanh)`,
        });
      }
      return Q('move', 'chess.capture', `Đi ${N[t]} trắng ăn một quân đen nhé!`, { fen, goal: 'capture', only: from, answerLabel: `${N[t]} ăn ${N[C.typeOf(v.cap)]}` });
    });
  }
  function genBest(t) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = pickSq(inner);
      used[from] = 1;
      pieces[from] = W(t);
      if (!scatter(pieces, used, U.sample(BLACK, 3), (x) => dist(x, from) <= 4)) return null;
      const fen = C.fenOf(pieces);
      const caps = C.pseudo(C.parse(fen), C.sq(from)).filter((m) => m.cap);
      if (caps.length !== 2) return null;
      const [a, b] = caps.map((m) => C.VALUE[C.typeOf(m.cap)]);
      if (a === b) return null;
      const best = a > b ? caps[0] : caps[1];
      return Q('move', 'chess.value', `${N[t]} trắng ăn được hai quân. Ăn quân quý hơn nhé!`, {
        fen, goal: 'best', only: from, answerLabel: `${N[t]} ăn ${N[C.typeOf(best.cap)]}`,
        explain: `${N[C.typeOf(caps[0].cap)]} = ${a} điểm, ${N[C.typeOf(caps[1].cap)]} = ${b} điểm.`,
      });
    });
  }
  const introValues = () => Q('intro', 'chess.intro', 'Mỗi quân cờ có giá trị khác nhau. Quân càng quý thì càng phải giữ cẩn thận!', {
    cards: ['P', 'N', 'B', 'R', 'Q', 'K'],
    notes: { p: '1 điểm', n: '3 điểm', b: '3 điểm', r: '5 điểm', q: '9 điểm', k: 'vô giá' },
    say: { p: 'Tốt: 1 điểm', n: 'Mã: 3 điểm', b: 'Tượng: 3 điểm', r: 'Xe: 5 điểm', q: 'Hậu: 9 điểm', k: 'Vua: vô giá, mất Vua là thua' },
    ok: 'Con nhớ rồi 👍',
  });
  const askValue = () => {
    const [a, b] = U.sample([['p', 'n'], ['p', 'r'], ['n', 'r'], ['b', 'r'], ['r', 'q'], ['n', 'q'], ['p', 'q'], ['p', 'b']], 1)[0];
    const hi = C.VALUE[a] > C.VALUE[b] ? a : b;
    return Q('ask', 'chess.value', 'Quân nào quý hơn?', {
      pieces: true, options: U.shuffle([W(a), W(b)]), answer: W(hi), answerLabel: N[hi],
      explain: `${N[a]} = ${C.VALUE[a]} điểm, ${N[b]} = ${C.VALUE[b]} điểm.`,
    });
  };
  const askPoints = () => {
    const t = U.pick(['p', 'n', 'r', 'q']);
    return Q('ask', 'chess.value', `${N[t]} bằng mấy điểm?`, {
      fen: C.fenOf({ d4: W(t) }), hl: ['d4'], options: ['1', '3', '5', '9'], answer: String(C.VALUE[t]),
      explain: 'Tốt 1 · Mã 3 · Tượng 3 · Xe 5 · Hậu 9.',
    });
  };

  // ===== Đừng để bị ăn =====
  const introGuard = () => Q('intro', 'chess.intro', 'Ô màu đỏ là ô quân đen đang canh. Quân của bé đi vào đó là bị ăn mất!', {
    fen: C.fenOf({ b2: 'R', d6: 'p', f5: 'n' }), danger: true, play: true, only: 'b2', show: 'b2',
    lines: ['Tốt đen canh hai ô chéo phía trước nó (phía dưới bàn cờ).', 'Mã đen canh các ô hình chữ L.', 'Thử cho Xe đi tới những ô không có màu đỏ nhé.'],
  });
  function genSafe(t) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = pickSq(inner);
      used[from] = 1;
      pieces[from] = W(t);
      if (!scatter(pieces, used, [U.pick(['n', 'b', 'r']), U.pick(['n', 'b', 'r']), 'p'], (x) => dist(x, from) <= 4)) return null;
      const fen = C.fenOf(pieces);
      const caps = C.solutions(fen, 'capture', null, from);
      const safe = C.solutions(fen, 'safe', null, from);
      if (caps.length !== 2 || safe.length !== 1) return null;
      return Q('move', 'chess.safe', `${N[t]} trắng ăn quân nào mà không bị ăn lại?`, {
        fen, goal: 'safe', only: from, answerLabel: `${N[t]} ăn ${N[C.typeOf(safe[0].cap)]}`,
        explain: 'Quân đen kia đang được một quân đen khác canh. Ăn nó là bị ăn lại ngay.',
      });
    });
  }

  // ===== Chiếu tướng, thoát chiếu, chiếu hết (có hai Vua) =====
  const posOf = (pieces, turn) => C.parse(C.fenOf(pieces, turn));
  const introCheck = () => Q('intro', 'chess.intro', 'Khi một quân tấn công Vua đối phương, đó là chiếu tướng (gọi tắt là chiếu).', {
    fen: '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', hl: ['e1'],
    lines: ['Xe trắng đang nhìn thẳng vào Vua đen: Vua đen bị chiếu (ô đỏ).', 'Bị chiếu thì nước tiếp theo bắt buộc phải cứu Vua.'],
  });
  function genCheck(t) {
    return tryMake(() => {
      const used = {}, pieces = {};
      const from = pickSq(() => true);
      used[from] = 1;
      pieces[from] = W(t);
      const wk = pickSq(() => true, used); used[wk] = 1; pieces[wk] = 'K';
      const bk = pickSq((x) => dist(x, wk) > 1, used); used[bk] = 1; pieces[bk] = 'k';
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
      const fen = C.fen(pos);
      const sols = C.solutions(fen, 'check', null, from);
      if (sols.length < 1 || sols.length > 3) return null;
      return Q('move', 'chess.check', `Đi ${N[t]} trắng chiếu Vua đen nhé!`, { fen, goal: 'check', only: from, answerLabel: `${N[t]} đi tới ô ${C.nameOf(sols[0].to)}` });
    });
  }
  function askIsCheck() {
    const want = U.chance(0.5);
    return tryMake(() => {
      const used = {}, pieces = {};
      const bk = pickSq(() => true, used); used[bk] = 1; pieces[bk] = 'k';
      const wk = pickSq((x) => dist(x, bk) > 1, used); used[wk] = 1; pieces[wk] = 'K';
      if (!scatter(pieces, used, U.sample(['Q', 'R', 'B', 'N'], U.rand(1, 2)), (x) => dist(x, bk) <= 4)) return null;
      const pos = posOf(pieces, 'b');
      if (!C.sane(pos) || C.inCheck(pos, 'b') !== want) return null;
      const who = want ? C.attackers(pos, C.sq(bk), 'w')[0] : -1;
      return Q('ask', 'chess.check', 'Vua đen có đang bị chiếu không?', {
        fen: C.fen(pos), hl: [bk], options: ['Có', 'Không'], answer: want ? 'Có' : 'Không', noCheckMark: true,
        explain: want ? `${N[C.typeOf(pos.b[who])]} trắng đang tấn công Vua đen.` : 'Không có quân trắng nào tấn công Vua đen.',
      });
    });
  }
  function tapWhoChecks() {
    return tryMake(() => {
      const used = {}, pieces = {};
      const wk = pickSq(() => true, used); used[wk] = 1; pieces[wk] = 'K';
      const bk = pickSq((x) => dist(x, wk) > 1, used); used[bk] = 1; pieces[bk] = 'k';
      if (!scatter(pieces, used, U.sample(['q', 'r', 'b', 'n'], 3), (x) => dist(x, wk) <= 4)) return null;
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos)) return null;
      const att = C.attackers(pos, C.sq(wk), 'b');
      if (att.length !== 1) return null;
      return Q('tap', 'chess.check', 'Vua trắng đang bị chiếu! Chạm vào quân đen đang chiếu Vua.', {
        fen: C.fen(pos), answer: [C.nameOf(att[0])], answerLabel: `${N[C.typeOf(pos.b[att[0]])]} đen (ô tô xanh)`,
      });
    });
  }
  const introEscape = () => Q('intro', 'chess.intro', 'Bị chiếu thì có 3 cách thoát: chạy Vua, ăn quân đang chiếu, hoặc chặn đường chiếu.', {
    fen: 'k3r3/8/8/8/8/8/3B4/4K3 w - - 0 1', hl: ['e8'],
    lines: ['🏃 Chạy: đưa Vua sang ô không bị tấn công.', '🍽️ Ăn: ăn luôn quân đang chiếu.', '🧱 Chặn: đưa một quân vào giữa Vua và quân đang chiếu.', 'Ở đây Tượng trắng chặn được ở ô e3.'],
  });
  // Vua trắng bị chiếu; kind: king (chỉ chạy được) · capture (ăn quân chiếu) · block (chặn đường)
  function genEscape(kind) {
    const PROMPT = {
      king: 'Vua trắng đang bị chiếu! Chạy Vua tới ô an toàn nhé.',
      capture: 'Vua trắng đang bị chiếu! Ăn quân đang chiếu Vua nhé.',
      block: 'Vua trắng đang bị chiếu! Đưa một quân trắng ra chặn đường chiếu nhé.',
    };
    const GOAL = { king: 'escapeKing', capture: 'escapeCapture', block: 'escapeBlock' };
    return tryMake(() => {
      const used = {}, pieces = {};
      const wk = pickSq(() => true, used); used[wk] = 1; pieces[wk] = 'K';
      const bk = pickSq((x) => dist(x, wk) > 2, used); used[bk] = 1; pieces[bk] = 'k';
      const checker = kind === 'capture' ? U.pick(['n', 'b', 'r', 'q']) : U.pick(['r', 'b', 'q']);
      const cs = pickSq((x) => (kind === 'capture' ? dist(x, wk) <= 3 : dist(x, wk) >= 3), used);
      if (!cs) return null;
      used[cs] = 1; pieces[cs] = checker;
      if (kind !== 'king' && !scatter(pieces, used, [U.pick(['R', 'B', 'N', 'Q'])], (x) => dist(x, wk) <= 4)) return null;
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos) || !C.inCheck(pos, 'w') || C.attackers(pos, C.sq(wk), 'b').length !== 1 || C.isMate(pos)) return null;
      const fen = C.fen(pos);
      const sols = C.solutions(fen, GOAL[kind]);
      if (!sols.length) return null;
      if (kind === 'capture' && !sols.some((m) => C.typeOf(m.piece) !== 'k')) return null;
      if (kind === 'block' && C.solutions(fen, 'escapeCapture').length) return null;
      if (kind === 'king' && C.allLegal(pos).length < 2) return null;
      const s = sols.find((m) => C.typeOf(m.piece) !== 'k') || sols[0];
      return Q('move', 'chess.escape', PROMPT[kind], {
        fen, goal: GOAL[kind], hl: [cs],
        answerLabel: kind === 'king' ? `Vua đi tới ô ${C.nameOf(s.to)}` : `${N[C.typeOf(s.piece)]} đi tới ô ${C.nameOf(s.to)}`,
      });
    });
  }
  // Xoay / lật bàn cờ (chỉ dùng cho thế cờ không có Tốt)
  function turn(pieces, k, flip) {
    const out = {};
    for (const [s, p] of Object.entries(pieces)) {
      let x = X(s), y = Y(s);
      for (let i = 0; i < k; i++) [x, y] = [7 - y, x];
      if (flip) x = 7 - x;
      out[C.nameOf(y * 8 + x)] = p;
    }
    return out;
  }
  // Chiếu hết sau một nước: kind back (Xe/Hậu ở hàng cuối) · queen (Hậu có Vua hỗ trợ) · rooks (hai Xe)
  function genMate(kind = U.pick(['back', 'queen', 'rooks'])) {
    return tryMake(() => {
      let pieces = {};
      const kx = U.rand(0, 7);
      const at = (x, y) => C.nameOf(y * 8 + x);
      pieces[at(kx, 0)] = 'k';
      if (kind === 'back') {
        for (let dx = -1; dx <= 1; dx++) if (kx + dx >= 0 && kx + dx < 8) pieces[at(kx + dx, 1)] = 'p';
        pieces[at(U.rand(0, 7), U.rand(2, 7))] = U.pick(['R', 'R', 'Q']);
        pieces[at(U.rand(0, 7), 7)] = 'K';
      } else if (kind === 'queen') {
        pieces[at(U.clamp(kx + U.rand(-1, 1), 0, 7), 2)] = 'K';
        pieces[at(U.rand(0, 7), U.rand(1, 7))] = 'Q';
      } else {
        let x = U.rand(0, 7);
        while (Math.abs(x - kx) < 2) x = U.rand(0, 7);
        pieces[at(x, 1)] = 'R';
        pieces[at(U.rand(0, 7), U.rand(3, 7))] = 'R';
        pieces[at(U.rand(0, 7), U.rand(4, 7))] = 'K';
      }
      if (kind !== 'back') pieces = turn(pieces, U.rand(0, 3), U.chance(0.5));
      const pos = posOf(pieces, 'w');
      if (!C.sane(pos) || C.inCheck(pos, 'b') || C.inCheck(pos, 'w')) return null;
      const fen = C.fen(pos);
      const sols = C.solutions(fen, 'mate');
      if (sols.length < 1 || sols.length > 2) return null;
      const m = sols[0];
      return Q('move', 'chess.mate', 'Đi một nước chiếu hết Vua đen!', { fen, goal: 'mate', answerLabel: `${N[C.typeOf(m.piece)]} đi tới ô ${C.nameOf(m.to)}`, mateMove: C.uci(m), hold: 3400 });
    });
  }
  const introMate = () => Q('intro', 'chess.intro', 'Chiếu hết là khi Vua bị chiếu mà không còn cách nào thoát. Ai chiếu hết đối phương là thắng!', {
    fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', hl: ['a8'],
    lines: ['Xe trắng chiếu Vua đen ở hàng cuối.', 'Vua đen không chạy được (ba Tốt đen chắn), không ăn được Xe, không chặn được.', '→ Chiếu hết! Bên trắng thắng. 🏆'],
  });
  function askIsMate() {
    const want = U.chance(0.5);
    return tryMake(() => {
      const q = genMate();
      if (!q) return null;
      const pos = C.parse(q.fen);
      let m;
      if (want) m = C.find(pos, q.mateMove);
      else {
        const checks = C.solutions(q.fen, 'check').filter((x) => !C.isMate(C.make(pos, x)) && !x.cap);
        if (!checks.length) return null;
        m = U.pick(checks);
      }
      const next = C.make(pos, m);
      return Q('ask', 'chess.mate', 'Vua đen đang bị chiếu. Đây có phải là chiếu hết không?', {
        fen: C.fen(next), hl: [C.nameOf(m.to)], options: ['Có', 'Không'], answer: want ? 'Có' : 'Không',
        explain: want ? 'Vua đen không chạy, không ăn, không chặn được: chiếu hết!' : 'Vua đen vẫn còn cách thoát nên chưa phải chiếu hết.',
      });
    });
  }

  // ===== Bài học (chặng) =====
  // Mỗi bài: danh sách hàm tạo câu theo đúng thứ tự (giới thiệu trước, luyện sau, khó dần)
  const lesson = (id, short, name, icon, steps, extra = {}) => ({
    id, short, name, icon, ...extra,
    plan: [[null, steps.length]], // để bản đồ đếm số câu
    make() { return steps.map((f) => f()).filter(Boolean); },
  });
  const rnd = (...fs) => () => U.pick(fs)();
  const T5 = ['r', 'b', 'q', 'k', 'n'];

  const W1 = [
    lesson('s1', 'Bài 1', 'Các quân cờ', '👋', [introPieces, introStart, () => tapStart('r'), () => tapStart('n'), askName, () => tapStart(U.pick(['b', 'q', 'k'])), askName, askWhoFirst]),
    lesson('s9', 'Bài 2', 'Tên các ô', '🗺️', [introCoord, () => tapSquare(), askSquare, () => tapSquare(), askSquare, () => tapSquare(true), askSquare, () => tapSquare(true)]), // thêm sau nên mã là s9, đứng thứ hai
    lesson('s2', 'Bài 3', 'Xe đi thẳng', '🏰', [() => introMove('r'), () => genReach('r'), () => genStars('r', 1, { min: 1, max: 1 }), () => genStars('r', 2, { min: 2, max: 3 }),
      () => genReach('r', { blockers: 2 }), () => askFact('r'), () => genStars('r', 3, { min: 3, max: 4 }), () => genStars('r', 3, { min: 4, max: 5 })]),
    lesson('s3', 'Bài 4', 'Tượng đi chéo', '↗️', [() => introMove('b'), () => genReach('b'), () => genStars('b', 1, { min: 1, max: 1 }), () => genStars('b', 2, { min: 2, max: 3 }),
      askBishopColor, () => genReach('b', { blockers: 2 }), () => genStars('b', 3, { min: 3, max: 4 }), () => genStars('b', 3, { min: 4, max: 5 })]),
    lesson('s4', 'Bài 5', 'Hậu mạnh nhất', '👸', [() => introMove('q'), () => genReach('q'), () => genStars('q', 2, { min: 2, max: 2 }), () => askFact('q'),
      () => genStars('q', 3, { min: 3, max: 3 }), () => genReach('q', { blockers: 2 }), () => genStars('q', 4, { min: 3, max: 4 }), () => genStars('q', 3, { min: 3, max: 4 })]),
    lesson('s5', 'Bài 6', 'Vua đi từng ô', '🤴', [() => introMove('k'), () => genReach('k'), () => genStars('k', 1, { min: 2, max: 3 }), () => askFact('k'),
      () => genStars('k', 2, { near: 3, min: 3, max: 4 }), () => genReach('k'), () => genStars('k', 3, { near: 3, min: 4, max: 6 }), () => genStars('k', 2, { near: 4, min: 4, max: 6 })]),
    lesson('s6', 'Bài 7', 'Mã nhảy chữ L', '🐴', [() => introMove('n'), introKnightJump, () => genReach('n'), () => genStars('n', 1, { min: 1, max: 1 }),
      () => askFact('n'), () => genStars('n', 1, { min: 2, max: 2 }), () => genReach('n', { blockers: 3 }), () => genStars('n', 2, { near: 3, min: 3, max: 4 })]),
    lesson('s7', 'Bài 8', 'Tốt tiến lên', '♟️', [() => introMove('p'), () => pawnStars('double'), introPawnCapture, () => genReach('p', { enemies: ['p', 'n'] }),
      () => pawnStars('two'), () => askFact('p'), () => pawnStars('capture'), () => pawnStars('promote')]),
    lesson('s8', 'Ôn tập', 'Ôn tập: các quân cờ', '🏆', [askName, () => genStars(U.pick(T5), 2, { min: 2, max: 4 }), askMystery, () => genReach(U.pick(T5), { blockers: 1 }),
      () => genStars(U.pick(['r', 'q', 'n']), 3, { min: 3, max: 5 }), askMystery, () => pawnStars(U.pick(['capture', 'promote'])), () => genStars(U.pick(['b', 'k', 'n']), 2, { min: 2, max: 4, near: 4 })], { review: true }),
  ];
  const G = (t, n, enemies, o = {}) => () => genStars(t, n, { guard: true, enemies, skill: 'chess.safe', ...o });
  const W2 = [
    lesson('s1', 'Bài 1', 'Ăn quân', '🍽️', [
      () => Q('intro', 'chess.intro', 'Đi quân của mình vào ô có quân đen là ăn quân đó. Quân bị ăn phải ra khỏi bàn cờ.', {
        fen: C.fenOf({ d4: 'R', d7: 'p', g4: 'n', b2: 'b' }), show: 'd4', only: 'd4', play: true,
        lines: ['Chấm có vòng tròn là chỗ ăn được quân.', 'Thử cho Xe ăn hết các quân đen nhé!'] }),
      () => genCapture('r'), () => genCapture('b'), () => genCapture('n', { tap: true }), () => genCapture('n'), () => genCapture('q'), () => genCapture('p'), () => genCapture(U.pick(['b', 'n']), { tap: true })]),
    lesson('s2', 'Bài 2', 'Quân nào quý hơn?', '💎', [introValues, askValue, askPoints, () => genBest('r'), askValue, () => genBest('n'), askPoints, () => genBest('q')]),
    lesson('s3', 'Bài 3', 'Đừng để bị ăn', '🛡️', [introGuard, G('r', 2, ['p', 'p'], { showDanger: true, min: 2, max: 4 }), G('n', 2, ['p'], { showDanger: true, near: 3, min: 2, max: 4 }),
      () => genSafe('r'), G('q', 3, ['n', 'p'], { min: 3, max: 5 }), () => genSafe('b'), G('k', 2, ['p', 'p'], { showDanger: true, near: 3, min: 3, max: 5 }), () => genSafe('q')]),
    lesson('s4', 'Bài 4', 'Chiếu tướng', '⚡', [introCheck, askIsCheck, () => genCheck('r'), askIsCheck, () => genCheck('b'), tapWhoChecks, () => genCheck('n'), () => genCheck('q')]),
    lesson('s5', 'Bài 5', 'Thoát chiếu', '🏃', [introEscape, () => genEscape('king'), () => genEscape('capture'), tapWhoChecks, () => genEscape('block'), () => genEscape('king'), () => genEscape('capture'), () => genEscape('block')]),
    lesson('s6', 'Bài 6', 'Chiếu hết', '🏁', [introMate, askIsMate, () => genMate('back'), () => genMate('queen'), askIsMate, () => genMate('back'), () => genMate('rooks'), () => genMate('queen')]),
    lesson('s7', 'Ôn tập', 'Ôn tập: ăn quân và chiếu', '🏆', [() => genCapture(U.pick(['r', 'b', 'n', 'q'])), () => genBest(U.pick(['r', 'q', 'n'])), () => genSafe(U.pick(['r', 'b', 'q'])),
      () => genCheck(U.pick(['r', 'b', 'n', 'q'])), rnd(() => genEscape('king'), () => genEscape('capture'), () => genEscape('block')), askIsMate, () => genMate(), () => genMate()], { review: true }),
  ];

  // ===== Thế giới 3: Sẵn sàng chơi ván cờ thật =====
  // Bài nối giữa các bài ít quân và ván cờ đủ 32 quân: ra quân, nhập thành, bắt Tốt qua đường, bảo vệ quân, hai Xe leo thang
  const START_KQ = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  // Các nước mở đầu quen thuộc (số nước chẵn: luôn tới lượt trắng)
  const OPENINGS = [
    'e2e4 e7e5', 'd2d4 d7d5', 'e2e4 c7c5', 'e2e4 e7e6', 'c2c4 e7e5', 'e2e4 c7c6', 'g1f3 d7d5', 'b1c3 e7e5',
    'e2e4 e7e5 g1f3 b8c6', 'd2d4 d7d5 c2c4 e7e6', 'd2d4 g8f6 c2c4 e7e6', 'e2e4 e7e6 d2d4 d7d5',
    'e2e4 e7e5 b1c3 g8f6', 'd2d4 d7d5 g1f3 g8f6', 'e2e4 c7c6 d2d4 d7d5', 'e2e4 d7d6 d2d4 g8f6',
    'e2e4 e7e5 f1c4 f8c5', 'd2d4 d7d5 c1f4 c8f5', 'e2e4 c7c5 g1f3 d7d6', 'e2e4 e7e5 g1f3 d7d6',
  ];
  // Thế cờ đã sẵn sàng nhập thành (đường giữa Vua và Xe đã trống)
  const CASTLE_LINES = [
    'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6', 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6', 'd2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 f8d6',
    'e2e4 c7c5 g1f3 d7d6 f1e2 g8f6', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', 'd2d4 g8f6 g1f3 e7e6 g2g3 d7d5 f1g2 f8e7',
    'd2d4 d7d5 b1c3 g8f6 c1f4 e7e6 d1d2 f8e7', 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 d1d2 e8g8',
  ];
  const playLine = (line, fen = START_KQ) => {
    let pos = C.parse(fen);
    for (const u of line.split(' ').filter(Boolean)) { const m = C.find(pos, u); if (!m) return null; pos = C.make(pos, m); }
    return pos;
  };
  const opening = (ok = () => true) => { for (const l of U.shuffle(OPENINGS)) { const p = playLine(l); if (p && ok(p)) return p; } return null; };
  const safeAt = (pos, m) => !C.attacked(C.make(pos, m), m.to, 'b');
  const names = (ms) => [...new Set(ms.map((m) => C.nameOf(m.to)))].join(' hoặc ');
  const MINOR_HOME = ['b1', 'g1', 'c1', 'f1'].map(C.sq);

  // ---- Bài 1: Ra quân đầu ván ----
  const introOpening = () => Q('intro', 'chess.intro', 'Đầu ván cờ, bé nhớ ba việc này để có thế cờ thật mạnh nhé!', {
    fen: START_KQ, hl: ['d2', 'e2', 'b1', 'c1', 'f1', 'g1'],
    lines: ['1️⃣ Đi Tốt ở giữa bàn (cột d, cột e) để chiếm giữa.', '2️⃣ Đưa Mã, Tượng (ô vàng) ra khỏi hàng cuối.', '3️⃣ Nhập thành để Vua trốn vào góc an toàn (bài sau).', '⚠️ Đừng đi Hậu ra quá sớm: quân đen đuổi Hậu là bé mất lượt.'],
  });
  const moveCenter = () => tryMake(() => {
    const pos = playLine(U.pick(['', '', 'g1f3 g8f6', 'b1c3 b8c6', 'g1f3 g7g6', 'g1f3 d7d6']));
    const ok = ['e2e4', 'd2d4'].map((u) => C.find(pos, u)).filter((m) => m && safeAt(pos, m));
    if (!ok.length) return null;
    return Q('move', 'chess.open', 'Đi một Tốt ở giữa (cột d hoặc cột e) lên 2 ô để chiếm giữa bàn nhé!', {
      fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), answerLabel: `Tốt tới ô ${names(ok)}`,
      miss: 'Tốt ở giữa là Tốt cột d và cột e. Cho nó tiến 2 ô nhé!',
    });
  });
  const askOpening = () => Q('ask', 'chess.open', 'Đầu ván cờ, việc nào nên làm?', {
    fen: START_KQ, options: U.shuffle(['Đưa Mã, Tượng ra', 'Đi Hậu ra thật sớm', 'Đi Tốt ở mép bàn']), answer: 'Đưa Mã, Tượng ra',
    explain: 'Đầu ván: chiếm giữa bằng Tốt, đưa Mã và Tượng ra, rồi nhập thành.',
  });
  const moveKnight = () => tryMake(() => {
    const pos = U.chance(0.3) ? C.parse(START_KQ) : opening();
    const ms = C.allLegal(pos).filter((m) => C.typeOf(m.piece) === 'n' && MINOR_HOME.includes(m.from));
    const ok = ms.filter((m) => ['c3', 'f3'].includes(C.nameOf(m.to)) && safeAt(pos, m));
    if (!ok.length || ok.length === ms.length) return null;
    return Q('move', 'chess.open', 'Đưa một Mã ra ô nhìn vào giữa bàn nhé!', {
      fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), answerLabel: `Mã tới ô ${names(ok)}`,
      miss: 'Mã ở ô c3 hoặc f3 nhìn được vào giữa bàn. Mã đứng ở mép bàn thì yếu lắm!',
    });
  });
  const moveBishop = () => tryMake(() => {
    const pos = opening();
    const ms = C.allLegal(pos).filter((m) => C.typeOf(m.piece) === 'b' && MINOR_HOME.includes(m.from));
    const ok = ms.filter((m) => safeAt(pos, m));
    if (!ok.length || ok.length === ms.length) return null;
    return Q('move', 'chess.open', 'Đưa một Tượng ra ô an toàn, không để quân đen ăn nhé!', {
      fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), answerLabel: `Tượng tới ô ${names(ok.slice(0, 3))}`,
      miss: 'Lần này bé đưa Tượng ra nhé! Tượng đi chéo.',
    });
  });
  const tapHome = () => tryMake(() => {
    const pos = opening();
    const home = MINOR_HOME.filter((i) => pos.b[i] && 'NB'.includes(pos.b[i]));
    const free = home.filter((i) => C.legal(pos, i).length);
    const stuck = home.filter((i) => !C.legal(pos, i).length);
    if (!free.length || !stuck.length) return null;
    const s = stuck[0];
    return Q('tap', 'chess.open', 'Chạm vào một quân Mã hoặc Tượng còn ở hàng cuối mà ra được ngay.', {
      fen: C.fen(pos), answer: free.map(C.nameOf), answerLabel: `${free.map((i) => `${N[C.typeOf(pos.b[i])]} ${C.nameOf(i)}`).join(', ')} (ô tô xanh)`,
      explain: `${N[C.typeOf(pos.b[s])]} ${C.nameOf(s)} đang bị quân trắng chắn đường${{ c1: '. Đi Tốt d2 lên thì Tượng mới ra được', f1: '. Đi Tốt e2 lên thì Tượng mới ra được' }[C.nameOf(s)] || ''}.`,
    });
  });
  const askQueenEarly = () => {
    const pos = playLine(U.pick(['e2e4 e7e5 d1h5 g8f6', 'e2e4 e7e5 d1g4 d7d5', 'd2d4 d7d5 d1d3 c8f5', 'e2e4 b8c6 d1f3 c6d4']));
    const q = pos.b.indexOf('Q');
    const hunter = C.attackers(pos, q, 'b')[0];
    return Q('ask', 'chess.open', `Hậu trắng ra quá sớm và bị ${N[C.typeOf(pos.b[hunter])]} đen đuổi (ô vàng). Bây giờ bé phải làm gì?`, {
      fen: C.fen(pos), hl: [C.nameOf(q), C.nameOf(hunter)], options: ['Chạy Hậu đi chỗ khác', 'Đưa Mã ra tiếp'], answer: 'Chạy Hậu đi chỗ khác',
      explain: 'Hậu quý nhất nên phải chạy, thế là mất một lượt ra quân. Vì vậy đầu ván đừng đi Hậu ra sớm.',
    });
  };
  const moveDevelop = () => tryMake(() => {
    const pos = opening();
    const ms = C.allLegal(pos).filter((m) => 'nb'.includes(C.typeOf(m.piece)) && MINOR_HOME.includes(m.from));
    const ok = ms.filter((m) => safeAt(pos, m) && C.nameOf(m.to)[0] !== 'a' && C.nameOf(m.to)[0] !== 'h');
    if (!ok.length || ok.length === ms.length) return null;
    return Q('move', 'chess.open', 'Ra quân tiếp: đưa một Mã hoặc Tượng ra ô an toàn nhé!', {
      fen: C.fen(pos), goal: 'list', target: ok.map(C.uci), answerLabel: `ví dụ ${N[C.typeOf(ok[0].piece)]} tới ô ${C.nameOf(ok[0].to)}`,
      miss: 'Đưa Mã, Tượng ra ô nhìn vào giữa bàn, đừng ra mép bàn nhé!',
    });
  });

  // ---- Bài 2: Nhập thành, bắt Tốt qua đường ----
  const introCastle = () => Q('intro', 'chess.intro', 'Nhập thành: Vua đi 2 ô về phía Xe, rồi Xe nhảy qua đứng sát cạnh Vua. Đây là nước duy nhất đi hai quân một lúc!', {
    fen: C.fen(playLine(CASTLE_LINES[0])), play: true, only: 'e1', show: 'e1',
    lines: ['Được nhập thành khi: Vua và Xe chưa đi lần nào, giữa Vua và Xe không còn quân nào.', 'Không được nhập thành khi Vua đang bị chiếu, hoặc khi Vua phải đi qua ô quân đen đang canh.', 'Chạm Vua, rồi chạm ô cách Vua 2 ô (g1) để thử nhé!'],
  });
  const moveCastle = (side) => tryMake(() => {
    const pos = playLine(U.pick(CASTLE_LINES));
    const ms = C.legal(pos, C.kingOf(pos, 'w')).filter((m) => m.castle && (!side || (side === 'k') === (m.to > m.from)));
    if (!ms.length) return null;
    return Q('move', 'chess.castle', 'Nhập thành để giữ Vua an toàn nhé!', {
      fen: C.fen(pos), goal: 'castle', answerLabel: `Vua đi 2 ô từ e1 tới ${names(ms)}`, tip: 'Chạm Vua, rồi chạm ô cách Vua 2 ô về phía Xe.',
    });
  });
  // Vua trắng có nhập thành (về phía Xe h1) được không: được, hoặc không được vì quân chắn / đang bị chiếu / đi qua ô bị canh
  function askCanCastle() {
    const want = U.chance(0.4) ? 'ok' : U.pick(['block', 'check', 'through']);
    return tryMake(() => {
      const pieces = { e1: 'K', h1: 'R', a1: 'R', f2: 'P', g2: 'P', h2: 'P', a2: 'P', b2: 'P', c2: 'P' };
      const used = { ...pieces };
      if (U.chance(0.6)) { pieces.d2 = 'P'; used.d2 = 1; }
      if (U.chance(0.6)) { pieces.e2 = 'P'; used.e2 = 1; }
      if (want === 'block') { const s = U.pick(['f1', 'g1']); pieces[s] = s === 'f1' ? 'B' : 'N'; used[s] = 1; }
      const bk = pickSq((x) => rank(x) >= 7, used); used[bk] = 1; pieces[bk] = 'k';
      const n = want === 'ok' ? 2 : 1;
      if (!scatter(pieces, used, U.sample(['b', 'r', 'n', 'q'], n), (x) => rank(x) >= 3 && rank(x) <= 6)) return null;
      const pos = posOf(pieces, 'w');
      pos.castle = 'K';
      if (!C.sane(pos)) return null;
      const can = C.legal(pos, C.sq('e1')).some((m) => m.castle && m.to === C.sq('g1'));
      const block = ['f1', 'g1'].find((s) => pos.b[C.sq(s)]);
      const check = C.inCheck(pos, 'w');
      const via = ['f1', 'g1'].find((s) => C.attacked(pos, C.sq(s), 'b'));
      const got = can ? 'ok' : block ? 'block' : check ? 'check' : via ? 'through' : null;
      if (got !== want || (want !== 'block' && block) || (want === 'through' && check) || (want === 'check' && via)) return null;
      let explain;
      if (got === 'ok') explain = 'Được! Giữa Vua và Xe trống, Vua không bị chiếu và không đi qua ô bị canh.';
      else if (got === 'block') { explain = `Không được: ${N[C.typeOf(pos.b[C.sq(block)])]} trắng còn đứng giữa Vua và Xe.`; }
      else if (got === 'check') { const a = C.attackers(pos, C.sq('e1'), 'b')[0]; explain = `Không được: Vua đang bị ${N[C.typeOf(pos.b[a])]} đen chiếu. Bị chiếu thì không nhập thành.`; }
      else { const a = C.attackers(pos, C.sq(via), 'b')[0]; explain = `Không được: ${N[C.typeOf(pos.b[a])]} đen canh ô ${via} mà Vua phải đi qua.`; }
      return Q('ask', 'chess.castle', 'Vua và Xe h1 chưa đi lần nào. Bây giờ Vua trắng có nhập thành về phía Xe h1 được không?', {
        fen: C.fen(pos), hl: ['e1', 'h1'], options: ['Được', 'Không được'], answer: can ? 'Được' : 'Không được', explain,
      });
    });
  }
  const introEnPassant = () => Q('intro', 'chess.intro', 'Bắt Tốt qua đường: Tốt đen vừa đi 2 ô, dừng ngay cạnh Tốt trắng. Tốt trắng được ăn nó như thể nó mới đi 1 ô!', {
    fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', play: true, only: 'e5', show: 'e5', hl: ['d5'],
    lines: ['Tốt trắng đi chéo lên ô ngay sau lưng Tốt đen (ô d6), và Tốt đen bị ăn.', 'Chỉ được bắt ngay nước tiếp theo. Để sang nước sau là hết được bắt.', 'Chạm Tốt trắng rồi chạm ô d6 để thử nhé!'],
  });
  function moveEnPassant() {
    return tryMake(() => {
      const f = U.rand(0, 7), g = f + U.pick([-1, 1]);
      if (g < 0 || g > 7) return null;
      const F = 'abcdefgh'[f], Gf = 'abcdefgh'[g];
      const pieces = { [F + 5]: 'P', [Gf + 5]: 'p' };
      const used = { ...pieces, [Gf + 6]: 1, [Gf + 7]: 1 };
      const wk = pickSq((x) => rank(x) <= 2, used); used[wk] = 1; pieces[wk] = 'K';
      const bk = pickSq((x) => rank(x) >= 7, used); used[bk] = 1; pieces[bk] = 'k';
      if (!scatter(pieces, used, U.sample(['P', 'P', 'p', 'n', 'b'], 2), (x) => rank(x) >= 3 && rank(x) <= 6)) return null;
      const pos = C.parse(C.fenOf(pieces).replace(' - -', ` - ${Gf}6`));
      if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
      const fen = C.fen(pos);
      if (C.solutions(fen, 'enPassant').length !== 1) return null;
      return Q('move', 'chess.ep', `Tốt đen vừa đi 2 ô, từ ${Gf}7 tới ${Gf}5. Bắt Tốt qua đường nhé!`, {
        fen, goal: 'enPassant', only: F + 5, hl: [Gf + 5], answerLabel: `Tốt ${F}5 ăn chéo tới ô ${Gf}6`,
      });
    });
  }
  const askEnPassantLate = () => Q('ask', 'chess.ep', 'Tốt đen đã đi 2 ô từ mấy nước trước rồi, không phải nước vừa đi. Tốt trắng còn bắt qua đường được không?', {
    fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', hl: ['d5'], options: ['Được', 'Không được'], answer: 'Không được',
    explain: 'Bắt Tốt qua đường chỉ được làm ngay nước tiếp theo, sau đó là hết.',
  });

  // ---- Bài 3: Bảo vệ quân ----
  const introDefend = () => Q('intro', 'chess.intro', 'Quân bị dọa là quân mà quân đen đang nhắm ăn. Có hai cách cứu nó: chạy đi, hoặc nhờ quân khác bảo vệ.', {
    fen: '4k3/8/2b5/8/4N3/8/3P4/4K3 w - - 0 1', hl: ['e4', 'c6'],
    lines: ['Tượng đen đang dọa ăn Mã trắng (hai ô vàng).', '🏃 Chạy: đưa Mã tới ô quân đen không ăn được.', '🛡️ Bảo vệ: đi Tốt d2 lên d3. Nếu Tượng ăn Mã thì Tốt ăn lại Tượng.', '⚠️ Bị Tốt đen dọa thì nên chạy: đổi quân quý lấy Tốt là lỗ.'],
  });
  // Bàn cờ có hai Vua và vài quân mỗi bên, tới lượt trắng, Vua trắng không bị chiếu
  function boardWith(white, black, near) {
    const used = {}, pieces = {};
    const wk = pickSq((x) => rank(x) <= 2, used); used[wk] = 1; pieces[wk] = 'K';
    const bk = pickSq((x) => rank(x) >= 7, used); used[bk] = 1; pieces[bk] = 'k';
    if (!scatter(pieces, used, white, (x) => rank(x) >= 2 && rank(x) <= 6 && (!near || dist(x, near) <= 3))) return null;
    if (!scatter(pieces, used, black, (x) => rank(x) >= 3 && rank(x) <= 7 && (!near || dist(x, near) <= 3))) return null;
    const pos = posOf(pieces, 'w');
    return C.sane(pos) && !C.inCheck(pos, 'w') ? pos : null;
  }
  const isPiece = (p) => p && 'NBRQ'.includes(p);
  // Quân trắng ở ô s bị quân đen (không tính Vua đen) dọa ăn
  const threatened = (pos, s) => { const a = C.attackers(pos, C.sq(s), 'b'); return a.length > 0 && a.every((i) => pos.b[i] !== 'k'); };
  function tapThreat() {
    return tryMake(() => {
      const pos = boardWith(U.sample(['N', 'B', 'R', 'Q'], 3), U.sample(['n', 'b', 'r', 'p'], 2));
      if (!pos) return null;
      const hit = SQ.filter((s) => isPiece(pos.b[C.sq(s)]) && C.attacked(pos, C.sq(s), 'b'));
      if (hit.length !== 1 || !threatened(pos, hit[0])) return null;
      const i = C.sq(hit[0]), a = C.attackers(pos, i, 'b')[0];
      return Q('tap', 'chess.defend', 'Quân trắng nào đang bị quân đen dọa ăn? Chạm vào nó.', {
        fen: C.fen(pos), answer: hit, answerLabel: `${N[C.typeOf(pos.b[i])]} trắng ở ô ${hit[0]} (ô tô xanh)`,
        explain: `${N[C.typeOf(pos.b[a])]} đen ở ô ${C.nameOf(a)} đang nhắm vào nó.`,
      });
    });
  }
  function genFlee(t) {
    return tryMake(() => {
      const at = pickSq(inner);
      const pos0 = boardWith([], U.sample(['n', 'b', 'r', 'p', 'p'], t === 'q' ? 4 : 3), at);
      if (!pos0 || pos0.b[C.sq(at)]) return null;
      pos0.b[C.sq(at)] = W(t);
      const pos = pos0;
      if (!C.sane(pos) || C.inCheck(pos, 'w') || !threatened(pos, at)) return null;
      const fen = C.fen(pos);
      const all = C.legal(pos, C.sq(at)), sols = C.solutions(fen, 'flee', at, at);
      if (sols.length < 1 || sols.length > (t === 'q' ? 8 : 5) || all.length - sols.length < 3) return null;
      const a = C.attackers(pos, C.sq(at), 'b')[0];
      return Q('move', 'chess.defend', `${N[t]} trắng đang bị ${N[C.typeOf(pos.b[a])]} đen dọa ăn! Đưa ${N[t]} tới ô an toàn nhé.`, {
        fen, goal: 'flee', target: at, only: at, hl: [C.nameOf(a)], answerLabel: `${N[t]} tới ô ${names(sols.slice(0, 3))}`,
      });
    });
  }
  function genDefend() {
    return tryMake(() => {
      const t = U.pick(['N', 'B']), a = U.pick(['n', 'b', 'r']);
      const at = pickSq((x) => inner(x) && rank(x) >= 3 && rank(x) <= 5);
      const as = pickSq((x) => x !== at && dist(x, at) <= 4 && C.attacks(C.parse(C.fenOf({ [x]: a })), C.sq(x)).includes(C.sq(at)));
      if (!as) return null;
      const pos = boardWith(U.sample(['P', 'P', 'N', 'B', 'R'], 2), [], at);
      if (!pos || pos.b[C.sq(at)] || pos.b[C.sq(as)]) return null;
      pos.b[C.sq(at)] = t; pos.b[C.sq(as)] = a;
      if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
      if (C.attackers(pos, C.sq(at), 'b').join() !== String(C.sq(as))) return null; // chỉ đúng một quân đen dọa
      if (C.attacked(pos, C.sq(at), 'w') || C.attacked(pos, C.sq(as), 'w')) return null; // chưa ai bảo vệ, và không ăn được quân đang dọa
      const fen = C.fen(pos);
      const sols = C.solutions(fen, 'defend', at);
      if (sols.length < 1 || sols.length > 4) return null;
      return Q('move', 'chess.defend', `${N[a]} đen đang dọa ăn ${N[t.toLowerCase()]} trắng. Đưa một quân trắng khác tới bảo vệ ${N[t.toLowerCase()]} nhé!`, {
        fen, goal: 'defend', target: at, hl: [at, as], answerLabel: `${N[C.typeOf(sols[0].piece)]} đi tới ô ${C.nameOf(sols[0].to)}`,
        explain: 'Được bảo vệ rồi thì quân đen ăn vào là bị ăn lại ngay.',
      });
    });
  }
  function askDefended() {
    const want = U.chance(0.5);
    return tryMake(() => {
      const pos = boardWith(U.sample(['N', 'B', 'R', 'P', 'P'], 3), U.sample(['n', 'b', 'r'], 2));
      if (!pos) return null;
      const hit = SQ.filter((s) => isPiece(pos.b[C.sq(s)]) && C.attacked(pos, C.sq(s), 'b'));
      if (hit.length !== 1 || !threatened(pos, hit[0])) return null;
      const i = C.sq(hit[0]), d = C.attackers(pos, i, 'w');
      if (!!d.length !== want) return null;
      const t = N[C.typeOf(pos.b[i])];
      return Q('ask', 'chess.defend', `${t} trắng (ô vàng) đang bị dọa. Nó có đang được một quân trắng khác bảo vệ không?`, {
        fen: C.fen(pos), hl: [hit[0]], options: ['Có', 'Không'], answer: want ? 'Có' : 'Không',
        explain: want ? `${N[C.typeOf(pos.b[d[0]])]} trắng ở ô ${C.nameOf(d[0])} đang bảo vệ nó.` : `Chưa có quân trắng nào bảo vệ ${t}. Phải cứu nó ngay!`,
      });
    });
  }
  function askRunFromPawn() {
    return tryMake(() => {
      const t = U.pick(['n', 'b', 'r']);
      const at = pickSq((x) => inner(x) && rank(x) >= 3 && rank(x) <= 5);
      const ps = C.nameOf(C.sq(at) - 8 + U.pick([-1, 1])); // ô chéo phía trên
      if (Math.abs(X(ps) - X(at)) !== 1) return null;
      const pos = boardWith(['P'], ['p'], at);
      if (!pos || pos.b[C.sq(at)] || pos.b[C.sq(ps)]) return null;
      pos.b[C.sq(at)] = W(t); pos.b[C.sq(ps)] = 'p';
      if (!C.sane(pos) || C.inCheck(pos, 'w')) return null;
      return Q('ask', 'chess.defend', `Tốt đen dọa ăn ${N[t]} trắng (ô vàng). Bé nên làm gì?`, {
        fen: C.fen(pos), hl: [at, ps], options: U.shuffle([`Chạy ${N[t]} đi`, `Nhờ quân khác bảo vệ ${N[t]}`]), answer: `Chạy ${N[t]} đi`,
        explain: `Tốt chỉ 1 điểm, ${N[t]} ${C.VALUE[t]} điểm. Dù có bảo vệ, Tốt ăn ${N[t]} rồi mình ăn lại Tốt thì vẫn lỗ. Bị Tốt dọa thì chạy!`,
      });
    });
  }
  // Cứu quân bị dọa: chạy đi hoặc nhờ quân khác bảo vệ (dùng ở bài ôn tập)
  function genSave() {
    return tryMake(() => {
      if (U.chance(0.5)) return genFlee(U.pick(['n', 'b', 'r']));
      const q = genDefend();
      if (!q) return null;
      const target = q.target;
      const sols = C.solutions(q.fen, 'save', target);
      const t = N[C.typeOf(C.parse(q.fen).b[C.sq(target)])];
      return { ...q, goal: 'save', only: undefined, hl: [target, ...(q.hl || []).filter((s) => s !== target)], prompt: `${t} trắng (ô vàng) đang bị dọa ăn! Cứu nó nhé: chạy đi hoặc nhờ quân khác bảo vệ.`,
        speak: clean(`${t} trắng đang bị dọa ăn! Cứu nó nhé: chạy đi hoặc nhờ quân khác bảo vệ.`), answerLabel: `ví dụ ${N[C.typeOf(sols[0].piece)]} đi tới ô ${C.nameOf(sols[0].to)}` };
    });
  }

  // ---- Bài 4: Chiếu hết bằng hai Xe (leo thang) ----
  // Thế cờ soạn sẵn bằng máy (chiếu hết được đúng trong 2 hoặc 3 nước dù Vua đen chạy cách nào), kèm một lời giải.
  // Mỗi lần chơi xoay / lật bàn cờ ngẫu nhiên nên hai Xe leo thang theo nhiều hướng.
  const LADDER = {
    m2: [
      '8/2k5/5R2/8/8/8/3K4/7R|h1h7 c7c8 f6f8', '8/6k1/3R4/8/8/R7/1K6/8|a3a7 g7g8 d6d8',
      '8/2k5/5R2/8/8/8/8/K6R|h1h7 c7c8 f6f8', '8/6k1/2R5/8/8/8/8/1R1K4|b1b7 g7g8 c6c8',
      '8/6k1/1R6/8/8/8/8/1K1R4|d1d7 g7g8 b6b8', '8/2k5/6R1/8/7R/8/8/7K|h4h7 c7c8 g6g8',
      '8/5k2/2R5/1R6/8/8/6K1/8|b5b7 f7f8 c6c8', '8/4k3/R7/8/7R/8/8/3K4|h4h7 e7e8 a6a8',
      '8/5k2/R7/1R6/8/8/K7/8|b5b7 f7f8 a6a8', '8/4k3/7R/1R6/8/8/8/1K6|b5b7 e7e8 h6h8',
      '8/6k1/R7/3R4/8/8/8/2K5|d5d7 g7g8 a6a8', '8/1k6/5R2/8/8/8/4R3/6K1|e2e7 b7b8 f6f8',
      '8/3k4/6RR/8/8/8/1K6/8|g6g7 d7d8 h6h8', '8/1k6/5R2/6R1/8/8/8/6K1|g5g7 b7b8 f6f8',
      '8/3k4/R5R1/8/8/8/8/3K4|a6a7 d7d8 g6g8', '8/5k2/2R5/8/R7/8/1K6/8|a4a7 f7f8 c6c8',
      '8/1k6/5R2/8/8/8/K6R/8|h2h7 b7b8 f6f8', '8/6k1/R7/8/8/8/8/3R1K2|d1d7 g7g8 a6a8',
      '8/2k5/6R1/5R2/8/8/8/3K4|f5f7 c7c8 g6g8', '8/6k1/3R4/8/8/1R6/8/7K|b3b7 g7g8 d6d8',
      '8/4k3/1R6/R7/8/8/8/6K1|a5a7 e7e8 b6b8', '8/6k1/3R4/1R6/8/8/8/2K5|b5b7 g7g8 d6d8',
      '8/6k1/2R5/8/8/3R4/8/7K|d3d7 g7g8 c6c8', '8/5k2/1RR5/8/8/8/8/K7|b6b7 f7f8 c6c8',
    ],
    m3: [
      '8/8/1k6/5RR1/8/8/3K4/8|f5f6 b6b7 g5g7 b7b8 f6f8', '8/8/1k6/7R/8/5R2/8/4K3|f3f6 b6b7 h5h7 b7b8 f6f8',
      '8/8/1k6/6R1/8/7R/8/7K|h3h6 b6b7 g5g7 b7b8 h6h8', '8/8/2k5/6R1/8/8/7R/2K5|h2h6 c6c7 g5g7 c7c8 h6h8',
      '8/8/2k5/6R1/8/7R/8/K7|h3h6 c6c7 g5g7 c7c8 h6h8', '8/8/6k1/1R6/R7/8/8/K7|a4a6 g6g7 b5b7 g7g8 a6a8',
      '8/8/5k2/1R6/8/8/6K1/R7|a1a6 f6f7 b5b7 f7f8 a6a8', '8/8/1k6/6R1/7R/8/8/3K4|h4h6 b6b7 g5g7 b7b8 h6h8',
      '8/8/1k6/7R/6R1/8/8/3K4|g4g6 b6b7 h5h7 b7b8 g6g8', '8/8/6k1/RR6/8/8/5K2/8|a5a6 g6g7 b5b7 g7g8 a6a8',
      '8/8/5k2/R7/8/1R6/1K6/8|b3b6 f6f7 a5a7 f7f8 b6b8', '8/8/6k1/R1R5/8/8/8/K7|a5a6 g6g7 c5c7 g7g8 a6a8',
      '8/8/6k1/2R5/1R6/8/8/7K|b4b6 g6g7 c5c7 g7g8 b6b8', '8/8/6k1/2R5/1R6/8/K7/8|b4b6 g6g7 c5c7 g7g8 b6b8',
      '8/8/1k6/6R1/5R2/8/8/6K1|f4f6 b6b7 g5g7 b7b8 f6f8', '8/8/6k1/1R6/2R5/8/3K4/8|c4c6 g6g7 b5b7 g7g8 c6c8',
      '8/8/8/6k1/8/3R4/6K1/1R6|b1f1 g5h5 d3g3 h5h4 f1h1', '8/8/1k6/5R2/6R1/8/8/K7|g4g6 b6b7 f5f7 b7b8 g6g8',
      '8/8/6k1/RR6/8/8/8/2K5|a5a6 g6g7 b5b7 g7g8 a6a8', '8/8/5k2/1R6/8/8/R7/K7|a2a6 f6f7 b5b7 f7f8 a6a8',
      '8/8/1k6/6R1/5R2/8/1K6/8|f4f6 b6b7 g5g7 b7b8 f6f8', '8/8/1k6/6RR/8/8/5K2/8|g5g6 b6b7 h5h7 b7b8 g6g8',
      '8/8/5k2/1R6/R7/8/8/2K5|a4a6 f6f7 b5b7 f7f8 a6a8', '8/8/1k6/6R1/5R2/8/3K4/8|f4f6 b6b7 g5g7 b7b8 f6f8',
    ],
  };
  const mapSq = (s, k, flip) => { let x = X(s), y = Y(s); for (let i = 0; i < k; i++) [x, y] = [7 - y, x]; if (flip) x = 7 - x; return C.nameOf(y * 8 + x); };
  function mateIn(n) {
    const [place, line] = U.pick(LADDER['m' + n]).split('|');
    const k = U.rand(0, 3), flip = U.chance(0.5);
    const pieces = {};
    C.parse(place).b.forEach((p, i) => { if (p) pieces[mapSq(C.nameOf(i), k, flip)] = p; });
    const ucis = line.split(' ').map((u) => mapSq(u.slice(0, 2), k, flip) + mapSq(u.slice(2, 4), k, flip));
    return Q('mateIn', 'chess.ladder', `Chiếu hết Vua đen trong ${n} nước nhé!`, {
      fen: C.fenOf(pieces), n, line: ucis, hold: 3400,
      answerLabel: `nước đầu: Xe ${ucis[0].slice(0, 2)} đi tới ${ucis[0].slice(2)}`,
      explain: 'Hai Xe thay nhau đi: một Xe chặn một hàng, Xe kia chiếu ở hàng kế bên, cứ thế leo tới mép bàn.',
    });
  }
  const introLadder = () => Q('intro', 'chess.intro', 'Hai Xe leo thang: hai Xe thay nhau bước lên từng hàng, đẩy Vua đen ra mép bàn rồi chiếu hết!', {
    fen: 'R5k1/1R6/8/8/8/8/8/6K1 b - - 0 1', hl: ['a8', 'b7'],
    lines: ['Xe b7 chặn hàng 7: Vua đen không bước xuống được.', 'Xe a8 chiếu ở hàng 8: Vua đen hết đường chạy. Chiếu hết!', 'Mỗi nước, một Xe chặn, Xe kia chiếu ở hàng kế bên, như bước lên cầu thang.', '⚠️ Xe luôn đứng xa Vua đen, để Vua đen không ăn được.'],
  });
  const askRookFar = () => { const [fen, rook] = U.pick([['8/5k2/5R2/8/8/8/1R6/6K1 b - - 0 1', 'f6'], ['8/8/2k5/2R5/8/8/6R1/1K6 b - - 0 1', 'c5'], ['6k1/5R2/8/8/8/8/R7/4K3 b - - 0 1', 'f7']]); return Q('ask', 'chess.ladder', 'Xe trắng (ô vàng) đứng sát ngay cạnh Vua đen. Như vậy có ổn không?', {
    fen, hl: [rook],
    options: ['Không ổn: Vua đen ăn mất Xe', 'Ổn: đứng sát mới chiếu được'], answer: 'Không ổn: Vua đen ăn mất Xe',
    explain: 'Xe đứng sát Vua đen mà không có quân nào bảo vệ thì Vua đen ăn mất. Xe chiếu từ xa cũng được!',
  }); };

  const W3 = [
    lesson('s1', 'Bài 1', 'Ra quân đầu ván', '🚀', [introOpening, moveCenter, askOpening, moveKnight, moveBishop, tapHome, askQueenEarly, moveDevelop]),
    lesson('s2', 'Bài 2', 'Nhập thành, bắt Tốt qua đường', '🏯', [introCastle, () => moveCastle('k'), askCanCastle, askCanCastle, () => moveCastle(), introEnPassant, moveEnPassant, askEnPassantLate]),
    lesson('s3', 'Bài 3', 'Bảo vệ quân', '🤝', [introDefend, tapThreat, () => genFlee('n'), askDefended, genDefend, askRunFromPawn, () => genFlee(U.pick(['b', 'r', 'q'])), genDefend]),
    lesson('s4', 'Bài 4', 'Hai Xe leo thang', '🪜', [introLadder, () => genMate('rooks'), () => mateIn(2), askRookFar, () => mateIn(2), () => genMate('rooks'), () => mateIn(2), () => mateIn(3)]),
    lesson('s5', 'Ôn tập', 'Ôn tập: sẵn sàng ra trận', '🏆', [moveDevelop, () => moveCastle(), askCanCastle, genSave, tapThreat, moveEnPassant, () => mateIn(2), rnd(() => mateIn(2), () => mateIn(3))], { review: true }),
  ];

  // ===== Sân đấu: mỗi trận là một ván với thú cưng (luật: js/games/chess-rules.js) =====
  // after: bài học xong thì trận mở · lvs: khoảng mức của thú cưng (bé thắng thì mức tăng dần trong khoảng này, bé thua thì giảm ngay)
  // Mức 0 mới tập chơi · 1 ngây thơ · 2 biết ăn quân · 3 biết tính trước. Đo bằng mô phỏng bé mới học cờ (19/12/2026): chơi 8–10 ván liền một trận, bé thắng khoảng 55–85% số ván
  const match = (id, short, name, icon, kind, after, lvs, prompt, about, time) => ({
    id, short, name, icon, after, about, time, game: true,
    plan: [[null, 1]],
    make() { return [Q('game', 'chess.game', prompt.replace('{pet}', App.Store.state.pet.name), { kind, gid: id, lvs, noFb: true })]; },
  });
  const ARENA = [
    match('x1', 'Trận 1', 'Tốt đấu Tốt', '♟️', 'pawns', 't1/s7', [0, 2], 'Ai đưa được một Tốt tới hàng cuối trước thì thắng!',
      'Chỉ có các quân Tốt. Đưa một Tốt tới hàng cuối trước, hoặc ăn hết Tốt của thú cưng, là thắng.', 'khoảng 3 phút'),
    match('x2', 'Trận 2', 'Trận ăn quân', '⚔️', 'fight', 't2/s3', [0, 2], 'Ăn quân của {pet}, đừng để bị ăn lại. Sau 15 lượt, ai nhiều điểm hơn thì thắng!',
      'Mỗi bên vài quân, không có Vua. Sau 15 lượt, ai ăn được nhiều điểm hơn thì thắng.', 'khoảng 5 phút'),
    match('x3', 'Trận 3', 'Hậu và Vua đấu với Vua', '👸', 'mate', 't2/s6', [1, 3], 'Dùng Hậu và Vua trắng dồn Vua đen vào góc rồi chiếu hết!',
      'Dồn Vua đen vào góc rồi chiếu hết trong 30 nước. Nhớ đừng để mất Hậu!', 'khoảng 4 phút'),
    match('x4', 'Ván lớn 1', 'Ván cờ đầu tiên', '🐣', 'full', 't2/s7', [0, 1], 'Ván cờ thật: chiếu hết Vua đen là thắng!',
      'Ván cờ đầy đủ. Thú cưng mới học chơi nên đi còn ngây thơ lắm.', 'khoảng 10–20 phút'),
    match('x5', 'Ván lớn 2', 'Thú cưng biết ăn quân', '🦊', 'full', 't5/x4', [0.5, 1.5], 'Cẩn thận nhé, {pet} biết ăn quân rồi! Chiếu hết Vua đen là thắng.',
      'Ván cờ đầy đủ. Thú cưng thấy quân nào hở là ăn ngay.', 'khoảng 10–20 phút'),
    match('x6', 'Ván lớn 3', 'Thú cưng biết tính trước', '🦉', 'full', 't5/x5', [1, 2.5], '{pet} đang tập tính trước vài nước. Bé nghĩ thật kĩ nhé!',
      'Ván cờ đầy đủ. Bé thắng càng nhiều, thú cưng càng tính trước giỏi hơn: thử thách khó nhất đảo!', 'khoảng 15–30 phút'),
  ];

  App.Curriculum = App.Curriculum || {};
  App.Curriculum.chess = {
    id: 'chess',
    name: 'Cờ vua',
    world: 'Đảo Cờ Vua',
    icon: '♟️',
    startTip: true, // bản đồ hiện bong bóng "Bắt đầu!" ở bài đang học
    deco: ['♟️', '👑', '🏰', '🐴', '⭐', '🛡️', '🏆', '🎯'],
    topics: [
      { id: 't1', short: 'Thế giới 1', name: 'Làm quen quân cờ', icon: '♟️', idea: 'Tên quân và cách đi của từng quân.', stages: W1 },
      { id: 't2', short: 'Thế giới 2', name: 'Ăn quân và chiếu tướng', icon: '⚔️', idea: 'Ăn quân, giá trị quân, chiếu, thoát chiếu, chiếu hết.', stages: W2 },
      { id: 't5', short: 'Sân đấu', name: 'Đấu với thú cưng', icon: '🐾', idea: 'Trận nhỏ mở dần theo bài đã học, rồi tới ván cờ đầy đủ.', arena: true, stages: ARENA },
      { id: 't3', short: 'Thế giới 3', name: 'Sẵn sàng chơi ván thật', icon: '🚀', idea: 'Ra quân đầu ván, nhập thành, bảo vệ quân, hai Xe leo thang.', stages: W3 },
      // Thế giới 4 trở đi: js/subjects/covua-nangcao.js nối thêm vào đây
    ],
  };
  // Cho js/subjects/covua-nangcao.js dùng chung
  C.kit = { Q, tryMake, pickSq, clean, lesson, scatter, boardWith, posOf, X, Y, rank, dist, light, inner, pawnOk, START, START_KQ, playLine, names, genMate, moveDevelop, moveCastle, askRookFar };
  // Dùng khi kiểm thử
  C.gen = { introCoord, tapSquare, askSquare, introOpening, moveCenter, askOpening, moveKnight, moveBishop, tapHome, askQueenEarly, moveDevelop, introCastle, moveCastle, askCanCastle, introEnPassant, moveEnPassant, askEnPassantLate,
    introDefend, tapThreat, genFlee, genDefend, askDefended, askRunFromPawn, genSave, mateIn, introLadder, askRookFar, LADDER, genStars, pawnStars, genReach, genCapture, genBest, genSafe, genCheck, askIsCheck, tapWhoChecks, genEscape, genMate, askIsMate, askMystery, askName, askBishopColor };
})(typeof window !== 'undefined' ? window.App : globalThis.App);
