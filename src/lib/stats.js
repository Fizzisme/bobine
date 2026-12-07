import { DAY, stageOf } from "./srs";
import { keyOf } from "./store";

/** Daily goal choices (cards / day) with a word on the pace. */
export const GOALS = [
  { n: 10, d: "Nhẹ nhàng" },
  { n: 20, d: "Vừa phải" },
  { n: 30, d: "Chăm chỉ" },
  { n: 50, d: "Tăng tốc" },
];

/** Cards rated on the day of `ts`. */
export const doneOn = (log, ts) => log?.[keyOf(ts)]?.done ?? 0;

/** Share of reviews not rated "again" over the last `days` days (null when nothing was reviewed). */
export function retention(log, now, days = 30) {
  let done = 0;
  let right = 0;
  for (let i = 0; i < days; i++) {
    const d = log?.[keyOf(now - i * DAY)];
    if (d) {
      done += d.done;
      right += d.right;
    }
  }
  return { done, rate: done ? right / done : null };
}

/** The last 7 days, today last: weekday (0 = Sunday), cards done, and whether the goal was met. */
export function goalWeek(log, now, goal) {
  return Array.from({ length: 7 }, (_, i) => {
    const ts = now - (6 - i) * DAY;
    const done = doneOn(log, ts);
    return { day: new Date(ts).getDay(), done, met: done >= goal, today: i === 6 };
  });
}

/**
 * Demo: where the account's older words (BASE_SAVED = 116, saved before this device) stand in the schedule.
 * Added to the real counts of the notebook items so "Đã thuộc" matches the "Từ đã lưu" total on the profile.
 */
const BASE_STAGES = { new: 14, learn: 19, review: 45, mature: 38 };

/** Words per stage (new · learn · review · mature), base demo words included. */
export function stageCounts(saved) {
  const c = { ...BASE_STAGES };
  saved.forEach((x) => (c[stageOf(x)] += 1));
  return c;
}
