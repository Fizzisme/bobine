const g = (hl, label, usage, example, text, vi) => ({ hl, label, usage, example, save: { text, vi } });
function build(chunks) {
    return chunks.flatMap(([t0, t1, sents]) => {
        const total = sents.reduce((n, s) => n + s[0].length, 0);
        let acc = 0;
        return sents.map(([en, vi, grammar]) => {
            const t = Math.round((t0 + ((t1 - t0) * acc) / total) * 10) / 10;
            acc += en.length;
            return { t, en, vi, grammar: grammar && { ...grammar, vi }, tags: TAGS[en] };
        });
    });
}
/* Demo: colored underline tags for "Gọi món ở nhà hàng", keyed by sentence.
   Each tag is [phrase as written in the sentence, kind, Vietnamese meaning, note | null, word class (single words)];
   kinds are the keys of TAG in theme.js — what to learn: gram = cấu trúc ngữ pháp, vocab = từ vựng (one word, any word
   class), phrase = cụm từ (several words: collocation, phrasal verb, set expression).
   Tapping an underlined phrase in the Watch screen opens a card with this meaning. */
const TAGS = {
    "Good evening. Can I take your order?": [
        ["Good evening", "phrase", "chào buổi tối", "Dùng khi gặp ai đó từ chiều tối trở đi."],
        ["Can I", "gram", "tôi có thể… không?", "Can I + V? — xin phép hoặc đề nghị làm gì."],
        ["take your order", "phrase", "ghi món (của quý khách)", "Câu quen thuộc của nhân viên phục vụ."],
    ],
    "Could you give me a few more minutes?": [
        ["Could you give me", "gram", "bạn có thể cho tôi… không?", "Could you + V? — nhờ ai làm gì, lịch sự hơn Can you."],
        ["a few more", "phrase", "thêm một vài", "a few more + danh từ đếm được số nhiều."],
        ["minutes", "vocab", "phút", null, "Danh từ"],
    ],
    "Certainly. Take your time.": [
        ["Certainly", "vocab", "chắc chắn rồi, dĩ nhiên", "Trả lời đồng ý một cách lịch sự.", "Trạng từ"],
        ["Take your time", "phrase", "cứ thong thả", "Bảo ai đó không cần vội."],
    ],
    "Are you ready to order now?": [
        ["Are you ready to", "gram", "bạn đã sẵn sàng… chưa?", "be ready to + V — sẵn sàng làm gì."],
        ["order", "vocab", "gọi món", null, "Động từ"],
        ["now", "vocab", "bây giờ", null, "Trạng từ"],
    ],
    "Yes. I'd like an eight-ounce steak, please.": [
        ["I'd like", "gram", "tôi muốn (lịch sự)", "I'd like + N — cách gọi món lịch sự."],
        ["eight-ounce", "vocab", "nặng tám ounce (~225 g)", "Số + đơn vị nối gạch ngang thành tính từ, không thêm -s.", "Tính từ"],
        ["steak", "vocab", "bít tết", null, "Danh từ"],
    ],
    "Would you like potatoes or rice with your steak?": [
        ["Would you like", "gram", "quý khách có muốn… không?", "Would you like + N? — mời, đề nghị lịch sự."],
        ["potatoes", "vocab", "khoai tây", null, "Danh từ"],
        ["rice", "vocab", "cơm, gạo", null, "Danh từ"],
        ["steak", "vocab", "bít tết", null, "Danh từ"],
    ],
    "What kind of potatoes do you have?": [
        ["What kind of", "gram", "loại… nào?", "What kind of + N — hỏi về loại, kiểu."],
        ["potatoes", "vocab", "khoai tây", null, "Danh từ"],
    ],
    "We have baked, mashed, or French fries.": [
        ["baked", "vocab", "nướng (lò)", null, "Tính từ"],
        ["mashed", "vocab", "nghiền", null, "Tính từ"],
        ["French fries", "phrase", "khoai tây chiên"],
    ],
    "I'll have French fries, please.": [
        ["I'll have", "gram", "cho tôi…", "I'll have + N — cách gọi món tự nhiên nhất."],
        ["French fries", "phrase", "khoai tây chiên"],
    ],
    "And how would you like your steak done?": [
        ["how would you like", "gram", "quý khách muốn… thế nào?", "How would you like + N + (done/cooked)? — hỏi cách chế biến."],
        ["steak", "vocab", "bít tết", null, "Danh từ"],
        ["done", "vocab", "chín (món ăn)", "rare / medium-rare / medium / well-done", "Tính từ"],
    ],
    "Medium-rare, please.": [["Medium-rare", "vocab", "chín tái vừa", null, "Tính từ"]],
    "Would you like anything to start?": [
        ["Would you like", "gram", "quý khách có muốn… không?", "Would you like + N? — mời, đề nghị lịch sự."],
        ["to start", "phrase", "(món) khai vị", "Ở nhà hàng, to start = món ăn đầu tiên."],
    ],
    "I'll have a salad, please.": [
        ["I'll have", "gram", "cho tôi…", "I'll have + N — cách gọi món tự nhiên nhất."],
        ["salad", "vocab", "món salad, rau trộn", null, "Danh từ"],
    ],
    "Would you like a beverage?": [
        ["Would you like", "gram", "quý khách có muốn… không?", "Would you like + N? — mời, đề nghị lịch sự."],
        ["beverage", "vocab", "đồ uống", "Từ trang trọng hơn drink.", "Danh từ"],
    ],
    "I'll have a large Diet Coke.": [
        ["I'll have", "gram", "cho tôi…", "I'll have + N — cách gọi món tự nhiên nhất."],
        ["large", "vocab", "cỡ lớn", null, "Tính từ"],
    ],
    "And would you like anything for dessert?": [
        ["would you like", "gram", "quý khách có muốn… không?", "Would you like + N? — mời, đề nghị lịch sự."],
        ["dessert", "vocab", "món tráng miệng", null, "Danh từ"],
    ],
    "What do you suggest?": [["What do you suggest", "gram", "bạn gợi ý món gì?", "Nhờ nhân viên giới thiệu món."]],
    "The apple pie is my favorite.": [
        ["apple pie", "phrase", "bánh táo"],
        ["favorite", "vocab", "yêu thích nhất", "my favorite = món tôi thích nhất.", "Danh từ"],
    ],
    "Okay. I'll try that.": [["I'll try", "gram", "tôi sẽ thử", "I'll + V — quyết định ngay lúc nói."]],
    "I'll put your order in and be right back with some hot rolls and butter.": [
        ["put your order in", "phrase", "chuyển món vào bếp", "put an order in = gửi yêu cầu món."],
        ["right back", "phrase", "quay lại ngay"],
        ["hot", "vocab", "nóng", null, "Tính từ"],
        ["rolls and butter", "phrase", "bánh mì nhỏ và bơ"],
    ],
};
export const thumb = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
/** Picture of a moment of the video: the nearest of the three frames YouTube keeps (at about 1/4, 1/2 and 3/4). */
export const thumbAt = (id, time) => {
    const at = time / (getVideo(id)?.duration || 1);
    return `https://i.ytimg.com/vi/${id}/mq${at < 0.375 ? 1 : at < 0.625 ? 2 : 3}.jpg`;
};
const SRC = "Ellii (ESL Library) – Everyday English Dialogues";
export const VIDEOS = [
    {
        id: "ki2m6Sr3UAU",
        title: "Gọi món ở nhà hàng",
        desc: "Gọi bít tết, món khai vị và tráng miệng với nhân viên phục vụ.",
        topic: "Nhà hàng",
        level: "A2",
        duration: 82,
        img: thumb("ki2m6Sr3UAU"),
        source: SRC,
        lines: build([
            [0, 10, [
                    ["Good evening. Can I take your order?", "Chào buổi tối. Tôi có thể ghi món cho quý khách chưa ạ?"],
                    ["Could you give me a few more minutes?", "Bạn cho tôi thêm vài phút được không?"],
                    ["Certainly. Take your time.", "Dĩ nhiên rồi. Cứ thong thả ạ."],
                ]],
            [10, 19, [
                    ["Are you ready to order now?", "Bây giờ quý khách đã sẵn sàng gọi món chưa ạ?"],
                    ["Yes. I'd like an eight-ounce steak, please.", "Rồi. Cho tôi một phần bít tết tám ounce.", g("I'd like", "Cấu trúc: I'd like + N", "Cách nói lịch sự khi muốn gọi món hoặc yêu cầu điều gì.", "I'd like a cup of tea, please.", "I'd like", "tôi muốn (lịch sự)")],
                    ["Would you like potatoes or rice with your steak?", "Quý khách dùng khoai tây hay cơm với bít tết ạ?", g("Would you like", "Cấu trúc: Would you like + N?", "Lời mời, đề nghị lịch sự.", "Would you like some water?", "Would you like", "quý khách có muốn… không?")],
                ]],
            [19, 28, [
                    ["What kind of potatoes do you have?", "Quán có những loại khoai tây nào?"],
                    ["We have baked, mashed, or French fries.", "Chúng tôi có khoai nướng, khoai nghiền hoặc khoai tây chiên."],
                    ["I'll have French fries, please.", "Cho tôi khoai tây chiên."],
                ]],
            [28, 38, [
                    ["And how would you like your steak done?", "Và quý khách muốn bít tết chín mức nào?"],
                    ["Medium-rare, please.", "Chín tái vừa, làm ơn."],
                    ["Would you like anything to start?", "Quý khách muốn dùng món khai vị gì không?"],
                    ["I'll have a salad, please.", "Cho tôi một đĩa salad."],
                ]],
            [38, 48, [
                    ["We have Greek, Italian, and Caesar salad, as well as a house salad.", "Chúng tôi có salad Hy Lạp, Ý, Caesar và salad của quán."],
                    ["I'll have the house salad with oil and vinegar dressing.", "Cho tôi salad của quán với sốt dầu giấm."],
                ]],
            [48, 57, [
                    ["Would you like a beverage?", "Quý khách dùng đồ uống gì không ạ?"],
                    ["I'll have a large Diet Coke.", "Cho tôi một ly Diet Coke lớn."],
                    ["And would you like anything for dessert?", "Và quý khách có dùng món tráng miệng không?"],
                    ["What do you suggest?", "Bạn gợi ý món nào?"],
                ]],
            [57, 67, [
                    ["The apple pie is my favorite.", "Bánh táo là món tôi thích nhất."],
                    ["Okay. I'll try that.", "Được rồi. Tôi sẽ thử."],
                    ["I'll put your order in and be right back with some hot rolls and butter.", "Tôi sẽ chuyển món và quay lại ngay với bánh mì nóng và bơ."],
                ]],
            [67, 71, [["Thank you.", "Cảm ơn bạn."]]],
        ]),
    },
    {
        id: "DDpSdC9KSCY",
        title: "Xin bàn ở nhà hàng",
        desc: "Hỏi bàn, chọn chỗ ngồi và để lại tên khi nhà hàng đang đông.",
        topic: "Nhà hàng",
        level: "A2",
        duration: 53,
        img: thumb("DDpSdC9KSCY"),
        source: SRC,
        lines: build([
            [2, 8, [
                    ["We'd like a table for four, please.", "Chúng tôi muốn một bàn cho bốn người."],
                    ["Do you have a reservation?", "Quý khách có đặt bàn trước không?"],
                    ["No, we don't.", "Không, chúng tôi không có."],
                ]],
            [8, 12, [
                    ["I'm afraid there will be a 10- or 15-minute wait.", "Tiếc là sẽ phải đợi 10 đến 15 phút."],
                    ["That's okay.", "Không sao."],
                ]],
            [12, 20, [
                    ["And would you prefer a table or a booth?", "Quý khách thích bàn thường hay ghế sofa (booth)?"],
                    ["It doesn't matter.", "Sao cũng được."],
                    ["Would you rather sit inside or on the patio?", "Quý khách muốn ngồi trong nhà hay ngoài sân?", g("Would you rather", "Cấu trúc: Would you rather + V?", "Hỏi người khác thích chọn điều gì hơn.", "Would you rather walk or take a taxi?", "Would you rather + V", "bạn thích… hơn?")],
                ]],
            [20, 25, [
                    ["The patio would be nice.", "Ngoài sân thì tốt."],
                    ["Okay, I'll take your name and call you when the table is ready.", "Được, tôi sẽ ghi tên và gọi khi bàn sẵn sàng."],
                ]],
            [25, 33, [
                    ["It's Montague.", "Tên là Montague."],
                    ["Could you spell that, please?", "Bạn đánh vần giúp được không?"],
                    ["M-O-N-T-A-G-U-E.", "M-O-N-T-A-G-U-E."],
                ]],
            [33, 42, [
                    ["Could we look at some menus while we're waiting?", "Chúng tôi xem thực đơn trong lúc đợi được không?"],
                    ["Certainly. Here you are.", "Dĩ nhiên. Của quý khách đây."],
                    ["Thank you.", "Cảm ơn."],
                ]],
        ]),
    },
    {
        id: "xEtBnHqbGU4",
        title: "Mua sắm quần áo",
        desc: "Thử đồ, hỏi cỡ khác và chọn cách thanh toán tại cửa hàng.",
        topic: "Mua sắm",
        level: "B1",
        duration: 90,
        img: thumb("xEtBnHqbGU4"),
        source: SRC,
        lines: build([
            [2, 12, [
                    ["Can I help you?", "Tôi có thể giúp gì cho bạn?"],
                    ["I'm just looking right now, thank you.", "Hiện tôi chỉ xem thôi, cảm ơn."],
                    ["Everything in this department is on sale today.", "Mọi thứ ở quầy này hôm nay đều đang giảm giá."],
                    ["If I can be of any help, just let me know.", "Nếu cần tôi giúp gì, cứ nói với tôi nhé."],
                ]],
            [15, 25, [
                    ["Can I try this sweater on, please?", "Tôi mặc thử chiếc áo len này được không?", g("try this sweater on", "Cụm động từ: try on", "Mặc thử quần áo trước khi mua.", "Can I try these shoes on?", "try on", "mặc thử")],
                    ["Certainly. The dressing rooms are over there.", "Được ạ. Phòng thử đồ ở đằng kia."],
                ]],
            [25, 32, [
                    ["How was it?", "Mặc thế nào?"],
                    ["It's a little bit too big.", "Hơi rộng một chút."],
                    ["Do you have a smaller size?", "Bạn có cỡ nhỏ hơn không?"],
                    ["Did you check the rack?", "Bạn đã xem trên giá treo chưa?"],
                ]],
            [32, 40, [
                    ["Yes, but there weren't any.", "Rồi, nhưng không có cái nào."],
                    ["I'll have a look in the back.", "Để tôi vào kho phía sau xem."],
                    ["I'll be back in a minute.", "Tôi sẽ quay lại ngay."],
                ]],
            [40, 49, [
                    ["Yes. We have one.", "Có rồi. Chúng tôi còn một cái."],
                    ["Great. I'll take it.", "Tuyệt. Tôi lấy cái này."],
                    ["How would you like to pay for that?", "Bạn muốn thanh toán bằng cách nào?"],
                    ["Do you take debit cards?", "Bên bạn có nhận thẻ ghi nợ không?"],
                ]],
            [49, 57, [
                    ["Yes, of course.", "Có, tất nhiên rồi."],
                    ["But if you would like to open an account with us today, you'll receive 10% off your first purchase.", "Nhưng nếu hôm nay bạn mở tài khoản với chúng tôi, bạn sẽ được giảm 10% cho lần mua đầu tiên."],
                ]],
            [57, 66, [
                    ["Okay. That sounds good.", "Được. Nghe hay đấy."],
                    ["Just fill out this form and I'll give you a temporary card today.", "Bạn chỉ cần điền mẫu này, tôi sẽ đưa thẻ tạm cho bạn ngay hôm nay."],
                    ["Your actual card will be mailed in about two weeks.", "Thẻ chính thức sẽ được gửi qua thư trong khoảng hai tuần."],
                ]],
            [66, 78, [
                    ["With the sale and the extra 10% discount, your purchase comes to $49.99, including tax.", "Tính cả giảm giá và thêm 10%, tổng cộng là 49,99 đô la, đã gồm thuế."],
                    ["What a bargain!", "Hời quá!"],
                    ["Thank you.", "Cảm ơn bạn."],
                ]],
        ]),
    },
    {
        id: "GfDGp9GhPaw",
        title: "Trả lại món đồ",
        desc: "Trả áo không vừa, hỏi hóa đơn và nhận tín dụng cửa hàng.",
        topic: "Mua sắm",
        level: "B1",
        duration: 53,
        img: thumb("GfDGp9GhPaw"),
        source: SRC,
        lines: build([
            [0, 10, [
                    ["Can I help you?", "Tôi có thể giúp gì cho bạn?"],
                    ["Yes. I'd like to return this shirt.", "Vâng. Tôi muốn trả lại chiếc áo sơ mi này."],
                    ["May I ask why you're returning it?", "Cho tôi hỏi vì sao bạn trả lại ạ?", g("May I ask", "Cấu trúc: May I + V?", "Xin phép hoặc hỏi một cách rất lịch sự.", "May I sit here?", "May I + V?", "tôi có thể… không? (lịch sự)")],
                    ["I bought it for my son, but it's too small.", "Tôi mua cho con trai, nhưng nó quá nhỏ."],
                ]],
            [10, 17, [
                    ["Do you have your receipt?", "Bạn có hóa đơn không?"],
                    ["Yes, here it is.", "Có, đây ạ."],
                    ["I'm sorry. This shirt was on sale.", "Rất tiếc. Chiếc áo này được giảm giá."],
                    ["There are no refunds on sale items.", "Hàng giảm giá không được hoàn tiền."],
                ]],
            [17, 25, [
                    ["You can exchange it for something else or we can give you a store credit.", "Bạn có thể đổi sang món khác hoặc nhận tín dụng mua sắm của cửa hàng."],
                    ["Do you have the shirt in a larger size?", "Bạn có chiếc áo này cỡ lớn hơn không?"],
                    ["Let me check.", "Để tôi kiểm tra."],
                ]],
            [25, 34, [
                    ["I'm afraid we're all sold out.", "Tiếc là chúng tôi đã bán hết rồi.", g("I'm afraid", "Cấu trúc: I'm afraid + mệnh đề", "Báo tin không vui một cách lịch sự.", "I'm afraid I can't come.", "I'm afraid…", "tiếc là… (báo tin không vui)")],
                    ["Okay, I'll take store credit.", "Được rồi, tôi lấy tín dụng cửa hàng."],
                    ["How long is it good for?", "Nó có hiệu lực trong bao lâu?"],
                    ["It's good for a year.", "Có hiệu lực một năm."],
                ]],
            [34, 42, [
                    ["Okay. I'll come back next week and see if I can find something else he might like.", "Được rồi. Tuần sau tôi sẽ quay lại xem có món nào khác con tôi có thể thích không."],
                ]],
        ]),
    },
    {
        id: "feGNKChaK8s",
        title: "Đi khám bác sĩ",
        desc: "Mô tả triệu chứng và nghe bác sĩ dặn cách dùng thuốc.",
        topic: "Sức khỏe",
        level: "A2",
        duration: 53,
        img: thumb("feGNKChaK8s"),
        source: SRC,
        lines: build([
            [1, 9, [
                    ["Good morning, Mr. Perez.", "Chào buổi sáng, ông Perez."],
                    ["How are you feeling today?", "Hôm nay ông thấy thế nào?"],
                    ["I have a sore throat.", "Tôi bị đau họng."],
                    ["When did it start?", "Bắt đầu từ khi nào?"],
                ]],
            [9, 19, [
                    ["Three days ago.", "Ba ngày trước."],
                    ["Do you have any other symptoms?", "Ông còn triệu chứng nào khác không?"],
                    ["I have a slight fever.", "Tôi bị sốt nhẹ."],
                    ["Okay. I'll have a look at your throat.", "Được rồi. Để tôi xem họng của ông."],
                ]],
            [22, 32, [
                    ["I'm going to give you a prescription for an antibiotic.", "Tôi sẽ kê cho ông đơn thuốc kháng sinh.", g("I'm going to give", "Cấu trúc: be going to + V", "Nói về dự định hoặc việc sắp làm.", "I'm going to call him tonight.", "be going to + V", "sắp / dự định làm gì")],
                    ["How often should I take it?", "Tôi nên uống bao lâu một lần?", g("How often", "Cấu trúc: How often + should + S + V?", "Hỏi về tần suất.", "How often do you exercise?", "How often…?", "bao lâu một lần?")],
                    ["Take one pill three times a day for seven days.", "Uống một viên, ba lần mỗi ngày, trong bảy ngày."],
                ]],
            [32, 42, [
                    ["You'll probably start to feel better in a couple of days.", "Có lẽ vài ngày nữa ông sẽ thấy khỏe hơn."],
                    ["Thank you, Doctor Barnes.", "Cảm ơn bác sĩ Barnes."],
                ]],
        ]),
    },
    {
        id: "xBdDM_Ii8sU",
        title: "Hẹn kế hoạch cuối tuần",
        desc: "Gọi điện rủ bạn đi chơi và thống nhất kế hoạch.",
        topic: "Giao tiếp",
        level: "B1",
        duration: 61,
        img: thumb("xBdDM_Ii8sU"),
        source: SRC,
        lines: build([
            [2, 12, [
                    ["Hi, Amy. It's Bill.", "Chào Amy. Bill đây."],
                    ["Hi, Bill. How are you doing?", "Chào Bill. Dạo này thế nào?"],
                    ["Not bad.", "Cũng không tệ."],
                    ["I'm calling to talk about the weekend.", "Mình gọi để bàn về cuối tuần."],
                    ["Have you got any plans yet?", "Bạn đã có kế hoạch gì chưa?"],
                ]],
            [12, 19, [
                    ["No, not yet.", "Chưa, chưa có."],
                    ["What did you have in mind?", "Bạn định làm gì?"],
                    ["How about going to a hockey game on Saturday night?", "Đi xem một trận khúc côn cầu tối thứ Bảy thì sao?", g("How about going", "Cấu trúc: How about + V-ing?", "Rủ rê hoặc gợi ý làm gì.", "How about eating out tonight?", "How about + V-ing", "…thì sao? (gợi ý)")],
                ]],
            [19, 26, [
                    ["I don't really feel like a hockey game.", "Mình không thật sự muốn xem khúc côn cầu.", g("feel like", "Cấu trúc: feel like + N / V-ing", "Diễn tả đang muốn làm hoặc có điều gì.", "I feel like a coffee.", "feel like", "muốn / thích (làm gì)")],
                    ["I did that last weekend.", "Cuối tuần trước mình đã đi rồi."],
                    ["Well, then, what about going out for dinner?", "Vậy thì đi ăn tối thì sao?"],
                ]],
            [26, 33, [
                    ["I'd rather go to a movie.", "Mình thích đi xem phim hơn.", g("I'd rather go", "Cấu trúc: would rather + V", "Nói điều mình thích chọn hơn.", "I'd rather stay home.", "would rather + V", "thích… hơn")],
                    ["Okay. That sounds good.", "Được. Nghe hay đấy."],
                    ["Do you want me to pick you up?", "Bạn có muốn mình đón không?"],
                ]],
            [33, 40, [
                    ["No. That's okay.", "Không cần đâu."],
                    ["I can meet you at the theater.", "Mình có thể gặp bạn ở rạp."],
                    ["Okay. Let's talk on Saturday morning and arrange the time.", "Được. Sáng thứ Bảy mình nói chuyện rồi sắp xếp giờ nhé."],
                ]],
            [40, 46, [
                    ["Great. I'll talk to you then.", "Tuyệt. Hẹn nói chuyện lúc đó nhé."],
                    ["Bye.", "Tạm biệt."],
                ]],
        ]),
    },
    {
        id: "Iq12ovSq5dg",
        title: "Giới thiệu làm quen",
        desc: "Giới thiệu bạn bè và những câu chào hỏi lịch sự khi gặp lần đầu.",
        topic: "Giao tiếp",
        level: "A2",
        duration: 50,
        img: thumb("Iq12ovSq5dg"),
        source: SRC,
        lines: build([
            [4, 12, [
                    ["Charlie, I'd like you to meet my roommate, Richard.", "Charlie, mình muốn giới thiệu bạn cùng phòng của mình, Richard.", g("I'd like you to meet", "Cấu trúc: I'd like you to meet + N", "Giới thiệu ai đó với người khác.", "I'd like you to meet my sister.", "I'd like you to meet", "tôi muốn giới thiệu bạn với…")],
                    ["Hello, Richard. It's nice to meet you.", "Chào Richard. Rất vui được gặp bạn."],
                    ["I'm Amy's brother, Charlie.", "Mình là anh trai của Amy, Charlie."],
                ]],
            [12, 21, [
                    ["Hi, Charlie. I'm very pleased to meet you.", "Chào Charlie. Mình rất hân hạnh được gặp bạn."],
                    ["Amy has told me all about you.", "Amy đã kể cho mình nghe về bạn.", g("has told", "Hiện tại hoàn thành: have/has + V3", "Hành động đã xảy ra và còn liên quan đến hiện tại.", "She has lived here for years.", "have/has + V3", "hiện tại hoàn thành")],
                    ["Amy has told me all about you, too.", "Amy cũng đã kể cho mình nghe về bạn."],
                ]],
            [21, 28, [
                    ["I've been looking forward to meeting you for a long time.", "Mình đã mong được gặp bạn từ lâu rồi.", g("looking forward to meeting", "Cấu trúc: look forward to + V-ing", "Mong chờ điều gì sắp xảy ra.", "I look forward to seeing you.", "look forward to + V-ing", "mong chờ làm gì")],
                    ["Well, now that you've finally met, why don't we sit down and have a coffee?", "Giờ hai người đã gặp nhau rồi, sao chúng ta không ngồi xuống uống cà phê nhỉ?"],
                ]],
            [28, 33, [["Sounds great.", "Nghe tuyệt đấy."]]],
        ]),
    },
];
export const getVideo = (id) => VIDEOS.find((v) => v.id === id);
export const TOPICS = [...new Set(VIDEOS.map((v) => v.topic))];
