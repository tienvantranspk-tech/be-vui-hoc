/* Ma trận đề thi thử cuối học kì 1 (xem js/games/exam.js).
   Đề làm theo kiểu đề kiểm tra định kì ở tiểu học: có phần trắc nghiệm (khoanh A, B, C, D) và phần tự luận, tổng 10 điểm.
   Câu hỏi lấy từ các hàm tạo câu của từng môn, chỉ trong phạm vi học kì 1:
   - Toán: Chủ đề 1–6 (số đến 100, cộng trừ qua 10, có nhớ trong phạm vi 100, kg – lít, hình phẳng, ngày giờ).
   - Tiếng Việt: bài đọc hiểu mới (js/subjects/tiengviet-thi.js), luyện từ và câu, chính tả, viết đoạn.
   - Tiếng Anh: Unit 1–8. */
(function (App) {
  'use strict';
  const X = App.Exam;
  const U = App.U;
  const { pick, shuffle, sample, rand } = U;
  const slot = X.slot, part = X.part, M = X.mcq;
  App.SkillNames = App.SkillNames || {};
  const names = (o) => { for (const [k, v] of Object.entries(o)) if (!App.SkillNames[k]) App.SkillNames[k] = v; };

  // ============================== TOÁN ==============================
  const G = App.Gen.toan, A = App.Gen.toanAdv;
  // Bài toán có lời văn → bài giải 3 bước (câu lời giải, phép tính, đáp số)
  const SOLVE = [G.storyCarryMix, G.storyAddCarry2, G.storySubBorrow2, G.storyNhieuIt, G.kgStory, G.literStory, G.storyAddCarry1, G.storySubBorrow1, G.storyThemBotMix]
    .map((g) => G.solve(g));
  X.def('toan', {
    name: 'Toán', title: 'Đề thi thử cuối học kì 1', count: 20, minutes: 40, nq: 16,
    intro: 'Giống đề kiểm tra cuối học kì 1 ở lớp: phần trắc nghiệm chọn A, B, C, D; phần tự luận đặt tính, tính, điền số và giải bài toán.',
    partsInfo: ['Phần I. Trắc nghiệm: 6 câu – 3 điểm', 'Phần II. Tự luận: 10 câu – 7 điểm (đặt tính, tính, so sánh, bài toán có lời văn, câu vận dụng)'],
    skillName: () => 'Toán',
    parts: () => [
      part('Phần I. Trắc nghiệm', 'Chọn chữ đặt trước câu trả lời đúng.',
        slot(0.5, M(G.readNum), M(G.writeNum), M(G.decompose), M(G.maxMin), M(G.numberLine), M(G.nextPrev), M(G.placeValue), M(G.between)),
        slot(0.5, M(G.add20Which), M(G.add20Fact), M(G.sub20Fact), M(G.add20Missing), M(G.sub20Missing), M(G.addToTens), M(G.subFromTens)),
        slot(0.5, M(G.termsAdd), M(G.termsSub), M(G.moreLess), M(G.findSum), M(G.findDiff), M(G.storyThemBotOp), M(G.storyNhieuItOp)),
        slot(0.5, M(G.heavier), M(G.heaviestChain), M(G.literMore), M(G.chooseUnit), M(G.estimate), M(G.balanceKg), M(G.literCount), M(G.unitReadWrite)),
        slot(0.5, M(G.identifyLine4), M(G.collinear), M(G.quadIdentify), M(G.polylineLength), M(G.countSegments), M(G.quadCount), M(G.polylineCount)),
        slot(0.5, M(G.clockRead), M(G.clockPick), M(G.calWeekday), M(G.calTomorrow), M(G.dayParts), M(G.timeFacts), M(G.timeActivity))),
      part('Phần II. Tự luận', 'Bé làm bài như làm trên giấy.',
        slot(0.5, G.addCarry2V, G.addCarry1V),
        slot(0.5, G.addCarryMix, G.addCarry2V),
        slot(0.5, G.subBorrow2V, G.subBorrow1V),
        slot(0.5, G.carryMix, G.subBorrow2V),
        slot(0.5, G.kgCalc, G.literCalc),
        slot(0.5, G.addCarry1, G.subBorrow2, G.addCarry2, G.subBorrow1),
        slot(0.5, G.addCarryCompare, G.subBorrowCompare, G.compareExpr),
        slot(0.5, G.carryMissing, G.add20Missing, G.sub20Missing),
        slot(2, ...SOLVE),
        slot(1, A.countFig, A.age20, A.story20Two, A.kgTwoStep, A.twoStepCarry, A.missing100, A.seqPattern, A.digitCards, A.timeAfter, A.calendarJump, A.segmentsOnLine)),
    ],
  });

  // ============================== TIẾNG VIỆT ==============================
  const T = App.Gen.tv;
  const TV = () => App.TVExam;
  const CLASS = { sv: 'chỉ sự vật', hd: 'chỉ hoạt động', dd: 'chỉ đặc điểm' };
  const CLASS_SKILL = { sv: 'tv.tu.suvat', hd: 'tv.tu.hoatdong', dd: 'tv.tu.dacdiem' };
  const TYPE_ASK = { gioithieu: 'Ai là gì?', hoatdong: 'Ai làm gì?', dacdiem: 'Ai thế nào?' };
  const pas = (p) => ({ title: p.title, text: p.text });
  // Tách câu có đánh dấu {từ|loại} thành các ô để gạch dưới
  const tokens = (text) => {
    const out = [];
    const re = /\{([^}|]+)\|(\w+)\}|([^\s{}]+)/g;
    let m;
    while ((m = re.exec(text))) {
      if (m[1]) { out.push({ t: m[1], tag: m[2] }); continue; }
      const mm = /^([“"(]*)(.*?)([.,!?:;…”")]*)$/.exec(m[3]);
      if (mm[1]) out.push({ t: mm[1], punct: true });
      if (mm[2]) out.push({ t: mm[2], tag: '' });
      if (mm[3]) out.push({ t: mm[3], punct: true });
    }
    return out;
  };
  const plain = (s) => s.replace(/\{([^}|]+)\|\w+\}/g, '$1');

  // Đọc hiểu: câu hỏi thứ k của bài đọc (trắc nghiệm A, B, C, D)
  const tvRead = (p, k) => () => {
    const [question, right, wrong] = p.qs[k];
    return { type: 'choice', skill: 'tv.dochieu', prompt: question, passage: pas(p), options: shuffle([right, ...wrong]), answer: right,
      optStyle: 'text', letters: true, speak: question, explain: `Trong bài: ${right}.` };
  };
  const tvTF = (p) => () => {
    let picks;
    do { picks = sample(p.tf, Math.min(4, p.tf.length)); } while (new Set(picks.map((x) => x[1])).size < 2);
    const items = picks.map(([t, a]) => ({ t, a }));
    return { type: 'rows', items, answer: items.map((x) => x.a), skill: 'tv.dochieu', passage: pas(p),
      prompt: 'Đúng ghi Đ, sai ghi S (theo nội dung bài đọc):', speak: 'Đọc bài, rồi chọn đúng hoặc sai cho mỗi câu.',
      explain: items.map((x) => `${x.t} → ${x.a}`).join('\n') };
  };
  const tvTag = (p) => () => {
    const cls = pick(['hd', 'hd', 'dd', 'sv'].filter((c) => p.tagged.some((s) => s.includes('|' + c + '}'))));
    const s = pick(p.tagged.filter((x) => x.includes('|' + cls + '}')));
    const tk = tokens(s);
    const items = tk.map((x) => (x.punct ? { t: x.t, ok: null } : { t: x.t, ok: x.tag === cls }));
    const ans = tk.filter((x) => x.tag === cls).map((x) => x.t);
    return { type: 'pick', mode: 'inline', items, answer: ans, skill: CLASS_SKILL[cls], passage: pas(p),
      prompt: `Câu dưới đây lấy trong bài. Gạch dưới các từ ngữ ${CLASS[cls]}:`, sub: 'Chạm vào từ ngữ để gạch dưới, rồi bấm Kiểm tra.',
      speak: `Gạch dưới các từ ngữ ${CLASS[cls]} trong câu: ${plain(s)}`, explain: `Từ ngữ ${CLASS[cls]}: ${ans.join(', ')}.` };
  };
  const tvTypes = (p) => () => {
    const items = shuffle(p.types).map(([t, k]) => ({ t, a: TYPE_ASK[k] }));
    return { type: 'rows', opts: Object.values(TYPE_ASK), items, answer: items.map((x) => x.a), skill: 'tv.cau.kieu',
      prompt: 'Mỗi câu dưới đây được viết theo mẫu nào?', sub: 'Chọn mẫu câu cho từng dòng.',
      explain: items.map((x) => `${x.t} → ${x.a}`).join('\n') };
  };
  // Đọc to bài đọc cho bố mẹ nghe (ghi âm, không tính điểm – phần "đọc thành tiếng" ở lớp do cô nghe)
  const tvAloud = (p) => () => ({ type: 'task', noStat: true, answer: 'task:read:thi:' + p.title, skill: 'tv.dochieu', passage: pas(p),
    task: { kind: 'read', title: `Đọc to bài “${p.title}”`, detail: 'Bé đọc to, rõ ràng cả bài. Bấm ⏺️ để ghi âm gửi bố mẹ nghe và chấm.' },
    prompt: '🎤 Đọc thành tiếng (bố mẹ nghe và chấm, không tính vào điểm bài này).', speak: 'Bé đọc to bài đọc, ghi âm để bố mẹ nghe nhé.' });

  // Viết sai chính tả một từ (để làm thẻ nhiễu): dấu hỏi ↔ ngã, hoặc đổi phụ âm đầu dễ lẫn
  const SWAP = [['ngh', 'ng'], ['ng', 'ngh'], ['gh', 'g'], ['gi', 'd'], ['tr', 'ch'], ['ch', 'tr'], ['g', 'gh'], ['d', 'gi'], ['r', 'd'], ['s', 'x'], ['x', 's'],
    ['l', 'n'], ['n', 'l'], ['k', 'c'], ['c', 'k'], ['v', 'd']];
  const misspell = (w) => {
    const nfd = w.normalize('NFD');
    if (nfd.includes('̉')) return nfd.replace('̉', '̃').normalize('NFC');
    if (nfd.includes('̃')) return nfd.replace('̃', '̉').normalize('NFC');
    const low = w.toLowerCase();
    for (const [a, b] of SWAP) {
      if (!low.startsWith(a)) continue;
      if (a.length === 1 && /^[hg]/.test(low.slice(1))) continue; // nh, ng, kh, gh… không đổi chữ đầu
      let out = b + w.slice(a.length);
      // “gi” đứng trước i chỉ viết một chữ i: dịu → gịu (không viết “giịu”)
      if (b === 'gi' && /^[iìíỉĩị]/.test(w.slice(a.length))) out = 'g' + w.slice(a.length);
      return w[0] !== low[0] ? out.charAt(0).toUpperCase() + out.slice(1) : out;
    }
    return null;
  };
  // Nghe – viết: nghe cả đoạn, chọn chữ viết đúng điền vào chỗ trống
  const tvDictation = (no) => () => {
    const all = TV().dictation;
    const d = no ? all[(no - 1) % all.length] : pick(all);
    const traps = d.traps.map((t) => ({ t, i: d.text.indexOf(t), bad: misspell(t) })).filter((x) => x.i >= 0 && x.bad && x.bad !== x.t)
      .sort((a, b) => a.i - b.i);
    const parts = [];
    let at = 0;
    for (const x of traps) {
      if (x.i < at) continue;
      parts.push(d.text.slice(at, x.i), { a: x.t });
      at = x.i + x.t.length;
    }
    parts.push(d.text.slice(at));
    const used = parts.filter((x) => typeof x === 'object').map((x) => x.a);
    const bad = traps.filter((x) => used.includes(x.t)).map((x) => x.bad);
    return { type: 'cloze', parts, bank: shuffle([...used, ...bad]), answer: used, skill: 'tv.ct.nghe',
      prompt: 'Nghe – viết: nghe đọc đoạn văn, chọn từ viết đúng chính tả điền vào chỗ trống.', sub: 'Bấm 🔊 để nghe lại.',
      speak: d.text, autoSay: d.text, explain: d.text };
  };
  // Viết đoạn: sắp xếp câu, hoặc chọn câu còn thiếu
  const paraKeys = () => Object.keys(TV().paras);
  const tvParaOrder = () => () => {
    const P = TV().paras[pick(paraKeys())];
    let items;
    do { items = shuffle(P.sents); } while (items.join() === P.sents.join());
    return { type: 'order', items, answer: P.sents.slice(), tileClass: 'text sent', skill: 'tv.vietdoan',
      prompt: `Sắp xếp các câu thành đoạn văn. (Đề: ${P.topic})`, sub: 'Chạm lần lượt từ câu mở đầu đến câu kết thúc.',
      speak: 'Sắp xếp các câu thành đoạn văn.', explain: P.sents.join(' ') };
  };
  const tvParaMissing = () => () => {
    const keys = paraKeys();
    const key = pick(keys), P = TV().paras[key];
    const k = rand(1, P.sents.length - 1);
    const right = P.sents[k];
    const others = sample(keys.filter((x) => x !== key).map((x) => TV().paras[x].sents.slice(1)).flat(), 3);
    const text = P.sents.map((s, j) => (j === k ? '…………(?)…………' : s)).join(' ');
    return { type: 'choice', skill: 'tv.vietdoan', passage: { title: P.topic, text }, prompt: 'Chọn câu thích hợp điền vào chỗ (?) để đoạn văn hoàn chỉnh:',
      options: shuffle([right, ...others]), answer: right, optStyle: 'text', letters: true, speak: 'Chọn câu thích hợp điền vào chỗ trống để đoạn văn hoàn chỉnh.',
      explain: P.sents.join(' ') };
  };
  const SPELL1 = ['ien_yen', 'r_d_gi', 'ch_tr', 'iu_uu', 'c_k', 'g_gh', 'ng_ngh', 's_x', 'l_n', 'ao_au', 'ai_ay', 'hoi_nga'];
  X.def('tv', {
    name: 'Tiếng Việt', title: 'Đề thi thử cuối học kì 1', count: 16, minutes: 40, nq: 15,
    intro: 'Mỗi đề có một bài đọc mới (không có trong sách) để bé đọc hiểu, rồi đến luyện từ và câu, chính tả nghe – viết và viết đoạn văn.',
    partsInfo: ['A. Đọc hiểu: 7 câu – 4 điểm', 'B. Luyện từ và câu: 3 câu – 2 điểm', 'C. Chính tả: 3 câu – 2 điểm', 'D. Tập làm văn: 2 câu – 2 điểm',
      '🎤 Đọc thành tiếng cho bố mẹ nghe (không tính điểm)'],
    skillName: () => 'Tiếng Việt',
    parts: (no) => {
      const keys = Object.keys(TV().passages);
      const p = TV().passages[keys[no ? (no - 1) % keys.length : rand(0, keys.length - 1)]];
      const ks = shuffle([0, 1, 2, 3, 4]).slice(0, 4).sort();
      const tasks = App.Store.state && App.Store.state.settings.parentTasks !== false;
      return [
        part(`A. Đọc hiểu – Bài “${p.title}”`, 'Đọc kĩ bài rồi trả lời.',
          ...ks.map((k) => slot(0.5, tvRead(p, k))), slot(1, tvTF(p)), slot(0.5, tvTag(p)), slot(0.5, tvTypes(p))),
        part('B. Luyện từ và câu', '',
          slot(1, T.wordSort('suvat', 'hoatdong', 'dacdiem')),
          slot(0.5, T.punctPara('.', '?', '!'), T.punctPara(',')),
          slot(0.5, T.sentOrder('gioithieu', 'hoatdong', 'dacdiem'))),
        part('C. Chính tả', '',
          slot(1, tvDictation(no)),
          slot(0.5, T.spellCloze(...SPELL1)),
          slot(0.5, T.listenSpell(...SPELL1), T.spellTF(...SPELL1))),
        part('D. Tập làm văn', '', slot(1, tvParaOrder()), slot(1, tvParaMissing())),
        ...(tasks ? [part('🎤 Đọc thành tiếng', 'Phần này bố mẹ nghe và chấm.', slot(0, tvAloud(p)))] : []),
      ];
    },
  });
  names({ 'tv.ct.nghe': 'Chính tả nghe – viết', 'tv.vietdoan': 'Viết đoạn văn', 'tv.chuhoa': 'Viết chữ hoa' });

  // ============================== TIẾNG ANH ==============================
  const E = App.Gen.ta, D = App.TAData;
  const W = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => D.units[n].words);
  const TPL = ['u1.like', 'u1.yummy', 'u2.have', 'u2.act', 'u3.see', 'u3.look', 'u4.see', 'u4.there', 'u5.doing', 'u6.see', 'u7.pass', 'u7.like', 'u8.this'];
  const QA = ['u4.see'];
  X.def('ta', {
    name: 'Tiếng Anh', title: 'Đề thi thử cuối học kì 1', count: 20, minutes: 35, nq: 18,
    intro: 'Unit 1 đến Unit 8. Phần nghe (máy đọc), phần đọc và phần viết giống đề kiểm tra ở lớp. Bấm 🐢 để nghe chậm.',
    partsInfo: ['Part 1. Listening: 6 câu – 3 điểm', 'Part 2. Reading: 5 câu – 3 điểm', 'Part 3. Writing: 7 câu – 4 điểm'],
    skillName: () => 'Tiếng Anh',
    parts: () => [
      part('Part 1. Listening – Nghe', 'Nghe rồi chọn đáp án đúng.',
        slot(0.5, M(E.listenPick(...W))), slot(0.5, M(E.listenPick(...W))),
        slot(0.5, M(E.tplListen(...TPL))), slot(0.5, M(E.tplListen(...TPL))),
        slot(0.5, M(E.listenLetter(...W))), slot(0.5, M(E.listenLetter(...W)))),
      part('Part 2. Reading – Đọc', '',
        slot(0.5, M(E.picWord(...W))), slot(0.5, M(E.wordPic(...W))),
        slot(1, E.readTick(...TPL)),
        slot(0.5, M(E.answerPick(7, 8)), M(E.qaPick(...QA))), slot(0.5, M(E.tplMeaning(...TPL)), M(E.meaning(...W)))),
      part('Part 3. Writing – Viết', '',
        slot(0.5, E.lookWrite(...W)), slot(0.5, E.lookWrite(...W)),
        slot(1, E.spell(...W)),
        slot(0.5, E.tplOrder(...TPL)), slot(0.5, E.tplOrder(...TPL)),
        slot(0.5, E.tplFill(...TPL)), slot(0.5, E.tplFill(...TPL))),
    ],
  });
})(window.App);
