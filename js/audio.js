// Procedural WebAudio SFX + generative guzheng/taiko music.
let ctx = null, master = null, sfxGain = null, musGain = null, noiseBuf = null, musicOn = true, musicTimer = null;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.9; sfxGain.connect(comp);
  musGain = ctx.createGain(); musGain.gain.value = 0.32; musGain.connect(comp);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function noise(t, dur, f0, f1, q = 1, gain = 0.5, type = 'bandpass') {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
function tone(t, dur, f0, f1, type = 'sine', gain = 0.4, dest = sfxGain) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
export function sfx(name, power = 1) {
  if (!ctx) return; const t = ctx.currentTime;
  switch (name) {
    case 'hit': noise(t, 0.12, 2400, 300, 0.8, 0.6 * power); tone(t, 0.16, 140 * power, 45, 'sine', 0.7 * power); break;
    case 'hitBig': noise(t, 0.25, 3000, 200, 0.6, 0.8); tone(t, 0.35, 120, 30, 'sine', 0.9); tone(t, 0.12, 900, 200, 'square', 0.12); break;
    case 'slash': noise(t, 0.14, 6000, 1500, 2, 0.45 * power); tone(t, 0.1, 2200, 900, 'triangle', 0.08); tone(t, 0.14, 120, 50, 'sine', 0.5 * power); break;
    case 'block': tone(t, 0.18, 1800, 1500, 'triangle', 0.22); tone(t, 0.25, 2700, 2600, 'sine', 0.12); noise(t, 0.06, 5000, 3000, 3, 0.3); break;
    case 'whoosh': noise(t, 0.22, 600, 3000, 1.5, 0.35); break;
    case 'swing': noise(t, 0.12, 900, 2800, 1.4, 0.22); break;
    case 'dash': noise(t, 0.3, 400, 2500, 1, 0.35); break;
    case 'rise': noise(t, 0.4, 300, 4000, 1.2, 0.4); tone(t, 0.4, 200, 800, 'sawtooth', 0.06); break;
    case 'quake': noise(t, 0.6, 400, 60, 0.7, 0.9, 'lowpass'); tone(t, 0.5, 70, 30, 'sine', 0.8); break;
    case 'ice': for (let i = 0; i < 5; i++) tone(t + i * 0.03, 0.4, 1800 + Math.random() * 2500, 1500, 'sine', 0.08); noise(t, 0.2, 7000, 4000, 4, 0.25); break;
    case 'shatter': for (let i = 0; i < 10; i++) tone(t + i * 0.015, 0.5, 2000 + Math.random() * 4000, 1200, 'triangle', 0.07); noise(t, 0.5, 8000, 2000, 1, 0.6); break;
    case 'ghost': tone(t, 0.8, 300, 180, 'sawtooth', 0.06); tone(t, 0.8, 307, 170, 'sawtooth', 0.06); noise(t, 0.6, 900, 300, 6, 0.2); break;
    case 'super': tone(t, 0.9, 80, 600, 'sawtooth', 0.12); noise(t, 0.9, 200, 6000, 0.8, 0.4); tone(t + 0.05, 1.0, 1200, 1210, 'sine', 0.12); break;
    case 'ultra': tone(t, 1.4, 50, 400, 'sawtooth', 0.16); noise(t, 1.3, 100, 5000, 0.6, 0.5); tone(t, 1.6, 880, 440, 'sine', 0.12); break;
    case 'ko': tone(t, 1.6, 90, 25, 'sine', 1); noise(t, 1.2, 2000, 80, 0.5, 0.9); break;
    case 'announce': tone(t, 0.5, 440, 440, 'triangle', 0.1); tone(t, 0.5, 660, 660, 'triangle', 0.08); break;
    case 'select': tone(t, 0.12, 880, 1320, 'triangle', 0.15); break;
    case 'bell': [220, 440.5, 661, 905, 1320].forEach((f, i) => tone(t, 2.4 - i * 0.3, f, f * 0.995, 'sine', [0.35, 0.18, 0.12, 0.08, 0.05][i])); noise(t, 0.08, 3000, 1500, 2, 0.2); break;
    case 'blood': noise(t, 0.35, 900, 200, 1.2, 0.5); tone(t, 0.4, 90, 40, 'sawtooth', 0.15); break;
    case 'thunder': noise(t, 0.08, 9000, 4000, 1, 0.8); noise(t + 0.02, 1.2, 1200, 60, 0.6, 0.9, 'lowpass'); tone(t, 0.9, 70, 30, 'sawtooth', 0.25); break;
    case 'zap': noise(t, 0.15, 7000, 2500, 2, 0.4); tone(t, 0.12, 1800, 300, 'square', 0.06); break;
    case 'roar': tone(t, 0.9, 140, 70, 'sawtooth', 0.18); tone(t, 0.9, 147, 74, 'sawtooth', 0.14); noise(t, 0.8, 600, 200, 1, 0.4, 'lowpass'); break;
    case 'focus': tone(t, 0.6, 300, 900, 'sine', 0.15); noise(t, 0.5, 500, 2000, 2, 0.15); break;
  }
}
// ---- generative music: pentatonic guzheng plucks + taiko ----
const SCALE = [0, 2, 4, 7, 9];
function pluck(t, freq, gain = 0.25) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(); o.type = 'triangle'; o2.type = 'sine';
  o.frequency.value = freq; o2.frequency.value = freq * 2.01;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq * 8, t); f.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.8);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(musGain); o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 1.7);
}
function taiko(t, gain = 0.6) {
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); g.connect(musGain); o.start(t); o.stop(t + 0.6);
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; const g2 = ctx.createGain(); g2.gain.setValueAtTime(gain * 0.4, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12); s.connect(f); f.connect(g2); g2.connect(musGain); s.start(t); s.stop(t + 0.15);
}
let step = 0, nextT = 0, mode = 'fight', root = 146.83;
export function setMusic(m) { mode = m; root = m === 'menu' ? 130.81 : (m === 'night' ? 138.59 : 146.83); }
export function startMusic() {
  if (!ctx || musicTimer) return; nextT = ctx.currentTime + 0.1;
  musicTimer = setInterval(() => {
    if (!musicOn) return;
    const bpm = mode === 'menu' ? 84 : 128, sp = 60 / bpm / 2;
    while (nextT < ctx.currentTime + 0.25) {
      const s = step % 32;
      if (mode !== 'menu') { if ([0, 6, 8, 14, 16, 22, 24, 27, 30].includes(s)) taiko(nextT, s % 8 === 0 ? 0.55 : 0.32); }
      else if (s % 8 === 0) taiko(nextT, 0.25);
      const dens = mode === 'menu' ? 0.35 : 0.55;
      if (Math.random() < dens || s % 4 === 0) {
        const deg = SCALE[(Math.floor(Math.random() * 5) + (s % 16 < 8 ? 0 : 2)) % 5], oct = Math.random() < 0.3 ? 2 : 1;
        pluck(nextT, root * Math.pow(2, deg / 12) * oct, 0.16);
        if (Math.random() < 0.25) pluck(nextT + sp * 0.5, root * Math.pow(2, SCALE[(Math.floor(Math.random() * 5))] / 12) * 2, 0.09);
      }
      if (s % 16 === 0) pluck(nextT, root / 2, 0.22);
      step++; nextT += sp;
    }
  }, 60);
}
export function toggleMusic() { musicOn = !musicOn; if (musGain) musGain.gain.value = musicOn ? 0.32 : 0; return musicOn; }
