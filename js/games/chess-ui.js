/* Đảo Cờ Vua: bàn cờ và các dạng bài (giao diện). Luật cờ nằm ở js/games/chess-core.js.
   Bé đi quân bằng hai cách: chạm quân rồi chạm ô có chấm, hoặc kéo quân tới ô.
   Các dạng bài (q.mode):
     intro  – giới thiệu: thẻ quân cờ hoặc bàn cờ cho bé đi thử, bấm "Con hiểu rồi"
     stars  – ăn sao: một quân đi liền nhiều nước để nhặt hết sao (quân đen đứng yên; guard: không được vào ô bị canh)
     reach  – chạm các ô ❓ mà quân đi tới được, rồi bấm Kiểm tra
     tap    – chạm vào một quân cờ (ví dụ "quân nào đang chiếu Vua?")
     ask    – chọn đáp án, có bàn cờ minh họa (hoặc đáp án là hình quân cờ)
     move   – đi một nước để đạt mục tiêu (ăn quân, chiếu, chiếu hết, thoát chiếu, nhập thành, bảo vệ quân…)
     mateIn – chiếu hết trong vài nước: bé đi quân trắng, thú cưng đỡ (q.theme: 'mate'); hoặc đưa Tốt về đích (q.theme: 'promote'); mặc định là hai Xe leo thang
     combo  – đi đúng một chuỗi nước đã soạn: bé đi, thú cưng đáp lại, bé đi tiếp (đòn chiến thuật, khai cuộc, ván cờ nổi tiếng)
     game   – đấu một ván với thú cưng (js/games/chess-match.js)
   Bàn cờ có hai cách hiển thị: 3D (js/games/chess3d.js, mặc định) và 2D (View2D trong tệp này; dùng khi máy không chạy được 3D
   hoặc khi bé / bố mẹ chọn). Mọi dạng bài chỉ làm việc với Board(), không cần biết đang là 3D hay 2D.
   Không tính vào điểm các môn: kết quả từng kỹ năng ghi riêng ở App.Store.state.chess (Góc phụ huynh › Theo môn › Cờ vua). */
(function (App) {
  'use strict';
  const { h, sleep } = App.U;
  const C = App.Chess;
  const QT = App.QTypes;
  const noop = () => {};
  const strip = (t) => String(t).replace(/\p{Extended_Pictographic}|️/gu, '').replace(/\s+/g, ' ').trim();

  // ===== Hình quân cờ (vẽ riêng cho app, khung 45 × 45), đổ bóng cho trông tròn khối =====
  // pb: thân (sáng bên trái, tối dần sang phải như hình trụ) · ps: phần tròn (sáng như quả cầu)
  // pd: nét chi tiết · pe: mắt Mã · ph: vệt bóng loáng
  const BASE = '<path class="pb" d="M9.5 39.5h26a1.6 1.6 0 0 0 1.6-1.6v-.9a3 3 0 0 0-3-3h-23.2a3 3 0 0 0-3 3v.9a1.6 1.6 0 0 0 1.6 1.6z"/>' +
    '<path class="ph" d="M10.6 36.6h5"/>';
  const SHAPES = {
    p: '<path class="pb" d="M15.8 34c.4-5.4 3.2-9.2 4.6-11.4h4.2c1.4 2.2 4.2 6 4.6 11.4z"/>' +
       '<ellipse class="pb" cx="22.5" cy="21.6" rx="6.4" ry="2.3"/><circle class="ps" cx="22.5" cy="13.4" r="5.7"/>' +
       '<path class="ph" d="M18.6 32.4c.4-3 1.6-5.6 2.6-7.4"/><path class="ph" d="M19.4 11.2c.6-1.2 1.6-1.9 2.6-2.1"/>' + BASE,
    r: '<path class="pb" d="M14.2 16.6h16.6l-1.3 14.6h-14z"/>' +
       '<path class="pb" d="M11.6 9.4h4.6v3.6h3v-3.6h6.6v3.6h3v-3.6h4.6v7.2h-21.8z"/>' +
       '<rect class="pb" x="12" y="30.8" width="21" height="3.4" rx="1.6"/>' +
       '<path class="ph" d="M16.8 18.8l-.8 10.4"/><path class="ph" d="M13.8 11.2v3.4"/>' + BASE,
    b: '<path class="pb" d="M17.2 30.4h10.6l1.6 3.8h-13.8z"/>' +
       '<path class="pb" d="M22.5 10.6c6 4.4 8.6 10 6.6 16.6h-13.2c-2-6.6.6-12.2 6.6-16.6z"/>' +
       '<rect class="pb" x="15" y="27" width="15" height="3.4" rx="1.6"/><circle class="ps" cx="22.5" cy="8.2" r="2.6"/>' +
       '<path class="pd" d="M25.2 15.4l-4.4 5.4"/><path class="ph" d="M19.4 14.8c-2 2.4-3 5.4-2.6 9.2"/>' + BASE,
    q: '<path class="pb" d="M10.8 31 9.2 15.6l6.8 8 6.5-11.4 6.5 11.4 6.8-8L34.2 31z"/>' +
       '<circle class="ps" cx="9" cy="13.6" r="2.5"/><circle class="ps" cx="22.5" cy="10" r="2.7"/><circle class="ps" cx="36" cy="13.6" r="2.5"/>' +
       '<rect class="pb" x="11" y="30.8" width="23" height="3.4" rx="1.6"/>' +
       '<path class="ph" d="M12.2 20.4l.9 8.4"/><path class="ph" d="M20.4 18.4l-1.6 2.8"/>' + BASE,
    k: '<path class="pb" d="M12.2 31c-3.4-7.2-.8-12.4 4.6-12.4 3 0 5 1.6 5.7 3.6.7-2 2.7-3.6 5.7-3.6 5.4 0 8 5.2 4.6 12.4z"/>' +
       '<circle class="ps" cx="22.5" cy="17.4" r="3.2"/>' +
       '<path class="pb" d="M21 3.8h3v3h3v3h-3v3.8h-3v-3.8h-3v-3h3z"/>' +
       '<rect class="pb" x="12" y="30.8" width="21" height="3.4" rx="1.6"/>' +
       '<path class="ph" d="M14.4 22c-1.6 2-2 4.8-.9 7.4"/><path class="ph" d="M22 5v7"/>' + BASE,
    n: '<path class="pb" d="M14.6 34.2c-.2-5.2 2.2-8.8 5.4-11.4-2.8.6-5.6 1.8-7.2 3.6-1.8 1.2-3.8 0-3.6-2 .4-3.4 3.2-7 5.6-9.8.6-2.4 2-4.4 3.6-5.4V6l3.2 2.6c6.4.4 11 4.8 11.8 12 .6 5.6-.6 10-1.6 13.6z"/>' +
       '<circle class="pe" cx="19.2" cy="14.4" r="1.4"/><path class="pd" d="M26.4 11.6c2.6 2.4 4 6 4.2 10.4"/>' +
       '<path class="ph" d="M17.4 31.6c.2-3 1.4-5.6 3-7.6"/><path class="ph" d="M15.6 17.4c1-1.6 2.2-3 3.4-4.2"/>' + BASE,
  };
  // Màu chuyển dùng chung cho mọi quân cờ (đặt một lần trong trang)
  if (typeof document !== 'undefined' && !document.getElementById('ch-defs')) {
    const lin = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".25">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const rad = (id, stops) => `<radialGradient id="${id}" cx=".34" cy=".3" r=".8">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    defs.id = 'ch-defs';
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    defs.innerHTML = '<defs>' +
      lin('chg-w', [[0, '#ffffff'], [0.38, '#fff5e3'], [0.74, '#e0c79f'], [1, '#bb9a6b']]) +
      lin('chg-b', [[0, '#857aa6'], [0.35, '#51476f'], [0.75, '#2d2545'], [1, '#191326']]) +
      rad('chs-w', [[0, '#ffffff'], [0.5, '#fbf1de'], [1, '#d2b88f']]) +
      rad('chs-b', [[0, '#9d92bd'], [0.45, '#4b4168'], [1, '#1a1427']]) +
      '</defs>';
    (document.body || document.documentElement).appendChild(defs);
  }
  C.svg = (p) => `<svg viewBox="0 0 45 45" class="ch-svg ${C.colorOf(p) === 'w' ? 'cw' : 'cb'}" aria-hidden="true">${SHAPES[C.typeOf(p)]}</svg>`;
  const pieceEl = (p) => { const el = h('div.ch-pc', { dataset: { t: C.typeOf(p) } }); el.innerHTML = C.svg(p); return el; };
  const pieceName = (p) => `${C.NAME[C.typeOf(p)]} ${C.colorOf(p) === 'w' ? 'trắng' : 'đen'}`;

  // ===== Cách hiển thị: '3d' (nhìn nghiêng), 'top' (3D nhìn từ trên cao), '2d' =====
  const VIEWS = [['3d', '3D', 'Bàn cờ 3D'], ['top', 'Trên', 'Nhìn từ trên cao'], ['2d', '2D', 'Bàn cờ phẳng']];
  const can3D = () => !!App.Chess3D && App.Chess3D.supported();
  C.VIEWS = VIEWS;
  C.can3D = can3D;
  C.viewMode = () => {
    const m = App.Store.state.settings.chessView || '3d';
    return m !== '2d' && can3D() ? m : '2d';
  };

  // ===== Bàn cờ 2D: ô, quân (lớp riêng để trượt mượt), dấu trên ô =====
  function View2D(B, host) {
    const sqs = [], base = [];
    const layer = h('div.ch-layer');
    const top = h('div.ch-top'); // sao, dấu ❓: nằm trên quân cờ để không bị che
    let pcs = {};
    let dragEl = null;
    const place = (pe, i) => { pe.style.setProperty('--x', i & 7); pe.style.setProperty('--y', i >> 3); };
    const sqAt = (e) => {
      const r = host.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * 8), y = Math.floor(((e.clientY - r.top) / r.height) * 8);
      return x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1;
    };
    const V = {
      kind: '2d',
      mount() {
        for (let i = 0; i < 64; i++) {
          const x = i & 7, y = i >> 3;
          base.push('ch-sq ' + ((x + y) % 2 ? 'dk' : 'lt'));
          const s = h('div', { class: base[i] });
          if (x === 0) s.appendChild(h('span.ch-rk', String(8 - y)));
          if (y === 7) s.appendChild(h('span.ch-fl', 'abcdefgh'[x]));
          sqs.push(s);
          host.appendChild(s);
        }
        host.append(layer, top);
      },
      unmount() { sqs.forEach((s) => s.remove()); layer.remove(); top.remove(); },
      draw(pos) {
        layer.innerHTML = '';
        pcs = {};
        pos.b.forEach((pc, i) => { if (pc) { const pe = pieceEl(pc); place(pe, i); layer.appendChild(pe); pcs[i] = pe; } });
      },
      // Quân đang được chọn thì nhấc lên (bóng dưới chân nhỏ lại)
      lift(i) {
        Object.values(pcs).forEach((pe) => pe.classList.remove('lift'));
        if (i >= 0 && pcs[i]) pcs[i].classList.add('lift');
      },
      // Hiệu ứng nổ nhỏ trên ô (ăn quân, nhặt sao)
      burst(i, text) {
        const b = h('div.ch-badge.ch-burst', h('span', text));
        place(b, i);
        top.appendChild(b);
        setTimeout(() => b.remove(), 700);
      },
      // Vua bị chiếu hết thì ngã xuống
      topple(i) { if (pcs[i]) pcs[i].classList.add('fallen'); },
      party: noop,
      // Đi quân: trượt tới ô mới và nhảy vòng cung (Mã nhảy cao hơn); quân bị ăn văng ra ngoài
      async move(m, next) {
        const pe = pcs[m.from];
        const capAt = m.epCap != null ? m.epCap : m.to;
        const victim = capAt !== m.from ? pcs[capAt] : null;
        delete pcs[m.from];
        if (pe) {
          pe.classList.remove('lift', 'hop');
          void pe.offsetWidth;
          pe.classList.add('hop');
          setTimeout(() => pe.classList.remove('hop'), 450);
          place(pe, m.to);
          pcs[m.to] = pe;
        }
        if (victim) {
          if (capAt !== m.to) delete pcs[capAt];
          setTimeout(() => { victim.classList.add('ch-taken'); V.burst(capAt, '💥'); }, 170);
          setTimeout(() => victim.remove(), 800);
        }
        if (m.castle) { const [rf, rt] = m.castle; const r = pcs[rf]; if (r) { delete pcs[rf]; r.classList.add('hop'); place(r, rt); pcs[rt] = r; } }
        if (m.promo && pe) {
          await sleep(300);
          pe.innerHTML = C.svg(next.b[m.to]);
          pe.dataset.t = C.typeOf(next.b[m.to]);
          pe.classList.add('ch-promo');
          V.burst(m.to, '✨');
        }
      },
      marks(marks) { sqs.forEach((s, i) => { const c = [base[i], ...marks[i]].join(' '); if (s.className !== c) s.className = c; }); },
      badge(b) {
        const el = h('div.ch-badge', { class: b.cls || '' }, h('span', b.text));
        place(el, b.i);
        top.appendChild(el);
        b.view = { set(t) { el.firstChild.textContent = t; }, remove() { el.remove(); }, got() { el.classList.add('got'); } };
      },
      react: noop, poke: noop,
      pick: sqAt,
      press(e, tap) { if (tap) tap(); },
      dragTo(i, e) {
        const pe = pcs[i], r = host.getBoundingClientRect(), size = r.width / 8;
        if (pe) {
          dragEl = pe;
          pe.classList.add('ch-drag');
          pe.style.transform = `translate(${e.clientX - r.left - size / 2}px, ${e.clientY - r.top - size * 0.75}px) scale(1.18)`;
        }
        return sqAt(e);
      },
      dragEnd() { if (dragEl) { dragEl.classList.remove('ch-drag'); dragEl.style.transform = ''; dragEl = null; } },
    };
    return V;
  }

  // ===== Bàn cờ dùng chung cho các dạng bài: giữ thế cờ, các dấu, huy hiệu; phần nhìn giao cho View2D hoặc View3D =====
  // Đổi cách hiển thị giữa chừng (setView) thì mọi thứ trên bàn vẫn còn nguyên.
  // noCheck: không tô đỏ Vua bị chiếu (câu hỏi "Vua có đang bị chiếu không?")
  function Board(pos, { noCheck = false } = {}) {
    const el = h('div.ch-board');
    const wrap = h('div.ch-wrap', el);
    const badges = new Set();
    let view = null, queued = false, gone = false, fallen = -1, turn = 0;
    const sync = () => { // gom nhiều lần đánh dấu liền nhau thành một lần vẽ
      if (queued) return;
      queued = true;
      Promise.resolve().then(() => { queued = false; if (view) view.marks(B.marks); });
    };
    function show(v) {
      view = v;
      v.mount();
      v.draw(B.pos);
      badges.forEach((b) => { v.badge(b); if (b.done) b.view.got(true); });
      if (B.lifted >= 0) v.lift(B.lifted);
      if (fallen >= 0) v.topple(fallen, true);
      v.marks(B.marks);
    }
    const B = {
      el, wrap, pos,
      marks: Array.from({ length: 64 }, () => new Set()),
      lifted: -1,  // ô của quân đang được chọn
      last: -1,    // ô của quân vừa đi / vừa được chạm (quân này ăn mừng hoặc lắc đầu)
      get is3D() { return !!view && view.kind !== '2d'; },
      setView(mode) {
        const id = ++turn;
        if (view && mode !== '2d' && view.kind !== '2d') { view.setEye(mode); return; }
        if (view) { view.unmount(); view = null; }
        wrap.classList.toggle('w3', mode !== '2d');
        el.classList.toggle('d3', mode !== '2d');
        if (mode === '2d') { show(View2D(B, el)); return; }
        if (App.Chess3D.ready) { show(App.Chess3D.View(B, el, mode)); return; }
        // Lần đầu dựng hình 3D mất một lát: hiện quân Mã nhún nhảy chờ. Dựng không được thì dùng bàn cờ 2D
        const wait = h('div.ch-wait', h('span', '♞'), h('b', 'Đang bày bàn cờ…'));
        el.appendChild(wait);
        App.Chess3D.prepare().then(() => { wait.remove(); if (!gone && id === turn) show(App.Chess3D.View(B, el, mode)); })
          .catch((e) => { console.warn('Không dựng được bàn cờ 3D', e); wait.remove(); if (!gone && id === turn) B.setView('2d'); });
      },
      draw(p) { B.pos = p; B.lifted = -1; fallen = -1; if (view) view.draw(p); B.showCheck(); },
      lift(i) { B.lifted = i; if (view) view.lift(i); },
      burst(i, text = '💥') { if (view) view.burst(i, text); },
      // calm: Vua ngã nhưng không bắn pháo hoa (khi bé thua)
      topple(i, calm) { fallen = i; if (view) view.topple(i, calm); },
      party(side) { if (view) view.party(side); },
      async move(m, next) {
        B.pos = next;
        B.last = m.to;
        B.lifted = -1;
        const v = view;
        if (v) await v.move(m, next); else await sleep(60);
        if (B.pos === next) B.showCheck();
      },
      mark(i, cls, on = true) { if (i >= 0) { B.marks[i][on ? 'add' : 'delete'](cls); sync(); } },
      clear(...cls) { B.marks.forEach((s) => cls.forEach((c) => s.delete(c))); sync(); },
      // Vua đang bị chiếu: ô của Vua đỏ lên (chỉ khi bàn có đủ hai Vua, như một ván cờ thật)
      showCheck() {
        B.clear('chk');
        if (noCheck || C.kingOf(B.pos, 'w') < 0 || C.kingOf(B.pos, 'b') < 0) return;
        for (const c of ['w', 'b']) if (C.inCheck(B.pos, c)) B.mark(C.kingOf(B.pos, c), 'chk');
      },
      // Tô đỏ các ô trống quân đen đang canh (mine: cả những ô có quân trắng đang bị nhắm)
      showDanger(mine) {
        B.clear('danger');
        for (let i = 0; i < 64; i++) if ((!B.pos.b[i] || (mine && C.colorOf(B.pos.b[i]) === 'w')) && C.attacked(B.pos, i, 'b')) B.mark(i, 'danger');
      },
      // Đặt sao / dấu hỏi lên ô
      badge(i, text, cls) {
        const b = { i, text, cls: cls || '', view: null, done: false };
        badges.add(b);
        if (view) view.badge(b);
        return {
          set(t) { b.text = t; if (b.view) b.view.set(t); },
          remove() { badges.delete(b); if (b.view) b.view.remove(); },
          got() { b.done = true; if (b.view) b.view.got(); },
        };
      },
      // Ô bé chạm vào (-1 nếu ngoài bàn). ok(i): những ô đang chờ bé chạm, được ưu tiên khi quân cờ 3D che ô phía sau
      pick: (e, ok) => (view ? view.pick(e, ok) : -1),
      // Chạm vào chỗ không kéo quân được: 2D thì báo ngay; 3D thì thả tay ra mới tính là chạm, còn kéo là xoay bàn cờ
      press(e, tap) { if (view) view.press(e, tap); },
      poke(i) { if (view) view.poke(i); },
      react(ok) { if (view) view.react(ok, B.last); },
      dragTo: (i, e) => (view ? view.dragTo(i, e) : -1),
      dragEnd(i, going) { if (view) view.dragEnd(i, going); },
      destroy() { gone = true; if (view) { view.unmount(); view = null; } },
    };
    B.showCheck();
    B.setView(C.viewMode());
    return B;
  }

  // ===== Cho bé đi quân: chạm quân rồi chạm ô, hoặc kéo quân tới ô =====
  // movesOf(i): danh sách nước của quân ở ô i, hoặc null nếu không được chọn quân đó
  function Mover(board, { movesOf, onMove, onBadTap = noop, enabled = () => true }) {
    let sel = -1, list = [], drag = null;
    function select(i) {
      board.clear('sel', 'mv', 'cap');
      sel = i;
      list = i >= 0 ? movesOf(i) || [] : [];
      board.lift(i);
      if (i < 0) return;
      board.mark(i, 'sel');
      list.forEach((m) => { board.mark(m.to, 'mv'); if (m.cap) board.mark(m.to, 'cap'); });
    }
    const canGo = (j) => j !== sel && list.some((x) => x.to === j);
    function go(j) {
      const m = list.find((x) => x.to === j);
      if (!m) return false;
      select(-1);
      onMove(m);
      return true;
    }
    const el = board.el;
    el.addEventListener('pointerdown', (e) => {
      if (!enabled()) { board.press(e, null); return; }
      e.preventDefault();
      if (sel >= 0) {
        // Ô đi được nằm khuất sau một quân mình chọn được: chỉ tính là đi khi bé chạm đúng vào chấm
        const j = board.pick(e, (i, q) => canGo(i) && (!q || q.piece < 0 || q.piece === i || q.piece === sel || q.mid || !movesOf(q.piece)));
        if (j >= 0 && canGo(j)) { go(j); return; }
      }
      const i = board.pick(e, (k) => !!movesOf(k));
      const ms = i >= 0 ? movesOf(i) : null;
      if (!ms) {
        board.press(e, i < 0 ? null : () => { if (sel >= 0) select(-1); board.poke(i); onBadTap(i); });
        return;
      }
      const again = i === sel;
      App.Sound.play('tap');
      select(i);
      if (board.pos.b[i]) {
        drag = { i, x0: e.clientX, y0: e.clientY, moved: false, over: -1, again, id: e.pointerId };
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* máy không hỗ trợ: vẫn chạm được */ }
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      drag.moved = true;
      drag.over = board.dragTo(drag.i, e);
      board.clear('hover');
      if (canGo(drag.over)) board.mark(drag.over, 'hover');
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      board.clear('hover');
      if (d.moved) {
        const j = e.type === 'pointerup' && sel === d.i && enabled() && canGo(d.over) ? d.over : -1;
        board.dragEnd(d.i, j >= 0);
        if (j >= 0) go(j);
      } else if (d.again) select(-1); // chạm lại quân đang chọn: bỏ chọn
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    return { select, get sel() { return sel; } };
  }
  // Tiếng đi quân: bàn cờ 3D tự phát tiếng gõ gỗ lúc quân đáp xuống
  const moveSound = (board, m) => { if (!board.is3D) App.Sound.play(m.cap ? 'eat' : 'pop'); };

  // Hình một quân cờ để đặt trong thẻ hoặc nút: ảnh 3D nếu đang dùng 3D, không thì hình vẽ 2D
  function faceEl(p) {
    const box = h('div.ch-face');
    const flat = () => { box.innerHTML = C.svg(p); };
    box.spin = noop;
    if (C.viewMode() === '2d') { flat(); return box; }
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    box.appendChild(cv);
    App.Chess3D.prepare().then(() => { if (App.Chess3D.thumb(cv, p)) box.spin = () => App.Chess3D.twirl(cv, p); else flat(); }).catch(flat);
    return box;
  }

  // Ghi lại kết quả từng kỹ năng (để bố mẹ xem), không ảnh hưởng tới điểm các môn khác
  function record(skill, ok) {
    const st = App.Store.state;
    const c = st.chess || (st.chess = { skills: {} });
    c.skills = c.skills || {};
    const s = c.skills[skill] || (c.skills[skill] = { n: 0, ok: 0 });
    s.n++;
    if (ok) s.ok++;
    c.last = Date.now();
  }

  // ===== Các dạng bài =====
  const MODES = {};
  // Tìm nước đi theo 4 chữ "e7e8" (phong cấp luôn thành Hậu nên không cần chữ thứ năm)
  const findU = (pos, u) => C.allLegal(pos).find((m) => C.uci(m).slice(0, 4) === u.slice(0, 4)) || null;
  // Quân vừa đi (và quân đứng sau nó) đang nhắm vào những quân đen nào: tô vàng cho bé thấy đòn
  function threats(board, m) {
    const pos = board.pos, by = C.colorOf(m.piece), out = [];
    for (let i = 0; i < 64; i++) {
      const p = pos.b[i];
      if (!p || C.colorOf(p) === by || C.typeOf(p) === 'p') continue;
      const a = C.attackers(pos, i, by);
      if (a.includes(m.to) || a.some((j) => 'rbq'.includes(C.typeOf(pos.b[j])) && between(j, i, m.from))) out.push(i);
    }
    return out;
  }
  const between = (a, b, c) => { // ô c nằm trên đường thẳng từ a tới b
    const dx = Math.sign((b & 7) - (a & 7)), dy = Math.sign((b >> 3) - (a >> 3));
    let x = (a & 7) + dx, y = (a >> 3) + dy;
    while (C.at(x, y) >= 0 && C.at(x, y) !== b) { if (C.at(x, y) === c) return true; x += dx; y += dy; }
    return false;
  };
  let demo = 0;

  // ---- Giới thiệu ----
  MODES.intro = (q, area, api, ctx) => {
    if (q.cards) {
      // Thẻ quân cờ: chạm thẻ để nghe tên
      api.left.appendChild(h('div.q-visual', h('div.ch-cards', q.cards.map((p) => {
        const t = C.typeOf(p);
        const face = faceEl(p);
        const card = h('button.ch-card', { type: 'button', onclick: () => { App.Sound.play('pop'); face.spin(); card.classList.remove('bounce'); void card.offsetWidth; card.classList.add('bounce'); App.Speech.speak(q.say && q.say[t] ? q.say[t] : C.NAME[t], 'vi'); } });
        card.append(face, h('b', C.NAME[t]));
        if (q.notes && q.notes[t]) card.appendChild(h('small', q.notes[t]));
        return card;
      }))));
    } else {
      const board = ctx.board();
      if (q.danger) board.showDanger();
      // Đi thử: chạm quân trắng để xem chấm, đi bao nhiêu nước cũng được
      if (q.play) {
        const mover = Mover(board, {
          movesOf: (i) => (board.pos.b[i] && C.colorOf(board.pos.b[i]) === 'w' && (!q.only || i === C.sq(q.only) || i === ctx.at) ? C.pseudo({ ...board.pos, turn: 'w' }, i) : null),
          onMove: async (m) => {
            const risky = q.danger && C.attacked(board.pos, m.to, 'b');
            moveSound(board, m);
            const next = C.make(board.pos, m);
            next.turn = 'w';
            ctx.at = m.to;
            await board.move(m, next);
            if (q.danger) {
              board.showDanger();
              ctx.say(risky ? '⚠️ Ô đỏ đó! Trong ván thật, quân đen sẽ ăn mất quân của bé.' : '👍 Ô an toàn!', risky, true);
            }
            setTimeout(() => mover.select(m.to), 300);
          },
          onBadTap: (i) => { if (board.pos.b[i]) ctx.say('Bé chỉ đi quân trắng nhé!', true); },
        });
        if (q.show) setTimeout(() => { if (ctx.at < 0) mover.select(C.sq(q.show)); }, 700);
      } else if (q.show) {
        const i = C.sq(q.show);
        board.mark(i, 'sel');
        C.pseudo({ ...board.pos, turn: C.colorOf(board.pos.b[i]) }, i).forEach((m) => { board.mark(m.to, 'mv'); if (m.cap) board.mark(m.to, 'cap'); });
      }
      (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
      (q.dots || []).forEach((s) => board.mark(C.sq(s), 'mv'));
      // Diễn thử: quân tự đi theo q.demo, bấm "Xem lại" để xem lần nữa
      if (q.demo) {
        const start = board.pos;
        const again = h('button.btn.white.ch-tool', { type: 'button', onclick: () => { App.Sound.play('tap'); show(); } }, '🔁 Xem lại');
        area.appendChild(h('div.ch-tools', again));
        const show = async () => {
          const my = ++demo;
          const off = () => !area.isConnected || my !== demo;
          board.clear('hl', 'mate', 'ok');
          board.draw(start);
          (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
          await sleep(1300);
          for (const u of q.demo) {
            if (off()) return;
            const m = findU(board.pos, u);
            if (!m) return;
            board.clear('hl', 'ok');
            board.mark(m.from, 'ok');
            await sleep(420);
            if (off()) return;
            moveSound(board, m);
            await board.move(m, C.make(board.pos, m));
            if (off()) return;
            board.clear('ok');
            if (C.colorOf(m.piece) === 'w') threats(board, m).forEach((i) => board.mark(i, 'hl'));
            await sleep(950);
          }
          if (off()) return;
          if (C.isMate(board.pos)) { const k = C.kingOf(board.pos, board.pos.turn); board.mark(k, 'mate'); board.topple(k, true); }
        };
        show();
      }
    }
    if (q.lines) area.appendChild(h('ul.ch-lines', q.lines.map((t) => h('li', t))));
    if (q.tip) ctx.say(q.tip);
    area.appendChild(h('button.btn.green.ch-go', { type: 'button', onclick: () => { App.Sound.play('tap'); api.done(true); } }, q.ok || 'Con hiểu rồi 👍'));
    return { showResult: noop, retry: noop, reveal: noop };
  };

  // ---- Ăn sao ----
  MODES.stars = (q, area, api, ctx) => {
    const start = C.parse(q.fen);
    start.turn = 'w';
    const board = ctx.board();
    const from0 = start.b.findIndex((p) => p && C.colorOf(p) === 'w');
    const starSq = q.stars.map(C.sq);
    let pos, at, got, moves = 0, fails = 0, busy = false, solved = false, alive = true;
    let badges = [];
    const count = h('div.ch-count');
    const bReset = h('button.btn.white.ch-tool', { type: 'button', 'aria-label': 'Làm lại', onclick: () => { if (busy || solved) return; App.Sound.play('tap'); reset(true); } }, '↩️ Làm lại');
    area.append(count, h('div.ch-tools', bReset));
    const danger = () => {
      board.clear('danger');
      if (!q.guard || !q.showDanger) return;
      for (let i = 0; i < 64; i++) if (!pos.b[i] && C.attacked(pos, i, 'b')) board.mark(i, 'danger');
    };
    const drawCount = () => { count.textContent = `👣 Số nước: ${moves}  ·  🎯 Ít nhất: ${q.par} nước`; };
    function reset(manual) {
      pos = { ...start, b: start.b.slice() };
      at = from0;
      got = new Set();
      moves = 0;
      board.draw(pos);
      badges.forEach((b) => b.remove());
      badges = starSq.map((i) => board.badge(i, '⭐', 'ch-star'));
      danger();
      drawCount();
      if (manual) ctx.say('Bàn cờ đã về như lúc đầu.');
      setTimeout(() => { if (alive && !busy) mover.select(at); }, 350);
    }
    const mover = Mover(board, {
      enabled: () => !busy && !solved,
      movesOf: (i) => (i === at ? C.soloMoves(pos, at, q.guard) : null),
      onBadTap: (i) => { if (pos.b[i] && C.colorOf(pos.b[i]) === 'b') ctx.say(`Quân đen đứng yên. Bé đi ${C.NAME[C.typeOf(pos.b[at])]} trắng nhé!`, true); },
      onMove: async (m) => {
        busy = true;
        moves++;
        drawCount();
        if (!board.is3D) App.Sound.play('pop');
        await board.move(m, m.next);
        pos = m.next;
        at = m.to;
        if (!alive) return;
        if (m.danger) {
          // Đi vào ô quân đen đang canh: bị ăn mất
          fails++;
          const hunter = C.attackers(pos, at, 'b')[0];
          board.mark(hunter, 'hl');
          board.mark(at, 'no');
          App.Sound.play('wrong');
          ctx.cheer(false);
          ctx.say(`Ối! ${C.NAME[C.typeOf(pos.b[hunter])]} đen canh ô đó nên ăn mất quân của bé rồi. Thử lại nhé!`, true, true);
          // Quân đen trượt tới ăn quân của bé
          await sleep(350);
          if (!alive) return;
          const eat = { from: hunter, to: at };
          await board.move(eat, C.make(pos, eat));
          await sleep(1500);
          if (!alive) return;
          board.clear('hl', 'no');
          busy = false;
          reset();
          return;
        }
        if (m.promo) ctx.say('👑 Tốt đi tới hàng cuối nên được phong thành Hậu!', false, true);
        if (m.cap && !board.is3D) App.Sound.play('eat');
        const k = starSq.indexOf(at);
        if (k >= 0 && !got.has(k)) {
          got.add(k);
          badges[k].got();
          board.burst(at, '✨');
          App.Sound.play('coin');
        }
        danger();
        if (got.size === starSq.length) {
          solved = true;
          ctx.cheer(true);
          const tidy = fails === 0 && moves <= q.par;
          record(q.skill, tidy);
          ctx.say(tidy ? '🌟 Nhặt hết sao rồi, đi gọn quá!' : '🎉 Nhặt hết sao rồi!');
          if (!tidy) q.explain = moves > q.par ? `Bé đi ${moves} nước. Thử tìm cách chỉ cần ${q.par} nước nhé!` : 'Bé làm được rồi! Lần sau nhớ tránh ô quân đen đang canh nhé.';
          setTimeout(() => { if (alive) api.done(tidy); }, 700);
          return;
        }
        busy = false;
        if (moves >= q.par + 6) ctx.say('Hơi xa rồi! Bấm ↩️ Làm lại để tìm đường ngắn hơn nhé.', true);
        setTimeout(() => { if (alive && !busy) mover.select(at); }, 280);
      },
    });
    reset();
    if (q.tip) ctx.say(q.tip);
    return { showResult: noop, retry: noop, reveal: noop, destroy() { alive = false; } };
  };

  // ---- Chạm các ô ❓ quân đi tới được ----
  MODES.reach = (q, area, api, ctx) => {
    const board = ctx.board();
    const cands = q.cands.map(C.sq);
    const picked = new Set();
    let locked = false, first = true;
    board.mark(C.sq(q.show), 'sel');
    cands.forEach((i) => board.mark(i, 'cand'));
    const marks = cands.map((i) => board.badge(i, '❓', 'ch-ask'));
    board.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const i = board.pick(e, (j) => cands.includes(j));
      board.press(e, () => {
        if (locked) return;
        const k = cands.indexOf(i);
        if (k < 0) { if (i >= 0) { board.poke(i); ctx.say('Chạm vào các ô có dấu ❓ nhé!', true); } return; }
        App.Sound.play('tap');
        if (picked.has(i)) picked.delete(i); else picked.add(i);
        board.mark(i, 'pick', picked.has(i));
        marks[k].set(picked.has(i) ? '✔️' : '❓');
      });
    });
    board.last = C.sq(q.show);
    const bCheck = h('button.btn.green.ch-go', { type: 'button', onclick: () => {
      if (locked) return;
      if (!picked.size) { App.Sound.play('wrong'); ctx.say('Chạm chọn ít nhất một ô trước đã nhé!', true, true); return; }
      api.submit([...picked].map(C.nameOf).sort());
    } }, 'Kiểm tra ✔');
    area.appendChild(bCheck);
    const truth = new Set(q.answer.map(C.sq));
    return {
      showResult(ok) {
        locked = true;
        if (first) { record(q.skill, ok); first = false; }
        picked.forEach((i) => board.mark(i, truth.has(i) ? 'ok' : 'no'));
        bCheck.disabled = true;
      },
      retry() {
        locked = false;
        bCheck.disabled = false;
        picked.forEach((i) => { if (!truth.has(i)) { picked.delete(i); board.mark(i, 'pick', false); marks[cands.indexOf(i)].set('❓'); } });
        board.clear('no');
      },
      reveal() {
        locked = true;
        bCheck.disabled = true;
        board.clear('no', 'pick');
        cands.forEach((i, k) => { board.mark(i, truth.has(i) ? 'ok' : 'dim'); marks[k].set(truth.has(i) ? '✔️' : '✖️'); });
        const from = C.sq(q.show);
        C.pseudo({ ...board.pos, turn: C.colorOf(board.pos.b[from]) }, from).forEach((m) => board.mark(m.to, 'mv'));
      },
    };
  };

  // ---- Chạm vào một quân cờ ----
  MODES.tap = (q, area, api, ctx) => {
    const board = ctx.board();
    let locked = false, first = true, last = -1;
    (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
    board.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const i = q.squares ? board.pick(e, (j, r) => !r || j === r.plane) : board.pick(e, (j) => !!board.pos.b[j]);
      board.press(e, () => {
        if (locked || i < 0) return;
        if (!q.squares && !board.pos.b[i]) { ctx.say('Chạm vào một quân cờ nhé!', true); return; }
        App.Sound.play('tap');
        last = board.last = i;
        board.mark(i, 'sel');
        api.submit(C.nameOf(i));
      });
    });
    return {
      showResult(ok) {
        locked = true;
        if (first) { record(q.skill, ok); first = false; }
        board.clear('sel');
        board.mark(last, ok ? 'ok' : 'no');
        if (!ok && q.squares) { q.hint = `Đó là ô ${C.nameOf(last)}. ${q.miss || 'Chữ cái ở cạnh dưới, số ở cạnh trái bàn cờ.'}`; ctx.say('Chưa đúng ô rồi, bé tìm lại nhé!', true); } else if (q.squares) ctx.say('Đúng ô rồi!');
      },
      retry() { locked = false; board.clear('no'); },
      reveal() { locked = true; board.clear('no'); q.answer.forEach((s) => board.mark(C.sq(s), 'ok')); },
    };
  };

  // ---- Chọn đáp án ----
  MODES.ask = (q, area, api, ctx) => {
    if (q.fen) {
      const board = ctx.board({ noCheck: !!q.noCheckMark });
      board.el.addEventListener('pointerdown', (e) => { const i = board.pick(e, (j) => !!board.pos.b[j]); board.press(e, () => board.poke(i)); });
      if (q.hl || q.show) board.last = C.sq(q.show || q.hl[0]);
      (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
      (q.stars || []).forEach((s) => board.badge(C.sq(s), '⭐', 'ch-star'));
      (q.dots || []).forEach((s) => board.mark(C.sq(s), 'mv'));
      if (q.qmark) { board.mark(C.sq(q.qmark), 'sel'); board.badge(C.sq(q.qmark), '❓', 'ch-ask'); }
      if (q.show) {
        const i = C.sq(q.show);
        board.mark(i, 'sel');
        C.pseudo({ ...board.pos, turn: C.colorOf(board.pos.b[i]) }, i).forEach((m) => { board.mark(m.to, 'mv'); if (m.cap) board.mark(m.to, 'cap'); });
      }
    }
    let locked = false, first = true;
    const btns = q.options.map((o) => {
      const b = h('button.opt', { class: q.pieces ? 'ch-opt' : 'text', type: 'button', onclick: () => { if (locked || b.disabled) return; App.Sound.play('tap'); api.submit(o); } });
      if (q.pieces) b.append(faceEl(o), h('span.cap', C.NAME[C.typeOf(o)])); else b.textContent = String(o);
      b.val = o;
      return b;
    });
    area.appendChild(h('div.opts', { class: `${q.pieces ? 'ch-opts' : 'texts'} n${btns.length}` }, btns));
    return {
      showResult(ok, val) {
        locked = true;
        if (first) { record(q.skill, ok); first = false; }
        const b = btns.find((x) => String(x.val) === String(val));
        if (b) b.classList.add(ok ? 'correct' : 'wrong');
        if (ok) btns.forEach((x) => { if (x !== b) x.classList.add('dim'); });
      },
      retry() {
        locked = false;
        btns.forEach((b) => { if (b.classList.contains('wrong')) { b.classList.remove('wrong'); b.classList.add('dim'); b.disabled = true; } });
      },
      reveal() { locked = true; btns.forEach((b) => b.classList.add(String(b.val) === String(q.answer) ? 'correct' : 'dim')); },
    };
  };

  // ---- Đi một nước để đạt mục tiêu ----
  MODES.move = (q, area, api, ctx) => {
    const start = C.parse(q.fen);
    const board = ctx.board();
    let locked = false, first = true, alive = true, lastMove = null;
    const only = q.only ? C.sq(q.only) : -1;
    (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
    const mover = Mover(board, {
      enabled: () => !locked,
      movesOf: (i) => {
        const p = board.pos.b[i];
        if (!p || C.colorOf(p) !== start.turn || (only >= 0 && i !== only)) return null;
        return C.legal(board.pos, i);
      },
      onBadTap: (i) => {
        const p = board.pos.b[i];
        if (!p) return;
        if (C.colorOf(p) !== start.turn) ctx.say(`Đó là quân ${start.turn === 'w' ? 'đen' : 'trắng'}. Bé đi quân ${start.turn === 'w' ? 'trắng' : 'đen'} nhé!`, true);
        else if (only >= 0) ctx.say(`Lần này bé đi ${C.NAME[C.typeOf(board.pos.b[only])]} nhé!`, true);
      },
      onMove: async (m) => {
        locked = true;
        lastMove = m;
        moveSound(board, m);
        board.clear('hl');
        await board.move(m, C.make(board.pos, m));
        await sleep(220);
        if (alive) api.submit(C.uci(m));
      },
    });
    if (only >= 0) setTimeout(() => { if (alive && !locked) mover.select(only); }, 450);
    // Vì sao nước vừa đi chưa đúng: chỉ cho bé thấy trên bàn
    function why(m) {
      const next = board.pos;
      const opp = C.other(start.turn);
      if (q.goal === 'safe' && m.cap) {
        const hunter = C.attackers(next, m.to, opp)[0];
        if (hunter >= 0) { board.mark(hunter, 'hl'); return `${C.NAME[C.typeOf(next.b[hunter])]} đen ăn lại được quân của bé!`; }
      }
      if (q.goal === 'mate' && C.inCheck(next, opp)) {
        const esc = C.allLegal(next)[0];
        if (esc) { board.mark(esc.to, 'hl'); return 'Mới chiếu thôi, Vua đen vẫn chạy được (ô vàng).'; }
      }
      if (q.goal === 'best' && m.cap) return `${C.NAME[C.typeOf(m.cap)]} chưa phải quân quý nhất.`;
      // Quân vừa đi đứng vào ô quân đen ăn được: chỉ cho bé thấy quân đen đó
      const eaten = () => {
        const hunter = C.attackers(next, m.to, opp)[0];
        if (hunter == null || hunter < 0) return '';
        board.mark(hunter, 'hl');
        return `Ô đó ${C.NAME[C.typeOf(next.b[hunter])]} đen ăn được quân của bé (ô vàng)!`;
      };
      if (q.goal === 'defend' && m.from === C.sq(q.target)) return 'Lần này để nguyên quân bị dọa, đưa một quân khác tới bảo vệ nó nhé!';
      if (C.isStalemate(next)) return 'Ối! Vua đen hết nước đi mà không bị chiếu: ván cờ hòa mất!';
      if (q.threat) { // thú cưng đang dọa chiếu hết: chỉ cho bé thấy nước chiếu hết vẫn còn
        const x = C.allLegal(next).find((y) => C.isMate(C.make(next, y)));
        if (x) { board.mark(x.from, 'hl'); board.mark(x.to, 'hl'); return `Vẫn bị chiếu hết: ${C.NAME[C.typeOf(x.piece)]} đen tới ô ${C.nameOf(x.to)} (ô vàng)!`; }
      }
      if (['list', 'flee', 'defend', 'save'].includes(q.goal)) { const e = eaten(); if (e) return e; }
      if (q.goal === 'list' && q.miss) return q.miss;
      const check = C.inCheck(next, opp);
      return {
        capture: 'Nước này chưa ăn quân đen nào.',
        best: 'Nhớ ăn một quân đen nhé, chọn quân quý hơn!',
        safe: 'Nhớ ăn một quân đen nhé, chọn quân không được canh!',
        check: 'Nước này chưa chiếu Vua đen. Tìm ô mà quân của bé nhìn thẳng vào Vua đen nhé!',
        mate: check ? 'Mới chiếu thôi, Vua đen vẫn thoát được.' : 'Nước này chưa chiếu Vua đen. Chiếu hết thì trước hết phải chiếu đã!',
        escapeCapture: 'Nước này chưa ăn quân đang chiếu (ô tô vàng).',
        escapeBlock: 'Hãy đưa một quân trắng (không phải Vua) vào giữa Vua và quân đang chiếu.',
        castle: 'Nước này chưa phải nhập thành. Chạm Vua, rồi chạm ô cách Vua 2 ô về phía Xe nhé!',
        enPassant: 'Tốt trắng đi chéo tới ô ngay sau lưng Tốt đen vừa đi 2 ô nhé!',
        defend: 'Quân bị dọa vẫn chưa có quân trắng nào bảo vệ.',
        save: 'Quân bị dọa vẫn chưa an toàn: chạy nó đi, hoặc đưa quân khác tới bảo vệ.',
      }[q.goal] || '';
    }
    return {
      showResult(ok) {
        if (first) { record(q.skill, ok); first = false; }
        if (ok) {
          const next = board.pos;
          if (q.goal === 'mate') {
            const k = C.kingOf(next, C.other(start.turn));
            board.mark(k, 'mate');
            setTimeout(() => board.topple(k), 350);
            ctx.say('🏆 Chiếu hết! Vua đen không chạy được nữa.');
          }
          else if (q.goal === 'check') ctx.say('⚡ Chiếu! Vua đen đang bị tấn công.');
          return;
        }
        board.mark(lastMove.to, 'no');
        const w = why(lastMove);
        if (w) { q.hint = w; ctx.say(w, true); }
      },
      retry() {
        board.clear('no', 'hl', 'mate');
        board.draw(start);
        (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
        locked = false;
        ctx.say(q.tip || 'Bé thử nước khác nhé!');
        if (only >= 0) setTimeout(() => { if (alive && !locked) mover.select(only); }, 300);
      },
      async reveal() {
        locked = true;
        board.clear('no', 'hl', 'mate');
        board.draw(start);
        const sol = C.solutions(q.fen, q.goal, q.target, q.only)[0];
        if (!sol) return;
        board.mark(sol.from, 'ok');
        await sleep(650);
        if (!alive) return;
        board.mark(sol.to, 'ok');
        await board.move(sol, C.make(start, sol));
        if (q.goal === 'mate') { const k = C.kingOf(board.pos, C.other(start.turn)); board.mark(k, 'mate'); setTimeout(() => board.topple(k), 350); }
      },
      destroy() { alive = false; },
    };
  };

  // ---- Chiếu hết trong q.n nước: bé đi quân trắng, Vua đen (thú cưng) chạy cách khó bắt nhất ----
  // q.line: lời giải soạn sẵn (nước trắng, nước đen, … dạng 'a1a7'), dùng khi bé làm sai hai lần
  MODES.mateIn = (q, area, api, ctx) => {
    const start = C.parse(q.fen);
    const board = ctx.board();
    let pos = start, used = 0, busy = false, locked = false, alive = true, first = true, run = 0, onLine = true;
    const theme = q.theme || 'ladder', promo = theme === 'promote';
    const few = start.b.filter(Boolean).length <= 5; // ít quân: mất một quân là hết chiếu hết được
    const count = h('div.ch-count');
    const bReset = h('button.btn.white.ch-tool', { type: 'button', 'aria-label': 'Làm lại', onclick: () => { if (busy || locked) return; App.Sound.play('tap'); reset(true); } }, '↩️ Làm lại');
    area.append(count, h('div.ch-tools', bReset));
    const drawCount = () => { count.textContent = `👣 Nước thứ ${Math.min(used + 1, q.n)} / ${q.n}`; };
    function reset(manual) {
      run++;
      pos = start; used = 0; busy = false; onLine = true;
      board.clear('no', 'hl', 'mate');
      board.draw(pos);
      drawCount();
      if (manual) ctx.say('Bàn cờ đã về như lúc đầu.');
    }
    // Nước chạy của Vua đen: nước mà bé khó chiếu hết nhất (tính trước đủ số nước bé còn lại)
    function reply(p) {
      const left = q.n - used;
      // Bé đang đi đúng lời giải: đáp theo lời giải, khỏi phải tính (bàn nhiều quân tính lâu)
      const ready = onLine && (q.line || [])[used * 2 - 1];
      if (ready) { const m = findU(p, ready); if (m) return m; }
      const list = App.ChessBot.rank(C.fen(p), { depth: Math.min(few ? 5 : 3, 2 * left) });
      if (!list.length) return null;
      const best = list[0];
      return C.legal(p, best.from).find((m) => m.to === best.to) || null;
    }
    function fail(text) {
      locked = true; busy = false;
      q.hint = text;
      api.submit('fail');
    }
    const mover = Mover(board, {
      enabled: () => !busy && !locked,
      movesOf: (i) => (pos.b[i] && C.colorOf(pos.b[i]) === 'w' ? C.legal(pos, i) : null),
      onBadTap: (i) => { if (pos.b[i] && C.colorOf(pos.b[i]) === 'b') ctx.say(`Quân đen là của ${App.Store.state.pet.name}. Bé đi quân trắng nhé!`, true); },
      onMove: async (m) => {
        const my = run;
        busy = true;
        if (onLine && C.uci(m).slice(0, 4) !== ((q.line || [])[used * 2] || '').slice(0, 4)) onLine = false;
        used++;
        moveSound(board, m);
        const next = C.make(pos, m);
        await board.move(m, next);
        if (!alive || my !== run) return;
        pos = next;
        if (promo && m.promo && !C.isStalemate(pos) && !C.legal(pos, C.kingOf(pos, 'b')).some((x) => x.to === m.to)) { locked = true; busy = false; api.submit('mate'); return; }
        if (C.isMate(pos)) { locked = true; busy = false; api.submit('mate'); return; }
        if (C.isStalemate(pos)) { fail('Ối! Vua đen hết đường đi mà không bị chiếu: ván cờ hòa mất. Nhớ chừa cho Vua đen một ô nhé!'); return; }
        if (used >= q.n) { fail(promo ? `Đã đi ${q.n} nước mà Tốt chưa về đích. Vua đi trước mở đường cho Tốt nhé!` : `Đã đi ${q.n} nước mà Vua đen vẫn chưa bị chiếu hết. ${theme === 'ladder' ? 'Hai Xe thay nhau đi lên như leo thang nhé!' : q.miss || 'Tìm nước chặn đường chạy của Vua đen trước nhé!'}`); return; }
        drawCount();
        await sleep(380);
        if (!alive || my !== run) return;
        const r = reply(pos);
        if (!r) { fail('Vua đen không còn nước đi.'); return; }
        const after = C.make(pos, r);
        await board.move(r, after);
        if (!alive || my !== run) return;
        pos = after;
        if (r.cap && (theme !== 'mate' || few)) {
          board.mark(r.to, 'no');
          fail(`Ối! Vua đen ăn mất ${C.NAME[C.typeOf(r.cap)]} rồi. ${theme === 'ladder' ? 'Xe phải đứng xa Vua đen nhé!' : promo ? 'Vua phải đứng gần để giữ Tốt nhé!' : 'Đừng để quân đứng sát Vua đen mà không ai canh nhé!'}`);
          return;
        }
        busy = false;
        ctx.say(C.isMate(pos) ? 'Ối, Vua trắng bị chiếu hết mất rồi!' : `${App.Store.state.pet.name} đi ${C.NAME[C.typeOf(r.piece)]} tới ô ${C.nameOf(r.to)}. Tới lượt bé!`);
        if (C.isMate(pos)) fail('Thú cưng chiếu hết trước mất rồi. Mỗi nước đều phải chiếu Vua đen nhé!');
      },
    });
    reset();
    if (q.tip) ctx.say(q.tip);
    return {
      showResult(ok) {
        if (first) { record(q.skill, ok); first = false; }
        if (ok && promo) ctx.say('👑 Tốt về đích, thành Hậu rồi!');
        else if (ok) {
          const k = C.kingOf(pos, 'b');
          board.mark(k, 'mate');
          setTimeout(() => { if (alive) board.topple(k); }, 350);
          ctx.say(theme === 'ladder' ? '🏆 Chiếu hết! Hai Xe leo thang giỏi quá!' : '🏆 Chiếu hết! Bé tính giỏi quá!');
        } else if (q.hint) ctx.say(q.hint, true, true);
      },
      // Để bé kịp nhìn chuyện vừa xảy ra (Vua đen ăn Xe, hòa…) rồi mới bày lại bàn cờ
      retry() {
        const my = ++run;
        setTimeout(() => { if (!alive || my !== run) return; locked = false; reset(); ctx.say('Bé thử lại nhé!'); }, 1400);
      },
      async reveal() {
        locked = true; busy = true;
        const my = ++run;
        pos = start;
        board.clear('no', 'hl', 'mate');
        board.draw(pos);
        await sleep(500);
        for (const u of q.line || []) {
          if (!alive || my !== run) return;
          const m = findU(pos, u);
          if (!m) break;
          board.mark(m.from, 'ok');
          await sleep(450);
          if (!alive || my !== run) return;
          const next = C.make(pos, m);
          await board.move(m, next);
          pos = next;
          board.clear('ok');
          await sleep(350);
        }
        if (alive && my === run && C.isMate(pos)) { const k = C.kingOf(pos, 'b'); board.mark(k, 'mate'); setTimeout(() => { if (alive) board.topple(k); }, 350); }
      },
      destroy() { alive = false; },
    };
  };

  // ---- Chuỗi nước đã soạn: bé đi, thú cưng đáp, bé đi tiếp ----
  // q.steps: [{ ok: [các nước đúng], re: nước thú cưng đáp }] · q.texts: lời dẫn từng bước · q.tactic: tô vàng những quân đang bị nhắm
  MODES.combo = (q, area, api, ctx) => {
    const start = C.parse(q.fen), n = q.steps.length;
    const board = ctx.board();
    let pos = start, k = 0, locked = false, alive = true, first = true, run = 0;
    const only = q.only ? C.sq(q.only) : -1;
    const count = h('div.ch-count');
    if (n > 1) area.append(count);
    const lead = () => { count.textContent = `👣 Nước thứ ${Math.min(k + 1, n)} / ${n}`; if (q.texts && q.texts[k]) ctx.say(q.texts[k], false, k > 0); };
    (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
    function why(m, next) {
      const hunter = C.attackers(next, m.to, 'b')[0];
      if (hunter != null && !q.book && (!C.attacked(next, m.to, 'w') || C.VALUE[C.typeOf(m.piece)] > C.VALUE[C.typeOf(next.b[hunter])])) {
        board.mark(hunter, 'hl');
        return `Ô đó ${C.NAME[C.typeOf(next.b[hunter])]} đen ăn được quân của bé (ô vàng)!`;
      }
      if (q.book) return (q.texts && q.texts[k]) || (q.hints && q.hints[k]) || q.miss;
      return k > 0 ? 'Đòn đã ra rồi, giờ tìm nước lời nhất nhé!' : q.miss || 'Nước này chưa phải đòn hay nhất. Nhìn kĩ lại nhé!';
    }
    const mover = Mover(board, {
      enabled: () => !locked,
      movesOf: (i) => (pos.b[i] && C.colorOf(pos.b[i]) === 'w' && (only < 0 || k > 0 || i === only) ? C.legal(pos, i) : null),
      onBadTap: (i) => {
        if (!pos.b[i]) return;
        if (C.colorOf(pos.b[i]) === 'b') ctx.say('Bé đi quân trắng nhé!', true);
        else if (only >= 0) ctx.say(`Lần này bé đi ${C.NAME[C.typeOf(pos.b[only])]} nhé!`, true);
      },
      onMove: async (m) => {
        const my = run, step = q.steps[k];
        locked = true;
        board.clear('hl');
        moveSound(board, m);
        const next = C.make(pos, m);
        await board.move(m, next);
        if (!alive || my !== run) return;
        const mate = C.isMate(next);
        if (!step.ok.includes(C.uci(m).slice(0, 4)) && !mate) {
          board.mark(m.to, 'no');
          q.hint = why(m, next);
          api.submit('fail');
          return;
        }
        if (q.tactic) threats(board, m).forEach((i) => board.mark(i, 'hl'));
        if (k === n - 1 || mate) { pos = next; await sleep(260); if (alive && my === run) api.submit('win'); return; }
        const old = api.card.querySelector('.q-hint'); // lời gợi ý của nước trước đã xong việc
        if (old) old.remove();
        App.Sound.play('pop');
        ctx.say((q.cheers && q.cheers[k]) || '👍 Đúng rồi! Xem thú cưng đáp lại nhé.');
        await sleep(q.tactic ? 1000 : 500);
        if (!alive || my !== run) return;
        const re = findU(next, step.re);
        const after = C.make(next, re);
        board.clear('hl');
        moveSound(board, re);
        await board.move(re, after);
        if (!alive || my !== run) return;
        pos = after;
        k++;
        locked = false;
        lead();
        if (!(q.texts && q.texts[k])) ctx.say(`${App.Store.state.pet.name} đi ${C.NAME[C.typeOf(re.piece)]} tới ô ${C.nameOf(re.to)}. Tới lượt bé!`);
      },
    });
    lead();
    if (only >= 0) setTimeout(() => { if (alive && !locked) mover.select(only); }, 450);
    return {
      showResult(ok) {
        if (first) { record(q.skill, ok); first = false; }
        if (!ok) { ctx.say(q.hint, true, true); return; }
        if (C.isMate(pos)) { const b = C.kingOf(pos, 'b'); board.mark(b, 'mate'); setTimeout(() => { if (alive) board.topple(b); }, 350); ctx.say('🏆 Chiếu hết!'); }
        else ctx.say(q.done || '🎯 Đòn hay quá!');
      },
      // Sai ở bước nào thì làm lại từ bước đó
      retry() {
        const my = ++run;
        setTimeout(() => {
          if (!alive || my !== run) return;
          board.clear('no', 'hl', 'mate');
          board.draw(pos);
          if (k === 0) (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
          locked = false;
          ctx.say((q.texts && q.texts[k]) || q.tip || 'Bé thử nước khác nhé!');
          if (only >= 0 && k === 0) mover.select(only);
        }, 900);
      },
      async reveal() {
        locked = true;
        const my = ++run;
        await sleep(700);
        if (!alive) return;
        board.clear('no', 'hl', 'mate');
        board.draw(pos);
        await sleep(400);
        for (let j = k; j < n; j++) for (const u of [q.steps[j].ok[0], q.steps[j].re]) {
          if (!u || !alive || my !== run) continue;
          const m = findU(pos, u);
          if (!m) return;
          board.clear('ok');
          board.mark(m.from, 'ok');
          await sleep(420);
          if (!alive || my !== run) return;
          const next = C.make(pos, m);
          await board.move(m, next);
          pos = next;
          await sleep(420);
        }
        if (alive && my === run && C.isMate(pos)) { const b = C.kingOf(pos, 'b'); board.mark(b, 'mate'); setTimeout(() => { if (alive) board.topple(b); }, 350); }
      },
      destroy() { alive = false; },
    };
  };

  // Lời dẫn mặc định của thú cưng cho từng dạng bài
  const COACH = {
    tap: 'Chạm vào quân cờ trên bàn nhé!',
    move: 'Chạm vào quân, rồi chạm vào ô có chấm xanh. Kéo quân cũng được!',
    stars: 'Chạm vào quân, rồi chạm vào ô có chấm xanh để đi. Dừng ở ô có ⭐ là nhặt được sao!',
    reach: 'Ô ❓ nào quân đi một nước tới được thì chạm vào để đánh dấu ✔️.',
    mateIn: 'Bé đi quân trắng, Vua đen sẽ chạy. Chiếu hết trước khi hết số nước nhé!',
    promote: 'Đưa Tốt tới hàng cuối, đừng để Vua đen ăn mất nhé!',
    squares: 'Tìm chữ cái ở cạnh dưới, rồi tìm số ở cạnh trái. Hai đường gặp nhau ở đâu thì chạm vào đó!',
    combo: 'Bé đi quân trắng, thú cưng sẽ đáp lại. Nhìn thật kĩ rồi mới đi nhé!',
  };
  // Bé đã nghe cách chơi hai lần thì thú cưng chỉ nói ngắn, đỡ chữ trên màn hình
  const SHORT = { tap: 'Quân nào nhỉ?', move: 'Tới lượt bé!', stars: 'Nhặt hết ⭐ nào!', reach: 'Nhìn kĩ từng ô nhé!', mateIn: 'Tính kĩ từng nước nhé!', promote: 'Tốt ơi, tiến lên!', squares: 'Ô nào nhỉ?', combo: 'Tìm đòn nào!' };
  const told = {};

  QT.chess = {
    render(q, area, api) {
      api.card.classList.add('ch-area');
      // Thú cưng của bé đứng cạnh bàn cờ, nói lời dẫn và lời nhắc (bong bóng thoại)
      const msg = h('div.ch-msg');
      const petEl = App.UI.pet(App.Store.state.pet, 3.4, { grow: false });
      const coach = h('div.ch-coach', petEl, msg);
      let board = null, screen = null;
      const ctx = {
        at: -1,
        pet: petEl,
        board(opts) {
          board = Board(C.parse(q.fen), opts);
          api.left.appendChild(h('div.q-visual', board.wrap));
          screen = api.card.closest('.play');
          if (screen) screen.classList.add('ch-wide'); // máy xoay ngang: bàn cờ chiếm trọn chiều cao, chữ dồn sang cột phải (css mục 18)
          if (can3D()) addViewButton(board);
          return board;
        },
        // Thú cưng (và quân cờ trên bàn 3D) nhảy mừng khi đúng, giật mình khi sai
        cheer(ok) {
          if (board) board.react(ok);
          if (coach.hidden) return;
          App.UI.petAnim(petEl, ok ? 'jump' : 'oops');
          if (ok) App.UI.hearts(petEl);
        },
        say(text, warn, voice) {
          msg.textContent = text;
          msg.classList.toggle('warn', !!warn);
          coach.hidden = !text;
          if (text) { msg.classList.remove('pop'); void msg.offsetWidth; msg.classList.add('pop'); }
          if (voice) App.Speech.speak(strip(text), 'vi');
        },
      };
      // Nút đổi góc nhìn: 3D → từ trên cao → 2D (nhớ cho lần sau)
      function addViewButton(b) {
        const name = () => VIEWS.find(([id]) => id === C.viewMode());
        const label = h('small', name()[1]);
        api.card.querySelector('.q-head').appendChild(h('button.icon-btn.ch-viewbtn', { type: 'button', 'aria-label': 'Đổi góc nhìn bàn cờ', onclick: () => {
          const k = VIEWS.findIndex(([id]) => id === C.viewMode());
          App.Store.state.settings.chessView = VIEWS[(k + 1) % VIEWS.length][0];
          App.Store.save();
          App.Sound.play('pop');
          b.setView(C.viewMode());
          label.textContent = name()[1];
          App.UI.toast(`🎥 ${name()[2]}`, 1200);
        } }, '🎥', label));
      }
      coach.hidden = true;
      area.appendChild(coach);
      const kind = q.theme === 'promote' ? 'promote' : q.squares ? 'squares' : q.mode;
      if (COACH[kind]) ctx.say((told[kind] = (told[kind] || 0) + 1) > 2 ? SHORT[kind] : COACH[kind]);
      const ctrl = MODES[q.mode](q, area, api, ctx);
      return {
        showResult(ok, v) { if (ctrl.showResult) ctrl.showResult(ok, v); ctx.cheer(ok); },
        retry: ctrl.retry || noop,
        reveal: ctrl.reveal || noop,
        destroy() { if (ctrl.destroy) ctrl.destroy(); if (board) board.destroy(); if (screen) screen.classList.remove('ch-wide'); api.card.classList.remove('ch-area'); },
      };
    },
    check(q, v) {
      if (q.mode === 'intro' || q.mode === 'stars' || q.mode === 'game') return true;
      if (q.mode === 'reach') return JSON.stringify(v) === JSON.stringify(q.answer.slice().sort());
      if (q.mode === 'tap') return q.answer.includes(v);
      if (q.mode === 'mateIn') return v === 'mate';
      if (q.mode === 'combo') return v === 'win';
      if (q.mode === 'ask') return String(v) === String(q.answer);
      if (q.mode === 'move') {
        const pos = C.parse(q.fen);
        return C.goalOk(pos, C.find(pos, v), q.goal, q.target);
      }
      return false;
    },
  };

  // Tổng hợp cho Góc phụ huynh: kết quả từng kỹ năng (đúng ngay lần đầu / số bài)
  C.summary = () => {
    const skills = ((App.Store.state.chess || {}).skills) || {};
    let n = 0, ok = 0;
    for (const s of Object.values(skills)) { n += s.n; ok += s.ok; }
    return { n, ok, skills };
  };
  C.pieceName = pieceName;
  // Cho js/games/chess-match.js (đấu với thú cưng) dùng chung bàn cờ và cách đi quân
  C.ui = { MODES, Mover, moveSound, strip };
})(window.App);
