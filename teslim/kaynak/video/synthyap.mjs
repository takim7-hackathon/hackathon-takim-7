import fs from 'node:fs';let s=fs.readFileSync('C:/Projeler/hackathon-takim-7/src/ui/synth.js','utf8');
const ek=`
  // Tanıtım: açılış müziğinin aynısı, vuruş 25. saniyeye alınmış
  reel: [30.5, 0.8, (x) => {
    pad(x, [N.D2, N.A2, N.D3, N.E3], 0, 6.4, 0.05, { a: 0.7, from: 420, to: 1000 });
    pad(x, [N.Bb1, N.F2, N.D3, N.A3], 4.8, 6.4, 0.05, { from: 380, to: 1100 });
    pad(x, [N.F2, N.C3, N.A3, N.E4], 9.8, 5.4, 0.07, { a: 0.7, from: 500, to: 1500 });
    pad(x, [N.C2, N.G2, N.E3, N.D4], 13.8, 5, 0.09, { a: 0.6, from: 700, to: 2000 });
    pad(x, [N.Bb1, N.F2, N.D3, N.A3], 17.9, 4.2, 0.09, { a: 0.2, from: 800, to: 2000 });
    pad(x, [N.C2, N.G2, N.E3, N.D4], 21.4, 3.9, 0.1, { a: 0.4, from: 900, to: 2400 });
    pad(x, [N.D2, N.A2, N.D3, N.Fs3, N.A3, N.E4], 24.95, 5.4, 0.12, { a: 0.08, from: 900, to: 2600 });
    [[N.A4, 0.25], [N.E5, 1.4], [N.D5, 2.6], [N.A5, 3.9], [N.F4, 5.2], [N.A4, 6.2], [N.D5, 7.2], [N.C5, 8.4], [N.A4, 9.2]].forEach(([f, t], i) => bell(x, f, t, 0.1, 2.6, i % 2 ? 0.4 : -0.4, 0.8));
    const arp = [[N.F4, N.A4, N.C5, N.E5, N.G5, N.E5, N.C5, N.A4], [N.G4, N.C5, N.D5, N.E5, N.G5, N.E5, N.D5, N.C5], [N.D4, N.F4, N.A4, N.D5, N.F4, N.D5, N.A4, N.F4], [N.G4, N.C5, N.D5, N.E5, N.G5, N.E5, N.D5, N.C5]];
    for (let i = 0; i < 60; i += 1) {
      const f = arp[i < 16 ? 0 : i < 32 ? 1 : i < 46 ? 2 : 3][i % 8] * (i >= 24 && i % 2 ? 2 : 1);
      bell(x, f, 10 + i * 0.25, 0.07 + Math.min(i, 34) * 0.004, 0.55, i % 2 ? 0.45 : -0.45, 0.5);
      if (i % 4 === 0) tone(x, { f: 105, to: 44, t: 10 + i * 0.25, d: 0.32, v: 0.26 + i * 0.006 });
      if (i >= 32 && i % 4 === 2) noise(x, { t: 10 + i * 0.25, d: 0.08, v: 0.05, type: 'highpass', f: 5000 });
    }
    noise(x, { t: 22.6, d: 2.4, a: 2.3, v: 0.07, type: 'bandpass', f: 500, to: 5200, q: 0.8, wet: 0.4 });
    tone(x, { f: 120, to: 38, t: 25, d: 2.2, a: 0.012, v: 0.5, wet: 0.3 });
    noise(x, { t: 25, d: 2.6, v: 0.1, type: 'highpass', f: 4200, wet: 0.6 });
    [N.D4, N.A4, N.D5, N.Fs5, N.A5].forEach((f, i) => bell(x, f, 25 + i * 0.05, 0.13, 4, i * 0.2 - 0.4, 0.8));
    [[N.E5, 27], [N.Fs5, 27.75], [N.A5, 28.4]].forEach(([f, t]) => bell(x, f, t, 0.1, 2.2, 0, 0.9));
  }],
  // Oynanış: sakin zemin, KRIZ bölümünde koyulaşır, FINAL'de açılır
  zemin: [60.5, 0.5, (x) => {
    const iyi = [[N.D2, N.A2, N.D3, N.E3], [N.Bb1, N.F2, N.D3, N.A3], [N.F2, N.C3, N.A3, N.E4], [N.C2, N.G2, N.E3, N.D4]];
    const arp = [[N.D4, N.A4, N.E5, N.A4], [N.D4, N.F4, N.A4, N.F4], [N.F4, N.A4, N.C5, N.A4], [N.G4, N.C5, N.D5, N.C5]];
    for (let k = 0; k < 13; k += 1) {
      const t = k * 4, kriz = t >= KRIZ - 1 && t < 39;
      pad(x, kriz ? [N.Bb1, N.F2, N.D3, N.F3] : iyi[k % 4], t, 5.4, 0.06, { a: 1, from: 420, to: kriz ? 800 : 1400 });
      if (t < 4) continue;
      for (let i = 0; i < 8; i += 1) {
        const b = t + i * 0.5; if (b >= FINAL - 0.3) break;
        if (!kriz) bell(x, arp[k % 4][i % 4] * (i === 5 ? 2 : 1), b, 0.06, 0.8, i % 2 ? 0.4 : -0.4, 0.6);
        if (i % 2 === 0) tone(x, { f: kriz ? 82 : 100, to: 42, t: b, d: 0.34, v: kriz ? 0.24 : 0.16 });
      }
    }
    pad(x, [N.D2, N.A2, N.D3, N.Fs3, N.A3, N.E4], FINAL, 60.2 - FINAL, 0.1, { a: 0.1, from: 800, to: 2400 });
    tone(x, { f: 120, to: 38, t: FINAL, d: 2, a: 0.012, v: 0.4, wet: 0.3 });
    [N.D4, N.A4, N.D5, N.Fs5, N.A5].forEach((f, i) => bell(x, f, FINAL + i * 0.06, 0.1, 3.5, i * 0.2 - 0.4, 0.8));
  }],
};

export const SOUND_NAMES`;
s=s.replace(/\};\s*\r?\n\s*export const SOUND_NAMES/,()=>ek).replaceAll("name === 'music'","['music','reel','zemin'].includes(name)");
s=`const KRIZ=${process.argv[2]||34},FINAL=${process.argv[3]||47};\n`+s;fs.writeFileSync('ses.mjs',s);
