// Alive-motion: breath, blink patterns, weight shift, micro head tilt,
// boiling line. A character must never be frozen: these layers run under
// every pose, so no hold exceeds the 3s frozen-pose QA gate.
import { clamp, seededRng, smoothstep } from './math.js';

/**
 * Blink patterns (close/hold/open in seconds). Acting reads in blinks:
 *  normal  — everyday blink, faster close than open (real eyelid timing)
 *  double  — two blinks ~320ms apart: surprise / processing / flirt
 *  slow    — heavy-lidded slow blink: contempt, sleepy, unimpressed
 *  squeeze — hard shut + hold: laugh, pain, emphasis on a beat
 *  flutter — 3 quick partial blinks: tears / panic / dust
 */
export const BLINK_PATTERNS = Object.freeze({
  normal:  { close: 0.07, hold: 0.05, open: 0.11, depth: 1, repeats: 1, gap: 0 },
  double:  { close: 0.06, hold: 0.04, open: 0.09, depth: 1, repeats: 2, gap: 0.13 },
  slow:    { close: 0.22, hold: 0.18, open: 0.3, depth: 1, repeats: 1, gap: 0 },
  squeeze: { close: 0.05, hold: 0.16, open: 0.14, depth: 1, repeats: 1, gap: 0 },
  flutter: { close: 0.045, hold: 0.02, open: 0.06, depth: 0.75, repeats: 3, gap: 0.05 },
});
export const BLINK_PATTERN_NAMES = Object.keys(BLINK_PATTERNS);

/** Blink amount 0..1 at `elapsed` seconds into a pattern. Pure function. */
export function blinkEnvelope(elapsed, pattern = 'normal') {
  const p = BLINK_PATTERNS[pattern] ?? BLINK_PATTERNS.normal;
  const cycle = p.close + p.hold + p.open;
  if (elapsed < 0) return { amount: 0, phase: 'idle', done: false };
  const total = cycle * p.repeats + p.gap * (p.repeats - 1);
  if (elapsed >= total) return { amount: 0, phase: 'done', done: true };
  const inCycle = elapsed % (cycle + p.gap);
  if (inCycle >= cycle) return { amount: 0, phase: 'gap', done: false };
  let amount, phase;
  if (inCycle < p.close) { amount = smoothstep(inCycle / p.close); phase = 'closing'; }
  else if (inCycle < p.close + p.hold) { amount = 1; phase = 'closed'; }
  else { amount = 1 - smoothstep((inCycle - p.close - p.hold) / p.open); phase = 'opening'; }
  return { amount: clamp(amount * p.depth), phase, done: false };
}
export const blinkDuration = (pattern = 'normal') => {
  const p = BLINK_PATTERNS[pattern] ?? BLINK_PATTERNS.normal;
  return (p.close + p.hold + p.open) * p.repeats + p.gap * (p.repeats - 1);
};

export class AliveMotion {
  constructor({ seed = 7, breathRate = 0.24, blinkMin = 2.2, blinkMax = 5.5, doubleBlinkChance = 0.18, slowBlinkChance = 0.06 } = {}) {
    this.rng = seededRng(seed);
    this.breathRate = breathRate; // breaths per second (~14/min)
    this.blinkMin = blinkMin; this.blinkMax = blinkMax;
    this.doubleBlinkChance = doubleBlinkChance;
    this.slowBlinkChance = slowBlinkChance;
    this.phase = this.rng() * Math.PI * 2;
    this.nextBlink = 0.8 + this.rng() * 2;
    this.blinkStart = -10;
    this.blinkPattern = 'normal';
    this.beatBlinks = []; // scheduled blink-on-beat times [{time, pattern}]
    this.sighAt = 9 + this.rng() * 14; // occasional deeper breath
  }
  /** Force a blink now (pause >250ms, reaction beat). Pattern optional. */
  blinkNow(t, pattern = 'normal') {
    this.blinkStart = t;
    this.blinkPattern = BLINK_PATTERNS[pattern] ? pattern : 'normal';
    this.nextBlink = t + this.blinkMin + this.rng() * (this.blinkMax - this.blinkMin);
    return this;
  }
  /**
   * Blink ON the beat: schedule blinks so the eyes are fully closed at
   * each beat time (stressed word / cut point / punchline) — the classic
   * editor's blink. Lead = close duration, so closure lands on the beat.
   */
  scheduleBeatBlinks(beatTimes, pattern = 'normal') {
    const lead = (BLINK_PATTERNS[pattern] ?? BLINK_PATTERNS.normal).close;
    for (const time of beatTimes) this.beatBlinks.push({ time: time - lead, pattern });
    this.beatBlinks.sort((a, b) => a.time - b.time);
    return this;
  }
  _startBlink(t, pattern) {
    this.blinkStart = t;
    this.blinkPattern = pattern;
    this.nextBlink = t + this.blinkMin + this.rng() * (this.blinkMax - this.blinkMin);
  }

  update(t) {
    // Beat blinks pre-empt the ambient schedule.
    while (this.beatBlinks.length && t >= this.beatBlinks[0].time) {
      const b = this.beatBlinks.shift();
      this._startBlink(Math.max(b.time, t - 0.001), b.pattern);
    }
    if (t >= this.nextBlink) {
      const roll = this.rng();
      const pattern = roll < this.doubleBlinkChance ? 'double'
        : roll < this.doubleBlinkChance + this.slowBlinkChance ? 'slow' : 'normal';
      this._startBlink(t, pattern);
    }
    const blinkState = blinkEnvelope(t - this.blinkStart, this.blinkPattern);

    // Breath with asymmetric inhale/exhale (inhale ~40% of cycle) + sighs.
    const cycle = (t * this.breathRate + this.phase / (Math.PI * 2)) % 1;
    const inhale = cycle < 0.4
      ? Math.sin((cycle / 0.4) * Math.PI / 2)
      : Math.cos(((cycle - 0.4) / 0.6) * Math.PI / 2);
    let breath = inhale * 2 - 1; // -1 exhale .. 1 inhale
    let sigh = 0;
    if (t >= this.sighAt) {
      const st = (t - this.sighAt) / 1.6;
      if (st < 1) sigh = Math.sin(st * Math.PI);
      else this.sighAt = t + 11 + this.rng() * 16;
    }
    breath = clamp(breath + sigh * 0.45, -1.25, 1.25);
    const breathPhase = t * this.breathRate * Math.PI * 2 + this.phase;
    const weightShift = Math.sin(t * 0.37 + this.phase * 1.7) * 0.6
      + Math.sin(t * 0.113 + this.phase) * 0.4; // slow sway, never periodic-looking
    return {
      breath,
      sigh,
      chestScale: 1 + breath * 0.018,
      shoulderY: -breath * 3.2 - sigh * 2,
      headBobY: Math.sin(breathPhase - 0.6) * 2.4 - sigh * 3,
      blink: blinkState.amount,
      blinkPattern: this.blinkPattern,
      blinkPhase: blinkState.phase,
      weightShift, // -1..1
      hipX: weightShift * 7,
      hipTilt: weightShift * 0.022,
      headTilt: Math.sin(t * 0.29 + this.phase * 2.3) * 0.018 + weightShift * 0.012,
      // Boiling line: outline wobble redrawn ~8fps on holds (see render.js
      // for the full pass spec; this scalar is the legacy summary).
      boil: Math.sin(Math.floor(t * 8) * 12.9898 + this.phase) * 0.9,
      boilPhase: Math.floor(t * 8),
    };
  }
}

/** Movement magnitude between two alive/pose snapshots (for frozen-pose QA). */
export function motionDelta(a, b) {
  if (!a || !b) return Infinity;
  let sum = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (typeof a[k] === 'number' && typeof b[k] === 'number') sum += Math.abs(a[k] - b[k]);
  }
  return sum;
}
