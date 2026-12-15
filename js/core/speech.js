/* Giọng đọc – dùng giọng có sẵn trên máy (tiếng Việt & tiếng Anh) */
(function (App) {
  'use strict';
  const synth = window.speechSynthesis;
  let voices = [];

  function refresh() { voices = synth ? synth.getVoices() : []; }
  if (synth) {
    refresh();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
    else synth.onvoiceschanged = refresh;
  }

  const norm = (lang) => (lang || '').toLowerCase().replace('_', '-');

  // Chọn giọng tốt nhất cho ngôn ngữ ('vi' hoặc 'en')
  function pickVoice(lang) {
    const list = voices.filter((v) => norm(v.lang).startsWith(lang));
    if (!list.length) return null;
    const score = (v) => {
      const n = v.name.toLowerCase();
      let s = 0;
      if (/natural|online|neural|premium|enhanced/.test(n)) s += 3;
      if (/google/.test(n)) s += 2;
      if (lang === 'en' && norm(v.lang) === 'en-us') s += 1;
      if (v.localService) s += 0.5;
      return s;
    };
    return list.slice().sort((a, b) => score(b) - score(a))[0];
  }

  function utter(text, lang, rate) {
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = v ? v.lang : (lang === 'vi' ? 'vi-VN' : 'en-US');
    u.rate = rate || (lang === 'en' ? 0.85 : 0.95);
    u.pitch = 1.05;
    return u;
  }
  const muted = () => { const st = App.Store.state; return !synth || (st && !st.settings.voice); };

  // Đang đọc một bài dài có chữ sáng theo giọng (xem App.Speech.read)
  let reader = null;
  function stopReader() {
    if (!reader) return;
    const r = reader;
    reader = null;
    r.stopped = true;
    clearTimeout(r.timer);
    if (r.onStop) r.onStop();
  }
  // Chia bài thành từng câu: [vị trí đầu, vị trí cuối]
  function sentences(text) {
    const out = [];
    const re = /[^.!?…\n]+[.!?…]*[”"]?\s*|\n+/g;
    let m;
    while ((m = re.exec(text))) if (m[0].trim()) out.push([m.index, m.index + m[0].length]);
    return out;
  }

  App.Speech = {
    supported: !!synth,
    has(lang) {
      if (!voices.length) refresh();
      return !!pickVoice(lang);
    },
    speak(text, lang = 'vi', { rate } = {}) {
      stopReader();
      if (!text || muted()) return;
      if (!voices.length) refresh();
      synth.cancel();
      synth.speak(utter(text, lang, rate));
    },
    // Đọc nối tiếp nhiều đoạn khác thứ tiếng: [['Nghe và chọn hình đúng.', 'vi'], ['kite', 'en']]
    say(list) {
      stopReader();
      if (!list || !list.length || muted()) return;
      if (!voices.length) refresh();
      synth.cancel();
      const hasEn = list.some(([, l]) => l === 'en');
      for (const [text, lang = 'vi', rate] of list) {
        if (!text) continue;
        // Máy chưa có giọng Việt: bỏ phần tiếng Việt, chỉ đọc phần tiếng Anh (khỏi đọc sai giọng)
        if (lang === 'vi' && hasEn && voices.length && !pickVoice('vi')) continue;
        synth.speak(utter(text, lang, rate));
      }
    },
    stop() { stopReader(); if (synth) synth.cancel(); },
    // Đọc một bài dài, báo chữ đang đọc để làm chữ sáng theo giọng: onWord(vị trí chữ trong bài).
    // Đọc từng câu (máy Android hay ngắt câu quá dài). Máy không báo vị trí chữ (hoặc đang tắt tiếng)
    // thì app tự chạy chữ sáng theo thời gian ước lượng, đến hết câu thì khớp lại.
    read(text, lang = 'vi', { rate, onWord = () => {}, onEnd, onStop } = {}) {
      App.Speech.stop();
      if (!text) return null;
      const r = rate || (lang === 'en' ? 0.85 : 0.95);
      const ctl = { stopped: false, timer: null, onStop };
      reader = ctl;
      const silent = muted();
      if (!silent && !voices.length) refresh();
      const parts = sentences(text);
      let k = 0;
      const finish = () => { if (reader === ctl) reader = null; if (onEnd) onEnd(); };
      // Chạy chữ sáng theo thời gian trong một câu; xong gọi done (nếu có)
      const estimate = (s, seg, done) => {
        const words = [];
        const wr = /\S+/g;
        let w;
        while ((w = wr.exec(seg))) words.push([s + w.index, w[0]]);
        let j = 0;
        const step = () => {
          if (ctl.stopped || ctl.got) return;
          if (j >= words.length) { if (done) done(); return; }
          const [at, wd] = words[j++];
          onWord(at);
          ctl.timer = setTimeout(step, (330 + (/[,;:]$/.test(wd) ? 250 : /[.!?…”"]$/.test(wd) ? 420 : 0)) / r);
        };
        step();
      };
      const next = () => {
        if (ctl.stopped) return;
        if (k >= parts.length) return finish();
        const [s, e] = parts[k++];
        const seg = text.slice(s, e);
        ctl.got = false;
        if (silent) { estimate(s, seg, next); return; }
        const u = utter(seg.replace(/\n/g, ' '), lang, r);
        u.onboundary = (ev) => {
          if (ctl.stopped || (ev.name && ev.name !== 'word')) return;
          ctl.got = true;
          clearTimeout(ctl.timer);
          onWord(s + ev.charIndex);
        };
        u.onstart = () => {
          if (ctl.stopped) return;
          onWord(s);
          ctl.timer = setTimeout(() => { if (!ctl.got) estimate(s, seg); }, 420);
        };
        u.onend = () => { clearTimeout(ctl.timer); ctl.got = true; next(); };
        u.onerror = () => { clearTimeout(ctl.timer); if (!ctl.stopped) { ctl.got = true; next(); } };
        synth.speak(u);
      };
      next();
      return ctl;
    },
  };
})(window.App);
