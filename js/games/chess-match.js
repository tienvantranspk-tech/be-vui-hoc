/* Đảo Cờ Vua: đấu một ván với thú cưng (dạng bài q.mode = 'game').
   Luật từng kiểu trận: js/games/chess-rules.js · cách thú cưng suy nghĩ: js/games/chess-bot.js (chạy trong Worker cho bàn cờ 3D khỏi giật).
   Bé cầm quân trắng. Trong ván có: 💡 gợi ý (có hạn mỗi ván), ↩️ đi lại (không giới hạn), 🛡️ tô đỏ ô đang bị canh,
   và thú cưng nhắc khi bé sắp mất quân quý. Ván đang dở được cất lại, lần sau mở ra chơi tiếp.
   Thua không bị trừ gì: cuối ván thú cưng chỉ ra nước đi hay nhất của bé. */
(function (App) {
  'use strict';
  const { h, sleep, pick } = App.U;
  const C = App.Chess, G = C.Game, UI = C.ui;
  const nm = (p) => C.NAME[C.typeOf(p)];

  // ===== Nhờ "bộ não" suy nghĩ trong Worker. Máy không chạy được Worker thì nghĩ ngay tại đây =====
  function Brain() {
    let w = null, id = 0;
    const jobs = new Map();
    const here = (op, args) => App.ChessBot[op]({ ...args, ms: 150 });
    const giveUp = () => { if (w) { w.terminate(); w = null; } for (const [k, j] of jobs) { jobs.delete(k); clearTimeout(j.timer); j.done(here(j.op, j.args)); } };
    try {
      w = new Worker('js/games/chess-bot.js');
      w.onerror = giveUp;
      w.onmessage = (e) => {
        const j = jobs.get(e.data.id);
        if (!j) return;
        jobs.delete(e.data.id);
        clearTimeout(j.timer);
        j.done(e.data.err ? here(j.op, j.args) : e.data.res);
      };
    } catch (e) { w = null; }
    return {
      ask(op, args) {
        if (!w) return sleep(30).then(() => here(op, args));
        return new Promise((done) => {
          const k = ++id;
          jobs.set(k, { op, args, done, timer: setTimeout(giveUp, 6000) });
          w.postMessage({ id: k, op, args });
        });
      },
      close() { for (const j of jobs.values()) clearTimeout(j.timer); jobs.clear(); if (w) w.terminate(); w = null; },
    };
  }

  // ===== Kết quả các trận và ván đang dở: App.Store.state.chess.games / saved / guard =====
  function box() {
    const st = App.Store.state;
    const c = st.chess || (st.chess = { skills: {} });
    for (const k of ['games', 'saved', 'guard']) c[k] = c[k] || {};
    // 19/12/2026: các trận được làm dễ hơn → mọi trận bắt đầu lại từ mức thấp nhất của trận đó
    if (!c.easy1) { for (const r of Object.values(c.games)) { r.lv = 0; r.run = 0; } c.easy1 = 1; }
    return c;
  }
  const recOf = (id) => { const g = box().games; return g[id] || (g[id] = { n: 0, w: 0, d: 0, l: 0, lv: 0, run: 0, hints: 0, undos: 0 }); };
  G.record = (id) => box().games[id] || null;
  G.saved = (id) => box().saved[id] || null;
  // Bé thắng: thú cưng giỏi thêm một chút (+0,25). Bé thua: thú cưng nhẹ tay lại ngay (−0,5), nên bé thắng khoảng hai phần ba số ván.
  // Trận Hậu và Vua (bé không thể thua): hòa vì chưa chiếu hết được thì cũng nhẹ tay lại. [min, max]: khoảng mức của trận đó
  function keepScore(id, res, g, hints, undos, [min, max]) {
    const r = recOf(id);
    r.n++;
    r[{ win: 'w', draw: 'd', loss: 'l' }[res]]++;
    r.hints += hints; r.undos += undos;
    r.last = res; r.t = Date.now();
    const n = G.turnNo(g);
    if (res === 'win' && g.kind !== 'fight') r.best = Math.min(r.best || 999, n);
    const old = Math.min(max, Math.max(min, r.lv || min));
    const down = res === 'loss' || (res === 'draw' && g.kind === 'mate');
    r.run = res === 'win' ? 0 : down ? r.run + 1 : r.run;
    r.lv = res === 'win' ? Math.min(max, old + 0.25) : down ? Math.max(min, old - 0.5) : old;
    return r.lv - old;
  }

  const EATS = ['Măm! Mình ăn {q} nhé!', 'Hihi, mình ăn được {q} rồi!', 'Ngon quá! Mình ăn {q} của bạn rồi.'];
  const OUCH = ['Ối, mất {q} rồi!', 'Á, {q} của mình!', 'Bạn ăn mất {q} của mình rồi, giỏi thế!'];
  const CHAT = ['Tới lượt bạn!', 'Bạn đi đi!', 'Mình đi xong rồi, tới bạn nhé!', 'Bạn nghĩ kĩ rồi hãy đi nhé!'];
  const GREAT = ['Nước hay quá! 👏', 'Wow, bạn đi giỏi ghê! ✨', 'Nước này hay thật! 🌟'];

  UI.MODES.game = (q, area, api, ctx) => {
    const pn = App.Store.state.pet.name;
    const kind = q.kind, rule = G.KINDS[kind], span = q.lvs || [1, 3];
    const store = box();
    const keep = store.saved[q.gid];
    let g = G.unpack(keep);
    const resumed = !!g;
    const level = () => Math.min(span[1], Math.max(span[0], recOf(q.gid).lv || span[0]));
    if (!g) { g = G.start(kind, level()); delete store.saved[q.gid]; }
    let hints = resumed ? keep.hints || 0 : 0, undos = resumed ? keep.undos || 0 : 0;

    q.fen = C.fen(g.pos);
    const board = ctx.board();
    const brain = Brain();
    // busy: đang đi quân hoặc thú cưng đang nghĩ · asking: đang hỏi bé có muốn đi lại không · run: mỗi lần đổi lượt tăng 1, việc cũ tự bỏ
    let alive = true, busy = false, over = false, asking = false, run = 0;
    let tips = null, hintStep = 0, hinted = '', warned = 0, eyes = new Map(), told = new Set(), best = [];
    let guard = store.guard[kind] != null ? store.guard[kind] : kind !== 'full';
    const say = (t, warn, voice) => ctx.say(t, warn, voice);
    const fill = (list, p) => pick(list).replace('{q}', nm(p));

    // ---- Phần bên phải: lượt đi, quân đã ăn, nút ----
    const turnText = h('b'), turnNo = h('span');
    const turn = h('div.cm-turn', h('i'), turnText, turnNo);
    const side = { w: h('div.cm-caps'), b: h('div.cm-caps') };
    const sums = { w: h('b.cm-sum'), b: h('b.cm-sum') };
    const score = h('div.cm-score',
      h('div.cm-side', h('span.cm-who', 'Bé ăn'), side.w, sums.w),
      h('div.cm-side.b', h('span.cm-who', `${pn} ăn`), side.b, sums.b));
    const tool = (icon, label, on, cls = '') => h('button.btn.white.cm-tool', { type: 'button', class: cls, onclick: on }, h('span', icon), h('small', label));
    const left = h('em');
    const bHint = tool('💡', 'Gợi ý', () => hint());
    bHint.appendChild(left);
    const bUndo = tool('↩️', 'Đi lại', () => { if (!busy && !over) { App.Sound.play('tap'); undo(); } });
    const bGuard = tool('🛡️', 'Ô bị canh', () => { App.Sound.play('tap'); guard = !guard; store.guard[kind] = guard; App.Store.save(); shield(); say(guard ? 'Ô đỏ là chỗ quân của mình đang canh. Bạn nhớ tránh nhé!' : 'Tắt ô đỏ rồi. Bạn tự nhìn xem ô nào bị canh nhé!'); });
    const tools = h('div.cm-tools', bHint, bUndo, bGuard);
    const bNew = h('button.cm-link', { type: 'button', onclick: () => fresh() }, '🔄 Ván mới');
    const bCount = h('button.cm-link', { type: 'button', onclick: () => stopEarly() }, '🏁 Dừng và đếm điểm');
    const links = h('div.cm-links', bNew, bCount);
    const ask = h('div.cm-ask');
    const panel = h('div.cm-panel', turn, score, tools, ask, links);
    api.card.classList.add('ch-game'); // bàn cờ chừa chỗ cho bảng nút (xem css)
    area.appendChild(panel);
    ask.hidden = true;

    function caps(el, list) {
      const key = list.join('');
      if (el.dataset.k === key) return;
      el.dataset.k = key;
      el.innerHTML = '';
      list.slice().sort((a, b) => C.VALUE[C.typeOf(b)] - C.VALUE[C.typeOf(a)]).forEach((p) => el.appendChild(h('span', { html: C.svg(p) })));
    }
    function draw() {
      const mine = g.pos.turn === 'w', pts = G.points(g);
      turn.className = 'cm-turn' + (over ? ' over' : mine && !asking ? ' me' : '');
      turnText.textContent = over ? 'Hết ván' : asking ? `${pn} hỏi bé` : mine ? 'Lượt của bé' : `${pn} đang nghĩ`;
      const n = G.turnNo(g);
      turnNo.textContent = rule.turns ? `Lượt ${Math.min(n, rule.turns)}/${rule.turns}` : `Lượt ${n}`;
      score.hidden = kind === 'mate';
      caps(side.w, g.caps.w); caps(side.b, g.caps.b);
      for (const c of ['w', 'b']) sums[c].textContent = kind === 'pawns' ? `${g.caps[c].length}` : `${pts[c]} điểm`;
      left.textContent = String(Math.max(0, rule.hints - hints));
      bHint.classList.toggle('off', hints >= rule.hints && !hintStep);
      bUndo.classList.toggle('off', !g.snaps.length);
      bGuard.classList.toggle('on', guard);
      bCount.hidden = kind !== 'full' || G.turnNo(g) < 20;
      tools.hidden = links.hidden = over || asking;
      ask.hidden = !(over || asking);
    }
    const shield = () => { if (guard && !over) board.showDanger(true); else board.clear('danger'); draw(); };
    // Tô xanh nước thú cưng vừa đi để bé dễ nhìn ra
    const trail = (m) => { board.clear('went'); if (m) { board.mark(m.from, 'went'); board.mark(m.to, 'went'); } };
    const wipe = () => board.clear('hl', 'no', 'ok', 'sel', 'mv', 'cap', 'mate');
    const legal = (i) => { let l = eyes.get(i); if (!l) eyes.set(i, l = G.legal(g, i)); return l; };
    const find = (x) => (x ? G.legal(g, x.from).find((m) => m.to === x.to) : null);
    const myTurn = () => !busy && !over && !asking && g.pos.turn === 'w';
    const same = (my) => alive && my === run;
    const save = () => {
      if (g.moves.length) store.saved[q.gid] = G.pack(g, { hints, undos, t: Date.now() }); else delete store.saved[q.gid];
      App.Store.save();
    };

    // ---- Lượt của bé ----
    function kidTurn(text, warn, voice) {
      run++;
      busy = asking = false;
      hintStep = 0; hinted = '';
      eyes = new Map();
      tips = brain.ask('coach', { fen: C.fen(g.pos), rules: kind, seen: g.seen }); // nghĩ trước: để gợi ý và nhắc bé
      shield();
      save();
      if (kind !== 'pawns' && kind !== 'fight' && C.inCheck(g.pos, 'w')) { say('⚡ Chiếu! Vua của bạn đang bị nhắm, bạn cứu Vua nhé!', true, true); return; }
      // Nước đặc biệt bé chưa học: giải thích đúng lúc đi được (mỗi ván một lần)
      const all = kind === 'full' ? C.allLegal(g.pos) : [];
      if (all.some((m) => m.epCap != null)) { tell('ep', 'Mẹo hay: Tốt của bạn bắt được Tốt vừa đi hai bước! Chạm vào Tốt để xem ô đó.'); return; }
      if (all.some((m) => m.castle) && tell('castle', 'Bạn nhập thành được rồi: chạm Vua, rồi chạm ô cách Vua hai ô. Xe sẽ nhảy qua che cho Vua!')) return;
      if (text) say(text, warn, voice);
    }
    const tell = (key, text) => { if (told.has(key)) return false; told.add(key); say('💡 ' + text, false, true); return true; };

    const mover = UI.Mover(board, {
      enabled: myTurn,
      movesOf: (i) => { const p = g.pos.b[i]; if (!p || C.colorOf(p) !== 'w') return null; const l = legal(i); return l.length ? l : null; },
      onMove: (m) => kidMove(m),
      onBadTap: (i) => {
        const p = g.pos.b[i];
        if (!p) return;
        if (C.colorOf(p) === 'b') say('Đó là quân của mình. Bạn đi quân trắng nhé!', true);
        else if (!C.pseudo(g.pos, i).length) say(`${nm(p)} này đang bị chặn, chưa đi được.`, true);
        else if (C.inCheck(g.pos, 'w')) say('Vua đang bị chiếu! Quân này chưa cứu được Vua, bạn thử quân khác nhé!', true);
        else say(`${nm(p)} này đang che cho Vua. Nếu đi, Vua sẽ bị chiếu đó!`, true);
      },
    });

    async function kidMove(m) {
      const my = ++run, before = g.pos, think = tips, atHint = hinted;
      busy = true;
      wipe(); trail(null); board.clear('danger');
      UI.moveSound(board, m);
      G.play(g, m);
      draw();
      await board.move(m, g.pos);
      if (!same(my)) return;
      const info = await think.catch(() => null);
      if (!same(my)) return;
      const end = G.judge(g);
      const my1 = info && info.list.find((x) => x.from === m.from && x.to === m.to);
      if (my1) {
        const top = info.list[0].score, gap = my1.score - info.list[Math.min(info.list.length - 1, 4)].score;
        const good = my1.score >= top - 15;
        best.push({ n: g.snaps.length, pos: before, m, next: g.pos,
          v: (good ? Math.min(gap, 900) + (m.cap ? C.VALUE[C.typeOf(m.cap)] * 25 : 0) + (m.promo ? 900 : 0) : my1.score - top) * (atHint === C.uci(m) ? 0.3 : 1) + (end && end.why === 'mate' ? 5000 : 0) });
        my1.great = good && gap >= 150 && atHint !== C.uci(m) && !end;
      }
      const slip = slipOf(m, my1, info, end);
      if (slip) { shield(); question(slip.text, slip.marks, '↩️ Đi lại', undo, 'Cứ đi thế', () => { wipe(); if (end) finish(end); else petTurn(m, null); }); return; }
      if (end) finish(end); else petTurn(m, my1);
    }

    // Bé sắp mất quân quý (hoặc làm ván cờ hòa trong khi đang thắng): thú cưng nhắc trước khi đi tiếp
    function slipOf(m, x, info, end) {
      if (end) return end.why === 'stalemate' ? { text: 'Khoan đã! Đi thế thì mình hết nước đi mà không bị chiếu, ván cờ sẽ hòa mất. Bạn muốn đi lại không?' } : null;
      if (!x || !x.reply || (kind !== 'mate' && warned >= G.warnLimit(g))) return null;
      const lost = info.list[0].score - x.score, r = x.reply, p = g.pos.b[r.to];
      const marks = () => { board.mark(r.from, 'hl'); board.mark(r.to, 'no'); };
      let text = '';
      if (x.score < -90000 && info.list[0].score > -90000) text = kind === 'pawns' ? 'Khoan đã! Đi thế thì Tốt của mình chạy tới hàng cuối trước mất. Bạn muốn đi lại không?' : 'Khoan đã! Đi thế thì mình chiếu hết được đó. Bạn muốn đi lại không?';
      else if (p && C.colorOf(p) === 'w' && lost >= (kind === 'pawns' ? 70 : 200)) text = `Khoan đã! ${nm(p)} của bạn sắp bị ${nm(g.pos.b[r.from])} đen ăn đó. Bạn muốn đi lại không?`;
      if (!text) return null;
      warned++;
      return { text, marks };
    }
    // Hỏi bé một câu có hai nút, đặt ngay chỗ các nút công cụ
    function question(text, marks, yes, onYes, no, onNo) {
      asking = true;
      busy = false;
      App.Sound.play('pop');
      App.UI.petAnim(ctx.pet, 'oops');
      if (marks) marks();
      ask.innerHTML = '';
      const go = (f) => () => { if (!asking) return; asking = false; App.Sound.play('tap'); draw(); f(); };
      ask.append(h('div.cm-two', h('button.btn.green', { type: 'button', onclick: go(onYes) }, yes), h('button.btn.white', { type: 'button', onclick: go(onNo) }, no)));
      say(text, true, true);
      draw();
    }

    function undo() {
      if (!G.undo(g)) { say('Bạn chưa đi nước nào mà!'); return; }
      undos++;
      best = best.filter((b) => b.n <= g.snaps.length);
      mover.select(-1);
      wipe(); trail(null);
      board.draw(g.pos);
      kidTurn('Bàn cờ quay lại rồi. Bạn tìm nước khác nhé!');
    }

    async function hint() {
      if (!myTurn()) return;
      App.Sound.play('tap');
      if (!hintStep && hints >= rule.hints) { say('Hết lượt gợi ý rồi. Bạn tự nghĩ nhé, bạn làm được mà! 💪', false, true); return; }
      const my = run, info = await tips.catch(() => null);
      const m = same(my) && myTurn() && info && find(info.best);
      if (!m) return;
      const ex = G.explain(g, m);
      mover.select(-1);
      board.clear('hl');
      board.mark(m.from, 'hl');
      hinted = C.uci(m);
      if (!hintStep) { hints++; hintStep = 1; say(`💡 ${ex.piece} Chạm Gợi ý lần nữa để xem đi tới đâu.`, false, true); }
      else { hintStep = 2; mover.select(m.from); board.mark(m.to, 'hl'); say(`💡 ${ex.move}`, false, true); }
      draw();
      save();
    }

    // ---- Lượt của thú cưng ----
    async function petTurn(m, mine) {
      const my = ++run, t0 = Date.now();
      busy = true;
      draw();
      ctx.pet.classList.add('cm-think');
      if (m.castle) say('Nhập thành đẹp quá! Vua của bạn an toàn rồi.');
      else if (kind !== 'fight' && kind !== 'pawns' && C.inCheck(g.pos, 'b')) { say('Á, Vua mình bị chiếu! Để mình chạy…'); App.UI.petAnim(ctx.pet, 'oops'); }
      else if (m.cap) { say(fill(OUCH, m.cap)); App.UI.petAnim(ctx.pet, 'oops'); }
      else if (mine && mine.great) { say(pick(GREAT)); App.UI.petAnim(ctx.pet, 'jump'); }
      else say('Để mình nghĩ xem… 🤔');
      const x = await brain.ask('choose', { fen: C.fen(g.pos), rules: kind, lv: g.lv, seen: g.seen }).catch(() => null);
      await sleep(Math.max(0, (m.cap || (mine && mine.great) ? 1200 : 800) + Math.random() * 500 - (Date.now() - t0)));
      if (!same(my)) return;
      ctx.pet.classList.remove('cm-think');
      const r = find(x) || C.allLegal(g.pos)[0];
      wipe();
      UI.moveSound(board, r);
      G.play(g, r);
      trail(r);
      await board.move(r, g.pos);
      if (!same(my)) return;
      const end = G.judge(g);
      if (end) {
        // Thua (hoặc mất Hậu): cho bé đi lại một nước để thử cách khác, hoặc xem kết quả
        if ((end.res === 'loss' && end.why !== 'points') || end.why === 'noqueen') {
          draw();
          if (end.why === 'mate') board.mark(C.kingOf(g.pos, 'w'), 'mate');
          question(`${WHY(end, true)} Bạn có muốn đi lại một nước để thử cách khác không?`, null, '↩️ Đi lại', undo, 'Xem kết quả ▶', () => finish(end));
        } else finish(end);
        return;
      }
      let line = '';
      if (r.castle) line = 'Mình nhập thành: Vua đi hai ô, Xe nhảy qua đứng cạnh Vua. Vua mình an toàn hơn rồi!';
      else if (r.epCap != null) line = 'Mình bắt Tốt qua đường! Tốt của bạn vừa đi hai bước ngang Tốt mình thì mình được ăn chéo ra phía sau.';
      else if (r.promo) line = 'Tốt của mình tới hàng cuối, thành Hậu rồi! 👑';
      else if (r.cap) line = fill(EATS, r.cap);
      else line = kind === 'fight' && G.turnNo(g) === rule.turns ? 'Đây là lượt cuối cùng của bạn đó!' : pick(CHAT);
      kidTurn(line, false, !!(r.castle || r.epCap != null || r.promo));
    }

    // ---- Hết ván ----
    // talk: lời thú cưng nói ("mình", "bạn"); không thì là chữ trên bảng kết quả ("bé", tên thú cưng)
    function WHY(end, talk) {
      const p = G.points(g), me = end.res === 'win';
      const kid = talk ? 'bạn' : 'bé', Kid = talk ? 'Bạn' : 'Bé', pet = talk ? 'mình' : pn, Pet = talk ? 'Mình' : pn;
      return {
        promo: me ? `Tốt của ${kid} tới hàng cuối trước!` : `Tốt của ${pet} tới hàng cuối trước rồi.`,
        all: me ? `${Kid} ăn hết quân của ${pet} rồi!` : `${Pet} ăn hết quân của ${kid} rồi.`,
        stuck: 'Tốt hai bên chặn nhau, không ai đi được nữa.',
        points: `${g.moves.length < rule.turns * 2 ? 'Không còn nước đi' : `Hết ${rule.turns} lượt`}: ${kid} được ${p.w} điểm, ${pet} được ${p.b} điểm.`,
        mate: me ? 'Chiếu hết! Vua đen không còn đường chạy.' : `Chiếu hết! Vua của ${kid} không còn đường chạy.`,
        stalemate: `${g.pos.turn === 'b' ? Pet : Kid} hết nước đi nhưng Vua không bị chiếu, nên hòa.`,
        noqueen: 'Mất Hậu rồi nên không chiếu hết được nữa.',
        slow: `Đã đi ${rule.turns} nước mà chưa chiếu hết được.`,
        few: 'Hai bên không còn đủ quân để chiếu hết.',
        repeat: 'Thế cờ này đã gặp lại ba lần, nên hòa.',
        fifty: 'Đi 50 nước mà không ai ăn quân, nên hòa.',
        count: `Đếm điểm quân ăn được: ${kid} ${p.w} điểm, ${pet} ${p.b} điểm.`,
      }[end.why];
    }
    const TITLE = { win: '🏆 Bé thắng rồi!', draw: '🤝 Ván này hòa!', loss: `${pn} thắng ván này!` };
    const nameMove = (b) => {
      const t = nm(b.m.piece), next = b.next;
      if (kind !== 'pawns' && kind !== 'fight' && C.isMate(next)) return `${t} chiếu hết!`;
      if (b.m.promo) return b.m.cap ? `Tốt ăn ${nm(b.m.cap)} và tới hàng cuối` : 'Tốt tới hàng cuối';
      if (b.m.cap) return `${t} ăn ${nm(b.m.cap)}`;
      if (b.m.castle) return 'Nhập thành';
      if (C.typeOf(b.m.piece) !== 'k' && C.attacked(b.pos, b.m.from, 'b') && !C.attacked(next, b.m.to, 'b')) return `Cứu ${t} khỏi bị ăn`;
      return `${t} đi tới ô ${C.nameOf(b.m.to)}`;
    };

    function finish(end) {
      run++;
      over = true; busy = asking = false;
      mover.select(-1);
      wipe(); board.clear('danger');
      delete store.saved[q.gid];
      const win = end.res === 'win';
      const up = keepScore(q.gid, end.res, g, hints, undos, span);
      q.points = { n: 3, ok: { win: 3, draw: 2, loss: 1 }[end.res] };
      q.result = { res: end.res, why: WHY(end), moves: Math.ceil(g.moves.length / 2), hints, undos, pet: pn };
      App.Store.save();
      if (end.why === 'mate') {
        const k = C.kingOf(g.pos, g.pos.turn);
        board.mark(k, 'mate');
        setTimeout(() => { if (alive) board.topple(k, !win); }, 350);
      }
      if (win) { if (end.why !== 'mate') { board.react(true); board.party('w'); } App.Sound.play('levelup'); App.UI.confetti(50); App.UI.petAnim(ctx.pet, 'jump'); App.UI.hearts(ctx.pet); }
      else App.UI.petAnim(ctx.pet, 'jump');
      const star = best.filter((b) => b.v > -60).sort((a, b) => b.v - a.v)[0]; // chỉ khen nước thật sự tốt
      ask.innerHTML = '';
      ask.append(
        h('div.cm-end', { class: end.res },
          h('b.cm-title', TITLE[end.res]),
          h('p', WHY(end)),
          star ? h('div.cm-star', h('span', '🌟'), h('div', h('small', 'Nước hay nhất của bé'), h('b', nameMove(star))), h('button.btn.white', { type: 'button', onclick: () => { App.Sound.play('tap'); replay(star); } }, '▶ Xem')) : null),
        h('button.btn.green.ch-go', { type: 'button', onclick: () => { App.Sound.play('tap'); api.done(win); } }, 'Tiếp tục ▶'));
      draw();
      const tail = up > 0 ? ' Lần sau mình sẽ chơi giỏi hơn một chút nhé!' : '';
      say(win ? `Chúc mừng bạn! Bạn chơi hay lắm!${tail}` : (end.res === 'draw' ? 'Hai đứa mình giỏi ngang nhau!' : 'Ván này khó ghê!') + (star ? ' Bạn có một nước rất hay, xem lại nhé!' : ' Mình chơi ván nữa nhé!'), false, true);
      if (star && end.res !== 'win') { const my = run; setTimeout(() => { if (same(my)) replay(star); }, 3200); }
    }
    // Bày lại thế cờ lúc đó và đi lại nước hay nhất của bé
    async function replay(b) {
      const my = ++run;
      wipe(); trail(null);
      board.draw(b.pos);
      board.mark(b.m.from, 'ok');
      await sleep(900);
      if (!same(my)) return;
      board.mark(b.m.to, 'ok');
      await sleep(350);
      if (!same(my)) return;
      UI.moveSound(board, b.m);
      await board.move(b.m, b.next);
      if (!same(my)) return;
      board.react(true);
      say(`🌟 ${nameMove(b)}: nước hay nhất ván này!`, false, true);
    }

    async function fresh() {
      if (over) return;
      App.Sound.play('tap');
      if (g.moves.length > 5) {
        const ok = await App.UI.confirm('Chơi ván mới?', 'Ván đang chơi sẽ bỏ đi và bày quân lại từ đầu.', 'Ván mới', 'Chơi tiếp');
        if (!ok || !alive || over) return;
      }
      g = G.start(kind, level());
      hints = undos = warned = 0;
      best = []; told = new Set();
      ctx.pet.classList.remove('cm-think');
      mover.select(-1);
      wipe(); trail(null);
      board.draw(g.pos);
      kidTurn('Ván mới bắt đầu! Bạn đi trước nhé.');
    }
    async function stopEarly() {
      if (!myTurn()) return;
      App.Sound.play('tap');
      const p = G.points(g);
      const ok = await App.UI.confirm('Dừng ván cờ ở đây?', `Bé ăn được ${p.w} điểm, ${pn} ăn được ${p.b} điểm.\nHơn từ 3 điểm là thắng.`, 'Dừng và đếm điểm', 'Chơi tiếp');
      if (ok && alive && myTurn()) finish(G.count(g));
    }

    kidTurn(resumed ? 'Mình chơi tiếp ván đang dở nhé! Tới lượt bạn.'
      : 'Mình cầm quân đen. Bạn cầm quân trắng, đi trước nhé!' + (kind === 'full' && C.viewMode() === '3d' ? ' Bấm 🎥 để nhìn bàn cờ từ trên cao cho dễ.' : ''));
    G.live = () => ({ g, busy, over, asking, hints, undos, best }); // dùng khi kiểm thử
    return {
      showResult() {}, retry() {}, reveal() {},
      destroy() { alive = false; api.card.classList.remove('ch-game'); run++; brain.close(); App.Speech.stop(); },
    };
  };
})(window.App);
