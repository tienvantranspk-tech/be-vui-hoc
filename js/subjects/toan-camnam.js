/* Toán cầm nắm: thao tác với đồ vật như trên lớp, để bé "thấy" được con số.
     sticks   – que tính: lấy đủ số que (bó 10 que thành 1 chục), gộp hai nhóm rồi bó lại (cộng có nhớ),
                bớt que và tháo bó khi thiếu que lẻ (trừ có nhớ)
     pvblocks – khối trăm, thanh chục, khối lẻ: xếp đủ một số có ba chữ số, 10 cái thì đổi lên hàng trên
     groups   – chia đồ vật vào đĩa / cho các bạn: phép nhân (mỗi đĩa bằng nhau) và phép chia (chia đều)
   Dạng tự chấm như clockset: sai thì gợi ý, sai nhiều thì app làm mẫu; xong gọi api.done(làm đúng ngay từ đầu).
   Cuối file: gắn các bài này vào chặng của sách (không đổi mã chặng, tiến độ cũ của bé giữ nguyên). */
(function (App) {
  'use strict';
  const U = App.U;
  const { h, rand, pick, shuffle } = U;
  const QT = App.QTypes;
  const noop = () => {};
  const shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const fillSlot = (api, v) => { if (api.slot) { api.slot.textContent = v; api.slot.classList.add('filled'); } };

  // Câu hỏi cuối bài: chọn kết quả (3 nút số to)
  function askResult(box, label, answer, wrongs, onDone) {
    const opts = shuffle(U.uniq([answer, ...wrongs.filter((w) => w >= 0 && w !== answer)]).slice(0, 3));
    let miss = 0;
    const row = h('div.cn-pick');
    const wrap = h('div.cn-ask', h('div.cn-ask-t', label), row);
    opts.forEach((v) => {
      const b = h('button.opt.cn-opt', { type: 'button' }, String(v));
      b.addEventListener('click', () => {
        if (wrap.done) return;
        if (v === answer) {
          wrap.done = true;
          b.classList.add('correct');
          App.Sound.play('tap');
          onDone(miss);
        } else {
          miss++;
          App.Sound.play('wrong');
          b.classList.add('wrong');
          b.disabled = true;
          shake(row);
        }
      });
      row.appendChild(b);
    });
    box.appendChild(wrap);
    setTimeout(() => wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
    return wrap;
  }

  // ===================================================================
  // 1. Que tính. q: { mode:'make', n } | { mode:'add', a, b } | { mode:'sub', a, b }
  // ===================================================================
  const stick = () => h('i.stk');
  const bundle = () => h('div.bdl', Array.from({ length: 10 }, stick), h('b.rib'));
  QT.sticks = {
    render(q, area, api) {
      let mistakes = 0, finished = false, step = 'work';
      // các nhóm que trên bàn: t = số bó chục, o = số que lẻ
      let G = q.mode === 'add' ? [{ t: Math.floor(q.a / 10), o: q.a % 10, cls: 'ga', lbl: q.a }, { t: Math.floor(q.b / 10), o: q.b % 10, cls: 'gb', lbl: q.b }]
        : q.mode === 'sub' ? [{ t: Math.floor(q.a / 10), o: q.a % 10, cls: 'ga' }] : [{ t: 0, o: 0, cls: 'ga' }];
      let taken = 0; // trừ: số que đã bớt
      const takenLog = [];
      const table = h('div.st-table');
      const tray = h('div.st-tray');
      const count = h('div.st-count');
      const note = h('div.sv-hint');
      const tools = h('div.tr-btns');
      const check = h('button.btn.green.check-btn', { type: 'button' }, 'Kiểm tra ✓');
      const box = h('div.cn-box', table, q.mode === 'sub' ? tray : null, count, tools);
      area.append(box, note);
      const tip = (t) => { note.textContent = t ? '💡 ' + t : ''; };

      const btn = (label, cls, fn) => { const b = h('button.btn.small', { type: 'button', class: cls }, label); b.addEventListener('click', () => { if (finished) return; App.Sound.play('tap'); fn(); }); return b; };
      function draw() {
        table.innerHTML = '';
        G.forEach((g, gi) => {
          const grp = h('div.st-group', { class: g.cls });
          for (let k = 0; k < g.t; k++) {
            const b = bundle();
            b.addEventListener('click', () => tapBundle(gi));
            grp.appendChild(b);
          }
          const loose = h('div.st-loose');
          for (let k = 0; k < g.o; k++) {
            const s = stick();
            s.addEventListener('click', () => tapStick(gi));
            loose.appendChild(s);
          }
          if (g.o) grp.appendChild(loose);
          if (!g.t && !g.o) grp.appendChild(h('span.st-empty', q.mode === 'make' ? 'Bàn còn trống – bấm nút bên dưới để lấy que' : '0'));
          table.appendChild(G.length > 1 ? h('div.st-col', h('div.st-lbl', `${g.lbl} que`), grp) : grp);
          if (G.length > 1 && gi === 0) table.appendChild(h('div.st-plus', '+'));
        });
        const g = G[0];
        count.innerHTML = '';
        if (G.length === 1) count.append(h('span.cn-pill.t', `🎀 ${g.t} chục`), h('span.cn-pill.o', `✏️ ${g.o} que lẻ`));
        if (q.mode === 'sub') {
          tray.innerHTML = '';
          tray.append(h('span.st-tray-l', `Bớt đi: ${taken}/${q.b} que`), h('div.st-tray-in', Array.from({ length: Math.floor(taken / 10) }, bundle).concat(Array.from({ length: taken % 10 }, stick))));
        }
        drawTools();
      }
      function drawTools() {
        tools.innerHTML = '';
        const g = G[0];
        if (step === 'ask' || finished) return;
        if (q.mode === 'make') {
          tools.append(btn('➕ 1 bó chục', 'white', () => { g.t++; tip(''); draw(); }), btn('➕ 1 que', 'white', () => { g.o++; tip(''); draw(); }));
          if (g.o >= 10) tools.appendChild(btn('🎀 Bó 10 que lại', 'orange pulse', tie));
          tools.appendChild(check);
        } else if (q.mode === 'add') {
          if (G.length > 1) tools.appendChild(btn('🤝 Gộp lại', 'orange pulse', merge));
          else if (g.o >= 10) tools.appendChild(btn('🎀 Bó 10 que lại', 'orange pulse', tie));
        } else if (q.mode === 'sub') {
          const need = q.b - taken;
          // chỉ nhắc tháo bó khi còn phải bớt ít hơn 10 que mà que lẻ không đủ
          if (g.t > 0) tools.appendChild(btn('✂️ Tháo 1 bó', need < 10 && g.o < need ? 'orange pulse' : 'white', untie));
          if (taken) tools.appendChild(btn('↩️ Trả lại', 'white', giveBack));
        }
      }
      function tie() {
        const g = G[0];
        if (g.o < 10) return;
        g.o -= 10; g.t++;
        App.Sound.play('pop');
        draw();
        const last = table.querySelectorAll('.bdl');
        if (last.length) last[last.length - 1].classList.add('new');
        tip('');
        if (q.mode === 'add' && g.o < 10) setTimeout(askAdd, 450);
      }
      function untie() {
        const g = G[0];
        if (!g.t) return;
        g.t--; g.o += 10;
        App.Sound.play('pop');
        tip('Một bó là 10 que lẻ đó!');
        draw();
      }
      function merge() {
        const [a, b] = G;
        G = [{ t: a.t + b.t, o: a.o + b.o, cls: 'ga merged' }];
        App.Sound.play('pop');
        draw();
        const g = G[0];
        if (g.o >= 10) tip(`Có ${g.o} que lẻ – đủ 10 que thì bó lại thành 1 chục nhé! 🎀`);
        else setTimeout(askAdd, 450);
      }
      function askAdd() {
        if (step === 'ask') return;
        step = 'ask';
        drawTools();
        const s = q.a + q.b;
        askResult(box, `Có tất cả bao nhiêu que tính?  ${q.a} + ${q.b} = ?`, s, [s - 10, s + 10, s + 1], (m) => { mistakes += m; fillSlot(api, s); finish(); });
      }
      function tapBundle(gi) {
        if (finished || step === 'ask') return;
        const g = G[gi];
        if (q.mode === 'make') { g.t--; App.Sound.play('tap'); draw(); return; }
        if (q.mode !== 'sub') return;
        const need = q.b - taken;
        if (need >= 10) { g.t--; taken += 10; takenLog.push(10); App.Sound.play('tap'); draw(); afterTake(); }
        else { tip(need ? `Chỉ cần bớt thêm ${need} que lẻ. Không đủ que lẻ thì bấm ✂️ Tháo 1 bó nhé!` : 'Đã bớt đủ rồi!'); shake(tools); }
      }
      function tapStick(gi) {
        if (finished || step === 'ask') return;
        const g = G[gi];
        if (q.mode === 'make') { g.o--; App.Sound.play('tap'); draw(); return; }
        if (q.mode !== 'sub') return;
        if (taken >= q.b) { tip('Đã bớt đủ rồi!'); return; }
        g.o--; taken++; takenLog.push(1);
        App.Sound.play('tap');
        draw();
        afterTake();
      }
      function giveBack() {
        const g = G[0];
        const k = takenLog.pop();
        if (!k) return;
        taken -= k;
        if (k === 10) g.t++; else g.o++;
        draw();
      }
      function afterTake() {
        if (taken < q.b) return;
        step = 'ask';
        drawTools();
        const d = q.a - q.b;
        askResult(box, `Còn lại bao nhiêu que tính?  ${q.a} − ${q.b} = ?`, d, [d + 10, d - 10, d + 1], (m) => { mistakes += m; fillSlot(api, d); finish(); });
      }
      check.addEventListener('click', () => {
        if (finished) return;
        const g = G[0], total = g.t * 10 + g.o;
        if (total === q.n && g.o < 10) { App.Sound.play('tap'); fillSlot(api, q.n); finish(); return; }
        if (total === q.n) { tip('Đủ số que rồi! Có 10 que lẻ thì bó lại thành 1 chục nhé! 🎀'); return; }
        mistakes++;
        App.Sound.play('wrong');
        shake(table);
        const T = Math.floor(q.n / 10), O = q.n % 10;
        if (mistakes === 1) tip(`Bé đang có ${g.t} chục và ${g.o} que lẻ. Đếm lại nhé: mỗi bó là 10 que.`);
        else tip(`Số ${q.n} gồm ${T} chục và ${O} đơn vị: lấy ${T} bó chục và ${O} que lẻ.`);
        if (mistakes >= 3) { G = [{ t: T, o: O, cls: 'ga' }]; draw(); fillSlot(api, q.n); setTimeout(finish, 1000); }
      });
      function finish() {
        if (finished) return;
        finished = true;
        tools.innerHTML = '';
        tip('');
        api.done(mistakes === 0);
      }
      draw();
      if (q.mode === 'add') tip('Bấm “🤝 Gộp lại” để dồn hai nhóm que vào với nhau.');
      if (q.mode === 'sub') tip(`Chạm vào que để bớt đi ${q.b} que. Chạm vào cả bó để bớt 10 que.`);
      return { showResult: noop, retry: noop, reveal: noop };
    },
    check: () => true,
  };

  // ===================================================================
  // 2. Khối trăm – chục – đơn vị. q: { n } (xếp đủ số n)
  // ===================================================================
  const COLS = [['Trăm', 100, 'tram'], ['Chục', 10, 'chuc'], ['Đơn vị', 1, 'dv']];
  QT.pvblocks = {
    render(q, area, api) {
      let mistakes = 0, finished = false;
      const c = [0, 0, 0];
      const cols = h('div.pv-cols');
      const note = h('div.sv-hint');
      const check = h('button.btn.green.check-btn', { type: 'button' }, 'Kiểm tra ✓');
      area.append(h('div.cn-box', cols), check, note);
      const tip = (t) => { note.textContent = t ? '💡 ' + t : ''; };
      function draw() {
        cols.innerHTML = '';
        COLS.forEach(([name, , key], k) => {
          const pics = h('div.pv-pics', c[k] ? Array.from({ length: c[k] }, () => h('i', { class: 'pv-' + key })) : h('span.st-empty', '0'));
          const minus = h('button.icon-btn.pv-b', { type: 'button', 'aria-label': 'Bớt 1 ' + name.toLowerCase() }, '−');
          const plus = h('button.icon-btn.pv-b', { type: 'button', 'aria-label': 'Thêm 1 ' + name.toLowerCase() }, '+');
          minus.addEventListener('click', () => { if (finished || !c[k]) return; App.Sound.play('tap'); c[k]--; tip(''); draw(); });
          plus.addEventListener('click', () => { if (finished) return; App.Sound.play('tap'); c[k]++; tip(''); draw(); });
          const col = h('div.pv-col', { class: 'c' + k }, h('div.pv-h', name), pics, h('div.pv-ctl', minus, h('b.pv-n', String(c[k])), plus));
          if (k > 0 && c[k] >= 10) {
            const ex = h('button.btn.small.orange.pulse', { type: 'button' }, `🔄 Đổi 10 ${name.toLowerCase()} = 1 ${COLS[k - 1][0].toLowerCase()}`);
            ex.addEventListener('click', () => { if (finished) return; App.Sound.play('pop'); c[k] -= 10; c[k - 1]++; draw(); cols.querySelector('.c' + (k - 1)).classList.add('pop'); });
            col.appendChild(ex);
          }
          cols.appendChild(col);
        });
      }
      check.addEventListener('click', () => {
        if (finished) return;
        const v = c[0] * 100 + c[1] * 10 + c[2];
        const T = [Math.floor(q.n / 100), Math.floor(q.n / 10) % 10, q.n % 10];
        if (v === q.n && c[1] < 10 && c[2] < 10) { App.Sound.play('tap'); fillSlot(api, q.n); return finish(); }
        if (v === q.n) { tip('Đúng số rồi! Nhưng có 10 cái cùng loại thì đổi lên hàng bên trái nhé 🔄'); return; }
        mistakes++;
        App.Sound.play('wrong');
        shake(cols);
        tip(mistakes === 1 ? 'Đọc lại số: chữ số đầu là số trăm, rồi đến số chục, cuối cùng là số đơn vị.'
          : `${q.n} gồm ${T[0]} trăm, ${T[1]} chục và ${T[2]} đơn vị.`);
        if (mistakes >= 3) { c[0] = T[0]; c[1] = T[1]; c[2] = T[2]; draw(); fillSlot(api, q.n); setTimeout(finish, 1000); }
      });
      function finish() { if (finished) return; finished = true; check.remove(); tip(''); api.done(mistakes === 0); }
      draw();
      return { showResult: noop, retry: noop, reveal: noop };
    },
    check: () => true,
  };

  // ===================================================================
  // 3. Chia đồ vật vào nhóm. q: { op:'x'|':', a (mỗi nhóm), b (số nhóm), item, holder }
  //    x: xếp mỗi đĩa a cái → a × b;  ':' : chia đều a×b cái cho b bạn → (a×b) : b
  // ===================================================================
  QT.groups = {
    render(q, area, api) {
      let mistakes = 0, finished = false, asked = false, warned = false;
      const n = q.a * q.b;
      const hold = Array.from({ length: q.b }, () => 0);
      let pile = n;
      const pileEl = h('div.gr-pile');
      const holders = h('div.gr-holders');
      const note = h('div.sv-hint');
      const box = h('div.cn-box', h('div.gr-pile-wrap', h('span.gr-pile-l', q.op === 'x' ? '🧺 Rổ' : '🎁 Túi'), pileEl), holders);
      area.append(box, note);
      const tip = (t) => { note.textContent = t ? '💡 ' + t : ''; };
      function draw() {
        pileEl.innerHTML = '';
        for (let k = 0; k < pile; k++) pileEl.appendChild(h('span.gr-it', q.item));
        if (!pile) pileEl.appendChild(h('span.st-empty', 'Hết rồi!'));
        holders.innerHTML = '';
        hold.forEach((m, j) => {
          const items = h('div.gr-in');
          for (let k = 0; k < m; k++) {
            const it = h('button.gr-it', { type: 'button', 'aria-label': 'Lấy ra' }, q.item);
            it.addEventListener('click', (e) => { e.stopPropagation(); if (finished || asked) return; App.Sound.play('tap'); hold[j]--; pile++; draw(); });
            items.appendChild(it);
          }
          const el = h('button.gr-h', { type: 'button', class: q.op === 'x' ? 'plate' : 'kid' },
            h('span.gr-who', q.op === 'x' ? `Đĩa ${j + 1}` : q.holder[j % q.holder.length]), items,
            q.op === ':' || asked ? h('b.gr-n', String(m)) : null);
          el.addEventListener('click', () => put(j));
          holders.appendChild(el);
        });
      }
      function put(j) {
        if (finished || asked) return;
        if (!pile) { tip(q.op === 'x' ? 'Rổ hết rồi! Chạm vào đồ trong đĩa để lấy ra.' : 'Túi hết rồi! Chạm vào một món để lấy lại.'); return; }
        if (q.op === 'x' && hold[j] >= q.a) { tip(`Mỗi đĩa chỉ ${q.a} ${q.name} thôi!`); shake(holders.children[j]); return; }
        pile--; hold[j]++;
        App.Sound.play('pop');
        draw();
        const last = holders.children[j].querySelectorAll('.gr-it');
        if (last.length) last[last.length - 1].classList.add('new');
        if (!pile) done1();
      }
      function done1() {
        if (hold.every((m) => m === q.a)) {
          asked = true;
          tip('');
          draw();
          if (q.op === 'x') {
            box.appendChild(h('div.gr-sum', `${Array(q.b).fill(q.a).join(' + ')} = ${n}`));
            askResult(box, `${q.a} được lấy ${q.b} lần.  ${q.a} × ${q.b} = ?`, n, [n + q.a, n - q.a, q.a + q.b], fin);
          } else {
            box.appendChild(h('div.gr-sum', `Mỗi bạn được ${q.a} ${q.name}.`));
            askResult(box, `${n} : ${q.b} = ?`, q.a, [q.a + 1, q.a - 1, q.b === q.a ? q.a + 2 : q.b], fin);
          }
        } else {
          if (!warned) { mistakes++; warned = true; }
          App.Sound.play('wrong');
          shake(holders);
          tip(q.op === 'x' ? `Mỗi đĩa phải có ${q.a} ${q.name}. Chạm vào đồ trong đĩa để lấy ra, xếp lại nhé!` : 'Chưa chia đều rồi! Bạn nào nhiều hơn thì chạm vào để lấy bớt ra nhé.');
        }
      }
      function fin(m) { mistakes += m; fillSlot(api, q.op === 'x' ? n : q.a); finished = true; api.done(mistakes === 0); }
      draw();
      tip(q.op === 'x' ? `Chạm vào đĩa để đặt 1 ${q.name} vào đĩa.` : `Chạm vào một bạn để chia cho bạn ấy 1 ${q.name}. Chia lần lượt cho đều nhé!`);
      return { showResult: noop, retry: noop, reveal: noop };
    },
    check: () => true,
  };

  // ===================================================================
  // Các hàm tạo câu
  // ===================================================================
  const H = (App.Gen.toanHands = {});
  const say = (t) => t;
  // Lấy đủ số que tính
  H.sticksMake = (lo = 21, hi = 99) => () => {
    const n = rand(lo, hi);
    return { type: 'sticks', mode: 'make', n, skill: 'so.cautao', prompt: `🥢 Lấy đủ ${n} que tính.`, sub: 'Mỗi bó có 10 que (1 chục). Que lẻ đủ 10 thì bó lại.',
      big: `${n}`, bigRaw: true, speak: say(`Lấy đủ ${n} que tính. Mỗi bó có 10 que.`), coach: 'Bó 10 que thành 1 chục nhé! 🎀',
      explain: `${n} gồm ${Math.floor(n / 10)} chục và ${n % 10} đơn vị.` };
  };
  // Cộng qua 10 (b7): 9 + 5 → gộp, bó đủ 10
  H.add20Sticks = () => {
    const a = rand(6, 9), b = rand(11 - a, 9);
    return { type: 'sticks', mode: 'add', a, b, skill: 'pt.cong20', prompt: `🥢 Có ${a} que tính, thêm ${b} que tính. Gộp lại, bó đủ 10 que thành 1 chục rồi đếm xem có tất cả bao nhiêu que.`,
      big: `${a} + ${b} = ?`, speak: `Có ${a} que tính, thêm ${b} que tính. Gộp lại rồi bó đủ 10 que.`, coach: 'Gộp lại rồi bó đủ 10 que nhé! 🎀',
      explain: `${a} + ${b} = 10 + ${a + b - 10} = ${a + b}.` };
  };
  // Trừ qua 10 (b11): 13 − 5 → tháo bó
  H.sub20Sticks = () => {
    const a = rand(11, 18), b = rand(a - 9, 9);
    return { type: 'sticks', mode: 'sub', a, b: Math.max(b, (a % 10) + 1), skill: 'pt.tru20', prompt: `🥢 Có ${a} que tính, bớt đi ${Math.max(b, (a % 10) + 1)} que tính. Còn lại bao nhiêu que?`,
      big: `${a} − ${Math.max(b, (a % 10) + 1)} = ?`, speak: `Có ${a} que tính, bớt đi ${Math.max(b, (a % 10) + 1)} que tính.`, coach: 'Không đủ que lẻ thì tháo bó ra nhé! ✂️' };
  };
  // Cộng có nhớ trong phạm vi 100 (b19: hai chữ số + một chữ số; b20: hai chữ số + hai chữ số)
  H.sticksAdd = (two) => () => {
    let a, b;
    do { a = rand(12, 68); b = two ? rand(11, 39) : rand(3, 9); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
    return { type: 'sticks', mode: 'add', a, b, skill: 'pt.congnho', prompt: `🥢 Có ${a} que tính, thêm ${b} que tính. Gộp lại, bó 10 que lẻ thành 1 chục rồi tìm xem có tất cả bao nhiêu que.`,
      big: `${a} + ${b} = ?`, speak: `Có ${a} que tính, thêm ${b} que tính.`, coach: '10 que lẻ thì bó thành 1 chục – đó là “nhớ 1” đó! 🎀',
      explain: `${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}: bó 10 que thành 1 chục (nhớ 1). Có tất cả ${a + b} que.` };
  };
  // Trừ có nhớ (b22, b23)
  H.sticksSub = (two) => () => {
    let a, b;
    do { a = rand(21, 75); b = two ? rand(12, a - 6) : rand(3, 9); } while (a % 10 >= b % 10 || b >= a);
    return { type: 'sticks', mode: 'sub', a, b, skill: 'pt.trunho', prompt: `🥢 Có ${a} que tính, bớt đi ${b} que tính. Còn lại bao nhiêu que?`,
      big: `${a} − ${b} = ?`, speak: `Có ${a} que tính, bớt đi ${b} que tính.`, coach: 'Que lẻ không đủ thì tháo 1 bó ra – đó là “mượn 1 chục” đó! ✂️',
      explain: `${a % 10} không trừ được ${b % 10}: tháo 1 bó thành 10 que lẻ (mượn 1 chục). Còn lại ${a - b} que.` };
  };
  // Khối trăm, chục, đơn vị
  H.blocksMake = (kind) => () => {
    const n = kind === 'tram' ? rand(1, 9) * 100 : kind === 'tron' ? rand(11, 99) * 10 : rand(101, 999);
    return { type: 'pvblocks', n, skill: 'so.1000', prompt: `🧱 Xếp đủ số ${n} bằng các khối trăm, thanh chục và khối lẻ.`, sub: '1 trăm = 10 chục, 1 chục = 10 đơn vị.',
      big: `${n}`, bigRaw: true, speak: `Xếp đủ số ${n} bằng các khối trăm, thanh chục và khối lẻ.`, coach: 'Mỗi tấm là 1 trăm, mỗi thanh là 1 chục nhé! 🧱',
      explain: `${n} gồm ${Math.floor(n / 100)} trăm, ${Math.floor(n / 10) % 10} chục và ${n % 10} đơn vị.` };
  };
  const ITEMS = [['🍊', 'quả cam'], ['🍎', 'quả táo'], ['🍓', 'quả dâu'], ['🥕', 'củ cà rốt'], ['🍬', 'cái kẹo'], ['🧁', 'cái bánh'], ['🍪', 'cái bánh quy'], ['🥚', 'quả trứng'], ['🌸', 'bông hoa'], ['⭐', 'ngôi sao']];
  const KIDS = ['🧒', '👧', '👦', '🧑', '👶'];
  const wordOf = (w) => w.split(' ').slice(1).join(' ');
  // Phép nhân: mỗi đĩa a cái, b đĩa
  H.groupsMul = (...tables) => () => {
    let a, b;
    do { a = tables.length ? pick(tables) : rand(2, 5); b = rand(2, a === 5 ? 4 : 5); } while (a * b < 6);
    const [item, name] = pick(ITEMS.slice(0, 8));
    return { type: 'groups', op: 'x', a, b, item, name, word: wordOf(name), skill: 'pt.nhan', prompt: `🍽️ Có ${b} cái đĩa, mỗi đĩa ${a} ${name}. Bé xếp ${name.split(' ').slice(1).join(' ')} vào đĩa.`,
      big: `${a} × ${b} = ?`, speak: `Có ${b} cái đĩa, mỗi đĩa ${a} ${name}. Bé xếp vào đĩa nhé.`, coach: 'Mỗi đĩa phải bằng nhau nhé! 🍽️',
      explain: `${a} được lấy ${b} lần: ${Array(b).fill(a).join(' + ')} = ${a * b}, nên ${a} × ${b} = ${a * b}.` };
  };
  // Phép chia: chia đều n cái cho b bạn
  H.groupsDiv = (...divs) => () => {
    let a, b;
    do { b = divs.length ? pick(divs) : rand(2, 5); a = rand(2, b === 5 ? 4 : 5); } while (a * b < 6);
    const [item, name] = pick(ITEMS);
    const n = a * b;
    return { type: 'groups', op: ':', a, b, item, name, word: wordOf(name), holder: shuffle(KIDS), skill: 'pt.chia',
      prompt: `🎁 Chia đều ${n} ${name} cho ${b} bạn. Mỗi bạn được mấy ${name}?`, big: `${n} : ${b} = ?`,
      speak: `Chia đều ${n} ${name} cho ${b} bạn.`, coach: 'Chia lần lượt mỗi bạn một cái cho đều nhé! 🎁',
      explain: `Chia đều ${n} cho ${b} bạn, mỗi bạn được ${a}: ${n} : ${b} = ${a}.` };
  };

  // ===================================================================
  // Gắn vào chặng của sách (đặt sau câu đầu tiên để bé "cầm nắm" trước khi tính)
  // ===================================================================
  const ADD = {
    b1: [[H.sticksMake(21, 99), 1]],
    b7: [[H.add20Sticks, 1]], b7lt: [[H.add20Sticks, 1]], b8: [[H.add20Sticks, 1]],
    b11: [[H.sub20Sticks, 1]], b11lt: [[H.sub20Sticks, 1]], b12: [[H.sub20Sticks, 1]],
    b19: [[H.sticksAdd(false), 1]], b20: [[H.sticksAdd(true), 1]], b21: [[H.sticksAdd(true), 1]],
    b22: [[H.sticksSub(false), 1]], b23: [[H.sticksSub(true), 1]], b24: [[H.sticksSub(true), 1]],
    b33: [[H.sticksAdd(true), 1]],
    b37: [[H.groupsMul(), 2]], b38: [[H.groupsMul(), 1]], b39: [[H.groupsMul(2), 1]], b40: [[H.groupsMul(5), 1]],
    b41: [[H.groupsDiv(), 2]], b42: [[H.groupsDiv(), 1]], b43: [[H.groupsDiv(2), 1]], b44: [[H.groupsDiv(5), 1]], b45: [[H.groupsMul(2, 5), 1]],
    b48: [[H.blocksMake('tram'), 1]], b49: [[H.blocksMake('tron'), 1]], b51: [[H.blocksMake(), 2]], b52: [[H.blocksMake(), 1]], b54: [[H.blocksMake(), 1]],
  };
  // q.keep: khi bố mẹ chọn trộn câu nâng cao, câu cầm nắm không bị thay mất
  for (const k of Object.keys(ADD)) ADD[k] = ADD[k].map(([g, n]) => [() => Object.assign(g(), { keep: true }), n]);
  const sub = App.Curriculum && App.Curriculum.toan;
  if (sub) for (const t of sub.topics) for (const s of t.stages) {
    if (!ADD[s.id] || !s.plan || s.handsOn) continue;
    s.plan.splice(1, 0, ...ADD[s.id]);
    s.handsOn = true;
  }
})(window.App);
