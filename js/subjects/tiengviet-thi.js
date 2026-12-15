/* Tiếng Việt 2 – Đề thi thử cuối học kì 1: bài đọc hiểu, câu và đoạn văn tự soạn (không chép bài trong sách).
   passages: bài đọc theo 4 chủ điểm học kì 1, mỗi chủ điểm 4 bài.
     - title: tên bài · theme: chủ điểm · text: bài đọc (\n là xuống dòng sang đoạn mới)
     - qs: 5 câu trắc nghiệm [câu hỏi, đáp án đúng, [3 đáp án sai]]
     - tf: câu nhận định Đúng/Sai [câu, 'Đ' hoặc 'S']
     - tagged: câu chép đúng trong bài, từ được đánh dấu {từ|loại}: sv = sự vật, hd = hoạt động, dd = đặc điểm
     - types: [câu, kiểu câu]: gioithieu = Ai là gì?, hoatdong = Ai làm gì?, dacdiem = Ai thế nào?
     - moral: điều bé học được từ bài
   paras: đoạn văn ngắn để sắp xếp câu (sents đã đúng thứ tự).
   dictation: đoạn chính tả nghe – viết; traps là những chữ bé dễ viết sai. */
(function (App) {
  'use strict';
  App.TVExam = {
    passages: {
      // ================= Em lớn lên từng ngày =================
      daygiay: {
        title: 'Tự buộc dây giày',
        theme: 'Em lớn lên từng ngày',
        text: 'Nam đã là học sinh lớp 2. Bố mua cho Nam đôi giày mới màu trắng. Sáng nào mẹ cũng cúi xuống buộc dây giày cho Nam. Một hôm, Nam nói: “Mẹ ơi, con muốn tự buộc.”\nMẹ chỉ cho Nam cách làm. Nam vòng sợi dây thành hai cái tai thỏ rồi thắt lại. Lần đầu, nút buộc bị tuột. Lần thứ hai, dây giày rối tung. Nam hơi buồn nhưng không bỏ cuộc. Tối nào cậu cũng ngồi tập một lúc.\nĐến cuối tuần, Nam đã tự buộc được đôi giày thật chặt. Mẹ khen: “Con trai mẹ lớn thật rồi!” Nam sung sướng ôm chầm lấy mẹ.',
        qs: [
          ['Trước đây, ai thường buộc dây giày cho Nam?', 'Mẹ của Nam', ['Bố của Nam', 'Cô giáo', 'Chị của Nam']],
          ['Nam vòng sợi dây thành hình gì?', 'Hai cái tai thỏ', ['Hai bông hoa', 'Hai cánh bướm', 'Một ngôi sao']],
          ['Lần buộc đầu tiên của Nam thế nào?', 'Nút buộc bị tuột', ['Dây giày bị đứt', 'Buộc rất chặt', 'Mẹ phải buộc lại']],
          ['Vì sao Nam tự buộc được dây giày?', 'Vì Nam chăm chỉ tập', ['Vì mẹ mua giày mới', 'Vì bố buộc giúp', 'Vì dây giày rất ngắn']],
          ['Câu chuyện muốn nói với em điều gì?', 'Kiên trì tập sẽ làm được', ['Nên nhờ mẹ làm hộ mọi việc', 'Giày có dây rất khó đi', 'Không nên tự buộc dây giày']],
        ],
        tf: [
          ['Nam là học sinh lớp 2.', 'Đ'],
          ['Lần đầu tiên, Nam buộc dây giày rất chặt.', 'S'],
          ['Nam hơi buồn nhưng không bỏ cuộc.', 'Đ'],
          ['Nam chỉ tập buộc dây giày vào buổi sáng.', 'S'],
          ['Mẹ khen Nam đã lớn.', 'Đ'],
        ],
        tagged: [
          '{Bố|sv} {mua|hd} cho {Nam|sv} {đôi giày|sv} {mới|dd} màu {trắng|dd}.',
          'Sáng nào {mẹ|sv} cũng {cúi|hd} xuống {buộc|hd} {dây giày|sv} cho {Nam|sv}.',
          'Đến cuối tuần, {Nam|sv} đã tự {buộc|hd} được {đôi giày|sv} thật {chặt|dd}.',
        ],
        types: [
          ['Nam là học sinh lớp 2.', 'gioithieu'],
          ['Nam tập buộc dây giày.', 'hoatdong'],
          ['Đôi giày của Nam trắng tinh.', 'dacdiem'],
        ],
        moral: 'Muốn làm được việc gì, em cần kiên trì tập luyện.',
      },
      gapquanao: {
        title: 'Gấp quần áo cùng mẹ',
        theme: 'Em lớn lên từng ngày',
        text: 'Chiều chủ nhật, mẹ mang một rổ quần áo khô vào nhà. Lan chạy đến nói: “Mẹ để con gấp giúp mẹ nhé!”\nMẹ dạy Lan gấp áo: gập hai tay áo vào trong, rồi gập đôi thân áo. Lan làm theo từng bước. Chiếc áo đầu tiên còn nhăn nhúm. Chiếc thứ hai đã phẳng hơn. Lan xếp áo của bố một chồng, áo của mẹ một chồng, quần áo của em Bin một chồng nhỏ xíu.\nKhi rổ quần áo đã trống, Lan cất từng chồng vào tủ. Mẹ ôm Lan và nói: “Con gái mẹ khéo tay quá!” Lan thấy rất vui. Từ hôm đó, chiều chủ nhật nào Lan cũng gấp quần áo cùng mẹ.',
        qs: [
          ['Mẹ mang gì vào nhà?', 'Một rổ quần áo khô', ['Một rổ rau xanh', 'Một giỏ trái cây chín', 'Một chồng sách mới']],
          ['Chiếc áo đầu tiên Lan gấp thế nào?', 'Còn nhăn nhúm', ['Rất phẳng phiu', 'Bị rách một lỗ', 'Bị ướt']],
          ['Lan cất các chồng quần áo vào đâu?', 'Vào tủ', ['Vào rổ', 'Vào cặp sách', 'Lên giường']],
          ['Vì sao Lan thấy rất vui?', 'Vì được mẹ khen', ['Vì được đi chơi', 'Vì được mua áo mới', 'Vì không phải gấp áo nữa']],
          ['Bạn Lan trong bài là người thế nào?', 'Chăm chỉ, biết giúp mẹ', ['Lười biếng, ham chơi', 'Hay khóc nhè', 'Chỉ thích xem ti vi']],
        ],
        tf: [
          ['Mẹ dạy Lan cách gấp áo.', 'Đ'],
          ['Chiếc áo nào Lan gấp cũng phẳng ngay từ đầu.', 'S'],
          ['Lan xếp quần áo của mỗi người thành một chồng.', 'Đ'],
          ['Lan chỉ gấp quần áo đúng một lần.', 'S'],
        ],
        tagged: [
          'Chiều chủ nhật, {mẹ|sv} {mang|hd} một {rổ quần áo|sv} {khô|dd} vào {nhà|sv}.',
          'Khi {rổ quần áo|sv} đã trống, {Lan|sv} {cất|hd} từng chồng vào {tủ|sv}.',
          '{Mẹ|sv} {ôm|hd} {Lan|sv} và {nói|hd}: “Con gái mẹ {khéo tay|dd} quá!”',
        ],
        types: [
          ['Lan là chị của bé Bin.', 'gioithieu'],
          ['Lan gấp quần áo giúp mẹ.', 'hoatdong'],
          ['Bạn Lan rất khéo tay.', 'dacdiem'],
        ],
        moral: 'Em đã lớn, em có thể làm việc nhà để giúp bố mẹ.',
      },
      vachbutchi: {
        title: 'Những vạch bút chì',
        theme: 'Em lớn lên từng ngày',
        text: 'Ở khung cửa phòng Khôi có nhiều vạch bút chì nhỏ. Mỗi năm, vào ngày sinh nhật của Khôi, bố lại cho cậu đứng sát vào khung cửa để đo chiều cao. Bên cạnh mỗi vạch, bố ghi số tuổi của Khôi.\nNăm nay Khôi tròn bảy tuổi. Cậu đứng thẳng lưng, hai chân sát nhau. Bố đặt quyển sách lên đầu Khôi rồi kẻ một vạch mới. Vạch mới cao hơn hẳn vạch năm ngoái.\nKhôi reo lên: “Con cao thêm nhiều quá!” Bố xoa đầu cậu: “Con không chỉ cao hơn đâu. Năm nay con còn tự dọn đồ chơi và tự soạn sách vở nữa.” Khôi mỉm cười. Cậu biết mình đang lớn lên từng ngày.',
        qs: [
          ['Những vạch bút chì nhỏ ở đâu?', 'Ở khung cửa phòng Khôi', ['Ở trên bàn học', 'Ở bức tường lớp học', 'Ở trong quyển vở']],
          ['Bố đo chiều cao cho Khôi vào dịp nào?', 'Ngày sinh nhật của Khôi', ['Ngày khai giảng năm học mới', 'Ngày Tết', 'Mỗi buổi sáng']],
          ['Năm nay Khôi bao nhiêu tuổi?', 'Bảy tuổi', ['Sáu tuổi', 'Tám tuổi', 'Năm tuổi']],
          ['Khi thấy vạch mới, Khôi cảm thấy thế nào?', 'Vui mừng', ['Buồn bã', 'Sợ hãi', 'Tức giận']],
          ['Lời bố nói giúp em hiểu điều gì?', 'Lớn lên còn là biết tự làm việc', ['Lớn lên chỉ là cao hơn mà thôi', 'Không nên đo chiều cao', 'Vạch bút chì rất đẹp']],
        ],
        tf: [
          ['Bố ghi số tuổi của Khôi bên cạnh mỗi vạch.', 'Đ'],
          ['Mẹ là người đo chiều cao cho Khôi.', 'S'],
          ['Vạch mới thấp hơn vạch năm ngoái.', 'S'],
          ['Năm nay Khôi tự dọn đồ chơi.', 'Đ'],
        ],
        tagged: [
          'Bên cạnh mỗi vạch, {bố|sv} {ghi|hd} {số tuổi|sv} của {Khôi|sv}.',
          'Cậu {đứng|hd} {thẳng|dd} {lưng|sv}, hai {chân|sv} sát nhau.',
          '{Bố|sv} {đặt|hd} {quyển sách|sv} lên {đầu|sv} {Khôi|sv} rồi {kẻ|hd} một {vạch|sv} {mới|dd}.',
        ],
        types: [
          ['Khôi là một cậu bé bảy tuổi.', 'gioithieu'],
          ['Bố kẻ một vạch bút chì mới.', 'hoatdong'],
          ['Những vạch bút chì rất nhỏ.', 'dacdiem'],
        ],
        moral: 'Mỗi ngày em lớn thêm và biết tự làm nhiều việc hơn.',
      },
      khongsotoi: {
        title: 'Bống không sợ tối',
        theme: 'Em lớn lên từng ngày',
        text: 'Năm nay Bống đã học lớp 2. Mẹ kê cho Bống một chiếc giường nhỏ cạnh cửa sổ. Từ nay, Bống sẽ ngủ riêng.\nĐêm đầu tiên, phòng tối om. Gió thổi, rèm cửa đung đưa như có ai đứng đó. Bống sợ quá, kéo chăn trùm kín đầu. Cô bé định chạy sang phòng mẹ. Bỗng Bống nhớ lời bố dặn: “Khi sợ, con hãy hít thật sâu và đếm đến mười.” Bống đếm chậm từng số. Tim cô bé đập chậm lại.\nBống thò đầu ra khỏi chăn. Ánh trăng chiếu qua cửa sổ, sáng dịu dàng. Thì ra đó chỉ là cái rèm cửa. Bống mỉm cười rồi ngủ ngon lành. Sáng hôm sau, cả nhà khen Bống thật dũng cảm.',
        qs: [
          ['Mẹ kê giường cho Bống ở đâu?', 'Cạnh cửa sổ', ['Cạnh tủ sách', 'Trong phòng mẹ', 'Cạnh bàn học']],
          ['Lúc sợ quá, Bống đã làm gì?', 'Kéo chăn trùm kín đầu', ['Bật đèn thật sáng', 'Hát một bài hát', 'Gọi to tên mẹ']],
          ['Bố dặn Bống khi sợ thì làm gì?', 'Hít thật sâu và đếm đến mười', ['Nhắm mắt và hát to', 'Chạy ngay sang phòng của bố mẹ', 'Bật đèn rồi đi ngủ']],
          ['Vì sao Bống thấy sợ?', 'Vì phòng tối, rèm đung đưa', ['Vì Bống bị ốm', 'Vì nghe tiếng chó sủa ngoài ngõ', 'Vì mẹ đi vắng']],
          ['Câu chuyện khuyên em điều gì?', 'Bình tĩnh thì sẽ bớt sợ', ['Nên ngủ cùng bố mẹ mãi', 'Phòng ngủ không nên có rèm', 'Trời tối thì phải trùm chăn']],
        ],
        tf: [
          ['Năm lớp 2, Bống bắt đầu ngủ riêng.', 'Đ'],
          ['Đêm đầu tiên, Bống chạy sang phòng mẹ ngủ.', 'S'],
          ['Thứ đung đưa trong phòng là cái rèm cửa.', 'Đ'],
          ['Sáng hôm sau, cả nhà chê Bống nhút nhát.', 'S'],
        ],
        tagged: [
          '{Mẹ|sv} {kê|hd} cho {Bống|sv} một {chiếc giường|sv} {nhỏ|dd} cạnh {cửa sổ|sv}.',
          '{Bống|sv} {thò|hd} {đầu|sv} ra khỏi {chăn|sv}.',
          '{Ánh trăng|sv} {chiếu|hd} qua {cửa sổ|sv}, sáng {dịu dàng|dd}.',
        ],
        types: [
          ['Bống là học sinh lớp 2.', 'gioithieu'],
          ['Bống đếm chậm từng số.', 'hoatdong'],
          ['Bống thật dũng cảm.', 'dacdiem'],
        ],
        moral: 'Khi thấy sợ, em hãy bình tĩnh thì nỗi sợ sẽ bay đi.',
      },

      // ================= Đi học vui sao =================
      chauhoalop: {
        title: 'Chậu cúc của lớp 2A',
        theme: 'Đi học vui sao',
        text: 'Đầu năm học, cô giáo mang đến lớp 2A một chậu hoa cúc nhỏ. Cô nói: “Chậu hoa này là của cả lớp. Mỗi ngày, một bạn sẽ tưới nước cho cây.”\nCác bạn viết tên mình vào một tờ lịch dán cạnh bảng. Thứ hai, Mai tưới cây. Thứ ba, đến lượt Tuấn. Có hôm Tuấn quên, An liền nhắc bạn. Bạn nào cũng nhẹ tay, chỉ tưới một cốc nước nhỏ.\nMấy tuần sau, chậu cúc nở những bông hoa vàng rực rỡ. Cả lớp ùa đến ngắm. Cô giáo khen: “Nhờ các con chăm chỉ, cây mới nở hoa đẹp như thế.” Ai cũng thấy vui. Từ đó, lớp học càng thêm tươi tắn.',
        qs: [
          ['Cô giáo mang đến lớp 2A cái gì?', 'Một chậu hoa cúc nhỏ', ['Một bể cá vàng', 'Một chậu hoa hồng', 'Một lọ hoa giấy']],
          ['Các bạn viết tên mình vào đâu?', 'Tờ lịch dán cạnh bảng', ['Bìa quyển vở của mình', 'Mặt bàn học', 'Chậu hoa cúc']],
          ['Ai đã nhắc Tuấn tưới cây?', 'Bạn An', ['Bạn Mai', 'Cô giáo', 'Bạn Lan']],
          ['Vì sao chậu cúc nở hoa đẹp?', 'Vì các bạn chăm sóc chăm chỉ', ['Vì cô giáo mua một chậu mới', 'Vì trời mưa suốt', 'Vì cây được tưới thật nhiều']],
          ['Em học được điều gì từ các bạn lớp 2A?', 'Cùng nhau chăm lo việc chung', ['Chỉ cô giáo mới phải tưới cây', 'Nên tưới cây thật nhiều nước', 'Hoa cúc không cần chăm sóc']],
        ],
        tf: [
          ['Chậu hoa là của riêng bạn Mai.', 'S'],
          ['Mỗi ngày có một bạn tưới nước cho cây.', 'Đ'],
          ['Các bạn tưới thật nhiều nước cho cây.', 'S'],
          ['Chậu cúc nở những bông hoa vàng.', 'Đ'],
        ],
        tagged: [
          'Đầu năm học, {cô giáo|sv} {mang|hd} đến {lớp 2A|sv} một {chậu hoa cúc|sv} {nhỏ|dd}.',
          'Thứ hai, {Mai|sv} {tưới|hd} {cây|sv}.',
          '{Bạn|sv} nào cũng nhẹ tay, chỉ {tưới|hd} một {cốc nước|sv} {nhỏ|dd}.',
        ],
        types: [
          ['Mai là học sinh lớp 2A.', 'gioithieu'],
          ['Tuấn tưới nước cho cây.', 'hoatdong'],
          ['Những bông hoa cúc vàng rực rỡ.', 'dacdiem'],
        ],
        moral: 'Cả lớp cùng chăm lo thì việc chung sẽ thật tốt đẹp.',
      },
      trucnhat: {
        title: 'Buổi trực nhật',
        theme: 'Đi học vui sao',
        text: 'Hôm nay, Minh và Thảo trực nhật lớp. Hai bạn đến trường sớm hơn mọi ngày. Sân trường còn vắng, chỉ có tiếng chim hót trên cây bàng.\nThảo mở cửa sổ cho nắng sớm chiếu vào. Minh cầm khăn ẩm lau bảng thật sạch. Sau đó, hai bạn kê lại bàn ghế cho ngay ngắn. Thảo nhặt mấy mẩu giấy vụn dưới gầm bàn bỏ vào thùng rác. Minh xếp lại chồng sách trên giá cho gọn gàng.\nKhi các bạn đến, lớp học đã sạch sẽ và thoáng mát. Cô giáo bước vào, mỉm cười: “Lớp mình hôm nay sáng quá! Cảm ơn Minh và Thảo nhé.” Minh và Thảo nhìn nhau cười. Hai bạn thấy rất vui vì đã làm được việc có ích.',
        qs: [
          ['Hôm nay, ai trực nhật lớp?', 'Minh và Thảo', ['Mai và Tuấn', 'Minh và An', 'Cả lớp']],
          ['Minh dùng gì để lau bảng?', 'Khăn ẩm', ['Giấy vụn', 'Khăn khô', 'Chổi lông gà']],
          ['Thảo bỏ mấy mẩu giấy vụn vào đâu?', 'Thùng rác', ['Ngăn bàn', 'Góc lớp', 'Cặp sách']],
          ['Vì sao cô giáo cảm ơn Minh và Thảo?', 'Vì lớp học đã sạch đẹp', ['Vì hai bạn đến muộn', 'Vì hai bạn được điểm mười', 'Vì hai bạn hát hay']],
          ['Câu chuyện khuyên em điều gì?', 'Chăm chỉ làm tốt việc của lớp', ['Nên đến lớp thật muộn', 'Để các bạn khác làm hộ mình', 'Trực nhật mệt thì bỏ']],
        ],
        tf: [
          ['Minh và Thảo đến trường muộn hơn mọi ngày.', 'S'],
          ['Thảo mở cửa sổ cho nắng chiếu vào.', 'Đ'],
          ['Hai bạn kê lại bàn ghế cho ngay ngắn.', 'Đ'],
          ['Cô giáo nhắc nhở hai bạn vì lớp còn bẩn.', 'S'],
        ],
        tagged: [
          '{Thảo|sv} {mở|hd} {cửa sổ|sv} cho nắng sớm chiếu vào.',
          '{Minh|sv} {cầm|hd} {khăn|sv} {ẩm|dd} {lau|hd} {bảng|sv} thật {sạch|dd}.',
          'Sau đó, hai {bạn|sv} {kê|hd} lại {bàn ghế|sv} cho {ngay ngắn|dd}.',
        ],
        types: [
          ['Minh và Thảo là bạn cùng lớp.', 'gioithieu'],
          ['Thảo nhặt giấy vụn bỏ vào thùng rác.', 'hoatdong'],
          ['Lớp học sạch sẽ và thoáng mát.', 'dacdiem'],
        ],
        moral: 'Em hãy chăm chỉ làm tốt việc chung của lớp.',
      },
      sachthuvien: {
        title: 'Quyển truyện bị ướt',
        theme: 'Đi học vui sao',
        text: 'Thư viện trường của An có rất nhiều sách. Thứ sáu nào An cũng ghé vào đó. Tuần này, An mượn được quyển truyện “Chú voi con” có bìa màu xanh lá.\nVề nhà, An đọc truyện say sưa. Chẳng may An làm đổ cốc nước, góc bìa sách bị ướt. An lo lắm. Mẹ giúp An lau khô sách, rồi lấy mấy quyển sách dày đè lên cho bìa phẳng lại.\nHôm trả sách, An đến gặp cô thủ thư và nói: “Cháu xin lỗi cô, cháu làm ướt góc sách ạ.” Cô thủ thư nhìn quyển sách rồi xoa đầu An: “Cháu đã thật thà nhận lỗi. Lần sau nhớ để cốc nước xa sách nhé.” An gật đầu. An thấy lòng nhẹ nhõm hẳn.',
        qs: [
          ['An thường đến thư viện vào ngày nào?', 'Thứ sáu', ['Thứ hai', 'Thứ ba', 'Chủ nhật']],
          ['Quyển truyện An mượn có bìa màu gì?', 'Màu xanh lá', ['Màu đỏ', 'Màu vàng', 'Màu tím']],
          ['Vì sao góc bìa sách bị ướt?', 'Vì An làm đổ cốc nước', ['Vì trời mưa to', 'Vì em bé làm ướt', 'Vì sách rơi xuống chậu nước']],
          ['Vì sao An thấy lòng nhẹ nhõm?', 'Vì An đã thật thà nhận lỗi', ['Vì An được mượn thêm sách mới', 'Vì cô thủ thư mắng An', 'Vì quyển sách đã mới lại']],
          ['Câu chuyện khuyên em điều gì?', 'Làm sai thì thật thà nhận lỗi', ['Làm hỏng đồ thì nên giấu đi', 'Không nên mượn sách', 'Nên vừa đọc sách vừa uống nước']],
        ],
        tf: [
          ['An mượn quyển truyện “Chú voi con”.', 'Đ'],
          ['Góc bìa sách bị rách.', 'S'],
          ['Mẹ giúp An lau khô sách.', 'Đ'],
          ['An giấu chuyện sách bị ướt.', 'S'],
          ['Cô thủ thư khen An thật thà.', 'Đ'],
        ],
        tagged: [
          'Về nhà, {An|sv} {đọc|hd} {truyện|sv} say sưa.',
          '{Mẹ|sv} {giúp|hd} {An|sv} {lau|hd} khô {sách|sv}, rồi {lấy|hd} mấy {quyển sách|sv} {dày|dd} {đè|hd} lên cho {bìa|sv} {phẳng|dd} lại.',
          '{An|sv} {gật đầu|hd}.',
        ],
        types: [
          ['Cô thủ thư là người trông coi thư viện.', 'gioithieu'],
          ['An mượn một quyển truyện.', 'hoatdong'],
          ['An rất thật thà.', 'dacdiem'],
        ],
        moral: 'Khi làm sai, em hãy thật thà nhận lỗi.',
      },
      nuacuctay: {
        title: 'Nửa cục tẩy',
        theme: 'Đi học vui sao',
        text: 'Giờ Tiếng Việt, cả lớp đang tập viết chữ hoa. Hà viết sai một nét nên lục cặp tìm cục tẩy. Nhưng tìm mãi chẳng thấy đâu. Hà lo quá, mắt đỏ hoe.\nTuấn ngồi bên cạnh thấy vậy. Cậu chỉ có một cục tẩy nhỏ. Tuấn nghĩ một lát rồi bẻ cục tẩy làm đôi. Cậu đưa cho Hà một nửa và thì thầm: “Hà dùng đi, tớ còn một nửa đây.”\nHà cảm ơn Tuấn rồi tẩy nét sai thật nhẹ, trang vở lại sạch sẽ. Cuối giờ, Hà tìm thấy cục tẩy của mình dưới gầm bàn. Hà muốn trả lại nửa cục tẩy, nhưng Tuấn cười: “Hà cứ giữ đi, để dành khi cần.” Từ hôm ấy, hai bạn càng thân nhau hơn.',
        qs: [
          ['Giờ Tiếng Việt, cả lớp đang làm gì?', 'Tập viết chữ hoa', ['Đọc truyện', 'Hát một bài hát', 'Làm bài toán']],
          ['Tuấn đã làm gì với cục tẩy của mình?', 'Bẻ đôi, cho Hà một nửa', ['Cho Hà cả cục tẩy', 'Cất vào cặp sách', 'Đưa cho cô giáo']],
          ['Cuối giờ, Hà tìm thấy cục tẩy của mình ở đâu?', 'Dưới gầm bàn', ['Trong hộp bút', 'Trong cặp sách', 'Trên bàn cô giáo']],
          ['Vì sao Hà lo quá, mắt đỏ hoe?', 'Vì viết sai mà không có tẩy', ['Vì bị bạn trêu', 'Vì bị cô giáo nhắc nhở trước lớp', 'Vì làm mất quyển vở']],
          ['Bạn Tuấn là người thế nào?', 'Tốt bụng, biết giúp bạn', ['Chỉ biết nghĩ cho mình', 'Hay nói chuyện riêng', 'Nghịch ngợm, hay trêu bạn']],
        ],
        tf: [
          ['Tuấn có hai cục tẩy.', 'S'],
          ['Tuấn bẻ cục tẩy làm đôi.', 'Đ'],
          ['Hà quên cảm ơn Tuấn.', 'S'],
          ['Cuối giờ, Hà tìm thấy cục tẩy của mình.', 'Đ'],
          ['Từ hôm ấy, hai bạn càng thân nhau hơn.', 'Đ'],
        ],
        tagged: [
          '{Hà|sv} {viết|hd} sai một {nét|sv} nên {lục|hd} {cặp|sv} {tìm|hd} {cục tẩy|sv}.',
          '{Tuấn|sv} {nghĩ|hd} một lát rồi {bẻ|hd} {cục tẩy|sv} làm đôi.',
          '{Hà|sv} {cảm ơn|hd} {Tuấn|sv} rồi {tẩy|hd} {nét|sv} sai thật {nhẹ|dd}, {trang vở|sv} lại {sạch sẽ|dd}.',
        ],
        types: [
          ['Tuấn là bạn ngồi cạnh Hà.', 'gioithieu'],
          ['Tuấn bẻ cục tẩy làm đôi.', 'hoatdong'],
          ['Bạn Tuấn rất tốt bụng.', 'dacdiem'],
        ],
        moral: 'Bạn bè biết chia sẻ, giúp đỡ nhau sẽ càng thêm thân.',
      },

      // ================= Niềm vui tuổi thơ =================
      thuyengiay: {
        title: 'Thuyền giấy sau mưa',
        theme: 'Niềm vui tuổi thơ',
        text: 'Cơn mưa rào vừa tạnh. Nước mưa chảy thành một dòng nhỏ dọc theo con ngõ. Huy rủ Ngọc gấp thuyền giấy để thả.\nHuy lấy tờ giấy màu đỏ, Ngọc chọn tờ giấy màu vàng. Hai bạn gấp cẩn thận từng nếp. Chẳng mấy chốc, hai chiếc thuyền xinh xắn đã xong. Ngọc còn vẽ lên thuyền của mình một ông mặt trời đang cười.\nHai bạn đặt thuyền xuống dòng nước. Những chiếc thuyền trôi bồng bềnh, lắc lư như đang nhảy múa. Thuyền của Huy mắc vào một hòn sỏi. Ngọc vội lấy que nhỏ gỡ ra giúp bạn. Hai chiếc thuyền lại cùng nhau trôi đi. Huy và Ngọc vỗ tay reo hò, tiếng cười vang cả con ngõ.',
        qs: [
          ['Huy rủ Ngọc làm gì?', 'Gấp thuyền giấy để thả', ['Đi tắm mưa', 'Chơi nhảy dây', 'Ra đê thả diều cùng nhau']],
          ['Ngọc chọn tờ giấy màu gì?', 'Màu vàng', ['Màu đỏ', 'Màu xanh', 'Màu trắng']],
          ['Thuyền của Huy bị mắc vào đâu?', 'Một hòn sỏi', ['Một cành cây', 'Một chiếc lá', 'Bánh xe đạp']],
          ['Vì sao Huy và Ngọc vỗ tay reo hò?', 'Vì thuyền lại trôi tiếp', ['Vì trời lại mưa to', 'Vì thuyền bị chìm', 'Vì được mẹ cho kẹo']],
          ['Câu chuyện cho em thấy điều gì?', 'Bạn bè chơi vui, biết giúp nhau', ['Không nên chơi với bạn', 'Thuyền giấy rất dễ hỏng', 'Trời mưa thì buồn lắm']],
        ],
        tf: [
          ['Hai bạn thả thuyền khi trời đang mưa to.', 'S'],
          ['Huy gấp thuyền bằng tờ giấy màu đỏ.', 'Đ'],
          ['Ngọc vẽ một ông mặt trời lên thuyền.', 'Đ'],
          ['Thuyền của Ngọc bị mắc vào hòn sỏi.', 'S'],
        ],
        tagged: [
          '{Huy|sv} {lấy|hd} {tờ giấy|sv} màu {đỏ|dd}, {Ngọc|sv} {chọn|hd} {tờ giấy|sv} màu {vàng|dd}.',
          'Hai {bạn|sv} {gấp|hd} {cẩn thận|dd} từng nếp.',
          '{Ngọc|sv} vội {lấy|hd} {que|sv} {nhỏ|dd} {gỡ|hd} ra {giúp|hd} {bạn|sv}.',
        ],
        types: [
          ['Ngọc là bạn của Huy.', 'gioithieu'],
          ['Hai bạn đặt thuyền xuống dòng nước.', 'hoatdong'],
          ['Hai chiếc thuyền giấy rất xinh xắn.', 'dacdiem'],
        ],
        moral: 'Chơi cùng bạn và biết giúp nhau thì niềm vui sẽ nhân đôi.',
      },
      meomuop: {
        title: 'Mướp trốn ở đâu?',
        theme: 'Niềm vui tuổi thơ',
        text: 'Nhà Linh có một chú mèo tên là Mướp. Mướp có bộ lông màu tro, đôi mắt tròn xoe như hai hòn bi. Chiều nào Mướp cũng ra cổng đón Linh đi học về.\nMột buổi chiều, Linh về đến nhà mà không thấy Mướp đâu. Linh gọi khắp sân, tìm cả trong vườn. Linh lo đến mức suýt khóc. Bố bảo: “Con thử tìm ở những chỗ ấm áp xem.”\nLinh chạy vào nhà, nhìn xuống gầm cầu thang. A, Mướp đang nằm cuộn tròn trong chiếc hộp giày cũ, ngủ say sưa. Linh ôm Mướp vào lòng. Mướp dụi đầu vào tay Linh, kêu “meo meo” như xin lỗi. Linh lót cho Mướp một chiếc khăn mềm để chú ngủ cho ấm.',
        qs: [
          ['Chú mèo nhà Linh tên là gì?', 'Mướp', ['Mun', 'Miu', 'Vàng']],
          ['Đôi mắt của Mướp được so sánh với gì?', 'Hai hòn bi', ['Hai ngôi sao', 'Hai hạt nhãn', 'Hai cái cúc áo']],
          ['Linh tìm thấy Mướp ở đâu?', 'Trong hộp giày cũ', ['Ngoài vườn', 'Trên mái nhà hàng xóm', 'Trong chiếc rổ ở bếp']],
          ['Vì sao Linh lo đến mức suýt khóc?', 'Vì không thấy Mướp đâu', ['Vì bị điểm kém', 'Vì Mướp cào Linh', 'Vì Linh bị ngã']],
          ['Qua bài đọc, em thấy Linh thế nào với Mướp?', 'Rất yêu thương Mướp', ['Không thích Mướp', 'Hay trêu chọc Mướp', 'Chẳng quan tâm đến Mướp']],
        ],
        tf: [
          ['Mướp có bộ lông màu tro.', 'Đ'],
          ['Chiều nào Mướp cũng ra cổng đón Linh.', 'Đ'],
          ['Mẹ bảo Linh tìm ở những chỗ ấm áp.', 'S'],
          ['Linh tìm thấy Mướp ngoài vườn.', 'S'],
        ],
        tagged: [
          '{Linh|sv} {gọi|hd} khắp {sân|sv}, {tìm|hd} cả trong {vườn|sv}.',
          '{Linh|sv} {chạy|hd} vào {nhà|sv}, {nhìn|hd} xuống {gầm cầu thang|sv}.',
          '{Linh|sv} {lót|hd} cho {Mướp|sv} một {chiếc khăn|sv} {mềm|dd} để chú {ngủ|hd} cho {ấm|dd}.',
        ],
        types: [
          ['Mướp là chú mèo nhà Linh.', 'gioithieu'],
          ['Linh ôm Mướp vào lòng.', 'hoatdong'],
          ['Đôi mắt Mướp tròn xoe.', 'dacdiem'],
        ],
        moral: 'Em hãy yêu thương và chăm sóc con vật nuôi trong nhà.',
      },
      chongchong: {
        title: 'Chiếc chong chóng giấy',
        theme: 'Niềm vui tuổi thơ',
        text: 'Chủ nhật, Quân và Long ngồi dưới gốc cây nhãn làm chong chóng. Hai bạn dùng giấy lịch cũ, một chiếc que tre và một cái ghim nhỏ.\nLong cắt tờ giấy thành hình vuông. Quân gấp bốn góc vào giữa rồi ghim vào đầu que. Chiếc chong chóng đầu tiên quay chậm và hay bị kẹt. Hai bạn nới cái ghim ra một chút. Thế là chong chóng quay tít.\nQuân cầm chong chóng chạy ra bãi cỏ. Gió thổi mát rượi. Chiếc chong chóng quay vù vù, các cánh giấy xanh đỏ trông như một bông hoa nhiều màu. Long cũng chạy theo, cười khanh khách. Hôm ấy, hai bạn làm thêm năm chiếc chong chóng nữa để tặng các em nhỏ trong xóm.',
        qs: [
          ['Quân và Long làm chong chóng ở đâu?', 'Dưới gốc cây nhãn', ['Trong lớp học', 'Ngoài bờ sông', 'Trên sân thượng']],
          ['Hai bạn làm chong chóng bằng giấy gì?', 'Giấy lịch cũ', ['Giấy báo', 'Giấy màu mới', 'Giấy gói quà']],
          ['Chiếc chong chóng đầu tiên thế nào?', 'Quay chậm và hay bị kẹt', ['Quay tít ngay từ lần đầu', 'Bị gió thổi bay mất', 'Bị rách cánh']],
          ['Vì sao chong chóng quay tít?', 'Vì hai bạn nới ghim ra', ['Vì đổi que tre mới', 'Vì dùng giấy dày hơn', 'Vì mẹ làm giúp']],
          ['Việc hai bạn làm thêm chong chóng cho thấy điều gì?', 'Hai bạn thích chia sẻ niềm vui', ['Hai bạn muốn bán chong chóng', 'Hai bạn không thích chơi', 'Hai bạn thích giữ đồ cho mình']],
        ],
        tf: [
          ['Quân và Long làm chong chóng vào chủ nhật.', 'Đ'],
          ['Chiếc chong chóng đầu tiên quay tít ngay.', 'S'],
          ['Quân cầm chong chóng chạy ra bãi cỏ.', 'Đ'],
          ['Hai bạn giữ tất cả chong chóng để chơi.', 'S'],
        ],
        tagged: [
          'Hai {bạn|sv} {dùng|hd} {giấy lịch|sv} {cũ|dd}, một {chiếc que tre|sv} và một {cái ghim|sv} {nhỏ|dd}.',
          '{Long|sv} {cắt|hd} {tờ giấy|sv} thành hình vuông.',
          '{Quân|sv} {cầm|hd} {chong chóng|sv} {chạy|hd} ra {bãi cỏ|sv}.',
        ],
        types: [
          ['Long là bạn thân của Quân.', 'gioithieu'],
          ['Long cắt giấy thành hình vuông.', 'hoatdong'],
          ['Những cánh chong chóng xanh đỏ rực rỡ.', 'dacdiem'],
        ],
        moral: 'Tự tay làm đồ chơi và chia sẻ cùng mọi người thật vui.',
      },
      nhayday: {
        title: 'Cùng chơi nhảy dây',
        theme: 'Niềm vui tuổi thơ',
        text: 'Chiều nào sân nhỏ đầu xóm cũng rộn ràng tiếng cười. Trang, Thư và các bạn mang ra một sợi dây dài để chơi nhảy dây. Hai bạn quay dây, các bạn khác lần lượt nhảy vào.\nVy mới chuyển đến xóm. Vy đứng nép bên gốc cây nhìn các bạn chơi. Trang chạy lại hỏi: “Vy chơi cùng chúng mình nhé!” Vy đỏ mặt: “Tớ chưa biết nhảy.”\nTrang nắm tay Vy, chỉ cho bạn cách đếm nhịp rồi bật nhảy. Lúc đầu, Vy vướng dây mấy lần. Các bạn không ai cười chê, còn hô to: “Cố lên, Vy ơi!” Đến lần thứ năm, Vy nhảy qua được mười cái liền. Cả nhóm vỗ tay reo vui. Vy cười rạng rỡ, thấy mình như đã ở xóm này từ lâu.',
        qs: [
          ['Các bạn nhỏ chơi trò gì?', 'Nhảy dây', ['Đá cầu', 'Trốn tìm', 'Kéo co']],
          ['Ai chạy lại rủ Vy cùng chơi?', 'Bạn Trang', ['Bạn Thư', 'Mẹ của Vy', 'Cô giáo']],
          ['Đến lần thứ mấy, Vy nhảy qua được mười cái liền?', 'Lần thứ năm', ['Lần thứ nhất', 'Lần thứ hai', 'Lần thứ mười']],
          ['Vì sao lúc đầu Vy chỉ đứng nhìn các bạn chơi?', 'Vì Vy mới đến, chưa biết nhảy', ['Vì Vy bị đau chân', 'Vì Vy không thích các bạn', 'Vì mẹ không cho Vy ra ngoài chơi']],
          ['Các bạn trong xóm là những người thế nào?', 'Thân thiện, biết giúp bạn mới', ['Hay cười chê bạn', 'Chỉ thích chơi một mình', 'Không cho bạn mới chơi cùng']],
        ],
        tf: [
          ['Vy mới chuyển đến xóm.', 'Đ'],
          ['Các bạn cười chê khi Vy vướng dây.', 'S'],
          ['Trang chỉ cho Vy cách đếm nhịp.', 'Đ'],
          ['Vy nhảy giỏi ngay từ lần đầu.', 'S'],
        ],
        tagged: [
          '{Trang|sv}, {Thư|sv} và các {bạn|sv} {mang|hd} ra một {sợi dây|sv} {dài|dd} để {chơi|hd} nhảy dây.',
          '{Vy|sv} {đứng|hd} nép bên {gốc cây|sv} {nhìn|hd} các bạn {chơi|hd}.',
          '{Vy|sv} {cười|hd} {rạng rỡ|dd}, thấy mình như đã ở {xóm|sv} này từ lâu.',
        ],
        types: [
          ['Vy là bạn mới trong xóm.', 'gioithieu'],
          ['Trang chỉ cho Vy cách nhảy dây.', 'hoatdong'],
          ['Các bạn trong xóm rất thân thiện.', 'dacdiem'],
        ],
        moral: 'Em hãy vui vẻ rủ bạn mới cùng chơi và giúp đỡ bạn.',
      },

      // ================= Mái ấm gia đình =================
      comchieumua: {
        title: 'Bữa cơm chiều mưa',
        theme: 'Mái ấm gia đình',
        text: 'Chiều nay trời mưa to, bố mẹ đi làm về muộn. Phương bảo bà: “Bà ơi, hôm nay cháu với bà nấu cơm nhé!”\nBà dạy Phương vo gạo. Phương đảo nhẹ tay, chắt nước đục ra, làm như thế hai lần. Bà cắm nồi cơm điện, còn Phương ngồi nhặt rau muống. Cô bé ngắt từng ngọn rau non, xếp gọn vào rổ. Xong việc, Phương lau bàn và bày bát đũa cho cả nhà.\nBố mẹ về đến nơi, quần áo hơi ướt. Thấy mâm cơm nóng hổi, mẹ ngạc nhiên hỏi: “Ai nấu cơm thế?” Bà cười: “Cháu Phương phụ bà đấy.” Bố xoa đầu Phương. Bữa cơm hôm ấy, ai cũng thấy ngon hơn mọi ngày.',
        qs: [
          ['Vì sao chiều nay bố mẹ về muộn?', 'Vì trời mưa to', ['Vì xe bị hỏng', 'Vì đi chợ mua đồ', 'Vì đi đón Phương']],
          ['Bà dạy Phương làm việc gì?', 'Vo gạo', ['Rửa bát', 'Quét nhà', 'Rán trứng']],
          ['Phương nhặt loại rau gì?', 'Rau muống', ['Rau cải', 'Rau ngót', 'Rau dền']],
          ['Vì sao mẹ ngạc nhiên?', 'Vì thấy mâm cơm đã dọn sẵn', ['Vì nhà không có ai', 'Vì Phương đang ngủ say trên giường', 'Vì bà đi vắng']],
          ['Câu chuyện muốn nói điều gì?', 'Giúp việc nhà làm cả nhà vui', ['Nấu cơm chỉ là việc của bà', 'Trẻ em không cần giúp bố mẹ', 'Trời mưa thì không ăn cơm']],
        ],
        tf: [
          ['Phương rủ bà cùng nấu cơm.', 'Đ'],
          ['Phương tự cắm nồi cơm điện.', 'S'],
          ['Phương lau bàn và bày bát đũa.', 'Đ'],
          ['Khi về, quần áo của bố mẹ khô ráo.', 'S'],
          ['Bố xoa đầu Phương.', 'Đ'],
        ],
        tagged: [
          'Cô bé {ngắt|hd} từng {ngọn rau|sv} {non|dd}, {xếp|hd} {gọn|dd} vào {rổ|sv}.',
          'Xong việc, {Phương|sv} {lau|hd} {bàn|sv} và {bày|hd} {bát đũa|sv} cho {cả nhà|sv}.',
          '{Bố|sv} {xoa|hd} {đầu|sv} {Phương|sv}.',
        ],
        types: [
          ['Phương là cháu của bà.', 'gioithieu'],
          ['Phương nhặt rau muống.', 'hoatdong'],
          ['Mâm cơm nóng hổi.', 'dacdiem'],
        ],
        moral: 'Em hãy làm những việc vừa sức để giúp đỡ gia đình.',
      },
      kinhcuaba: {
        title: 'Cặp kính của bà',
        theme: 'Mái ấm gia đình',
        text: 'Bà nội của Ngân đã già, mắt bà nhìn không còn rõ. Mỗi khi đọc báo hay khâu áo, bà đều phải đeo kính.\nSáng chủ nhật, bà tìm cặp kính mãi không thấy. Bà lật gối, mở ngăn kéo, nhìn cả lên nóc tủ. Ngân cũng đi tìm giúp bà. Cô bé nhìn dưới gầm bàn, trong giỏ len, rồi chạy ra cả hiên nhà. Bỗng Ngân bật cười khúc khích: “Bà ơi, kính ở trên đầu bà đây ạ!” Bà sờ lên tóc rồi cũng cười theo.\nChiều hôm ấy, Ngân làm tặng bà một chiếc hộp nhỏ bằng bìa cứng, bên ngoài dán những bông hoa giấy màu đỏ. Ngân dặn: “Bà dùng xong thì cất kính vào đây nhé.” Bà ôm Ngân, khen cháu ngoan và chu đáo.',
        qs: [
          ['Khi nào bà phải đeo kính?', 'Khi đọc báo hay khâu áo', ['Khi đi chợ mua rau quả', 'Khi nấu cơm', 'Khi đi ngủ']],
          ['Cặp kính của bà ở đâu?', 'Ở trên đầu bà', ['Ở dưới gối của bà', 'Trong giỏ len', 'Trên nóc tủ']],
          ['Ngân làm tặng bà vật gì?', 'Một chiếc hộp nhỏ bằng bìa', ['Một cặp kính mới', 'Một chiếc khăn len', 'Một tấm thiệp chúc mừng']],
          ['Vì sao Ngân bật cười khúc khích?', 'Vì kính ở trên đầu bà', ['Vì Ngân được bà cho quà', 'Vì Ngân làm vỡ kính', 'Vì bà kể chuyện vui']],
          ['Việc làm chiếc hộp cho thấy Ngân thế nào?', 'Quan tâm, chu đáo với bà', ['Chỉ thích làm đồ chơi', 'Muốn giấu cặp kính của bà', 'Không thích bà đeo kính']],
        ],
        tf: [
          ['Bà đeo kính khi đọc báo.', 'Đ'],
          ['Ngân tìm thấy kính trong giỏ len.', 'S'],
          ['Chiếc hộp Ngân làm có dán hoa giấy màu đỏ.', 'Đ'],
          ['Bà mắng Ngân vì Ngân cười.', 'S'],
        ],
        tagged: [
          '{Bà|sv} {lật|hd} {gối|sv}, {mở|hd} {ngăn kéo|sv}, {nhìn|hd} cả lên {nóc tủ|sv}.',
          '{Bà|sv} {sờ|hd} lên {tóc|sv} rồi cũng {cười|hd} theo.',
          '{Bà|sv} {ôm|hd} {Ngân|sv}, {khen|hd} {cháu|sv} {ngoan|dd} và {chu đáo|dd}.',
        ],
        types: [
          ['Ngân là cháu nội của bà.', 'gioithieu'],
          ['Ngân tìm kính giúp bà.', 'hoatdong'],
          ['Ngân rất ngoan và chu đáo.', 'dacdiem'],
        ],
        moral: 'Em hãy quan tâm, giúp đỡ ông bà mỗi ngày.',
      },
      concacuati: {
        title: 'Con cá của Tí',
        theme: 'Mái ấm gia đình',
        text: 'Mai có một cậu em trai tên là Tí. Tí mới ba tuổi, má phúng phính, lúc nào cũng thích đi theo chị.\nMột buổi tối, Mai vừa viết xong bài thì chạy đi rửa tay. Lúc quay lại, Mai thấy Tí đang cầm bút màu vẽ nguệch ngoạc lên trang vở. Mai giận lắm, định quát em. Nhưng Tí ngẩng lên, cười toe: “Tí vẽ con cá tặng chị Mai!”\nMai nhìn hình tròn méo mó có cái đuôi nhỏ xíu. Cơn giận của Mai bay đi đâu mất. Mai ngồi xuống, lấy một tờ giấy trắng và cầm tay em: “Tí vẽ vào đây nhé. Vở của chị để chị học bài.” Hai chị em cùng vẽ một bể cá có thật nhiều cá con. Tí thích lắm, cứ ôm cổ chị mãi.',
        qs: [
          ['Em trai của Mai tên là gì?', 'Tí', ['Tèo', 'Bin', 'Cún']],
          ['Lúc Mai đi rửa tay, Tí đã vẽ lên đâu?', 'Lên trang vở của chị', ['Lên bức tường phòng khách', 'Lên tờ giấy trắng', 'Lên mặt bàn']],
          ['Tí nói vẽ con gì tặng chị?', 'Con cá', ['Con mèo', 'Con gà', 'Con chim']],
          ['Vì sao cơn giận của Mai bay đi đâu mất?', 'Vì Tí vẽ để tặng chị', ['Vì mẹ đã mắng Tí', 'Vì vở không bị bẩn', 'Vì Mai muốn đi ngủ']],
          ['Câu chuyện khuyên em điều gì?', 'Nhường nhịn, yêu thương em nhỏ', ['Nên quát em khi em sai', 'Không cho em chơi cùng', 'Giấu hết bút màu đi']],
        ],
        tf: [
          ['Tí mới ba tuổi.', 'Đ'],
          ['Tí vẽ con mèo tặng chị.', 'S'],
          ['Mai đưa cho Tí một tờ giấy trắng để vẽ.', 'Đ'],
          ['Hai chị em cùng vẽ một bể cá.', 'Đ'],
          ['Tí không thích vẽ cùng chị.', 'S'],
        ],
        tagged: [
          '{Tí|sv} mới ba tuổi, {má|sv} {phúng phính|dd}, lúc nào cũng thích {đi theo|hd} {chị|sv}.',
          '{Mai|sv} {nhìn|hd} {hình tròn|sv} {méo mó|dd} có {cái đuôi|sv} {nhỏ xíu|dd}.',
          'Hai {chị em|sv} cùng {vẽ|hd} một {bể cá|sv} có thật nhiều {cá con|sv}.',
        ],
        types: [
          ['Tí là em trai của Mai.', 'gioithieu'],
          ['Hai chị em cùng vẽ một bể cá.', 'hoatdong'],
          ['Má của Tí phúng phính.', 'dacdiem'],
        ],
        moral: 'Anh chị em trong nhà phải biết yêu thương, nhường nhịn nhau.',
      },
      tapxedap: {
        title: 'Tập đi xe đạp',
        theme: 'Mái ấm gia đình',
        text: 'Đức được bố mua cho một chiếc xe đạp nhỏ màu xanh. Chiều nào bố cũng đưa Đức ra sân vận động gần nhà để tập xe.\nLúc đầu, bố giữ chặt yên xe cho Đức đạp. Chiếc xe cứ lảo đảo, nghiêng bên này, ngả bên kia. Có lần Đức ngã, đầu gối bị trầy. Đức mếu máo muốn thôi. Bố phủi bụi cho con và nói: “Ai tập xe cũng ngã vài lần. Con nhìn thẳng về phía trước và đạp đều chân nhé.”\nĐức lại leo lên xe. Bố chạy theo bên cạnh. Được một lúc, Đức ngoảnh lại thì thấy bố đã đứng ở xa từ lúc nào. Thì ra cậu đã tự đạp được rồi! Đức reo lên sung sướng. Bố giơ ngón tay cái khen con.',
        qs: [
          ['Chiếc xe đạp của Đức màu gì?', 'Màu xanh', ['Màu đỏ', 'Màu vàng', 'Màu đen']],
          ['Bố đưa Đức đi tập xe ở đâu?', 'Sân vận động gần nhà', ['Sân trường', 'Công viên', 'Ngoài đường lớn đông xe']],
          ['Bố dặn Đức điều gì khi tập xe?', 'Nhìn thẳng phía trước, đạp đều chân', ['Nhìn xuống bánh xe', 'Đạp thật nhanh lên', 'Nhắm mắt lại rồi đạp thật nhanh']],
          ['Vì sao Đức reo lên sung sướng?', 'Vì Đức đã tự đạp được xe', ['Vì bố mua xe mới', 'Vì đầu gối hết đau', 'Vì được đi chơi công viên']],
          ['Câu chuyện khuyên em điều gì?', 'Bị ngã thì đứng dậy tập tiếp', ['Ngã một lần thì thôi tập', 'Chỉ nên đi xe ba bánh', 'Tập xe đạp không bao giờ ngã']],
        ],
        tf: [
          ['Bố đưa Đức đi tập xe vào buổi sáng.', 'S'],
          ['Có lần Đức bị ngã, trầy đầu gối.', 'Đ'],
          ['Khi bị ngã, Đức mếu máo muốn thôi tập.', 'Đ'],
          ['Cuối cùng, Đức vẫn chưa tự đạp được.', 'S'],
          ['Bố giơ ngón tay cái khen Đức.', 'Đ'],
        ],
        tagged: [
          '{Đức|sv} được {bố|sv} {mua|hd} cho một {chiếc xe đạp|sv} {nhỏ|dd} màu {xanh|dd}.',
          '{Đức|sv} lại {leo|hd} lên {xe|sv}.',
          '{Bố|sv} {giơ|hd} {ngón tay cái|sv} {khen|hd} con.',
        ],
        types: [
          ['Chiếc xe đạp là món quà bố mua cho Đức.', 'gioithieu'],
          ['Bố chạy theo bên cạnh Đức.', 'hoatdong'],
          ['Đức rất kiên trì.', 'dacdiem'],
        ],
        moral: 'Bố mẹ luôn ở bên, động viên em vượt qua khó khăn.',
      },
    },

    // Đoạn văn ngắn để sắp xếp câu (đề "Viết 3–5 câu ..."); sents đã theo đúng thứ tự
    paras: {
      banthan: { topic: 'Viết 4–5 câu giới thiệu về bản thân em.', sents: [
        'Em tên là Ngọc Anh, năm nay em bảy tuổi.',
        'Em đang học lớp 2A ở Trường Tiểu học Kim Đồng.',
        'Ở lớp, em thích nhất là giờ Tiếng Việt vì được đọc nhiều truyện hay.',
        'Còn ở nhà, em thích vẽ tranh và chơi với em gái.',
        'Em mong năm nay mình sẽ học thật giỏi để bố mẹ vui lòng.',
      ] },
      viecnha: { topic: 'Viết 4–5 câu kể về một việc em đã làm ở nhà.', sents: [
        'Chủ nhật vừa rồi, em giúp mẹ lau nhà.',
        'Đầu tiên, em nhặt hết đồ chơi trên sàn cất vào hộp.',
        'Sau đó, em cầm cây lau nhà lau từ trong phòng ra ngoài cửa.',
        'Cuối cùng, em rửa sạch cây lau nhà rồi đem phơi.',
        'Nhìn sàn nhà sạch bóng, em thấy rất vui.',
      ] },
      hopbut: { topic: 'Viết 4–5 câu tả một đồ dùng học tập của em.', sents: [
        'Đồ dùng học tập em yêu thích nhất là chiếc hộp bút.',
        'Hộp bút làm bằng nhựa, hình chữ nhật, màu xanh da trời.',
        'Trên nắp hộp có in hình chú gấu trúc đang ôm cây tre.',
        'Mở nắp ra, bên trong có bút chì, thước kẻ và cục tẩy.',
        'Em luôn giữ gìn hộp bút cẩn thận vì đó là quà của mẹ.',
      ] },
      gaubong: { topic: 'Viết 4–5 câu tả một đồ chơi em yêu thích.', sents: [
        'Em có một chú gấu bông tên là Mật Ong.',
        'Chú gấu có bộ lông màu nâu, mềm và mượt như nhung.',
        'Ban ngày, em đặt gấu ngồi ngay ngắn trên bàn học.',
        'Buổi tối, em ôm gấu vào lòng rồi đi ngủ.',
        'Em rất yêu chú gấu bông của mình.',
      ] },
      nguoithan: { topic: 'Viết 4–5 câu kể về một người thân của em.', sents: [
        'Người em yêu quý nhất là ông ngoại.',
        'Năm nay ông đã bảy mươi tuổi, tóc ông bạc trắng.',
        'Buổi sáng, ông dậy sớm tập thể dục và tưới cây ngoài vườn.',
        'Buổi tối, ông thường kể chuyện cổ tích cho em nghe.',
        'Em mong ông luôn mạnh khỏe để ở bên em thật lâu.',
      ] },
      cogiao: { topic: 'Viết 4–5 câu kể về thầy giáo hoặc cô giáo của em.', sents: [
        'Cô giáo chủ nhiệm lớp em là cô Thu.',
        'Cô có mái tóc dài và giọng nói rất dịu dàng.',
        'Trong giờ học, cô kiên nhẫn chỉ cho chúng em từng nét chữ.',
        'Đến giờ ra chơi, cô lại trò chuyện, hỏi han chúng em.',
        'Em rất yêu quý cô và cố gắng học thật chăm.',
      ] },
      giorachoi: { topic: 'Viết 4–5 câu kể về một giờ ra chơi ở trường em.', sents: [
        'Tiếng trống ra chơi vừa vang lên, chúng em ùa ra sân.',
        'Các bạn nam rủ nhau đá cầu dưới gốc cây bàng.',
        'Còn các bạn nữ thì chơi nhảy dây ở góc sân.',
        'Hết giờ ra chơi, chúng em xếp hàng ngay ngắn vào lớp.',
        'Giờ ra chơi giúp em thấy thật vui và khỏe khoắn.',
      ] },
      choivoiban: { topic: 'Viết 4–5 câu kể về một hoạt động em làm cùng bạn.', sents: [
        'Chiều thứ bảy, em và bạn Tùng cùng nhau làm một chiếc diều.',
        'Đầu tiên, hai đứa dùng nan tre buộc thành khung diều.',
        'Sau đó, chúng em dán giấy màu lên khung và làm đuôi diều.',
        'Cuối cùng, chúng em mang diều ra bãi cỏ để thả.',
        'Nhìn cánh diều bay cao, em và Tùng vui sướng reo hò.',
      ] },
      convat: { topic: 'Viết 4–5 câu tả một con vật nuôi trong nhà em.', sents: [
        'Nhà em nuôi một chú chó tên là Vàng.',
        'Vàng có bộ lông màu vàng óng và cái đuôi dài.',
        'Mỗi sáng, Vàng chạy theo tiễn em ra tận cổng.',
        'Chiều về, chú vẫy đuôi mừng rỡ đón em.',
        'Em rất quý Vàng vì chú vừa ngoan vừa khôn.',
      ] },
      camon: { topic: 'Viết 4–5 câu cảm ơn một người đã giúp đỡ em.', sents: [
        'Hôm qua, em bị ngã ở sân trường, đầu gối bị trầy.',
        'Cô Hạnh ở phòng y tế đã rửa vết thương và dán băng cho em.',
        'Cô còn nhẹ nhàng dỗ dành nên em không khóc nữa.',
        'Em xin cảm ơn cô rất nhiều ạ!',
      ] },
      tinnhan: { topic: 'Viết tin nhắn cho mẹ khi em sang nhà bạn làm bài tập.', sents: [
        'Mẹ ơi, chiều nay bạn Hà rủ con sang nhà bạn ấy làm bài tập.',
        'Trước khi đi, con đã quét nhà và cho mèo ăn rồi ạ.',
        'Làm bài xong, con sẽ về trước năm giờ chiều.',
        'Mẹ đừng lo cho con nhé!',
      ] },
      dichoi: { topic: 'Viết 4–5 câu kể về một buổi đi chơi cùng gia đình.', sents: [
        'Chủ nhật tuần trước, cả nhà em đi chơi công viên.',
        'Buổi sáng, cả nhà em đạp xe vòng quanh hồ.',
        'Buổi trưa, mẹ trải tấm bạt dưới gốc cây để cả nhà ăn bánh mì.',
        'Buổi chiều, bố dẫn hai chị em đi xem vườn thú.',
        'Em thấy chuyến đi chơi hôm ấy thật vui và đáng nhớ.',
      ] },
    },

    // Đoạn chính tả nghe – viết (2–3 câu); traps: chữ dễ viết sai có trong đoạn
    dictation: [
      { text: 'Sáng sớm, sương còn đọng trên những chiếc lá xanh. Em đeo cặp sách, chào mẹ rồi chạy nhanh đến trường. Tiếng chim hót líu lo trên cành.', traps: ['sương', 'sớm', 'trường', 'líu lo'] },
      { text: 'Tiếng trống trường giục giã vang lên. Chúng em xếp hàng ngay ngắn trước cửa lớp. Cô giáo mỉm cười chào cả lớp.', traps: ['trống', 'giục giã', 'xếp hàng', 'ngay ngắn'] },
      { text: 'Thư viện trường em có nhiều giá sách cao. Em thích nhất những cuốn truyện tranh có hình vẽ rực rỡ. Đọc xong, em xếp sách lại thật gọn gàng.', traps: ['giá sách', 'truyện', 'rực rỡ', 'gọn gàng'] },
      { text: 'Chiều chiều, lũ trẻ trong xóm rủ nhau ra đê thả diều. Những cánh diều no gió bay lượn trên nền trời xanh. Tiếng sáo diều vi vu nghe thật vui tai.', traps: ['trẻ', 'rủ', 'no gió', 'sáo'] },
      { text: 'Chú mèo nhà em có bộ lông mượt như nhung. Mỗi khi em đi học về, chú lại chạy ra cửa, dụi đầu vào chân em.', traps: ['lông', 'nhung', 'chạy', 'dụi'] },
      { text: 'Bữa cơm tối, cả nhà em quây quần bên mâm cơm. Mẹ nấu canh cua, bố rán cá giòn. Em xới cơm mời ông bà trước.', traps: ['quây quần', 'rán', 'giòn', 'xới'] },
      { text: 'Bà em năm nay đã ngoài bảy mươi tuổi. Tối nào bà cũng kể chuyện cổ tích cho em nghe. Giọng bà ấm áp, dịu dàng.', traps: ['kể', 'chuyện', 'cổ tích', 'dịu dàng'] },
      { text: 'Năm nay em đã lên lớp 2. Em tự gấp chăn màn, tự chuẩn bị sách vở mỗi sáng. Mẹ bảo em đã lớn thật rồi.', traps: ['chăn màn', 'chuẩn bị', 'sách vở', 'lớn'] },
      { text: 'Sân trường em có hai cây bàng già. Tán lá xòe rộng như những chiếc ô khổng lồ. Giờ ra chơi, chúng em thường ngồi dưới gốc cây đọc truyện.', traps: ['xòe', 'rộng', 'khổng lồ', 'gốc'] },
      { text: 'Mùa thu, trời trong xanh và cao vời vợi. Những chùm hoa sữa nở trắng, thơm ngát cả con đường. Lá vàng rơi xào xạc dưới chân em.', traps: ['trong', 'sữa', 'xào xạc', 'rơi'] },
      { text: 'Giờ ra chơi, chúng em chơi trò rồng rắn lên mây. Bạn Tuấn làm đầu rồng, các bạn khác nối đuôi nhau. Ai cũng cười giòn giã.', traps: ['rồng rắn', 'nối đuôi', 'giòn giã'] },
      { text: 'Em gái em mới tập nói. Mỗi sáng, bé bi bô gọi chị rồi giơ hai tay đòi bế. Em thương bé lắm.', traps: ['nói', 'bi bô', 'giơ', 'lắm'] },
    ],
  };
})(window.App);
