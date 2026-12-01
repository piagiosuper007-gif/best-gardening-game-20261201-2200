// PANEN RAYA — sound (one job: tiny WebAudio synth, no assets).
// Plant = soft blip, water = falling tone, harvest = bright arpeggio,
// pest = low buzz, market = coin chime. Everything is synthesized on
// user gesture only.
export function createSound() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  function tone(freq, dur, type, vol, slide) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  }
  function noise(dur, vol) {
    if (!ctx || muted) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(g).connect(ctx.destination);
    src.start();
  }
  return {
    ensure,
    plant() { tone(440, 0.08, 'sine', 0.06, 660); },
    water() { tone(900, 0.25, 'sine', 0.05, 300); },
    harvest() { tone(523, 0.1, 'square', 0.05); setTimeout(() => tone(784, 0.14, 'square', 0.05), 90); },
    pest() { noise(0.15, 0.1); tone(180, 0.2, 'sawtooth', 0.06, 90); },
    market() { tone(1046, 0.1, 'sine', 0.06); setTimeout(() => tone(1318, 0.16, 'sine', 0.06), 110); },
    click() { tone(660, 0.05, 'sine', 0.05); },
    toggleMute() { muted = !muted; return muted; },
  };
}
