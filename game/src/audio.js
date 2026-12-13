// Procedural WebAudio: cast whoosh, splash, bite plip, reel clicks, catch jingle,
// water-and-bird ambience and a slow plucked-string figure. No audio files.
let ctx = null, master = null, ambientStarted = false;
export function ensureAudio(state) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    if (state.settings.sound) startAmbience(state);
  } catch (e) { ctx = null; }
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noiseBurst(dur, filterFreq, gain = 0.25, delay = 0, sweepTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}
export const sfx = {
  cast() { noiseBurst(0.45, 500, 0.16, 0, 2400); },
  splash(big = false) { noiseBurst(big ? 0.7 : 0.4, big ? 700 : 1100, big ? 0.4 : 0.22, 0, 300); },
  plip() { tone(880, 0.14, 'sine', 0.22, 420); noiseBurst(0.12, 1800, 0.1); },
  bite() { tone(1320, 0.1, 'triangle', 0.3); tone(1760, 0.16, 'triangle', 0.3, null, 0.09); },
  hook() { tone(220, 0.2, 'square', 0.14, 440); noiseBurst(0.25, 900, 0.2); },
  reelClick() { noiseBurst(0.03, 3200, 0.06); },
  strain() { tone(96, 0.3, 'sawtooth', 0.1, 140); },
  snap() { noiseBurst(0.18, 2600, 0.35, 0, 500); tone(1500, 0.25, 'sine', 0.18, 300); },
  catchJingle(rarity = 0) {
    const base = [523, 587, 659, 784, 1046];
    for (let i = 0; i <= rarity + 2; i++) tone(base[i % base.length] * (i > 4 ? 2 : 1), 0.5, 'triangle', 0.2, null, i * 0.11);
  },
  coin() { tone(1568, 0.12, 'square', 0.1); tone(2093, 0.3, 'square', 0.1, null, 0.08); },
  page() { noiseBurst(0.16, 2400, 0.08, 0, 900); },
  thud() { tone(70, 0.35, 'sine', 0.4, 45); },
};
function startAmbience(state) {
  if (!ctx || ambientStarted) return;
  ambientStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
  const g = ctx.createGain(); g.gain.value = 0.12;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.045;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  const bird = () => {
    if (state.settings.sound && state.hour > 5 && state.hour < 20) {
      const f = 2400 + Math.random() * 1600;
      tone(f, 0.12, 'sine', 0.045, f * 1.3);
      tone(f * 1.12, 0.1, 'sine', 0.04, f * 0.9, 0.16);
    }
    setTimeout(bird, 3500 + Math.random() * 7000);
  };
  setTimeout(bird, 1800);
  const scale = [262, 294, 330, 392, 440, 523];
  let step = 0;
  const pluck = () => {
    if (state.settings.music && state.settings.sound) {
      tone(scale[step % scale.length], 1.6, 'triangle', 0.05);
      if (step % 4 === 0) tone(131, 2.4, 'sine', 0.06);
      step += [1, 2, 1, 3, -1, 2][step % 6];
      if (step < 0) step = 0;
    }
    setTimeout(pluck, 1400 + Math.random() * 900);
  };
  setTimeout(pluck, 900);
}
export function setSoundEnabled(on) { if (master) master.gain.value = on ? 0.5 : 0; }
