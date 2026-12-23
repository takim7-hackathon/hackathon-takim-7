// Seslerin tarifi: ses dosyası yoktur, hepsi burada hesaplanır (internetsiz çalışır, telif sorunu yok).
// Her ses bir kez arka planda hazırlanıp saklanır; çalarken hesap yapılmaz, bu yüzden gecikmez.
const RATE = 44100;
export const MUSIC_SEC = 25; // açılış müziği; kareler 0, 5, 10, 18. saniyede değişir (scene/opening.js SHOTS)

const N = { // nota → Hz
  C2: 65.41, D2: 73.42, F2: 87.31, G2: 98, A2: 110, Bb1: 58.27, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185, G3: 196, A3: 220,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.26, Fs5: 739.99, G5: 783.99,
  A5: 880, B5: 987.77, D6: 1174.66, E6: 1318.51,
};

// Zarf: a sn'de açılır, d sn'nin sonunda söner
function env(param, t, a, d, v) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(v, t + a);
  param.exponentialRampToValueAtTime(0.0001, t + d);
}

function tone(x, { f, to, t = 0, d = 0.3, v = 0.2, a = 0.003, type = 'sine', wet = 0.2, pan = 0, cut }) {
  const osc = x.ctx.createOscillator();
  const g = x.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d * 0.7);
  env(g.gain, t, a, d, v);
  let node = osc;
  if (cut) {
    const lp = x.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cut;
    node = osc.connect(lp);
  }
  node.connect(g);
  x.out(g, wet, pan);
  osc.start(t);
  osc.stop(t + d + 0.02);
}

// Cam/çan tınısı: ana nota + hızla sönen üst sesler
function bell(x, f, t, v, d = 1, pan = 0, wet = 0.45) {
  tone(x, { f, t, d, v, wet, pan });
  tone(x, { f: f * 2.004, t, d: d * 0.5, v: v * 0.3, wet, pan });
  tone(x, { f: f * 3.01, t, d: d * 0.22, v: v * 0.16, wet, pan });
}

function noise(x, { t = 0, d = 0.1, v = 0.1, a = 0.002, type = 'lowpass', f = 1000, to, q = 0.7, wet = 0.15 }) {
  const src = x.ctx.createBufferSource();
  src.buffer = x.white;
  src.loop = true;
  const fl = x.ctx.createBiquadFilter();
  fl.type = type;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
  const g = x.ctx.createGain();
  env(g.gain, t, a, d, v);
  src.connect(fl).connect(g);
  x.out(g, wet, 0);
  src.start(t);
  src.stop(t + d + 0.02);
}

// Yumuşak yaylı zemin: her nota için iki hafif akortsuz dalga
function pad(x, notes, t, d, v, { a = 1.2, from = 380, to = 1100 } = {}) {
  const lp = x.ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(from, t);
  lp.frequency.linearRampToValueAtTime(to, t + d * 0.6);
  lp.frequency.linearRampToValueAtTime(from, t + d);
  const g = x.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.setValueAtTime(v, t + Math.max(a, d - 1.6));
  g.gain.linearRampToValueAtTime(0, t + d);
  lp.connect(g);
  x.out(g, 0.5, 0);
  for (const f of notes) for (const det of [-6, 6]) {
    const osc = x.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    osc.detune.value = det;
    osc.connect(lp);
    osc.start(t);
    osc.stop(t + d + 0.02);
  }
}

// [süre (sn), en yüksek düzey, tarif]
const RECIPES = {
  click: [0.12, 0.16, (x) => {
    tone(x, { f: 1500, to: 850, d: 0.045, v: 0.3, a: 0.001, wet: 0.04 });
    noise(x, { d: 0.018, v: 0.12, a: 0.001, type: 'highpass', f: 3200, wet: 0 });
  }],
  // Yapı yere oturur (tok vuruş + toz), kilitlenir (metal), ışığı yanar (iki çan)
  place: [1.3, 0.5, (x) => {
    tone(x, { f: 150, to: 48, d: 0.3, v: 0.9, a: 0.002, wet: 0.08 });
    noise(x, { d: 0.2, v: 0.32, f: 1500, to: 220 });
    tone(x, { f: 611, d: 0.09, v: 0.12, type: 'triangle', a: 0.001 });
    tone(x, { f: 947, d: 0.07, v: 0.08, type: 'triangle', a: 0.001 });
    bell(x, N.A4, 0.02, 0.13, 0.7, -0.2);
    bell(x, N.E5, 0.08, 0.13, 0.9, 0.2);
  }],
  good: [1.4, 0.34, (x) => {
    bell(x, N.D5, 0, 0.2, 0.7, -0.25);
    bell(x, N.Fs5, 0.06, 0.18, 0.8, 0);
    bell(x, N.A5, 0.12, 0.18, 1, 0.25);
  }],
  bad: [0.6, 0.32, (x) => {
    tone(x, { f: 196, to: 180, d: 0.12, v: 0.4, type: 'square', cut: 620, wet: 0.12 });
    tone(x, { f: 147, to: 131, t: 0.1, d: 0.2, v: 0.42, type: 'square', cut: 560, wet: 0.12 });
  }],
  day: [3, 0.4, (x) => {
    pad(x, [N.D3, N.A3, N.Fs4], 0, 2.6, 0.045, { a: 0.05, from: 700, to: 1500 });
    tone(x, { f: N.D2, d: 1.4, v: 0.3, a: 0.004 });
    [N.D5, N.A5, N.Fs5, N.E6].forEach((f, i) => bell(x, f, i * 0.09, 0.13, 1.5, i % 2 ? 0.35 : -0.35));
  }],
  alarm: [1.9, 0.36, (x) => {
    for (const t of [0, 0.62]) {
      tone(x, { f: N.A4, t, d: 0.3, v: 0.26, type: 'sawtooth', cut: 1500, a: 0.006, wet: 0.35, pan: -0.2 });
      tone(x, { f: N.F4, t: t + 0.24, d: 0.36, v: 0.26, type: 'sawtooth', cut: 1300, a: 0.006, wet: 0.35, pan: 0.2 });
      tone(x, { f: N.D2, t, d: 0.5, v: 0.34 });
    }
  }],
  win: [5, 0.5, (x) => {
    pad(x, [N.G2, N.D3, N.G3, N.D4], 0, 1.4, 0.04, { a: 0.03, from: 600, to: 1500 });
    pad(x, [N.D2, N.A2, N.Fs3, N.A3, N.D4], 1, 3.8, 0.05, { a: 0.06, from: 700, to: 2200 });
    [N.G4, N.D5, N.G5].forEach((f, i) => bell(x, f, i * 0.16, 0.16, 1, i * 0.25 - 0.25));
    [N.A4, N.D5, N.Fs5, N.A5, N.D6].forEach((f, i) => bell(x, f, 1 + i * 0.1, 0.17, 2.2, i * 0.18 - 0.36));
    tone(x, { f: 130, to: 40, t: 1, d: 0.8, v: 0.5 });
  }],
  lose: [4.2, 0.42, (x) => {
    pad(x, [N.D3, N.F3, N.A3], 0, 1.9, 0.05, { a: 0.04, from: 500, to: 900 });
    pad(x, [N.Bb1, N.F2, N.D3], 1.1, 3, 0.06, { a: 0.3, from: 300, to: 700 });
    [N.A4, N.F4, N.D4].forEach((f, i) => bell(x, f, i * 0.3, 0.17, 1.6));
  }],
  // Açılış müziği: ıssız ufuk → astronotlar → üs kurulurken ritim → oyunun adı
  music: [MUSIC_SEC, 0.8, (x) => {
    pad(x, [N.D2, N.A2, N.D3, N.E3], 0, 6.4, 0.05, { a: 0.7, from: 420, to: 1000 });
    pad(x, [N.Bb1, N.F2, N.D3, N.A3], 4.8, 6.4, 0.05, { from: 380, to: 1100 });
    pad(x, [N.F2, N.C3, N.A3, N.E4], 9.8, 5.4, 0.07, { a: 0.7, from: 500, to: 1500 });
    pad(x, [N.C2, N.G2, N.E3, N.D4], 13.8, 4.6, 0.1, { a: 0.6, from: 700, to: 2200 });
    pad(x, [N.D2, N.A2, N.D3, N.Fs3, N.A3, N.E4], 17.95, 6.8, 0.12, { a: 0.08, from: 900, to: 2600 });
    [[N.A4, 0.25], [N.E5, 1.4], [N.D5, 2.6], [N.A5, 3.9], [N.F4, 5.2], [N.A4, 6.2], [N.D5, 7.2], [N.C5, 8.4], [N.A4, 9.2]]
      .forEach(([f, t], i) => bell(x, f, t, 0.1, 2.6, i % 2 ? 0.4 : -0.4, 0.8));
    const arp = [[N.F4, N.A4, N.C5, N.E5, N.G5, N.E5, N.C5, N.A4], [N.G4, N.C5, N.D5, N.E5, N.G5, N.E5, N.D5, N.C5]];
    for (let i = 0; i < 32; i += 1) {
      const f = arp[i < 16 ? 0 : 1][i % 8] * (i >= 24 && i % 2 ? 2 : 1);
      bell(x, f, 10 + i * 0.25, 0.07 + i * 0.005, 0.55, i % 2 ? 0.45 : -0.45, 0.5);
      if (i % 4 === 0) tone(x, { f: 105, to: 44, t: 10 + i * 0.25, d: 0.32, v: 0.26 + i * 0.01 });
    }
    noise(x, { t: 15.6, d: 2.4, a: 2.3, v: 0.07, type: 'bandpass', f: 500, to: 5200, q: 0.8, wet: 0.4 });
    tone(x, { f: 120, to: 38, t: 18, d: 2.2, a: 0.012, v: 0.5, wet: 0.3 });
    noise(x, { t: 18, d: 2.6, v: 0.1, type: 'highpass', f: 4200, wet: 0.6 });
    [N.D4, N.A4, N.D5, N.Fs5, N.A5].forEach((f, i) => bell(x, f, 18 + i * 0.05, 0.13, 4, i * 0.2 - 0.4, 0.8));
    [[N.E5, 20], [N.Fs5, 20.75], [N.A5, 21.5]].forEach(([f, t]) => bell(x, f, t, 0.1, 2.6, 0, 0.9));
  }],
};

export const SOUND_NAMES = Object.keys(RECIPES);

function impulse(ctx, sec) {
  const buf = ctx.createBuffer(2, Math.ceil(sec * RATE), RATE);
  for (let c = 0; c < 2; c += 1) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
  }
  return buf;
}

export async function renderSound(name) {
  const [sec, peak, build] = RECIPES[name];
  const ctx = new OfflineAudioContext(2, Math.ceil(sec * RATE), RATE);
  const white = ctx.createBuffer(1, RATE, RATE);
  const w = white.getChannelData(0);
  for (let i = 0; i < w.length; i += 1) w[i] = Math.random() * 2 - 1;
  const room = ctx.createConvolver();
  room.buffer = impulse(ctx, name === 'music' ? 3 : 1.3);
  // Müzikte sıkıştırıcı: kısık bölümler duyulur, güçlü vuruş taşmaz
  let end = ctx.destination;
  if (name === 'music') {
    end = ctx.createDynamicsCompressor();
    end.threshold.value = -30;
    end.ratio.value = 5;
    end.attack.value = 0.004;
    end.release.value = 0.22;
    end.connect(ctx.destination);
  }
  room.connect(end);
  build({
    ctx,
    white,
    out(node, wet, pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      node.connect(p);
      p.connect(end);
      if (!wet) return;
      const send = ctx.createGain();
      send.gain.value = wet;
      p.connect(send).connect(room);
    },
  });
  const buf = await ctx.startRendering();
  // Düzeyi eşitle, sonunu yumuşat (tık sesi kalmasın)
  let max = 1e-6;
  const chans = [buf.getChannelData(0), buf.getChannelData(1)];
  for (const d of chans) for (let i = 0; i < d.length; i += 1) max = Math.max(max, Math.abs(d[i]));
  const fade = Math.min(buf.length, Math.round(RATE * Math.min(1, sec * 0.25)));
  for (const d of chans) for (let i = 0; i < d.length; i += 1) d[i] *= (peak / max) * Math.min(1, (d.length - 1 - i) / fade);
  return buf;
}
