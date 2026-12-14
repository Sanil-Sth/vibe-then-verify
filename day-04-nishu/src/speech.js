// speech.js: pronunciation using the browser's built-in Web Speech API.
// No server, no key. If the browser has no speech support, `supported` is false
// and the app hides the Listen button.

export const supported =
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => /^en[-_](US|GB)/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang)) || null;
}

/** Say one word out loud. Returns false if speech is not available. */
export function speak(text) {
  if (!supported) return false;
  try {
    window.speechSynthesis.cancel(); // stop anything already playing
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.85; // slightly slow so the word is clear
    const voice = pickVoice();
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}
