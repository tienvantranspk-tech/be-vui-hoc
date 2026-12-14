/* Đảo Cờ Vua: học cờ theo kiểu "mỗi bài vài phút": giới thiệu ngắn → luyện ngay → báo đúng/sai tức thì.
   Mỗi chặng là một bài học khoảng 8 câu. Câu hỏi được tạo ngẫu nhiên mỗi lần chơi (thế cờ khác nhau),
   mọi thế cờ đều được bộ luật trong js/games/chess-core.js kiểm tra: có lời giải, số nước ít nhất, đáp án đúng.
   Thế giới 1: Làm quen quân cờ · Thế giới 2: Ăn quân và chiếu tướng · Sân đấu: đấu với thú cưng · các thế giới sau: sắp có.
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
    'chess.name': 'Nhận biết quân cờ',
    'chess.move.r': 'Cách đi của Xe', 'chess.move.b': 'Cách đi của Tượng', 'chess.move.q': 'Cách đi của Hậu',
    'chess.move.k': 'Cách đi của Vua', 'chess.move.n': 'Cách đi của Mã', 'chess.move.p': 'Cách đi của Tốt',
    'chess.capture': 'Ăn quân', 'chess.value': 'Giá trị quân cờ', 'chess.safe': 'Tránh bị ăn quân',
    'chess.check': 'Chiếu tướng', 'chess.escape': 'Thoát chiếu', 'chess.mate': 'Chiếu hết',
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
    lesson('s2', 'Bài 2', 'Xe đi thẳng', '🏰', [() => introMove('r'), () => genReach('r'), () => genStars('r', 1, { min: 1, max: 1 }), () => genStars('r', 2, { min: 2, max: 3 }),
      () => genReach('r', { blockers: 2 }), () => askFact('r'), () => genStars('r', 3, { min: 3, max: 4 }), () => genStars('r', 3, { min: 4, max: 5 })]),
    lesson('s3', 'Bài 3', 'Tượng đi chéo', '↗️', [() => introMove('b'), () => genReach('b'), () => genStars('b', 1, { min: 1, max: 1 }), () => genStars('b', 2, { min: 2, max: 3 }),
      askBishopColor, () => genReach('b', { blockers: 2 }), () => genStars('b', 3, { min: 3, max: 4 }), () => genStars('b', 3, { min: 4, max: 5 })]),
    lesson('s4', 'Bài 4', 'Hậu mạnh nhất', '👸', [() => introMove('q'), () => genReach('q'), () => genStars('q', 2, { min: 2, max: 2 }), () => askFact('q'),
      () => genStars('q', 3, { min: 3, max: 3 }), () => genReach('q', { blockers: 2 }), () => genStars('q', 4, { min: 3, max: 4 }), () => genStars('q', 3, { min: 3, max: 4 })]),
    lesson('s5', 'Bài 5', 'Vua đi từng ô', '🤴', [() => introMove('k'), () => genReach('k'), () => genStars('k', 1, { min: 2, max: 3 }), () => askFact('k'),
      () => genStars('k', 2, { near: 3, min: 3, max: 4 }), () => genReach('k'), () => genStars('k', 3, { near: 3, min: 4, max: 6 }), () => genStars('k', 2, { near: 4, min: 4, max: 6 })]),
    lesson('s6', 'Bài 6', 'Mã nhảy chữ L', '🐴', [() => introMove('n'), introKnightJump, () => genReach('n'), () => genStars('n', 1, { min: 1, max: 1 }),
      () => askFact('n'), () => genStars('n', 1, { min: 2, max: 2 }), () => genReach('n', { blockers: 3 }), () => genStars('n', 2, { near: 3, min: 3, max: 4 })]),
    lesson('s7', 'Bài 7', 'Tốt tiến lên', '♟️', [() => introMove('p'), () => pawnStars('double'), introPawnCapture, () => genReach('p', { enemies: ['p', 'n'] }),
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

  // ===== Sân đấu: mỗi trận là một ván với thú cưng (luật: js/games/chess-rules.js) =====
  // after: bài học xong thì trận mở · lvs: khoảng mức của thú cưng (thắng thì mức tăng dần trong khoảng này)
  const match = (id, short, name, icon, kind, after, lvs, prompt, about, time) => ({
    id, short, name, icon, after, about, time, game: true,
    plan: [[null, 1]],
    make() { return [Q('game', 'chess.game', prompt.replace('{pet}', App.Store.state.pet.name), { kind, gid: id, lvs, noFb: true })]; },
  });
  const ARENA = [
    match('x1', 'Trận 1', 'Tốt đấu Tốt', '♟️', 'pawns', 't1/s7', [1, 3], 'Ai đưa được một Tốt tới hàng cuối trước thì thắng!',
      'Chỉ có các quân Tốt. Đưa một Tốt tới hàng cuối trước, hoặc ăn hết Tốt của thú cưng, là thắng.', 'khoảng 3 phút'),
    match('x2', 'Trận 2', 'Trận ăn quân', '⚔️', 'fight', 't2/s3', [1, 3], 'Ăn quân của {pet}, đừng để bị ăn lại. Sau 15 lượt, ai nhiều điểm hơn thì thắng!',
      'Mỗi bên vài quân, không có Vua. Sau 15 lượt, ai ăn được nhiều điểm hơn thì thắng.', 'khoảng 5 phút'),
    match('x3', 'Trận 3', 'Hậu và Vua đấu với Vua', '👸', 'mate', 't2/s6', [1, 3], 'Dùng Hậu và Vua trắng dồn Vua đen vào góc rồi chiếu hết!',
      'Dồn Vua đen vào góc rồi chiếu hết trong 30 nước. Nhớ đừng để mất Hậu!', 'khoảng 4 phút'),
    match('x4', 'Ván lớn 1', 'Ván cờ đầu tiên', '🐣', 'full', 't2/s7', [1, 1], 'Ván cờ thật: chiếu hết Vua đen là thắng!',
      'Ván cờ đầy đủ. Thú cưng mới học chơi nên đi còn ngây thơ lắm.', 'khoảng 10–20 phút'),
    match('x5', 'Ván lớn 2', 'Thú cưng biết ăn quân', '🦊', 'full', 't5/x4', [1.5, 2], 'Cẩn thận nhé, {pet} biết ăn quân rồi! Chiếu hết Vua đen là thắng.',
      'Ván cờ đầy đủ. Thú cưng thấy quân nào hở là ăn ngay.', 'khoảng 10–20 phút'),
    match('x6', 'Ván lớn 3', 'Thú cưng biết tính trước', '🦉', 'full', 't5/x5', [2.5, 3], '{pet} biết tính trước vài nước rồi. Bé nghĩ thật kĩ nhé!',
      'Ván cờ đầy đủ. Thú cưng biết tính trước vài nước: thử thách khó nhất đảo!', 'khoảng 15–30 phút'),
  ];

  const soon = (n) => Array.from({ length: n }, (_, i) => ({ id: 'x' + (i + 1), short: `Bài ${i + 1}`, name: 'Sắp có', icon: '🚧' }));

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
      { id: 't3', short: 'Thế giới 3', name: 'Luật đặc biệt', icon: '✨', stages: soon(4) },
      { id: 't4', short: 'Thế giới 4', name: 'Đòn chiến thuật', icon: '🎯', stages: soon(4) },
    ],
  };
  // Dùng khi kiểm thử
  C.gen = { genStars, pawnStars, genReach, genCapture, genBest, genSafe, genCheck, askIsCheck, tapWhoChecks, genEscape, genMate, askIsMate, askMystery, askName, askBishopColor };
})(typeof window !== 'undefined' ? window.App : globalThis.App);
