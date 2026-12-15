/* Đảo Lập Trình: bé xếp thẻ lệnh rồi bấm Chạy để thú cưng đi trên bàn ô.
   Mục tiêu chính là rèn tư duy logic: nhẩm chương trình trong đầu, đoán trước kết quả, tìm chỗ sai rồi tự sửa.
   Không phải câu hỏi đúng/sai: chạy thử bao nhiêu lần cũng được, giải xong mới sang màn sau.
   Ba sao dành cho lời giải gọn (ít thẻ nhất, không cần gợi ý).
   Các kiểu màn: tự xếp thẻ · bug: sửa chương trình có lỗi · guess + prog: đoán ô bạn ấy sẽ dừng lại (hoặc đoán bức tranh, opts) trước khi chạy
   · draw: vẽ hình theo nét mẫu · free: vẽ tự do.
   Kí hiệu bản đồ và thẻ lệnh: xem js/games/code-core.js. Thêm màn mới chỉ cần thêm dữ liệu ở đây.
   Mỗi màn được kiểm tra tự động: giải được, chương trình có lỗi thì chạy không tới đích. */
(function (App) {
  'use strict';
  const ALL = 'UDLR';

  // ===== Thế giới 1: Đi đúng thứ tự =====
  const W1 = [
    { id: 's1', short: 'Chặng 1', name: 'Những bước đầu tiên', icon: '👣', levels: [
      { id: 'a1', map: ['S.G'], cards: 'R', coach: true, say: 'Chạm thẻ ➡️ hai lần, rồi bấm ▶️ Chạy.' },
      { id: 'a2', map: ['S...G'], cards: 'R', say: 'Mỗi thẻ ➡️ đi một ô. Cần mấy thẻ để tới {food}?' },
      { id: 'a3', map: ['S..', '..G'], cards: 'RD', say: 'Có thêm thẻ ⬇️ rồi! Dẫn {pet} tới {food} nhé.' },
    ] },
    { id: 's2', short: 'Chặng 2', name: 'Đi đường vòng', icon: '🌳', levels: [
      { id: 'b1', map: ['S#G', '...'], cards: ALL, say: 'Có cây chắn đường! Tìm đường vòng cho {pet} nhé.' },
      { id: 'b2', map: ['G..', '~~.', 'S..'], cards: ALL },
      { id: 'b3', map: ['..G', '.##', '...', '##S'], cards: ALL },
    ] },
    { id: 's3', short: 'Chặng 3', name: 'Đoán xem bạn đi đâu', icon: '🧠', levels: [
      { id: 'i1', map: ['S...', '....', '...G'], cards: ALL, guess: true, prog: 'RRD',
        say: '🧠 Chưa chạy vội! Nhẩm từng thẻ trong đầu, rồi chạm vào ô {pet} sẽ dừng lại.' },
      { id: 'i2', map: ['S.#.', '..#.', '....', '...G'], cards: ALL, guess: true, prog: 'DDRR' },
      { id: 'i3', map: ['S..#', '.#..', '....', '#..G'], cards: ALL, guess: true, prog: 'RRDDL', say: '🧠 Năm thẻ liền! Chỉ tay vào bàn và đi theo từng thẻ nhé.' },
    ] },
    { id: 's4', short: 'Chặng 4', name: 'Nhặt xu trên đường', icon: '🪙', levels: [
      { id: 'c1', map: ['S.o.G'], cards: ALL, say: 'Đi qua ô có xu 🪙 là nhặt được xu. Nhặt xu rồi tới {food} nhé!' },
      { id: 'c2', map: ['S.o', '^.^', 'G..'], cards: ALL, say: 'Xu nằm ở ngõ cụt. Nhặt xu xong phải quay lại đó!' },
      { id: 'c3', map: ['.o.', 'S#G', '.o.'], cards: ALL, say: 'Có hai xu! {pet} chỉ chịu ăn khi đã nhặt hết xu.' },
    ] },
    { id: 's5', short: 'Chặng 5', name: 'Mê cung', icon: '🌀', review: true,
      task: { title: 'Trò chơi Rô-bốt', ico: '🤖', doneLabel: '✅ Con chơi xong rồi',
        detail: 'Bố mẹ làm rô-bốt, bé ra lệnh từng bước (tiến 1 bước, rẽ trái, rẽ phải) để dẫn rô-bốt từ bàn ra tới cửa. Lệnh sai thì rô-bốt đi sai, bé sửa lại lệnh.' },
      levels: [
        { id: 'd1', map: ['S.#..', '.##.#', '...oG'], cards: ALL },
        { id: 'd2', map: ['S^...', '.^.^.', '...^G'], cards: ALL },
        { id: 'd3', map: ['..o#G', '.#.#.', 'S#...'], cards: ALL },
      ] },
  ];

  // ===== Thế giới 2: Thám tử tìm lỗi (đã có sẵn chương trình bị lỗi, bé tìm và sửa) =====
  const W2 = [
    { id: 's1', short: 'Chặng 1', name: 'Thẻ đi sai', icon: '🔎', levels: [
      { id: 'e1', map: ['S..', '..G'], cards: ALL, bug: 'RRU',
        say: '🕵️ Chương trình này có lỗi! Bấm ▶️ Chạy xem sao. Chạm thẻ sai, bấm 🗑️ bỏ đi, rồi chọn thẻ đúng.' },
      { id: 'e2', map: ['S#G', '...'], cards: ALL, bug: 'DRRD' },
      { id: 'e3', map: ['G..', '##.', 'S..'], cards: ALL, bug: 'RRUURL' },
    ] },
    { id: 's2', short: 'Chặng 2', name: 'Thẻ thừa', icon: '✂️', levels: [
      { id: 'f1', map: ['S..', '~~.', 'G..'], cards: ALL, bug: 'RRRDDLL',
        say: '🕵️ Có một thẻ bị thừa. Chạm thẻ đó rồi bấm 🗑️ nhé!' },
      { id: 'f2', map: ['.#G', '.#.', 'S..'], cards: ALL, bug: 'RRDUU' },
      { id: 'f3', map: ['S...', '###.', 'G...'], cards: ALL, bug: 'RRRLDDLLL',
        say: '🕵️ Có khi {pet} đụng cây ở thẻ này, nhưng thẻ sai lại nằm trước đó. Nhìn kĩ nhé!' },
    ] },
    { id: 's3', short: 'Chặng 3', name: 'Thẻ thiếu', icon: '🧩', levels: [
      { id: 'g1', map: ['S..', '..#', '#.G'], cards: ALL, bug: 'RDR',
        say: '🕵️ Thiếu một thẻ. Chạm vào thẻ đứng trước chỗ thiếu, rồi chọn thẻ mới: thẻ mới sẽ chen vào ngay sau.' },
      { id: 'g2', map: ['S.#.G', '#.#.#', '#...#'], cards: ALL, bug: 'RDDRRUR' },
      { id: 'g3', map: ['S.o', '..#', 'G..'], cards: ALL, bug: 'RRLDD' },
    ] },
    { id: 's4', short: 'Chặng 4', name: 'Đoán chỗ dừng', icon: '🧠', levels: [
      { id: 'j1', map: ['S.#.', '...G'], cards: ALL, guess: true, prog: 'RRD',
        say: '🧠 Gặp vật cản là {pet} dừng luôn, các thẻ sau không chạy nữa. {pet} dừng ở ô nào?' },
      { id: 'j2', map: ['S..', '#..', 'G..'], cards: ALL, guess: true, prog: 'RDLLD' },
      { id: 'j3', map: ['S.o.', '.#..', '....', '..#G'], cards: ALL, guess: true, prog: 'RRRDDLD' },
    ] },
    { id: 's5', short: 'Chặng 5', name: 'Thám tử tài ba', icon: '🏆', review: true,
      task: { title: 'Thám tử trong nhà', ico: '🕵️', doneLabel: '✅ Con tìm ra lỗi rồi',
        detail: 'Bố mẹ viết các bước đánh răng ra giấy nhưng cố tình đảo sai một bước. Bé tìm bước sai và sắp lại cho đúng thứ tự.' },
      levels: [
        { id: 'h1', map: ['S#...', '.#.#.', '...#G'], cards: ALL, bug: 'DRRRUURRD', say: '🕵️ Khó rồi đây: chương trình này có tới hai lỗi!' },
        { id: 'h2', map: ['..o^G', '.^.^.', 'S^...'], cards: ALL, bug: 'UURDDRRU', say: '🕵️ Hai lỗi nữa! Sửa xong lỗi này thì chạy lại để tìm lỗi kia.' },
        { id: 'h3', map: ['.o.', 'S#G', '.o.'], cards: ALL, bug: 'URRDLRD', say: '🕵️ Màn cuối! {pet} chỉ chịu ăn khi đã nhặt hết xu.' },
      ] },
  ];

  // ===== Thế giới 3: Quay hướng (thẻ Tiến, Quay trái, Quay phải: đi theo hướng bạn ấy đang nhìn) =====
  const TURN = 'Flr';
  const W3 = [
    { id: 's1', short: 'Chặng 1', name: 'Tiến và quay', icon: '🧍', levels: [
      { id: 'k1', map: ['S..G'], cards: 'F', coach: true, say: 'Thẻ mới: Tiến! {pet} đi tới một ô về phía bạn ấy đang nhìn.' },
      { id: 'k2', map: ['S..', '##G'], cards: 'Fr', say: 'Thẻ Quay phải chỉ làm {pet} xoay người tại chỗ, chưa đi đâu cả. Quay xong nhớ Tiến nhé!' },
      { id: 'k3', map: ['..G', '.##', 'S..'], cards: TURN, say: 'Có thêm thẻ Quay trái! Nhìn xem {food} ở phía nào của {pet}?' },
    ] },
    { id: 's2', short: 'Chặng 2', name: 'Trái hay phải?', icon: '🤔', levels: [
      { id: 'l1', map: ['S##', '...', '##G'], cards: TURN, face: 'D', say: '{pet} đang nhìn về phía bé! Bé thử đứng lên xoay người giống {pet} rồi đoán xem bên nào là bên trái.' },
      { id: 'l2', map: ['G..', '##.', '..S'], cards: TURN, face: 'U' },
      { id: 'l3', map: ['##.S', '.o.#', 'G###'], cards: TURN, face: 'L', say: '{pet} đang nhìn sang trái. Nhặt xu 🪙 rồi tới {food} nhé!' },
    ] },
    { id: 's3', short: 'Chặng 3', name: 'Nhẩm hướng nhìn', icon: '🧠', levels: [
      { id: 'm1', map: ['S..#', '....', '#..G'], cards: TURN, guess: true, prog: 'FFrF',
        say: '🧠 Nhẩm trong đầu: {pet} đang nhìn về đâu, quay xong thì nhìn về đâu? Chạm vào ô {pet} sẽ dừng lại.' },
      { id: 'm2', map: ['....', '.S#.', '...G'], cards: TURN, guess: true, prog: 'FrFFr', face: 'U', say: '🧠 Nhớ nhé: thẻ quay chỉ xoay người, không đi ô nào.' },
      { id: 'm3', map: ['.S..', '.#..', '....', 'G..#'], cards: TURN, guess: true, prog: 'lFrFFrF', face: 'D' },
    ] },
    { id: 's4', short: 'Chặng 4', name: 'Quay nhầm rồi!', icon: '🕵️', levels: [
      { id: 'n1', map: ['S..', '~~.', '..G'], cards: TURN, bug: 'FFlFF', say: '🕵️ {pet} quay nhầm hướng ở đâu đó. Bấm ▶️ Chạy xem, rồi sửa thẻ quay sai nhé!' },
      { id: 'n2', map: ['..G', '.^^', 'S^.'], cards: TURN, face: 'U', bug: 'FFFF', say: '🕵️ Thiếu một thẻ quay. Chạm thẻ đứng trước chỗ thiếu rồi chọn thẻ mới.' },
      { id: 'n3', map: ['S.#.', '#..o', '##.G'], cards: TURN, bug: 'FlFrFFrF', say: '🕵️ Có hai thẻ quay sai. Sửa một thẻ, chạy lại, rồi tìm thẻ kia!' },
    ] },
    { id: 's5', short: 'Chặng 5', name: 'Mê cung xoay', icon: '🌀', review: true,
      task: { title: 'Rô-bốt biết quay', ico: '🤖', doneLabel: '✅ Con chơi xong rồi',
        detail: 'Bé làm rô-bốt, bố mẹ ra lệnh: “tiến một bước”, “quay trái”, “quay phải”. Sau đó đổi vai: bé ra lệnh để rô-bốt đi vòng qua cái ghế.' },
      levels: [
        { id: 'o1', map: ['S.#G', '#.#.', '#...'], cards: TURN },
        { id: 'o2', map: ['#G..', '.##.', 'S.o.'], cards: TURN, face: 'R' },
        { id: 'o3', map: ['o.G', '.#.', 'S.o'], cards: TURN, say: 'Màn cuối! Có hai xu ở hai góc. {pet} chỉ chịu ăn khi đã nhặt hết xu.' },
      ] },
  ];

  // ===== Thế giới 4: Vòng lặp (init: chương trình đặt sẵn · max: số ô thẻ, ít quá thì phải dùng vòng lặp) =====
  const W4 = [
    { id: 's1', short: 'Chặng 1', name: 'Lặp cho gọn', icon: '🔁', levels: [
      { id: 'p1', map: ['S....G'], cards: 'R', loop: true, coach: 'count', init: '2(R)', max: 2, sol: '5(R)',
        say: 'Thẻ 🔁 làm đi làm lại các thẻ nằm bên trong. Chạm vào số màu tím để đổi số lần lặp!' },
      { id: 'p2', map: ['S....', '####G'], cards: 'RD', loop: true, max: 3, sol: '4(R)D', say: 'Chỉ có 3 ô thẻ thôi! Dùng thẻ 🔁 để {pet} đi được xa.' },
      { id: 'p3', map: ['S###', '.###', '.###', '...G'], cards: 'RD', loop: true, max: 4, sol: '3(D)3(R)', say: 'Lần này cần tới hai vòng lặp.' },
    ] },
    { id: 's2', short: 'Chặng 2', name: 'Cầu thang', icon: '🪜', levels: [
      { id: 'q1', map: ['S.##', '#..#', '##..', '###G'], cards: 'RD', loop: true, max: 4, sol: '3(RD)', say: 'Nhìn đường đi: có đoạn nào cứ lặp lại không? Đặt đoạn đó vào trong thẻ 🔁.' },
      { id: 'q2', map: ['####G', '##...', 'S..##'], cards: 'RU', loop: true, max: 5, sol: '2(RRU)' },
      { id: 'q3', map: ['S###', '..##', '#..#', '##.G'], cards: 'RD', loop: true, max: 4, sol: '3(DR)', say: 'Giống cầu thang lúc nãy, nhưng thứ tự thẻ có khác!' },
    ] },
    { id: 's3', short: 'Chặng 3', name: 'Nhẩm vòng lặp', icon: '🧠', levels: [
      { id: 'r1', map: ['S....', '.....', '....G'], cards: 'RD', loop: true, guess: true, prog: '3(R)D', say: '🧠 Thẻ nào nằm trong vòng lặp, thẻ nào nằm ngoài? Chạm vào ô {pet} sẽ dừng lại.' },
      { id: 'r2', map: ['S...', '....', '...G'], cards: 'RD', loop: true, guess: true, prog: '2(RD)', say: '🧠 Cả hai thẻ đều nằm trong vòng lặp. {pet} dừng ở đâu?' },
      { id: 'r3', map: ['.....', '.....', 'S...G'], cards: 'RU', loop: true, guess: true, prog: '2(RU)R' },
    ] },
    { id: 's4', short: 'Chặng 4', name: 'Thám tử vòng lặp', icon: '🕵️', levels: [
      { id: 's1', map: ['S....', '####.', '####G'], cards: 'RD', loop: true, max: 5, bug: '3(R)DD', sol: ['4(R)DD', '4(R)2(D)'], say: '🕵️ Số lần lặp chưa đúng. Đếm số ô rồi chạm vào số màu tím để sửa.' },
      { id: 's2', map: ['##.G', '#..#', '..##', 'S###'], cards: 'RU', loop: true, max: 4, bug: '3(RU)', sol: '3(UR)', say: '🕵️ Vừa chạy đã đụng cây rồi! Đúng thẻ, đúng số lần, vậy cái gì sai nhỉ?' },
      { id: 's3', map: ['S.##', '#..#', '##.G'], cards: 'RD', loop: true, max: 4, bug: '2(R)DR', sol: ['2(RD)R', 'R2(DR)'], say: '🕵️ Có một thẻ đáng lẽ phải nằm trong vòng lặp mà lại đứng ở ngoài.' },
    ] },
    { id: 's5', short: 'Chặng 5', name: 'Siêu vòng lặp', icon: '🏆', review: true,
      task: { title: 'Điệu nhảy vòng lặp', ico: '💃', doneLabel: '✅ Con nhảy xong rồi',
        detail: 'Bé nghĩ ra 3 động tác (ví dụ: vỗ tay, nhún, xoay) rồi ra lệnh “lặp lại 3 lần”. Cả nhà nhảy theo đúng thứ tự, sai thì làm lại từ đầu.' },
      levels: [
        { id: 't1', map: ['S.o', '.~.', 'G.o'], cards: TURN, loop: true, max: 5, sol: '3(FFr)', say: 'Đi vòng quanh cái hồ! Việc gì {pet} làm đi làm lại ở mỗi góc?' },
        { id: 't2', map: ['S.##', '#.o#', '##.G'], cards: TURN, loop: true, max: 7, sol: ['2(FrFl)F', 'F2(rFlF)'] },
        { id: 't3', map: ['S..##', '##o##', '##...', '####o', '####G'], cards: TURN, loop: true, max: 8, sol: '2(FFrFFl)', say: 'Màn cuối! Tìm đoạn đường giống nhau rồi cho vào thẻ 🔁 nhé.' },
      ] },
  ];

  // ===== Thế giới 5: Bút vẽ (đi tới đâu vẽ tới đó; hình mẫu là hình do sol vẽ ra · name: tên hình để khen) =====
  const PAPER = ['S..', '...', '...'];
  const W5 = [
    { id: 's1', short: 'Chặng 1', name: 'Nét vẽ đầu tiên', icon: '✏️', levels: [
      { id: 'u1', map: PAPER, cards: ALL, draw: true, sol: 'DDR', name: 'chữ L', say: '{pet} cầm bút: đi tới đâu vẽ tới đó! Đi theo nét chấm để vẽ chữ L nhé.' },
      { id: 'u2', map: PAPER, cards: ALL, draw: true, sol: 'DDRRUU', name: 'chữ U', say: 'Lần này là chữ U. Bắt đầu từ chỗ {pet} đang đứng nhé!' },
      { id: 'u3', map: PAPER, cards: ALL, draw: true, sol: 'RRLDD', name: 'chữ T', say: 'Vẽ chữ T! Có đoạn phải đi lại trên nét cũ, không sao cả.' },
    ] },
    { id: 's2', short: 'Chặng 2', name: 'Hình vuông thần kì', icon: '🟦', levels: [
      { id: 'v1', map: PAPER, cards: TURN, loop: true, draw: true, max: 4, sol: '4(Fr)', name: 'hình vuông', say: 'Hình vuông có 4 cạnh bằng nhau. Vậy {pet} làm đi làm lại việc gì 4 lần?' },
      { id: 'v2', map: PAPER, cards: TURN, loop: true, draw: true, max: 5, sol: '4(FFr)', name: 'hình vuông to', say: 'Hình vuông to hơn rồi! Cần sửa gì trong vòng lặp?' },
      { id: 'v3', map: PAPER, cards: TURN, loop: true, draw: true, max: 7, sol: '2(FFrFr)', name: 'hình chữ nhật', say: 'Hình chữ nhật có cạnh dài và cạnh ngắn. Đoạn nào lặp lại 2 lần?' },
    ] },
    { id: 's3', short: 'Chặng 3', name: 'Đoán bức tranh', icon: '🧠', levels: [
      { id: 'w1', map: PAPER, cards: ALL, draw: true, guess: true, prog: 'RRDD', opts: ['RRDD', 'DDRR', 'RRDDLL'], say: '🧠 Nhẩm theo từng thẻ. {pet} sẽ vẽ ra hình nào?' },
      { id: 'w2', map: ['S...', '....', '....', '....'], cards: 'RD', loop: true, draw: true, guess: true, prog: '3(RD)', opts: ['RRRDDD', '3(RD)', '2(RD)'], say: '🧠 Vòng lặp này vẽ ra hình nào?' },
      { id: 'w3', map: PAPER, cards: TURN, loop: true, draw: true, guess: true, prog: '4(FFr)', opts: ['4(Fr)', '2(FFrFr)', '4(FFr)'], say: '🧠 Nhớ để ý: mỗi lần lặp {pet} tiến mấy ô, quay mấy lần?' },
    ] },
    { id: 's4', short: 'Chặng 4', name: 'Sửa bức tranh', icon: '🕵️', levels: [
      { id: 'x1', map: ['S..', '...', '...'], cards: ALL, draw: true, bug: 'RDRDL', sol: 'RDLDR', name: 'số 2', say: '🕵️ {pet} muốn vẽ số 2 mà vẽ sai mất rồi. Tìm thẻ sai giúp bạn ấy nhé!' },
      { id: 'x2', map: ['S...', '....', '....', '....'], cards: 'RD', loop: true, draw: true, max: 4, bug: '2(RD)', sol: '3(RD)', name: 'cái cầu thang', say: '🕵️ Cầu thang còn thiếu một bậc!' },
      { id: 'x3', map: PAPER, cards: TURN, loop: true, draw: true, max: 7, bug: '2(FrFr)', sol: '2(FFrFr)', name: 'hình chữ nhật', say: '🕵️ Phải là hình chữ nhật, mà lại ra hình vuông. Thiếu thẻ nào nhỉ?' },
    ] },
    { id: 's5', short: 'Chặng 5', name: 'Họa sĩ tài ba', icon: '🎨', review: true,
      task: { title: 'Vẽ theo lệnh', ico: '📝', doneLabel: '✅ Con vẽ xong rồi',
        detail: 'Trên giấy kẻ ô, bố mẹ đọc lệnh: “sang phải 2 ô, xuống 1 ô, sang trái 2 ô…”, bé đặt bút vẽ theo. Sau đó bé tự nghĩ ra một hình và đọc lệnh cho bố mẹ vẽ.' },
      levels: [
        { id: 'y1', map: ['.....', 'S....', '.....'], cards: ALL, loop: true, draw: true, max: 6, sol: '2(URDR)', name: 'bức tường thành', say: 'Vẽ bức tường thành! Nhìn xem đoạn nào lặp lại?' },
        { id: 'y2', map: ['...', '.S.', '...'], cards: TURN, loop: true, draw: true, max: 7, sol: '4(FrrFr)', name: 'dấu cộng', say: 'Vẽ dấu cộng từ giữa ra. Vẽ xong một nhánh thì quay lại giữa bằng cách nào?' },
        { id: 'y3', map: ['.....', '.....', 'S....', '.....'], cards: ALL, loop: true, draw: true, free: true, max: 16, name: 'bức tranh của bé', say: 'Bé là họa sĩ! Vẽ hình gì tùy thích, ít nhất 4 nét nhé. Thử dùng thẻ 🔁 xem.' },
      ] },
  ];


  // Lời đề bài: thay tên thú cưng, món khoái khẩu; lời đọc thì đổi mũi tên thành chữ và bỏ biểu tượng
  const ARROW = { '⬆️': 'lên', '⬇️': 'xuống', '⬅️': 'trái', '➡️': 'phải' };
  const clean = (t) => t.replace(/[⬆⬇⬅➡]️/g, (m) => ARROW[m] || '')
    .replace(/\p{Extended_Pictographic}|️/gu, '').replace(/\s+/g, ' ').trim();
  function who() {
    const pet = App.Store.state.pet;
    const food = App.Data.foods.find((f) => f.id === App.Rewards.petKind(pet).fav) || App.Data.foods[0];
    return { pet: pet.name, food: food.name.toLowerCase(), goal: food.emoji };
  }
  function toQuestion(lv) {
    const w = who();
    const debug = !!lv.bug;
    const think = '🧠 Nhẩm từng thẻ trong đầu, rồi chạm vào ô {pet} sẽ dừng lại.';
    const coins = lv.map.join('').includes('o');
    const base = lv.say || (lv.guess ? think : debug ? '🕵️ Chương trình có lỗi. Bấm ▶️ Chạy xem sao, rồi sửa giúp {pet} nhé!'
      : coins ? 'Nhặt hết xu 🪙 rồi dẫn {pet} tới {food}!' : 'Dẫn {pet} tới {food} nhé!');
    const prompt = base.replace(/\{pet\}/g, w.pet).replace(/\{food\}/g, w.food);
    return { type: 'code', noStat: true, answer: 'code:' + lv.id, skill: lv.guess ? 'code.guess' : debug ? 'code.debug' : lv.draw ? 'code.draw' : lv.loop ? 'code.loop' : /[lr]/.test(lv.cards) ? 'code.turn' : 'code.seq',
      level: lv, goal: w.goal, split: true, prompt, speak: clean(prompt), autoSpeak: true };
  }
  const tasksOn = () => App.Store.state.settings.parentTasks !== false;
  function toTask(task) {
    return { type: 'task', noStat: true, answer: 'task:code:' + task.title, skill: 'code.task', task: { kind: 'write', ...task },
      prompt: '👨‍👩‍👧 Nhiệm vụ cùng bố mẹ: chơi không cần máy!', speak: `Nhiệm vụ cùng bố mẹ: ${task.title}. ${task.detail}` };
  }
  const stageOf = (s) => ({ ...s,
    plan: s.levels.map((lv) => [() => toQuestion(lv), 1]), // để bản đồ đếm số màn
    make() {
      const qs = s.levels.map(toQuestion);
      if (s.task && tasksOn()) qs.push(toTask(s.task));
      qs.forEach((q, k) => { q._no = k + 1; });
      return qs;
    } });

  App.Curriculum = App.Curriculum || {};
  App.Curriculum.code = {
    id: 'code',
    name: 'Lập trình',
    world: 'Đảo Lập Trình',
    icon: '🤖',
    unit: 'màn',
    deco: ['⚙️', '🔧', '💡', '🧩', '🔋', '📡', '🛰️', '🔩'],
    topics: [
      { id: 't1', short: 'Thế giới 1', name: 'Đi đúng thứ tự', icon: '🧭', idea: 'Trình tự: nhẩm từng bước trong đầu, đoán trước kết quả.', stages: W1.map(stageOf) },
      { id: 't2', short: 'Thế giới 2', name: 'Thám tử tìm lỗi', icon: '🕵️', idea: 'Gỡ lỗi: lần theo từng bước để tìm chỗ sai và tự sửa.', stages: W2.map(stageOf) },
      { id: 't3', short: 'Thế giới 3', name: 'Quay hướng', icon: '🔄', idea: 'Định hướng: đặt mình vào chỗ người khác để phân biệt trái, phải.', stages: W3.map(stageOf) },
      { id: 't4', short: 'Thế giới 4', name: 'Vòng lặp', icon: '🔁', idea: 'Quy luật: tìm ra đoạn lặp lại để làm cho gọn.', stages: W4.map(stageOf) },
      { id: 't5', short: 'Thế giới 5', name: 'Bút vẽ', icon: '✏️', idea: 'Phân tích hình: tách một hình thành từng bước vẽ.', stages: W5.map(stageOf) },
    ],
  };
})(typeof window !== 'undefined' ? window.App : globalThis.App);
