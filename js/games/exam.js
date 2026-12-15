/* Thi thử cuối học kì: Toán, Tiếng Việt, Tiếng Anh.
   - Mỗi đề dựng từ các hàm tạo câu sẵn có của môn, theo "ma trận đề" giống đề ở trường (js/subjects/dethi.js).
   - Đề có số (Đề 1, Đề 2…) luôn ra cùng một bộ câu: số đề là "hạt giống" cho phần ngẫu nhiên, nên bé làm lại được để so điểm.
     "Đề mới" thì mỗi lần một khác.
   - Làm bài như đi thi: không báo đúng / sai từng câu, câu khó bấm "Để sau". Làm xong chấm theo thang điểm 10
     (câu nhiều ô được điểm từng phần), chỉ ra phần còn yếu, xem lại bài, và tạo bài ôn đúng những chỗ đó.
   - Kết quả lưu ở App.Store.state.exams: best { 'toan.3': điểm cao nhất }, log [{ t, sid, no, score, raw, sec, n, ok, parts, weak }] */
(function (App) {
  'use strict';
  const U = App.U;
  const { h } = U;
  const X = { defs: {} };
  App.Exam = X;
  App.Screens = App.Screens || {};

  // ===================== Ngẫu nhiên cố định theo số đề =====================
  const mulberry = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  // Chạy fn với Math.random cố định theo hạt giống (mọi hàm tạo câu đều dùng Math.random)
  X.withSeed = (seed, fn) => {
    const keep = Math.random;
    Math.random = mulberry(seed);
    try { return fn(); } finally { Math.random = keep; }
  };

  // ===================== Viết điểm kiểu Việt Nam: 0,5 · 8,75 =====================
  X.num = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  X.ptsText = (p) => `${X.num(p)} điểm`;

  // ===================== Ma trận đề =====================
  // X.part('Phần I. Trắc nghiệm', 'Chọn câu trả lời đúng.', X.slot(0.5, gen1, gen2…), …)
  X.slot = (pts, ...gens) => ({ pts, gens });
  X.part = (label, note, ...slots) => ({ label, note, slots });
  X.def = (sid, d) => { X.defs[sid] = { sid, ...d }; };

  // Biến câu nhập số thành câu trắc nghiệm A, B, C, D (như "Khoanh vào chữ đặt trước câu trả lời đúng")
  const near = (a) => {
    const c = [a + 1, a - 1, a + 10, a - 10, a + 2, a - 2, a + 5, a - 5, a + 20, a + 3];
    if (a >= 10 && a < 100 && a % 10 && a % 10 !== Math.floor(a / 10)) c.unshift(U.rev(a));
    return U.uniq(c.filter((x) => x >= 0 && x !== a));
  };
  X.toMCQ = (q) => {
    if (!q) return q;
    if (q.type === 'choice') {
      if (q.options.length <= 4) q.letters = true;
      delete q.skin;
      return q;
    }
    const a = Number(q.answer);
    if (q.type !== 'input' || !Number.isFinite(a) || (q.visual && q.visual.kind === 'vertical')) return q;
    const wrong = near(a);
    const pickW = [wrong[0], ...U.sample(wrong.slice(1, 6), 2)];
    const opts = U.shuffle([a, ...pickW]).sort((x, y) => x - y);
    return { ...q, type: 'choice', options: opts, answer: a, letters: true, optStyle: q.optStyle };
  };
  X.mcq = (gen) => { const f = () => X.toMCQ(gen()); f.base = gen; return f; };

  // Điểm từng phần cho câu nhiều ô (sai một ô không mất cả câu)
  X.frac = (q, v, ok) => {
    if (ok) return 1;
    if (!Array.isArray(v)) return 0;
    const same = (a, b) => String(a) === String(b);
    if (q.type === 'fill' || q.type === 'cloze') {
      const a = q.answer || [];
      return a.length ? a.filter((x, i) => same(x, v[i])).length / a.length : 0;
    }
    if (q.type === 'rows') return q.items.filter((it, i) => same(it.a, v[i])).length / q.items.length;
    if (q.type === 'pick' && q.sum == null) {
      const want = q.items.map((it, i) => (it.ok ? i : -1)).filter((i) => i >= 0);
      const good = v.filter((i) => want.includes(i)).length;
      return want.length ? Math.max(0, (good - (v.length - good)) / want.length) : 0;
    }
    return 0;
  };
  // Điểm của một câu (làm tròn xuống tới 0,25 như cô chấm)
  X.earned = (q) => Math.floor((q.pts || 0) * (q._frac || 0) * 4 + 1e-9) / 4;

  // ===================== Dựng đề =====================
  X.count = (sid) => X.defs[sid].count;
  X.build = (sid, no) => {
    const def = X.defs[sid];
    const seed = no ? hash(`${sid}:hk1:${no}`) : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
    return X.withSeed(seed, () => {
      const parts = def.parts(no || 0);
      const out = [], seen = new Set();
      const sig = (q) => [q.type, q.prompt, q.big, JSON.stringify(q.answer), JSON.stringify(q.items || q.pairs || q.fill || '')].join('|');
      for (const p of parts) {
        for (const s of p.slots) {
          let q, gen, tries = 0;
          do { gen = U.pick(s.gens); q = gen(); tries++; } while (q && seen.has(sig(q)) && tries < 25);
          if (!q) continue;
          seen.add(sig(q));
          q.pts = s.pts;
          q.part = p.label;
          q.partNote = p.note;
          q._gen = gen.base || gen;
          q._sid = sid;
          delete q.tag;
          delete q.skin;
          out.push(q);
        }
      }
      out.forEach((q, k) => { q._no = k + 1; });
      return out;
    });
  };

  // ===================== Chấm bài =====================
  X.grade = (sid, no, qs, sec) => {
    const def = X.defs[sid];
    const byNo = qs.slice().sort((a, b) => a._no - b._no);
    let raw = 0, max = 0;
    const parts = [];
    for (const q of byNo) {
      const e = X.earned(q);
      raw += e;
      max += q.pts || 0;
      let p = parts.find((x) => x.label === q.part);
      if (!p) parts.push((p = { label: q.part, got: 0, max: 0 }));
      p.got += e;
      p.max += q.pts || 0;
    }
    if (max > 0 && Math.abs(max - 10) > 1e-6) raw = (raw / max) * 10;
    // Điểm ghi vào bài: số nguyên từ 1 đến 10, làm tròn 0,5 lên (như bài kiểm tra định kì ở tiểu học)
    const score = U.clamp(Math.round(raw + 1e-9), 1, 10);
    // Kĩ năng bị mất điểm: gom theo tên kĩ năng
    const lost = {};
    for (const q of byNo) {
      const miss = (q.pts || 0) - X.earned(q);
      if (miss <= 0) continue;
      const name = (App.SkillNames && App.SkillNames[q.skill]) || def.skillName(q) || 'Khác';
      lost[name] = (lost[name] || 0) + miss;
    }
    const weak = Object.entries(lost).sort((a, b) => b[1] - a[1]).map(([name, pts]) => ({ name, pts }));
    return { sid, no, qs: byNo, raw, score, parts, weak, sec, n: byNo.length, ok: byNo.filter((q) => q._frac >= 1).length };
  };

  // Ghi kết quả, thưởng xu, thú cưng vui hơn
  X.save = (g) => {
    const st = App.Store.state, R = App.Rewards;
    const ex = st.exams || (st.exams = { best: {}, log: [] });
    const key = `${g.sid}.${g.no || 'm'}`;
    const prev = g.no ? ex.best[key] || 0 : 0;
    if (g.no) ex.best[key] = Math.max(prev, g.score);
    ex.log.unshift({ t: Date.now(), sid: g.sid, no: g.no || 0, score: g.score, raw: Math.round(g.raw * 100) / 100, sec: g.sec, n: g.n, ok: g.ok,
      parts: g.parts.map((p) => [p.label, Math.round(p.got * 100) / 100, p.max]), weak: g.weak.slice(0, 4).map((w) => w.name) });
    if (ex.log.length > 120) ex.log.length = 120;
    const better = g.no && prev && g.score > prev;
    const coins = g.score * 3 + 5 + (better ? 10 : 0) + (g.score === 10 ? 10 : 0);
    st.coins += coins;
    R.touchStreak();
    R.logPlay({ sid: g.sid, tid: 'exam', id: 'de' + (g.no || 'm'), n: g.n, ok: g.ok, an: 0, ao: 0, s: g.score >= 9 ? 3 : g.score >= 7 ? 2 : 1, sec: g.sec, nw: false });
    let levelUp = false;
    const pet = st.pet;
    if (pet) {
      R.petTick(pet);
      const before = R.petLevel(pet);
      pet.xp += 10 + g.score * 2;
      pet.happy = U.clamp(pet.happy + 10, 0, 100);
      levelUp = R.petLevel(pet) > before;
    }
    App.Store.save();
    return { coins, prev, better, levelUp };
  };

  // ===================== Ôn chỗ chưa vững =====================
  // Mỗi câu mất điểm → 2 câu mới cùng dạng (dạng gốc, không đổi sang trắc nghiệm), tối đa 12 câu
  X.fixFrom = (g) => {
    const out = [];
    const miss = g.qs.filter((q) => X.earned(q) < (q.pts || 0) && q._gen);
    for (const q of miss) {
      for (let k = 0; k < 2 && out.length < 12; k++) {
        try { const n = q._gen(); n._sid = g.sid; out.push(n); } catch (e) { /* bỏ qua */ }
      }
    }
    return App.spreadTypes(U.shuffle(out)).map((q, k) => { q._no = k + 1; return q; });
  };
  X.fixQs = [];

  // Đáp án đúng và bài làm của bé, viết thành chữ (để xem lại bài)
  X.answerText = (q) => {
    if (q.answerLabel) return q.answerLabel;
    if (q.type === 'order') return q.answer.join(' → ');
    if (q.type === 'rows') return q.items.map((it) => `${it.t} → ${it.a}`).join('\n');
    if (q.type === 'pick') return q.items.filter((it) => it.ok).map((it) => it.t || '').filter(Boolean).join(', ');
    if (['match', 'sort', 'trace', 'task', 'say', 'wordsearch', 'connect', 'clockset'].includes(q.type)) return '';
    if (Array.isArray(q.answer)) return q.answer.join(' · ');
    return String(q.slotAnswer != null ? q.slotAnswer : q.answer) + (q.unit ? ' ' + q.unit : '');
  };
  X.valueText = (q) => {
    const v = q._value;
    if (v == null) return '';
    if (q.type === 'pick') return v.map((i) => (q.items[i] && q.items[i].t) || '?').join(', ');
    if (q.type === 'rows') return q.items.map((it, i) => `${it.t} → ${v[i] == null ? '…' : v[i]}`).join('\n');
    if (Array.isArray(v)) return v.map((x) => (x == null ? '…' : x)).join(q.type === 'order' ? ' → ' : ' · ');
    return String(v);
  };

  // Lời thú cưng theo điểm
  X.cheer = (score) => (score === 10 ? 'Điểm 10 tròn trĩnh! Bạn giỏi quá trời luôn! 🏆'
    : score === 9 ? 'Giỏi quá! Chỉ còn một chút xíu nữa là điểm 10 rồi!'
      : score >= 7 ? 'Làm tốt lắm! Mình cùng ôn mấy chỗ chưa vững là lần sau cao hơn nữa!'
        : score >= 5 ? 'Bạn đã cố gắng rồi! Ôn thêm một chút, điểm sẽ lên ngay thôi.'
          : 'Không sao đâu! Mình cùng ôn lại từng phần nhé. Lần sau sẽ tốt hơn!');

  // ===================== Màn chọn đề =====================
  const ORDER = ['toan', 'tv', 'ta'];
  const fmtDate = (t) => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}`; };
  const scoreCls = (s) => (s >= 9 ? 's-top' : s >= 7 ? 's-good' : s >= 5 ? 's-ok' : 's-low');

  App.Screens.exam = {
    render(params) {
      const st = App.Store.state;
      const ex = st.exams || { best: {}, log: [] };
      let sid = params.subject && X.defs[params.subject] ? params.subject : X.lastSid || 'toan';
      const el = h('div.screen.exam-hub');
      el.appendChild(h('div.topbar',
        h('button.icon-btn', { 'aria-label': 'Quay lại', onclick: () => App.Router.back() }, '←'),
        h('div.eh-title', '📝 Thi thử cuối học kì 1'),
        h('div.spacer'),
        App.UI.statPills()));
      const tabs = h('div.eh-tabs');
      const body = h('div.eh-body');
      el.append(h('div.eh-wrap', tabs, body));

      const draw = () => {
        X.lastSid = sid;
        tabs.innerHTML = '';
        for (const s of ORDER) {
          const d = X.defs[s];
          const sub = App.Curriculum[s];
          tabs.appendChild(h('button.eh-tab', { class: `theme-${s}${s === sid ? ' on' : ''}`, onclick: () => { App.Sound.play('tap'); sid = s; draw(); } },
            h('span.eh-ico', sub.icon), h('span', d.name)));
        }
        const d = X.defs[sid];
        body.innerHTML = '';
        body.className = 'eh-body theme-' + sid;
        body.appendChild(h('div.eh-intro',
          h('div.eh-paper', '📄'),
          h('div', h('b', `${d.name} · ${d.title}`),
            h('p', d.intro),
            h('div.eh-facts', h('span', `🧾 ${d.nq} câu`), h('span', '💯 10 điểm'), h('span', `⏱ khoảng ${d.minutes} phút`)))));
        const grid = h('div.eh-grid');
        for (let no = 1; no <= d.count; no++) {
          const best = ex.best[`${sid}.${no}`];
          grid.appendChild(h('button.eh-de', { class: best ? 'done ' + scoreCls(best) : '', onclick: () => { App.Sound.play('tap'); App.Router.go('examrun', { subject: sid, no }); } },
            h('span.eh-no', `Đề ${no}`),
            best ? h('span.eh-best', `${best} điểm`) : h('span.eh-new', 'Chưa làm')));
        }
        grid.appendChild(h('button.eh-de.rand', { onclick: () => { App.Sound.play('tap'); App.Router.go('examrun', { subject: sid, no: 0 }); } },
          h('span.eh-no', 'Đề mới'), h('span.eh-new', 'Mỗi lần một đề khác')));
        body.appendChild(grid);
        const mine = ex.log.filter((x) => x.sid === sid).slice(0, 8);
        if (mine.length) {
          body.appendChild(h('div.eh-log',
            h('div.eh-log-t', '🕘 Các lần làm gần đây'),
            h('div.eh-spark', mine.slice().reverse().map((x) => h('i', { class: scoreCls(x.score), style: { height: x.score * 10 + '%' }, title: `${x.score} điểm` }, h('b', String(x.score))))),
            h('div.eh-rows', mine.map((x) => h('div.eh-row', h('span', fmtDate(x.t)), h('span', x.no ? `Đề ${x.no}` : 'Đề mới'),
              h('b', { class: scoreCls(x.score) }, `${x.score} điểm`), h('small', x.weak && x.weak.length ? 'Cần ôn: ' + x.weak.slice(0, 2).join(', ') : '✓ Vững tất cả các phần'))))));
        }
      };
      draw();
      return el;
    },
  };

  // ===================== Màn làm bài =====================
  let run = null;
  async function askExit() {
    if (!run || run.finished || run.asking) return;
    if (!run.started) { run.finished = true; App.Router.back(); return; }
    run.asking = true;
    const ok = await App.UI.confirm('Dừng làm bài à? 🥺', 'Bài đang làm dở sẽ không được chấm điểm.', 'Dừng làm bài', 'Làm tiếp');
    if (!run) return;
    run.asking = false;
    if (ok) { run.finished = true; App.Router.back(); }
  }

  App.Screens.examrun = {
    render(params) {
      const sid = params.subject, no = Number(params.no) || 0;
      const def = X.defs[sid];
      const el = h('div.screen.play.exam-run.lively', { class: 'theme-' + sid });
      if (!def) { setTimeout(() => App.Router.back(), 0); return el; }
      el.appendChild(App.UI.deco(sid));
      const bar = h('i');
      const clock = h('div.ex-clock', '⏱ 0:00');
      const petMini = App.UI.pet(App.Store.state.pet, 3.4, { grow: false });
      const top = h('div.play-top',
        h('button.icon-btn', { 'aria-label': 'Dừng làm bài', onclick: askExit }, '✖'),
        h('div.progress', bar), clock, petMini);
      const body = h('div.play-body');
      el.append(top, body);
      run = { finished: false, asking: false, started: false, tick: null };
      const qs = X.build(sid, no);
      const title = no ? `Đề số ${no}` : 'Đề mới';

      // Trang bìa của đề
      const pet = App.Store.state.pet;
      const cover = h('div.ex-cover',
        h('div.ex-sheet',
          h('div.ex-school', 'BÀI KIỂM TRA CUỐI HỌC KÌ I · LỚP 2'),
          h('div.ex-subj', `Môn ${def.name}`),
          h('div.ex-de', title),
          h('div.ex-meta', h('span', `🧾 ${qs.length} câu`), h('span', '💯 10 điểm'), h('span', `⏱ khoảng ${def.minutes} phút`)),
          h('ul.ex-parts', def.partsInfo.map((p) => h('li', p))),
          h('div.ex-tips',
            h('p', '✍️ Làm bài như ở lớp: bé đọc kĩ từng câu rồi mới trả lời.'),
            h('p', '🤐 Làm xong cả bài mới biết câu nào đúng, câu nào sai.'),
            h('p', '⏭ Câu nào khó thì bấm “Để sau”, làm câu khác trước.'))),
        h('div.ex-cover-side',
          h('div.bubble', `Cố lên ${App.Store.state.profile.name}! Mình ngồi cạnh cổ vũ bạn đây! 💪`),
          App.UI.pet(pet, 7),
          h('button.btn.green.big', { onclick: start }, 'Bắt đầu làm bài ✍️')));
      body.appendChild(cover);

      function start() {
        App.Sound.play('tap');
        run.started = true;
        cover.remove();
        const t0 = Date.now();
        run.tick = setInterval(() => {
          const s = Math.floor((Date.now() - t0) / 1000);
          clock.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        }, 1000);
        run.engine = App.Engine.start(body, {
          exam: true, coach: true, questions: qs, bar, pet: petMini,
          onFinish: ({ qs: done, sec }) => {
            if (!run) return;
            clearInterval(run.tick);
            run.finished = true;
            const g = X.grade(sid, no, done, sec);
            const rew = X.save(g);
            body.innerHTML = '';
            body.appendChild(result(g, rew));
          },
        });
      }

      // Kết quả: điểm, từng phần, chỗ cần ôn, xem lại bài
      function result(g, rew) {
        const box = h('div.ex-result');
        const stars = g.score >= 9 ? 3 : g.score >= 7 ? 2 : 1;
        const petBig = App.UI.pet(App.Store.state.pet, 7);
        setTimeout(() => {
          App.Sound.play(g.score >= 7 ? 'win' : 'correct');
          App.UI.petAnim(petBig, 'jump');
          if (g.score >= 9) App.UI.confetti(60);
          App.Speech.speak(`${g.score} điểm. ${X.cheer(g.score)}`, 'vi');
        }, 300);
        const mins = Math.max(1, Math.round(g.sec / 60));
        box.appendChild(h('div.ex-score-row',
          h('div.ex-score', { class: scoreCls(g.score) },
            h('div.ex-score-n', String(g.score)), h('div.ex-score-u', 'điểm'),
            h('div.ex-score-raw', `${X.num(Math.round(g.raw * 4) / 4)} / 10`)),
          h('div.ex-score-side',
            h('div.ex-stars', [1, 2, 3].map((k) => h('span', { class: k <= stars ? 'on' : '' }, '⭐'))),
            h('div.ex-de-name', `${def.name} · ${title} · làm trong ${mins} phút`),
            h('div.ex-cheer', h('div.bubble', X.cheer(g.score)), petBig),
            h('div.ex-coins', `🪙 +${rew.coins} xu${rew.better ? ' · 🎉 Cao hơn lần trước!' : ''}${rew.levelUp ? ' · ⬆️ Thú cưng lên cấp!' : ''}`))));
        App.UI.refreshCoins();
        // Từng phần
        box.appendChild(h('div.ex-parts-res', g.parts.map((p) => {
          const r = p.max ? p.got / p.max : 0;
          return h('div.ex-pr', h('span.ex-pr-l', p.label), h('div.ex-pr-bar', h('i', { class: scoreCls(r * 10), style: { width: Math.round(r * 100) + '%' } })),
            h('b', `${X.num(p.got)}/${X.num(p.max)}`));
        })));
        // Chỗ cần ôn
        if (g.weak.length) {
          box.appendChild(h('div.ex-weak', h('b', '💪 Cần ôn thêm:'), h('div.ex-chips', g.weak.slice(0, 6).map((w) => h('span.chip', `${w.name} (−${X.num(w.pts)})`)))));
        } else box.appendChild(h('div.ex-weak.all', '🏆 Bé làm đúng hết tất cả các câu!'));
        const review = h('div.ex-review');
        const acts = h('div.ex-acts',
          h('button.btn.white', { onclick: () => { App.Sound.play('tap'); review.classList.toggle('show'); if (review.classList.contains('show')) review.scrollIntoView({ behavior: 'smooth' }); } }, '📖 Xem lại bài'),
          g.weak.length ? h('button.btn.green', { onclick: () => {
            App.Sound.play('tap');
            X.fixQs = X.fixFrom(g);
            X.fixSid = sid;
            if (X.fixQs.length) App.Router.go('play', { subject: 'examfix' }, { replace: true });
          } }, '💪 Ôn chỗ chưa vững') : null,
          no ? h('button.btn.white', { onclick: () => { App.Sound.play('tap'); App.Router.go('examrun', { subject: sid, no }, { replace: true }); } }, '🔁 Làm lại đề này') : null,
          h('button.btn.white', { onclick: () => { App.Sound.play('tap'); App.Router.back(); } }, '📝 Chọn đề khác'));
        box.appendChild(acts);
        // Xem lại từng câu
        for (const q of g.qs) {
          const e = X.earned(q), full = e >= (q.pts || 0);
          const ans = X.answerText(q), mine = X.valueText(q);
          review.appendChild(h('div.ex-rv', { class: full ? 'ok' : e > 0 ? 'half' : 'bad' },
            h('div.ex-rv-h', h('span.q-no', String(q._no)), h('b', full ? '✓' : e > 0 ? '◐' : '✗'), h('span', `${X.num(e)}/${X.ptsText(q.pts)}`), h('small', q.part)),
            h('div.ex-rv-q', q.passage ? `📖 ${q.passage.title} · ` : '', q.prompt, q.big && !/^[\s?]*(\{\w+\})?\s*$/.test(q.big) ? '  ' + String(q.big).replace(/\{(\w+)\}/g, '$1') : ''),
            !full && mine ? h('div.ex-rv-mine', 'Bé trả lời: ', mine) : null,
            !full && ans ? h('div.ex-rv-ans', 'Đáp án đúng: ', ans) : null,
            !full && q.explain ? h('div.ex-rv-ex', q.explain) : null));
        }
        box.appendChild(review);
        return box;
      }
      return el;
    },
    canLeave() { return !run || run.finished || !run.started; },
    onBlockedBack() { askExit(); },
    leave() {
      if (run) { clearInterval(run.tick); if (run.engine) run.engine.destroy(); }
      run = null;
    },
  };
})(window.App);
