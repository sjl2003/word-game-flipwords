// FLIPWORDS sounds: everything is synthesised with WebAudio —
// no audio files, no network. The context starts on the first user
// gesture (browsers block audio before one).
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const c = ac();
  if (!c || muted) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + dur + 0.05);
}

export function soundClick() {
  tone(660, 0, 0.07, 'triangle', 0.06);
}

export function soundCorrect() {
  tone(523.25, 0, 0.12, 'sine', 0.12);
  tone(659.25, 0.09, 0.12, 'sine', 0.12);
  tone(783.99, 0.18, 0.22, 'sine', 0.12);
}

export function soundWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.06);
  tone(155.56, 0.12, 0.28, 'sawtooth', 0.06);
}

export function soundTick() {
  tone(880, 0, 0.05, 'square', 0.04);
}

export function soundFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.1));
}
