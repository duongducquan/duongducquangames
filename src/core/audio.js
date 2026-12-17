// SFX tổng hợp bằng WebAudio — không cần file âm thanh.
let ctx = null;
let master = null;
let volume = 0.5;
let weatherSrc = null;
let weatherGain = null;

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setVolume(v) {
  volume = v;
  if (master) master.gain.value = v;
}

function tone(freq, dur, type, gain, slideTo) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g); g.connect(master);
  o.start(); o.stop(c.currentTime + dur + 0.02);
}

function noise(dur, gain, filterFreq) {
  const c = ac();
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master);
  src.start();
}

export function sfx(name) {
  if (!ctx && volume <= 0) return;
  try {
    switch (name) {
      case 'hit': noise(0.12, 0.5, 900); tone(160, 0.1, 'square', 0.2, 60); break;
      case 'swing': noise(0.09, 0.25, 2400); break;
      case 'cast': tone(440, 0.25, 'sine', 0.25, 880); break;
      case 'fire': noise(0.4, 0.4, 600); tone(120, 0.35, 'sawtooth', 0.15, 60); break;
      case 'ice': tone(1200, 0.3, 'triangle', 0.2, 400); noise(0.2, 0.2, 5000); break;
      case 'thunder': noise(0.5, 0.6, 3000); tone(80, 0.4, 'sawtooth', 0.3, 40); break;
      case 'wind': noise(0.5, 0.3, 1200); break;
      case 'formation': tone(220, 0.6, 'sine', 0.2, 330); tone(277, 0.6, 'sine', 0.15, 415); break;
      case 'blink': tone(900, 0.18, 'sine', 0.25, 1800); break;
      case 'levelup': tone(523, 0.15, 'sine', 0.25); setTimeout(() => tone(659, 0.15, 'sine', 0.25), 120); setTimeout(() => tone(784, 0.3, 'sine', 0.3), 240); break;
      case 'breakthrough': tone(131, 1.2, 'sine', 0.35, 262); noise(1.0, 0.3, 800); setTimeout(() => tone(1046, 0.8, 'sine', 0.3), 900); break;
      case 'portal': tone(300, 0.7, 'sine', 0.2, 900); break;
      case 'coin': tone(880, 0.08, 'square', 0.15); setTimeout(() => tone(1320, 0.12, 'square', 0.15), 60); break;
      case 'quest': tone(660, 0.12, 'sine', 0.2); setTimeout(() => tone(990, 0.2, 'sine', 0.2), 100); break;
      case 'hurt': tone(200, 0.2, 'sawtooth', 0.3, 90); break;
      case 'die': tone(300, 0.7, 'sawtooth', 0.3, 50); break;
      case 'pickup': tone(700, 0.1, 'sine', 0.2, 1100); break;
      case 'treasure': tone(540, 0.35, 'triangle', 0.25, 1080); break;
      case 'tribulation': noise(0.65, 0.55, 2200); tone(95, 0.5, 'sawtooth', 0.32, 35); break;
    }
  } catch (e) { /* không có âm thanh thì bỏ qua */ }
}

export function setWeatherAudio(weatherName) {
  try {
    if (!ctx && volume <= 0) return;
    const c = ac();
    const wantRain = weatherName === 'Mưa' || weatherName === 'Bão' || weatherName === 'Sấm sét';
    if (!wantRain) {
      if (weatherGain) weatherGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.4);
      return;
    }
    if (!weatherSrc) {
      const len = c.sampleRate * 2;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      weatherSrc = c.createBufferSource();
      weatherSrc.buffer = buf;
      weatherSrc.loop = true;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1100;
      weatherGain = c.createGain();
      weatherGain.gain.value = 0.0001;
      weatherSrc.connect(f);
      f.connect(weatherGain);
      weatherGain.connect(master);
      weatherSrc.start();
    }
    const target = weatherName === 'Bão' ? 0.09 : 0.05;
    weatherGain.gain.setTargetAtTime(target, c.currentTime, 0.5);
  } catch { /* ignore */ }
}
