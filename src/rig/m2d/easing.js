// Anticipation / hold / settle easing library.
//
// Cartoon timing is not "ease in-out": a move winds up opposite its
// direction (anticipation), snaps, HOLDS on the readable pose, then
// overshoots and settles (follow-through). This module is the shared
// vocabulary for gestures, poses, expression builds and prop moves so
// every system times alike. All curves map t in [0,1] -> amount, are
// pure/deterministic, and endpoints are exact (0 at 0, 1 at 1) unless
// documented (anticipation dips below 0, overshoot exceeds 1 mid-way).
import { clamp, lerp } from './math.js';

/** Cubic Bezier easing (CSS timing-function compatible), Newton+bisection solve. */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    x = clamp(x);
    if (x === 0 || x === 1) return x;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-7) return sampleY(t);
      const d = slopeX(t);
      if (Math.abs(d) < 1e-7) break;
      t -= err / d;
    }
    let lo = 0, hi = 1; t = x;
    while (hi - lo > 1e-7) {
      if (sampleX(t) < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
}

const pow = (n) => (t) => Math.pow(clamp(t), n);
const powOut = (n) => (t) => 1 - Math.pow(1 - clamp(t), n);
const powInOut = (n) => (t) => { t = clamp(t); return t < 0.5 ? Math.pow(2, n - 1) * Math.pow(t, n) : 1 - Math.pow(-2 * t + 2, n) / 2; };

/** Named curve library. `back*` overshoots, `elastic*`/`bounce` settle. */
export const EASINGS = Object.freeze({
  linear: (t) => clamp(t),
  hold: (t) => (clamp(t) < 1 ? 0 : 1),               // stepped hold, jump at end
  easeInQuad: pow(2), easeOutQuad: powOut(2), easeInOutQuad: powInOut(2),
  easeInCubic: pow(3), easeOutCubic: powOut(3), easeInOutCubic: powInOut(3),
  easeInQuart: pow(4), easeOutQuart: powOut(4), easeInOutQuart: powInOut(4),
  easeInQuint: pow(5), easeOutQuint: powOut(5), easeInOutQuint: powInOut(5),
  easeInSine: (t) => 1 - Math.cos(clamp(t) * Math.PI / 2),
  easeOutSine: (t) => Math.sin(clamp(t) * Math.PI / 2),
  easeInOutSine: (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2,
  easeInExpo: (t) => (clamp(t) === 0 ? 0 : Math.pow(2, 10 * clamp(t) - 10)),
  easeOutExpo: (t) => (clamp(t) === 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t))),
  easeInCirc: (t) => 1 - Math.sqrt(1 - clamp(t) ** 2),
  easeOutCirc: (t) => Math.sqrt(1 - (clamp(t) - 1) ** 2),
  easeInBack: (t, s = 1.70158) => { t = clamp(t); return (s + 1) * t ** 3 - s * t ** 2; },
  easeOutBack: (t, s = 1.70158) => { t = clamp(t) - 1; return 1 + (s + 1) * t ** 3 + s * t ** 2; },
  easeInOutBack: (t, s = 1.70158) => {
    t = clamp(t); const c = s * 1.525;
    return t < 0.5 ? ((2 * t) ** 2 * ((c + 1) * 2 * t - c)) / 2
      : ((2 * t - 2) ** 2 * ((c + 1) * (2 * t - 2) + c) + 2) / 2;
  },
  easeOutElastic: (t, amplitude = 1, period = 0.32) => {
    t = clamp(t);
    if (t === 0 || t === 1) return t;
    const s = period / (2 * Math.PI) * Math.asin(1 / Math.max(1, amplitude));
    return amplitude * Math.pow(2, -10 * t) * Math.sin((t - s) * 2 * Math.PI / period) + 1;
  },
  easeOutBounce: (t) => {
    t = clamp(t); const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
  // Cartoon snap: most of the travel in the first third, then a long settle.
  snap: (t) => 1 - Math.pow(1 - clamp(t), 5),
  // Slow creep then sudden arrival (dread / realisation beats).
  creep: (t) => Math.pow(clamp(t), 4) * (0.25 + 0.75 * clamp(t)),
});
export const EASING_NAMES = Object.keys(EASINGS);
export function easingByName(name) {
  const fn = EASINGS[name];
  if (!fn) throw new Error(`easingByName: unknown easing "${name}" (have ${EASING_NAMES.join(', ')})`);
  return fn;
}

/**
 * Quantise progress to held drawings: onTwos = new drawing every 2 frames
 * at 24fps, onThrees every 3. `fps` is the export rate; returns stepped t.
 * Holds are where boiling line + blink/gaze read, so timing code asks for
 * this explicitly instead of the renderer silently interpolating.
 */
export function heldProgress(t, { drawingsPerSecond = 12 } = {}) {
  t = clamp(t);
  if (t >= 1) return 1;
  const steps = Math.max(1, Math.round(drawingsPerSecond));
  return Math.floor(t * steps) / steps;
}
export const onTwos = (t) => heldProgress(t, { drawingsPerSecond: 12 });
export const onThrees = (t) => heldProgress(t, { drawingsPerSecond: 8 });

/**
 * The full cartoon move envelope, normalised:
 *   [0, anticipation)        dip to -anticipationAmount (wind-up)
 *   [anticipation, actionEnd) snap through 0 to 1 (+overshoot peak)
 *   [actionEnd, holdEnd)     HOLD at 1 (readable pose; alive-motion runs)
 *   [holdEnd, 1]             settle: decaying wobble back to rest value
 * `rest` is where it settles (0 = return to start, 1 = stay at pose).
 * Returns {amount, phase} — phase names match director gesture phases.
 */
export function anticipationHoldSettle(t, {
  anticipation = 0.18, anticipationAmount = 0.28, actionEnd = 0.42,
  holdEnd = 0.68, overshoot = 0.12, rest = 0, settleCycles = 1.5,
} = {}) {
  t = clamp(t);
  if (t < anticipation) {
    const k = anticipation > 0 ? t / anticipation : 1;
    return { amount: -anticipationAmount * EASINGS.easeInOutSine(k), phase: 'anticipation' };
  }
  if (t < actionEnd) {
    const k = (t - anticipation) / Math.max(1e-9, actionEnd - anticipation);
    const peak = 1 + overshoot;
    return { amount: lerp(-anticipationAmount, peak, EASINGS.easeOutQuart(k)), phase: k < 0.85 ? 'action' : 'apex' };
  }
  if (t < holdEnd) {
    // Overshoot relaxes into the held pose during the first half of the hold.
    const k = (t - actionEnd) / Math.max(1e-9, holdEnd - actionEnd);
    return { amount: lerp(1 + overshoot, 1, EASINGS.easeOutCubic(clamp(k * 2))), phase: 'hold' };
  }
  const k = (t - holdEnd) / Math.max(1e-9, 1 - holdEnd);
  const wobble = Math.sin(k * Math.PI * 2 * settleCycles) * overshoot * 0.6 * (1 - k) ** 2;
  return { amount: lerp(1, rest, EASINGS.easeInOutCubic(k)) + wobble * (rest === 1 ? 0.4 : 1), phase: k < 0.5 ? 'follow-through' : 'settle' };
}

/**
 * Time-based version anchored on an apex (stressed word): anticipation
 * before, apex exactly at apexTime, optional hold, then settle. This is
 * the shape director.gestureEnvelope uses; exported for pose/prop tracks.
 */
export function apexEnvelope(t, apexTime, {
  anticipationMs = 110, anticipationAmount = 0.28, holdMs = 0,
  followThroughMs = 320, overshoot = 0.12, rest = 0,
} = {}) {
  const anti = anticipationMs / 1000, hold = holdMs / 1000, follow = followThroughMs / 1000;
  const dt = t - apexTime;
  if (dt < -anti) return { phase: 'idle', amount: 0 };
  if (dt < 0) {
    const k = (dt + anti) / anti;
    const amount = k < 0.65
      ? -anticipationAmount * EASINGS.easeInOutSine(k / 0.65)
      : lerp(-anticipationAmount, 1, EASINGS.easeOutQuart((k - 0.65) / 0.35));
    return { phase: k < 0.65 ? 'anticipation' : 'action', amount };
  }
  if (dt === 0) return { phase: 'apex', amount: 1 };
  if (dt < hold) return { phase: 'hold', amount: 1 + overshoot * Math.exp(-dt * 18) * Math.sin(Math.min(1, dt / Math.max(hold, 1e-9)) * Math.PI) };
  if (dt < hold + follow) {
    const k = (dt - hold) / follow;
    const amount = lerp(1, rest, EASINGS.easeInOutCubic(k))
      + Math.sin(k * Math.PI * 2) * overshoot * (1 - k) ** 2;
    return { phase: k < 0.4 ? 'follow-through' : 'settle', amount };
  }
  return { phase: 'done', amount: rest };
}

/**
 * Keyframe track with per-segment easing and explicit holds:
 * keys = [{t, value, easing?, hold?}] sorted by t. A key with hold:true
 * keeps its value until the next key (stepped drawing), otherwise the
 * segment eases with the STARTING key's easing (default easeInOutCubic).
 */
export class KeyframeTrack {
  constructor(keys = []) {
    if (!keys.length) throw new Error('KeyframeTrack: at least one key required');
    this.keys = [...keys].sort((a, b) => a.t - b.t)
      .map((k) => ({ t: k.t, value: k.value, easing: k.easing ?? 'easeInOutCubic', hold: Boolean(k.hold) }));
    for (const k of this.keys) easingByName(k.easing); // validate early
  }
  sample(t) {
    const { keys } = this;
    if (t <= keys[0].t) return keys[0].value;
    const last = keys[keys.length - 1];
    if (t >= last.t) return last.value;
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1].t <= t) i++;
    const a = keys[i], b = keys[i + 1];
    if (a.hold) return a.value;
    const k = (t - a.t) / Math.max(1e-9, b.t - a.t);
    return lerp(a.value, b.value, EASINGS[a.easing](k));
  }
  /** Which segment/phase t falls in: 'before' | 'hold' | 'move' | 'after'. */
  phaseAt(t) {
    if (t < this.keys[0].t) return 'before';
    if (t >= this.keys[this.keys.length - 1].t) return 'after';
    let i = 0;
    while (i < this.keys.length - 2 && this.keys[i + 1].t <= t) i++;
    return this.keys[i].hold ? 'hold' : 'move';
  }
}

/** Blend two values through a named easing (pose/mood blends). */
export const easedLerp = (a, b, t, easing = 'easeInOutCubic') => lerp(a, b, easingByName(easing)(t));
