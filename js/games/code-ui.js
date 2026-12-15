/* Đảo Lập Trình: dạng bài xếp thẻ lệnh (giao diện). Mục tiêu chính là rèn tư duy logic: nghĩ trước khi chạy.
   Bàn chơi bên trái, dải thẻ lệnh bên phải. Bé chạm thẻ để xếp chương trình rồi bấm Chạy, thú cưng đi theo từng thẻ.
   Màn "đoán trước" (lv.guess): chương trình có sẵn, bé nhẩm trong đầu rồi chọn ô bạn ấy sẽ dừng lại
   (hoặc chọn bức tranh bạn ấy sẽ vẽ ra, lv.opts), sau đó mới chạy.
   Gợi ý chỉ mở sau hai lần chạy chưa được, để bé tự nghĩ trước.
   Chạy thử không bị trừ gì. Lỗi thì bạn ấy dừng ngay chỗ đó, thẻ đang chạy được đánh dấu để bé tự sửa.
   Giải xong gọi api.done(gọn): gọn = dùng ít thẻ nhất và không cần gợi ý (tính vào số sao của chặng).
   Con trỏ ▏trên dải thẻ chỉ chỗ thẻ mới sẽ chen vào (ngay sau thẻ đang chọn), 🚩 là vị trí đầu chương trình.
   Vòng lặp là khung tím: chạm số để đổi số lần, chạm ↪ ở cuối khung để xếp tiếp ra phía ngoài.
   Bàn chơi có hai bản cùng các hàm start, reset, step, mark, cheer, destroy: bản 3D ở js/games/code3d.js, bản 2D (cho máy yếu) ở tệp này. */
(function (App) {
  'use strict';
  const { h } = App.U;
  const C = App.Code;
  const QT = App.QTypes;
  const noop = () => {};
  const STEP = 380; // bản 2D: thời gian đi một ô (mili giây)
  const svg = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
  const curl = (flip) => svg(`<g ${flip ? 'transform="translate(48 0) scale(-1 1)"' : ''} fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M35 39V25a10 10 0 0 0-10-10H13" stroke-width="7.5"/><path d="M20.500 6 11 15l9.500 9" stroke-width="7"/></g>`);
  const CARD = {
    U: { ico: '⬆️', name: 'lên', say: '⬆️' }, D: { ico: '⬇️', name: 'xuống', say: '⬇️' },
    L: { ico: '⬅️', name: 'trái', say: '⬅️' }, R: { ico: '➡️', name: 'phải', say: '➡️' },
    F: { svg: svg('<path d="M24 41V11M11.500 22.500 24 9.500l12.500 13" fill="none" stroke="#fff" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/>'), cls: 'k-go', name: 'Tiến', cap: 'Tiến', say: '“Tiến”' },
    l: { svg: curl(false), cls: 'k-left', name: 'Quay trái', cap: 'Trái', say: '“Quay trái”' },
    r: { svg: curl(true), cls: 'k-right', name: 'Quay phải', cap: 'Phải', say: '“Quay phải”' },
    x: { ico: '🔁', cls: 'k-loop', name: 'Lặp lại', cap: 'Lặp', say: '🔁' },
  };
  const kindOf = (t) => (C.isLoop(t) ? 'x' : t);
  const face = (t) => { const c = CARD[kindOf(t)]; if (!c.svg) return h('span.cd-ico', c.ico); const s = h('span.cd-ico'); s.innerHTML = c.svg; return s; };
  const sayCard = (t) => CARD[kindOf(t)].say + (C.isLoop(t) ? ` lặp ${t[1]} lần` : '');
  const TILE = { '#': '🌳', '^': '🪨', '~': '🌊' };
  const KIND = { '#': 'tree', '^': 'rock', '~': 'water' };
  const BUMP = { tree: 'đụng cây', rock: 'đụng đá', water: 'rơi xuống nước', edge: 'đi ra ngoài mép' };
  const shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const strip = (t) => t.replace(/⬆️/g, 'lên').replace(/⬇️/g, 'xuống').replace(/⬅️/g, 'trái').replace(/➡️/g, 'phải').replace(/🔁/g, 'vòng lặp').replace(/\p{Extended_Pictographic}|️|[“”]/gu, '').replace(/\s+/g, ' ').trim();

  // ===== Cách hiển thị: '3d' (nhìn nghiêng), 'top' (3D nhìn từ trên cao), '2d' =====
  const VIEWS = [['3d', '3D', 'Đảo bay 3D'], ['top', 'Trên', 'Nhìn từ trên cao'], ['2d', '2D', 'Bàn phẳng']];
  const can3D = () => !!App.Code3D && App.Code3D.supported();
  C.VIEWS = VIEWS;
  C.can3D = can3D;
  C.viewMode = () => { const m = App.Store.state.settings.codeView || '3d'; return m !== '2d' && can3D() ? m : '2d'; };

  // Ghi lại cách bé giải (để bố mẹ xem), không ảnh hưởng tới điểm các môn khác
  function record(id, { runs, fails, hints, tidy, first }) {
    const st = App.Store.state;
    const levels = st.code.levels;
    const o = levels[id] || (levels[id] = { n: 0, tidy: 0, first: 0, runs: 0, fails: 0, hints: 0, selfFix: 0, t: 0 });
    o.n++;
    if (tidy) o.tidy++;
    if (first) o.first = (o.first || 0) + 1; // đúng ngay lần chạy đầu: bé đã nghĩ xong trong đầu
    o.runs += runs;
    o.fails += fails;
    o.hints += hints;
    if (fails && !hints) o.selfFix++; // chạy lỗi rồi tự sửa được, không cần gợi ý
    o.t = Date.now();
  }

  // ===== Hình vẽ nhỏ của một tập nét (màn đoán bức tranh, nét mẫu trên bàn 2D) =====
  const line = (k) => { const e = C.edgeLine(k); return `x1="${e.x0 + 0.5}" y1="${e.y0 + 0.5}" x2="${e.x1 + 0.5}" y2="${e.y1 + 0.5}"`; };
  function picture(lv, prog) {
    const g = C.parse(lv);
    let dots = '';
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) dots += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".07" fill="#c3ccdd"/>`;
    const lines = [...C.trace(lv, prog)].map((k) => `<line ${line(k)}/>`).join('');
    return `<svg viewBox="0 0 ${g.w} ${g.h}" aria-hidden="true">${dots}<g stroke="var(--sc-dark)" stroke-width=".17" stroke-linecap="round">${lines}</g><circle cx="${g.start.x + 0.5}" cy="${g.start.y + 0.5}" r=".15" fill="#ff7a1a"/></svg>`;
  }

  // ===== Bàn 2D: ô, biểu tượng, nét vẽ =====
  const ROT = { U: 0, R: 90, D: 180, L: 270 };
  function Board2D({ lv, g, host, goal, guessing, onPick }) {
    let live = true, run = 0, rot = ROT[g.face], pace = 1;
    const cells = [], cellAt = (x, y) => cells[y * g.w + x];
    host.style.setProperty('--cols', g.w);
    host.style.setProperty('--rows', g.h);
    host.classList.toggle('guessing', guessing);
    host.classList.toggle('paper', g.pen);
    lv.map.forEach((row, y) => row.split('').forEach((ch, x) => {
      const cell = h('div.cd-cell', { class: `${(x + y) % 2 ? 'alt' : ''} ${KIND[ch] || ''}` }, h('span', TILE[ch] || (ch === 'G' ? goal : ch === 'o' ? '🪙' : '')));
      if (ch === 'G') cell.classList.add('goal');
      if (guessing && !KIND[ch]) cell.addEventListener('click', () => onPick(x, y));
      cells.push(cell);
      host.appendChild(cell);
    }));
    const ink = h('div.cd-ink');
    if (g.pen) host.appendChild(ink);
    const drawn = [];
    function paint() {
      if (!g.pen) return;
      const guide = lv.guess ? [] : [...C.target(lv)];
      ink.innerHTML = `<svg viewBox="0 0 ${g.w} ${g.h}"><g class="gd">${guide.map((k) => `<line ${line(k)}/>`).join('')}</g><g class="ok">${drawn.map((d, i) => `<line ${line(d.k)} style="stroke:${d.bad ? '#8d93a3' : ['#ff5a5f', '#ff9f1c', '#f2c200', '#2fbf71', '#2d9cff', '#9b5de5', '#ff6fb5'][i % 7]}"/>`).join('')}</g></svg>`;
    }
    const petEl = App.UI.pet(App.Store.state.pet, 4, { grow: false });
    petEl.style.setProperty('--ps', 'calc(var(--cell) * .8)');
    const walker = h('div.cd-pet', petEl, g.turns ? h('i.cd-nose') : null);
    host.appendChild(walker);
    const place = (x, y) => { walker.style.setProperty('--x', x); walker.style.setProperty('--y', y); };
    const spin = () => walker.style.setProperty('--rot', rot + 'deg');
    const wait = (ms) => App.U.sleep(ms / pace);
    const B = {
      kind: '2d', rest: 750,
      start(n) { pace = n > 14 ? 1.5 : n > 8 ? 1.2 : 1; },
      reset() {
        run++;
        place(g.start.x, g.start.y);
        rot = ROT[g.face]; spin();
        cells.forEach((c) => c.classList.remove('trail', 'taken', 'eaten'));
        drawn.length = 0; paint();
        host.classList.remove('lack');
      },
      async step(s) {
        const me = run, ok = () => live && me === run;
        if (s.turn) { App.Sound.play('pop'); rot += s.turn === 'l' ? -90 : 90; spin(); await wait(STEP * 0.8); return; }
        if (s.bump) { // húc nhẹ vào vật cản rồi lùi lại
          const [dx, dy] = C.DIR[s.d];
          place(s.x + dx * 0.3, s.y + dy * 0.3);
          App.Sound.play(s.bump === 'water' ? 'splash' : 'thud');
          App.UI.petAnim(petEl, 'oops');
          await wait(220);
          if (!ok()) return;
          place(s.x, s.y);
          await wait(260);
          return;
        }
        place(s.x, s.y);
        App.Sound.play('tap');
        await wait(STEP);
        if (!ok()) return;
        if (s.line && s.fresh) { drawn.push({ k: s.line, bad: s.extra }); paint(); }
        if (!g.pen) cellAt(s.x, s.y).classList.add('trail');
        if (s.coin >= 0) { App.Sound.play('coin'); cellAt(s.x, s.y).classList.add('taken'); }
      },
      mark(c) { cells.forEach((e) => e.classList.remove('guess')); if (c) cellAt(c.x, c.y).classList.add('guess'); },
      cheer(kind) {
        if (kind === 'win' || kind === 'right') { if (g.goal && kind === 'win') cellAt(g.goal.x, g.goal.y).classList.add('eaten'); App.UI.petAnim(petEl, 'jump'); } else if (kind !== 'bump') { App.UI.petAnim(petEl, 'oops'); if (kind === 'missing') host.classList.add('lack'); }
      },
      destroy() { live = false; run++; cells.forEach((c) => c.remove()); ink.remove(); walker.remove(); },
    };
    place(g.start.x, g.start.y); spin(); paint();
    return B;
  }

  QT.code = {
    render(q, area, api) {
      const lv = q.level;
      const g = C.parse(lv);
      const par = C.par(lv), max = C.maxCards(lv);
      const guessing = !!lv.guess;
      const init = C.tokens(lv.bug || lv.prog || lv.init || '');
      const st = App.Store.state;
      let prog = init.slice(), cur = guessing ? -2 : prog.length - 1; // thẻ mới chen vào sau vị trí cur. -1 là 🚩, -2 là không chọn gì
      let guess = null; // ô (hoặc bức tranh) bé đoán
      let runs = 0, fails = 0, hints = 0;
      let running = false, solved = false, alive = true, token = 0;
      let dirty = false; // bạn ấy đang đứng ở chỗ vừa chạy tới, cần quay về đầu
      let loopTip = false; // đã nói cho bé biết cách ra khỏi vòng lặp chưa

      api.card.classList.add('cd-area');

      // ---- Bàn chơi: 3D nếu máy làm được, không thì 2D ----
      const host = h('div.cd-board');
      api.left.appendChild(h('div.q-visual', host));
      let bd = null, view = null, viewNo = 0;
      const pickCell = (x, y) => {
        if (running || solved || lv.opts) return;
        rewind();
        App.Sound.play('tap');
        guess = { x, y };
        if (bd) bd.mark(guess);
        say('Bé chọn ô này à? Bấm ▶️ Chạy xem có đúng không!');
      };
      const onPick = lv.opts ? noop : pickCell;
      function mountBoard(mode) {
        const me = ++viewNo;
        view = mode;
        if (bd) { bd.destroy(); bd = null; }
        host.classList.toggle('d3', mode !== '2d');
        const put = (b) => { bd = b; if (guess && !lv.opts) bd.mark(guess); };
        const flat = () => { view = '2d'; host.classList.remove('d3', 'wait'); put(Board2D({ lv, g, host, goal: q.goal, guessing: guessing && !lv.opts, onPick })); };
        if (mode === '2d') { flat(); return; }
        const solid = () => {
          const b = App.Code3D.Board({ lv, g, host, eye: mode, guessing: guessing && !lv.opts, onPick, onGiveUp: () => { if (alive && me === viewNo) { if (running) stop(); mountBoard('2d'); } } });
          b.rest = 2000;
          put(b);
        };
        if (App.Code3D.ready) { try { solid(); } catch (e) { console.error(e); mountBoard('2d'); } return; }
        host.classList.add('wait');
        App.Code3D.prepare().then(() => { if (alive && me === viewNo) { host.classList.remove('wait'); solid(); } })
          .catch((e) => { console.error(e); if (alive && me === viewNo) { if (bd) { bd.destroy(); bd = null; } flat(); } });
      }
      // Nút đổi góc nhìn: 3D → từ trên cao → 2D (nhớ cho lần sau)
      if (can3D()) {
        const name = () => VIEWS.find(([id]) => id === C.viewMode()), label = h('small', name()[1]);
        api.card.querySelector('.q-head').appendChild(h('button.icon-btn.ch-viewbtn', { type: 'button', 'aria-label': 'Đổi góc nhìn', onclick: () => {
          if (solved) return;
          const k = VIEWS.findIndex(([id]) => id === C.viewMode()), was = view;
          st.settings.codeView = VIEWS[(k + 1) % VIEWS.length][0];
          App.Store.save();
          App.Sound.play('pop');
          const now = C.viewMode();
          if (bd && bd.setEye && was !== '2d' && now !== '2d') { view = now; bd.setEye(now); } // cùng một hòn đảo, chỉ đổi chỗ đứng nhìn: đang chạy cứ chạy tiếp
          else { if (running) stop(); rewind(); mountBoard(now); }
          label.textContent = name()[1];
          App.UI.toast(`🎥 ${name()[2]}`, 1200);
        } }, '🎥', label));
      }

      // ---- Dải thẻ, khay thẻ, nút ----
      const msg = h('div.cd-msg');
      const ribbon = h('div.cd-ribbon');
      const start = h('button.cd-start', { type: 'button', 'aria-label': 'Đầu chương trình', onclick: () => choose(-1) }, '🚩');
      const count = h('div.cd-count');
      const cardBtn = (c) => h('button.cd-card', { type: 'button', class: CARD[c].cls || '', 'aria-label': 'Thẻ ' + CARD[c].name, dataset: { c }, onclick: () => add(c) }, face(c), CARD[c].cap ? h('small', CARD[c].cap) : null);
      const tray = h('div.cd-tray', g.cards.map(cardBtn), lv.loop ? cardBtn('x') : null);
      const bDel = h('button.btn.white.cd-tool', { type: 'button', 'aria-label': 'Bỏ thẻ đang chọn', onclick: remove }, '🗑️');
      const bReset = h('button.btn.white.cd-tool', { type: 'button', 'aria-label': 'Làm lại từ đầu', onclick: reset }, '↩️');
      const bHint = h('button.btn.white.cd-tool', { type: 'button', 'aria-label': 'Gợi ý', onclick: showHint }, '💡');
      const bRun = h('button.btn.green.cd-run', { type: 'button', onclick: play }, '▶️ Chạy');
      const bDone = h('button.btn.cd-run', { type: 'button', onclick: () => win(true) }, '✅ Xong');
      const opts = lv.opts ? h('div.cd-opts', lv.opts.map((p, i) => { const b = h('button.cd-opt', { type: 'button', 'aria-label': `Bức tranh ${i + 1}`, onclick: () => pickOpt(i) }); b.innerHTML = picture(lv, p); return b; })) : null;
      if (guessing) area.append(msg, ribbon, ...(opts ? [opts] : []), h('div.cd-tools', bRun));
      else area.append(msg, ribbon, count, tray, h('div.cd-tools', bDel, bReset, ...(lv.free ? [] : [bHint]), bRun, ...(lv.free ? [bDone] : [])));
      bDone.hidden = true;

      function say(text, warn, voice) {
        msg.textContent = text;
        msg.classList.toggle('warn', !!warn);
        if (voice) App.Speech.speak(strip(text), 'vi');
      }
      function clearMarks() {
        ribbon.querySelectorAll('.err,.hinted,.run').forEach((e) => e.classList.remove('err', 'hinted', 'run'));
        tray.querySelectorAll('.hinted').forEach((e) => e.classList.remove('hinted'));
      }
      let els = []; // thẻ thứ i trong chương trình → phần tử trên dải thẻ
      const no = (i) => C.size(prog.slice(0, i + 1)); // số thứ tự bé nhìn thấy trên thẻ i
      const inside = (i) => i >= 0 && prog[i] !== ')' && C.loopAt(prog, i) >= 0;
      function choose(i) {
        if (running || guessing || solved) return;
        App.Sound.play('tap');
        cur = i;
        rewind();
        draw();
      }
      function draw() {
        ribbon.innerHTML = '';
        els = [];
        start.classList.toggle('sel', cur === -1);
        ribbon.appendChild(start);
        const caret = () => h('i.cd-caret');
        const showCaret = !guessing && !running && !solved && (cur < prog.length - 1 || inside(cur)); // ở cuối dải thì khỏi cần con trỏ
        let box = ribbon;
        if (showCaret && cur === -1) ribbon.appendChild(caret());
        prog.forEach((c, i) => {
          if (C.isLoop(c)) {
            const num = h('button.cd-num', { type: 'button', 'aria-label': `Lặp ${c[1]} lần, chạm để đổi`, onclick: () => bumpCount(i) }, '×' + c[1]);
            const head = h('button.cd-slot.k-loop', { type: 'button', 'aria-label': `Thẻ số ${no(i)}: vòng lặp`, onclick: () => choose(i) }, h('small', String(no(i))), face(c));
            if (i === cur) head.classList.add('sel');
            els[i] = head;
            head.num = num;
            box = h('div.cd-loop', head, num);
            head.box = box;
            ribbon.appendChild(box);
          } else if (c === ')') {
            const out = h('button.cd-out', { type: 'button', 'aria-label': 'Ra ngoài vòng lặp', onclick: () => choose(i) }, '↪');
            if (i === cur) out.classList.add('sel');
            if (prog[i - 1] && C.isLoop(prog[i - 1])) box.appendChild(h('span.cd-empty', 'thẻ cần lặp'));
            if (!guessing) box.appendChild(out);
            els[i] = out;
            box = ribbon;
          } else {
            els[i] = h('button.cd-slot', { type: 'button', class: `${i === cur ? 'sel' : ''} ${CARD[c].cls || ''}`, 'aria-label': `Thẻ số ${no(i)}: ${CARD[c].name}`, onclick: () => choose(i) }, h('small', String(no(i))), face(c));
            box.appendChild(els[i]);
          }
          if (showCaret && i === cur) box.appendChild(caret());
        });
        count.textContent = lv.free ? `🧩 ${C.size(prog)}/${max} thẻ` : `🧩 ${C.size(prog)}/${max} thẻ · 🎯 Gọn nhất: ${par} thẻ`;
        bDel.disabled = running || cur < 0;
        bReset.disabled = running;
        bHint.disabled = running;
        tray.querySelectorAll('button').forEach((b) => { b.disabled = running || solved; });
        coach();
      }
      // Màn đầu tiên của mỗi ý mới: nhấp nháy chỗ cần chạm tiếp theo
      function coach() {
        if (!lv.coach) return;
        const ready = lv.coach === 'count' ? C.text(prog) === C.text(C.sols(lv)[0]) : prog.length >= par;
        if (lv.coach === 'count') { const n = ribbon.querySelector('.cd-num'); if (n) n.classList.toggle('cd-pulse', !ready && !running); } else tray.firstChild.classList.toggle('cd-pulse', !ready && !running);
        bRun.classList.toggle('cd-pulse', ready && !running);
      }

      // Đưa bạn ấy về chỗ xuất phát (xu trở lại, xóa vết đi)
      function rewind() {
        if (!dirty) return;
        dirty = false;
        if (bd) bd.reset();
        clearMarks();
        bDone.hidden = true;
      }
      function add(c) {
        if (running || solved) return;
        rewind();
        if (C.size(prog) >= max) {
          App.Sound.play('wrong'); shake(ribbon);
          say(lv.loop && !prog.some(C.isLoop) ? 'Hết chỗ rồi! Đoạn nào lặp lại thì cho vào thẻ 🔁 cho gọn nhé.' : 'Hết chỗ rồi! Bỏ bớt thẻ bằng nút 🗑️ nhé.', true, true);
          return;
        }
        App.Sound.play('tap');
        clearMarks();
        if (c === 'x') {
          if (inside(cur)) cur = C.endOf(prog, cur); // vòng lặp mới đứng sau vòng lặp cũ, không lồng vào nhau
          prog.splice(cur + 1, 0, 'x2', ')');
          cur++;
          draw();
          say('Chọn các thẻ cần làm đi làm lại. Chạm số màu tím để đổi số lần. Muốn ra khỏi vòng lặp thì chạm ↪ nhé!', false, !loopTip);
          loopTip = true;
          return;
        }
        prog.splice(cur + 1, 0, c);
        cur++;
        draw();
        calm();
      }
      function bumpCount(i) {
        if (running || guessing || solved) return;
        rewind();
        clearMarks();
        App.Sound.play('pop');
        prog[i] = 'x' + C.LOOPS[(C.LOOPS.indexOf(+prog[i][1]) + 1) % C.LOOPS.length];
        draw();
        const n = els[i].num;
        n.classList.add('pop');
        calm();
      }
      function remove() {
        if (running || cur < 0) return;
        rewind();
        App.Sound.play('pop');
        clearMarks();
        const at = prog[cur] === ')' ? C.loopAt(prog, cur) : cur;
        if (C.isLoop(prog[at])) { // bỏ vòng lặp nhưng giữ lại các thẻ bên trong
          prog.splice(C.endOf(prog, at), 1);
          prog.splice(at, 1);
        } else prog.splice(at, 1);
        cur = at - 1;
        draw();
        calm();
      }
      // Bé vừa sửa thẻ: bỏ lời nhắc lỗi cũ (lời gợi ý thì giữ lại để bé làm theo)
      function calm() {
        if (msg.classList.contains('warn')) say('Sửa xong thì bấm ▶️ Chạy nhé!');
      }
      function reset() {
        if (running) return;
        App.Sound.play('tap');
        prog = init.slice();
        cur = prog.length - 1;
        dirty = true;
        rewind();
        clearMarks();
        draw();
        say(init.length ? 'Chương trình đã về như lúc đầu.' : 'Dải thẻ đã trống, xếp lại nhé!');
      }

      function stop() {
        token++;
        running = false;
        bRun.textContent = '▶️ Chạy';
        rewind();
        clearMarks();
        draw();
        say(guessing ? 'Đã dừng. Bấm ▶️ Chạy khi bé sẵn sàng nhé!' : 'Đã dừng. Sửa thẻ rồi chạy lại nhé!');
      }

      // Thẻ đang chạy sáng lên; trong vòng lặp thì hiện đang lặp lần thứ mấy
      function light(s) {
        ribbon.querySelectorAll('.run').forEach((e) => e.classList.remove('run'));
        prog.forEach((c, i) => { if (C.isLoop(c) && !(s && s.loop && s.loop.i === i)) els[i].num.textContent = '×' + c[1]; });
        if (!s) return;
        els[s.i].classList.add('run');
        if (s.loop) { const el = els[s.loop.i]; el.box.classList.add('run'); const t = `${s.loop.k}/${s.loop.n}`; if (el.num.textContent !== t) { el.num.textContent = t; el.num.classList.remove('pop'); void el.num.offsetWidth; el.num.classList.add('pop'); } }
      }
      async function play() {
        if (solved) return;
        if (running) { App.Sound.play('tap'); stop(); return; }
        if (!bd) { say('Chờ một chút, hòn đảo đang bay tới…'); return; }
        if (guessing && guess == null) { App.Sound.play('wrong'); say(opts ? 'Chọn một bức tranh trước đã nhé!' : 'Chạm vào một ô trên bàn trước đã nhé!', true, true); return; }
        const bare = prog.findIndex((c, i) => C.isLoop(c) && prog[i + 1] === ')');
        if (bare >= 0) { App.Sound.play('wrong'); cur = bare; draw(); shake(els[bare].box); say('Vòng lặp đang trống. Chọn thẻ để cho vào trong nhé!', true, true); return; }
        if (!prog.length) { App.Sound.play('wrong'); shake(tray); say('Chọn thẻ trước đã nhé!', true, true); return; }
        const away = dirty; // đang đứng ở chỗ khác: chờ bạn ấy về đầu rồi mới chạy
        dirty = true;
        rewind();
        clearMarks();
        App.Speech.stop();
        App.Sound.play('pop');
        runs++;
        running = true;
        const me = ++token, board = bd, ok = () => me === token && alive;
        bRun.textContent = '⏹️ Dừng';
        draw();
        say(prog.length === 1 ? 'Đang chạy thẻ…' : 'Đang chạy từng thẻ…');
        const r = C.run(lv, prog);
        dirty = true;
        await App.U.sleep(away ? 480 : 200);
        if (!ok()) return;
        board.start(r.steps.length);
        for (const s of r.steps) {
          light(s);
          await board.step(s);
          if (!ok()) return;
        }
        light(null);
        running = false;
        bRun.textContent = '▶️ Chạy';
        finish(r);
      }

      // ---- Màn đoán trước ----
      function pickOpt(i) {
        if (running || solved) return;
        rewind();
        App.Sound.play('tap');
        guess = i;
        opts.querySelectorAll('.cd-opt').forEach((b, k) => { b.classList.toggle('sel', k === i); b.classList.remove('bad'); });
        say('Bé chọn bức tranh này à? Bấm ▶️ Chạy xem có đúng không!');
      }
      const sameSet = (a, b) => a.size === b.size && [...a].every((k) => b.has(k));
      function finishGuess(r) {
        const end = r.steps[r.steps.length - 1];
        const hit = opts ? sameSet(C.trace(lv, lv.opts[guess]), C.trace(lv, lv.prog)) : end.x === guess.x && end.y === guess.y;
        if (hit) {
          solved = true;
          const tidy = fails === 0;
          bd.cheer('right');
          if (opts) opts.querySelectorAll('.cd-opt')[guess].classList.add('good');
          say(tidy ? '🧠 Đúng rồi! Bé nhẩm trong đầu giỏi quá!' : opts ? '🎯 Đúng bức tranh rồi!' : '🎯 Đúng ô rồi!');
          bRun.disabled = true;
          record(lv.id, { runs, fails: 0, hints: 0, tidy, first: tidy });
          if (!tidy) q.explain = opts ? 'Bé đã tìm ra đúng bức tranh! Lần sau lấy ngón tay vẽ theo từng thẻ lên bàn nhé.' : 'Bé đã tìm ra đúng ô! Lần sau chỉ tay vào bàn, đi theo từng thẻ, mỗi thẻ một ô nhé.';
          setTimeout(() => { if (alive) api.done(tidy); }, bd.rest);
          return;
        }
        fails++;
        if (opts) opts.querySelectorAll('.cd-opt').forEach((b, k) => { b.classList.remove('sel'); if (k === guess) b.classList.add('bad'); }); else bd.mark(null);
        guess = null;
        bd.cheer(r.outcome === 'bump' ? 'bump' : 'wrong');
        if (r.outcome === 'bump') els[r.at].classList.add('err');
        say(opts ? `Chưa đúng. Nhìn nét ${st.pet.name} vừa vẽ, rồi chọn lại bức tranh giống như vậy nhé!` : `Chưa đúng ô. ${st.pet.name} dừng ở chỗ này. Xem lại đường đi, rồi chọn lại ô đúng nhé!`, true, true);
      }

      // ---- Chạy xong ----
      function win(bye) {
        if (solved) return;
        solved = true;
        const n = C.size(prog), tidy = lv.free ? true : hints === 0 && n <= par;
        const first = runs === 1 && hints === 0; // chưa cần chạy thử: đã nghĩ xong trong đầu
        if (!bye) { if (g.goal) App.Sound.play('eat'); bd.cheer('win'); }
        say(lv.free ? '🎨 Bức tranh đẹp quá! Bé là họa sĩ rồi.' : first ? `🧠 Nghĩ kĩ nên đúng ngay lần chạy đầu!${lv.name ? ` Bé vẽ được ${lv.name} rồi!` : ''}`
          : lv.name ? `🎨 Đẹp quá! Bé vẽ được ${lv.name} rồi!` : `🎉 ${st.pet.name} tới nơi rồi!`);
        [bDel, bReset, bHint, bRun, bDone].forEach((b) => { b.disabled = true; });
        draw();
        record(lv.id, { runs, fails, hints, tidy, first });
        if (!tidy) {
          q.explain = n > par ? `Bé giải được rồi! Bé dùng ${n} thẻ, thử tìm cách chỉ cần ${par} thẻ nhé.`
            : 'Bé giải được rồi! Lần sau thử tự làm không cần gợi ý nhé.';
        }
        setTimeout(() => { if (alive) api.done(tidy); }, bye ? 300 : bd.rest);
      }
      function finish(r) {
        draw();
        if (guessing) { finishGuess(r); return; }
        if (r.outcome === 'win') {
          if (!lv.free) { win(); return; }
          bd.cheer('win'); // màn vẽ tự do: bé xem tranh, vẽ thêm bao nhiêu tùy thích rồi mới bấm Xong
          bDone.hidden = false;
          say('🎨 Đẹp quá! Bé muốn vẽ thêm thì sửa thẻ, ưng rồi thì bấm ✅ Xong nhé.', false, true);
          return;
        }
        fails++;
        const spot = r.outcome === 'bump' || r.outcome === 'extra' || r.outcome === 'over';
        cur = spot ? r.at : prog.length - 1;
        draw();
        if (spot) els[r.at].classList.add('err');
        bd.cheer(r.outcome);
        const me = st.pet.name, nearly = fails >= 2 && !lv.free ? ' Bấm 💡 nếu cần gợi ý.' : '';
        const when = r.loop && r.loop.k > 1 ? `, ở lần lặp thứ ${r.loop.k},` : '';
        const tip = lv.loop && prog.some(C.isLoop) ? 'Thêm thẻ, hoặc đổi số lần lặp nhé!' : 'Thêm thẻ nữa nhé!';
        const text = {
          bump: () => `Ối! Tới thẻ số ${no(r.at)}${when} thì ${me} ${BUMP[r.bump]}.`,
          coins: () => `Tới nơi rồi nhưng còn ${r.missing} xu chưa nhặt!`,
          over: () => (g.pen ? 'Vẽ xong hình rồi mà vòng lặp vẫn còn chạy tiếp.' : `${me} tới nơi rồi mà vòng lặp vẫn còn chạy tiếp.`) + ' Bớt số lần lặp nhé!',
          extra: () => `Thẻ số ${no(r.at)} vẽ ra một nét thừa, là nét màu xám đó. Xem lại nhé!`,
          missing: () => (lv.free ? `Vẽ thêm ít nhất ${r.missing} nét nữa nhé!` : `Còn thiếu ${r.missing} nét. ${tip}`),
          short: () => `Hết thẻ rồi mà chưa tới nơi. ${tip}`,
        }[r.outcome]();
        say(text + nearly, true, true);
        bHint.classList.toggle('cd-pulse', fails >= 3);
      }

      function showHint() {
        if (running || solved) return;
        if (fails < 2) {
          App.Sound.play('tap');
          say(fails ? 'Bé tự nghĩ thêm chút nữa nhé! Chỉ tay vào bàn, đi theo từng thẻ xem lệch ở đâu.' : 'Bấm ▶️ Chạy thử trước đã, xem bạn ấy đi đến đâu nhé!', true, true);
          return;
        }
        const t = C.hint(lv, prog);
        if (!t) return;
        rewind();
        clearMarks();
        hints++;
        bHint.classList.remove('cd-pulse');
        App.Sound.play('pop');
        const last = prog.length - 1;
        if (t.kind === 'add') cur = t.in && prog[last] === ')' ? last - 1 : last;
        else if (t.kind === 'insert') { cur = t.i - 1; if (t.in && prog[cur] === ')') cur--; else if (!t.in && inside(cur)) cur = C.loopAt(prog, cur) - 1; } else cur = t.i;
        draw();
        const n = t.i == null ? 0 : no(t.i), ico = t.card ? sayCard(t.card) : '', where = t.in ? ' vào trong vòng lặp' : '';
        if (t.card && /add|insert|change/.test(t.kind)) { const b = tray.querySelector(`[data-c="${kindOf(t.card)}"]`); if (b) b.classList.add('hinted'); }
        if (t.kind === 'count') els[t.i].num.classList.add('hinted'); else if (t.kind !== 'add') els[t.i].classList.add('hinted');
        const text = {
          change: () => `Thẻ số ${n} nên là ${ico}. Bấm 🗑️ bỏ thẻ đó, rồi chọn ${ico}.`,
          remove: () => (C.isLoop(prog[t.i]) ? 'Vòng lặp này không cần. Bấm 🗑️ để bỏ, các thẻ bên trong vẫn còn.' : `Thẻ số ${n} bị thừa. Bấm 🗑️ để bỏ.`),
          insert: () => `Còn thiếu ${ico}${where}, ngay trước thẻ số ${n}. Chạm ${ico} để chen vào.`,
          add: () => (t.in ? `Thêm thẻ ${ico}${where} nhé.` : `Thêm thẻ ${ico} vào cuối nhé.`),
          count: () => `Đếm lại xem: cần lặp ${t.n} lần. Chạm vào số màu tím để đổi.`,
          in: () => `Thẻ số ${n} phải nằm trong vòng lặp. Bấm 🗑️ bỏ thẻ đó, chạm vào thẻ trong vòng lặp, rồi chọn lại ${ico}.`,
          out: () => `Thẻ số ${n} phải nằm ngoài vòng lặp. Bấm 🗑️ bỏ thẻ đó, chạm 🚩 hoặc ↪ để ra ngoài, rồi chọn lại ${ico}.`,
        }[t.kind]();
        say('💡 ' + text, false, true);
      }

      mountBoard(C.viewMode());
      draw();
      say(opts ? 'Lấy ngón tay vẽ theo từng thẻ, rồi chọn bức tranh giống nhất.' : guessing ? 'Chạm vào ô trên bàn mà bé nghĩ bạn ấy sẽ dừng lại.'
        : lv.bug ? 'Nhìn kĩ các thẻ trước, rồi bấm ▶️ Chạy để kiểm tra.' : lv.draw ? 'Nghĩ xem vẽ nét nào trước, xếp thẻ, rồi bấm ▶️ Chạy.' : 'Nghĩ đường đi trong đầu, xếp thẻ, rồi bấm ▶️ Chạy.');

      return {
        showResult: noop, retry: noop, reveal: noop,
        destroy() { alive = false; token++; viewNo++; if (bd) bd.destroy(); api.card.classList.remove('cd-area'); },
        get debug() { return { prog: C.text(prog), cur, board: () => bd, running, solved, runs, fails, hints, view }; }, // dùng khi kiểm thử
      };
    },
    check: () => true,
  };

  // Tổng hợp cho Góc phụ huynh
  C.summary = () => {
    const sub = App.Curriculum.code;
    const levels = (App.Store.state.code || {}).levels || {};
    const out = { solved: 0, total: 0, tidy: 0, first: 0, runs: 0, fails: 0, hints: 0, selfFix: 0, topics: [] };
    for (const t of sub.topics) {
      const list = t.stages.flatMap((s) => s.levels || []);
      if (!list.length) continue;
      const o = { topic: t, total: list.length, solved: 0 };
      for (const lv of list) {
        out.total++;
        const r = levels[lv.id];
        if (!r) continue;
        o.solved++;
        out.solved++;
        if (r.tidy) out.tidy++;
        if (r.first) out.first++;
        out.runs += r.runs;
        out.fails += r.fails;
        out.hints += r.hints;
        out.selfFix += r.selfFix;
      }
      out.topics.push(o);
    }
    return out;
  };
})(window.App);
