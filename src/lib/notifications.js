/**
 * In-app notifications (mock, derived from the store — nothing is pushed by a server).
 * Two kinds (also the filter tabs on the Thông báo page):
 *  - "review" (tab Từ vựng): daily due-flashcard reminders → opens the Flashcard tab
 *  - "video"  (tab Video):   a video picked for the user's interests / level → opens the player
 * Read state is the list of opened ids in the store (`readNotifs`).
 */
import { LEVELS, VIDEOS } from "./data";
import { useStore } from "./store";

/** Timestamp `daysAgo` days back at hh:mm, never in the future. */
function at(daysAgo, h, m) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return Math.min(d.getTime(), Date.now() - 60_000 * (daysAgo + 1));
}

/** When each video suggestion arrived: [days ago, hour, minute]. */
const VIDEO_SLOTS = [
  [1, 19, 30],
  [2, 20, 15],
  [4, 18, 0],
];

/** Past daily reminders: [days ago, cards that were due]. */
const REVIEW_HISTORY = [
  [1, 8],
  [3, 5],
];

export const NOTIF_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "review", label: "Từ vựng" },
  { id: "video", label: "Video" },
];

export function buildNotifications({ dueCards, interests, level }) {
  const list = [];
  const due = dueCards.length;
  const dayId = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `review-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  if (due) list.push({ id: dayId(0), kind: "review", count: due, at: at(0, 8, 0), href: "/flashcards" });
  // earlier daily reminders (mock history)
  REVIEW_HISTORY.forEach(([daysAgo, count]) => list.push({ id: dayId(daysAgo), kind: "review", count, past: true, at: at(daysAgo, 8, 0), href: "/flashcards" }));

  // same ranking as "Dành cho bạn" on Trang chủ; it only depends on the profile, so opening a suggestion
  // (which starts watching it) keeps it in the list as read instead of swapping in a new one
  const dist = (l) => Math.abs(LEVELS.indexOf(l) - LEVELS.indexOf(level));
  const picks = [...VIDEOS]
    .sort((a, b) => Number(interests.includes(b.topic)) - Number(interests.includes(a.topic)) || dist(a.level) - dist(b.level))
    .slice(0, VIDEO_SLOTS.length);
  picks.forEach((video, i) => list.push({ id: `video-${video.id}`, kind: "video", video, at: at(...VIDEO_SLOTS[i]), href: `/watch/${video.id}` }));

  return list.sort((a, b) => b.at - a.at);
}

/** Notifications with their read flag, plus the unread count (for the bell dot). */
export function useNotifications() {
  const store = useStore();
  const items = store.user ? buildNotifications(store).map((n) => ({ ...n, read: store.readNotifs.includes(n.id) })) : [];
  return { items, unread: items.filter((n) => !n.read).length, markRead: store.markRead, markAllRead: store.markAllRead };
}
