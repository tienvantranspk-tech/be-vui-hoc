/* Tiếng Anh 2 – Trò chuyện với thú cưng: mỗi Unit 3 đoạn hội thoại ngắn.
   - App.TATalk[số Unit] = 3 đoạn; mỗi đoạn: title (tên đoạn), scene (2–3 emoji dựng cảnh), turns (3 lượt).
   - Mỗi lượt: pet = câu thú cưng nói, reply = 3 câu để bé chọn (câu ĐẦU TIÊN là câu đúng, khi hiện nên xáo trộn),
     react = thú cưng đáp lại khi bé chọn đúng, pic = emoji minh họa cạnh câu của thú cưng (có thể không có;
     các lượt "Look!", "What number is it?", "How old is he?" cần hiện pic vì bé nhìn hình để trả lời).
   - Mỗi câu là cặp [tiếng Anh, tiếng Việt]. Chỉ dùng từ và mẫu câu của Unit đó và các Unit trước, cộng vài câu
     giao tiếp quen thuộc (Hello, Thank you, Here you are…). Emoji chỉ dùng bản 12 trở về trước. */
(function (App) {
  'use strict';
  App.TATalk = {
    1: [
      {
        title: 'Tiệc sinh nhật',
        scene: ['🎂', '🎈', '🍕'],
        turns: [
          {
            pet: ["Hello! It's my birthday party!", 'Xin chào! Hôm nay là tiệc sinh nhật của mình!'],
            reply: [
              ["Happy birthday!", 'Chúc mừng sinh nhật bạn!'],
              ["Goodbye!", 'Tạm biệt!'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
            ],
            react: ["Thank you! Look, pizza!", 'Cảm ơn bạn! Nhìn kìa, có bánh pizza!'],
            pic: '🎂',
          },
          {
            pet: ["I like pizza.", 'Mình thích bánh pizza.'],
            reply: [
              ["Me too!", 'Mình cũng thích!'],
              ["How are you?", 'Bạn khỏe không?'],
              ["What's your name?", 'Bạn tên là gì?'],
            ],
            react: ["Great! Let's eat pizza.", 'Tuyệt! Mình cùng ăn pizza nhé.'],
            pic: '🍕',
          },
          {
            pet: ["The pizza is yummy!", 'Bánh pizza ngon quá!'],
            reply: [
              ["Yes, it's yummy!", 'Ừ, ngon thật!'],
              ["Hello!", 'Xin chào!'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["Yummy, yummy! Thank you! Bye-bye!", 'Ngon tuyệt! Cảm ơn bạn nhé! Tạm biệt!'],
            pic: '😋',
          },
        ],
      },
      {
        title: 'Bỏng ngô',
        scene: ['🍿', '🎉', '🎈'],
        turns: [
          {
            pet: ["Hi! How are you?", 'Chào bạn! Bạn khỏe không?'],
            reply: [
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["I like pasta.", 'Mình thích mì Ý.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Great! Look, popcorn!", 'Tuyệt! Nhìn kìa, bỏng ngô!'],
          },
          {
            pet: ["Here you are. Popcorn!", 'Của bạn đây. Bỏng ngô nè!'],
            reply: [
              ["Thank you!", 'Cảm ơn bạn!'],
              ["Sorry.", 'Xin lỗi.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["The popcorn is yummy!", 'Bỏng ngô ngon lắm đó!'],
            pic: '🍿',
          },
          {
            pet: ["Look! Pasta! I like pasta.", 'Nhìn kìa! Mì Ý! Mình thích mì Ý.'],
            reply: [
              ["Me too!", 'Mình cũng thích!'],
              ["Hello!", 'Xin chào!'],
              ["What's your name?", 'Bạn tên là gì?'],
            ],
            react: ["The pasta is yummy, too! Bye-bye!", 'Mì Ý cũng ngon lắm! Tạm biệt bạn!'],
            pic: '🍝',
          },
        ],
      },
      {
        title: 'Đoán món ăn',
        scene: ['🍝', '🍕', '🍿'],
        turns: [
          {
            pet: ["Let's play! Look!", 'Mình cùng chơi nhé! Nhìn này!'],
            reply: [
              ["Pizza!", 'Bánh pizza!'],
              ["Popcorn!", 'Bỏng ngô!'],
              ["Pasta!", 'Mì Ý!'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi quá!'],
            pic: '🍕',
          },
          {
            pet: ["And look!", 'Còn đây nữa! Nhìn này!'],
            reply: [
              ["Popcorn!", 'Bỏng ngô!'],
              ["Pizza!", 'Bánh pizza!'],
              ["Pasta!", 'Mì Ý!'],
            ],
            react: ["Great! The popcorn is yummy.", 'Tuyệt! Bỏng ngô ngon lắm.'],
            pic: '🍿',
          },
          {
            pet: ["Look! The pasta is yummy.", 'Nhìn này! Mì Ý ngon lắm.'],
            reply: [
              ["Yes! I like pasta.", 'Ừ! Mình thích mì Ý.'],
              ["Hello!", 'Xin chào!'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Me too! Good job! Bye-bye!", 'Mình cũng thích! Bạn giỏi lắm! Tạm biệt!'],
            pic: '🍝',
          },
        ],
      },
    ],
    2: [
      {
        title: 'Thả diều',
        scene: ['🪁', '🌳', '☀️'],
        turns: [
          {
            pet: ["Hi! I have a kite.", 'Chào bạn! Mình có một cái diều.'],
            reply: [
              ["Wow! Let's play!", 'Ồ! Mình cùng chơi nhé!'],
              ["The pizza is yummy.", 'Bánh pizza ngon quá.'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["OK! Look, my kite is flying!", 'Được! Nhìn kìa, diều của mình bay lên rồi!'],
            pic: '🪁',
          },
          {
            pet: ["Look! Is she flying a kite?", 'Nhìn kìa! Bạn ấy đang thả diều phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["I like pizza.", 'Mình thích bánh pizza.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Yes! She's flying a kite, too.", 'Đúng rồi! Bạn ấy cũng đang thả diều.'],
            pic: '👧',
          },
          {
            pet: ["Here you are. Fly my kite!", 'Của bạn đây. Bạn thả diều của mình đi!'],
            reply: [
              ["Thank you!", 'Cảm ơn bạn!'],
              ["Hello!", 'Xin chào!'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Wow, you're flying a kite! Bye-bye!", 'Ồ, bạn đang thả diều kìa! Tạm biệt!'],
            pic: '🪁',
          },
        ],
      },
      {
        title: 'Xe đạp',
        scene: ['🚲', '🌳', '👦'],
        turns: [
          {
            pet: ["Hello! I have a bike.", 'Xin chào! Mình có một chiếc xe đạp.'],
            reply: [
              ["Wow! Great!", 'Ồ! Tuyệt quá!'],
              ["Here you are.", 'Của bạn đây.'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["Thank you! Look!", 'Cảm ơn bạn! Nhìn kìa!'],
            pic: '🚲',
          },
          {
            pet: ["Is he riding a bike?", 'Bạn ấy đang đạp xe phải không?'],
            reply: [
              ["Yes, he is.", 'Đúng vậy.'],
              ["I like popcorn.", 'Mình thích bỏng ngô.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! He's riding a bike.", 'Đúng rồi! Bạn ấy đang đạp xe.'],
            pic: '🚴',
          },
          {
            pet: ["Let's ride my bike!", 'Mình cùng đạp xe nhé!'],
            reply: [
              ["OK! Let's play!", 'Được! Mình cùng chơi nào!'],
              ["The pasta is yummy.", 'Mì Ý ngon quá.'],
              ["What's your name?", 'Bạn tên là gì?'],
            ],
            react: ["Look, I'm riding a bike! Bye-bye!", 'Nhìn này, mình đang đạp xe! Tạm biệt!'],
            pic: '🚲',
          },
        ],
      },
      {
        title: 'Mèo con',
        scene: ['🐱', '🧶', '🌳'],
        turns: [
          {
            pet: ["Look! I have a kitten.", 'Nhìn này! Mình có một chú mèo con.'],
            reply: [
              ["Wow! Hello, kitten!", 'Ồ! Chào mèo con!'],
              ["Here you are.", 'Của bạn đây.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Look! The kitten likes you!", 'Nhìn kìa! Mèo con thích bạn đó!'],
            pic: '🐱',
          },
          {
            pet: ["Look! Is she playing with a kitten?", 'Nhìn kìa! Bạn ấy đang chơi với mèo con phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! She's playing with my kitten.", 'Đúng rồi! Bạn ấy đang chơi với mèo con của mình.'],
            pic: '👧',
          },
          {
            pet: ["Let's play with the kitten!", 'Mình cùng chơi với mèo con nhé!'],
            reply: [
              ["Yes! Let's play!", 'Ừ! Mình cùng chơi nào!'],
              ["I like pasta.", 'Mình thích mì Ý.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Yay! The kitten is happy. Bye-bye!", 'Hoan hô! Mèo con vui lắm. Tạm biệt!'],
            pic: '🐱',
          },
        ],
      },
    ],
    3: [
      {
        title: 'Ra biển',
        scene: ['🏖️', '🌊', '☀️'],
        turns: [
          {
            pet: ["Hi! Let's look at the sea.", 'Chào bạn! Mình cùng ngắm biển nhé.'],
            reply: [
              ["OK! Wow, the sea!", 'Được! Ồ, biển kìa!'],
              ["Here you are.", 'Của bạn đây.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! I like the sea.", 'Ừ! Mình thích biển lắm.'],
            pic: '🌊',
          },
          {
            pet: ["Look! I can see the sand.", 'Nhìn kìa! Mình nhìn thấy bãi cát.'],
            reply: [
              ["Me too!", 'Mình cũng thấy!'],
              ["Goodbye!", 'Tạm biệt!'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
            ],
            react: ["Let's play on the sand!", 'Mình cùng chơi trên cát nhé!'],
            pic: '🏖️',
          },
          {
            pet: ["Look at the sea! A sail!", 'Nhìn ra biển kìa! Một cánh buồm!'],
            reply: [
              ["Yes! I can see the sail.", 'Ừ! Mình nhìn thấy cánh buồm rồi.'],
              ["The popcorn is yummy.", 'Bỏng ngô ngon quá.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["I like the seaside! Bye-bye!", 'Mình thích bờ biển lắm! Tạm biệt!'],
            pic: '⛵',
          },
        ],
      },
      {
        title: 'Chơi cát',
        scene: ['🏖️', '🦀', '🐚'],
        turns: [
          {
            pet: ["Hello! How are you?", 'Xin chào! Bạn khỏe không?'],
            reply: [
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["I can see the sea.", 'Mình nhìn thấy biển.'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["Great! Look at the sand!", 'Tuyệt! Nhìn bãi cát kìa!'],
          },
          {
            pet: ["I like the sand. Let's play!", 'Mình thích bãi cát. Mình cùng chơi nhé!'],
            reply: [
              ["OK! Let's play!", 'Được! Mình cùng chơi nào!'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Wow! Look at the sea, too!", 'Ồ! Nhìn biển nữa kìa!'],
            pic: '🏖️',
          },
          {
            pet: ["Look! Is she playing on the sand?", 'Nhìn kìa! Bạn ấy đang chơi trên cát phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I have a kite.", 'Mình có một cái diều.'],
            ],
            react: ["Yes! Good job! Bye-bye!", 'Đúng rồi! Bạn giỏi quá! Tạm biệt!'],
            pic: '👧',
          },
        ],
      },
      {
        title: 'Thuyền buồm',
        scene: ['⛵', '🌊', '☀️'],
        turns: [
          {
            pet: ["Hi! Let's look at the sail.", 'Chào bạn! Mình cùng ngắm cánh buồm nhé.'],
            reply: [
              ["OK! Wow, a sail!", 'Được! Ồ, cánh buồm kìa!'],
              ["How are you?", 'Bạn khỏe không?'],
              ["The pasta is yummy.", 'Mì Ý ngon quá.'],
            ],
            react: ["I can see the sail and the sea.", 'Mình nhìn thấy cánh buồm và biển.'],
            pic: '⛵',
          },
          {
            pet: ["Let's play! Look!", 'Mình cùng chơi nhé! Nhìn này!'],
            reply: [
              ["The sea!", 'Biển!'],
              ["The sand!", 'Bãi cát!'],
              ["The sail!", 'Cánh buồm!'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi quá!'],
            pic: '🌊',
          },
          {
            pet: ["I have a kite. Let's fly it here!", 'Mình có cái diều. Mình thả diều ở đây nhé!'],
            reply: [
              ["Yes! Let's play!", 'Ừ! Mình cùng chơi nào!'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["What's your name?", 'Bạn tên là gì?'],
            ],
            react: ["Look! The kite and the sail! Bye-bye!", 'Nhìn kìa! Cái diều và cánh buồm! Tạm biệt!'],
            pic: '🪁',
          },
        ],
      },
    ],
    4: [
      {
        title: 'Cầu vồng',
        scene: ['🌈', '🏞️', '🌳'],
        turns: [
          {
            pet: ["Hello! Look! What can you see?", 'Xin chào! Nhìn kìa! Bạn nhìn thấy gì?'],
            reply: [
              ["I can see a rainbow.", 'Mình nhìn thấy cầu vồng.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Yes! Wow, a big rainbow!", 'Đúng rồi! Ồ, cầu vồng to quá!'],
            pic: '🌈',
          },
          {
            pet: ["Look! There's a river.", 'Nhìn kìa! Ở đó có một dòng sông.'],
            reply: [
              ["Wow! I can see the river.", 'Ồ! Mình nhìn thấy dòng sông rồi.'],
              ["Thank you!", 'Cảm ơn bạn!'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Let's look at the river.", 'Mình cùng ngắm dòng sông nhé.'],
            pic: '🏞️',
          },
          {
            pet: ["I can see a road, too.", 'Mình còn nhìn thấy một con đường nữa.'],
            reply: [
              ["Me too!", 'Mình cũng thấy!'],
              ["What's your name?", 'Bạn tên là gì?'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["I like the countryside! Bye-bye!", 'Mình thích vùng quê lắm! Tạm biệt!'],
            pic: '🛣️',
          },
        ],
      },
      {
        title: 'Bên dòng sông',
        scene: ['🏞️', '🦆', '🌳'],
        turns: [
          {
            pet: ["Hi! Let's look at the river.", 'Chào bạn! Mình cùng ngắm dòng sông nhé.'],
            reply: [
              ["OK! Wow, a river!", 'Được! Ồ, dòng sông kìa!'],
              ["I like popcorn.", 'Mình thích bỏng ngô.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! I like the river.", 'Ừ! Mình thích dòng sông lắm.'],
            pic: '🏞️',
          },
          {
            pet: ["What can you see?", 'Bạn nhìn thấy gì?'],
            reply: [
              ["I can see a road.", 'Mình nhìn thấy một con đường.'],
              ["I have a kitten.", 'Mình có một chú mèo con.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Yes! There's a road.", 'Đúng rồi! Có một con đường.'],
            pic: '🛣️',
          },
          {
            pet: ["Let's ride a bike on the road!", 'Mình cùng đạp xe trên đường nhé!'],
            reply: [
              ["OK! I have a bike.", 'Được! Mình có xe đạp.'],
              ["I can see the sea.", 'Mình nhìn thấy biển.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Great! Let's ride! Bye-bye!", 'Tuyệt! Mình cùng đạp xe nào! Tạm biệt!'],
            pic: '🚲',
          },
        ],
      },
      {
        title: 'Đạp xe về quê',
        scene: ['🚲', '🛣️', '🌾'],
        turns: [
          {
            pet: ["Hi! Look, there's a road.", 'Chào bạn! Nhìn kìa, có một con đường.'],
            reply: [
              ["Wow! I can see the road.", 'Ồ! Mình nhìn thấy con đường rồi.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I like pasta.", 'Mình thích mì Ý.'],
            ],
            react: ["Let's ride a bike!", 'Mình cùng đạp xe nào!'],
            pic: '🛣️',
          },
          {
            pet: ["Look! Is he riding a bike?", 'Nhìn kìa! Bạn ấy đang đạp xe phải không?'],
            reply: [
              ["Yes, he is.", 'Đúng vậy.'],
              ["I like pizza.", 'Mình thích bánh pizza.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Yes! He's riding on the road.", 'Đúng rồi! Bạn ấy đang đạp xe trên đường.'],
            pic: '🚴',
          },
          {
            pet: ["Look! What can you see?", 'Nhìn kìa! Bạn nhìn thấy gì?'],
            reply: [
              ["I can see a river.", 'Mình nhìn thấy một dòng sông.'],
              ["Here you are.", 'Của bạn đây.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Wow, a river! Good job! Bye-bye!", 'Ồ, dòng sông! Bạn giỏi quá! Tạm biệt!'],
            pic: '🏞️',
          },
        ],
      },
    ],
    5: [
      {
        title: 'Giờ tô màu',
        scene: ['✏️', '🖍️', '🏫'],
        turns: [
          {
            pet: ["Hello! Look! What's she doing?", 'Xin chào! Nhìn kìa! Bạn ấy đang làm gì?'],
            reply: [
              ["She's colouring a square.", 'Bạn ấy đang tô màu hình vuông.'],
              ["I can see a river.", 'Mình nhìn thấy một dòng sông.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Yes! Look, a square!", 'Đúng rồi! Nhìn này, hình vuông!'],
            pic: '🖍️',
          },
          {
            pet: ["Let's colour a square, too!", 'Mình cũng tô màu hình vuông nhé!'],
            reply: [
              ["Yes! Let's colour!", 'Ừ! Mình cùng tô màu nào!'],
              ["How are you?", 'Bạn khỏe không?'],
              ["The pizza is yummy.", 'Bánh pizza ngon quá.'],
            ],
            react: ["Look! I'm colouring a square.", 'Nhìn này! Mình đang tô màu hình vuông.'],
            pic: '✏️',
          },
          {
            pet: ["Look at my square!", 'Nhìn hình vuông của mình này!'],
            reply: [
              ["Wow! Great!", 'Ồ! Đẹp quá!'],
              ["I have a kite.", 'Mình có một cái diều.'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["Thank you! Bye-bye!", 'Cảm ơn bạn! Tạm biệt nhé!'],
            pic: '🖍️',
          },
        ],
      },
      {
        title: 'Bài đố vui',
        scene: ['📝', '❓', '✏️'],
        turns: [
          {
            pet: ["Hi! Let's do a quiz!", 'Chào bạn! Mình cùng làm bài đố nhé!'],
            reply: [
              ["OK! Great!", 'Được! Tuyệt quá!'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I have a bike.", 'Mình có một chiếc xe đạp.'],
            ],
            react: ["Look! A question!", 'Nhìn này! Một câu hỏi!'],
            pic: '📝',
          },
          {
            pet: ["What's he doing?", 'Bạn ấy đang làm gì?'],
            reply: [
              ["He's doing a quiz.", 'Bạn ấy đang làm bài đố.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Yes! He's doing a quiz, too.", 'Đúng rồi! Bạn ấy cũng đang làm bài đố.'],
            pic: '📝',
          },
          {
            pet: ["Look! Is she answering a question?", 'Nhìn kìa! Bạn ấy đang trả lời câu hỏi phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["I can see the sea.", 'Mình nhìn thấy biển.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Yes! Good job! Bye-bye!", 'Đúng rồi! Giỏi quá! Tạm biệt!'],
            pic: '✋',
          },
        ],
      },
      {
        title: 'Ai đang làm gì?',
        scene: ['🏫', '👧', '👦'],
        turns: [
          {
            pet: ["Hi! What's she doing?", 'Chào bạn! Bạn ấy đang làm gì?'],
            reply: [
              ["She's answering a question.", 'Bạn ấy đang trả lời câu hỏi.'],
              ["I have a kitten.", 'Mình có một chú mèo con.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi lắm!'],
            pic: '❓',
          },
          {
            pet: ["Look! What's he doing?", 'Nhìn kìa! Bạn ấy đang làm gì?'],
            reply: [
              ["He's colouring a square.", 'Bạn ấy đang tô màu hình vuông.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["I like popcorn.", 'Mình thích bỏng ngô.'],
            ],
            react: ["Yes! Wow, a big square!", 'Đúng rồi! Ồ, hình vuông to quá!'],
            pic: '🖍️',
          },
          {
            pet: ["Look! I'm doing a quiz!", 'Nhìn này! Mình đang làm bài đố!'],
            reply: [
              ["Good job!", 'Giỏi lắm!'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I can see a road.", 'Mình nhìn thấy một con đường.'],
            ],
            react: ["Yay! Thank you! Bye-bye!", 'Hoan hô! Cảm ơn bạn! Tạm biệt!'],
            pic: '📝',
          },
        ],
      },
    ],
    6: [
      {
        title: 'Thăm nông trại',
        scene: ['🚜', '🐂', '🌾'],
        turns: [
          {
            pet: ["Hello! Let's look at the farm.", 'Xin chào! Mình cùng ngắm nông trại nhé.'],
            reply: [
              ["OK! Wow, a farm!", 'Được! Ồ, nông trại kìa!'],
              ["She's colouring a square.", 'Bạn ấy đang tô màu hình vuông.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Great! Let's go!", 'Tuyệt! Mình đi thôi!'],
            pic: '🚜',
          },
          {
            pet: ["What can you see?", 'Bạn nhìn thấy gì?'],
            reply: [
              ["I can see an ox.", 'Mình nhìn thấy một con bò.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["He's doing a quiz.", 'Bạn ấy đang làm bài đố.'],
            ],
            react: ["Yes! The ox is big.", 'Đúng rồi! Con bò to quá.'],
            pic: '🐂',
          },
          {
            pet: ["Look! I can see a box.", 'Nhìn kìa! Mình nhìn thấy một cái hộp.'],
            reply: [
              ["Me too!", 'Mình cũng thấy!'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["What's she doing?", 'Bạn ấy đang làm gì?'],
            ],
            react: ["Great! I like the farm! Bye-bye!", 'Tuyệt! Mình thích nông trại lắm! Tạm biệt!'],
            pic: '📦',
          },
        ],
      },
      {
        title: 'Cái hộp bí mật',
        scene: ['📦', '❓', '🦊'],
        turns: [
          {
            pet: ["Hi! Look, I have a box.", 'Chào bạn! Nhìn này, mình có một cái hộp.'],
            reply: [
              ["Wow! A box!", 'Ồ! Một cái hộp!'],
              ["She's answering a question.", 'Bạn ấy đang trả lời câu hỏi.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Let's look in the box!", 'Mình cùng nhìn vào trong hộp nhé!'],
            pic: '📦',
          },
          {
            pet: ["Is there a fox?", 'Có con cáo không?'],
            reply: [
              ["Yes, there is.", 'Có đấy.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["I like pizza.", 'Mình thích bánh pizza.'],
            ],
            react: ["Wow, a fox! Hello, fox!", 'Ồ, một con cáo! Chào cáo nhé!'],
            pic: '🦊',
          },
          {
            pet: ["Is there an ox?", 'Có con bò không?'],
            reply: [
              ["No, there isn't.", 'Không có đâu.'],
              ["Here you are.", 'Của bạn đây.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Good job! It's a fox! Bye-bye!", 'Giỏi quá! Đó là con cáo mà! Tạm biệt!'],
            pic: '🦊',
          },
        ],
      },
      {
        title: 'Ở chuồng bò',
        scene: ['🐂', '🌾', '🚜'],
        turns: [
          {
            pet: ["Hello! I can see an ox.", 'Xin chào! Mình nhìn thấy một con bò.'],
            reply: [
              ["Wow! Me too!", 'Ồ! Mình cũng thấy!'],
              ["He's colouring a square.", 'Bạn ấy đang tô màu hình vuông.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Hello, ox!", 'Chào bò nhé!'],
            pic: '🐂',
          },
          {
            pet: ["Is there a box?", 'Có cái hộp nào không?'],
            reply: [
              ["Yes, there is.", 'Có đấy.'],
              ["I like pasta.", 'Mình thích mì Ý.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Yes! Look, a big box!", 'Đúng rồi! Nhìn kìa, một cái hộp to!'],
            pic: '📦',
          },
          {
            pet: ["Let's play with the box!", 'Mình cùng chơi với cái hộp nhé!'],
            reply: [
              ["OK! Let's play!", 'Được! Mình cùng chơi nào!'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["She's answering a question.", 'Bạn ấy đang trả lời câu hỏi.'],
            ],
            react: ["Look! A fox in the box! Bye-bye!", 'Nhìn kìa! Có con cáo trong hộp! Tạm biệt!'],
            pic: '📦',
          },
        ],
      },
    ],
    7: [
      {
        title: 'Bữa sáng',
        scene: ['🍳', '🍞', '🍯'],
        turns: [
          {
            pet: ["Hello! Pass me the jam, please.", 'Xin chào! Làm ơn đưa giúp mình lọ mứt.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["Yes, there is.", 'Có đấy.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
            ],
            react: ["Thank you! I like jam.", 'Cảm ơn bạn! Mình thích mứt lắm.'],
            pic: '🍯',
          },
          {
            pet: ["I have juice. Here you are.", 'Mình có nước ép. Của bạn đây.'],
            reply: [
              ["Thank you!", 'Cảm ơn bạn!'],
              ["Goodbye!", 'Tạm biệt!'],
              ["She's doing a quiz.", 'Bạn ấy đang làm bài đố.'],
            ],
            react: ["The juice is yummy!", 'Nước ép ngon lắm!'],
            pic: '🧃',
          },
          {
            pet: ["The jam is yummy, too!", 'Mứt cũng ngon lắm!'],
            reply: [
              ["Yes! I like jam.", 'Ừ! Mình thích mứt.'],
              ["I can see an ox.", 'Mình nhìn thấy một con bò.'],
              ["Sorry.", 'Xin lỗi.'],
            ],
            react: ["Yummy! Thank you! Bye-bye!", 'Ngon tuyệt! Cảm ơn bạn! Tạm biệt!'],
            pic: '🍯',
          },
        ],
      },
      {
        title: 'Thạch',
        scene: ['🍮', '🧃', '🥄'],
        turns: [
          {
            pet: ["Hi! Look, jelly! I like jelly.", 'Chào bạn! Nhìn này, thạch! Mình thích thạch.'],
            reply: [
              ["Me too!", 'Mình cũng thích!'],
              ["Is there a fox?", 'Có con cáo không?'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Let's eat jelly!", 'Mình cùng ăn thạch nào!'],
            pic: '🍮',
          },
          {
            pet: ["Pass me the jelly, please.", 'Làm ơn đưa giúp mình đĩa thạch.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["No, there isn't.", 'Không có đâu.'],
              ["She's colouring a square.", 'Bạn ấy đang tô màu hình vuông.'],
            ],
            react: ["Thank you! The jelly is yummy.", 'Cảm ơn bạn! Thạch ngon quá.'],
            pic: '🍮',
          },
          {
            pet: ["Look! I have juice.", 'Nhìn này! Mình có nước ép.'],
            reply: [
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I can see a box.", 'Mình nhìn thấy một cái hộp.'],
            ],
            react: ["Here you are! Bye-bye!", 'Của bạn đây! Tạm biệt nhé!'],
            pic: '🧃',
          },
        ],
      },
      {
        title: 'Trong bếp',
        scene: ['🍳', '🍯', '🧃'],
        turns: [
          {
            pet: ["Hi! Let's play in the kitchen!", 'Chào bạn! Mình cùng chơi trong bếp nhé!'],
            reply: [
              ["OK! Great!", 'Được! Tuyệt quá!'],
              ["No, there isn't.", 'Không có đâu.'],
              ["I can see a rainbow.", 'Mình nhìn thấy cầu vồng.'],
            ],
            react: ["Look! Jam, jelly and juice!", 'Nhìn này! Mứt, thạch và nước ép!'],
            pic: '🍳',
          },
          {
            pet: ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["I like pizza.", 'Mình thích bánh pizza.'],
              ["He's riding a bike.", 'Bạn ấy đang đạp xe.'],
            ],
            react: ["Thanks! I like juice.", 'Cảm ơn bạn! Mình thích nước ép.'],
            pic: '🧃',
          },
          {
            pet: ["Here you are. Jam and jelly!", 'Của bạn đây. Mứt và thạch nè!'],
            reply: [
              ["Thank you! Yummy!", 'Cảm ơn bạn! Ngon quá!'],
              ["What's she doing?", 'Bạn ấy đang làm gì?'],
              ["Yes, there is.", 'Có đấy.'],
            ],
            react: ["I like the kitchen! Bye-bye!", 'Mình thích nhà bếp lắm! Tạm biệt!'],
            pic: '🍯',
          },
        ],
      },
    ],
    8: [
      {
        title: 'Làng của mình',
        scene: ['🏘️', '🌳', '🛣️'],
        turns: [
          {
            pet: ["Hello! This is my village.", 'Xin chào! Đây là ngôi làng của mình.'],
            reply: [
              ["Wow! I like your village.", 'Ồ! Mình thích làng của bạn.'],
              ["Pass me the jam, please.", 'Làm ơn đưa giúp mình lọ mứt.'],
              ["Yes, there is.", 'Có đấy.'],
            ],
            react: ["Thank you! Look at the road.", 'Cảm ơn bạn! Nhìn con đường kìa.'],
            pic: '🏘️',
          },
          {
            pet: ["Is there a van?", 'Có chiếc xe tải nhỏ nào không?'],
            reply: [
              ["Yes, there is.", 'Có đấy.'],
              ["I like jelly.", 'Mình thích thạch.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Yes! This is my van.", 'Đúng rồi! Đây là xe tải nhỏ của mình.'],
            pic: '🚐',
          },
          {
            pet: ["Can you draw my village?", 'Bạn có vẽ được làng của mình không?'],
            reply: [
              ["Yes, I can.", 'Có, mình vẽ được.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["She's doing a quiz.", 'Bạn ấy đang làm bài đố.'],
            ],
            react: ["Great! Let's draw! Bye-bye!", 'Tuyệt! Mình cùng vẽ nào! Tạm biệt!'],
            pic: '✏️',
          },
        ],
      },
      {
        title: 'Bóng chuyền',
        scene: ['🏐', '🏘️', '☀️'],
        turns: [
          {
            pet: ["Hi! This is a volleyball.", 'Chào bạn! Đây là quả bóng chuyền.'],
            reply: [
              ["Wow! Let's play!", 'Ồ! Mình cùng chơi nhé!'],
              ["No, there isn't.", 'Không có đâu.'],
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
            ],
            react: ["Great! Let's play volleyball!", 'Tuyệt! Mình cùng chơi bóng chuyền nhé!'],
            pic: '🏐',
          },
          {
            pet: ["Here you are!", 'Bóng của bạn đây!'],
            reply: [
              ["Thank you!", 'Cảm ơn bạn!'],
              ["Yes, I can.", 'Có, mình làm được.'],
              ["This is a van.", 'Đây là xe tải nhỏ.'],
            ],
            react: ["Wow! Good job!", 'Ồ! Bạn giỏi quá!'],
            pic: '🏐',
          },
          {
            pet: ["Look! Is he playing volleyball?", 'Nhìn kìa! Bạn ấy đang chơi bóng chuyền phải không?'],
            reply: [
              ["Yes, he is.", 'Đúng vậy.'],
              ["I like jam.", 'Mình thích mứt.'],
              ["This is a village.", 'Đây là ngôi làng.'],
            ],
            react: ["Yes! I like volleyball! Bye-bye!", 'Đúng rồi! Mình thích bóng chuyền lắm! Tạm biệt!'],
            pic: '🏐',
          },
        ],
      },
      {
        title: 'Vẽ tranh',
        scene: ['✏️', '🏘️', '🚐'],
        turns: [
          {
            pet: ["Hi! Can you draw a van?", 'Chào bạn! Bạn có vẽ được xe tải nhỏ không?'],
            reply: [
              ["Yes, I can.", 'Có, mình vẽ được.'],
              ["How are you?", 'Bạn khỏe không?'],
              ["The jam is yummy.", 'Mứt ngon quá.'],
            ],
            react: ["Great! This is my van.", 'Tuyệt! Đây là xe tải nhỏ mình vẽ.'],
            pic: '🚐',
          },
          {
            pet: ["This is my village. Look!", 'Đây là ngôi làng mình vẽ. Nhìn này!'],
            reply: [
              ["Wow! Good job!", 'Ồ! Bạn vẽ đẹp quá!'],
              ["Pass me the jelly, please.", 'Làm ơn đưa giúp mình đĩa thạch.'],
              ["No, there isn't.", 'Không có đâu.'],
            ],
            react: ["Thank you! Let's draw a volleyball.", 'Cảm ơn bạn! Mình cùng vẽ quả bóng chuyền nhé.'],
            pic: '🏘️',
          },
          {
            pet: ["Look! What can you see?", 'Nhìn này! Bạn nhìn thấy gì?'],
            reply: [
              ["I can see a volleyball.", 'Mình nhìn thấy quả bóng chuyền.'],
              ["Here you are.", 'Của bạn đây.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! My volleyball! Bye-bye!", 'Đúng rồi! Quả bóng chuyền mình vẽ đó! Tạm biệt!'],
            pic: '🏐',
          },
        ],
      },
    ],
    9: [
      {
        title: 'Cửa hàng thực phẩm',
        scene: ['🛒', '🍠', '🥛'],
        turns: [
          {
            pet: ["Hello! Look, a grocery store!", 'Xin chào! Nhìn kìa, cửa hàng thực phẩm!'],
            reply: [
              ["Great! Let's go!", 'Tuyệt! Mình vào thôi!'],
              ["Yes, I can.", 'Có, mình làm được.'],
              ["This is a fox.", 'Đây là con cáo.'],
            ],
            react: ["Look! Yogurt and yams!", 'Nhìn kìa! Sữa chua và khoai lang!'],
            pic: '🛒',
          },
          {
            pet: ["What do you want?", 'Bạn muốn mua gì?'],
            reply: [
              ["I want some yogurt.", 'Mình muốn sữa chua.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["OK! Here you are.", 'Được! Sữa chua của bạn đây.'],
            pic: '🛒',
          },
          {
            pet: ["I want some yams.", 'Mình muốn mua khoai lang.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["What's your name?", 'Bạn tên là gì?'],
              ["Yes, there is.", 'Có đấy.'],
            ],
            react: ["Thank you! I like yams. Bye!", 'Cảm ơn bạn! Mình thích khoai lang. Tạm biệt!'],
            pic: '🍠',
          },
        ],
      },
      {
        title: 'Cái yo-yo',
        scene: ['🪀', '🛒', '🎈'],
        turns: [
          {
            pet: ["Look! Can you see the yo-yos?", 'Nhìn kìa! Bạn có nhìn thấy mấy cái yo-yo không?'],
            reply: [
              ["Yes, I can.", 'Có, mình nhìn thấy.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Wow! I want some yo-yos!", 'Ồ! Mình muốn mấy cái yo-yo!'],
            pic: '🪀',
          },
          {
            pet: ["Here you are. A yo-yo!", 'Của bạn đây. Một cái yo-yo!'],
            reply: [
              ["Thank you!", 'Cảm ơn bạn!'],
              ["No, there isn't.", 'Không có đâu.'],
              ["I can see a rainbow.", 'Mình nhìn thấy cầu vồng.'],
            ],
            react: ["Let's play with the yo-yos!", 'Mình cùng chơi yo-yo nhé!'],
            pic: '🪀',
          },
          {
            pet: ["Look! Is she playing with a yo-yo?", 'Nhìn kìa! Bạn ấy đang chơi yo-yo phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
              ["This is a village.", 'Đây là ngôi làng.'],
            ],
            react: ["Yes! I like yo-yos! Bye-bye!", 'Đúng rồi! Mình thích yo-yo lắm! Tạm biệt!'],
            pic: '👧',
          },
        ],
      },
      {
        title: 'Sữa chua',
        scene: ['🛒', '🥛', '🍠'],
        turns: [
          {
            pet: ["Hi! I want some yogurt.", 'Chào bạn! Mình muốn mua sữa chua.'],
            reply: [
              ["Me too!", 'Mình cũng muốn!'],
              ["No, there isn't.", 'Không có đâu.'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["OK! Let's go!", 'Được! Mình đi nào!'],
          },
          {
            pet: ["Can you see the yogurt?", 'Bạn có nhìn thấy sữa chua không?'],
            reply: [
              ["Yes, I can. Look!", 'Có, mình thấy rồi. Nhìn kìa!'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["This is a van.", 'Đây là xe tải nhỏ.'],
            ],
            react: ["Great! Good job!", 'Tuyệt! Bạn giỏi quá!'],
            pic: '🛒',
          },
          {
            pet: ["Pass me the yogurt, please.", 'Làm ơn đưa giúp mình hộp sữa chua.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["Yes, I can.", 'Có, mình làm được.'],
              ["I can see a road.", 'Mình nhìn thấy một con đường.'],
            ],
            react: ["Thank you! Yummy yogurt! Bye-bye!", 'Cảm ơn bạn! Sữa chua ngon quá! Tạm biệt!'],
          },
        ],
      },
    ],
    10: [
      {
        title: 'Đi sở thú',
        scene: ['🦓', '🦁', '🐘'],
        turns: [
          {
            pet: ["Hello! Let's go to the zoo!", 'Xin chào! Mình cùng đi sở thú nhé!'],
            reply: [
              ["Yes! I like the zoo.", 'Ừ! Mình thích sở thú.'],
              ["Here you are.", 'Của bạn đây.'],
              ["No, there isn't.", 'Không có đâu.'],
            ],
            react: ["Me too! Look!", 'Mình cũng thích! Nhìn kìa!'],
          },
          {
            pet: ["That's a zebra.", 'Kia là con ngựa vằn.'],
            reply: [
              ["Wow! I can see the zebra.", 'Ồ! Mình nhìn thấy ngựa vằn rồi.'],
              ["Pass me the jam, please.", 'Làm ơn đưa giúp mình lọ mứt.'],
              ["Yes, I can.", 'Có, mình làm được.'],
            ],
            react: ["Hello, zebra!", 'Chào ngựa vằn!'],
            pic: '🦓',
          },
          {
            pet: ["Do you like zebras?", 'Bạn có thích ngựa vằn không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["I want some yogurt.", 'Mình muốn sữa chua.'],
              ["That's a van.", 'Kia là xe tải nhỏ.'],
            ],
            react: ["Me too! I like the zoo! Bye-bye!", 'Mình cũng thích! Mình thích sở thú lắm! Tạm biệt!'],
            pic: '🦓',
          },
        ],
      },
      {
        title: 'Con bò u',
        scene: ['🐄', '🦓', '🌳'],
        turns: [
          {
            pet: ["Hi! Look! That's a zebu.", 'Chào bạn! Nhìn kìa! Kia là con bò u.'],
            reply: [
              ["Wow! A zebu!", 'Ồ! Con bò u!'],
              ["Yes, I do.", 'Có, mình thích.'],
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
            ],
            react: ["The zebu is big!", 'Con bò u to quá!'],
            pic: '🐄',
          },
          {
            pet: ["Is there a zebra?", 'Có con ngựa vằn nào không?'],
            reply: [
              ["Yes, there is.", 'Có đấy.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
              ["How are you?", 'Bạn khỏe không?'],
            ],
            react: ["Yes! That's a zebra!", 'Đúng rồi! Kia là con ngựa vằn!'],
            pic: '🦓',
          },
          {
            pet: ["Do you like zebus?", 'Bạn có thích bò u không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["She's doing a quiz.", 'Bạn ấy đang làm bài đố.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Me too! Bye-bye, zebu!", 'Mình cũng thích! Tạm biệt bò u nhé!'],
            pic: '🐄',
          },
        ],
      },
      {
        title: 'Đoán con vật',
        scene: ['🦓', '🐄', '🦒'],
        turns: [
          {
            pet: ["Let's play! Look!", 'Mình cùng chơi nhé! Nhìn kìa!'],
            reply: [
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
              ["That's a zebu.", 'Kia là con bò u.'],
              ["That's a fox.", 'Kia là con cáo.'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi quá!'],
            pic: '🦓',
          },
          {
            pet: ["And look!", 'Còn đây nữa! Nhìn kìa!'],
            reply: [
              ["That's a zebu.", 'Kia là con bò u.'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
              ["That's a box.", 'Kia là cái hộp.'],
            ],
            react: ["Yes! You're great!", 'Đúng rồi! Bạn giỏi lắm!'],
            pic: '🐄',
          },
          {
            pet: ["Do you like the zoo?", 'Bạn có thích sở thú không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
              ["Pass me the jelly, please.", 'Làm ơn đưa giúp mình đĩa thạch.'],
            ],
            react: ["Me too! Bye-bye!", 'Mình cũng thích! Tạm biệt nhé!'],
          },
        ],
      },
    ],
    11: [
      {
        title: 'Cầu trượt',
        scene: ['🎠', '🌳', '☀️'],
        turns: [
          {
            pet: ["Hello! Look! They're sliding.", 'Xin chào! Nhìn kìa! Các bạn ấy đang chơi cầu trượt.'],
            reply: [
              ["Wow! Let's go sliding!", 'Ồ! Mình cùng đi chơi cầu trượt nhé!'],
              ["Yes, I do.", 'Có, mình thích.'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
            ],
            react: ["Yay! I'm sliding! Look!", 'Hoan hô! Mình đang trượt nè! Nhìn này!'],
          },
          {
            pet: ["What's she doing?", 'Bạn ấy đang làm gì?'],
            reply: [
              ["She's riding a bike.", 'Bạn ấy đang đạp xe.'],
              ["I want some yogurt.", 'Mình muốn sữa chua.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Yes! I like riding, too.", 'Đúng rồi! Mình cũng thích đạp xe.'],
            pic: '🚲',
          },
          {
            pet: ["Is he driving a car?", 'Bạn ấy đang lái ô tô phải không?'],
            reply: [
              ["Yes, he is.", 'Đúng vậy.'],
              ["I like pasta.", 'Mình thích mì Ý.'],
              ["That's a zebu.", 'Kia là con bò u.'],
            ],
            react: ["Yes! I like the playground! Bye!", 'Đúng rồi! Mình thích sân chơi lắm! Tạm biệt!'],
            pic: '🚗',
          },
        ],
      },
      {
        title: 'Lái ô tô',
        scene: ['🚗', '🚙', '🎠'],
        turns: [
          {
            pet: ["Hi! Look, I'm driving a car!", 'Chào bạn! Nhìn này, mình đang lái ô tô!'],
            reply: [
              ["Wow! Good job!", 'Ồ! Giỏi quá!'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
              ["Yes, there is.", 'Có đấy.'],
            ],
            react: ["Thank you! It's fun!", 'Cảm ơn bạn! Vui lắm!'],
            pic: '🚗',
          },
          {
            pet: ["Look! They're driving cars.", 'Nhìn kìa! Các bạn ấy đang lái ô tô.'],
            reply: [
              ["Wow! Great!", 'Ồ! Tuyệt quá!'],
              ["Pass me the jam, please.", 'Làm ơn đưa giúp mình lọ mứt.'],
              ["Yes, I can.", 'Có, mình làm được.'],
            ],
            react: ["Here you are. Let's drive!", 'Xe của bạn đây. Mình cùng lái nhé!'],
            pic: '🚙',
          },
          {
            pet: ["What's he doing?", 'Bạn ấy đang làm gì?'],
            reply: [
              ["He's driving a car.", 'Bạn ấy đang lái ô tô.'],
              ["I can see a river.", 'Mình nhìn thấy một dòng sông.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Yes! Beep beep! Bye-bye!", 'Đúng rồi! Bíp bíp! Tạm biệt!'],
            pic: '🚗',
          },
        ],
      },
      {
        title: 'Sân chơi',
        scene: ['🎠', '🚴', '🌳'],
        turns: [
          {
            pet: ["Hi! How are you?", 'Chào bạn! Bạn khỏe không?'],
            reply: [
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
              ["I want some yo-yos.", 'Mình muốn mấy cái yo-yo.'],
            ],
            react: ["Great! Let's go to the playground!", 'Tuyệt! Mình cùng ra sân chơi nhé!'],
          },
          {
            pet: ["I'm riding a bike. Look!", 'Mình đang đạp xe nè. Nhìn này!'],
            reply: [
              ["Wow! Great!", 'Ồ! Tuyệt quá!'],
              ["Yes, I do.", 'Có, mình thích.'],
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
            ],
            react: ["Thank you! Let's go sliding!", 'Cảm ơn bạn! Mình đi chơi cầu trượt nào!'],
            pic: '🚴',
          },
          {
            pet: ["Look! Is she sliding?", 'Nhìn kìa! Bạn ấy đang chơi cầu trượt phải không?'],
            reply: [
              ["Yes, she is.", 'Đúng vậy.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
              ["That's a zebu.", 'Kia là con bò u.'],
            ],
            react: ["Yes! I like sliding! Bye-bye!", 'Đúng rồi! Mình thích chơi cầu trượt lắm! Tạm biệt!'],
            pic: '👧',
          },
        ],
      },
    ],
    12: [
      {
        title: 'Quán cà phê',
        scene: ['☕', '🍰', '🍇'],
        turns: [
          {
            pet: ["Hello! What do you want?", 'Xin chào! Bạn muốn ăn gì?'],
            reply: [
              ["I want some cake.", 'Mình muốn ăn bánh ngọt.'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
            ],
            react: ["OK! The cake is on the table.", 'Được! Bánh ngọt ở trên bàn kìa.'],
            pic: '☕',
          },
          {
            pet: ["Look! The grapes are on the table.", 'Nhìn kìa! Nho ở trên bàn.'],
            reply: [
              ["Yummy! I like grapes.", 'Ngon quá! Mình thích nho.'],
              ["Is there a fox?", 'Có con cáo không?'],
              ["He's driving a car.", 'Bạn ấy đang lái ô tô.'],
            ],
            react: ["Me too! Here you are.", 'Mình cũng thích! Nho của bạn đây.'],
            pic: '🍇',
          },
          {
            pet: ["Pass me the cake, please.", 'Làm ơn đưa giúp mình bánh ngọt.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["Yes, I can.", 'Có, mình làm được.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
            ],
            react: ["Thank you! The cake is yummy! Bye!", 'Cảm ơn bạn! Bánh ngon quá! Tạm biệt!'],
            pic: '🍰',
          },
        ],
      },
      {
        title: 'Táo và chuối',
        scene: ['🍎', '🍌', '🍽️'],
        turns: [
          {
            pet: ["Hi! Is there an apple?", 'Chào bạn! Có quả táo nào không?'],
            reply: [
              ["Yes, there is.", 'Có đấy.'],
              ["I want some yo-yos.", 'Mình muốn mấy cái yo-yo.'],
              ["They're driving cars.", 'Các bạn ấy đang lái ô tô.'],
            ],
            react: ["Yes! The apple is on the table.", 'Đúng rồi! Quả táo ở trên bàn.'],
            pic: '🍎',
          },
          {
            pet: ["Can you see the bananas?", 'Bạn có nhìn thấy chuối không?'],
            reply: [
              ["Yes! They're on the table.", 'Có! Chuối ở trên bàn.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Great! I like bananas.", 'Tuyệt! Mình thích chuối lắm.'],
            pic: '🍌',
          },
          {
            pet: ["What do you want?", 'Bạn muốn ăn gì?'],
            reply: [
              ["I want some bananas.", 'Mình muốn ăn chuối.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
              ["That's a zebu.", 'Kia là con bò u.'],
            ],
            react: ["Here you are. Bye-bye!", 'Chuối của bạn đây. Tạm biệt nhé!'],
            pic: '🍌',
          },
        ],
      },
      {
        title: 'Bàn tiệc',
        scene: ['🍇', '🍰', '🍎'],
        turns: [
          {
            pet: ["Look! What can you see?", 'Nhìn này! Bạn nhìn thấy gì?'],
            reply: [
              ["I can see a cake.", 'Mình nhìn thấy một cái bánh ngọt.'],
              ["She's riding a bike.", 'Bạn ấy đang đạp xe.'],
              ["Thank you!", 'Cảm ơn bạn!'],
            ],
            react: ["Yes! A big cake!", 'Đúng rồi! Một cái bánh thật to!'],
            pic: '🍰',
          },
          {
            pet: ["Pass me the grapes, please.", 'Làm ơn đưa giúp mình chùm nho.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["No, there isn't.", 'Không có đâu.'],
              ["I can see a road.", 'Mình nhìn thấy một con đường.'],
            ],
            react: ["Thank you! I like grapes.", 'Cảm ơn bạn! Mình thích nho.'],
            pic: '🍇',
          },
          {
            pet: ["Do you like cake?", 'Bạn có thích bánh ngọt không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["That's a table.", 'Kia là cái bàn.'],
              ["They're driving cars.", 'Các bạn ấy đang lái ô tô.'],
            ],
            react: ["Me too! Yummy, yummy! Bye-bye!", 'Mình cũng thích! Ngon tuyệt! Tạm biệt!'],
            pic: '🍰',
          },
        ],
      },
    ],
    13: [
      {
        title: 'Giờ học đếm số',
        scene: ['🔢', '✏️', '🏫'],
        turns: [
          {
            pet: ["Hello! Let's count! Eleven, twelve…", 'Xin chào! Mình cùng đếm nhé! Mười một, mười hai…'],
            reply: [
              ["Thirteen!", 'Mười ba!'],
              ["Eleven!", 'Mười một!'],
              ["Goodbye!", 'Tạm biệt!'],
            ],
            react: ["Yes! Fourteen, fifteen! Good job!", 'Đúng rồi! Mười bốn, mười lăm! Giỏi quá!'],
            pic: '🔢',
          },
          {
            pet: ["What number is it?", 'Đó là số mấy?'],
            reply: [
              ["It's fourteen.", 'Đó là số mười bốn.'],
              ["I want some cake.", 'Mình muốn bánh ngọt.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Great! You can count!", 'Tuyệt! Bạn đếm giỏi quá!'],
            pic: '1️⃣4️⃣',
          },
          {
            pet: ["Can you count to fifteen?", 'Bạn có đếm được đến mười lăm không?'],
            reply: [
              ["Yes, I can.", 'Có, mình đếm được.'],
              ["It's eleven.", 'Đó là số mười một.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
            ],
            react: ["Wow! Good job! Bye-bye!", 'Ồ! Bạn giỏi quá! Tạm biệt!'],
            pic: '🔢',
          },
        ],
      },
      {
        title: 'Bài đố số',
        scene: ['📝', '🔢', '❓'],
        turns: [
          {
            pet: ["Hi! Let's do a number quiz!", 'Chào bạn! Mình cùng làm bài đố về số nhé!'],
            reply: [
              ["OK! Let's play!", 'Được! Mình cùng chơi nào!'],
              ["It's thirteen.", 'Đó là số mười ba.'],
              ["Pass me the jelly, please.", 'Làm ơn đưa giúp mình đĩa thạch.'],
            ],
            react: ["Look at the number!", 'Nhìn con số này nhé!'],
            pic: '📝',
          },
          {
            pet: ["What number is it?", 'Đó là số mấy?'],
            reply: [
              ["It's eleven.", 'Đó là số mười một.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
            ],
            react: ["Yes! Eleven! Good job!", 'Đúng rồi! Mười một! Giỏi quá!'],
            pic: '1️⃣1️⃣',
          },
          {
            pet: ["Twelve, thirteen, fourteen…", 'Mười hai, mười ba, mười bốn…'],
            reply: [
              ["Fifteen!", 'Mười lăm!'],
              ["Twelve!", 'Mười hai!'],
              ["Hello!", 'Xin chào!'],
            ],
            react: ["Yes! You're great! Bye-bye!", 'Đúng rồi! Bạn giỏi lắm! Tạm biệt!'],
            pic: '🔢',
          },
        ],
      },
      {
        title: 'Bàn tính',
        scene: ['🧮', '✏️', '🔢'],
        turns: [
          {
            pet: ["Hi! What number is it?", 'Chào bạn! Đó là số mấy?'],
            reply: [
              ["It's twelve.", 'Đó là số mười hai.'],
              ["I like grapes.", 'Mình thích nho.'],
              ["Pass me the cake, please.", 'Làm ơn đưa giúp mình bánh ngọt.'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi lắm!'],
            pic: '1️⃣2️⃣',
          },
          {
            pet: ["And what number is it?", 'Còn đây là số mấy?'],
            reply: [
              ["It's thirteen.", 'Đó là số mười ba.'],
              ["Here you are.", 'Của bạn đây.'],
              ["He's driving a car.", 'Bạn ấy đang lái ô tô.'],
            ],
            react: ["Yes! You can count!", 'Đúng rồi! Bạn đếm giỏi ghê!'],
            pic: '1️⃣3️⃣',
          },
          {
            pet: ["Can you draw a square?", 'Bạn có vẽ được hình vuông không?'],
            reply: [
              ["Yes, I can.", 'Có, mình vẽ được.'],
              ["It's fourteen.", 'Đó là số mười bốn.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
            ],
            react: ["Great! Good job! Bye-bye!", 'Tuyệt! Giỏi lắm! Tạm biệt nhé!'],
            pic: '✏️',
          },
        ],
      },
    ],
    14: [
      {
        title: 'Sinh nhật anh trai',
        scene: ['🎂', '👦', '🏠'],
        turns: [
          {
            pet: ["Hello! He's my brother.", 'Xin chào! Đây là anh trai của mình.'],
            reply: [
              ["Hi! How are you?", 'Em chào anh! Anh khỏe không ạ?'],
              ["That's a zebu.", 'Kia là con bò u.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
            ],
            react: ["He's fine, thank you!", 'Anh ấy khỏe, cảm ơn bạn!'],
            pic: '👦',
          },
          {
            pet: ["It's my brother's birthday!", 'Hôm nay là sinh nhật anh trai mình!'],
            reply: [
              ["Happy birthday!", 'Chúc mừng sinh nhật anh!'],
              ["Pass me the jam, please.", 'Làm ơn đưa giúp mình lọ mứt.'],
              ["It's fifteen.", 'Đó là số mười lăm.'],
            ],
            react: ["Thank you! Look at the cake!", 'Cảm ơn bạn! Nhìn cái bánh kìa!'],
            pic: '🎂',
          },
          {
            pet: ["How old is he? Look!", 'Anh ấy bao nhiêu tuổi? Nhìn này!'],
            reply: [
              ["He's nineteen.", 'Anh ấy mười chín tuổi.'],
              ["That's a table.", 'Kia là cái bàn.'],
              ["I want some grapes.", 'Mình muốn ăn nho.'],
            ],
            react: ["Yes! Let's eat cake! Bye-bye!", 'Đúng rồi! Mình cùng ăn bánh nào! Tạm biệt!'],
            pic: '1️⃣9️⃣',
          },
        ],
      },
      {
        title: 'Bà của mình',
        scene: ['👵', '🏠', '🍰'],
        turns: [
          {
            pet: ["Hi! This is my grandmother.", 'Chào bạn! Đây là bà của mình.'],
            reply: [
              ["Hello! How are you?", 'Cháu chào bà! Bà có khỏe không ạ?'],
              ["That's a zebra.", 'Kia là con ngựa vằn.'],
              ["Pass me the juice, please.", 'Làm ơn đưa giúp mình nước ép.'],
            ],
            react: ["She's fine, thank you!", 'Bà khỏe lắm, cảm ơn bạn!'],
            pic: '👵',
          },
          {
            pet: ["Look! The cake is on the table.", 'Nhìn kìa! Bánh ngọt ở trên bàn.'],
            reply: [
              ["Wow! Yummy!", 'Ồ! Ngon quá!'],
              ["He's nineteen.", 'Anh ấy mười chín tuổi.'],
              ["Yes, there is.", 'Có đấy.'],
            ],
            react: ["My grandmother's cake is yummy!", 'Bánh bà mình làm ngon lắm!'],
            pic: '🍰',
          },
          {
            pet: ["Do you like my grandmother?", 'Bạn có quý bà của mình không?'],
            reply: [
              ["Yes, I do!", 'Có, mình quý bà lắm!'],
              ["It's eleven.", 'Đó là số mười một.'],
              ["They're riding bikes.", 'Các bạn ấy đang đạp xe.'],
            ],
            react: ["She likes you, too! Bye-bye!", 'Bà cũng quý bạn lắm! Tạm biệt!'],
            pic: '👵',
          },
        ],
      },
      {
        title: 'Chị gái',
        scene: ['👧', '🏠', '🎈'],
        turns: [
          {
            pet: ["Look! She's my sister.", 'Nhìn này! Đây là chị gái của mình.'],
            reply: [
              ["Hi! What's your name?", 'Em chào chị! Chị tên là gì ạ?'],
              ["It's twelve.", 'Đó là số mười hai.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
            ],
            react: ["Her name's Mai. She's sixteen.", 'Chị ấy tên là Mai. Chị ấy mười sáu tuổi.'],
            pic: '👧',
          },
          {
            pet: ["How old is my sister?", 'Chị gái mình bao nhiêu tuổi?'],
            reply: [
              ["She's sixteen.", 'Chị ấy mười sáu tuổi.'],
              ["I can see a road.", 'Mình nhìn thấy một con đường.'],
              ["Here you are.", 'Của bạn đây.'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Bạn nhớ giỏi quá!'],
            pic: '1️⃣6️⃣',
          },
          {
            pet: ["Let's play with my sister!", 'Mình cùng chơi với chị gái mình nhé!'],
            reply: [
              ["OK! Let's play!", 'Được! Mình cùng chơi nào!'],
              ["It's thirteen.", 'Đó là số mười ba.'],
              ["Pass me the cake, please.", 'Làm ơn đưa giúp mình bánh ngọt.'],
            ],
            react: ["Great! She says hello! Bye-bye!", 'Tuyệt! Chị ấy chào bạn đó! Tạm biệt!'],
          },
        ],
      },
    ],
    15: [
      {
        title: 'Mua giày',
        scene: ['👟', '🛍️', '👗'],
        turns: [
          {
            pet: ["Hello! Look at the shoes!", 'Xin chào! Nhìn đôi giày kìa!'],
            reply: [
              ["Wow! I like the shoes.", 'Ồ! Mình thích đôi giày đó.'],
              ["He's nineteen.", 'Anh ấy mười chín tuổi.'],
              ["Pass me the jelly, please.", 'Làm ơn đưa giúp mình đĩa thạch.'],
            ],
            react: ["Me too! Let's look at the shirts.", 'Mình cũng thích! Mình cùng xem áo sơ mi nhé.'],
            pic: '👟',
          },
          {
            pet: ["Where are the shirts?", 'Áo sơ mi ở đâu nhỉ?'],
            reply: [
              ["Over there.", 'Ở đằng kia.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["She's my sister.", 'Đây là chị gái của mình.'],
            ],
            react: ["Thank you! I like the shirts.", 'Cảm ơn bạn! Mình thích áo sơ mi.'],
            pic: '👔',
          },
          {
            pet: ["I want some shorts.", 'Mình muốn mua quần soóc.'],
            reply: [
              ["The shorts are over there.", 'Quần soóc ở đằng kia kìa.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["It's twelve.", 'Đó là số mười hai.'],
            ],
            react: ["Great! Thank you! Bye-bye!", 'Tuyệt! Cảm ơn bạn! Tạm biệt!'],
            pic: '🩳',
          },
        ],
      },
      {
        title: 'Quần soóc',
        scene: ['🩳', '☀️', '🛍️'],
        turns: [
          {
            pet: ["Hi! Where are the shorts?", 'Chào bạn! Quần soóc ở đâu nhỉ?'],
            reply: [
              ["Over there.", 'Ở đằng kia.'],
              ["They're sliding.", 'Các bạn ấy đang chơi cầu trượt.'],
              ["I want some yogurt.", 'Mình muốn sữa chua.'],
            ],
            react: ["Thanks! Look at the shorts!", 'Cảm ơn bạn! Nhìn quần soóc kìa!'],
            pic: '🩳',
          },
          {
            pet: ["Do you like the shorts?", 'Bạn có thích quần soóc này không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["Over there.", 'Ở đằng kia.'],
              ["He's my brother.", 'Đây là anh trai của mình.'],
            ],
            react: ["Me too! Let's look at the shoes.", 'Mình cũng thích! Mình cùng xem giày nhé.'],
            pic: '🩳',
          },
          {
            pet: ["Where are the shoes?", 'Đôi giày ở đâu nhỉ?'],
            reply: [
              ["Over there.", 'Ở đằng kia.'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
              ["It's fourteen.", 'Đó là số mười bốn.'],
            ],
            react: ["Thank you! Wow, the shoes! Bye-bye!", 'Cảm ơn bạn! Ồ, đôi giày kìa! Tạm biệt!'],
            pic: '👟',
          },
        ],
      },
      {
        title: 'Đoán quần áo',
        scene: ['👔', '👕', '👟'],
        turns: [
          {
            pet: ["Let's play! Look!", 'Mình cùng chơi nhé! Nhìn này!'],
            reply: [
              ["The shoes!", 'Đôi giày!'],
              ["The shirts!", 'Áo sơ mi!'],
              ["The shorts!", 'Quần soóc!'],
            ],
            react: ["Yes! Good job!", 'Đúng rồi! Giỏi quá!'],
            pic: '👟',
          },
          {
            pet: ["And look!", 'Còn đây nữa! Nhìn này!'],
            reply: [
              ["The shorts!", 'Quần soóc!'],
              ["The shoes!", 'Đôi giày!'],
              ["The shirts!", 'Áo sơ mi!'],
            ],
            react: ["Yes! You're great!", 'Đúng rồi! Bạn giỏi lắm!'],
            pic: '🩳',
          },
          {
            pet: ["Do you like the shirts?", 'Bạn có thích áo sơ mi không?'],
            reply: [
              ["Yes, I do.", 'Có, mình thích.'],
              ["Over there.", 'Ở đằng kia.'],
              ["It's eleven.", 'Đó là số mười một.'],
            ],
            react: ["Me too! Bye-bye!", 'Mình cũng thích! Tạm biệt nhé!'],
            pic: '👔',
          },
        ],
      },
    ],
    16: [
      {
        title: 'Lều trại',
        scene: ['⛺', '🏕️', '🌙'],
        turns: [
          {
            pet: ["Hello! This is my tent.", 'Xin chào! Đây là cái lều của mình.'],
            reply: [
              ["Wow! I like your tent.", 'Ồ! Mình thích lều của bạn.'],
              ["Over there.", 'Ở đằng kia.'],
              ["She's sixteen.", 'Chị ấy mười sáu tuổi.'],
            ],
            react: ["Thank you! Let's play in the tent.", 'Cảm ơn bạn! Mình cùng chơi trong lều nhé.'],
            pic: '⛺',
          },
          {
            pet: ["Where's the blanket?", 'Cái chăn ở đâu nhỉ?'],
            reply: [
              ["It's in the tent.", 'Nó ở trong lều.'],
              ["It's fifteen.", 'Đó là số mười lăm.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
            ],
            react: ["Yes! Thank you!", 'Đúng rồi! Cảm ơn bạn!'],
            pic: '⛺',
          },
          {
            pet: ["Is the teapot on the table?", 'Ấm trà có ở trên bàn không?'],
            reply: [
              ["Yes, it is.", 'Có, nó ở trên bàn.'],
              ["I'm fine, thank you.", 'Mình khỏe, cảm ơn bạn.'],
              ["He's my brother.", 'Đây là anh trai của mình.'],
            ],
            react: ["Yes! Good job! Bye-bye!", 'Đúng rồi! Giỏi quá! Tạm biệt!'],
            pic: '🍵',
          },
        ],
      },
      {
        title: 'Ấm trà',
        scene: ['🍵', '⛺', '🔥'],
        turns: [
          {
            pet: ["Hi! Look, a teapot!", 'Chào bạn! Nhìn kìa, một cái ấm trà!'],
            reply: [
              ["Wow! I can see the teapot.", 'Ồ! Mình nhìn thấy ấm trà rồi.'],
              ["She's my sister.", 'Đây là chị gái của mình.'],
              ["It's thirteen.", 'Đó là số mười ba.'],
            ],
            react: ["The teapot is on the table.", 'Ấm trà ở trên bàn đó.'],
            pic: '🍵',
          },
          {
            pet: ["Is the teapot near the tent?", 'Ấm trà có ở gần lều không?'],
            reply: [
              ["No, it isn't. It's on the table.", 'Không. Nó ở trên bàn.'],
              ["Happy birthday!", 'Chúc mừng sinh nhật!'],
              ["I want some yams.", 'Mình muốn khoai lang.'],
            ],
            react: ["Good job! Let's have tea!", 'Giỏi quá! Mình cùng uống trà nhé!'],
            pic: '⛺',
          },
          {
            pet: ["Pass me the teapot, please.", 'Làm ơn đưa giúp mình ấm trà.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["No, it isn't.", 'Không phải.'],
              ["It's twelve.", 'Đó là số mười hai.'],
            ],
            react: ["Thank you! Yummy tea! Bye-bye!", 'Cảm ơn bạn! Trà ngon quá! Tạm biệt!'],
            pic: '🍵',
          },
        ],
      },
      {
        title: 'Chúc ngủ ngon',
        scene: ['🌙', '⭐', '⛺'],
        turns: [
          {
            pet: ["Hi! Pass me the blanket, please.", 'Chào bạn! Làm ơn đưa giúp mình cái chăn.'],
            reply: [
              ["Here you are.", 'Của bạn đây.'],
              ["It's fourteen.", 'Đó là số mười bốn.'],
              ["She's riding a bike.", 'Bạn ấy đang đạp xe.'],
            ],
            react: ["Thank you! The blanket is in the tent.", 'Cảm ơn bạn! Cái chăn ở trong lều rồi.'],
          },
          {
            pet: ["Is the blanket near the tent?", 'Cái chăn có ở gần lều không?'],
            reply: [
              ["No, it isn't. It's in the tent.", 'Không. Nó ở trong lều.'],
              ["Me too!", 'Mình cũng vậy!'],
              ["It's eleven.", 'Đó là số mười một.'],
            ],
            react: ["Great! Let's sleep in the tent.", 'Tuyệt! Mình cùng ngủ trong lều nhé.'],
            pic: '⛺',
          },
          {
            pet: ["Thank you! Goodbye!", 'Cảm ơn bạn nhé! Tạm biệt!'],
            reply: [
              ["Goodbye!", 'Tạm biệt!'],
              ["Hello!", 'Xin chào!'],
              ["It's in the tent.", 'Nó ở trong lều.'],
            ],
            react: ["Bye-bye! Good night!", 'Tạm biệt! Chúc bạn ngủ ngon!'],
            pic: '🌙',
          },
        ],
      },
    ],
  };
})(window.App);

/* Dạng bài "pettalk": trò chuyện tiếng Anh với thú cưng (dùng App.TATalk ở trên).
   Thú cưng nói một câu (máy đọc tiếng Anh, có hình minh họa), bé chọn câu đáp hợp nhất trong 3 câu.
   Đúng: câu của bé hiện lên, máy đọc, thú cưng đáp lại rồi nói tiếp. Sai: hiện nghĩa tiếng Việt câu của thú cưng để bé hiểu.
   Nghĩa tiếng Việt ẩn sẵn (bấm 🇻🇳 để xem) để bé tập nghe hiểu tiếng Anh. Xong 3 lượt gọi api.done(đúng ngay cả 3 lượt). */
(function (App) {
  'use strict';
  const U = App.U;
  const { h, pick, shuffle } = U;
  const QT = App.QTypes;
  const noop = () => {};
  const shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const dur = (en, rate = 0.85) => Math.min(5200, 700 + (en.length * 62) / rate);
  const HMM = ['Hmm… 🤔', 'Oops! Try again!', 'Listen again! 👂'];

  QT.pettalk = {
    render(q, area, api) {
      const d = q.dlg;
      const st = App.Store.state;
      let t = 0, mistakes = 0, finished = false, busy = false, showVi = false;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (!finished || fn.final) fn(); }, ms));
      const scene = h('div.tk-scene', d.scene.map((e, k) => h('span', { style: { animationDelay: k * 0.4 + 's' } }, e)), h('b', d.title));
      const log = h('div.tk-log');
      const opts = h('div.tk-opts');
      const viBtn = h('button.btn.small.white.tk-vi-btn', { type: 'button' }, '🇻🇳 Nghĩa');
      viBtn.addEventListener('click', () => { App.Sound.play('tap'); showVi = !showVi; box.classList.toggle('vi', showVi); viBtn.classList.toggle('orange', showVi); viBtn.classList.toggle('white', !showVi); });
      const box = h('div.tk-box', scene, log, h('div.tk-foot', opts, viBtn));
      area.append(box);
      const scroll = () => setTimeout(() => { const last = log.lastElementChild; if (last) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
      const hear = (en, rate) => App.Speech.speak(en, 'en', rate ? { rate } : {});
      const speakBtns = (en) => [
        h('button.tk-say', { type: 'button', 'aria-label': 'Nghe lại', onclick: (e) => { e.stopPropagation(); hear(en); } }, '🔊'),
        h('button.tk-say', { type: 'button', 'aria-label': 'Nghe chậm', onclick: (e) => { e.stopPropagation(); hear(en, 0.6); } }, '🐢')];
      function petSays([en, vi], pic, cls = '') {
        const petEl = App.UI.pet(st.pet, 3.2, { grow: false });
        const row = h('div.tk-row.pet', { class: cls }, petEl,
          h('div.tk-b', pic ? h('span.tk-pic', pic) : null, h('div.tk-txt', h('div.tk-en', en), h('div.tk-vi', vi)), h('div.tk-btns', speakBtns(en))));
        log.appendChild(row);
        App.UI.petAnim(petEl, 'jump');
        hear(en);
        scroll();
        return row;
      }
      function kidSays([en, vi]) {
        log.appendChild(h('div.tk-row.kid', h('div.tk-b', h('div.tk-txt', h('div.tk-en', en), h('div.tk-vi', vi))), h('span.tk-me', '🧒')));
        hear(en);
        scroll();
      }
      function ask() {
        const turn = d.turns[t];
        const row = petSays(turn.pet, turn.pic);
        opts.innerHTML = '';
        busy = false;
        shuffle(turn.reply.map((r, k) => [r, k === 0])).forEach(([r, ok]) => {
          const b = h('button.tk-opt', { type: 'button' }, h('span.tk-en', r[0]), h('span.tk-vi', r[1]),
            h('span.tk-hear', { role: 'button', 'aria-label': 'Nghe câu này', onclick: (e) => { e.stopPropagation(); hear(r[0]); } }, '🔊'));
          b.addEventListener('click', () => choose(b, r, ok, turn, row));
          opts.appendChild(b);
        });
      }
      function choose(b, r, ok, turn, row) {
        if (busy || finished) return;
        if (!ok) {
          mistakes++;
          App.Sound.play('wrong');
          b.classList.add('wrong');
          b.disabled = true;
          shake(opts);
          row.classList.add('show-vi'); // hiện nghĩa câu của thú cưng để bé hiểu
          const p = row.querySelector('.pet');
          if (p) App.UI.petAnim(p, 'oops');
          App.Speech.say([[pick(HMM).replace(/[^\w\s!?…'.]/g, ''), 'en'], [turn.pet[0], 'en', 0.7]]);
          return;
        }
        busy = true;
        App.Sound.play('correct');
        opts.innerHTML = '';
        kidSays(r);
        later(() => {
          petSays(turn.react, null, 'react');
          t++;
          later(() => (t < d.turns.length ? ask() : end()), dur(turn.react[0]) + 300);
        }, dur(r[0]) + 250);
      }
      function end() {
        finished = true;
        opts.innerHTML = '';
        log.appendChild(h('div.tk-end', mistakes ? '👏 Good job! Bạn nói chuyện giỏi lắm!' : '🌟 Excellent! Bạn trả lời đúng hết!'));
        if (!mistakes) App.UI.confetti(30);
        scroll();
        api.done(mistakes === 0);
      }
      ask();
      return { showResult: noop, retry: noop, reveal: noop, destroy() { finished = true; timers.forEach(clearTimeout); } };
    },
    check: () => true,
  };

  // Hàm tạo câu: một đoạn hội thoại của Unit (chọn ngẫu nhiên trong các Unit cho trước)
  const E = App.Gen.ta;
  E.petTalk = (...units) => () => {
    const n = pick(units);
    const list = App.TATalk[n] || [];
    const dlg = pick(list);
    const name = (App.Store.state && App.Store.state.pet && App.Store.state.pet.name) || 'thú cưng';
    return { type: 'pettalk', dlg, skill: 'ta.hoidap', prompt: `💬 Trò chuyện với ${name}: “${dlg.title}”`,
      sub: 'Nghe bạn ấy nói (bấm 🔊 để nghe lại), rồi chọn câu trả lời hợp nhất.',
      speak: `Trò chuyện với ${name}. Nghe bạn ấy nói tiếng Anh, rồi chọn câu trả lời hợp nhất.`, coach: 'Mình nói chuyện tiếng Anh nhé! 💬',
      explain: dlg.turns.map((x) => `${x.pet[0]} → ${x.reply[0][0]}`).join('\n') };
  };

  // Gắn vào Lesson 3 của mỗi Unit, Fun time và Review (không đổi mã chặng)
  const sub = App.Curriculum && App.Curriculum.ta;
  if (!sub) return;
  const FUN = { f1: [1, 2], f2: [5, 6], f3: [9, 10], f4: [13, 14], r1: [1, 2, 3, 4], r2: [5, 6, 7, 8], r3: [9, 10, 11, 12], r4: [13, 14, 15, 16] };
  for (const tp of sub.topics) for (const s of tp.stages) {
    if (s.petTalk) continue;
    const m = /^u(\d+)b$/.exec(s.id);
    const units = m ? [Number(m[1])] : FUN[s.id];
    if (!units || !units.every((u) => App.TATalk[u])) continue;
    const gen = [() => Object.assign(E.petTalk(...units)(), { keep: true }), 1];
    // Bài theo sách (có các phần Listen / Let's talk / Let's sing): thêm vào phần Let's talk
    const talk = s.sections && (s.sections.find((x) => /talk/i.test(x.label)) || s.sections[s.sections.length - 1]);
    if (talk) talk.plan.push(gen);
    else if (s.plan) s.plan.push(gen);
    else continue;
    s.petTalk = true;
  }
})(window.App);
