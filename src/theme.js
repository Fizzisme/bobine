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
  ok: "#2e6b4f",
  ok100: "#dcebe1",
  bad: "#a3263a",
  bad100: "#f7dadc",
};

/* Custom fonts need one family per weight (fontWeight is ignored on Android). */
/* Colored underlines on subtitles (grammar / word-class tags) — mid tones that read on cream and on the dark video */
export const TAG = {
  gram: "#4a7fc1", // cấu trúc ngữ pháp — xanh phim
  vocab: "#3f9a6a", // từ vựng / cụm từ — xanh lá
  adj: "#d99a1e", // tính từ — vàng mù tạt
  adv: "#9b5fc0", // trạng từ — tím
};

export const F = {
  sans: "BeVietnamPro_400Regular",
  sansM: "BeVietnamPro_500Medium",
  sansSB: "BeVietnamPro_600SemiBold",
  sansB: "BeVietnamPro_700Bold",
  disp: "Oswald_500Medium",
  dispSB: "Oswald_600SemiBold",
  dispB: "Oswald_700Bold",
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
