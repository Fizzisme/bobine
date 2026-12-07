/**
 * Spaced repetition, the way Anki does it (SM-2), trimmed for the demo.
 *
 * Every saved item carries `srs = { ivl, ease, dueAt, reps, lapses, last }`:
 * - `ivl`: the current gap in days; 0 = still learning (new, or relearning after "Quên")
 * - `ease`: how fast the gap grows for this card, 2.5 to start (Anki's 250%), never below 1.3
 * - `dueAt`: when it should be reviewed (ms); a card is due today if dueAt falls before tonight's midnight
 * Answer buttons:
 * - learning card (ivl 0): Quên 10 phút · Khó 1 ngày · Nhớ 3 ngày · Dễ 10 ngày
 * - review card (ivl > 0): Quên 10 phút · Khó ivl×1.2 · Nhớ ivl×ease · Dễ ivl×ease×1.3
 *   so the gaps grow with the card: at 10 days they read 10 phút · 12 ngày · 25 ngày · 1 tháng,
 *   and at 25 days 10 phút · 30 ngày · 2 tháng · 3 tháng
 * - "Quên" on a review card is a lapse: the card drops back to learning (ivl 0, the short gaps again) and its ease
 *   falls by 0.2, so it also grows more slowly from then on. "Khó" lowers the ease by 0.15, "Dễ" raises it by 0.15.
 * Quiz / fill-in steps rate automatically: fill-in right = good; quiz right = hard (recognising the meaning among 4
 * is easier than recalling it); wrong = again.
 */
import { getLang, t } from "./i18n";

export const DAY = 86400000;
const AGAIN_MIN = 10;
const LEARN = { hard: 1, good: 3, easy: 10 }; // days, for a card still being learned
const START_EASE = 2.5;
const MIN_EASE = 1.3;
const MAX_IVL = 365;
export const RATINGS = ["again", "hard", "good", "easy"];
export const RATING_LABEL = { again: "Quên", hard: "Khó", good: "Nhớ", easy: "Dễ" };

export const startOfDay = (now) => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const endOfDay = (now) => startOfDay(now) + DAY - 1;

const NEW = { ivl: 0, ease: START_EASE, dueAt: 0, reps: 0, lapses: 0 };
export const srsOf = (x) => x.srs ?? NEW;
export const isDue = (x, now) => srsOf(x).dueAt <= endOfDay(now);

/** new · learn (ivl 0) · review · mature (3 weeks or more apart, like Anki) */
export const stageOf = (x) => {
  const s = srsOf(x);
  if (!s.reps) return "new";
  if (!s.ivl) return "learn";
  if (s.ivl >= 21) return "mature";
  return "review";
};
export const STAGE_LABEL = { new: "Mới", learn: "Đang học", review: "Đang ôn", mature: "Đã thuộc" };

/** Days until the next review for each answer ("again" = 0: back in 10 minutes). */
const gaps = (s) => {
  if (!s.ivl) return { again: 0, ...LEARN };
  const hard = Math.min(MAX_IVL, Math.max(s.ivl + 1, Math.round(s.ivl * 1.2)));
  const good = Math.min(MAX_IVL, Math.max(hard + 1, Math.round(s.ivl * s.ease)));
  const easy = Math.min(MAX_IVL, Math.max(good + 1, Math.round(s.ivl * s.ease * 1.3)));
  return { again: 0, hard, good, easy };
};

/** The item after a review rated `rating` at `now`. */
export const schedule = (x, rating, now) => {
  const s = srsOf(x);
  const ivl = gaps(s)[rating];
  const review = s.ivl > 0; // ease only moves on review cards, as in Anki
  const ease = !review ? s.ease : Math.max(MIN_EASE, s.ease + { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }[rating]);
  const dueAt = rating === "again" ? now + AGAIN_MIN * 60000 : startOfDay(now) + ivl * DAY;
  const lapse = rating === "again" && review;
  return { ...x, srs: { ivl, ease: Math.round(ease * 100) / 100, dueAt, reps: s.reps + 1, lapses: s.lapses + (lapse ? 1 : 0), last: now } };
};

/** 1.7 → "1,7" in Vietnamese, "1.7" in English; whole numbers lose the ".0" */
const dec = (v) => {
  const r = Math.round(v * 10) / 10;
  return getLang() === "vi" ? String(r).replace(".", ",") : String(r);
};
/** "3 ngày", "1,7 tháng", "1 năm"… (one decimal, like Anki's "1.7mo", so neighbouring buttons don't read the same) */
export const fmtDays = (d) => (d < 30 ? t("{n} ngày", { n: d }) : d < 365 ? t("{n} tháng", { n: dec(d / 30) }) : t("{n} năm", { n: dec(d / 365) }));

/** What a rating would do, for the label under each answer button: "<10 phút", "3 ngày", "2 tháng"… */
export const preview = (x, rating) => (rating === "again" ? t("<10 phút") : fmtDays(gaps(srsOf(x))[rating]));

/** When it comes back, in words: "Hôm nay", "Ngày mai", "Sau 3 ngày", "Sau 2 tháng". */
export const fmtDue = (x, now) => {
  const s = srsOf(x);
  if (!s.reps || s.dueAt <= endOfDay(now)) return t("Hôm nay");
  const d = Math.round((startOfDay(s.dueAt) - startOfDay(now)) / DAY);
  if (d === 1) return t("Ngày mai");
  return t("Sau {d}", { d: fmtDays(d) });
};

/** How many cards fall due on each of the next `days` days (index 0 = today, overdue included). */
export const forecast = (items, now, days = 7) => {
  const out = Array(days).fill(0);
  const today = startOfDay(now);
  for (const x of items) {
    const s = srsOf(x);
    const d = s.dueAt <= endOfDay(now) ? 0 : Math.round((startOfDay(s.dueAt) - today) / DAY);
    if (d < days) out[d] += 1;
  }
  return out;
};

/**
 * Demo history for the seeded notebook, so the schedule has some spread (learning, due today, later, learned):
 * id → [gap in days (0 = learning), due in N days (negative = overdue), reviews, lapses, ease].
 * Items not listed start as new cards.
 */
const SEED_SRS = {
  "word:steak": [7, 2, 4, 0, 2.5],
  "phrase:i'd like": [3, -1, 2, 0, 2.5],
  "phrase:would you like": [35, 20, 6, 0, 2.65],
  "word:reservation": [0, 0, 2, 1, 2.3],
  "phrase:sold out": [16, 5, 4, 0, 2.5],
  "phrase:try on": [3, 1, 2, 0, 2.5],
  "word:symptoms": [7, 0, 3, 0, 2.35],
  "phrase:how about": [90, 60, 7, 1, 2.4],
  "word:roommate": [3, 2, 2, 0, 2.5],
};
const OLD_STEPS = [1, 3, 7, 16, 35, 90]; // the first version's ladder, for cards saved with `step`

/** Give an item its review state: seeds get their demo history, older saves are converted, the rest start new. */
export const withSrs = (x, now) => {
  if (x.srs && x.srs.ivl !== undefined) return x;
  if (x.srs) {
    const { step, ...rest } = x.srs;
    return { ...x, srs: { ...rest, ivl: step >= 0 ? OLD_STEPS[step] : 0, ease: START_EASE } };
  }
  const seed = SEED_SRS[x.id];
  if (seed) {
    const [ivl, inDays, reps, lapses, ease] = seed;
    return { ...x, srs: { ivl, ease, dueAt: startOfDay(now) + inDays * DAY, reps, lapses, last: now - DAY } };
  }
  // the old flag: "due: false" meant it had been remembered once
  if (x.due === false) return { ...x, srs: { ...NEW, ivl: 1, dueAt: startOfDay(now) + DAY, reps: 1, last: now } };
  return { ...x, srs: { ...NEW } };
};
