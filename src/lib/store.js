import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authenticate, registerAccount } from "./auth";
import { BASE_SAVED, WEEK_SEED, fixSentence, getVideo, seedSaved } from "./data";
import { initStorage, profileRepository, progressRepository, savedWordRepository, settingsRepository, storage, userRepository } from "./db";
import { setLang, t } from "./i18n";
import { DAY, isDue, schedule, withSrs } from "./srs";

const KEY = "bobine:v2";
/** App language is a device preference (not per account), so it lives under its own key. */
const LANG_KEY = "bobine:lang";
const REMEMBER_KEY = "bobine:remember"; // email of the last login with "Ghi nhớ đăng nhập" on
/** one-time tips already shown on this device (ids), kept apart from the account state so logging in does not replay them */
const TIPS_KEY = "bobine:tips";

/** Local calendar day, `ago` days back, e.g. "2026-12-3". */
export const dayKey = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
/** dayKey of a timestamp (the review clock can run ahead of the real one in dev). */
export const keyOf = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
/**
 * Demo history of reviews: dayKey → { done: cards rated, right: not "again" }, for the last 30 days.
 * The last 6 days match the demo streak; today is part-way to the 20-card goal.
 */
const seedLog = () => {
  const log = {};
  for (let i = 1; i <= 30; i++) {
    if (i > 6 && (i * 7) % 5 === 0) continue; // a few days off before the streak
    const done = 8 + ((i * 13) % 19); // 8…26
    log[dayKey(i)] = { done, right: Math.round(done * (0.74 + ((i * 11) % 17) / 100)) };
  }
  log[dayKey(0)] = { done: 8, right: 7 };
  return log;
};
/** Demo account starts on a 6-day streak that ended yesterday, so its first visit today makes it 7. */
const DEMO_USER_ID = "u1";
const demoStreak = () => ({ count: 6, last: dayKey(1) });

/** Demo watch history: a few videos seen over the last ~10 days. */
const seedWatched = () => {
  const now = Date.now();
  const H = 3600 * 1000;
  return { ki2m6Sr3UAU: now - 0.7 * H, DDpSdC9KSCY: now - 5 * H, GfDGp9GhPaw: now - 27 * H, xEtBnHqbGU4: now - 50 * H, feGNKChaK8s: now - 4 * DAY, Iq12ovSq5dg: now - 9 * DAY };
};

const defaults = () => ({
  user: null,
  /** the visitor picked a path on the welcome screen (account or guest) */
  started: false,
  /** the level / interests survey is done */
  onboarded: false,
  level: "B1",
  interests: [],
  goal: "",
  dailyMin: 10,
  settings: { showEn: true, showVi: true, autoPause: true, remind: true, remindAt: "19:30" },
  saved: [],
  progress: { ki2m6Sr3UAU: 19 },
  lastVideo: "ki2m6Sr3UAU",
  /** watch history: videoId → when it was last watched (ms) — feeds "Video đã xem" */
  watched: seedWatched(),
  week: WEEK_SEED,
  session: null,
  /** a guest tapped Lưu then "Đăng nhập": { item, back } — saved into the account once they log in / sign up */
  pendingSave: null,
  result: null,
  reviewMode: "mix",
  /** ids of the notifications the user has opened */
  readNotifs: [],
  /** consecutive days the user opened the app; `last` = dayKey of the latest visit */
  streak: { count: 0, last: null },
  /** streak number to celebrate on screen (set by the daily check-in), null when nothing to show */
  streakCelebrate: null,
  /** daily goal: cards to review per day */
  goalCards: 20,
  /** reviews per day (see seedLog) — feeds "Mục tiêu hôm nay", "Tỉ lệ nhớ" */
  log: {},
  /** dev tool: days added to the clock, to watch the review schedule move without waiting (0 = real time) */
  dayOffset: 0,
});

/** "Now" for the review schedule: the real clock plus the dev time-travel offset. */
const nowOf = (s) => Date.now() + (s.dayOffset || 0) * DAY;
/** Notebook items as stored: right sentence (fixSentence) and a review schedule (withSrs). */
const prepSaved = (list, now = Date.now()) => list.map((x) => withSrs(fixSentence(x), now));

/** State of a signed-in account, read from the mock tables. */
function accountState(user) {
  const base = { ...defaults(), user, started: true };
  const id = userRepository.findByEmail(user.email)?.id;
  if (!id) return base;
  const { level, interests, goal, dailyMin, onboarded, lastVideo, week, readNotifs = [], streak, goalCards = 20, log, watched } = profileRepository.findByUserId(id);
  const { showEn, showVi, autoPause, remind, remindAt } = settingsRepository.findByUserId(id);
  return {
    ...base,
    level,
    interests,
    goal,
    dailyMin,
    onboarded,
    lastVideo,
    week,
    readNotifs,
    goalCards,
    log: log ?? seedLog(),
    watched: watched ?? seedWatched(),
    streak: streak ?? (id === DEMO_USER_ID ? demoStreak() : { count: 0, last: null }),
    settings: { showEn, showVi, autoPause, remind, remindAt },
    saved: prepSaved(savedWordRepository.findByUserId(id)),
    progress: Object.fromEntries(progressRepository.findByUserId(id).map((p) => [p.videoId, p.seconds])),
  };
}

/** Write the signed-in account's state back to the mock tables. */
function saveAccount(s) {
  const userId = s.user && userRepository.findByEmail(s.user.email)?.id;
  if (!userId) return;
  const { level, interests, goal, dailyMin, onboarded, lastVideo, week, readNotifs, streak, goalCards, log, watched } = s;
  profileRepository.update(userId, { level, interests, goal, dailyMin, onboarded, lastVideo, week, readNotifs, streak, goalCards, log, watched });
  settingsRepository.update(userId, s.settings);
  savedWordRepository.replaceByUserId(userId, s.saved.map((w) => ({ ...w, userId })));
  Object.entries(s.progress).forEach(([videoId, seconds]) => progressRepository.upsert({ userId, videoId, seconds }));
}

/** Account state + the item the guest was saving when asked to log in (pendingSave). */
function withPending(next, pending) {
  if (!pending || next.saved.some((x) => x.id === pending.item.id)) return next;
  const now = Date.now();
  return { ...next, saved: [withSrs({ ...pending.item, savedAt: now }, now), ...next.saved] };
}

/** State of a visitor without an account. */
const guestState = () => ({ ...defaults(), saved: prepSaved(seedSaved()) });

const Ctx = createContext(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(defaults);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const [lang, setLangState] = useState("vi");
  const [tips, setTips] = useState([]);
  setLang(lang); // set during render so every child rendered below already reads the new language
  const toastTimer = useRef(undefined);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // hydrate once from AsyncStorage
  useEffect(() => {
    initStorage().then(() => {
      let next = defaults();
      try {
        const stored = JSON.parse(storage.getItem(KEY) || "null");
        // logged in without "Ghi nhớ đăng nhập": the login only lasts until the app closes, so start as a new visitor
        if (stored && !(stored.user && stored.remember === false)) {
          next = { ...next, ...stored };
          next.saved = prepSaved(next.saved ?? [], nowOf(next));
          // states saved before streaks existed: take the account's streak from its profile
          if (next.user && !stored.streak) next.streak = accountState(next.user).streak;
          // states saved before review stats existed: give the account its demo history
          if (next.user && !stored.log) next.log = seedLog();
          // states saved before the watch history existed
          if (!stored.watched) next.watched = seedWatched();
        }
        else next.saved = prepSaved(seedSaved());
      } catch {
        next.saved = prepSaved(seedSaved());
      }
      setState(next);
      const savedLang = storage.getItem(LANG_KEY);
      if (savedLang === "vi" || savedLang === "en") setLangState(savedLang);
      try {
        const seen = JSON.parse(storage.getItem(TIPS_KEY) || "[]");
        if (Array.isArray(seen)) setTips(seen);
      } catch {
        /* no tips seen yet */
      }
      setReady(true);
    });
  }, []);

  const markTip = useCallback((id) => {
    setTips((list) => {
      if (list.includes(id)) return list;
      const next = [...list, id];
      try {
        storage.setItem(TIPS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const changeLang = useCallback((l) => {
    setLangState(l);
    storage.setItem(LANG_KEY, l);
  }, []);

  // daily check-in: the first visit of a day extends the streak (or restarts it after a missed day) and queues the celebration
  useEffect(() => {
    if (!ready || !state.user || !state.onboarded || state.streak.last === dayKey(0)) return;
    setState((s) => {
      const count = s.streak.last === dayKey(1) ? s.streak.count + 1 : 1;
      return { ...s, streak: { count, last: dayKey(0) }, streakCelebrate: count };
    });
  }, [ready, state.user, state.onboarded, state.streak.last]);

  useEffect(() => {
    if (!ready) return;
    try {
      storage.setItem(KEY, JSON.stringify(state));
      saveAccount(state);
    } catch {
      /* ignore */
    }
  }, [state, ready]);

  const showToast = useCallback((msg, undo, label) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg, undo, label });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);
  const hideToast = useCallback(() => {
    clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const save = useCallback((item) => {
    const stamped = withSrs({ ...item, savedAt: item.savedAt || Date.now() }, Date.now());
    setState((s) => (s.saved.some((x) => x.id === stamped.id) ? s : { ...s, saved: [stamped, ...s.saved] }));
  }, []);

  const unsave = useCallback(
    (id, withUndo = true) => {
      const item = stateRef.current.saved.find((x) => x.id === id);
      setState((s) => ({ ...s, saved: s.saved.filter((x) => x.id !== id) }));
      if (withUndo) showToast(t("Đã bỏ lưu khỏi Sổ từ"), item ? () => save(item) : undefined);
    },
    [save, showToast],
  );

  const value = useMemo(
    () => ({
      ...state,
      ready,
      /** email of the last login with "Ghi nhớ đăng nhập" on: already filled in on the login form */
      rememberedEmail: storage.getItem(REMEMBER_KEY) || "",
      lang,
      setLanguage: changeLang,
      /** one-time tips: tipSeen("watch-tap") → already shown on this device; markTip(id) once it is dismissed */
      tipSeen: (id) => tips.includes(id),
      markTip,
      toast,
      hideToast,
      baseSaved: BASE_SAVED,
      now: nowOf(state),
      dueCards: state.saved.filter((x) => isDue(x, nowOf(state))),
      isSaved: (id) => state.saved.some((x) => x.id === id),
      /**
       * Extra contexts of a saved word / phrase: other lines ({ videoId, time }) the learner chose to keep with it,
       * besides the line it was first saved from. They come first in "Gặp ở video khác".
       */
      addContext: (id, ctx) =>
        setState((s) => ({ ...s, saved: s.saved.map((x) => (x.id === id ? { ...x, contexts: [...(x.contexts ?? []).filter((c) => !sameCtx(c, ctx)), { videoId: ctx.videoId, time: ctx.time }] } : x)) })),
      /**
       * Make one of the item's extra contexts its main line: the sentence on top of its page and on its flashcard.
       * The old main line becomes the first extra context, so nothing is lost.
       */
      setMainContext: (id, ctx) =>
        setState((s) => ({
          ...s,
          saved: s.saved.map((x) => {
            const v = x.id === id && getVideo(ctx.videoId);
            const l = v && v.lines.find((ln) => ln.t === ctx.time);
            if (!l) return x;
            // the old main line takes the promoted line's place in the list (or goes first if it wasn't a kept one)
            const was = { videoId: x.videoId, time: x.time };
            const list = x.contexts ?? [];
            const i = list.findIndex((c) => sameCtx(c, ctx));
            const contexts = i < 0 ? [was, ...list] : list.map((c, j) => (j === i ? was : c));
            return { ...x, videoId: v.id, time: l.t, sentence: l.en, sentenceVi: l.vi, thumb: v.img, contexts };
          }),
        })),
      removeContext: (id, ctx) => setState((s) => ({ ...s, saved: s.saved.map((x) => (x.id === id ? { ...x, contexts: (x.contexts ?? []).filter((c) => !sameCtx(c, ctx)) } : x)) })),
      save,
      unsave,
      showToast,
      /** `remember` ("Ghi nhớ đăng nhập"): off = the account is signed out the next time the app starts */
      login: (email, password, remember = true) => {
        const user = authenticate(email, password);
        if (!user) return null;
        const next = { ...withPending(accountState(user), stateRef.current.pendingSave), remember };
        storage.setItem(REMEMBER_KEY, remember ? user.email : "");
        setState(next);
        return { onboarded: next.onboarded };
      },
      register: (name, email, password) => {
        const { user, error } = registerAccount(name, email, password);
        if (user) setState(withPending(accountState(user), stateRef.current.pendingSave));
        return error ?? null;
      },
      askToSave: (item, back) => setState((s) => ({ ...s, pendingSave: { item, back } })),
      continueAsGuest: () => setState((s) => ({ ...(s.user ? guestState() : s), started: true })),
      logout: () => setState(guestState()),
      setProfile: (p) => setState((s) => ({ ...s, ...p })),
      setSettings: (p) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } })),
      setProgress: (videoId, t) => setState((s) => ({ ...s, progress: { ...s.progress, [videoId]: t }, lastVideo: videoId, watched: { ...s.watched, [videoId]: nowOf(s) } })),
      /** take one video out of the watch history */
      forgetWatched: (videoId) => setState((s) => ({ ...s, watched: Object.fromEntries(Object.entries(s.watched ?? {}).filter(([id]) => id !== videoId)) })),
      /** put a video back into the history at its old time (undo of forgetWatched) */
      rememberWatched: (videoId, at) => setState((s) => ({ ...s, watched: { ...s.watched, [videoId]: at } })),
      /* dev tools (Cài đặt → Công cụ dev, __DEV__ only) */
      devResetNotifs: () => setState((s) => ({ ...s, readNotifs: [] })),
      // pretend today's visit hasn't happened: the check-in effect then runs again and replays the celebration
      devReplayCheckIn: () => setState((s) => ({ ...s, streak: { count: Math.max(0, s.streak.count - 1), last: dayKey(1) } })),
      showStreak: () => setState((s) => ({ ...s, streakCelebrate: s.streak.count || null })),
      closeStreak: () => setState((s) => ({ ...s, streakCelebrate: null })),
      markRead: (id) => setState((s) => (s.readNotifs.includes(id) ? s : { ...s, readNotifs: [...s.readNotifs, id] })),
      markAllRead: (ids) => setState((s) => ({ ...s, readNotifs: [...new Set([...s.readNotifs, ...ids])] })),
      setReviewMode: (m) => setState((s) => ({ ...s, reviewMode: m })),
      startSession: (mode, ids) => setState((s) => ({ ...s, session: { mode, ids } })),
      /**
       * answers: id → "again" | "hard" | "good" | "easy" (quiz / fill send true / false = good / again).
       * Skipped cards have no answer and keep their schedule.
       */
      finishSession: (answers) =>
        setState((s) => {
          const now = nowOf(s);
          const rated = Object.fromEntries(Object.entries(answers).map(([id, a]) => [id, a === true ? "good" : a === false ? "again" : a]));
          const ids = Object.keys(rated);
          const againIds = ids.filter((id) => rated[id] === "again");
          const counts = { again: 0, hard: 0, good: 0, easy: 0 };
          ids.forEach((id) => (counts[rated[id]] += 1));
          const day = keyOf(now);
          const was = s.log?.[day] ?? { done: 0, right: 0 };
          const log = { ...s.log, [day]: { done: was.done + ids.length, right: was.right + ids.length - againIds.length } };
          const week = [...s.week];
          const today = (new Date(now).getDay() + 6) % 7; // Monday = 0
          if (ids.length) week[today] = Math.min(100, week[today] + 12); // every card skipped: nothing was studied
          return {
            ...s,
            week,
            log,
            saved: s.saved.map((x) => (rated[x.id] ? schedule(x, rated[x.id], now) : x)),
            result: {
              total: ids.length,
              correct: ids.length - againIds.length,
              ids,
              wrongIds: againIds,
              skipped: (s.session?.ids.length ?? ids.length) - ids.length,
              counts,
              mode: s.session?.mode ?? "mix",
            },
          };
        }),
      /* dev: move the clock a day forward / back to real time, to watch cards come due */
      devNextDay: () => setState((s) => ({ ...s, dayOffset: (s.dayOffset || 0) + 1 })),
      devRealTime: () => setState((s) => ({ ...s, dayOffset: 0 })),
    }),
    [state, ready, lang, changeLang, toast, hideToast, save, unsave, showToast, tips, markTip],
  );

  return createElement(Ctx.Provider, { value }, children);
}

/* ---------- helpers ---------- */
/** Same subtitle line: same video, same start time. */
export const sameCtx = (a, b) => a.videoId === b.videoId && a.time === b.time;
/** Where this line stands for a saved item: "main" (the line it was saved from), "extra" (an added context) or null. */
export const ctxOf = (x, ctx) => (!x ? null : sameCtx(x, ctx) ? "main" : (x.contexts ?? []).some((c) => sameCtx(c, ctx)) ? "extra" : null);
export const fmtTime = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export function fmtSaved(ts) {
  const d = new Date(ts);
  const now = new Date();
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  if (sameDay(d, now)) return t("Hôm nay {hm}", { hm });
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return t("Hôm qua {hm}", { hm });
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${hm}`;
}
