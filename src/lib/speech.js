import * as Speech from "expo-speech";

/** Read English text aloud (expo-speech uses the device TTS, the browser's speechSynthesis on web). */
export function speak(text) {
  try {
    Speech.stop();
    Speech.speak(text, { language: "en-US", rate: 0.9 });
  } catch {
    /* TTS unavailable */
  }
}
