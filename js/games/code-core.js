/* Đảo Lập Trình: phần logic (không vẽ giao diện, chạy được cả ngoài trình duyệt để kiểm tra các màn chơi).
   Một màn chơi: { id, map: ['S..', '..G'], cards: 'RD', bug: 'RRU' (chương trình có lỗi, nếu có) }
   Kí hiệu bản đồ: S chỗ xuất phát · G đích · o xu · . đường đi · # cây · ^ đá · ~ nước
   Thẻ lệnh: U lên · D xuống · L trái · R phải (theo hướng trên bàn)
             F tiến một ô về phía đang nhìn · l quay trái tại chỗ · r quay phải tại chỗ
             3(RD) vòng lặp: làm các thẻ trong ngoặc 3 lần (một tầng, không lồng nhau)
   Khi chạy, chương trình là danh sách thẻ: ['x3', 'R', 'D', ')'] – 'x3' mở vòng lặp 3 lần, ')' đóng lại.
   face: hướng nhìn lúc đầu (mặc định R) · loop: màn có thẻ vòng lặp
   sol: lời giải gọn nhất (bắt buộc với màn có vòng lặp hoặc màn vẽ; các màn khác app tự tìm)
   draw: true – màn vẽ: bạn ấy đi tới đâu vẽ tới đó, hình cần vẽ chính là hình do sol vẽ ra; free: vẽ gì cũng được */
(function (App) {
  'use strict';
  const DIR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  const AROUND = 'URDL'; // theo chiều kim đồng hồ
  const turn = (d, card) => AROUND[(AROUND.indexOf(d) + (card === 'r' ? 1 : 3)) % 4];
  const BLOCK = { '#': 'tree', '^': 'rock', '~': 'water' };
  const LOOPS = [2, 3, 4, 5, 6]; // số lần lặp chọn được

  // ===== Chương trình: dạng viết tắt '3(RD)F' ↔ danh sách thẻ =====
  const tokens = (s) => (Array.isArray(s) ? s.slice() : (String(s || '').match(/\d\(|\)|[A-Za-z]/g) || []).map((t) => (t.length === 2 ? 'x' + t[0] : t)));
  const text = (prog) => prog.map((t) => (isLoop(t) ? t[1] + '(' : t)).join('');
  const isLoop = (t) => t[0] === 'x';
  const size = (prog) => prog.filter((t) => t !== ')').length; // vòng lặp tính là một thẻ
  const endOf = (prog, i) => prog.indexOf(')', i);              // chỗ đóng của vòng lặp mở ở i
  const loopAt = (prog, i) => { for (let k = i; k >= 0; k--) { if (prog[k] === ')' && k !== i) return -1; if (isLoop(prog[k])) return k; } return -1; }; // thẻ i nằm trong vòng lặp nào
  // Trải vòng lặp ra thành từng lượt chạy: { i: thẻ nào, c, loop: { i, k: lần thứ mấy, n } }
  function expand(prog) {
    const out = [];
    for (let i = 0; i < prog.length; i++) {
      if (prog[i] === ')') continue;
      if (!isLoop(prog[i])) { out.push({ i, c: prog[i] }); continue; }
      const n = +prog[i].slice(1), e = endOf(prog, i);
      for (let k = 1; k <= n; k++) for (let j = i + 1; j < e; j++) out.push({ i: j, c: prog[j], loop: { i, k, n } });
      i = e;
    }
    return out;
  }

  function parse(lv) {
    const rows = lv.map;
    const g = { w: rows[0].length, h: rows.length, rows, coins: [], cards: lv.cards.split(''), start: null, goal: null, face: lv.face || 'R', turns: /[Flr]/.test(lv.cards), pen: !!lv.draw };
    rows.forEach((row, y) => row.split('').forEach((ch, x) => {
      if (ch === 'S') g.start = { x, y };
      else if (ch === 'G') g.goal = { x, y };
      else if (ch === 'o') g.coins.push({ x, y });
    }));
    g.allCoins = (1 << g.coins.length) - 1;
    return g;
  }
  const begin = (g) => ({ x: g.start.x, y: g.start.y, mask: 0, d: g.face });
  const isWin = (g, s) => !!g.goal && s.x === g.goal.x && s.y === g.goal.y && s.mask === g.allCoins;
  const skey = (g, s) => `${s.x},${s.y},${s.mask}${g.turns ? s.d : ''}`;

  // Đi một thẻ: trả về vị trí mới. Đụng vật cản hoặc ra ngoài bàn thì có thêm bump
  function move(g, s, card) {
    if (card === 'l' || card === 'r') return { x: s.x, y: s.y, mask: s.mask, d: turn(s.d, card), coin: -1, turn: card };
    const d = card === 'F' ? s.d : card;
    const [dx, dy] = DIR[d];
    const x = s.x + dx, y = s.y + dy;
    const stay = { x: s.x, y: s.y, mask: s.mask, d };
    if (x < 0 || y < 0 || x >= g.w || y >= g.h) return { ...stay, bump: 'edge' };
    const hit = BLOCK[g.rows[y][x]];
    if (hit) return { ...stay, bump: hit };
    const coin = g.coins.findIndex((c) => c.x === x && c.y === y);
    const mask = coin >= 0 ? s.mask | (1 << coin) : s.mask;
    return { x, y, mask, d, coin: coin >= 0 && !(s.mask & (1 << coin)) ? coin : -1 };
  }

  // Đường ngắn nhất từ vị trí s tới đích (đã nhặt đủ xu), chỉ dùng các thẻ có trong màn. null nếu không tới được
  function solve(g, s = begin(g)) {
    if (isWin(g, s)) return [];
    const seen = new Set([skey(g, s)]);
    let layer = [{ s, path: [] }];
    while (layer.length) {
      const next = [];
      for (const { s: cur, path } of layer) {
        for (const c of g.cards) {
          const n = move(g, cur, c);
          if (n.bump || seen.has(skey(g, n))) continue;
          const p = path.concat(c);
          if (isWin(g, n)) return p;
          seen.add(skey(g, n));
          next.push({ s: n, path: p });
        }
      }
      layer = next;
    }
    return null;
  }
  const dist = (g, s) => { const p = solve(g, s); return p ? p.length : Infinity; };
  const sols = (lv) => (lv.sol ? [].concat(lv.sol).map(tokens) : null);

  // Số thẻ của lời giải gọn nhất, và số ô lệnh tối đa của màn
  const par = (lv) => (lv.guess ? size(tokens(lv.prog)) : lv.sol ? size(sols(lv)[0]) : lv.free ? 0 : solve(parse(lv)).length);
  const maxCards = (lv) => lv.max || Math.min(18, Math.max(par(lv) + 4, size(tokens(lv.bug)) + 3, 7));

  // ===== Nét vẽ =====
  const edge = (a, b) => (a.x < b.x || a.y < b.y ? `${a.x},${a.y},${a.x < b.x ? 'h' : 'v'}` : `${b.x},${b.y},${b.x < a.x ? 'h' : 'v'}`);
  const edgeLine = (k) => { const [x, y, t] = k.split(','); return { x0: +x, y0: +y, x1: +x + (t === 'h' ? 1 : 0), y1: +y + (t === 'v' ? 1 : 0) }; };
  function trace(lv, prog) { // các nét mà chương trình vẽ ra
    const g = parse(lv), out = new Set();
    let s = begin(g);
    for (const { c } of expand(tokens(prog))) { const n = move(g, s, c); if (n.bump) break; if (n.x !== s.x || n.y !== s.y) out.add(edge(s, n)); s = n; }
    return out;
  }
  const target = (lv) => (lv.draw && !lv.free ? trace(lv, lv.guess ? lv.prog : sols(lv)[0]) : new Set());

  // Chạy chương trình: trả về từng bước để giao diện diễn lại, và kết quả
  // outcome: 'win' tới đích · 'bump' đụng vật cản · 'coins' tới đích mà còn thiếu xu · 'short' hết thẻ mà chưa tới
  //          'over' xong rồi mà vòng lặp vẫn còn chạy tiếp · màn vẽ: 'extra' có nét thừa, 'missing' còn thiếu nét
  function run(lv, program) {
    const prog = tokens(program), list = expand(prog);
    const g = parse(lv), want = target(lv), drawn = new Set();
    let s = begin(g), extraAt = -1, full = 0; // full: số bước khi vừa vẽ đủ hình
    const steps = [];
    for (let q = 0; q < list.length; q++) {
      const { i, c, loop } = list[q];
      const n = move(g, s, c);
      if (n.bump) {
        steps.push({ i, loop, x: s.x, y: s.y, d: n.d, from: s.d, bump: n.bump, card: c });
        return { outcome: 'bump', at: i, steps, bump: n.bump, loop };
      }
      const step = { i, loop, x: n.x, y: n.y, d: n.d, from: s.d, turn: n.turn, coin: n.coin, card: c };
      if (g.pen && !n.turn) {
        const k = edge(s, n);
        step.line = k;
        step.fresh = !drawn.has(k);
        drawn.add(k);
        if (!lv.free && !want.has(k)) { step.extra = true; if (extraAt < 0) extraAt = i; }
        if (!full && drawn.size >= want.size && [...want].every((e) => drawn.has(e))) full = steps.length + 1;
      }
      s = n;
      step.win = isWin(g, s);
      steps.push(step);
      if (step.win) {
        const more = lv.loop && list.slice(q + 1).some((x) => x.c !== 'l' && x.c !== 'r');
        return { outcome: more ? 'over' : 'win', at: i, steps, loop };
      }
    }
    const at = prog.length - 1;
    if (g.pen) {
      const left = [...want].filter((k) => !drawn.has(k)).length;
      if (lv.free) return { outcome: drawn.size >= 4 ? 'win' : 'missing', at, steps, missing: 4 - drawn.size };
      // Hình đã đủ mà vòng lặp còn chạy thêm cả một lượt nữa: lặp thừa
      const last = full && list[full - 1].loop;
      const spare = last && steps.slice(full).find((x) => !x.turn && x.loop && x.loop.i === last.i && x.loop.k > last.k);
      if (extraAt < 0 && spare) return { outcome: 'over', at: spare.i, steps, loop: last };
      return extraAt >= 0 ? { outcome: 'extra', at: extraAt, steps } : { outcome: left ? 'missing' : 'win', at, steps, missing: left };
    }
    const atGoal = s.x === g.goal.x && s.y === g.goal.y;
    const missing = g.coins.length - steps.filter((x) => x.coin >= 0).length;
    return { outcome: atGoal ? 'coins' : 'short', at, steps, missing };
  }

  // Số thẻ đầu tiên của chương trình đi đúng theo một đường ngắn nhất, và vị trí sau các thẻ đó
  function onTrack(g, prog) {
    let s = begin(g), k = 0;
    for (const c of prog) {
      if (isWin(g, s)) break;
      const n = move(g, s, c);
      if (n.bump || dist(g, n) !== dist(g, s) - 1) break;
      s = n;
      k++;
    }
    return { k, s };
  }

  // Gợi ý một việc cần làm tiếp theo: tìm thẻ đầu tiên làm bạn đi lệch khỏi đường ngắn nhất,
  // thử đổi, bỏ hoặc chèn thẻ tại đó, chọn cách giữ được nhiều thẻ đúng nhất ở phía sau.
  // { kind: 'change' đổi thẻ i thành card · 'remove' bỏ thẻ i · 'insert' thêm card vào trước thẻ i · 'add' thêm card vào cuối }
  // Màn có lời giải mẫu: thêm 'count' đổi số lần lặp thành n · 'in' / 'out' thẻ i phải nằm trong / ngoài vòng lặp
  function hint(lv, program) {
    const prog = tokens(program);
    if (lv.free) return null;
    if (lv.sol) return hintSol(lv, prog);
    const g = parse(lv);
    const { k: i, s } = onTrack(g, prog);
    if (i >= prog.length) return isWin(g, s) ? null : { kind: 'add', card: solve(g, s)[0] };
    if (isWin(g, s)) return { kind: 'remove', i }; // đã tới đích, các thẻ sau là thừa
    const d = dist(g, s);
    const best = g.cards.filter((c) => { const n = move(g, s, c); return !n.bump && dist(g, n) === d - 1; });
    const edit = (cut, add) => [...prog.slice(0, i), ...add, ...prog.slice(i + cut)];
    const options = best.map((card) => ({ kind: 'change', i, card, p: edit(1, [card]) }));
    options.push({ kind: 'remove', i, p: edit(1, []) });
    if (prog.length < maxCards(lv)) best.forEach((card) => options.push({ kind: 'insert', i, card, p: edit(0, [card]) }));
    const score = (o) => 2 * onTrack(g, o.p).k - o.p.length;
    const top = options.reduce((a, b) => (score(b) > score(a) ? b : a));
    return { kind: top.kind, i, card: top.card };
  }

  // So với lời giải mẫu giống nhất (ít chỗ phải sửa nhất), rồi chỉ ra chỗ khác nhau đầu tiên
  function hintSol(lv, prog) {
    const flat = (p) => p.map((c, i) => ({ c, i, in: isLoop(c) ? false : loopAt(p, i) >= 0 })).filter((t) => t.c !== ')');
    const a = flat(prog);
    let best = null;
    for (const sol of sols(lv)) {
      const b = flat(sol), n = a.length, m = b.length;
      const cost = (x, y) => (x.c === y.c ? (x.in === y.in ? 0 : 1) : isLoop(x.c) && isLoop(y.c) ? 1 : isLoop(x.c) || isLoop(y.c) ? 3 : x.in === y.in ? 1.1 : 2);
      const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i && j ? 0 : i + j)));
      for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + cost(a[i - 1], b[j - 1]), D[i - 1][j] + 1, D[i][j - 1] + 1);
      if (!best || D[n][m] < best.d) {
        // Lần ngược bảng để lấy chỗ sửa đầu tiên
        let i = n, j = m, op = null, cut = null;
        while (i || j) {
          if (i && j && D[i][j] === D[i - 1][j - 1] + cost(a[i - 1], b[j - 1])) {
            const x = a[i - 1], y = b[j - 1];
            if (x.c !== y.c) op = isLoop(x.c) && isLoop(y.c) ? { kind: 'count', i: x.i, n: +y.c.slice(1) } : { kind: 'change', i: x.i, card: y.c, in: y.in };
            else if (x.in !== y.in) op = { kind: y.in ? 'in' : 'out', i: x.i, card: x.c };
            i--; j--;
          } else if (i && D[i][j] === D[i - 1][j] + 1) { op = cut = { kind: 'remove', i: a[i - 1].i, card: a[i - 1].c }; i--; } else {
            op = i < n ? { kind: 'insert', i: a[i].i, card: b[j - 1].c, in: b[j - 1].in } : { kind: 'add', card: b[j - 1].c, in: b[j - 1].in };
            // Thiếu một vòng lặp ở giữa lòng vòng lặp khác: vòng lặp không lồng nhau, nên các thẻ từ đây phải ra ngoài
            if (op.kind === 'insert' && isLoop(op.card) && a[i].in) op = { kind: b[j] && b[j].c === a[i].c ? 'out' : 'remove', i: a[i].i, card: a[i].c };
            j--;
          }
        }
        // Dải thẻ sắp đầy (vòng lặp mới cần thêm một chỗ cho thẻ bên trong): bỏ thẻ sai trước đã
        if (op && /insert|add/.test(op.kind) && cut && size(prog) + (isLoop(op.card) ? 2 : 1) > maxCards(lv)) op = cut;
        best = { d: D[n][m], op };
      }
    }
    return best.op;
  }

  App.Code = { DIR, LOOPS, tokens, text, isLoop, size, endOf, loopAt, expand, turn, parse, begin, move, solve, sols, par, maxCards, trace, target, edgeLine, run, hint };
})(typeof window !== 'undefined' ? (window.App = window.App || {}) : globalThis.App);
