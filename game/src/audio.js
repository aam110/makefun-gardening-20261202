// Sunpatch Garden — sound: tiny WebAudio bleeps, no audio files.
// One clear job: play a short tone for each garden action.

let audioCtx = null;
let soundOn = true;

function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playTone(freq, dur, type, vol) {
  if (!soundOn) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

function playPlant() { playTone(520, 0.12, 'triangle', 0.1); setTimeout(() => playTone(660, 0.1, 'triangle', 0.08), 70); }
function playWater() { playTone(880, 0.08, 'sine', 0.07); setTimeout(() => playTone(740, 0.08, 'sine', 0.07), 60); setTimeout(() => playTone(620, 0.1, 'sine', 0.07), 120); }
function playHarvest() { playTone(660, 0.1, 'triangle', 0.12); setTimeout(() => playTone(880, 0.12, 'triangle', 0.12), 80); setTimeout(() => playTone(1100, 0.16, 'triangle', 0.1), 160); }
function playDayEnd() { playTone(440, 0.15, 'sine', 0.1); setTimeout(() => playTone(550, 0.2, 'sine', 0.1), 140); }
function playError() { playTone(180, 0.15, 'square', 0.06); }
function toggleSound() { soundOn = !soundOn; return soundOn; }
