/* Màn kết quả sau mỗi chặng: sao, xu, quà sticker, huy hiệu, thú cưng lên cấp */
(function (App) {
  'use strict';
  const { h, sleep } = App.U;
  const R = App.Rewards;

  App.Screens.result = {
    render(p) {
      const { reward } = p;
      const review = p.subject === 'review' || p.subject === 'weektext' || p.subject === 'examfix'; // vừa ôn lại câu sai / luyện bài đọc tuần này / ôn sau đề thi
      const weektext = p.subject === 'weektext';
      const examfix = p.subject === 'examfix';
      const sub = review ? null : App.Curriculum[p.subject];
      const st = App.Store.state;
      const titles = { 3: 'Xuất sắc! 🏆', 2: 'Giỏi lắm! 🎉', 1: 'Hoàn thành! 👍' };
      const advMissed = p.advTotal && p.advTotal < p.total && p.advFirstTry < p.advTotal;
      const subs = {
        3: p.firstTry === p.total ? `${st.profile.name} làm đúng hết luôn! 💯`
          : advMissed ? `${st.profile.name} nắm chắc bài rồi! Câu nâng cao khó hơn, lần sau cố thêm nhé! 💪` : `${st.profile.name} làm đúng gần hết luôn!`,
        2: 'Bé làm tốt lắm, chơi lại để lấy đủ 3 sao nhé!',
        1: 'Bé đã cố gắng! Chơi lại để giỏi hơn nữa nào!',
      };
      const code = p.subject === 'code'; // Đảo Lập Trình: sao tính theo lời giải gọn
      if (code) {
        subs[3] = `${st.profile.name} giải gọn hết các màn! 💯`;
        subs[2] = 'Bé giải được hết rồi! Dùng ít thẻ hơn, không cần gợi ý là được 3 sao nhé!';
        subs[1] = subs[2];
      }
      if (p.subject === 'chess') { // Đảo Cờ Vua: bài "ăn sao" được tính đúng ngay khi đi ít nước nhất
        subs[2] = 'Bé học xong bài rồi! Đi ít nước hơn, chọn đúng ngay là được 3 sao nhé!';
        subs[1] = 'Bé đã học xong bài! Chơi lại để nhớ cách đi thật chắc nhé!';
      }
      // Đấu cờ với thú cưng: thắng 3 sao, hòa 2 sao, thua 1 sao (chơi hết ván là qua chặng)
      const game = p.game;
      if (game) {
        Object.assign(titles, { 3: 'Bé thắng rồi! 🏆', 2: 'Ván này hòa! 🤝', 1: 'Ván hay lắm! 👍' });
        Object.assign(subs, { 3: `${st.profile.name} đã thắng ${game.pet}!`, 2: `${st.profile.name} và ${game.pet} giỏi ngang nhau!`, 1: `${game.pet} thắng ván này. Chơi lại để gỡ nhé!` });
      }
      // Vừa học xong bài mở ra một trận mới
      const lost = !!game && game.res !== 'win'; // chưa thắng: mời đấu lại trước, chưa vội sang trận khó hơn
      const opened = review || lost ? [] : R.opens(sub, R.key(p.subject, p.topic, p.stage));
      const next = review ? null : R.nextStage(sub, R.key(p.subject, p.topic, p.stage));
      const title = weektext ? 'Luyện bài đọc xong! 📖' : examfix ? 'Ôn xong chỗ chưa vững! 💪' : review ? (reward.left ? 'Ôn tập xong! 💪' : 'Sửa hết lỗi rồi! 🏆') : titles[reward.stars];
      const subText = weektext ? `Bé làm đúng ngay ${p.firstTry}/${p.total} bài.` : examfix ? `Bé làm đúng ngay ${p.firstTry}/${p.total} câu. Giờ thử làm lại đề nhé!` : review
        ? `Bé sửa đúng ${p.firstTry}/${p.total} câu.` + (reward.left ? ` Còn ${reward.left} câu cần ôn thêm.` : ' Không còn câu sai nào nữa! 🎉')
        : subs[reward.stars];

      const el = h('div.screen.result', { class: 'theme-' + (examfix ? App.Exam.fixSid : p.subject) },
        h('div.result-stars', [1, 2, 3].map(() => h('span.st', '⭐'))),
        h('div.result-title', title),
        h('div.result-sub', subText),
        h('div.result-row',
          game ? [h('span.pill', `👣 ${game.moves} nước`), h('span.pill', `💡 ${game.hints}`), h('span.pill', `↩️ ${game.undos}`)]
            : h('span.pill', `${code ? '🧹 Giải gọn' : '✅ Đúng ngay'}: ${p.firstTry}/${p.total}`),
          // chặng có xen câu nâng cao: cho bé thấy riêng số câu nâng cao làm đúng (mỗi câu được thêm 1 xu)
          p.advTotal && p.advTotal < p.total ? h('span.pill.lv', `🔥 Câu nâng cao: ${p.advFirstTry}/${p.advTotal}`) : null,
          h('span.pill.js-gain', '🪙 +', h('b', '0'))),
        opened.length ? h('button.unlock-card', { onclick: () => { App.Sound.play('tap'); App.Router.go('play', { subject: p.subject, topic: opened[0].topic.id, stage: opened[0].stage.id }, { replace: true }); } },
          h('span.uc-ico', '🐾'), h('span.uc-text', h('b', `Mở trận mới: ${opened[0].stage.name}`), h('small', `Đấu thử với ${st.pet.name} bằng những gì bé vừa học!`)), h('span.uc-go', '⚔️ Đấu')) : null,
        reward.dailyBonus ? h('div.muted', `(có +${reward.dailyBonus} xu thưởng chăm chỉ cho chặng đầu tiên hôm nay 🌞)`) : null,
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '.8rem' } },
          App.UI.pet(st.pet, 4.5),
          h('div.bubble', reward.levelUp ? `Mình lên cấp ${reward.petLevel} rồi! 🎉` : App.U.pick(['Vui quá đi! 💕', 'Bạn giỏi thật! 🌟', 'Mình lớn thêm rồi nè! 💪', 'Học tiếp nha! 📚']))),
        review
          ? h('div.result-actions',
            h('button.btn.white', { onclick: () => App.Router.home() }, '🏠 Trang chủ'),
            examfix ? h('button.btn.green', { onclick: () => App.Router.go('exam', { subject: App.Exam.fixSid }, { replace: true }) }, '📝 Làm đề tiếp') : null,
            !weektext && !examfix && reward.left ? h('button.btn.orange', { onclick: () => App.Router.go('play', { subject: 'review' }, { replace: true }) }, '🔁 Ôn tiếp') : null)
          : h('div.result-actions',
            h('button.btn', { class: lost ? 'green' : 'white', onclick: () => App.Router.go('play', pick(p), { replace: true }) }, game ? '🔁 Đấu lại' : '🔁 Chơi lại'),
            h('button.btn.orange', { onclick: () => toMap(p.subject) }, '🗺️ Bản đồ'),
            next ? h('button.btn', { class: lost ? 'white' : 'green', onclick: () => App.Router.go('play', { subject: p.subject, topic: next.topic.id, stage: next.stage.id }, { replace: true }) }, next.stage.game ? 'Trận tiếp ▶' : game ? 'Bài tiếp ▶' : 'Chặng tiếp ▶') : null));
      return el;
    },

    async mounted(el, p) {
      if (p.shown) { // đã xem rồi (quay lại màn này) → hiện ngay, không phát lại quà
        el.querySelectorAll('.st').forEach((s, i) => { if (i < p.reward.stars) s.classList.add('on'); });
        el.querySelector('.js-gain b').textContent = p.reward.coins;
        return;
      }
      p.shown = true;
      const { reward } = p;
      App.Sound.play('win');
      if (reward.stars === 3) App.UI.confetti(60);

      // Sao xuất hiện lần lượt
      const stars = el.querySelectorAll('.st');
      for (let i = 0; i < reward.stars; i++) {
        await sleep(350);
        if (!el.isConnected) return;
        stars[i].classList.add('on');
        App.Sound.play('star');
      }
      // Đếm xu
      const gain = el.querySelector('.js-gain b');
      const stepMs = Math.max(25, Math.min(70, 900 / Math.max(1, reward.coins)));
      for (let c = 1; c <= reward.coins; c++) {
        await sleep(stepMs);
        if (!el.isConnected) return;
        gain.textContent = c;
        if (c % 3 === 0 || c === reward.coins) App.Sound.play('coin');
      }

      // Quà sticker, huy hiệu, lên cấp
      for (const s of reward.gifts) { await sleep(300); if (!el.isConnected) return; await openGift(s); }
      for (const b of reward.badges) {
        if (!el.isConnected) return;
        App.Sound.play('levelup');
        App.UI.confetti(40);
        await App.UI.modal({ icon: b.emoji, title: 'Huy hiệu mới!', body: `${b.name}\n${b.desc}`, buttons: [{ label: 'Tuyệt vời! 🌟', value: 1, cls: 'gold' }] });
      }
      if (reward.levelUp && el.isConnected) {
        const st = App.Store.state;
        App.Sound.play('levelup');
        await App.UI.modal({
          body: h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.6rem' } },
            App.UI.pet(st.pet, 7),
            h('div.modal-title', `${st.pet.name} lên cấp ${reward.petLevel}!`),
            h('div.modal-body', `Danh hiệu: ${R.petTitle(st.pet)}\nBạn ấy lớn thêm một chút rồi đó! 🎉`)),
          buttons: [{ label: 'Hoan hô! 🎉', value: 1, cls: 'green' }],
        });
      }
    },
  };

  const pick = (p) => ({ subject: p.subject, topic: p.topic, stage: p.stage });

  // Về bản đồ của môn: nếu màn trước là bản đồ thì quay lại, không thì mở bản đồ thay cho màn này
  function toMap(subject) {
    const stack = App.Router.stack;
    const prev = stack[stack.length - 2];
    if (prev && prev.name === 'map' && prev.params.subject === subject) App.Router.back();
    else App.Router.go('map', { subject }, { replace: true });
  }

  // Mở hộp quà → hiện sticker mới
  function openGift(s) {
    return new Promise((resolve) => {
      const box = h('button.gift-box', '🎁');
      const hint = h('div.modal-body', 'Chạm vào hộp quà để mở nhé!');
      const wrap = h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.6rem' } },
        h('div.modal-title', 'Bé nhận được quà!'), box, hint);
      let opened = false;
      const m = App.UI.modal({ body: wrap, dismissable: false });
      box.addEventListener('click', () => {
        if (opened) return;
        opened = true;
        App.Sound.play('gift');
        box.classList.add('opening');
        setTimeout(() => {
          wrap.innerHTML = '';
          wrap.append(
            h('div.modal-title', 'Sticker mới! ✨'),
            h('div.sticker-reveal', s.emoji),
            h('div.sticker-name', s.vi, h('small', s.en)),
            h('button.btn.green', { onclick: () => { App.Sound.play('tap'); m.close(true); } }, 'Cất vào album 📒'));
          App.UI.confetti(30);
          App.Speech.speak(s.vi, 'vi');
          setTimeout(() => App.Speech.speak(s.en, 'en'), 1200);
        }, 550);
      });
      m.then(resolve);
    });
  }
})(window.App);
