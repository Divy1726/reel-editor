// Face: moods, brows, eyes, gaze, expression overlays, emotion intensity.
// A mood is a full-body parameter set (face + posture + squash); intensity
// 0..1 scales every layer together from neutral, so "a bit annoyed" and
// "furious" are the same acting, turned up — never different code.
import { clamp, lerp, damp, blendParams, seededRng, smoothstep } from './math.js';
import { EASINGS } from './easing.js';

export const BROW_SHAPES = ['neutral', 'raised', 'angry', 'sad', 'confused', 'one-up', 'flat', 'worried'];
export const EYE_SHAPES = ['open', 'half', 'closed', 'squint', 'wide', 'heart', 'spiral'];

// browAngle: + inner ends down (angry), - inner ends up (sad). browRaise px-ish units.
// eyeOpen 0..1.3, pupilScale, mouthCorner -1..1, lean/slump/puff posture, squashBias.
export const MOODS = Object.freeze({
  neutral:  { browAngle: 0, browRaise: 0, browShape: 'neutral', eyeOpen: 1, eyeSquint: 0, pupilScale: 1, mouthCorner: 0, mouthBias: null, headTilt: 0, lean: 0, slump: 0, puff: 0, squashBias: 0, overlays: [] },
  joy:      { browAngle: -0.08, browRaise: 6, browShape: 'raised', eyeOpen: 0.92, eyeSquint: 0.35, pupilScale: 1.05, mouthCorner: 0.9, mouthBias: 'grin', headTilt: 0.05, lean: 0.04, slump: 0, puff: 0.25, squashBias: 0.04, overlays: ['blush'] },
  laugh:    { browAngle: -0.12, browRaise: 10, browShape: 'raised', eyeOpen: 0.35, eyeSquint: 0.8, pupilScale: 1, mouthCorner: 1, mouthBias: 'grin', headTilt: -0.1, lean: -0.05, slump: 0.1, puff: 0.3, squashBias: 0.09, overlays: ['blush', 'tears'] },
  anger:    { browAngle: 0.55, browRaise: -8, browShape: 'angry', eyeOpen: 0.85, eyeSquint: 0.55, pupilScale: 0.75, mouthCorner: -0.8, mouthBias: 'frown', headTilt: 0.06, lean: 0.16, slump: 0, puff: 0.55, squashBias: -0.05, overlays: ['vein', 'anger-mark'] },
  sad:      { browAngle: -0.45, browRaise: 4, browShape: 'sad', eyeOpen: 0.7, eyeSquint: 0.1, pupilScale: 1.1, mouthCorner: -0.9, mouthBias: 'wobble', headTilt: 0.14, lean: -0.03, slump: 0.75, puff: -0.3, squashBias: -0.08, overlays: ['tears'] },
  shock:    { browAngle: -0.05, browRaise: 20, browShape: 'raised', eyeOpen: 1.3, eyeSquint: 0, pupilScale: 0.55, mouthCorner: -0.1, mouthBias: 'shout', headTilt: -0.08, lean: -0.14, slump: 0, puff: 0.1, squashBias: 0.14, overlays: ['shock-lines', 'sweat'] },
  fear:     { browAngle: -0.35, browRaise: 14, browShape: 'worried', eyeOpen: 1.2, eyeSquint: 0.05, pupilScale: 0.6, mouthCorner: -0.6, mouthBias: 'wobble', headTilt: 0.1, lean: -0.12, slump: 0.35, puff: -0.2, squashBias: -0.1, overlays: ['sweat', 'shadow-face'] },
  disgust:  { browAngle: 0.3, browRaise: -4, browShape: 'flat', eyeOpen: 0.6, eyeSquint: 0.6, pupilScale: 0.85, mouthCorner: -0.7, mouthBias: 'pout', headTilt: -0.12, lean: -0.1, slump: 0.1, puff: 0, squashBias: -0.04, overlays: [] },
  love:     { browAngle: -0.15, browRaise: 8, browShape: 'raised', eyeOpen: 1.05, eyeSquint: 0.15, pupilScale: 1.35, mouthCorner: 0.85, mouthBias: 'grin', headTilt: 0.16, lean: 0.1, slump: 0, puff: 0.2, squashBias: 0.05, overlays: ['heart-eyes', 'blush'] },
  smug:     { browAngle: 0.12, browRaise: 3, browShape: 'one-up', eyeOpen: 0.62, eyeSquint: 0.45, pupilScale: 0.9, mouthCorner: 0.65, mouthBias: 'smirk', headTilt: -0.09, lean: -0.04, slump: 0, puff: 0.45, squashBias: 0.02, overlays: [] },
  confused: { browAngle: 0.18, browRaise: 7, browShape: 'confused', eyeOpen: 0.95, eyeSquint: 0.25, pupilScale: 0.95, mouthCorner: -0.25, mouthBias: 'pout', headTilt: 0.22, lean: 0.02, slump: 0.1, puff: 0, squashBias: 0.01, overlays: ['sweat'] },
  worried:  { browAngle: -0.4, browRaise: 9, browShape: 'worried', eyeOpen: 1.05, eyeSquint: 0.1, pupilScale: 0.9, mouthCorner: -0.55, mouthBias: 'wobble', headTilt: 0.08, lean: 0.05, slump: 0.4, puff: -0.15, squashBias: -0.05, overlays: ['sweat'] },
  shout:    { browAngle: 0.4, browRaise: -6, browShape: 'angry', eyeOpen: 1.1, eyeSquint: 0.3, pupilScale: 0.8, mouthCorner: -0.3, mouthBias: 'shout', headTilt: 0.04, lean: 0.2, slump: 0, puff: 0.6, squashBias: 0.1, overlays: ['vein'] },
  contempt: { browAngle: 0.22, browRaise: 2, browShape: 'one-up', eyeOpen: 0.55, eyeSquint: 0.5, pupilScale: 0.85, mouthCorner: 0.4, mouthBias: 'smirk', headTilt: -0.14, lean: -0.06, slump: 0.05, puff: 0.35, squashBias: 0, overlays: [] },
});
export const MOOD_NAMES = Object.keys(MOODS);

/** Expression overlay FX definitions: which part, min intensity to appear. */
export const OVERLAYS = Object.freeze({
  blush: { part: 'cheekL', minIntensity: 0.25 },
  sweat: { part: 'overlayFx', minIntensity: 0.45 },
  vein: { part: 'overlayFx', minIntensity: 0.55 },
  'anger-mark': { part: 'overlayFx', minIntensity: 0.7 },
  tears: { part: 'overlayFx', minIntensity: 0.6 },
  'shock-lines': { part: 'overlayFx', minIntensity: 0.5 },
  'heart-eyes': { part: 'eyeL', minIntensity: 0.55 },
  'spiral-eyes': { part: 'eyeL', minIntensity: 0.5 },
  'shadow-face': { part: 'head', minIntensity: 0.6 },
});

/**
 * Scale a mood by emotion intensity 0..1 (nonlinear: acting reads early,
 * extremes are reserved). Overlays fade in past their threshold.
 */
export function scaleMood(moodName, intensity = 1) {
  const mood = MOODS[moodName] ?? MOODS.neutral;
  const t = Math.pow(clamp(intensity), 0.8);
  const numeric = blendParams(MOODS.neutral, mood, t,
    ['browAngle', 'browRaise', 'eyeOpen', 'eyeSquint', 'pupilScale', 'mouthCorner', 'headTilt', 'lean', 'slump', 'puff', 'squashBias']);
  return {
    ...numeric,
    mood: MOODS[moodName] ? moodName : 'neutral',
    intensity: clamp(intensity),
    browShape: t < 0.2 ? 'neutral' : mood.browShape,
    mouthBias: t < 0.15 ? null : mood.mouthBias,
    mouthBiasWeight: t * 0.65,
    overlays: (mood.overlays ?? [])
      .map((name) => ({ name, alpha: clamp((intensity - (OVERLAYS[name]?.minIntensity ?? 0.5)) * 2.5) }))
      .filter((o) => o.alpha > 0),
  };
}

/** Blend two already-scaled mood states (expression builds, never instant-swaps). */
export function blendMoodStates(a, b, t) {
  const numeric = blendParams(a, b, t,
    ['browAngle', 'browRaise', 'eyeOpen', 'eyeSquint', 'pupilScale', 'mouthCorner', 'headTilt', 'lean', 'slump', 'puff', 'squashBias', 'intensity', 'mouthBiasWeight']);
  const overlayMap = new Map();
  for (const o of a.overlays ?? []) overlayMap.set(o.name, (1 - t) * o.alpha);
  for (const o of b.overlays ?? []) overlayMap.set(o.name, (overlayMap.get(o.name) ?? 0) + t * o.alpha);
  return {
    ...numeric,
    mood: t < 0.5 ? a.mood : b.mood,
    browShape: t < 0.5 ? a.browShape : b.browShape,
    mouthBias: t < 0.5 ? a.mouthBias : b.mouthBias,
    overlays: [...overlayMap].map(([name, alpha]) => ({ name, alpha: clamp(alpha) })).filter((o) => o.alpha > 0.01),
  };
}

/**
 * Emotion intensity curves: how fast each mood ATTACKS, how long it
 * HOLDS at peak, and how it DECAYS. Shock slams in and fades; sadness
 * seeps in and lingers; smug creeps. attack/decay in seconds to/from
 * peak, overshoot = brief exceed of peak on attack (startle), plateau
 * = fraction of hold spent at full peak before easing to sustain level.
 */
export const EMOTION_CURVES = Object.freeze({
  neutral:  { attack: 0.4,  hold: 0,   decay: 0.5,  overshoot: 0,    sustain: 1,    easing: 'easeInOutSine' },
  joy:      { attack: 0.32, hold: 0.4, decay: 0.8,  overshoot: 0.08, sustain: 0.85, easing: 'easeOutBack' },
  laugh:    { attack: 0.18, hold: 0.25, decay: 0.7, overshoot: 0.15, sustain: 0.7,  easing: 'easeOutBack' },
  anger:    { attack: 0.28, hold: 0.8, decay: 1.4,  overshoot: 0.1,  sustain: 0.9,  easing: 'snap' },
  sad:      { attack: 0.9,  hold: 1.2, decay: 2.2,  overshoot: 0,    sustain: 0.95, easing: 'creep' },
  shock:    { attack: 0.07, hold: 0.18, decay: 0.55, overshoot: 0.22, sustain: 0.45, easing: 'snap' },
  fear:     { attack: 0.16, hold: 0.5, decay: 1.1,  overshoot: 0.12, sustain: 0.8,  easing: 'easeOutQuart' },
  disgust:  { attack: 0.22, hold: 0.35, decay: 0.9, overshoot: 0.05, sustain: 0.75, easing: 'easeOutCubic' },
  love:     { attack: 0.55, hold: 0.9, decay: 1.6,  overshoot: 0.04, sustain: 0.92, easing: 'easeInOutSine' },
  smug:     { attack: 0.6,  hold: 0.8, decay: 1.2,  overshoot: 0,    sustain: 0.95, easing: 'creep' },
  confused: { attack: 0.38, hold: 0.5, decay: 0.9,  overshoot: 0.03, sustain: 0.85, easing: 'easeInOutCubic' },
  worried:  { attack: 0.5,  hold: 0.7, decay: 1.5,  overshoot: 0,    sustain: 0.9,  easing: 'easeInOutSine' },
  shout:    { attack: 0.1,  hold: 0.2, decay: 0.6,  overshoot: 0.18, sustain: 0.6,  easing: 'snap' },
  contempt: { attack: 0.45, hold: 0.9, decay: 1.3,  overshoot: 0,    sustain: 0.95, easing: 'creep' },
});
export const emotionCurveFor = (mood) => EMOTION_CURVES[mood] ?? EMOTION_CURVES.neutral;

/**
 * Intensity multiplier (0..~1.2) at `elapsed` seconds after a mood onset
 * with the given peak intensity. Phases: attack -> hold(peak->sustain)
 * -> decay. After attack+hold+decay the mood has fully decayed to 0 —
 * callers that want it to persist re-trigger / use sustainIntensityAt.
 */
export function emotionIntensityAt(mood, elapsed, peak = 1) {
  const c = emotionCurveFor(mood);
  if (elapsed <= 0) return { intensity: 0, phase: 'attack' };
  if (elapsed < c.attack) {
    const k = elapsed / c.attack;
    const e = (EASINGS[c.easing] ?? EASINGS.easeOutCubic)(k);
    // Overshoot blooms late in the attack, gone by peak.
    const over = c.overshoot * Math.sin(clamp(k) * Math.PI) * k;
    return { intensity: clamp(peak * (e + over), 0, 1.25), phase: 'attack' };
  }
  const afterAttack = elapsed - c.attack;
  if (afterAttack < c.hold) {
    const k = c.hold > 0 ? afterAttack / c.hold : 1;
    return { intensity: peak * lerp(1, c.sustain, smoothstep(k)), phase: 'hold' };
  }
  const afterHold = afterAttack - c.hold;
  if (afterHold < c.decay) {
    const k = afterHold / c.decay;
    return { intensity: peak * c.sustain * (1 - EASINGS.easeInOutSine(k)), phase: 'decay' };
  }
  return { intensity: 0, phase: 'done' };
}

/**
 * Attack-only shaping for a persistent mood change (engine setMood /
 * director beat build): progress 0..1 -> shaped progress using the
 * mood's attack easing + overshoot, so shock snaps and sad seeps even
 * when the nominal build duration is the same.
 */
export function emotionAttackShape(mood, progress) {
  const c = emotionCurveFor(mood);
  const k = clamp(progress);
  const e = (EASINGS[c.easing] ?? EASINGS.easeOutCubic)(k);
  const over = c.overshoot * 0.6 * Math.sin(k * Math.PI) * k * (1 - k) * 4 * 0.25;
  return clamp(e + over, 0, 1.15);
}

/**
 * Gaze: pupil offset toward a world target, with saccade-fast eyes and a
 * slower head follow (beat offset per layer: eyes first, then head, then body).
 * Named targets resolve relative to the character: partner/phone/evidence/camera/away.
 */
export const GAZE_TARGETS = Object.freeze({
  camera: { x: 0, y: 0.05 }, partner: { x: 0.75, y: 0.05 }, partnerLeft: { x: -0.75, y: 0.05 },
  phone: { x: 0.15, y: 0.85 }, evidence: { x: -0.4, y: 0.55 }, away: { x: -0.9, y: -0.25 },
  down: { x: 0, y: 0.9 }, up: { x: 0, y: -0.8 },
});
export function gazeOffsetFor(target, eyeTravel = 1) {
  const v = typeof target === 'string' ? (GAZE_TARGETS[target] ?? GAZE_TARGETS.camera) : target;
  const len = Math.hypot(v.x, v.y) || 1;
  const m = Math.min(1, len);
  return { x: (v.x / len) * m * eyeTravel, y: (v.y / len) * m * eyeTravel };
}
/**
 * Saccade main sequence: bigger eye jumps take longer and peak faster.
 * amplitude in pupil-travel units (1 = full travel). Returns duration s.
 */
export function saccadeDuration(amplitude) {
  return clamp(0.028 + Math.abs(amplitude) * 0.045, 0.028, 0.09);
}

export class GazeController {
  /**
   * Ballistic saccades (eyes jump, never glide), then fixation: micro-
   * saccades + slow drift + tremor keep the pupil alive on a held gaze.
   * Head follows later and less (eyes first, head, then body).
   * Deterministic with a seed. Options: fixation (micro-motion amount),
   * microSaccadeRate (per second), headGain.
   */
  constructor({ seed = 5, fixation = 1, microSaccadeRate = 1.4, headGain = 0.55 } = {}) {
    this.pupil = { x: 0, y: 0 }; this.head = { x: 0, y: 0 }; this.target = 'camera';
    this.rng = seededRng(seed);
    this.fixation = fixation; this.microSaccadeRate = microSaccadeRate; this.headGain = headGain;
    this.time = 0;
    this.saccade = null; // {from, to, start, duration}
    this.fixationPoint = { x: 0, y: 0 };
    this.microOffset = { x: 0, y: 0 };
    this.nextMicro = 0.4 + this.rng() * 0.8;
    this.driftPhase = this.rng() * Math.PI * 2;
    this.saccadeCount = 0; this.microSaccadeCount = 0;
  }
  setTarget(target) {
    const goal = gazeOffsetFor(target);
    const dist = Math.hypot(goal.x - this.fixationPoint.x, goal.y - this.fixationPoint.y);
    this.target = target;
    if (dist > 0.04) { // a real jump, not a re-assert of the same target
      this.saccade = {
        from: { ...this.pupil }, to: goal,
        start: this.time, duration: saccadeDuration(dist), amplitude: dist,
      };
      this.fixationPoint = goal;
      this.saccadeCount++;
      this.nextMicro = this.time + 0.35 + this.rng() * 0.7;
    }
    return this;
  }
  step(dt) {
    dt = Math.max(0, dt);
    this.time += dt;
    let mode = 'fixation';
    if (this.saccade) {
      const k = clamp((this.time - this.saccade.start) / this.saccade.duration);
      // Ballistic profile: fast launch, hard landing, tiny overshoot settle.
      const e = EASINGS.easeOutQuart(k);
      this.pupil.x = lerp(this.saccade.from.x, this.saccade.to.x, e);
      this.pupil.y = lerp(this.saccade.from.y, this.saccade.to.y, e);
      mode = 'saccade';
      if (k >= 1) this.saccade = null;
    } else {
      // Fixation micro-saccades: small corrective jumps around the point.
      if (this.time >= this.nextMicro && this.fixation > 0) {
        const amp = (0.006 + this.rng() * 0.013) * this.fixation;
        const ang = this.rng() * Math.PI * 2;
        this.microOffset = { x: Math.cos(ang) * amp, y: Math.sin(ang) * amp * 0.7 };
        this.microSaccadeCount++;
        this.nextMicro = this.time + (0.5 + this.rng()) / Math.max(0.1, this.microSaccadeRate);
      }
      // Slow drift + tremor between micro-saccades (bounded, sub-visible).
      const drift = 0.006 * this.fixation;
      const dx = Math.sin(this.time * 1.7 + this.driftPhase) * drift;
      const dy = Math.cos(this.time * 1.3 + this.driftPhase * 1.6) * drift * 0.7;
      const goalX = this.fixationPoint.x + this.microOffset.x + dx;
      const goalY = this.fixationPoint.y + this.microOffset.y + dy;
      this.pupil.x = damp(this.pupil.x, goalX, 30, dt);
      this.pupil.y = damp(this.pupil.y, goalY, 30, dt);
    }
    const goal = gazeOffsetFor(this.target);
    this.head.x = damp(this.head.x, goal.x * this.headGain, 5.5, dt);
    this.head.y = damp(this.head.y, goal.y * this.headGain * 0.73, 5.5, dt);
    return {
      pupil: { ...this.pupil }, head: { ...this.head }, target: this.target,
      mode, saccadeCount: this.saccadeCount, microSaccadeCount: this.microSaccadeCount,
      fixationPoint: { ...this.fixationPoint },
    };
  }
}

/** Eyebrow transform params for a scaled mood state (per side, mirrored). */
export function browParams(state, side = 'L') {
  const mirror = side === 'L' ? 1 : -1;
  const oneUp = state.browShape === 'one-up' && side === 'R' ? -14 : 0;
  const confused = state.browShape === 'confused' && side === 'L' ? -10 : 0;
  return {
    rotation: state.browAngle * mirror,
    y: -state.browRaise + oneUp + confused,
    shape: state.browShape,
  };
}

/** Eye state for a scaled mood + blink amount (0 open .. 1 shut). */
export function eyeParams(state, blink = 0, gaze = { x: 0, y: 0 }) {
  const open = clamp(state.eyeOpen * (1 - clamp(blink)) * (1 - state.eyeSquint * 0.45), 0, 1.3);
  const shape = blink > 0.85 ? 'closed'
    : state.overlays?.some((o) => o.name === 'heart-eyes' && o.alpha > 0.4) ? 'heart'
    : open > 1.12 ? 'wide' : state.eyeSquint > 0.45 ? 'squint' : open < 0.55 ? 'half' : 'open';
  return { open, shape, pupilScale: state.pupilScale, pupilX: gaze.x, pupilY: gaze.y };
}
export { lerp };
