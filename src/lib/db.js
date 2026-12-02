/**
 * MOCK database (front-end only), ported from bobine-web lib/db + lib/repositories.
 * AsyncStorage is async, so every `bobine:*` key is loaded into memory once at startup (initStorage);
 * reads are then synchronous like localStorage, and writes go to memory + AsyncStorage (write-through).
 * Passwords are plain text — demo only.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WEEK_SEED, seedSaved } from "./data";

/* ---------------- storage shim ---------------- */
const mem = new Map();
let loaded = false;

export async function initStorage() {
  if (loaded) return;
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith("bobine:"));
    const pairs = await AsyncStorage.multiGet(keys);
    pairs.forEach(([k, v]) => v != null && mem.set(k, v));
  } catch {
    /* storage unavailable: start empty */
  }
  loaded = true;
}

export const storage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => {
    mem.set(k, v);
    AsyncStorage.setItem(k, v).catch(() => {});
  },
  removeItem: (k) => {
    mem.delete(k);
    AsyncStorage.removeItem(k).catch(() => {});
  },
};

const key = (table) => `bobine:db:${table}`;

/** Stored rows, or the seed rows while the table has never been written. */
function readTable(table, seed) {
  try {
    const raw = storage.getItem(key(table));
    return raw ? JSON.parse(raw) : [...seed];
  } catch {
    return [...seed];
  }
}
function writeTable(table, rows) {
  storage.setItem(key(table), JSON.stringify(rows));
}

/* ---------------- tables (seed rows) ---------------- */
const users = [{ id: "u1", email: "23521155@gm.uit.edu.vn", password: "12345678", username: "Fizz" }];

const defaultProfile = (userId) => ({
  userId,
  level: "B1",
  interests: [],
  goal: "",
  dailyMin: 10,
  onboarded: false,
  lastVideo: "ki2m6Sr3UAU",
  week: [...WEEK_SEED],
});
const profiles = [{ ...defaultProfile("u1"), onboarded: true }];

const progress = [{ userId: "u1", videoId: "ki2m6Sr3UAU", seconds: 19 }];

/** A function because the seed timestamps depend on the current time. */
const savedWords = () => seedSaved().map((w) => ({ ...w, userId: "u1" }));

const defaultSettings = (userId) => ({ userId, showEn: true, showVi: true, autoPause: true, remind: true, remindAt: "19:30" });
const settings = [defaultSettings("u1")];

/* ---------------- repositories ---------------- */
const allUsers = () => readTable("users", users);
export const userRepository = {
  findById: (id) => allUsers().find((u) => u.id === id),
  findByEmail: (email) => allUsers().find((u) => u.email === email),
  create(data) {
    const rows = allUsers();
    const user = { id: `u${rows.length + 1}`, ...data };
    writeTable("users", [...rows, user]);
    return user;
  },
};

const allProfiles = () => readTable("profiles", profiles);
export const profileRepository = {
  findByUserId: (userId) => allProfiles().find((p) => p.userId === userId) ?? defaultProfile(userId),
  update(userId, patch) {
    const next = { ...profileRepository.findByUserId(userId), ...patch };
    writeTable("profiles", [...allProfiles().filter((p) => p.userId !== userId), next]);
    return next;
  },
};

const allProgress = () => readTable("progress", progress);
export const progressRepository = {
  findByUserId: (userId) => allProgress().filter((p) => p.userId === userId),
  upsert(row) {
    writeTable("progress", [...allProgress().filter((p) => p.userId !== row.userId || p.videoId !== row.videoId), row]);
  },
};

const allWords = () => readTable("saved-words", savedWords());
const same = (w, userId, id) => w.userId === userId && w.id === id;
export const savedWordRepository = {
  findByUserId: (userId) => allWords().filter((w) => w.userId === userId),
  add(word) {
    const rows = allWords();
    if (!rows.some((w) => same(w, word.userId, word.id))) writeTable("saved-words", [word, ...rows]);
  },
  replaceByUserId(userId, words) {
    writeTable("saved-words", [...words, ...allWords().filter((w) => w.userId !== userId)]);
  },
  remove(userId, id) {
    writeTable("saved-words", allWords().filter((w) => !same(w, userId, id)));
  },
};

const allSettings = () => readTable("settings", settings);
export const settingsRepository = {
  findByUserId: (userId) => allSettings().find((s) => s.userId === userId) ?? defaultSettings(userId),
  update(userId, patch) {
    const next = { ...settingsRepository.findByUserId(userId), ...patch };
    writeTable("settings", [...allSettings().filter((s) => s.userId !== userId), next]);
    return next;
  },
};
