// feedback.js - haptics (vibration) and tiny click sounds.
// Nothing fires on its own: every call comes from a user action.

// Patterns in milliseconds (from the design table).
const HAPTIC = { key: 8, wheel: 12, toggle: 10, snap: 10, save: 20, undo: 10, error: [10, 40, 10] };
// Sound: frequency (Hz), length (s), loudness. Wheel tick is lower than click, thud lowest.
const SOUND = {
  click: { hz: 1200, len: 0.012 },
  tick: { hz: 900, len: 0.012 },
  thud: { hz: 220, len: 0.07 },
};
const GAIN = 0.05;

let hapticsOn = true;
let soundOn = false;
let ctx = null;

export function configure(settings) {
  hapticsOn = !!settings.haptics;
  soundOn = !!settings.sound;
}

export function haptic(name) {
  if (!hapticsOn || !HAPTIC[name]) return;
  try {
    if (navigator.vibrate) navigator.vibrate(HAPTIC[name]);
  } catch (err) { /* ignore */ }
}

// One AudioContext, created lazily on the first user gesture (browsers require that).
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function sound(name) {
  const spec = SOUND[name];
  if (!soundOn || !spec) return;
  try {
    const ac = audio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.frequency.value = spec.hz;
    // quick fade-out so the burst does not click or pop
    gain.gain.setValueAtTime(GAIN, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + spec.len);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + spec.len + 0.01);
  } catch (err) { /* ignore */ }
}

// Convenience: both at once, e.g. fx('wheel', 'tick').
export function fx(hapticName, soundName) {
  if (hapticName) haptic(hapticName);
  if (soundName) sound(soundName);
}
