// Micro-expression layer: brief brow/eye/mouth flashes (80-500ms) that
// leak the "real" feeling under the performed one — the brow flash of
// anger before the smile, the lip-corner twitch, the eye widen on a
// name-drop. Additive offsets on top of the mood state; never replaces it.
import { clamp, seededRng, smoothstep } from './math.js';

/**
 * Flash definitions: additive deltas at full strength.
 * browAngle/browRaise/eyeOpen/eyeSquint/mouthCorner/headTilt match
 * face.js mood fields; lipPress/cornerTwitch feed the mouth layer.
 */
export const MICRO_EXPRESSIONS = Object.freeze({
  'brow-flash':    { browAngle: 0.28, browRaise: -5, eyeSquint: 0.2, mouthCorner: -0.15, duration: 0.28, mood: 'anger' },
  'brow-raise':    { browAngle: -0.06, browRaise: 9, eyeOpen: 0.12, duration: 0.32, mood: 'shock' },
  'eye-widen':     { eyeOpen: 0.3, pupilScale: -0.18, browRaise: 6, duration: 0.24, mood: 'fear' },
  'eye-narrow':    { eyeSquint: 0.35, eyeOpen: -0.18, browAngle: 0.14, duration: 0.3, mood: 'contempt' },
  'lip-twitch':    { mouthCorner: -0.3, lipPress: 0.3, duration: 0.18, mood: 'disgust' },
  'corner-smirk':  { mouthCorner: 0.38, eyeSquint: 0.12, headTilt: -0.03, duration: 0.4, mood: 'smug' },
  'lip-quiver':    { mouthCorner: -0.35, browAngle: -0.2, browRaise: 4, duration: 0.45, mood: 'sad' },
  'nose-wrinkle':  { browAngle: 0.16, eyeSquint: 0.25, mouthCorner: -0.2, duration: 0.26, mood: 'disgust' },
  'smile-flash':   { mouthCorner: 0.45, eyeSquint: 0.2, browRaise: 3, duration: 0.36, mood: 'joy' },
  'jaw-clench':    { lipPress: 0.55, browAngle: 0.2, eyeSquint: 0.15, duration: 0.42, mood: 'anger' },
  'head-recoil':   { headTilt: -0.06, eyeOpen: 0.15, browRaise: 5, duration: 0.22, mood: 'shock' },
  'gaze-dart':     { eyeOpen: 0.08, browRaise: 4, duration: 0.16, mood: 'worried' },
});
export const MICRO_NAMES = Object.keys(MICRO_EXPRESSIONS);

/** Which flash leaks when a mood first lands (onset micro-expression). */
export const MOOD_ONSET_MICRO = Object.freeze({
  anger: 'brow-flash', shock: 'eye-widen', fear: 'eye-widen', disgust: 'nose-wrinkle',
  sad: 'lip-quiver', joy: 'smile-flash', laugh: 'smile-flash', smug: 'corner-smirk',
  contempt: 'eye-narrow', confused: 'brow-raise', worried: 'gaze-dart', shout: 'jaw-clench',
  love: 'smile-flash', neutral: null,
});

/**
 * Flash envelope: fast attack (~25% of duration), brief peak, decay.
 * Asymmetric on purpose — micros appear faster than they vanish.
 */
export function microEnvelope(elapsed, duration) {
  if (elapsed < 0 || elapsed >= duration) return 0;
  const k = elapsed / duration;
  if (k < 0.25) return smoothstep(k / 0.25);
  if (k < 0.4) return 1;
  return 1 - smoothstep((k - 0.4) / 0.6);
}

const DELTA_KEYS = ['browAngle', 'browRaise', 'eyeOpen', 'eyeSquint', 'pupilScale', 'mouthCorner', 'headTilt', 'lipPress'];

export class MicroExpressionLayer {
  constructor({ seed = 9, spontaneousRate = 0 } = {}) {
    this.rng = seededRng(seed);
    this.active = []; // {name, start, duration, strength}
    this.time = 0;
    this.spontaneousRate = spontaneousRate; // flashes/sec at random (0 = off)
    this.nextSpontaneous = spontaneousRate > 0 ? 2 + this.rng() * 4 : Infinity;
  }
  /** Trigger a flash now (or at absolute time `at`). Strength 0..1. */
  trigger(name, { at = null, strength = 1, duration = null } = {}) {
    const def = MICRO_EXPRESSIONS[name];
    if (!def) throw new Error(`MicroExpressionLayer.trigger: unknown micro "${name}"`);
    this.active.push({
      name, start: at ?? this.time,
      duration: duration ?? def.duration, strength: clamp(strength),
    });
    return this;
  }
  /** Onset flash for a mood change, scaled by intensity. No-op if none. */
  triggerForMood(mood, intensity = 0.85) {
    const name = MOOD_ONSET_MICRO[mood];
    if (name) this.trigger(name, { strength: clamp(0.4 + intensity * 0.6) });
    return this;
  }
  /**
   * Advance and return additive deltas + active flash list.
   * Deltas are summed (flashes can overlap) and clamped to sane ranges.
   */
  step(dt) {
    this.time += Math.max(0, dt);
    if (this.time >= this.nextSpontaneous) {
      const name = MICRO_NAMES[Math.floor(this.rng() * MICRO_NAMES.length)];
      this.trigger(name, { strength: 0.35 + this.rng() * 0.4 });
      this.nextSpontaneous = this.time + (0.6 + this.rng()) / Math.max(0.01, this.spontaneousRate);
    }
    const deltas = Object.fromEntries(DELTA_KEYS.map((k) => [k, 0]));
    const flashes = [];
    this.active = this.active.filter((f) => this.time - f.start < f.duration);
    for (const f of this.active) {
      const amount = microEnvelope(this.time - f.start, f.duration) * f.strength;
      if (amount <= 0) continue;
      const def = MICRO_EXPRESSIONS[f.name];
      for (const k of DELTA_KEYS) if (def[k]) deltas[k] += def[k] * amount;
      flashes.push({ name: f.name, amount });
    }
    deltas.browAngle = clamp(deltas.browAngle, -0.6, 0.6);
    deltas.browRaise = clamp(deltas.browRaise, -14, 16);
    deltas.eyeOpen = clamp(deltas.eyeOpen, -0.4, 0.45);
    deltas.eyeSquint = clamp(deltas.eyeSquint, -0.2, 0.6);
    deltas.mouthCorner = clamp(deltas.mouthCorner, -0.7, 0.7);
    deltas.lipPress = clamp(deltas.lipPress, 0, 0.8);
    return { deltas, flashes, active: flashes.length > 0 };
  }
}

/** Apply micro deltas onto a scaled mood state (returns a new state). */
export function applyMicroToMood(moodState, deltas) {
  if (!deltas) return moodState;
  return {
    ...moodState,
    browAngle: moodState.browAngle + (deltas.browAngle ?? 0),
    browRaise: moodState.browRaise + (deltas.browRaise ?? 0),
    eyeOpen: clamp(moodState.eyeOpen + (deltas.eyeOpen ?? 0), 0.05, 1.45),
    eyeSquint: clamp(moodState.eyeSquint + (deltas.eyeSquint ?? 0), 0, 1),
    pupilScale: clamp(moodState.pupilScale + (deltas.pupilScale ?? 0), 0.3, 1.6),
    mouthCorner: clamp(moodState.mouthCorner + (deltas.mouthCorner ?? 0), -1, 1),
    headTilt: moodState.headTilt + (deltas.headTilt ?? 0),
  };
}
