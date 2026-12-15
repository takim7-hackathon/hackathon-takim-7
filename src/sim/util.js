export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const clamp01 = (v) => clamp(v, 0, 1);
export const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
export const round1 = (v) => Math.round((v + Number.EPSILON) * 10) / 10;
