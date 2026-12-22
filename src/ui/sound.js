// Oyun sesleri: dosya yok, tarayıcının ses üreticisiyle (Web Audio) çalınır; internetsiz de çalışır.
// Her nota: [frekans (Hz), başlangıç (sn), süre (sn), ses düzeyi, dalga türü]
const SOUNDS = {
  click: [[520, 0, 0.05, 0.05, 'triangle']],
  place: [[110, 0, 0.18, 0.3, 'sine'], [330, 0.05, 0.12, 0.1, 'triangle'], [495, 0.13, 0.16, 0.09, 'triangle']],
  good: [[523, 0, 0.14, 0.1, 'triangle'], [784, 0.1, 0.24, 0.1, 'triangle']],
  bad: [[196, 0, 0.13, 0.13, 'triangle'], [147, 0.12, 0.2, 0.13, 'triangle']],
  day: [[392, 0, 0.3, 0.09, 'sine'], [523, 0.14, 0.34, 0.09, 'sine'], [659, 0.28, 0.5, 0.08, 'sine']],
  alarm: [[620, 0, 0.16, 0.08, 'triangle'], [465, 0.2, 0.16, 0.08, 'triangle'], [620, 0.4, 0.16, 0.08, 'triangle'], [465, 0.6, 0.2, 0.08, 'triangle']],
  win: [[392, 0, 0.3, 0.1, 'triangle'], [523, 0.16, 0.3, 0.1, 'triangle'], [659, 0.32, 0.3, 0.1, 'triangle'], [784, 0.48, 0.8, 0.11, 'triangle']],
  lose: [[330, 0, 0.35, 0.1, 'triangle'], [277, 0.28, 0.35, 0.1, 'triangle'], [220, 0.56, 0.8, 0.1, 'triangle']],
};

let ctx = null;

export function playSound(name, on, delay = 0) {
  if (!on || !SOUNDS[name]) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + 0.01 + delay;
    for (const [freq, at, len, vol, type] of SOUNDS[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + at);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + len + 0.02);
    }
  } catch { /* ses yoksa oyun sessiz sürer */ }
}
