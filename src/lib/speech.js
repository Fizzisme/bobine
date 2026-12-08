import * as Speech from "expo-speech";

/** Read English text aloud (expo-speech uses the device TTS, the browser's speechSynthesis on web). rate: 0.9 normal, ~0.55 slow. */
export function speak(text, rate = 0.9) {
  try {
    Speech.stop();
    Speech.speak(text, { language: "en-US", rate });
  } catch {
    /* TTS unavailable */
  }
}
