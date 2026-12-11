import { normalize, stripWord } from "./data";
import { storage } from "./db";
const POS = {
    noun: "Danh từ",
    verb: "Động từ",
    adjective: "Tính từ",
    adverb: "Trạng từ",
    preposition: "Giới từ",
    pronoun: "Đại từ",
    conjunction: "Liên từ",
    interjection: "Thán từ",
    exclamation: "Thán từ",
    determiner: "Từ hạn định",
    article: "Mạo từ",
    numeral: "Số từ",
};
const CACHE_PREFIX = "bobine:dict:";
const mem = new Map();
/**
 * Fallback for words that are not in the built-in mini dictionary.
 * Looks the word up (only the word itself is sent) in two free public APIs:
 * dictionaryapi.dev for IPA + part of speech, MyMemory for the Vietnamese meaning.
 * Results are cached in localStorage. Resolves null when the word has no meaning; rejects when the network failed.
 */
export async function lookupRemote(raw) {
    const key = normalize(raw);
    if (!key)
        return null;
    if (mem.has(key))
        return mem.get(key) ?? null;
    try {
        const cached = storage.getItem(CACHE_PREFIX + key);
        if (cached) {
            const e = JSON.parse(cached);
            mem.set(key, e);
            return e;
        }
    }
    catch {
        /* storage unavailable */
    }
    const word = stripWord(raw);
    const [dictRes, trRes] = await Promise.allSettled([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error("no entry")))),
        fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(key)}&langpair=en|vi`).then((r) => r.json()),
    ]);
    // the translation request itself failed (offline, timeout): not "no such word" — let the caller offer a retry,
    // and keep nothing in memory so the next try asks again
    if (trRes.status === "rejected")
        throw new Error("offline");
    const d = dictRes.status === "fulfilled" ? dictRes.value[0] : undefined;
    let vi = trRes.status === "fulfilled" ? (trRes.value.responseData?.translatedText ?? "").trim().toLowerCase() : "";
    if (!vi || vi === key || /mymemory|invalid|query length/i.test(vi))
        vi = "";
    let entry = null;
    if (vi) {
        const ipa = (d?.phonetic || d?.phonetics?.find((p) => p.text)?.text || "").replace(/\//g, "") || undefined;
        const m = d?.meanings?.[0];
        entry = {
            word,
            ipa,
            pos: (m?.partOfSpeech && POS[m.partOfSpeech]) || "Từ vựng",
            vi,
            ex: m?.definitions?.find((x) => x.example)?.example,
        };
    }
    mem.set(key, entry);
    // only cache real answers, so a temporary network failure does not stick
    if (entry || (dictRes.status === "fulfilled" && trRes.status === "fulfilled")) {
        try {
            storage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
        }
        catch {
            /* ignore */
        }
    }
    return entry;
}
