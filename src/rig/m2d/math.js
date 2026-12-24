// Renderer-agnostic math. Angles in radians, time in seconds, lengths in
// character units (roughly pixels at reference height 1000) unless noted.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a)));
export const smoothstep = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const smootherstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeOutBack = (t, s = 1.70158) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };
export const easeInOut = (t) => (clamp(t) < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const deg = (d) => (d * Math.PI) / 180;
export const rad2deg = (r) => (r * 180) / Math.PI;

/** Frame-rate independent exponential approach. rate = 1/timeConstant (per sec). */
export const damp = (current, target, rate, dt) => lerp(current, target, 1 - Math.exp(-rate * Math.max(0, dt)));
export function dampAngle(current, target, rate, dt) {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return current + d * (1 - Math.exp(-rate * Math.max(0, dt)));
}

/** Deterministic PRNG (mulberry32) so renders/tests are reproducible. */
export function seededRng(seed = 1) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- 2D affine matrices as [a,b,c,d,e,f]: x' = a*x + c*y + e, y' = b*x + d*y + f
export const matIdentity = () => [1, 0, 0, 1, 0, 0];
export function matMultiply(m, n) { // m ∘ n (apply n first)
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}
export const matApply = (m, p) => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] });
export const matTranslation = (x, y) => [1, 0, 0, 1, x, y];
export function matFromTRS({ x = 0, y = 0, rotation = 0, scaleX = 1, scaleY = 1 } = {}) {
  const c = Math.cos(rotation), s = Math.sin(rotation);
  return [c * scaleX, s * scaleX, -s * scaleY, c * scaleY, x, y];
}
export function matDecompose(m) {
  const scaleX = Math.hypot(m[0], m[1]) * (m[0] * m[3] - m[1] * m[2] < 0 ? -1 : 1);
  const scaleY = Math.hypot(m[2], m[3]);
  return { x: m[4], y: m[5], rotation: Math.atan2(m[1], m[0]), scaleX, scaleY };
}

/** Blend two flat numeric param objects (missing keys treated as 0 / from a). */
export function blendParams(a, b, t, keys = null) {
  const out = {};
  for (const k of keys ?? new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) {
    const va = a?.[k], vb = b?.[k];
    if (typeof va === 'number' || typeof vb === 'number') out[k] = lerp(va ?? 0, vb ?? 0, t);
    else out[k] = t < 0.5 ? va : vb;
  }
  return out;
}
export const scaleParams = (base, target, t) => blendParams(base, target, t);
