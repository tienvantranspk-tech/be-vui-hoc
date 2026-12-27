# Bé Vui Học – Lớp 2

App "vừa học vừa chơi" cho bé lớp 2, bám theo bộ sách **Kết nối tri thức với cuộc sống**:
Toán 2, Tiếng Việt 2 và Tiếng Anh 2 (Global Success), kèm Đảo Lập Trình và Đảo Cờ Vua.
Thiết kế cho máy tính bảng Android (chạm tay), dùng được cả khi xoay ngang lẫn xoay dọc.
Cài được lên màn hình chính như một app thật và chơi được cả khi không có mạng.

## Cách mở app

**Trên máy tính:** nháy đúp vào file `index.html` để mở bằng Chrome hoặc Edge. Lần đầu cần có mạng để tải phông chữ.

**Trên máy tính bảng – thử nhanh qua Wi-Fi (chưa cài được như app):**
1. Trên máy tính, mở PowerShell trong thư mục này rồi chạy: `py -m http.server 5500`
   (nếu Windows hỏi quyền tường lửa thì chọn cho phép ở mạng riêng – *Private*).
2. Chạy `ipconfig` để xem địa chỉ IPv4 của máy tính, ví dụ `192.168.1.5`.
3. Trên máy tính bảng, mở Chrome và vào `http://192.168.1.5:5500`.

**Trên máy tính bảng – cài như app thật:** xem mục [Đưa app lên máy tính bảng](#đưa-app-lên-máy-tính-bảng) bên dưới.

Dữ liệu của bé (sao, xu, thú cưng, sticker, thống kê) được lưu ngay trong trình duyệt của máy đang dùng.
Muốn chuyển sang máy khác thì dùng **Sao lưu dữ liệu** trong Góc phụ huynh.

## Lộ trình

- [x] **Bước 1 – Khung app:** làm quen (tên bé, chọn thú cưng), trang chủ, bản đồ phiêu lưu, màn chơi với 4 dạng câu hỏi
      (chọn đáp án, nhập số, sắp xếp, nối cặp), sao – xu – sticker – huy hiệu, phòng thú cưng, album, góc phụ huynh.
      Toán **Chủ đề 1 và 2** (Bài 1–14) đã chơi được.
- [x] **Bước 2 – Toán học kì 1:** Chủ đề 3–7 (Bài 15–36) – cân đĩa và ki-lô-gam, lít, cộng trừ có nhớ (đặt tính, tính nhẩm),
      điểm – đoạn thẳng – đường gấp khúc – hình tứ giác, đo bằng thước, xem đồng hồ, xem lịch, ôn tập học kì 1.
- [x] **Toán học kì 2:** Chủ đề 8–14 (Bài 37–75) – phép nhân, phép chia, bảng nhân/chia 2 và 5, khối trụ – khối cầu,
      số đến 1000, dm – m – km, tiền Việt Nam, cộng trừ trong phạm vi 1000, biểu đồ tranh, chắc chắn – có thể – không thể.
      → Toán đủ cả năm: 75/75 bài.
- [x] **Bước 3 – Tiếng Việt cả năm:** 35 chặng (mỗi chặng = 1 tuần = 2 bài trong sách, kèm 4 bài ôn tập): bảng chữ cái,
      chính tả theo đúng cặp âm/vần từng bài, từ chỉ sự vật – hoạt động – đặc điểm, kiểu câu, dấu câu, viết hoa tên riêng,
      mở rộng vốn từ theo chủ điểm, đọc hiểu bài ngắn (bài đọc do app tự soạn, không chép sách).
- [x] **Bước 4 – Tiếng Anh cả năm:** 40 chặng cho 16 Unit, 4 Fun time, 4 Review. Mỗi Unit có 2 chặng:
      *Từ mới* (nghe và chọn hình, nhìn hình chọn từ, nghĩa của từ, chữ còn thiếu, âm đầu, xếp chữ thành từ, nối từ với hình)
      và *Mẫu câu* (câu đúng với hình, điền từ, nghe câu chọn hình, sắp xếp câu, hỏi – đáp theo hình như
      “Is she flying a kite? – Yes, she is.”). Từ và câu tiếng Anh được máy đọc bằng giọng Anh (nút 🔊, nút 🐢 để nghe chậm).
- [x] **Bước 5 – Góc phụ huynh nâng cao:** giới hạn thời gian học mỗi ngày (hết giờ hiện màn hình nghỉ ngơi, bố mẹ cho thêm giờ được),
      ôn lại câu sai (nút “🔁 Ôn lại câu sai” ở trang chủ), sao lưu / khôi phục dữ liệu ra tệp.
- [x] **Bước 6 – Đưa lên máy tính bảng:** cài như app thật (PWA) – có biểu tượng riêng, mở toàn màn hình, chơi được khi không có mạng.
- [x] **Nâng cao:** câu nâng cao được **trộn lẫn** với câu cơ bản trong mỗi chặng, chặng **🧠 Thử thách tư duy** ở cuối mỗi chủ đề
      (27 chặng: Toán 14, Tiếng Việt 9, Tiếng Anh 4), chấm riêng câu cơ bản – câu nâng cao
      cho từng môn – xem mục [Mức độ câu hỏi](#mức-độ-câu-hỏi).
- [x] **Bảng đánh giá cho phụ huynh:** 5 thẻ Tổng quan · Theo môn · Tiến bộ · Báo cáo tuần · Cài đặt – so sánh với tuần trước,
      xếp loại từng môn, năng lực – phẩm chất, so với tiến độ ở lớp, gợi ý tuần này, biểu đồ nhiều tuần, lịch học 12 tuần,
      mục tiêu tuần, báo cáo tuần lưu thành ảnh / gửi Zalo – xem mục [Góc phụ huynh](#góc-phụ-huynh).
- [x] **Dạng bài bám sách giáo khoa và vở bài tập** (tháng 10/2026) – xem mục [Các dạng bài](#các-dạng-bài).
- [x] **Đảo Lập Trình, bản đầu** (tháng 11/2026) – Thế giới 1–2, 30 màn, xem mục [Đảo Lập Trình](#đảo-lập-trình).
- [x] **Đảo Lập Trình 3D và ba thế giới mới** (tháng 12/2026) – đảo bay trên mây, thú cưng 3D; Thế giới 3 Quay hướng, 4 Vòng lặp, 5 Bút vẽ (thêm 45 màn, tất cả 75 màn).
- [x] **Đảo Cờ Vua, bản đầu** (tháng 11/2026) – Thế giới 1–2, 15 bài học, xem mục [Đảo Cờ Vua](#đảo-cờ-vua).
- [x] **Đảo Cờ Vua 3D** (tháng 12/2026) – bàn cờ, quân cờ và hòn đảo 3D, hoạt cảnh riêng cho từng quân.
- [x] **Đảo Cờ Vua, Sân đấu** (tháng 12/2026) – 6 trận đấu với thú cưng: ba trận nhỏ và ba ván cờ đầy đủ.
- [x] **Đảo Cờ Vua, Thế giới 3** (tháng 12/2026) – nhập thành, bắt Tốt qua đường, bảo vệ quân, chiếu hết bằng hai Xe.
- [x] **Đảo Cờ Vua, lộ trình đầy đủ** (tháng 12/2026) – thêm bài Tên các ô và 10 thế giới mới, từ đòn chiến thuật tới bậc thầy (thêm 70 bài, tất cả 90 bài).

## Đảo Lập Trình

Mục tiêu chính là rèn **tư duy logic**, không phải học thuộc lệnh. Bé xếp thẻ lệnh rồi bấm Chạy, thú cưng đi theo từng thẻ trên một hòn đảo bay. Có 75 màn trong 5 thế giới:

- **Thế giới 1 – Đi đúng thứ tự (15 màn):** xếp thẻ ⬆️⬇️⬅️➡️ để tới món ăn, nhặt xu trên đường.
- **Thế giới 2 – Thám tử tìm lỗi (15 màn):** chương trình có sẵn bị sai, thừa hoặc thiếu một thẻ; bé tìm ra và sửa.
- **Thế giới 3 – Quay hướng (15 màn):** chỉ có thẻ Tiến, Quay trái, Quay phải. Bé phải nghĩ theo hướng bạn ấy đang nhìn.
- **Thế giới 4 – Vòng lặp (15 màn):** tìm đoạn đường lặp lại, cho vào thẻ 🔁 và chọn số lần. Số ô thẻ có hạn nên phải nhìn ra quy luật.
- **Thế giới 5 – Bút vẽ (15 màn):** mỗi bước đi để lại một nét. Vẽ theo mẫu, đoán bức tranh, sửa bức tranh, cuối cùng là tranh tự do.

Cách chơi và cách tính sao:

- **Các kiểu màn:** tự xếp thẻ · sửa chương trình có lỗi · đoán ô bạn ấy sẽ dừng lại · đoán bức tranh sẽ vẽ ra · vẽ tự do.
- **Dải thẻ:** chạm vào một thẻ rồi chọn thẻ mới để chen vào ngay sau; 🗑️ bỏ thẻ đang chọn. Trong vòng lặp, chạm số màu tím để đổi số lần, chạm ↪ để ra ngoài.
- **Chạy thử không bị trừ gì.** Ba sao dành cho lời giải ít thẻ nhất, không cần gợi ý. Gợi ý chỉ mở sau hai lần chạy chưa được.
- **Không tính vào điểm các môn.** Góc phụ huynh › Theo môn › Lập trình cho biết số màn đúng ngay lần chạy đầu, số lần tự sửa lỗi, số lần dùng gợi ý.
- **Trò chơi không cần máy:** cũng ở thẻ Lập trình, app gợi ý một trò bố mẹ chơi cùng bé, hợp với thế giới bé đang học.
- **Đảo bay 3D:** nút 🎥 đổi giữa **3D → nhìn từ trên cao → 2D** (bố mẹ cũng chọn được ở Góc phụ huynh › Cài đặt). Vuốt để nhìn quanh đảo, thả tay thì đảo tự về góc cũ
  để trái, phải không bị đảo lộn. Máy không vẽ được 3D thì app tự dùng bàn 2D.
- **Hoạt cảnh:** đụng cây thì choáng váng, gặp nước thì rơi tõm rồi rũ lông, hụt mép đảo thì rơi xuống mây và được khinh khí cầu đưa về.
  Chạm vào cây, hoa, cối xay gió, khinh khí cầu để xem chúng động đậy. Máy bật "Giảm chuyển động" thì app bớt hoạt cảnh.
- **Thêm màn mới:** sửa dữ liệu trong `js/subjects/laptrinh.js` (kí hiệu bản đồ và các thẻ ở đầu `js/games/code-core.js`).
  Hình 3D của đảo và thú cưng: `js/games/code3d-mesh.js`; hoạt cảnh và máy quay: `js/games/code3d.js`.

## Đảo Cờ Vua

Học cờ theo kiểu "mỗi bài vài phút": giới thiệu ngắn → luyện ngay → báo đúng / sai tức thì. Mỗi bài khoảng 8 câu,
thú cưng của bé đứng cạnh bàn cờ nói lời dẫn và giải thích khi bé đi sai. Bé đi quân bằng cách chạm quân rồi chạm ô có chấm xanh, hoặc kéo quân.

- **Thế giới 1 – Làm quen quân cờ (9 bài):** tên các quân, bàn cờ lúc bắt đầu, tên các ô (e4, f7…), cách đi của Xe, Tượng, Hậu, Vua, Mã, Tốt (đi 2 ô nước đầu, ăn chéo, phong Hậu), bài ôn tập có trùm cuối.
- **Thế giới 2 – Ăn quân và chiếu tướng (7 bài):** ăn quân, giá trị quân (Tốt 1 · Mã 3 · Tượng 3 · Xe 5 · Hậu 9), tránh ô quân đen đang canh,
  ăn mà không bị ăn lại, chiếu tướng, ba cách thoát chiếu (chạy, ăn, chặn), chiếu hết sau một nước.
- **Thế giới 3 – Sẵn sàng chơi ván thật (5 bài):** ra quân đầu ván, nhập thành, bắt Tốt qua đường, bảo vệ quân, hai Xe leo thang.
- **Thế giới 4 đến 13 (69 bài):** khó dần, bài sau mở khi xong bài trước.

  | Thế giới | Bé học gì |
  |---|---|
  | 4. Đòn chiến thuật (8) | ăn quân có lời, bắt đôi, ghim, xiên, tấn công mở, đánh mất quân bảo vệ |
  | 5. Chiếu hết thật hay (7) | hàng cuối, Hậu có bạn giúp, chiếu hết 4 nước và cách chống, chặn chiếu hết, chiếu hết 2 nước |
  | 6. Tàn cuộc (6) | khi nào hòa, Hậu + Vua, Xe + Vua, Tốt thông chạy đua, Vua dẫn Tốt |
  | 7. Kì thủ nhí (6) | đọc và ghi nước đi, hai cách mở đầu ván, thú cưng định làm gì, hơn quân thì làm gì, thi tốt nghiệp |
  | 8. Đòn phối hợp (7) | thí quân, kéo quân đi chỗ khác, nhốt quân, nước đi êm, đòn 3 và 4 nước |
  | 9. Chiếu hết nâng cao (6) | Mã bịt đường, thí quân để chiếu hết, những đòn nổi tiếng, chiếu hết 3 nước |
  | 10. Chiến lược (7) | Tốt mạnh yếu, cột mở, Xe hàng 7, tiền đồn, Tượng tốt xấu, an toàn của Vua |
  | 11. Khai cuộc (7) | Ý, Tây Ban Nha, Gambit Hậu, chống Sicilia, Pháp và Caro-Kann, bẫy khai cuộc |
  | 12. Tàn cuộc khó (8) | hai Vua đối mặt, cầm hòa, Xe, Tốt xuyên phá, hai Tượng, Tượng + Mã |
  | 13. Bậc thầy (7) | tính trong đầu, các ván của Morphy, Anderssen, Réti, Lasker, Carlsen, thi lấy đai |

  Học hết là có **kiến thức** của người chơi giỏi. Muốn đạt đẳng cấp kiện tướng thật, bé cần nhiều năm đấu với người và có thầy dạy.
- **Sân đấu – Đấu với thú cưng (6 trận):** bé cầm quân trắng, thú cưng cầm quân đen. Trận mở theo bài đã học, không chặn các bài khác.
  - *Tốt đấu Tốt* (sau bài "Tốt tiến lên"): ai đưa được một Tốt tới hàng cuối trước thì thắng.
  - *Trận ăn quân* (sau bài "Đừng để bị ăn"): mỗi bên vài quân, sau 15 lượt ai ăn được nhiều điểm hơn thì thắng.
  - *Hậu và Vua đấu với Vua* (sau bài "Chiếu hết"): chiếu hết trong 30 nước.
  - *Ba ván cờ đầy đủ* (sau khi xong Thế giới 2): thú cưng đi ngây thơ → biết ăn quân → biết tính trước.
  - Trong ván có 💡 gợi ý (có hạn mỗi ván: chạm lần một chỉ ra quân nào, lần hai chỉ ra ô nào), ↩️ đi lại (không giới hạn), 🛡️ tô đỏ ô đang bị canh;
    thú cưng nhắc khi bé sắp mất quân quý. Nước nhập thành, bắt Tốt qua đường được giải thích đúng lúc gặp.
  - Thắng 3 sao, hòa 2 sao, thua 1 sao, không bị trừ gì. Cuối ván app bày lại **nước đi hay nhất của bé**.
  - Bé thắng thì thú cưng giỏi lên một chút, thua hai ván liền thì nhẹ tay lại. Ván đang dở được giữ, lần sau chơi tiếp.
- **Các dạng bài:** thẻ giới thiệu và bàn cờ cho bé đi thử · **ăn sao** (một quân đi nhiều nước nhặt hết ⭐; 3 sao khi đi ít nước nhất) ·
  chạm các ô ❓ quân đi tới được · chạm vào quân cờ · chọn đáp án · **đi một nước** để ăn quân, chiếu, thoát chiếu, chiếu hết ·
  chiếu hết trong 2–4 nước · **đi cả đòn** (bé đi, thú cưng đáp, bé đi tiếp; sai ở nước nào thì làm lại từ nước đó) · màn diễn thử tự chạy, xem lại được.
- **Bàn cờ 3D:** quân cờ, bàn gỗ và hòn đảo đều là hình khối thật. Nút 🎥 trong bài học đổi giữa **3D → nhìn từ trên cao → 2D**
  (bố mẹ cũng chọn được ở Góc phụ huynh › Cài đặt). Vuốt ngoài quân cờ để xoay bàn, bấm 🎯 để về góc nhìn ban đầu.
- **Bàn cờ là chính, chữ là phụ:** máy xoay ngang thì bàn cờ chiếm trọn chiều cao, khoảng 70% màn hình; đề bài, lời thú cưng, đáp án và nút gom vào một cột bên phải.
  Hướng dẫn cách chơi chỉ nói đủ hai lần đầu, sau đó thú cưng nói ngắn. Máy dựng đứng thì bàn cờ rộng hết bề ngang.
- **Hoạt cảnh:** mỗi quân có kiểu đi và trò nghịch riêng (Mã phi qua đầu quân khác, Xe lao thẳng…); quân bị ăn văng xuống biển rồi nổi bập bềnh;
  Vua run khi bị chiếu, ngã khi bị chiếu hết; Tốt hóa Hậu có pháo hoa. Chạm vào quân cờ, cây, thuyền để xem chúng phản ứng.
  Máy bật "Giảm chuyển động" thì app bớt hoạt cảnh.
- **Bài mới mỗi lần chơi:** thế cờ được tạo ngẫu nhiên, và luật cờ trong `js/games/chess-core.js` kiểm tra từng thế: có lời giải, số nước ít nhất, đáp án đúng.
  Các thế khó (đòn nhiều nước, chiếu hết, tàn cuộc, khai cuộc) lấy từ kho khoảng 1.700 thế trong `js/subjects/covua-data.js`, máy đã tìm và kiểm tra sẵn đáp án.
- **Không tính vào điểm các môn.** Góc phụ huynh › Theo môn › Cờ vua cho biết số bài đã học, tỉ lệ đúng ngay, từng kỹ năng, và các ván đấu (thắng – hòa – thua, số gợi ý, số lần đi lại).
- **Sửa nội dung:** `js/subjects/covua.js` (Thế giới 1–3 và các hàm dùng chung), `js/subjects/covua-nangcao.js` (Thế giới 4–13). Bàn cờ và các dạng bài: `js/games/chess-ui.js`.
  Đấu với thú cưng: `chess-rules.js` (bày quân, luật từng trận, lời gợi ý), `chess-bot.js` (cách thú cưng chọn nước đi, chạy trong Worker), `chess-match.js` (màn chơi).
  Phần 3D: `chess3d-mesh.js` (dựng khối quân cờ, cây, thuyền), `chess3d-gl.js` (vẽ bằng WebGL2: ánh sáng, bóng đổ, mặt biển),
  `chess3d.js` (máy quay, hoạt cảnh, chạm và kéo quân). Không dùng thư viện ngoài, mọi hình khối và hình SVG do app tự tạo.
- **Máy yếu:** app tự giảm chất lượng hình khi vẽ không kịp; máy không có WebGL2 thì tự dùng bàn cờ 2D.

## Các dạng bài

Mỗi câu có ô số thứ tự như trong vở (1, 2, 3…); app tự xếp để không có quá 2 câu cùng một kiểu đứng liền nhau.
- **Toán:** chọn đáp án, nhập số, và các dạng như vở bài tập: **"Số?" nhiều ô** (bảng Số hạng – Tổng…, chuỗi mũi tên, sơ đồ tách – gộp,
  dãy số, hoàn thành bảng cộng/trừ/nhân/chia), **"Đ, S?"** (cả phép đặt tính sai cột, quên nhớ), **">, <, = ?" nhiều dòng**,
  **khoanh vào / tô màu** (phép tính, hình tứ giác, khối cầu – khối trụ, tờ tiền), **Bài giải 3 bước** (câu lời giải → phép tính → đáp số kèm đơn vị),
  **Đặt tính rồi tính** (bé tự đặt số thẳng cột rồi tính, có ô ghi "nhớ 1"), **quay kim đồng hồ**, **nối điểm** (đường gấp khúc,
  hình tứ giác, vẽ đoạn thẳng trên thước, chọn ba điểm thẳng hàng). Bài 7 và Bài 11 có thêm chặng Luyện tập.
- **Tiếng Việt:** mỗi bài trong sách là một chặng, chia phần như sách – bài lẻ: 📖 Đọc · ✍️ Viết (tô chữ hoa theo nét bằng ngón tay)
  · 🗣️ Nói và nghe (xếp tranh kể chuyện, đáp lời theo tình huống); bài chẵn: 📖 Đọc · 🔤 Chính tả (nghe – viết, điền c/k, g/gh, vần, dấu thanh, Đ/S)
  · 🧩 Luyện từ và câu (gạch dưới từ ngữ, bộ phận câu, ghép câu, điền từ và dấu câu vào đoạn văn) · 📝 Luyện viết đoạn (sắp xếp câu thành đoạn).
- **Tiếng Anh:** mỗi Unit 3 chặng như Lesson 1–2–3 của sách: Listen and repeat, **Point and say** (bé nói, máy nghe giọng – cần mạng và micrô;
  máy không nghe được thì bé tự bấm "Con đã nói"), **Listen and chant** (vè), Listen and tick, **Listen and number**, **Look and write**,
  **Let's talk** (hội thoại), **Let's sing**; Fun time có **Find and circle** (tìm từ trong bảng chữ), Review có **Read and tick** (✓ ✗).
- **Trò chơi:** thanh tiến độ là đường đua 🏎️ → 🏁; một số câu có đáp án là bóng bay, cá bơi, hộp quà; chặng ôn tập cuối mỗi chủ đề có **trùm cuối**
  (mỗi câu đúng ngay là một đòn đánh).
- **👨‍👩‍👧 Nhiệm vụ cùng bố mẹ:** trong bài Tiếng Việt, bé đọc to bài đọc (ghi âm được) và viết đoạn văn vào vở; bố mẹ nghe, xem vở rồi chấm sao
  ở Góc phụ huynh (mỗi sao 3 xu). Tắt được ở ⚙️ Cài đặt.
- **📖 Bài đọc tuần này:** bố mẹ gõ vài câu trong bài đọc của bé (⚙️ Cài đặt), app tạo bài điền từ, sắp xếp câu, đọc to.
- **📅 Tuần này ở lớp:** trang chủ hiện bài lớp đang học ở cả ba môn, bấm là vào đúng bài đó.
- **🥢 Toán cầm nắm** (`js/subjects/toan-camnam.js`): **que tính** (lấy đủ số que, bó 10 que thành 1 chục; gộp hai nhóm rồi bó lại – cộng có nhớ;
  bớt que, thiếu que lẻ thì tháo bó – trừ có nhớ), **khối trăm – thanh chục – khối lẻ** (xếp số có ba chữ số, đủ 10 thì đổi lên hàng trên),
  **chia đồ vào đĩa / cho các bạn** (phép nhân: mỗi đĩa bằng nhau; phép chia: chia đều). Có trong Bài 1, 7, 8, 11, 12, 19–24, 33, 37–45, 48–54.
- **💬 Trò chuyện với thú cưng** (`js/subjects/tienganh-talk.js`): mỗi Unit 3 đoạn hội thoại; thú cưng nói tiếng Anh (có hình), bé chọn câu đáp,
  thú cưng đáp lại. Nghĩa tiếng Việt ẩn sẵn (bấm 🇻🇳 Nghĩa), sai thì hiện nghĩa câu của thú cưng. Có trong Lesson 3 mỗi Unit, Fun time và Review.
- **📖 Chữ sáng theo giọng đọc:** mọi bài đọc (Tiếng Việt, đề thi) có chữ sáng lần lượt theo giọng đọc để bé đọc theo; 🐢 đọc chậm;
  chạm một chữ để nghe riêng chữ đó. Máy không báo vị trí chữ thì app tự ước lượng theo thời gian.
- **Màn học sinh động** (Toán, Tiếng Việt, Tiếng Anh): nền theo đảo của môn, trang bài như tờ giấy, thú cưng ngồi góc dưới nhắc cách làm khi đổi
  dạng bài, an ủi khi sai, vui khi đúng (chạm vào thú cưng để nó cổ vũ); bảng lời giải do thú cưng "nói"; sao bay lên thanh tiến độ khi đúng ngay.

## Thi thử cuối học kì 1

Nút **📝 Thi thử cuối học kì 1** trên trang chủ (hiện từ tuần 13 đến tuần 20, hoặc khi bé đã làm đề). Code: `js/games/exam.js` (chấm điểm, các màn),
`js/subjects/dethi.js` (ma trận đề), `js/subjects/tiengviet-thi.js` (16 bài đọc mới, 12 đoạn văn, 12 bài nghe – viết).
- **56 đề có số:** Toán 20 đề (16 câu: 6 câu trắc nghiệm A–D, đặt tính, tính, so sánh, bài giải, câu vận dụng), Tiếng Việt 16 đề (mỗi đề một bài
  đọc mới: đọc hiểu, Đ/S, gạch dưới từ, mẫu câu; luyện từ và câu; nghe – viết; viết đoạn; đọc thành tiếng cho bố mẹ chấm, không tính điểm),
  Tiếng Anh 20 đề (Unit 1–8: Listening, Reading, Writing). Đề có số luôn ra cùng một bộ câu (để làm lại so điểm); **Đề mới** thì mỗi lần một khác.
- **Làm như đi thi:** không báo đúng / sai từng câu, câu khó bấm **⏭ Để sau**, có đồng hồ. Chấm thang 10, câu nhiều ô được điểm từng phần;
  điểm ghi như bài kiểm tra định kì (số nguyên 1–10).
- **Sau khi nộp:** điểm, sao, xu, điểm từng phần, **Cần ôn thêm** (kĩ năng bị mất điểm), **Xem lại bài** (bé trả lời gì, đáp án đúng, lời giải),
  **💪 Ôn chỗ chưa vững** (mỗi câu sai tạo 2 câu mới cùng dạng), **Làm lại đề này**.
- **Góc phụ huynh:** thẻ "📝 Thi thử cuối học kì 1" ở Tổng quan (cả 3 môn) và ở Theo môn: số lần làm, điểm trung bình 3 lần gần nhất,
  biểu đồ điểm, tỉ lệ điểm từng phần, kĩ năng hay bị mất điểm.

## Mức độ câu hỏi

Góc phụ huynh → 🎚️ Mức độ câu hỏi:
- **📗 Chỉ cơ bản:** đúng mức sách giáo khoa – chủ yếu nhận biết, hiểu và vận dụng trực tiếp (mức 1–2 theo cách đánh giá của Bộ).
- **🔀 Trộn vừa (mặc định):** mỗi chặng xen khoảng 3/10 câu nâng cao vào giữa các câu cơ bản (câu đầu tiên luôn là câu cơ bản), có nhãn 🔥.
- **🔥 Trộn nhiều:** xen khoảng 5/10 câu nâng cao.

Số sao của chặng chỉ tính theo câu cơ bản (mức nắm bài); mỗi câu nâng cao làm đúng ngay được thêm 1 xu.
Góc phụ huynh (thẻ **📊 Tổng quan** và **📚 Theo môn**) chấm riêng từng môn:
- Câu cơ bản: từ 85% đúng ngay là *Hoàn thành tốt*, 65–84% *Hoàn thành*, dưới 65% *Cần cố gắng* (cần ít nhất 10 câu).
- Câu nâng cao: từ 70% *Xuất sắc*, 45–69% *Khá*, dưới 45% *Đang làm quen* (cần ít nhất 6 câu).
- Kèm tỉ lệ 7 ngày gần nhất, nhận xét và gợi ý kỹ năng nên luyện. Các câu bé làm lại ở "Ôn lại câu sai" không được tính.

Các dạng câu nâng cao:
- Toán: tìm số chưa biết, bài toán hai bước, bài toán ngược, điền dấu + −, so sánh hai biểu thức, tính nhanh, dãy số quy luật,
  lập số từ thẻ chữ số, câu đố "hình thay số", đếm hình tam giác – tứ giác, giờ và lịch, bài toán về tuổi, chắc chắn – có thể – không thể…
- Tiếng Việt: tìm từ khác loại, từ trái nghĩa – cùng nghĩa, hoàn thành tục ngữ, bộ phận câu trả lời câu hỏi Ai? Làm gì? Thế nào? Ở đâu? Khi nào?,
  tìm từ viết sai chính tả, sắp xếp câu thành đoạn văn, giải câu đố, từ tả âm thanh.
- Tiếng Anh: tìm từ khác loại, chọn từ viết đúng, ngữ pháp (is/are, a/an, can/do…), nghe câu chọn câu đúng (không có hình),
  đọc câu chọn hình, hỏi – đáp của nhiều Unit, làm tính bằng tiếng Anh.

**🧠 Thử thách tư duy:** chặng cuối mỗi chủ đề, toàn câu nâng cao. Không bắt buộc (không chặn chặng sau), xu thưởng gấp đôi,
  có huy hiệu “Nhà thám hiểm trí tuệ” và “Cú mèo thông thái”.

## Đưa app lên máy tính bảng

Để cài được như app thật, app cần nằm trên một địa chỉ **https** trên mạng. Cách miễn phí và lâu dài là **GitHub Pages**.

### Cách 1 – GitHub Pages (khuyên dùng)
1. Tạo tài khoản GitHub miễn phí ở https://github.com (nếu chưa có).
2. Tạo kho mới (*New repository*), đặt tên ví dụ `be-vui-hoc`, chọn **Public**.
3. Bấm *uploading an existing file*, kéo thả các thư mục `css`, `js`, `icons` và các tệp `index.html`,
   `manifest.webmanifest`, `sw.js` (tệp `.nojekyll`, `README.md`, thư mục `tai-lieu` có thể thêm hoặc không;
   **không** cần thư mục `.claude`), rồi bấm *Commit changes*.
4. Vào *Settings → Pages*, mục *Branch* chọn `main` và thư mục `/ (root)`, bấm *Save*.
5. Đợi 1–2 phút, app sẽ có địa chỉ dạng `https://<tên-tài-khoản>.github.io/be-vui-hoc/`.

(Nếu máy tính đã cài Git và GitHub CLI thì có thể làm nhanh bằng lệnh `gh repo create be-vui-hoc --public --source . --push`,
rồi bật Pages như bước 4.)

### Cách 2 – Netlify Drop
Vào https://app.netlify.com/drop, đăng nhập rồi kéo thả cả thư mục này vào trang. Netlify cho ngay một địa chỉ https.

### Cài lên máy tính bảng Android
1. Trên máy tính bảng, mở **Chrome** và vào địa chỉ của app.
2. Bấm **⋮** (góc trên bên phải) → **Thêm vào màn hình chính** (hoặc **Cài đặt ứng dụng**) → **Cài đặt**.
   Cũng có thể vào **Góc phụ huynh → Cài đặt → 📲 Cài như app** và bấm **Cài đặt**.
3. Biểu tượng ngôi sao **Bé Vui Học** xuất hiện ở màn hình chính. Mở lần đầu khi có mạng; sau đó chơi được cả khi không có mạng.

### Khi sửa hoặc thêm nội dung
1. Sửa tệp trong thư mục này, rồi mở `sw.js` và **tăng số phiên bản** ở dòng `const VERSION = 'bvh-…'`
   (ví dụ `bvh-2026-10-14-1` → `bvh-2026-10-14-2`). Nếu thêm tệp `.js` mới vào `index.html` thì thêm cả vào danh sách trong `sw.js`.
2. Tải các tệp đã sửa lên lại GitHub (hoặc Netlify).
3. Trên máy tính bảng: mở app hoặc quay lại app khi có mạng. App tự tải bản mới, rồi tự chuyển sang bản đó khi bé ở trang chủ (đang làm bài thì đợi bé về trang chủ).

Dữ liệu của bé không mất khi cập nhật app. Nên **sao lưu** định kỳ (Góc phụ huynh → 💾 Sao lưu dữ liệu) và cất tệp vào Zalo hoặc Google Drive.

## Góc phụ huynh

Vào bằng nút **Phụ huynh** ở thanh dưới cùng, trả lời một phép nhân để mở khóa. Bảng đánh giá có 5 thẻ:

- **📊 Tổng quan** – xem nhanh trong 1 phút:
  - *Tuần này:* số ngày có học, số phút, số câu, tỉ lệ đúng ngay – kèm tăng/giảm so với tuần trước; mục tiêu tuần (7 ô T2…CN).
  - *Xếp loại theo môn:* câu cơ bản (Hoàn thành tốt / Hoàn thành / Cần cố gắng) và câu nâng cao (Xuất sắc / Khá / Đang làm quen).
  - *Năng lực, phẩm chất* (cách ghi như ở trường – Tốt / Đạt / Cần cố gắng): Chăm chỉ, Tự học, Tư duy, Tính toán, Ngôn ngữ.
  - *Điểm mạnh – Cần luyện:* các kỹ năng bé làm tốt nhất và yếu nhất.
  - *So với tiến độ ở lớp:* bé đúng tiến độ, đi trước hay còn thiếu chặng nào của các tuần trước.
  - *Gợi ý tuần này:* tối đa 3 việc nên làm (theo kịp lớp, ôn câu sai, chơi lại chặng ít sao, thử chặng 🧠…).
- **📚 Theo môn:** xếp loại chi tiết và nhận xét, tốc độ làm bài (giây/câu, tỉ lệ câu sai trả lời vội dưới 3 giây),
  tiến độ so với lớp, tiến độ từng chủ đề (Chắc / Đang học / Chưa học), chặng nên chơi lại, kỹ năng, câu sai gần đây.
- **📈 Tiến bộ:** thời gian học 8 tuần (chia theo môn, ôn câu sai, thú cưng), tỉ lệ đúng ngay theo tuần (cơ bản – nâng cao),
  số chặng mỗi tuần, lịch học 12 tuần (ô càng xanh là học càng đủ giờ), tốc độ làm bài từng môn. Số liệu tuần được giữ hơn một năm.
- **📒 Báo cáo tuần:** xem lại từng tuần (◀ ▶), **📷 Lưu ảnh báo cáo** (ảnh PNG đẹp để cất hoặc gửi ông bà, cô giáo),
  **📤 Gửi báo cáo** qua Zalo / Messenger (chia sẻ của Android), **📋 Chép nội dung** dạng chữ.
- **⚙️ Cài đặt:**
  - 🎚️ *Mức độ câu hỏi:* Chỉ cơ bản / Trộn vừa / Trộn nhiều câu nâng cao.
  - 🎯 *Mục tiêu mỗi tuần:* số ngày học (3–7) và số phút mỗi ngày (10–45).
  - 🏫 *Tuần học hiện tại ở lớp:* app tự ước tính theo lịch năm học 2026–2027 (khai giảng 7/9, trừ tuần nghỉ Tết);
    lớp của bé nhanh hay chậm hơn thì bấm − 1 tuần / + 1 tuần.
  - ⏰ *Giới hạn thời gian:* 15 / 20 / 30 / 45 / 60 phút mỗi ngày. Hết giờ, app hiện màn hình nghỉ ngơi
    (chặng đang chơi dở vẫn được làm nốt). Bấm **Cho thêm 15 phút hôm nay** nếu muốn bé học thêm.
  - 📝 *Câu sai đang chờ ôn:* ở trang chủ có nút “🔁 Ôn lại câu sai”; làm đúng thì câu đó được xóa khỏi danh sách, bé được thưởng xu.
  - 💾 *Sao lưu dữ liệu:* tạo tệp `.json` (tải về máy hoặc gửi qua Zalo / Google Drive), và **khôi phục** từ tệp khi đổi máy.
  - Âm thanh, giọng đọc, tự đọc đề bài, mở khóa tất cả các chặng, cài như app, đổi tên, xóa dữ liệu.

Cách tính: chỉ tính câu bé làm **đúng ngay lần đầu** trong chặng; câu làm lại ở “Ôn lại câu sai” không làm thay đổi xếp loại.
Thời gian học chỉ đếm khi bé đang thao tác (không đếm lúc bỏ máy, lúc bố mẹ xem Góc phụ huynh).

Mẹo cho bố mẹ: bật "Mở khóa tất cả các chặng" để bé chơi ngay bài đang học trên lớp.
Lịch "tuần nào lớp học đến bài nào" nằm trong `js/data/schedule.js` – sửa được nếu trường của bé dạy khác.

## Cấu trúc thư mục

```
index.html              Trang chính
manifest.webmanifest    Thông tin để cài như app (tên, biểu tượng, màu)
sw.js                   Bộ nhớ đệm để chơi khi không có mạng (nhớ tăng VERSION khi sửa app)
icons/                  Biểu tượng app
css/style.css           Giao diện (màu sắc, bố cục, hiệu ứng)
js/core/                Lõi: lưu dữ liệu, âm thanh, giọng đọc, chuyển màn hình, phần thưởng, tính toán bảng đánh giá (report.js)
js/data/                Thú cưng, đồ ăn, phụ kiện, sticker, huy hiệu, lịch học theo tuần ở lớp (schedule.js)
js/games/               Bộ máy chơi: các dạng câu hỏi và hình minh họa
js/subjects/            Nội dung từng môn (Toán, Tiếng Việt, Tiếng Anh), Đảo Lập Trình (laptrinh.js), Đảo Cờ Vua (covua.js, covua-nangcao.js, covua-data.js)
js/screens/             Các màn hình (trang chủ, bản đồ, chơi, kết quả, thú cưng, album, phụ huynh, ảnh báo cáo tuần, nghỉ ngơi)
tai-lieu/               Bản đồ chương trình lớp 2 (mục lục 3 môn, từ vựng tiếng Anh, tiến độ theo tuần)
```

## Muốn chỉnh nội dung Toán?

- `js/subjects/toan.js`: danh sách chủ đề, bài, và mỗi bài gồm những dạng câu nào, bao nhiêu câu.
- `js/subjects/toan-gen.js` (Chủ đề 1–2) và `js/subjects/toan-gen2.js` (Chủ đề 3–7): cách tạo từng dạng câu hỏi.
  Mỗi lần chơi, câu hỏi được tạo ngẫu nhiên nên bé luyện bao nhiêu lần cũng có bài mới.
- `js/subjects/toan-gen3.js` (Chủ đề 8–14): câu hỏi học kì 2.
- `js/subjects/toan-sach.js`: bài dạng vở bài tập (Số? nhiều ô, Đ/S, >,<,=, khoanh vào, bài giải 3 bước, đặt tính, đồng hồ, nối điểm).
- `js/games/qtypes2.js`, `qtypes3.js`, `qtypes4.js`: giao diện các dạng bài mới (nhiều ô, nhiều dòng, chạm chọn, điền chỗ trống,
  bài giải, đặt tính, tô chữ, đồng hồ, nối điểm, luyện nói, tìm chữ, nhiệm vụ cùng bố mẹ).
- `js/subjects/toan-nangcao.js`: câu hỏi nâng cao và chặng Thử thách của từng chủ đề
  (tương tự: `tiengviet-nangcao.js`, `tienganh-nangcao.js`).
- `js/games/visuals.js`: các hình minh họa (khung 10 ô, tia số, cân đĩa, can nước, đồng hồ, tờ lịch, thước kẻ, hình học,
  khối trăm, tờ tiền, biểu đồ tranh…).

## Muốn chỉnh nội dung Tiếng Việt?

- `js/subjects/tiengviet.js`: danh sách chủ điểm và bài (mỗi bài một chặng, chia phần Đọc, Viết, Chính tả…).
- `js/subjects/tiengviet-data.js`: kho từ chính tả, từ ngữ theo chủ đề, câu mẫu và các bài đọc ngắn — thêm từ mới vào đây là app tự dùng.
- `js/subjects/tiengviet-data2.js`: câu có đánh dấu loại từ, đoạn văn có chỗ trống, đoạn cần điền dấu câu, câu ứng dụng chữ hoa, tình huống đáp lời,
  tranh kể chuyện, đoạn văn để sắp xếp, câu Đ/S cho bài đọc. `tiengviet-sach.js`: các dạng bài mới.

## Muốn chỉnh nội dung Tiếng Anh?

- `js/subjects/tienganh-data.js`: từ vựng của 16 Unit (nghĩa tiếng Việt, hình emoji hoặc hình vẽ, chữ/âm trọng tâm),
  các mẫu câu (`tpl`) và các cặp hỏi – đáp để ôn. Thêm một từ: thêm một dòng vào `words` và tên từ vào `units` của Unit đó.
- `js/subjects/tienganh-gen.js`: cách tạo từng dạng câu hỏi tiếng Anh.
- `js/subjects/tienganh-sach.js`: Point and say, chant, Listen and number, Look and write, Let's talk, Let's sing, Read and tick, Find and circle.
- `js/subjects/tienganh.js`: danh sách chặng (3 chặng mỗi Unit như Lesson 1–3, Fun time, Review) và số câu mỗi dạng.
- Giọng đọc tiếng Anh dùng giọng có sẵn trên máy. Trên máy tính bảng Android, nếu giọng đọc nghe chưa rõ thì vào
  *Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra chuyển văn bản thành lời nói* và tải giọng *English (United States)* của Google.
