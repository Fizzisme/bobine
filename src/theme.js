/* Bobine design tokens (mirrors bobine-web/app/globals.css) */
export const C = {
  cream: "#fef2e2",
  paper: "#fff9f1",
  cream2: "#f7e4cc",
  plum: "#3a1b28",
  plum2: "#5c3a47",
  plumMute: "#6e5059",
  terra: "#9f3d21",
  terra2: "#82301a",
  apricot: "#fda363",
  gold: "#f6bd3c", // marquee-light gold: only for celebratory effects (star swap), never text
  peach: "#fccaa7",
  peach2: "#fde2cc",
  line: "#e3c8ae",
  line2: "#cfb597", // darker line: bottom edge of a disabled ChunkyBtn
  ok: "#2e6b4f",
  ok100: "#dcebe1",
  bad: "#a3263a",
  bad100: "#f7dadc",
};

/* Custom fonts need one family per weight (fontWeight is ignored on Android). */
/* Colored underlines on subtitles — WHAT TO LEARN, three kinds (word class is shown inside the card, not as a color).
   Mid tones that read on cream and on the dark video. The same three colors mark the Ngữ pháp / Từ vựng tabs of
   "Phân tích câu". */
export const TAG = {
  gram: "#4a7fc1", // ngữ pháp: cấu trúc, mẫu có chỗ trống — xanh phim
  vocab: "#a87410", // từ vựng: từ đơn, mọi loại từ — vàng mù tạt (đậm: ≥ 3:1 trên cream và trên nền video tối)
  phrase: "#3f9a6a", // cụm từ: kết hợp từ, cụm động từ, câu cố định — xanh lá
};

/* Sentence parts in "Phân tích câu" (diagram, chunks, formulas): one fixed color per part, none shared with TAG.
   Tinted fill = color + "1A"; small text uses ROLE_INK (darker, readable on the tint). */
export const ROLE = {
  s: "#c4453c", // chủ ngữ — đỏ gạch
  v: "#1f8794", // động từ (gồm trợ động từ, modal) — xanh mòng két
  o: "#c2407e", // tân ngữ — hồng
  c: "#a0703a", // bổ ngữ · tính từ — nâu
  a: "#9b5fc0", // trạng ngữ · trạng từ — tím
  j: "#5f7189", // liên từ — xám xanh
  x: "#8c7b82", // thán từ — xám ấm
  cl: "#5c3a47", // mệnh đề (nhóm) — plum2
};
export const ROLE_INK = { ...ROLE, s: "#a8342c", v: "#176a75", o: "#a3305f", c: "#7d5427", a: "#7a43a0", j: "#4b5b70", x: "#6e5f65" };

export const F = {
  sans: "Nunito_400Regular",
  sansM: "Nunito_500Medium",
  sansSB: "Nunito_600SemiBold",
  sansB: "Nunito_700Bold",
  disp: "Nunito_700Bold",
  dispSB: "Nunito_800ExtraBold",
  dispB: "Nunito_900Black",
  quote: "Literata_500Medium_Italic",
  quoteSB: "Literata_600SemiBold_Italic",
};

export const shadowFloat = {
  shadowColor: "#3a1b28",
  shadowOpacity: 0.18,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 8 },
  elevation: 8,
};

export const shadowSheet = {
  shadowColor: "#1e0f15",
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: -8 },
  elevation: 16,
};

export const IMG = {
  avatar: require("../assets/avatar.jpg"),
  logo: require("../assets/logo-bobine.png"),
  mascotCheer: require("../assets/mascot-cheer.png"),
  mascotPeek: require("../assets/mascot-peek.png"),
  mascotTicket: require("../assets/mascot-ticket.png"),
  photoCheer: require("../assets/photo-cheer.jpg"),
  photoProfile: require("../assets/photo-profile.jpg"),
  reels: require("../assets/reels.png"),
  reviewStack: require("../assets/review-stack.png"),
  ticketTerra: require("../assets/ticket-terra.png"),
  ticketApricot: require("../assets/ticket-apricot.png"),
  ticketReplay: require("../assets/ticket-replay.png"),
  fizzAvatar: require("../assets/fizz-avatar.jpg"),
  fizzCover: require("../assets/fizz-cover.jpg"),
  alertTicket: require("../assets/alert-ticket.png"),
  alertMascot: require("../assets/alert-mascot.png"),
  /* frames of the loading film strip */
  loading: [require("../assets/loading-1.png"), require("../assets/loading-2.png"), require("../assets/loading-3.png"), require("../assets/loading-4.png"), require("../assets/loading-5.png")],
};

/* intrinsic aspect ratios (w / h) of the artwork */
export const RATIO = {
  logo: 700 / 232,
  mascotCheer: 122 / 163,
  mascotPeek: 135 / 93,
  mascotTicket: 240 / 191,
  reels: 231 / 80,
  reviewStack: 1000 / 444,
  alertTicket: 760 / 405,
  alertMascot: 300 / 343,
};
