/*
 * Sentence analysis for the "Phân tích câu" sheet — demo data, hand-written for the restaurant video
 * ("Gọi món ở nhà hàng"); other sentences get a lighter analysis built from what the line already has.
 *
 * Everything is labelled from FIXED lists, never per sentence:
 *   PARTS  what a piece does in the sentence (7, each with one color — ROLE in theme.js). Bổ ngữ and Trạng ngữ use the
 *          same color as Tính từ / Trạng từ underlines on the subtitles, so a color means the same thing everywhere.
 *   KINDS  what a chunk is made of (word class or phrase type).
 *   The subtitle underlines (what to learn) map to tabs: Ngữ pháp (TAG.gram) → tab Ngữ pháp; Từ vựng (TAG.vocab,
 *   single words) and Cụm từ (TAG.phrase, several words) → tab Từ vựng. No part color is shared with TAG.
 *
 * Sentence entry (A below):
 *   type  kind of sentence, shown at the top of the diagram ("Câu hỏi Wh-")
 *   tree  the diagram: a leaf is [english, part]; a group is { p: part | "cl" (a clause), en?: its words if not
 *         just the leaves joined, k: [children] }
 *   ch    reading by chunks: [english, vietnamese, kind (KINDS), part]
 *   lit   close translation (follows the English order); the natural one is the line's own vi
 *   g     grammar used in the sentence: [grammarId, apply: [[part of the sentence, note, part]]] — ids are in GR
 *   ph    vocabulary: [word or phrase, vietnamese, kind (WORD_CLASSES for one word, PHRASE_KINDS for several), note,
 *         example [en, vi] | null]
 *   p     sound: { link: ["Can‿I", …] words that run together, red: [[written, spoken, note]], tip }
 * Stressed words and the rising / falling end come from prosody() (Intonation.js), so they match the shadowing step.
 */

export const PARTS = {
  s: { label: "Chủ ngữ" },
  v: { label: "Động từ" }, // includes auxiliaries and modals (do, can, would, 'll)
  o: { label: "Tân ngữ" },
  c: { label: "Bổ ngữ · tính từ" },
  a: { label: "Trạng ngữ · trạng từ" },
  j: { label: "Liên từ" },
  x: { label: "Thán từ" }, // greetings, replies, please
  cl: { label: "Mệnh đề" }, // groups only
};

// tab Từ vựng: a single word is labelled with its word class (underlined TAG.vocab); several words with one of
// PHRASE_KINDS (underlined TAG.phrase) — the same split as the subtitle underlines
export const WORD_CLASSES = ["Danh từ", "Đại từ", "Động từ", "Tính từ", "Trạng từ", "Liên từ", "Thán từ"];
export const PHRASE_KINDS = ["Cụm động từ", "Kết hợp từ", "Cụm cố định", "Mẫu câu", "Danh từ ghép"];
export const KINDS = ["Danh từ", "Đại từ", "Động từ", "Tính từ", "Trạng từ", "Liên từ", "Thán từ", "Từ để hỏi", "Cụm danh từ", "Cụm động từ", "Cụm tính từ", "Cụm giới từ", "Cụm từ để hỏi", "Câu cố định"];

const chunk = ([en, vi, kind, part]) => ({ en, vi, kind, part });

/* ---------------- grammar, explained in general (one entry, reused by every sentence that uses it) ----------------
 * t title formula · n "English name · tên tiếng Việt" · m meaning · ex explanation
 * f formula as colored pieces [[text, part?]] · eg other examples [[en, vi]] · err [wrong, right, why]          */
export const GR = {
  modal: {
    t: "Modal + V nguyên mẫu",
    n: "Modal verbs · Động từ khuyết thiếu",
    m: "có thể, sẽ, nên… (thêm sắc thái cho động từ chính)",
    ex: "can, could, will, would, may, should… đứng trước động từ chính để nói khả năng, xin phép, nhờ vả, mời. Sau chúng luôn là động từ nguyên mẫu không có to, và chúng không thêm -s theo chủ ngữ. Could / would nghe lịch sự hơn can / will.",
    f: [["can / could / would", "v"], [" + "], ["V nguyên mẫu", "v"]],
    eg: [["Can I sit here?", "Tôi ngồi đây được không?"], ["Could you open the door?", "Bạn mở cửa giúp được không?"]],
    err: ["She cans swim. · Can I to go?", "She can swim. · Can I go?", "Modal không thêm -s, sau nó không có to."],
  },
  yesno: {
    t: "Trợ động từ + S + V…?",
    n: "Yes/No question · Câu hỏi Có/Không",
    m: "hỏi để nhận câu trả lời có hoặc không",
    ex: "Đưa trợ động từ (do / does / did), to be (am / is / are) hoặc modal (can, would…) lên trước chủ ngữ, phần còn lại giữ nguyên. Khi nói, cuối câu thường lên giọng ↗.",
    f: [["do / be / modal", "v"], [" + "], ["S", "s"], [" + "], ["V…", "v"], ["?"]],
    eg: [["Do you like coffee?", "Bạn có thích cà phê không?"], ["Is she at home?", "Cô ấy có ở nhà không?"]],
    err: ["You are ready?", "Are you ready?", "Câu hỏi đảo to be lên trước chủ ngữ."],
  },
  twoobj: {
    t: "V + người + vật",
    n: "Double object · Động từ hai tân ngữ",
    m: "đưa / cho / gửi ai cái gì",
    ex: "Một số động từ (give, send, show, bring, tell, buy…) đi với hai tân ngữ: người nhận đứng trước, vật đứng sau. Muốn đưa vật lên trước thì thêm to / for trước người nhận.",
    f: [["give", "v"], [" + người + vật  =  "], ["give", "v"], [" + vật + to + người"]],
    eg: [["She gave me a book.", "Cô ấy đưa tôi một quyển sách."], ["Can you send it to me?", "Gửi nó cho tôi được không?"]],
    err: ["Give to me the menu.", "Give me the menu.", "Người đứng ngay sau động từ thì không cần to."],
  },
  imper: {
    t: "V nguyên mẫu + …",
    n: "Imperative · Câu mệnh lệnh",
    m: "bảo, mời, khuyên, nhờ ai làm gì",
    ex: "Câu bắt đầu bằng động từ nguyên mẫu, không có chủ ngữ (ngầm hiểu là you). Giọng nhẹ hoặc thêm please thì thành lời mời, lời nhờ. Phủ định: Don't + V.",
    f: [["V nguyên mẫu", "v"], [" + …"]],
    eg: [["Have a seat.", "Mời ngồi."], ["Don't worry.", "Đừng lo."]],
    err: ["You take your time.", "Take your time.", "Câu mệnh lệnh không cần chủ ngữ you."],
  },
  adjto: {
    t: "be + tính từ + to V",
    n: "Adjective + to-infinitive · Tính từ + to V",
    m: "sẵn sàng / vui / dễ… làm gì",
    ex: "Nhiều tính từ (ready, happy, glad, easy, afraid…) đi với to + động từ nguyên mẫu để nói về hành động. Vì là tính từ nên phía trước cần to be.",
    f: [["be", "v"], [" + "], ["tính từ", "c"], [" + "], ["to V", "c"]],
    eg: [["I'm happy to help.", "Tôi rất vui được giúp."], ["English is easy to learn.", "Tiếng Anh dễ học."]],
    err: ["Do you ready to go?", "Are you ready to go?", "ready là tính từ nên dùng be, không dùng do."],
  },
  wouldlike: {
    t: "would like + N / to V",
    n: "Would like · Muốn (lịch sự)",
    m: "muốn",
    ex: "would like là cách nói muốn lịch sự hơn want. Would you like…? dùng để mời. Rút gọn: I would like = I'd like. Theo sau là danh từ, hoặc to + động từ.",
    f: [["would like", "v"], [" + "], ["N", "o"], ["  /  "], ["would like", "v"], [" + "], ["to V", "c"]],
    eg: [["I'd like a coffee.", "Cho tôi một cà phê."], ["Would you like to come?", "Bạn có muốn đến không?"]],
    err: ["Would you like drink something?", "Would you like to drink something?", "Theo sau bằng động từ thì phải có to."],
  },
  article: {
    t: "a / an / the + N",
    n: "Articles · Mạo từ",
    m: "một (cái bất kỳ) / cái đã biết",
    ex: "a / an đi với danh từ đếm được số ít khi nói lần đầu hoặc không xác định: a trước âm phụ âm, an trước âm nguyên âm (xét theo âm đọc, không theo chữ cái). the dùng khi người nghe đã biết là cái nào.",
    f: [["a / an / the", "x"], [" + "], ["N", "o"]],
    eg: [["an hour", "một giờ (h câm → an)"], ["a university"]],
    err: ["a eight-ounce steak", "an eight-ounce steak", "eight bắt đầu bằng âm nguyên âm /eɪ/ nên dùng an."],
  },
  compadj: {
    t: "số-đơn vị + N",
    n: "Compound adjective · Tính từ ghép",
    m: "(thứ) loại bao nhiêu…",
    ex: "Số và đơn vị nối bằng gạch ngang, đứng trước danh từ, thành một tính từ. Tính từ không có số nhiều nên đơn vị không thêm -s.",
    f: [["số-đơn vị", "c"], [" + "], ["N", "o"]],
    eg: [["a ten-minute walk", "quãng đi bộ mười phút"], ["a two-day trip", "chuyến đi hai ngày"]],
    err: ["an eight-ounces steak", "an eight-ounce steak", "Tính từ ghép không thêm -s."],
  },
  altq: {
    t: "… A or B?",
    n: "Alternative question · Câu hỏi lựa chọn",
    m: "cho người nghe chọn một trong các thứ",
    ex: "Câu hỏi có or giữa các lựa chọn. Người nghe trả lời bằng chính lựa chọn, không trả lời Yes / No. Giọng lên ở lựa chọn đầu, xuống ở lựa chọn cuối.",
    f: [["… "], ["A", "o"], [" "], ["or", "j"], [" "], ["B", "o"], ["?"]],
    eg: [["Tea or coffee?", "Trà hay cà phê?"], ["Do you want to walk or take a taxi?", "Bạn muốn đi bộ hay đi taxi?"]],
    err: ["Tea or coffee? — Yes.", "Tea or coffee? — Tea, please.", "Câu hỏi lựa chọn không đáp Yes."],
  },
  whq: {
    t: "Wh- + trợ động từ + S + V?",
    n: "Wh-question · Câu hỏi có từ để hỏi",
    m: "hỏi thông tin: gì, nào, thế nào, ở đâu…",
    ex: "Từ để hỏi (what, which, how, where, why… — có thể kèm danh từ, như what kind of + N) đứng đầu. Sau đó là trật tự câu hỏi: trợ động từ / modal + chủ ngữ + động từ. Cuối câu thường xuống giọng ↘.",
    f: [["Wh-", "o"], [" + "], ["do / would…", "v"], [" + "], ["S", "s"], [" + "], ["V", "v"], ["?"]],
    eg: [["Where do you live?", "Bạn sống ở đâu?"], ["How would you like to pay?", "Bạn muốn trả bằng cách nào?"]],
    err: ["What you want?", "What do you want?", "Thiếu trợ động từ do."],
  },
  list: {
    t: "A, B, and / or C",
    n: "Listing · Liệt kê",
    m: "kể ra nhiều thứ",
    ex: "Từ ba thứ trở lên: dấu phẩy giữa các mục, and (và) hoặc or (hoặc) trước mục cuối. Dấu phẩy ngay trước and / or có thể có hoặc không.",
    f: [["A", "o"], [", "], ["B", "o"], [", "], ["and / or", "j"], [" "], ["C", "o"]],
    eg: [["I bought eggs, milk, and bread.", "Tôi mua trứng, sữa và bánh mì."], ["You can pay by card, cash, or phone.", "Bạn trả bằng thẻ, tiền mặt hoặc điện thoại."]],
    err: ["We have tea, coffee, juice.", "We have tea, coffee, and juice.", "Thiếu and / or trước mục cuối."],
  },
  will: {
    t: "S + will ('ll) + V",
    n: "Future simple · Tương lai đơn",
    m: "sẽ (quyết định ngay lúc nói)",
    ex: "will + động từ nguyên mẫu dùng cho quyết định đưa ra ngay lúc nói, lời hứa, lời đề nghị. Khi nói thường rút gọn: I will → I'll. Kế hoạch đã định từ trước thì dùng be going to.",
    f: [["S", "s"], [" + "], ["will / 'll", "v"], [" + "], ["V nguyên mẫu", "v"]],
    eg: [["I'll call you later.", "Lát tôi gọi bạn."], ["It's cold. I'll close the window.", "Lạnh quá, để tôi đóng cửa sổ."]],
    err: ["I'll to have the soup.", "I'll have the soup.", "Sau will không có to."],
  },
  objpp: {
    t: "like / want / have + O + V3",
    n: "Object + past participle · Tân ngữ + V3",
    m: "muốn cái gì được (người khác) làm theo cách nào",
    ex: "Khi việc được người khác làm cho mình, đặt tân ngữ rồi đến quá khứ phân từ (V3). Hay gặp sau like, want, have, get.",
    f: [["would like", "v"], [" + "], ["O", "o"], [" + "], ["V3", "c"]],
    eg: [["I'd like my eggs fried.", "Tôi muốn trứng chiên."], ["I had my hair cut.", "Tôi đã đi cắt tóc."]],
    err: ["How would you like your steak do?", "How would you like your steak done?", "Việc được làm cho mình thì dùng V3."],
  },
  ellipsis: {
    t: "(phần thông tin mới), please.",
    n: "Short answer · Câu trả lời rút gọn",
    m: "chỉ nói phần cần thiết",
    ex: "Khi trả lời, người bản xứ thường bỏ phần đã có trong câu hỏi, chỉ nói thông tin mới. Thêm please cho lịch sự.",
    f: [["thông tin mới", "c"], [", "], ["please", "x"], ["."]],
    eg: [["— Tea or coffee? — Coffee, please.", "— Trà hay cà phê? — Cà phê nhé."], ["— How many? — Two, please.", "— Mấy cái? — Hai nhé."]],
  },
  anysome: {
    t: "anything / something",
    n: "Indefinite pronouns · Đại từ bất định",
    m: "cái gì đó",
    ex: "anything dùng trong câu hỏi và câu phủ định; something dùng trong câu khẳng định, hoặc trong câu hỏi khi mời và mong người nghe đồng ý. Tương tự: anyone / someone, anywhere / somewhere.",
    f: [["any-", "o"], [" (hỏi, phủ định)  ·  "], ["some-", "o"], [" (khẳng định, lời mời)"]],
    eg: [["Do you need anything?", "Bạn cần gì không?"], ["I want something sweet.", "Tôi muốn ăn gì ngọt."]],
    err: ["I don't want something.", "I don't want anything.", "Câu phủ định dùng anything."],
  },
  toinf: {
    t: "N + to V",
    n: "Infinitive of purpose · to V chỉ mục đích",
    m: "để làm gì",
    ex: "to + động từ nguyên mẫu đặt sau danh từ / đại từ để nói nó dùng vào việc gì: something to eat (gì đó để ăn), a place to stay (chỗ để ở).",
    f: [["N", "o"], [" + "], ["to V", "c"]],
    eg: [["Do you have anything to drink?", "Có gì uống không?"], ["I need a pen to write with.", "Tôi cần cây bút để viết."]],
    err: ["something for eat", "something to eat", "Mục đích là một động từ thì dùng to + V."],
  },
  adjorder: {
    t: "a + tính từ + N",
    n: "Adjective position · Vị trí tính từ",
    m: "tính từ đứng trước danh từ",
    ex: "Tính từ tiếng Anh đứng trước danh từ, ngược với tiếng Việt (ly Coke lớn → a large Coke). Nhiều tính từ thì theo thứ tự: ý kiến → kích cỡ → tuổi → màu → nguồn gốc → chất liệu.",
    f: [["a", "x"], [" + "], ["tính từ", "c"], [" + "], ["N", "o"]],
    eg: [["a big red car", "một chiếc xe to màu đỏ"], ["a small black coffee", "một cà phê đen nhỏ"]],
    err: ["a Coke large", "a large Coke", "Tính từ đứng trước danh từ."],
  },
  be: {
    t: "S + be + N / tính từ",
    n: "Linking verb be · Động từ to be",
    m: "là, thì, ở",
    ex: "to be (am / is / are) nối chủ ngữ với phần mô tả nó: danh từ, tính từ hay nơi chốn. Chia theo chủ ngữ: I am, he / she / it is, we / you / they are.",
    f: [["S", "s"], [" + "], ["am / is / are", "v"], [" + "], ["N / tính từ", "c"]],
    eg: [["She is a doctor.", "Cô ấy là bác sĩ."], ["The soup is hot.", "Súp nóng."]],
    err: ["The apple pie my favorite.", "The apple pie is my favorite.", "Tiếng Anh không bỏ to be như tiếng Việt."],
  },
  samesubj: {
    t: "S + V1 … and V2 …",
    n: "Compound predicate · Một chủ ngữ, hai động từ",
    m: "làm việc này và (làm) việc kia",
    ex: "Cùng một người làm hai việc thì nói chủ ngữ (và will, can…) một lần rồi nối hai động từ bằng and. Động từ thứ hai giữ cùng dạng với động từ thứ nhất.",
    f: [["S", "s"], [" + "], ["V1", "v"], [" … "], ["and", "j"], [" "], ["V2", "v"], [" …"]],
    eg: [["I'll wash the dishes and clean the table.", "Tôi sẽ rửa bát và lau bàn."], ["She opened the door and smiled.", "Cô ấy mở cửa và mỉm cười."]],
  },
};

const I = ["I", "s"];
const WILL = ["'ll", "v"];
const PLEASE = ["please", "x"];

const A = {
  "Good evening. Can I take your order?": {
    type: "Lời chào + câu hỏi Có/Không",
    tree: [["Good evening.", "x"], { p: "cl", k: [["Can", "v"], ["I", "s"], ["take", "v"], ["your order", "o"]] }],
    ch: [["Good evening.", "Chào buổi tối.", "Câu cố định", "x"], ["Can I", "Tôi có thể … không?", "Cụm động từ", "v"], ["take your order?", "ghi món của quý khách", "Cụm động từ", "v"]],
    lit: "Chào buổi tối. Tôi có thể nhận đơn gọi món của quý khách không?",
    g: [["modal", [["Can", "xin phép", "v"], ["take", "V nguyên mẫu", "v"]]], ["yesno", [["Can", "đảo lên trước", "v"], ["I", "chủ ngữ", "s"], ["take your order", "phần còn lại", "v"]]]],
    ph: [
      ["take someone's order", "ghi món (cho ai)", "Kết hợp từ", "Nhân viên dùng take; khách dùng place / give an order.", ["Has anyone taken your order?", "Đã có ai ghi món cho bạn chưa?"]],
      ["Good evening", "chào buổi tối", "Mẫu câu", "Dùng khi gặp, từ khoảng 5–6 giờ chiều. Chào lúc ra về buổi tối thì nói Good night.", null],
    ],
    p: { link: ["Can‿I", "take‿your"], red: [["Can I", "/kə.naɪ/"], ["your", "/jər/", "đọc lướt"]], tip: "Nhấn vào evening và order, các từ còn lại đọc nhẹ, nhanh." },
  },
  "Could you give me a few more minutes?": {
    type: "Câu hỏi Có/Không (nhờ vả)",
    tree: [["Could", "v"], ["you", "s"], ["give", "v"], ["me", "o"], ["a few more minutes", "o"]],
    ch: [["Could you", "Bạn có thể … không", "Cụm động từ", "v"], ["give me", "cho tôi", "Cụm động từ", "v"], ["a few more minutes?", "thêm vài phút nữa", "Cụm danh từ", "o"]],
    lit: "Bạn có thể cho tôi thêm vài phút nữa không?",
    g: [["modal", [["Could", "nhờ lịch sự", "v"], ["give", "V nguyên mẫu", "v"]]], ["twoobj", [["give", "động từ", "v"], ["me", "người nhận", "o"], ["a few more minutes", "vật", "o"]]]],
    ph: [["a few more minutes", "thêm vài phút", "Kết hợp từ", "a few = vài (đếm được); more = thêm. Không đếm được thì dùng a little more.", ["Can I have a few more days?", "Cho tôi thêm vài ngày được không?"]]],
    p: { link: ["Could‿you", "give‿me"], red: [["Could you", "/kʊ.dʒu/"], ["give me", "/ˈɡɪm.i/", "v gần như mất"]], tip: "Câu hỏi Có/Không: cuối câu lên giọng ở minutes." },
  },
  "Certainly. Take your time.": {
    type: "Lời đáp + câu mệnh lệnh",
    tree: [["Certainly.", "x"], { p: "cl", k: [["Take", "v"], ["your time", "o"]] }],
    ch: [["Certainly.", "Dĩ nhiên rồi.", "Thán từ", "x"], ["Take your time.", "Cứ từ từ.", "Câu cố định", "v"]],
    lit: "Chắc chắn rồi. Hãy lấy thời gian của bạn.",
    g: [["imper", [["Take", "động từ đứng đầu", "v"], ["your time", "phần còn lại", "o"]]]],
    ph: [
      ["Take your time", "cứ thong thả, không cần vội", "Cụm cố định", "Không dịch từng chữ. Nói khi muốn người khác đừng vội.", ["Take your time, there's no rush.", "Cứ từ từ, không vội đâu."]],
      ["Certainly", "dĩ nhiên, chắc chắn rồi", "Mẫu câu", "Trang trọng hơn Sure / Of course, hay dùng khi phục vụ khách.", ["— Can you help me? — Certainly.", "— Giúp tôi được không? — Dĩ nhiên."]],
    ],
    p: { link: ["Take‿your"], red: [["Certainly", "/ˈsɜː.tən.li/", "t gần như nuốt"]], tip: "Xuống giọng ở cuối cả hai câu: đây là câu khẳng định." },
  },
  "Are you ready to order now?": {
    type: "Câu hỏi Có/Không",
    tree: [["Are", "v"], ["you", "s"], { p: "c", k: [["ready", "c"], ["to order", "c"]] }, ["now", "a"]],
    ch: [["Are you", "Quý khách có…", "Cụm động từ", "v"], ["ready to order", "sẵn sàng gọi món", "Cụm tính từ", "c"], ["now?", "bây giờ chưa?", "Trạng từ", "a"]],
    lit: "Quý khách đã sẵn sàng để gọi món bây giờ chưa?",
    g: [["yesno", [["Are", "to be đảo lên", "v"], ["you", "chủ ngữ", "s"], ["ready to order now", "phần còn lại", "c"]]], ["adjto", [["are", "to be", "v"], ["ready", "tính từ", "c"], ["to order", "to V", "c"]]]],
    ph: [["ready to order", "sẵn sàng gọi món", "Kết hợp từ", "Câu quen thuộc của nhân viên; khách đáp Yes, we are / Not yet.", ["We're ready to order.", "Chúng tôi gọi món được rồi."]]],
    p: { link: ["Are‿you", "ready‿to"], red: [["Are you", "/ər.jə/", "đọc lướt, gần như một từ"], ["to", "/tə/", "đọc nhẹ"]], tip: "Câu hỏi Có/Không nên lên giọng ở now." },
  },
  "Yes. I'd like an eight-ounce steak, please.": {
    type: "Lời đáp + câu yêu cầu",
    tree: [["Yes.", "x"], { p: "cl", k: [I, ["'d like", "v"], { p: "o", k: [["an", "x"], ["eight-ounce", "c"], ["steak", "o"]] }, PLEASE] }],
    ch: [["Yes.", "Vâng.", "Thán từ", "x"], ["I'd like", "Tôi muốn (lịch sự)", "Cụm động từ", "v"], ["an eight-ounce steak,", "một miếng bít tết 8 ounce", "Cụm danh từ", "o"], ["please.", "làm ơn", "Thán từ", "x"]],
    lit: "Vâng. Tôi muốn một miếng bít tết tám ounce, làm ơn.",
    g: [
      ["wouldlike", [["I'd like", "= I would like", "v"], ["an eight-ounce steak", "danh từ", "o"]]],
      ["article", [["an", "eight đọc /eɪ/ là nguyên âm", "x"], ["eight-ounce steak", "danh từ số ít", "o"]]],
      ["compadj", [["eight-ounce", "số-đơn vị", "c"], ["steak", "danh từ", "o"]]],
    ],
    ph: [
      ["I'd like …", "cho tôi …", "Mẫu câu", "Mẫu gọi món, yêu cầu lịch sự nhất.", ["I'd like the bill, please.", "Cho tôi hoá đơn."]],
      ["ounce", "ao-xơ (≈ 28 gam)", "Danh từ", "8 ounce ≈ 225 g. Ở Mỹ thịt thường tính theo ounce.", null],
    ],
    p: { link: ["I'd‿like‿an", "eight‿ounce"], red: [["I'd like", "/aɪd.laɪk/", "d rất nhẹ, đừng bỏ hẳn"], ["an eight", "/ə.neɪt/", "n nối sang eight"]], tip: "Nhấn steak và please; eight-ounce đọc liền như một từ." },
  },
  "Would you like potatoes or rice with your steak?": {
    type: "Câu hỏi lựa chọn",
    tree: [["Would", "v"], ["you", "s"], ["like", "v"], { p: "o", k: [["potatoes", "o"], ["or", "j"], ["rice", "o"]] }, ["with your steak", "a"]],
    ch: [["Would you like", "Quý khách có muốn", "Cụm động từ", "v"], ["potatoes or rice", "khoai tây hay cơm", "Cụm danh từ", "o"], ["with your steak?", "ăn kèm bít tết", "Cụm giới từ", "a"]],
    lit: "Quý khách có muốn khoai tây hay cơm với món bít tết của quý khách không?",
    g: [["wouldlike", [["Would you like", "lời mời", "v"], ["potatoes or rice", "danh từ", "o"]]], ["altq", [["potatoes", "lựa chọn 1 ↗", "o"], ["or", "hay", "j"], ["rice", "lựa chọn 2 ↘", "o"]]]],
    ph: [["with + món", "ăn kèm …", "Kết hợp từ", "with nối món chính với phần ăn kèm.", ["Coffee with milk, please.", "Cho cà phê sữa."]]],
    p: { link: ["Would‿you", "rice‿with"], red: [["Would you", "/wʊ.dʒu/"]], tip: "Câu hỏi lựa chọn: lên giọng ở potatoes, xuống giọng ở rice / steak." },
  },
  "What kind of potatoes do you have?": {
    type: "Câu hỏi Wh-",
    tree: [{ p: "o", k: [["What kind of", "o"], ["potatoes", "o"]] }, ["do", "v"], ["you", "s"], ["have", "v"]],
    ch: [["What kind of potatoes", "loại khoai tây nào", "Cụm từ để hỏi", "o"], ["do you have?", "quán có", "Cụm động từ", "v"]],
    lit: "Loại khoai tây nào bạn có?",
    g: [["whq", [["What kind of potatoes", "từ để hỏi + danh từ", "o"], ["do", "trợ động từ", "v"], ["you", "chủ ngữ", "s"], ["have", "động từ", "v"]]]],
    ph: [["What kind of …?", "loại … nào / … gì?", "Cụm cố định", "Hỏi về loại, kiểu. Cũng nói What sort of…", ["What kind of music do you like?", "Bạn thích loại nhạc nào?"]]],
    p: { link: ["kind‿of", "do‿you"], red: [["kind of", "/ˈkaɪn.də/"], ["do you", "/də.jə/", "đọc lướt"]], tip: "Câu hỏi Wh-: xuống giọng cuối câu." },
  },
  "We have baked, mashed, or French fries.": {
    type: "Câu khẳng định",
    tree: [["We", "s"], ["have", "v"], { p: "o", k: [["baked", "c"], ["mashed", "c"], ["or", "j"], ["French fries", "o"]] }],
    ch: [["We have", "Chúng tôi có", "Cụm động từ", "v"], ["baked, mashed,", "(khoai) nướng, nghiền", "Cụm tính từ", "c"], ["or French fries.", "hoặc khoai tây chiên", "Cụm danh từ", "o"]],
    lit: "Chúng tôi có (khoai) nướng, (khoai) nghiền, hoặc khoai tây chiên.",
    g: [["list", [["baked, mashed,", "các mục", "c"], ["or", "trước mục cuối", "j"], ["French fries", "mục cuối", "o"]]]],
    ph: [
      ["baked / mashed potatoes", "khoai tây nướng / nghiền", "Danh từ ghép", "potatoes được lược vì câu trước đã nói.", null],
      ["French fries", "khoai tây chiên (que)", "Danh từ ghép", "Mỹ: French fries / fries; Anh: chips.", null],
    ],
    p: { link: ["mashed‿or"], red: [["baked", "/beɪkt/"], ["mashed", "/mæʃt/"]], tip: "Liệt kê: lên giọng ở từng mục, xuống giọng ở mục cuối (fries)." },
  },
  "I'll have French fries, please.": {
    type: "Câu khẳng định (gọi món)",
    tree: [I, WILL, ["have", "v"], ["French fries", "o"], PLEASE],
    ch: [["I'll have", "Tôi sẽ dùng", "Cụm động từ", "v"], ["French fries,", "khoai tây chiên", "Cụm danh từ", "o"], ["please.", "làm ơn", "Thán từ", "x"]],
    lit: "Tôi sẽ có khoai tây chiên, làm ơn.",
    g: [["will", [["I", "chủ ngữ", "s"], ["'ll", "will rút gọn", "v"], ["have", "V nguyên mẫu", "v"]]]],
    ph: [["I'll have …", "cho tôi … (gọi món)", "Mẫu câu", "have ở đây = ăn / uống / dùng, không phải có. Tự nhiên ngang I'd like.", ["I'll have the fish.", "Cho tôi món cá."]]],
    p: { link: ["French‿fries"], red: [["I'll", "/aɪl/", "đọc như một âm, có l nhẹ ở cuối"]], tip: "Nhấn French fries, please hạ giọng." },
  },
  "And how would you like your steak done?": {
    type: "Câu hỏi Wh-",
    tree: [["And", "j"], ["how", "a"], ["would", "v"], ["you", "s"], ["like", "v"], ["your steak", "o"], ["done", "c"]],
    ch: [["And", "Và", "Liên từ", "j"], ["how would you like", "quý khách muốn … thế nào", "Cụm từ để hỏi", "a"], ["your steak", "bít tết của quý khách", "Cụm danh từ", "o"], ["done?", "được nấu (chín)", "Động từ", "c"]],
    lit: "Và quý khách muốn bít tết của mình được làm (chín) như thế nào?",
    g: [["whq", [["how", "từ để hỏi", "a"], ["would", "modal", "v"], ["you", "chủ ngữ", "s"], ["like", "động từ", "v"]]], ["objpp", [["like", "động từ", "v"], ["your steak", "tân ngữ", "o"], ["done", "V3", "c"]]]],
    ph: [
      ["How would you like …?", "quý khách muốn … thế nào?", "Mẫu câu", "Hỏi cách chế biến, cách thanh toán…", ["How would you like to pay?", "Quý khách muốn thanh toán thế nào?"]],
      ["done (bít tết)", "độ chín", "Kết hợp từ", "rare: tái · medium-rare: tái vừa · medium: chín vừa · well-done: chín kỹ.", null],
    ],
    p: { link: ["would‿you", "steak‿done"], red: [["would you", "/wʊ.dʒə/"]], tip: "Câu hỏi Wh-: xuống giọng ở done." },
  },
  "Medium-rare, please.": {
    type: "Câu rút gọn",
    tree: [["Medium-rare", "c"], PLEASE],
    ch: [["Medium-rare,", "Tái vừa", "Tính từ", "c"], ["please.", "làm ơn", "Thán từ", "x"]],
    lit: "Tái vừa, làm ơn.",
    g: [["ellipsis", [["Medium-rare", "thông tin mới", "c"], ["please", "lịch sự", "x"]]]],
    ph: [["medium-rare", "tái vừa (giữa còn hồng)", "Tính từ", "Các mức: rare → medium-rare → medium → medium-well → well-done.", ["I'd like it medium, please.", "Cho tôi chín vừa."]]],
    p: { link: [], red: [["Medium", "/ˈmiː.di.əm/", "3 âm tiết, nhấn âm đầu"]], tip: "Nhấn rare, xuống giọng ở please." },
  },
  "Would you like anything to start?": {
    type: "Câu hỏi Có/Không (lời mời)",
    tree: [["Would", "v"], ["you", "s"], ["like", "v"], ["anything", "o"], ["to start", "c"]],
    ch: [["Would you like", "Quý khách có muốn", "Cụm động từ", "v"], ["anything", "món gì đó", "Đại từ", "o"], ["to start?", "để bắt đầu (khai vị)", "Cụm động từ", "c"]],
    lit: "Quý khách có muốn thứ gì đó để bắt đầu không?",
    g: [["wouldlike", [["Would you like", "lời mời", "v"], ["anything", "đại từ", "o"]]], ["anysome", [["anything", "trong câu hỏi", "o"]]], ["toinf", [["anything", "đại từ", "o"], ["to start", "để làm gì", "c"]]]],
    ph: [["to start", "(món) khai vị, để mở đầu bữa", "Cụm cố định", "Món khai vị: starter (Anh) / appetizer (Mỹ).", ["What would you like to start with?", "Quý khách muốn bắt đầu bằng món gì?"]]],
    p: { link: ["Would‿you", "anything‿to"], red: [["Would you like", "/wʊ.dʒə.laɪk/", "đọc liền một hơi"]], tip: "Câu hỏi Có/Không: lên giọng ở start." },
  },
  "I'll have a salad, please.": {
    type: "Câu khẳng định (gọi món)",
    tree: [I, WILL, ["have", "v"], { p: "o", k: [["a", "x"], ["salad", "o"]] }, PLEASE],
    ch: [["I'll have", "Tôi sẽ dùng", "Cụm động từ", "v"], ["a salad,", "một đĩa salad", "Cụm danh từ", "o"], ["please.", "làm ơn", "Thán từ", "x"]],
    lit: "Tôi sẽ có một (đĩa) salad, làm ơn.",
    g: [["will", [["I", "chủ ngữ", "s"], ["'ll", "quyết định ngay", "v"], ["have", "V nguyên mẫu", "v"]]], ["article", [["a", "salad bắt đầu bằng phụ âm", "x"], ["salad", "danh từ số ít", "o"]]]],
    ph: [["I'll have …, please", "cho tôi …", "Mẫu câu", "Mẫu gọi món ngắn gọn, dùng được ở mọi quán.", ["I'll have a glass of water, please.", "Cho tôi một ly nước."]]],
    p: { link: ["have‿a"], red: [["have a", "/ˈhæ.və/", "a nối vào have"]], tip: "Nhấn salad." },
  },
  "We have Greek, Italian, and Caesar salad, as well as a house salad.": {
    type: "Câu khẳng định",
    tree: [["We", "s"], ["have", "v"], { p: "o", k: [["Greek, Italian, and Caesar salad", "o"], ["as well as", "j"], ["a house salad", "o"]] }],
    ch: [["We have", "Chúng tôi có", "Cụm động từ", "v"], ["Greek, Italian, and Caesar salad,", "salad Hy Lạp, Ý và Caesar", "Cụm danh từ", "o"], ["as well as", "và cả", "Liên từ", "j"], ["a house salad.", "salad đặc trưng của quán", "Cụm danh từ", "o"]],
    lit: "Chúng tôi có salad Hy Lạp, Ý và Caesar, cũng như một salad của nhà hàng.",
    g: [["list", [["Greek, Italian,", "các mục", "o"], ["and", "trước mục cuối", "j"], ["Caesar salad", "mục cuối", "o"]]]],
    ph: [
      ["as well as", "và cả, cũng như", "Cụm cố định", "Nối thêm một thứ được nói tách riêng ra.", ["She speaks English as well as French.", "Cô ấy nói tiếng Anh và cả tiếng Pháp."]],
      ["house salad", "salad của quán", "Danh từ ghép", "house + món = món đặc trưng của nhà hàng (house wine, house special).", null],
    ],
    p: { link: ["as‿well‿as", "Italian‿and"], red: [["as well as", "/əz.ˈwel.əz/"]], tip: "Liệt kê: lên giọng ở từng mục, xuống ở house salad." },
  },
  "I'll have the house salad with oil and vinegar dressing.": {
    type: "Câu khẳng định (gọi món)",
    tree: [I, WILL, ["have", "v"], ["the house salad", "o"], { p: "a", k: [["with", "a"], ["oil and vinegar dressing", "o"]] }],
    ch: [["I'll have", "Tôi sẽ dùng", "Cụm động từ", "v"], ["the house salad", "salad của quán", "Cụm danh từ", "o"], ["with oil and vinegar dressing.", "với sốt dầu giấm", "Cụm giới từ", "a"]],
    lit: "Tôi sẽ có salad của quán với nước sốt dầu và giấm.",
    g: [["will", [["I", "chủ ngữ", "s"], ["'ll", "quyết định ngay", "v"], ["have", "V nguyên mẫu", "v"]]], ["article", [["the", "món vừa được nhắc tới", "x"], ["house salad", "danh từ đã biết", "o"]]]],
    ph: [
      ["dressing", "nước sốt trộn salad", "Danh từ", "Sốt rưới salad gọi là dressing, không phải sauce.", ["What dressings do you have?", "Có những loại sốt nào?"]],
      ["oil and vinegar", "dầu và giấm", "Cụm cố định", "Thứ tự cố định: oil and vinegar, không nói vinegar and oil.", null],
    ],
    p: { link: ["oil‿and", "salad‿with"], red: [["vinegar", "/ˈvɪn.ɪ.ɡər/", "nhấn âm đầu"]], tip: "Nhấn house, oil, vinegar." },
  },
  "Would you like a beverage?": {
    type: "Câu hỏi Có/Không (lời mời)",
    tree: [["Would", "v"], ["you", "s"], ["like", "v"], ["a beverage", "o"]],
    ch: [["Would you like", "Quý khách có muốn", "Cụm động từ", "v"], ["a beverage?", "đồ uống", "Cụm danh từ", "o"]],
    lit: "Quý khách có muốn một đồ uống không?",
    g: [["wouldlike", [["Would you like", "lời mời", "v"], ["a beverage", "danh từ", "o"]]]],
    ph: [["beverage", "đồ uống", "Danh từ", "Từ trang trọng của drink, hay thấy trên thực đơn.", ["Anything to drink?", "Uống gì không ạ? (thân mật)"]]],
    p: { link: ["like‿a"], red: [["beverage", "/ˈbev.ər.ɪdʒ/"]], tip: "Câu hỏi Có/Không: lên giọng ở beverage." },
  },
  "I'll have a large Diet Coke.": {
    type: "Câu khẳng định (gọi món)",
    tree: [I, WILL, ["have", "v"], { p: "o", k: [["a", "x"], ["large", "c"], ["Diet Coke", "o"]] }],
    ch: [["I'll have", "Tôi sẽ dùng", "Cụm động từ", "v"], ["a large Diet Coke.", "một ly Diet Coke cỡ lớn", "Cụm danh từ", "o"]],
    lit: "Tôi sẽ có một ly Diet Coke lớn.",
    g: [["will", [["I", "chủ ngữ", "s"], ["'ll", "quyết định ngay", "v"], ["have", "V nguyên mẫu", "v"]]], ["adjorder", [["a", "mạo từ", "x"], ["large", "tính từ", "c"], ["Diet Coke", "danh từ", "o"]]]],
    ph: [
      ["small / medium / large", "nhỏ / vừa / lớn", "Tính từ", "Cỡ đồ uống, đặt trước tên đồ uống.", ["A medium latte, please.", "Một latte cỡ vừa."]],
      ["Diet Coke", "Coca không đường", "Danh từ ghép", "diet ở đây = ít / không đường.", null],
    ],
    p: { link: ["have‿a", "Diet‿Coke"], red: [["Diet", "/ˈdaɪ.ət/", "2 âm tiết"]], tip: "Nhấn large và Coke." },
  },
  "And would you like anything for dessert?": {
    type: "Câu hỏi Có/Không (lời mời)",
    tree: [["And", "j"], ["would", "v"], ["you", "s"], ["like", "v"], ["anything", "o"], ["for dessert", "a"]],
    ch: [["And", "Và", "Liên từ", "j"], ["would you like", "quý khách có muốn", "Cụm động từ", "v"], ["anything", "món gì đó", "Đại từ", "o"], ["for dessert?", "cho tráng miệng", "Cụm giới từ", "a"]],
    lit: "Và quý khách có muốn thứ gì đó cho tráng miệng không?",
    g: [["wouldlike", [["would you like", "lời mời", "v"], ["anything", "đại từ", "o"]]], ["anysome", [["anything", "trong câu hỏi", "o"]]]],
    ph: [
      ["for dessert", "để tráng miệng", "Kết hợp từ", "for + bữa / phần: for dessert, for lunch, for breakfast.", ["What's for dinner?", "Tối nay ăn gì?"]],
      ["dessert ≠ desert", "tráng miệng ≠ sa mạc", "Danh từ", "dessert (hai chữ s) nhấn âm sau; desert nhấn âm đầu.", null],
    ],
    p: { link: ["would‿you", "anything‿for"], red: [["dessert", "/dɪˈzɜːt/", "nhấn âm sau (desert nhấn âm đầu)"]], tip: "Câu hỏi Có/Không: lên giọng ở dessert." },
  },
  "What do you suggest?": {
    type: "Câu hỏi Wh-",
    tree: [["What", "o"], ["do", "v"], ["you", "s"], ["suggest", "v"]],
    ch: [["What", "Món gì", "Từ để hỏi", "o"], ["do you suggest?", "bạn gợi ý", "Cụm động từ", "v"]],
    lit: "Cái gì bạn gợi ý?",
    g: [["whq", [["What", "từ để hỏi", "o"], ["do", "trợ động từ", "v"], ["you", "chủ ngữ", "s"], ["suggest", "động từ", "v"]]]],
    ph: [["What do you suggest / recommend?", "bạn gợi ý món gì?", "Mẫu câu", "Nhờ nhân viên gợi ý món; recommend dùng nhiều hơn một chút.", ["What's good here?", "Ở đây món nào ngon? (thân mật)"]]],
    p: { link: ["What‿do‿you"], red: [["What do you", "/ˈwʌ.də.jə/", "đọc lướt, gần như một từ"]], tip: "Nhấn suggest (âm tiết sau: sug-GEST), xuống giọng cuối câu." },
  },
  "The apple pie is my favorite.": {
    type: "Câu khẳng định",
    tree: [["The apple pie", "s"], ["is", "v"], ["my favorite", "c"]],
    ch: [["The apple pie", "Bánh táo", "Cụm danh từ", "s"], ["is", "là", "Động từ", "v"], ["my favorite.", "món tôi thích nhất", "Cụm danh từ", "c"]],
    lit: "Bánh táo là món yêu thích của tôi.",
    g: [["be", [["The apple pie", "chủ ngữ", "s"], ["is", "to be", "v"], ["my favorite", "danh từ", "c"]]]],
    ph: [
      ["my favorite", "thứ tôi thích nhất", "Kết hợp từ", "favorite đã có nghĩa nhất, không nói most favorite. Anh-Anh viết favourite.", ["Blue is my favorite color.", "Xanh là màu tôi thích nhất."]],
      ["apple pie", "bánh táo", "Danh từ ghép", "Món tráng miệng quen thuộc của Mỹ.", null],
    ],
    p: { link: ["apple‿pie‿is", "is‿my"], red: [["favorite", "/ˈfeɪ.vər.ɪt/", "3 âm tiết, nhấn âm đầu"]], tip: "Nhấn apple pie và favorite." },
  },
  "Okay. I'll try that.": {
    type: "Lời đáp + câu khẳng định",
    tree: [["Okay.", "x"], { p: "cl", k: [I, WILL, ["try", "v"], ["that", "o"]] }],
    ch: [["Okay.", "Được rồi.", "Thán từ", "x"], ["I'll try", "Tôi sẽ thử", "Cụm động từ", "v"], ["that.", "món đó", "Đại từ", "o"]],
    lit: "Được. Tôi sẽ thử cái đó.",
    g: [["will", [["I", "chủ ngữ", "s"], ["'ll", "quyết định ngay", "v"], ["try", "V nguyên mẫu", "v"]]]],
    ph: [["try + món", "ăn thử", "Kết hợp từ", "Đồng ý với gợi ý: Sounds good, I'll have that.", ["You should try the soup.", "Bạn nên thử món súp."]]],
    p: { link: ["try‿that"], red: [["I'll", "/aɪl/", "một âm tiết"]], tip: "Nhấn try, xuống giọng cuối câu." },
  },
  "I'll put your order in and be right back with some hot rolls and butter.": {
    type: "Câu một chủ ngữ, hai vị ngữ",
    tree: [["I'll", "s"], { p: "v", en: "put your order in", k: [["put … in", "v"], ["your order", "o"]] }, ["and", "j"], { p: "v", en: "be right back with…", k: [["be right back", "v"], ["with some hot rolls and butter", "a"]] }],
    ch: [["I'll put your order in", "Tôi sẽ chuyển món vào bếp", "Cụm động từ", "v"], ["and be right back", "và quay lại ngay", "Cụm động từ", "v"], ["with some hot rolls and butter.", "với ít bánh mì nóng và bơ", "Cụm giới từ", "a"]],
    lit: "Tôi sẽ đặt đơn của quý khách vào và quay lại ngay với một ít bánh mì nóng và bơ.",
    g: [["will", [["I'll", "will rút gọn", "v"], ["put", "V nguyên mẫu", "v"]]], ["samesubj", [["I'll", "nói một lần", "s"], ["put your order in", "việc 1", "v"], ["and", "nối", "j"], ["be right back", "việc 2", "v"]]]],
    ph: [
      ["put an order in", "chuyển đơn gọi món (vào bếp)", "Cụm động từ", "Tân ngữ có thể nằm giữa: put your order in.", ["Let me put that in for you.", "Để tôi chuyển món giúp bạn."]],
      ["be right back", "quay lại ngay", "Cụm cố định", "right = ngay. Khi nhắn tin hay viết tắt BRB.", ["I'll be right back.", "Tôi quay lại ngay."]],
      ["rolls and butter", "bánh mì nhỏ và bơ", "Danh từ ghép", "roll = ổ bánh mì nhỏ, thường mang ra trước bữa.", null],
    ],
    p: { link: ["put‿your‿order‿in", "right‿back", "rolls‿and"], red: [["and", "/ən/", "đọc rất nhẹ"], ["some", "/səm/", "đọc nhẹ"]], tip: "Câu dài: ngắt hơi sau in, nhấn right back và rolls." },
  },
  "Thank you.": {
    type: "Câu giao tiếp",
    tree: [["Thank", "v"], ["you", "o"]],
    ch: [["Thank you.", "Cảm ơn bạn.", "Câu cố định", "v"]],
    lit: "Cảm ơn bạn.",
    g: [],
    ph: [
      ["Thank you for + N / V-ing", "cảm ơn vì …", "Mẫu câu", "Sau for là danh từ hoặc V-ing: Thank you for helping me.", ["Thanks for waiting.", "Cảm ơn đã đợi."]],
      ["You're welcome", "không có gì", "Mẫu câu", "Đáp lại lời cảm ơn; thân mật hơn: No problem / Sure.", null],
    ],
    p: { link: ["Thank‿you"], red: [["Thank", "/θæŋk/"]], tip: "Nhấn Thank, xuống giọng ở you." },
  },
};

const SUBJ = new Set(["i", "you", "we", "they", "he", "she", "it"]);
const AUX = new Set(["can", "could", "would", "will", "do", "does", "did", "are", "is", "am", "may", "should", "have", "has"]);
const QW = new Set(["what", "where", "when", "why", "how", "who", "which"]);

/** Rough chunks for a sentence without hand-written data (demo): question word / aux / subject / rest → [en, part, label]. */
function roughChunks(en) {
  const words = en.split(/\s+/);
  const out = [];
  let i = 0;
  const low = (w) => w.toLowerCase().replace(/[^a-z']/g, "");
  if (QW.has(low(words[0]))) out.push([words[i++], "o", "Từ để hỏi"]);
  if (i < words.length && AUX.has(low(words[i]))) out.push([words[i++], "v", "Cụm động từ"]);
  if (i < words.length && SUBJ.has(low(words[i]).replace(/'.*/, ""))) out.push([words[i++], "s", "Chủ ngữ"]);
  if (i < words.length) out.push([words.slice(i).join(" "), "v", "Cụm động từ"]);
  return out;
}

/** The parts used in a diagram, in first-seen order (for the color legend). */
export function partsOf(tree) {
  const seen = [];
  const add = (p) => p !== "cl" && !seen.includes(p) && seen.push(p);
  const walk = (n) => (Array.isArray(n) ? add(n[1]) : (add(n.p), n.k.forEach(walk)));
  tree.forEach(walk);
  return seen;
}

/** Analysis for a subtitle line { en, vi, grammar, tags }. */
export function analyze(line) {
  const a = A[line.en];
  if (a) return { ...a, rich: true, ch: a.ch.map(chunk), g: a.g.map(([id, apply]) => ({ ...GR[id], id, apply })) };
  const rough = roughChunks(line.en);
  const gr = line.grammar;
  return {
    rich: false,
    type: /\?\s*$/.test(line.en) ? "Câu hỏi" : "Câu",
    tree: rough,
    ch: rough.map(([en, part, label]) => chunk([en, "", label, part])),
    lit: null,
    g: gr ? [{ id: "line", t: gr.label.replace(/^Cấu trúc:\s*/, ""), ex: gr.usage, f: [[gr.hl, "v"], [" + …"]], eg: [[gr.example, ""]], apply: [] }] : [],
    ph: (line.tags ?? []).filter((x) => x[1] !== "gram").map(([en, kind, vi, note, pos]) => [en, vi, kind === "phrase" ? "Cụm cố định" : pos ?? "Danh từ", note ?? "", null]),
    p: { link: [], red: [] },
  };
}
