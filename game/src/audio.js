// audio.js — tiny WebAudio blips, no files: a click, a chime for a
// feat, and a low bell for the lamp. Silence is fine too; the game
// never requires sound.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function clickSound() {
  tone(620, 0.06, 'triangle', 0.05);
}

export function featSound() {
  tone(880, 0.12, 'sine', 0.08);
  setTimeout(() => tone(1318, 0.18, 'sine', 0.08), 110);
}

export function winSound() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.09), i * 160));
}
