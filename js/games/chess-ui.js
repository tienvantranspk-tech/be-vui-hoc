/* Đảo Cờ Vua: bàn cờ và các dạng bài (giao diện). Luật cờ nằm ở js/games/chess-core.js.
   Bé đi quân bằng hai cách: chạm quân rồi chạm ô có chấm, hoặc kéo quân tới ô.
   Các dạng bài (q.mode):
     intro  – giới thiệu: thẻ quân cờ hoặc bàn cờ cho bé đi thử, bấm "Con hiểu rồi"
     stars  – ăn sao: một quân đi liền nhiều nước để nhặt hết sao (quân đen đứng yên; guard: không được vào ô bị canh)
     reach  – chạm các ô ❓ mà quân đi tới được, rồi bấm Kiểm tra
     tap    – chạm vào một quân cờ (ví dụ "quân nào đang chiếu Vua?")
     ask    – chọn đáp án, có bàn cờ minh họa (hoặc đáp án là hình quân cờ)
     move   – đi một nước để đạt mục tiêu (ăn quân, chiếu, chiếu hết, thoát chiếu…)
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

  // ===== Bàn cờ: ô, quân (lớp riêng để trượt mượt), dấu trên ô =====
  // noCheck: không tô đỏ Vua bị chiếu (câu hỏi "Vua có đang bị chiếu không?")
  function Board(pos, { noCheck = false } = {}) {
    const el = h('div.ch-board');
    const sqs = [];
    for (let i = 0; i < 64; i++) {
      const x = i & 7, y = i >> 3;
      const s = h('div.ch-sq', { class: (x + y) % 2 ? 'dk' : 'lt' });
      if (x === 0) s.appendChild(h('span.ch-rk', String(8 - y)));
      if (y === 7) s.appendChild(h('span.ch-fl', 'abcdefgh'[x]));
      sqs.push(s);
      el.appendChild(s);
    }
    const layer = h('div.ch-layer');
    const top = h('div.ch-top'); // sao, dấu ❓: nằm trên quân cờ để không bị che
    el.append(layer, top);
    let pcs = {};
    const place = (pe, i) => { pe.style.setProperty('--x', i & 7); pe.style.setProperty('--y', i >> 3); };
    const B = {
      el, sqs,
      pos,
      draw(p) {
        B.pos = p;
        layer.innerHTML = '';
        pcs = {};
        p.b.forEach((pc, i) => { if (pc) { const pe = pieceEl(pc); place(pe, i); layer.appendChild(pe); pcs[i] = pe; } });
        B.showCheck();
      },
      pieceAt: (i) => pcs[i],
      // Quân đang được chọn thì nhấc lên (bóng dưới chân nhỏ lại)
      lift(i) {
        Object.values(pcs).forEach((pe) => pe.classList.remove('lift'));
        if (i >= 0 && pcs[i]) pcs[i].classList.add('lift');
      },
      // Hiệu ứng nổ nhỏ trên ô (ăn quân, nhặt sao)
      burst(i, text = '💥') {
        const b = h('div.ch-badge.ch-burst', h('span', text));
        place(b, i);
        top.appendChild(b);
        setTimeout(() => b.remove(), 700);
      },
      // Vua bị chiếu hết thì ngã xuống
      topple(i) { if (pcs[i]) pcs[i].classList.add('fallen'); },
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
          delete pcs[capAt];
          setTimeout(() => { victim.classList.add('ch-taken'); B.burst(capAt); }, 170);
          setTimeout(() => victim.remove(), 800);
        }
        if (m.castle) { const [rf, rt] = m.castle; const r = pcs[rf]; if (r) { delete pcs[rf]; r.classList.add('hop'); place(r, rt); pcs[rt] = r; } }
        B.pos = next;
        B.showCheck();
        if (m.promo && pe) {
          await sleep(300);
          pe.innerHTML = C.svg(next.b[m.to]);
          pe.dataset.t = C.typeOf(next.b[m.to]);
          pe.classList.add('ch-promo');
          B.burst(m.to, '✨');
        }
      },
      mark(i, cls, on = true) { if (i >= 0) sqs[i].classList.toggle(cls, on); },
      clear(...cls) { sqs.forEach((s) => s.classList.remove(...cls)); },
      // Vua đang bị chiếu: ô của Vua đỏ lên (chỉ khi bàn có đủ hai Vua, như một ván cờ thật)
      showCheck() {
        B.clear('chk');
        if (noCheck || C.kingOf(B.pos, 'w') < 0 || C.kingOf(B.pos, 'b') < 0) return;
        for (const c of ['w', 'b']) if (C.inCheck(B.pos, c)) B.mark(C.kingOf(B.pos, c), 'chk');
      },
      // Tô đỏ các ô trống quân đen đang canh
      showDanger() {
        B.clear('danger');
        for (let i = 0; i < 64; i++) if (!B.pos.b[i] && C.attacked(B.pos, i, 'b')) B.mark(i, 'danger');
      },
      sqAt(e) {
        const r = el.getBoundingClientRect();
        const x = Math.floor(((e.clientX - r.left) / r.width) * 8), y = Math.floor(((e.clientY - r.top) / r.height) * 8);
        return x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1;
      },
      // Đặt sao / dấu hỏi lên ô
      badge(i, text, cls) {
        const b = h('div.ch-badge', { class: cls || '' }, h('span', text));
        place(b, i);
        top.appendChild(b);
        return { el: b, set(t) { b.firstChild.textContent = t; }, remove() { b.remove(); }, get classList() { return b.classList; } };
      },
    };
    B.draw(pos);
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
    function go(j) {
      const m = list.find((x) => x.to === j);
      if (!m) return false;
      select(-1);
      onMove(m);
      return true;
    }
    const el = board.el;
    el.addEventListener('pointerdown', (e) => {
      if (!enabled()) return;
      const i = board.sqAt(e);
      if (i < 0) return;
      e.preventDefault();
      if (sel >= 0 && i !== sel && go(i)) return;
      const ms = movesOf(i);
      if (!ms) {
        if (sel >= 0) select(-1);
        onBadTap(i);
        return;
      }
      const again = i === sel;
      App.Sound.play('tap');
      select(i);
      const pe = board.pieceAt(i);
      if (pe) {
        drag = { i, x0: e.clientX, y0: e.clientY, moved: false, pe, again, id: e.pointerId };
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* máy không hỗ trợ: vẫn chạm được */ }
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      drag.moved = true;
      const r = el.getBoundingClientRect(), size = r.width / 8;
      drag.pe.classList.add('ch-drag');
      drag.pe.style.transform = `translate(${e.clientX - r.left - size / 2}px, ${e.clientY - r.top - size * 0.75}px) scale(1.18)`;
      board.clear('hover');
      const j = board.sqAt(e);
      if (list.some((m) => m.to === j)) board.mark(j, 'hover');
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      board.clear('hover');
      d.pe.classList.remove('ch-drag');
      d.pe.style.transform = '';
      if (d.moved) {
        const j = board.sqAt(e);
        if (j >= 0 && j !== d.i) go(j);
      } else if (d.again) select(-1); // chạm lại quân đang chọn: bỏ chọn
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    return { select, get sel() { return sel; } };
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

  // ---- Giới thiệu ----
  MODES.intro = (q, area, api, ctx) => {
    if (q.cards) {
      // Thẻ quân cờ: chạm thẻ để nghe tên
      api.left.appendChild(h('div.q-visual', h('div.ch-cards', q.cards.map((p) => {
        const t = C.typeOf(p);
        const card = h('button.ch-card', { type: 'button', onclick: () => { App.Sound.play('pop'); card.classList.remove('bounce'); void card.offsetWidth; card.classList.add('bounce'); App.Speech.speak(q.say && q.say[t] ? q.say[t] : C.NAME[t], 'vi'); } });
        card.innerHTML = C.svg(p);
        card.appendChild(h('b', C.NAME[t]));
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
            App.Sound.play(m.cap ? 'eat' : 'pop');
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
        if (q.show) setTimeout(() => mover.select(C.sq(q.show)), 450);
      } else if (q.show) {
        const i = C.sq(q.show);
        board.mark(i, 'sel');
        C.pseudo({ ...board.pos, turn: C.colorOf(board.pos.b[i]) }, i).forEach((m) => { board.mark(m.to, 'mv'); if (m.cap) board.mark(m.to, 'cap'); });
      }
      (q.hl || []).forEach((s) => board.mark(C.sq(s), 'hl'));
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
        App.Sound.play('pop');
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
        if (m.cap) App.Sound.play('eat');
        const k = starSq.indexOf(at);
        if (k >= 0 && !got.has(k)) {
          got.add(k);
          badges[k].classList.add('got');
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
      if (locked) return;
      const i = board.sqAt(e);
      const k = cands.indexOf(i);
      if (k < 0) { if (i >= 0) ctx.say('Chạm vào các ô có dấu ❓ nhé!', true); return; }
      e.preventDefault();
      App.Sound.play('tap');
      if (picked.has(i)) picked.delete(i); else picked.add(i);
      board.mark(i, 'pick', picked.has(i));
      marks[k].set(picked.has(i) ? '✔️' : '❓');
    });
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
      if (locked) return;
      const i = board.sqAt(e);
      if (i < 0) return;
      e.preventDefault();
      if (!board.pos.b[i]) { ctx.say('Chạm vào một quân cờ nhé!', true); return; }
      App.Sound.play('tap');
      last = i;
      board.mark(i, 'sel');
      api.submit(C.nameOf(i));
    });
    return {
      showResult(ok) {
        locked = true;
        if (first) { record(q.skill, ok); first = false; }
        board.clear('sel');
        board.mark(last, ok ? 'ok' : 'no');
      },
      retry() { locked = false; board.clear('no'); },
      reveal() { locked = true; board.clear('no'); q.answer.forEach((s) => board.mark(C.sq(s), 'ok')); },
    };
  };

  // ---- Chọn đáp án ----
  MODES.ask = (q, area, api, ctx) => {
    if (q.fen) {
      const board = ctx.board({ noCheck: !!q.noCheckMark });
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
      if (q.pieces) { b.innerHTML = C.svg(o); b.appendChild(h('span.cap', C.NAME[C.typeOf(o)])); } else b.textContent = String(o);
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
        App.Sound.play(m.cap ? 'eat' : 'pop');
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
      const check = C.inCheck(next, opp);
      return {
        capture: 'Nước này chưa ăn quân đen nào.',
        best: 'Nhớ ăn một quân đen nhé, chọn quân quý hơn!',
        safe: 'Nhớ ăn một quân đen nhé, chọn quân không được canh!',
        check: 'Nước này chưa chiếu Vua đen. Tìm ô mà quân của bé nhìn thẳng vào Vua đen nhé!',
        mate: check ? 'Mới chiếu thôi, Vua đen vẫn thoát được.' : 'Nước này chưa chiếu Vua đen. Chiếu hết thì trước hết phải chiếu đã!',
        escapeCapture: 'Nước này chưa ăn quân đang chiếu (ô tô vàng).',
        escapeBlock: 'Hãy đưa một quân trắng (không phải Vua) vào giữa Vua và quân đang chiếu.',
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

  // Lời dẫn mặc định của thú cưng cho từng dạng bài
  const COACH = {
    tap: 'Chạm vào quân cờ trên bàn nhé!',
    move: 'Chạm vào quân, rồi chạm vào ô có chấm xanh. Kéo quân cũng được!',
    stars: 'Chạm vào quân, rồi chạm vào ô có chấm xanh để đi. Dừng ở ô có ⭐ là nhặt được sao!',
    reach: 'Ô ❓ nào quân đi một nước tới được thì chạm vào để đánh dấu ✔️.',
  };

  QT.chess = {
    render(q, area, api) {
      api.card.classList.add('ch-area');
      // Thú cưng của bé đứng cạnh bàn cờ, nói lời dẫn và lời nhắc (bong bóng thoại)
      const msg = h('div.ch-msg');
      const petEl = App.UI.pet(App.Store.state.pet, 3.4, { grow: false });
      const coach = h('div.ch-coach', petEl, msg);
      let board = null;
      const ctx = {
        at: -1,
        board(opts) {
          board = Board(C.parse(q.fen), opts);
          api.left.appendChild(h('div.q-visual', h('div.ch-wrap', board.el)));
          return board;
        },
        // Thú cưng nhảy mừng khi đúng, giật mình khi sai
        cheer(ok) {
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
      coach.hidden = true;
      area.appendChild(coach);
      if (COACH[q.mode]) ctx.say(COACH[q.mode]);
      const ctrl = MODES[q.mode](q, area, api, ctx);
      return {
        showResult(ok, v) { if (ctrl.showResult) ctrl.showResult(ok, v); ctx.cheer(ok); },
        retry: ctrl.retry || noop,
        reveal: ctrl.reveal || noop,
        destroy() { if (ctrl.destroy) ctrl.destroy(); api.card.classList.remove('ch-area'); },
      };
    },
    check(q, v) {
      if (q.mode === 'intro' || q.mode === 'stars') return true;
      if (q.mode === 'reach') return JSON.stringify(v) === JSON.stringify(q.answer.slice().sort());
      if (q.mode === 'tap') return q.answer.includes(v);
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
})(window.App);
