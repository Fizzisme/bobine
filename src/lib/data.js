import { VIDEOS, getVideo, thumb } from "./videos";
import { IPA } from "./ipa";
export { VIDEOS, TOPICS, getVideo, thumb } from "./videos";
const D = [
    ["good", "ɡʊd", "Tính từ", "tốt", "That's a good idea."],
    ["morning", "ˈmɔːnɪŋ", "Danh từ", "buổi sáng", "Good morning!"],
    ["welcome", "ˈwelkəm", "Động từ", "chào mừng", "Welcome home."],
    ["little", "ˈlɪtl", "Tính từ", "nhỏ, bé", "A little cat."],
    ["cafe", "ˈkæfeɪ", "Danh từ", "quán cà phê", "Let's meet at the café."],
    ["come", "kʌm", "Động từ", "đến", "Come here, please."],
    ["often", "ˈɒfn", "Trạng từ", "thường xuyên", "I often walk to work."],
    ["almost", "ˈɔːlməʊst", "Trạng từ", "gần như", "It's almost ready."],
    ["every", "ˈevri", "Từ hạn định", "mỗi", "Every day is new."],
    ["place", "pleɪs", "Danh từ", "nơi, chỗ", "I love this place."],
    ["full", "fʊl", "Tính từ", "đầy", "The cup is full."],
    ["memories", "ˈmeməriz", "Danh từ", "kỷ niệm", "We share good memories."],
    ["student", "ˈstjuːdnt", "Danh từ", "sinh viên", "She is a student."],
    ["back", "bæk", "Trạng từ", "trở lại; trước kia", "Come back soon."],
    ["then", "ðen", "Trạng từ", "khi đó; sau đó", "Then we went home."],
    ["used", "juːzd", "Động từ", "đã từng (used to + V)", "I used to swim."],
    ["use", "juːz", "Động từ", "dùng, sử dụng", "Use a pen."],
    ["work", "wɜːk", "Động từ", "làm việc", "I work here."],
    ["now", "naʊ", "Trạng từ", "bây giờ", "I'm busy now."],
    ["just", "dʒʌst", "Trạng từ", "chỉ; vừa mới", "I just arrived."],
    ["coffee", "ˈkɒfi", "Danh từ", "cà phê", "A cup of coffee."],
    ["owner", "ˈəʊnə(r)", "Danh từ", "chủ (quán)", "The owner is kind."],
    ["kind", "kaɪnd", "Tính từ", "tốt bụng", "She is kind to everyone."],
    ["man", "mæn", "Danh từ", "người đàn ông", "He is a good man."],
    ["always", "ˈɔːlweɪz", "Trạng từ", "luôn luôn", "I always wake up early."],
    ["gives", "ɡɪvz", "Động từ", "đưa, tặng", "He gives me a book."],
    ["free", "friː", "Tính từ", "miễn phí; rảnh", "The cake is free."],
    ["cake", "keɪk", "Danh từ", "bánh ngọt", "A piece of cake."],
    ["house", "haʊs", "Danh từ", "ngôi nhà", "This is my house."],
    ["says", "sez", "Động từ", "nói", "He says hello."],
    ["six", "sɪks", "Số từ", "sáu", "Six cups of tea."],
    ["o'clock", "əˈklɒk", "Trạng từ", "giờ (đúng)", "It's six o'clock."],
    ["already", "ɔːlˈredi", "Trạng từ", "đã… rồi", "I've already eaten."],
    ["busy", "ˈbɪzi", "Tính từ", "bận rộn; đông khách", "The street is busy."],
    ["first", "fɜːst", "Trạng từ", "đầu tiên", "First, wash your hands."],
    ["grind", "ɡraɪnd", "Động từ", "xay", "Grind the beans."],
    ["beans", "biːnz", "Danh từ", "hạt (đậu)", "Coffee beans."],
    ["steam", "stiːm", "Động từ", "hấp; đánh sữa bằng hơi nóng", "Steam the milk."],
    ["milk", "mɪlk", "Danh từ", "sữa", "Hot milk."],
    ["latte", "ˈlɑːteɪ", "Danh từ", "cà phê latte", "One latte, please."],
    ["would", "wʊd", "Động từ khuyết thiếu", "sẽ; muốn (lịch sự)", "Would you like tea?"],
    ["like", "laɪk", "Động từ", "thích", "I like tea."],
    ["sugar", "ˈʃʊɡə(r)", "Danh từ", "đường", "No sugar, please."],
    ["nice", "naɪs", "Tính từ", "đẹp, dễ chịu", "Have a nice trip."],
    ["day", "deɪ", "Danh từ", "ngày", "What a day!"],
    ["have", "hæv", "Động từ", "có; dùng", "I have a dog."],
    ["let's", "lets", "Động từ", "chúng ta hãy", "Let's go!"],
    ["walk", "wɔːk", "Động từ", "đi bộ", "I walk to school."],
    ["down", "daʊn", "Giới từ", "xuống; dọc theo", "Walk down the road."],
    ["street", "striːt", "Danh từ", "đường phố", "A busy street."],
    ["many", "ˈmeni", "Từ hạn định", "nhiều", "Many people."],
    ["motorbikes", "ˈməʊtəbaɪks", "Danh từ", "xe máy", "Motorbikes are everywhere."],
    ["excuse", "ɪkˈskjuːs", "Động từ", "xin lỗi (để hỏi)", "Excuse me."],
    ["where", "weə(r)", "Từ hỏi", "ở đâu", "Where is the bank?"],
    ["market", "ˈmɑːkɪt", "Danh từ", "chợ", "The market opens early."],
    ["around", "əˈraʊnd", "Giới từ", "quanh", "Look around."],
    ["corner", "ˈkɔːnə(r)", "Danh từ", "góc", "Turn at the corner."],
    ["thank", "θæŋk", "Động từ", "cảm ơn", "Thank you."],
    ["much", "mʌtʃ", "Từ hạn định", "nhiều", "Thank you very much."],
    ["evening", "ˈiːvnɪŋ", "Danh từ", "buổi tối", "Good evening."],
    ["read", "riːd", "Động từ", "đọc", "I read every night."],
    ["book", "bʊk", "Danh từ", "sách", "A good book."],
    ["sometimes", "ˈsʌmtaɪmz", "Trạng từ", "thỉnh thoảng", "Sometimes I cook."],
    ["drink", "drɪŋk", "Động từ", "uống", "Drink more water."],
    ["cup", "kʌp", "Danh từ", "tách", "A cup of tea."],
    ["tea", "tiː", "Danh từ", "trà", "Green tea."],
    ["never", "ˈnevə(r)", "Trạng từ", "không bao giờ", "I never smoke."],
    ["phone", "fəʊn", "Danh từ", "điện thoại", "My phone is new."],
    ["after", "ˈɑːftə(r)", "Giới từ", "sau", "After lunch."],
    ["ten", "ten", "Số từ", "mười", "Ten minutes."],
    ["helps", "helps", "Động từ", "giúp", "She helps me."],
    ["sleep", "sliːp", "Động từ", "ngủ", "I sleep well."],
    ["better", "ˈbetə(r)", "Tính từ", "tốt hơn", "Today is better."],
    ["sun", "sʌn", "Danh từ", "mặt trời", "The sun is bright."],
    ["setting", "ˈsetɪŋ", "Động từ", "đang lặn", "The sun is setting."],
    ["over", "ˈəʊvə(r)", "Giới từ", "trên", "A bridge over the river."],
    ["river", "ˈrɪvə(r)", "Danh từ", "dòng sông", "A long river."],
    ["walking", "ˈwɔːkɪŋ", "Động từ", "đang đi bộ", "We are walking."],
    ["been", "biːn", "Động từ", "đã (phân từ của be)", "I have been here."],
    ["wish", "wɪʃ", "Động từ", "ước", "I wish I could fly."],
    ["end", "end", "Động từ", "kết thúc", "The movie ends soon."],
    ["everything", "ˈevriθɪŋ", "Đại từ", "mọi thứ", "Everything is fine."],
    ["feels", "fiːlz", "Động từ", "cảm thấy", "It feels warm."],
    ["peaceful", "ˈpiːsfl", "Tính từ", "yên bình", "A peaceful town."],
    ["grandfather", "ˈɡrænfɑːðə(r)", "Danh từ", "ông (nội/ngoại)", "My grandfather is 80."],
    ["collects", "kəˈlekts", "Động từ", "sưu tầm", "He collects stamps."],
    ["old", "əʊld", "Tính từ", "cũ, già", "An old house."],
    ["records", "ˈrekɔːdz", "Danh từ", "đĩa nhạc (đĩa than)", "Old records."],
    ["plays", "pleɪz", "Động từ", "chơi; bật (nhạc)", "He plays guitar."],
    ["sunday", "ˈsʌndeɪ", "Danh từ", "Chủ nhật", "See you on Sunday."],
    ["music", "ˈmjuːzɪk", "Danh từ", "âm nhạc", "I love music."],
    ["takes", "teɪks", "Động từ", "đưa, mang", "She takes a bus."],
    ["childhood", "ˈtʃaɪldhʊd", "Danh từ", "tuổi thơ", "A happy childhood."],
    ["songs", "sɒŋz", "Danh từ", "bài hát", "Sing songs."],
    ["get", "ɡet", "Động từ", "trở nên", "Don't get angry."],
];
const FN = {
    i: "tôi",
    you: "bạn",
    he: "anh/ông ấy",
    we: "chúng tôi",
    it: "nó",
    me: "tôi (tân ngữ)",
    my: "của tôi",
    our: "của chúng tôi",
    is: "thì, là",
    are: "thì, là",
    was: "đã là (quá khứ của is)",
    had: "đã có (quá khứ của have)",
    a: "một",
    the: "(mạo từ xác định)",
    to: "đến; để",
    of: "của",
    and: "và",
    in: "trong",
    on: "trên; vào",
    for: "cho; để",
    this: "này",
    that: "đó, kia",
    with: "với",
    but: "nhưng",
    so: "rất; vì vậy",
    very: "rất",
    do: "trợ động từ (câu hỏi)",
    yes: "vâng, có",
    there: "ở đó; có",
    here: "ở đây",
    some: "một vài",
    them: "họ/chúng (tân ngữ)",
    all: "tất cả",
    "it's": "nó là",
    "i'll": "tôi sẽ",
    "i'd": "tôi muốn (I would)",
    "i'm": "tôi là / tôi đang",
    "we'd": "chúng tôi muốn (we would)",
    "we're": "chúng tôi là / đang",
    "you'll": "bạn sẽ",
    "you're": "bạn là / đang",
    "that's": "đó là",
    "don't": "không (do not)",
    "doesn't": "không (does not)",
    "weren't": "đã không (were not)",
    "can": "có thể",
    could: "có thể (lịch sự)",
    will: "sẽ",
    may: "có thể; xin phép",
    should: "nên",
    has: "có (ngôi thứ ba)",
    did: "đã (trợ động từ quá khứ)",
    no: "không",
    not: "không",
    if: "nếu",
    or: "hoặc",
    as: "như; là",
    at: "tại, ở",
    from: "từ",
    by: "bởi; bằng",
    your: "của bạn",
    what: "cái gì",
    when: "khi nào",
    how: "như thế nào",
    why: "tại sao",
    who: "ai",
    which: "cái nào",
    an: "một",
    be: "thì, là, ở",
    any: "bất kỳ",
    too: "cũng; quá",
    about: "về; khoảng",
    than: "hơn",
    up: "lên",
    out: "ra ngoài; hết",
    off: "giảm (giá); tắt",
    yet: "vẫn chưa; đã",
    then: "khi đó; sau đó",
    well: "à; tốt",
    okay: "được rồi",
    one: "một",
    two: "hai",
    three: "ba",
    seven: "bảy",
};
const DICT = {};
for (const [word, ipa, pos, vi, ex] of D)
    DICT[word] = { word, ipa, pos, vi, ex };
export const normalize = (raw) => raw
    .toLowerCase()
    .replace(/[’]/g, "'")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z']/g, "")
    .replace(/^'+|'+$/g, "");
/** Keep letters (incl. accented Latin) and apostrophes. Avoids \p{L}, which Hermes may not support. */
export const stripWord = (raw) => raw.replace(/[^A-Za-zÀ-ɏḀ-ỿ']/g, "");
export function lookup(raw) {
    const key = normalize(raw);
    if (!key)
        return null;
    if (DICT[key])
        return { ...DICT[key], word: stripWord(raw) };
    if (FN[key])
        return { word: stripWord(raw), pos: "Từ chức năng", vi: FN[key], ipa: IPA[key] };
    return null;
}
/** Phonetics of a word, or of a phrase word by word; undefined when any of its words is unknown. */
export const ipaOf = (text) => {
    const list = text.split(/\s+/).map(normalize).filter(Boolean).map((k) => DICT[k]?.ipa ?? IPA[k]);
    return list.length && list.every(Boolean) ? list.join(" ") : undefined;
};
const H = 3600000;
const seed = (text, kind, vi, sentence, sentenceVi, videoId, time, thumb, hoursAgo, extra = {}) => ({
    id: `${kind}:${text.toLowerCase()}`,
    text,
    kind,
    vi,
    sentence,
    sentenceVi,
    videoId,
    time,
    thumb,
    savedAt: Date.now() - hoursAgo * H,
    due: true,
    ...extra,
});
/** Build a notebook item from a line of one of the real videos, so time / translation stay consistent. */
const fromLine = (videoId, en, text, kind, vi, hoursAgo, extra = {}) => {
    const line = getVideo(videoId)?.lines.find((l) => l.en === en);
    return seed(text, kind, vi, en, line?.vi ?? "", videoId, line?.t ?? 0, thumb(videoId), hoursAgo, extra);
};
// hours ago: neighbours in the notebook (newest first) come from different videos
export const seedSaved = () => [
    fromLine("ki2m6Sr3UAU", "Yes. I'd like an eight-ounce steak, please.", "steak", "word", "bít tết", 2, { ipa: "steɪk", pos: "Danh từ" }),
    fromLine("ki2m6Sr3UAU", "Yes. I'd like an eight-ounce steak, please.", "I'd like", "phrase", "tôi muốn (lịch sự)", 90),
    fromLine("ki2m6Sr3UAU", "Would you like potatoes or rice with your steak?", "Would you like", "phrase", "quý khách có muốn… không?", 110),
    fromLine("DDpSdC9KSCY", "We'd like a table for four, please.", "We'd like a table for four, please.", "sentence", "Chúng tôi muốn một bàn cho bốn người.", 70),
    fromLine("DDpSdC9KSCY", "Do you have a reservation?", "reservation", "word", "việc đặt chỗ trước", 9, { ipa: "ˌrezəˈveɪʃn", pos: "Danh từ" }),
    fromLine("GfDGp9GhPaw", "I'm afraid we're all sold out.", "sold out", "phrase", "bán hết", 44),
    fromLine("GfDGp9GhPaw", "Do you have your receipt?", "receipt", "word", "hóa đơn", 80, { ipa: "rɪˈsiːt", pos: "Danh từ" }),
    fromLine("xEtBnHqbGU4", "Can I try this sweater on, please?", "try on", "phrase", "mặc thử", 20),
    fromLine("feGNKChaK8s", "I'm going to give you a prescription for an antibiotic.", "prescription", "word", "đơn thuốc", 30, { ipa: "prɪˈskrɪpʃn", pos: "Danh từ" }),
    fromLine("feGNKChaK8s", "Do you have any other symptoms?", "symptoms", "word", "triệu chứng", 100, { ipa: "ˈsɪmptəmz", pos: "Danh từ" }),
    fromLine("xBdDM_Ii8sU", "How about going to a hockey game on Saturday night?", "How about", "phrase", "…thì sao? (gợi ý)", 5),
    fromLine("Iq12ovSq5dg", "Charlie, I'd like you to meet my roommate, Richard.", "roommate", "word", "bạn cùng phòng", 50, { ipa: "ˈruːmmeɪt", pos: "Danh từ" }),
];
/** Baseline of words the demo learner "already saved" before this session (Cá nhân screen shows 128). */
export const BASE_SAVED = 116;
export const WEEK_SEED = [30, 62, 88, 32, 58, 16, 44];
export const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
export const PLACEMENT = [
    { q: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1 },
    { q: "I ___ here since 2020.", options: ["live", "am living", "have lived", "lived"], answer: 2 },
    { q: "If it rains, we ___ at home.", options: ["stay", "will stay", "stayed", "would stay"], answer: 1 },
    { q: "He denied ___ the window.", options: ["to break", "breaking", "break", "broke"], answer: 1 },
    { q: "Had I known, I ___ differently.", options: ["would act", "will act", "would have acted", "acted"], answer: 2 },
];
/** Word classes the notebook can filter by (Vietnamese labels, as `pos` is stored). */
export const POS_FILTERS = ["Danh từ", "Động từ", "Tính từ", "Trạng từ"];
/** Word class of a saved item: its stored `pos`, else the built-in dictionary's for single words (older saves had none). */
export const posOf = (x) => x.pos ?? (x.kind === "word" ? lookup(x.text)?.pos : undefined);
/**
 * Older saves of a word / phrase could carry the line the video was on instead of the line the word was tapped in.
 * If the stored sentence doesn't contain the item, point it at the line of the same video that does (nearest in time).
 */
export const fixSentence = (x) => {
    if (x.kind === "sentence" || !x.sentence || x.sentence.toLowerCase().includes(x.text.toLowerCase()))
        return x;
    const lines = getVideo(x.videoId)?.lines.filter((l) => l.en.toLowerCase().includes(x.text.toLowerCase())) ?? [];
    if (!lines.length)
        return x;
    const l = lines.reduce((a, b) => (Math.abs(b.t - x.time) < Math.abs(a.t - x.time) ? b : a));
    return { ...x, sentence: l.en, sentenceVi: l.vi, time: l.t };
};
/**
 * "Gặp ở video khác": every other subtitle line, in any video, that uses this word / phrase (plural / -ed / -ing forms
 * count too). The line the item was saved from is left out.
 * Order: the contexts the learner saved with the item (x.contexts, `mine`) first, in the order they were added; then
 * lines from other videos, one per video before a second from the same video; then the other lines of its own video.
 * Each hit: { video, line, at, len, other, mine } — at/len = where the word sits in line.en, for highlighting (-1 if
 * a saved line doesn't spell it the same way).
 */
export function contextsOf(x) {
    if (!x || x.kind === "sentence")
        return [];
    const esc = x.text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
    const re = new RegExp(`(^|[^A-Za-z])(${esc}(?:s|es|d|ed|ing)?)(?![A-Za-z])`, "i");
    const mineAt = (v, l) => (x.contexts ?? []).findIndex((c) => c.videoId === v.id && c.time === l.t);
    const hit = (video, line, m) => {
        const mi = mineAt(video, line);
        return { video, line, at: m ? m.index + m[1].length : -1, len: m ? m[2].length : 0, other: video.id !== x.videoId, mine: mi >= 0, mi };
    };
    const hits = [];
    for (const video of VIDEOS)
        for (const line of video.lines) {
            if (video.id === x.videoId && line.t === x.time)
                continue;
            const m = re.exec(line.en);
            if (m || mineAt(video, line) >= 0)
                hits.push(hit(video, line, m));
        }
    // the same sentence said twice (in one video or in two) is shown once, and never the main line again
    const said = new Set([normalize(x.sentence ?? "")]);
    const uniq = hits.filter((h) => h.mine || !said.has(normalize(h.line.en)) && said.add(normalize(h.line.en)));
    // spread over videos: rank = how many earlier hits share the video
    const seen = {};
    uniq.forEach((h) => (h.rank = (seen[h.video.id] = (seen[h.video.id] ?? -1) + 1)));
    return uniq.sort((a, b) => b.mine - a.mine || (a.mine && b.mine ? a.mi - b.mi : 0) || b.other - a.other || a.rank - b.rank);
}
