import { SOUND_NAMES, renderSound } from './synth.js';

// Ses çalar. Sesler sayfa açılınca hazırlanır (synth.js); ses kartı ilk dokunuşta açılır (tarayıcı kuralı)
// ve uykuya dalmaz, böylece ses tıklamayla aynı anda duyulur.
const buffers = new Map();
const pending = new Map();
let ctx = null;
let master = null;
let enabled = true;

export function prepareSound(name) {
  if (!pending.has(name)) {
    pending.set(name, renderSound(name).then((b) => buffers.set(name, b)).catch(() => { /* ses yoksa oyun sessiz sürer */ }));
  }
  return pending.get(name);
}

function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.gain.value = enabled ? 1 : 0;
      master.connect(ctx.destination);
      // Duyulmayacak kadar kısık sürekli sinyal: ses kartı (özellikle kablosuz kulaklık) kapanıp her seste yeniden açılmasın
      const hum = ctx.createOscillator();
      const g = ctx.createGain();
      hum.frequency.value = 30;
      g.gain.value = 0.00003;
      hum.connect(g).connect(ctx.destination);
      hum.start();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { ctx = null; }
}

export function initSound(on) {
  enabled = on;
  for (const type of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(type, unlock, { capture: true, passive: true });
  SOUND_NAMES.filter((n) => n !== 'music').forEach(prepareSound);
}

export function setSound(on) {
  enabled = on;
  if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.015);
}

// Tarayıcı ses çalmaya izin veriyor mu? (kullanıcı sayfaya en az bir kez dokunduysa evet)
export const soundReady = () => ctx?.state === 'running' || Boolean(navigator.userActivation?.hasBeenActive);

export function playSound(name, delay = 0) {
  const buffer = buffers.get(name);
  if (!enabled || !buffer || !ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(master);
  src.start(delay ? ctx.currentTime + delay : 0);
}

// Açılış müziği. Ses kapalıyken de sessizce ilerler, sonradan açılırsa doğru yerden duyulur.
// clock(): müziğin kaçıncı saniyede olduğu (film buna uyar); stop(): kısarak durdurur.
export function playMusic() {
  unlock();
  const buffer = buffers.get('music');
  if (!ctx || !buffer) return { clock: () => 0, stop() {} };
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buffer;
  src.connect(g).connect(master);
  const t0 = ctx.currentTime;
  src.start(t0);
  return {
    clock: () => ctx.currentTime - t0,
    stop(fade = 0.9) {
      g.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
      src.stop(ctx.currentTime + fade * 1.5);
    },
  };
}
