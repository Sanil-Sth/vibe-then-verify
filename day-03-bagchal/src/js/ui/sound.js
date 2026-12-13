// sound.js: soft wooden sounds made with the Web Audio API. There are no audio files.
//
// Each sound is a short "knock": a quick falling tone (the wood) plus a tiny burst of
// filtered noise (the click of the piece touching the board). Volume is kept low on purpose.
//
//   place     a goat is put down              one knock
//   move      a piece slides to a new point   one softer, lower knock
//   capture   a goat is taken                 two low knocks
//   win/lose  the game ends for the player    two soft notes, up or down
//
// Browsers only allow sound after the person has tapped something, so the audio context is
// created on the first sound request (which always follows a tap or a move).
// Sound is off when the Sound setting is off, and nothing here can break the game: if the
// browser has no Web Audio, every call quietly does nothing.

import { storage } from '../storage/storage.js';

export const MASTER_GAIN = 0.5; // overall volume, 0 to 1

// The recipe for each sound: a list of knocks.
//   at: seconds from the start   freq: tone in Hz   length: seconds   gain: loudness 0 to 1
//   click: how much noise click to add (0 for none)
export const RECIPES = {
  place: [{ at: 0, freq: 560, length: 0.09, gain: 0.5, click: 0.35 }],
  move: [{ at: 0, freq: 400, length: 0.11, gain: 0.35, click: 0.2 }],
  capture: [
    { at: 0, freq: 300, length: 0.12, gain: 0.5, click: 0.4 },
    { at: 0.1, freq: 200, length: 0.16, gain: 0.45, click: 0.2 },
  ],
  win: [
    { at: 0, freq: 440, length: 0.2, gain: 0.3, click: 0 },
    { at: 0.16, freq: 660, length: 0.32, gain: 0.3, click: 0 },
  ],
  lose: [
    { at: 0, freq: 330, length: 0.2, gain: 0.3, click: 0 },
    { at: 0.16, freq: 247, length: 0.34, gain: 0.3, click: 0 },
  ],
};

// A short burst of random noise, used for the click. Made once per audio context.
function makeNoise(context) {
  const length = Math.floor(context.sampleRate * 0.03);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// Schedules one sound on any audio context (a live one, or an offline one in tests).
// `start` is the time in the context's own clock, in seconds.
export function scheduleSound(context, kind, start = context.currentTime) {
  const recipe = RECIPES[kind];
  if (!recipe) return;
  const master = context.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(context.destination);

  for (const knock of recipe) {
    const t0 = start + knock.at;

    // The tone: starts at `freq`, falls a little, and fades out quickly.
    const tone = context.createOscillator();
    const toneGain = context.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(knock.freq, t0);
    tone.frequency.exponentialRampToValueAtTime(knock.freq * 0.6, t0 + knock.length);
    toneGain.gain.setValueAtTime(0.0001, t0);
    toneGain.gain.exponentialRampToValueAtTime(knock.gain, t0 + 0.004); // a very fast attack
    toneGain.gain.exponentialRampToValueAtTime(0.0001, t0 + knock.length); // then die away
    tone.connect(toneGain).connect(master);
    tone.start(t0);
    tone.stop(t0 + knock.length + 0.02);

    // The click: a few milliseconds of noise, squeezed to the "tock" part of the spectrum.
    if (knock.click > 0) {
      const noise = context.createBufferSource();
      noise.buffer = makeNoise(context);
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      const clickGain = context.createGain();
      clickGain.gain.setValueAtTime(knock.click, t0);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.025);
      noise.connect(filter).connect(clickGain).connect(master);
      noise.start(t0);
    }
  }
}

let liveContext = null;

function getLiveContext() {
  if (!liveContext) {
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) return null;
    liveContext = new AudioContextClass();
  }
  if (liveContext.state === 'suspended') liveContext.resume();
  return liveContext;
}

// Play a sound now, if the Sound setting is on.
export function playSound(kind) {
  try {
    if (!storage.loadSettings().sound) return;
    const context = getLiveContext();
    if (context) scheduleSound(context, kind);
  } catch {
    // Sound is a bonus. A failure here must never stop the game.
  }
}

// Which sound goes with a move.
export function soundForMove(move) {
  return move.type === 'capture' ? 'capture' : move.type === 'place' ? 'place' : 'move';
}
