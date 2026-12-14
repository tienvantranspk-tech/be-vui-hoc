/* Tiến độ, sao, xu, thú cưng, sticker, huy hiệu và chuỗi ngày học */
(function (App) {
  'use strict';
  const U = App.U;
  const S = () => App.Store.state;
  const R = {};

  // ===== Tiến độ các chặng =====
  R.key = (subjectId, topicId, stageId) => `${subjectId}/${topicId}/${stageId}`;
  R.playable = (stage) => !!(stage.plan || stage.make);

  // Các chặng chơi được của một môn, theo đúng thứ tự trên bản đồ.
  // Chặng "🧠 Thử thách" (bonus) không bắt buộc: không tính vào tiến độ, không chặn chặng sau.
  R.stages = (subject, { all = false } = {}) => {
    const out = [];
    for (const t of subject.topics) {
      for (const s of t.stages) {
        if (R.playable(s) && (all || !s.bonus)) out.push({ subject, topic: t, stage: s, key: R.key(subject.id, t.id, s.id) });
      }
    }
    return out;
  };
  R.done = (key) => !!S().progress[key];
  R.starsOf = (key) => (S().progress[key] ? S().progress[key].stars : 0);
  // Chặng có "after" (trận đấu cờ): mở theo đúng bài đã học ('t1/s7'), không theo thứ tự trên bản đồ, và không chặn chặng khác.
  R.isUnlocked = (subject, key) => {
    if (S().settings.unlockAll || R.done(key)) return true; // chặng đã qua thì luôn chơi lại được (kể cả khi có chặng mới chèn vào trước)
    const list = R.stages(subject, { all: true });
    const i = list.findIndex((x) => x.key === key);
    if (i < 0) return false;
    if (list[i].stage.after) return R.done(`${subject.id}/${list[i].stage.after}`);
    // mở khi chặng chính (không phải thử thách) đứng ngay trước đã xong
    for (let j = i - 1; j >= 0; j--) if (!list[j].stage.bonus && !list[j].stage.after) return R.done(list[j].key);
    return true;
  };
  // Các trận vừa mở sau khi xong chặng này mà bé chưa chơi
  R.opens = (subject, key) => R.stages(subject).filter((x) => x.stage.after && `${subject.id}/${x.stage.after}` === key && !R.done(x.key));
  // Chặng hiện tại: chặng chưa qua đầu tiên sau chặng xa nhất bé đã qua
  // (chặng mới thêm vào phía trước – như chặng Luyện tập – không kéo bé lùi lại)
  R.currentKey = (subject) => {
    const all = R.stages(subject), list = all.filter((x) => !x.stage.after);
    let last = -1;
    list.forEach((s, i) => { if (R.done(s.key)) last = i; });
    // học hết bài rồi thì tới các trận đấu đã mở
    const x = list.slice(last + 1).find((s) => !R.done(s.key)) || list.find((s) => !R.done(s.key)) || all.find((s) => !R.done(s.key) && R.isUnlocked(subject, s.key));
    return x ? x.key : null;
  };
  // Chặng tiếp theo: gợi ý cả chặng thử thách nếu bé chưa chơi
  R.nextStage = (subject, key) => {
    const list = R.stages(subject, { all: true });
    const i = list.findIndex((x) => x.key === key);
    if (i < 0) return null;
    const next = (x) => (x.stage.after ? !R.done(x.key) && R.isUnlocked(subject, x.key) : !x.stage.bonus || !R.done(x.key));
    for (let j = i + 1; j < list.length; j++) if (next(list[j])) return list[j];
    // vừa đấu xong trận cuối: quay lại bài đang học dở (nếu có)
    const cur = list[i].stage.after && R.currentKey(subject);
    return (cur && cur !== key && list.find((x) => x.key === cur)) || null;
  };
  R.totalStars = (subjectId) => {
    let t = 0;
    for (const k in S().progress) if (!subjectId || k.startsWith(subjectId + '/')) t += S().progress[k].stars || 0;
    return t;
  };
  // Số chặng thử thách đã vượt / tổng số (cả ba môn)
  R.challengeSummary = () => {
    let done = 0, total = 0;
    for (const sid of Object.keys(App.Curriculum || {})) {
      for (const x of R.stages(App.Curriculum[sid], { all: true })) {
        if (!x.stage.bonus) continue;
        total++;
        if (R.done(x.key)) done++;
      }
    }
    return { done, total };
  };
  R.summary = (subject) => {
    const list = R.stages(subject);
    return { done: list.filter((x) => R.done(x.key)).length, total: list.length, stars: R.totalStars(subject.id) };
  };

  // Số sao theo tỉ lệ câu trả lời đúng ngay lần đầu
  R.starsFor = (total, firstTry) => {
    const r = total ? firstTry / total : 0;
    return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1;
  };

  // ===== Ghi nhận câu trả lời & thời gian học =====
  R.today = () => {
    const k = U.dayKey();
    const days = S().days;
    return days[k] || (days[k] = { sec: 0, q: 0, ok: 0, stages: 0 });
  };
  // Tổng hợp của tuần hiện tại (giữ lâu hơn số liệu từng ngày)
  R.week = () => {
    const k = U.weekKey();
    const weeks = S().weeks;
    const w = weeks[k] || (weeks[k] = { sec: 0, q: 0, ok: 0, stages: 0, dset: {}, sub: {}, lv: {} });
    w.dset[U.dayKey()] = 1;
    return w;
  };
  // cat: bé đang dùng thời gian vào đâu – toan, tv, ta, code (lập trình), chess (cờ vua), review (ôn câu sai), pet (thú cưng, sticker), other
  R.addTime = (sec, cat = 'other') => {
    const d = R.today(), w = R.week();
    d.sec += sec;
    w.sec += sec;
    d.sub = d.sub || {};
    d.sub[cat] = (d.sub[cat] || 0) + sec;
    w.sub[cat] = (w.sub[cat] || 0) + sec;
  };
  R.recordAnswer = (q, ok) => {
    if (q.noStat) return; // nhiệm vụ cùng bố mẹ: không tính là câu đúng / sai
    const st = S();
    const sk = q.skill || 'khac';
    const day = R.today(), wk = R.week();
    day.q++;
    wk.q++;
    if (ok) { day.ok++; wk.ok++; }
    // Số liệu đánh giá năng lực: không tính câu ôn lại (bé đã xem đáp án trước đó)
    if (!q._review) {
      const rec = st.skills[sk] || (st.skills[sk] = { n: 0, ok: 0 });
      rec.n++;
      if (ok) rec.ok++;
      if (q._sid) {
        // [số câu, đúng ngay, tổng ms đến lần trả lời đầu, số câu sai mà trả lời rất nhanh (dưới 3 giây – có thể đoán mò)]
        const k = `${q._sid}.${q.lv === 'nc' ? 'nc' : 'cb'}`; // ví dụ 'toan.cb', 'tv.nc'
        const ms = Math.min(q._ms || 0, 120000);
        const fast = !ok && q._ms != null && q._ms < 3000 ? 1 : 0;
        for (const bucket of [day.lv || (day.lv = {}), wk.lv]) {
          const a = bucket[k] || (bucket[k] = [0, 0, 0, 0]);
          a[0]++;
          if (ok) a[1]++;
          a[2] = (a[2] || 0) + ms;
          a[3] = (a[3] || 0) + fast;
        }
      }
    } else if (ok) st.counters.fixed++;
    const key = R.mistakeKey(q);
    if (!ok) {
      // Ghi câu sai (mỗi câu chỉ giữ một bản, mới nhất lên đầu)
      const copy = JSON.parse(JSON.stringify(q));
      ['_review', '_sid', '_t0', '_ms'].forEach((f) => { delete copy[f]; });
      st.mistakes = st.mistakes.filter((m) => R.mistakeKey(m.q) !== key);
      st.mistakes.unshift({ t: Date.now(), skill: sk, sid: q._sid || null, q: copy });
      if (st.mistakes.length > 60) st.mistakes.length = 60;
    } else if (q._review) {
      // Ôn lại và làm đúng ngay → bỏ khỏi danh sách câu sai
      st.mistakes = st.mistakes.filter((m) => R.mistakeKey(m.q) !== key);
    }
  };

  // ===== Ôn lại câu sai =====
  R.mistakeKey = (q) => {
    const ans = q.answer != null ? q.answer
      : q.pairs ? q.pairs.map((p) => (typeof p[0] === 'object' ? p[0].html : p[0])) : q.items || '';
    return [q.type, q.prompt, q.big || '', JSON.stringify(ans)].join('|');
  };
  R.mistakeCount = () => new Set(S().mistakes.map((m) => R.mistakeKey(m.q))).size;
  // Lấy tối đa max câu sai gần nhất (không trùng) để bé làm lại; các ô sắp xếp được xáo lại
  R.reviewQuestions = (max = 10) => {
    const seen = new Set();
    const out = [];
    for (const m of S().mistakes) {
      const key = R.mistakeKey(m.q);
      if (seen.has(key)) continue;
      seen.add(key);
      const q = JSON.parse(JSON.stringify(m.q));
      q._review = true;
      q._sid = m.sid;
      if (q.type === 'order' && q.items.length > 1) {
        let items;
        do { items = U.shuffle(q.items); } while (items.join('|') === q.answer.join('|') && new Set(q.items).size > 1);
        q.items = items;
      }
      if (q.type === 'sort') q.items = U.shuffle(q.items);
      out.push(q);
      if (out.length >= max) break;
    }
    return out;
  };
  // Ôn xong: thưởng xu (1 xu mỗi câu sửa đúng + 3 xu chăm chỉ), thú cưng vui hơn
  R.completeReview = function ({ total, firstTry, sec = 0, sid = 'review' }) {
    const st = S();
    const coins = firstTry + 3;
    st.coins += coins;
    R.touchStreak();
    R.logPlay({ sid, tid: '', id: sid, n: total, ok: firstTry, an: 0, ao: 0, s: R.starsFor(total, firstTry), sec, nw: false });
    let levelUp = false;
    const pet = st.pet;
    if (pet) {
      R.petTick(pet);
      const before = R.petLevel(pet);
      pet.xp += 5 + firstTry;
      pet.happy = U.clamp(pet.happy + 6, 0, 100);
      levelUp = R.petLevel(pet) > before;
    }
    App.Store.save();
    return { stars: R.starsFor(total, firstTry), coins, gifts: [], badges: [], levelUp, petLevel: pet ? R.petLevel(pet) : 0, left: R.mistakeCount() };
  };

  // Ghi lại một lần chơi chặng (để xem lịch sử, báo cáo tuần, xu hướng)
  R.logPlay = (entry) => {
    const st = S();
    st.history.unshift({ t: Date.now(), ...entry });
    if (st.history.length > 400) st.history.length = 400;
  };

  // ===== Đánh giá năng lực: tách câu cơ bản (theo SGK) và câu nâng cao, theo từng môn =====
  // Môn và mức của một kỹ năng: 'nc.tv.*' Tiếng Việt nâng cao, 'nc.ta.*' Tiếng Anh nâng cao, 'nc.*' Toán nâng cao,
  // 'tv.*' Tiếng Việt, 'ta.*' Tiếng Anh, còn lại là Toán.
  R.skillLevel = (id) => {
    if (id === 'khac') return null;
    if (id.startsWith('nc.tv.')) return ['tv', 'nc'];
    if (id.startsWith('nc.ta.')) return ['ta', 'nc'];
    if (id.startsWith('nc.')) return ['toan', 'nc'];
    if (id.startsWith('tv.')) return ['tv', 'cb'];
    if (id.startsWith('ta.')) return ['ta', 'cb'];
    return ['toan', 'cb'];
  };
  // { toan: { cb: { n, ok, n7, ok7, skills:[{ id, n, ok }] }, nc: {…} }, tv: …, ta: … }
  R.ability = () => {
    const st = S();
    const out = {};
    for (const sid of ['toan', 'tv', 'ta']) out[sid] = { cb: { n: 0, ok: 0, n7: 0, ok7: 0, skills: [] }, nc: { n: 0, ok: 0, n7: 0, ok7: 0, skills: [] } };
    for (const [id, v] of Object.entries(st.skills)) {
      const m = R.skillLevel(id);
      if (!m || !out[m[0]]) continue;
      const o = out[m[0]][m[1]];
      o.n += v.n;
      o.ok += v.ok;
      o.skills.push({ id, n: v.n, ok: v.ok });
    }
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const day = st.days[U.dayKey(d)];
      if (!day || !day.lv) continue;
      for (const [k, [n, ok]] of Object.entries(day.lv)) {
        const [sid, lv] = k.split('.');
        if (out[sid] && out[sid][lv]) { out[sid][lv].n7 += n; out[sid][lv].ok7 += ok; }
      }
    }
    return out;
  };

  // ===== Giới hạn thời gian học mỗi ngày =====
  R.limitSec = () => {
    const lim = S().settings.dailyLimit || 0;
    return lim ? (lim + (R.today().extra || 0)) * 60 : Infinity;
  };
  R.timeLeft = () => R.limitSec() - R.today().sec;
  R.overLimit = () => R.timeLeft() <= 0;
  R.addExtraTime = (min) => { const d = R.today(); d.extra = (d.extra || 0) + min; App.Store.save(); };

  // ===== Chuỗi ngày học liên tiếp =====
  R.touchStreak = () => {
    const s = S().streak;
    const today = U.dayKey();
    if (s.last === today) return;
    s.cur = s.last && U.daysBetween(s.last, today) === 1 ? s.cur + 1 : 1;
    s.last = today;
    s.best = Math.max(s.best, s.cur);
  };
  R.streakNow = () => {
    const s = S().streak;
    if (!s.last) return 0;
    return U.daysBetween(s.last, U.dayKey()) <= 1 ? s.cur : 0;
  };

  // ===== Hoàn thành một chặng → tính phần thưởng =====
  R.completeStage = function ({ subject, topic, stage, total, firstTry, advTotal = 0, advFirstTry = 0, sec = 0 }) {
    const st = S();
    const key = R.key(subject.id, topic.id, stage.id);
    const prev = st.progress[key];
    // Số sao = mức nắm bài theo SGK: tính trên các câu cơ bản (câu nâng cao chỉ thêm xu, không làm mất sao).
    // Chặng thử thách toàn câu nâng cao thì tính trên tất cả.
    const baseTotal = total - advTotal, baseFirst = firstTry - advFirstTry;
    const stars = baseTotal >= 3 ? R.starsFor(baseTotal, baseFirst) : R.starsFor(total, firstTry);
    const prevStars = prev ? prev.stars : 0;
    const firstClear = !prev;
    st.progress[key] = {
      stars: Math.max(prevStars, stars),
      best: Math.max(prev ? prev.best : 0, firstTry),
      total,
      plays: (prev ? prev.plays : 0) + 1,
      last: Date.now(),
    };

    // Xu: 1 xu mỗi câu đúng ngay + 2 xu mỗi sao + 5 xu khi qua chặng lần đầu + 10 xu cho chặng đầu tiên trong ngày.
    // Câu nâng cao làm đúng ngay được thêm 1 xu. Chặng thử thách: xu thưởng gấp đôi.
    const day = R.today();
    const dailyBonus = day.stages === 0 ? 10 : 0;
    day.stages++;
    R.week().stages++;
    R.logPlay({ sid: subject.id, tid: topic.id, id: stage.id, n: total, ok: firstTry, an: advTotal, ao: advFirstTry, s: stars, sec, nw: firstClear });
    const advBonus = stage.bonus ? 0 : advFirstTry;
    let coins = (firstTry + stars * 2 + (firstClear ? 5 : 0) + advBonus) * (stage.bonus ? 2 : 1) + dailyBonus;

    R.touchStreak();

    // Thú cưng vui hơn và lớn lên cùng bé
    let levelUp = false;
    const pet = st.pet;
    if (pet) {
      R.petTick(pet);
      const before = R.petLevel(pet);
      pet.xp += 10 + stars * 5;
      pet.happy = U.clamp(pet.happy + 8, 0, 100);
      levelUp = R.petLevel(pet) > before;
    }

    // Quà sticker: lần đầu qua chặng, và lần đầu đạt 3 sao (hết sticker thì tặng xu)
    const gifts = [];
    const n = (firstClear ? 1 : 0) + (stars === 3 && prevStars < 3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const s = R.drawSticker();
      if (s) gifts.push(s); else coins += 10;
    }

    st.coins += coins;
    const badges = R.checkBadges(subject, topic);
    App.Store.save();
    return { stars, prevStars, coins, dailyBonus, advBonus, firstClear, gifts, badges, levelUp, petLevel: pet ? R.petLevel(pet) : 0 };
  };

  // ===== Thú cưng =====
  R.xpForLevel = (lv) => 20 * (lv - 1) * lv; // cấp 2: 40 XP, cấp 3: 120, cấp 4: 240, cấp 5: 400…
  R.petLevel = (pet) => { let lv = 1; while (pet.xp >= R.xpForLevel(lv + 1)) lv++; return lv; };
  R.petLevelProgress = (pet) => {
    const lv = R.petLevel(pet);
    const a = R.xpForLevel(lv), b = R.xpForLevel(lv + 1);
    return (pet.xp - a) / (b - a);
  };
  R.petScale = (pet) => 0.85 + Math.min(R.petLevel(pet) - 1, 15) * 0.025; // lớn dần theo cấp
  R.petTitle = (pet) => {
    const lv = R.petLevel(pet);
    let t = '';
    for (const [l, name] of App.Data.petTitles) if (lv >= l) t = name;
    return t;
  };
  R.petKind = (pet) => App.Data.pets.find((p) => p.id === pet.kind) || App.Data.pets[0];

  // Độ no / độ vui giảm dần theo thời gian thật – nhẹ nhàng, không bao giờ xuống dưới 15
  R.petTick = (pet) => {
    if (!pet) return;
    const now = Date.now();
    const hours = (now - (pet.updatedAt || now)) / 3600000;
    if (hours > 0.02) {
      pet.full = Math.max(Math.min(pet.full, 15), pet.full - hours * 4);
      pet.happy = Math.max(Math.min(pet.happy, 15), pet.happy - hours * 3);
      pet.updatedAt = now;
    }
  };
  R.petMood = (pet) => (Math.min(pet.full, pet.happy) < 35 ? 'sad' : 'happy');
  R.petSays = (pet) => {
    const name = S().profile ? S().profile.name : 'bạn';
    if (pet.full < 35) return U.pick(['Mình đói bụng quá… 🥺', `${name} ơi, cho mình ăn với! 🍎`, 'Bụng mình kêu ọc ọc rồi 😋']);
    if (pet.happy < 35) return U.pick(['Chơi với mình đi! 🥺', `Mình nhớ ${name} quá!`]);
    return U.pick([
      `Chào ${name}! Hôm nay mình học gì nhỉ? 📚`, 'Cùng đi phiêu lưu nào! 🗺️', `${name} giỏi quá! 💕`,
      'Học xong mình được ăn bánh nha! 🧁', 'Thử một chặng mới nhé! ⭐', 'Mình thích học cùng bạn lắm! 🥰',
    ]);
  };
  R.petPat = (pet) => {
    R.petTick(pet);
    pet.happy = U.clamp(pet.happy + 2, 0, 100);
    App.Store.save();
  };
  R.feed = function (foodId) {
    const st = S(), pet = st.pet;
    const food = App.Data.foods.find((f) => f.id === foodId);
    if (!pet || !food) return { ok: false };
    if (st.coins < food.price) return { ok: false, reason: 'coins' };
    R.petTick(pet);
    const treat = food.happy >= 10;
    if (pet.full >= 98 && (!treat || pet.happy >= 98)) return { ok: false, reason: 'full' };
    const fav = R.petKind(pet).fav === food.id;
    st.coins -= food.price;
    pet.full = U.clamp(pet.full + food.full, 0, 100);
    pet.happy = U.clamp(pet.happy + food.happy + (fav ? 15 : 0), 0, 100);
    const before = R.petLevel(pet);
    pet.xp += fav ? 6 : 3;
    App.Store.save();
    return { ok: true, fav, food, levelUp: R.petLevel(pet) > before };
  };
  R.buyAccessory = function (id) {
    const st = S(), pet = st.pet;
    const item = App.Data.accessories.find((a) => a.id === id);
    if (!pet || !item) return { ok: false };
    pet.owned = pet.owned || [];
    pet.wear = pet.wear || {};
    if (pet.owned.includes(id)) return { ok: true, owned: true };
    if (st.coins < item.price) return { ok: false, reason: 'coins' };
    st.coins -= item.price;
    pet.owned.push(id);
    pet.wear[item.slot] = id;
    pet.happy = U.clamp(pet.happy + 10, 0, 100);
    App.Store.save();
    return { ok: true, bought: true, item };
  };
  R.toggleWear = function (id) {
    const pet = S().pet;
    const item = App.Data.accessories.find((a) => a.id === id);
    if (!pet || !item || !(pet.owned || []).includes(id)) return false;
    pet.wear = pet.wear || {};
    pet.wear[item.slot] = pet.wear[item.slot] === id ? null : id;
    App.Store.save();
    return pet.wear[item.slot] === id;
  };

  // ===== Sticker =====
  R.allStickers = () => App.Data.stickerSets.flatMap((set) =>
    set.items.map(([id, emoji, vi, en]) => ({ id, emoji, vi, en, set: set.id })));
  R.drawSticker = () => {
    const st = S();
    const left = R.allStickers().filter((s) => !st.stickers[s.id]);
    if (!left.length) return null;
    const s = U.pick(left);
    st.stickers[s.id] = Date.now();
    return s;
  };

  // ===== Huy hiệu =====
  R.topicBadgeId = (subject, topic) => `topic:${subject.id}/${topic.id}`;
  R.allBadges = () => {
    const list = App.Data.badges.slice();
    for (const sid of Object.keys(App.Curriculum || {})) {
      const sub = App.Curriculum[sid];
      for (const t of sub.topics) {
        if (t.stages.some((s) => R.playable(s) && !s.bonus)) list.push(R.badgeInfo(R.topicBadgeId(sub, t)));
      }
    }
    return list;
  };
  R.badgeInfo = (id) => {
    if (id.startsWith('topic:')) {
      const [sid, tid] = id.slice(6).split('/');
      const sub = App.Curriculum[sid];
      const t = sub && sub.topics.find((x) => x.id === tid);
      return { id, emoji: t ? t.icon : '🏆', name: 'Chinh phục ' + (t ? t.short : 'chủ đề'), desc: t ? `${sub.name}: ${t.name}` : '' };
    }
    return App.Data.badges.find((b) => b.id === id) || { id, emoji: '🏅', name: id, desc: '' };
  };
  R.checkBadges = function (subject, topic) {
    const st = S();
    const earned = [];
    const give = (id) => {
      if (!st.badges[id]) { st.badges[id] = Date.now(); earned.push(R.badgeInfo(id)); }
    };
    const stars = R.totalStars();
    if (Object.keys(st.progress).length >= 1) give('first');
    if (st.streak.cur >= 3) give('streak3');
    if (st.streak.cur >= 7) give('streak7');
    if (stars >= 30) give('stars30');
    if (stars >= 100) give('stars100');
    if (Object.values(st.progress).filter((p) => p.stars === 3).length >= 5) give('perfect5');
    if (st.pet && R.petLevel(st.pet) >= 5) give('pet5');
    if (Object.keys(st.stickers).length >= 20) give('stickers20');
    const ch = R.challengeSummary();
    if (ch.done >= 1) give('think1');
    if (ch.done >= 10) give('think10');
    if (subject && topic) {
      const all = topic.stages.filter((s) => R.playable(s) && !s.bonus);
      if (all.length && all.every((s) => R.done(R.key(subject.id, topic.id, s.id)))) give(R.topicBadgeId(subject, topic));
    }
    return earned;
  };

  App.Rewards = R;
})(window.App);
