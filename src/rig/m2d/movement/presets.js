// Movement presets: composed acting beats built from primitives.js, wired to
// director-score inputs (mood, intensity, vocal accent time). Each track's
// offsetMs is relative to the vocal accent (stressed word): negative starts
// anticipation before the accent so the apex lands ON it, per the clip's
// timing law and director.js gestureEnvelope (anticipation 110ms, apex on
// word, follow-through 320ms). Sample with tMs relative to the accent, or
// use presetForBeat() to bind a director beat to absolute time.
import {
  PRIMITIVES, getPrimitive, samplePrimitive, composeChannels, TIMING,
} from './primitives.js';

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
// track: [primitive, offsetMs rel. accent, intensityScale]
const T = (primitive, offsetMs, scale = 1) => ({ primitive, offsetMs, scale });

export const PRESETS = Object.freeze({
  'boast-point': {
    mood: 'joy', role: 'speaker', durationMs: 2400,
    description: 'Excited point-at-partner talk: grin/O mouth cycle, head bob, gaze lock. Boy 0.00-4.58s.',
    tracks: [T('point-jab', -110), T('mouth-grin-stretch', -83), T('gaze-lock', -110),
      T('lean-in', -110, 0.8), T('head-bob-talk', 0), T('mouth-o-pop', 420, 0.9),
      T('brow-raise-pop', 420, 0.7), T('noodle-arm-bend', -110, 0.6)],
  },
  'puff-up-thumbs': {
    mood: 'smug', role: 'speaker', durationMs: 3200,
    description: 'Both thumbs to own chest, chest puff, chin up, smug closed-eye beat. Boy 4.88-6.33s.',
    tracks: [T('anticipation-dip', -220, 0.6), T('thumbs-to-self', -110), T('puff-up', -110),
      T('head-tilt-smug', -83), T('mouth-grin-stretch', -83, 0.9), T('brow-one-up', 0, 0.8),
      T('blink-squeeze', 620, 0.8), T('weight-shift', 0, 0.7)],
  },
  'unimpressed-hold': {
    mood: 'contempt', role: 'listener', durationMs: 6400,
    description: 'Arms crossed, half lids, smirk, slow blink only. Girl 0.00-6.33s: 6.3s freeze vs partner chaos.',
    tracks: [T('arms-crossed-snap', -83), T('lid-half-drop', -83), T('mouth-smirk-slide', -83),
      T('brow-one-up', -83, 0.7), T('gaze-saccade', -83, 0.8), T('blink-slow', 2400),
      T('breath-idle', 0), T('weight-shift', 0, 0.6), T('boil-line', 0)],
  },
  'shock-pop': {
    mood: 'shock', role: 'either', durationMs: 1400,
    description: 'Eye-pop + brow leap + jaw drop + stretch, freeze. Girl snap f157-160, Boy grin pops.',
    tracks: [T('anticipation-dip', -167), T('eye-pop', -42), T('pupil-shrink', -42),
      T('brow-raise-pop', -42), T('jaw-drop', -42), T('stretch-pop', -42),
      T('head-pop-up', -42), T('smear-whip', -42, 0.7), T('freeze-hold', 250, 0.5)],
  },
  'scream-explode': {
    mood: 'shout', role: 'speaker', durationMs: 2600,
    description: 'Full Girl explosion: brow slam, crouch squeeze, 1-frame pop, arms fly up, scream hold + tremble. 6.38-8.00s.',
    tracks: [T('brow-angry-slam', -290), T('mouth-flatline', -250), T('arms-crossed-snap', -290, 0.4),
      T('anticipation-dip', -167, 1.2), T('eye-squint-squeeze', -167),
      T('eye-pop', -42), T('mouth-shout-open', -42), T('arms-fly-up', -42),
      T('stretch-pop', -42), T('smear-whip', -42), T('tremble', 200),
      T('arm-swing-followthrough', 200, 0.8), T('teeth-grit', 1250, 0.7)],
  },
  'recoil': {
    mood: 'fear', role: 'listener', durationMs: 1500,
    description: 'Body/head jerk away, hands guard, freeze stare. Boy recoils left 6.62-8.00s.',
    tracks: [T('recoil-body', -42), T('head-recoil-back', -42), T('eye-pop', -42, 0.8),
      T('palms-push-away', -42, 0.8), T('freeze-hold', 300, 0.6), T('blink-double', 500)],
  },
  'laugh-burst': {
    mood: 'laugh', role: 'speaker', durationMs: 1600,
    description: 'Dip, eye squeeze, grin stretch, squash-bob per syllable. Boy 4.58-4.92s.',
    tracks: [T('anticipation-dip', -167, 0.8), T('eye-squint-squeeze', -83),
      T('mouth-grin-stretch', -83, 1.1), T('laugh-bob', -83), T('landing-squash', 0, 0.8),
      T('head-tilt-curious', 0, 0.5)],
  },
  'angry-point': {
    mood: 'anger', role: 'speaker', durationMs: 2200,
    description: 'Brow slam + stomp lean + point jab + teeth grit. Director anger/shout beats.',
    tracks: [T('brow-angry-slam', -110), T('angry-stomp-lean', -110), T('point-jab', -110, 1.15),
      T('teeth-grit', -42), T('gaze-lock', -110), T('head-bob-talk', 0, 0.7), T('tremble', 300, 0.5)],
  },
  'smug-chin-up': {
    mood: 'smug', role: 'speaker', durationMs: 2400,
    description: 'Chin up, half lids, smirk slide, closed-eye savor. Boy 5.50-5.88s f132-141.',
    tracks: [T('head-tilt-smug', -110), T('lid-half-drop', -83, 0.8), T('mouth-smirk-slide', -83),
      T('puff-up', -110, 0.7), T('blink-squeeze', 500, 0.7), T('brow-one-up', -83)],
  },
  'sad-deflate': {
    mood: 'sad', role: 'either', durationMs: 3000,
    description: 'Slow slump, head drop, brow lift, lip wobble. No pops: sadness builds.',
    tracks: [T('slump-deflate', -300), T('head-drop-sad', -300), T('brow-sad-lift', -300),
      T('mouth-wobble', 200), T('gaze-avert', -200, 0.7), T('breath-idle', 0, 1.3)],
  },
  'confused-head-tilt': {
    mood: 'confused', role: 'listener', durationMs: 2000,
    description: 'Big head tilt, one brow up, O mouth, shrug palms.',
    tracks: [T('head-tilt-curious', -110), T('brow-one-up', -83), T('mouth-o-pop', -42, 0.8),
      T('shrug-palms', -110, 0.8), T('gaze-saccade', -83, 0.6), T('blink-double', 400)],
  },
  'love-eyes': {
    mood: 'love', role: 'either', durationMs: 2400,
    description: 'Pupil dilate, lean in, grin, cheek puff, slow blink.',
    tracks: [T('pupil-dilate', -200), T('lean-in', -200, 0.7), T('mouth-grin-stretch', -110, 0.8),
      T('cheek-puff', -110, 0.6), T('head-tilt-curious', -110, 0.6), T('blink-slow', 700, 0.8)],
  },
  'talk-beat': {
    mood: 'neutral', role: 'speaker', durationMs: 1800,
    description: 'Neutral talk: head bob on accents, open palms, gaze lock, breath.',
    tracks: [T('head-bob-talk', -83, 0.8), T('open-palms-present', -110, 0.8),
      T('gaze-lock', -110, 0.8), T('mouth-o-pop', 0, 0.7), T('breath-idle', 0)],
  },
  'listener-reaction': {
    mood: 'shock', role: 'listener', durationMs: 1600,
    description: 'Trap-line reaction: saccade to speaker, brow pop, double blink, small recoil.',
    tracks: [T('gaze-saccade', -83), T('brow-raise-pop', -42, 0.8), T('blink-double', 120),
      T('recoil-body', -42, 0.5), T('mouth-o-pop', -42, 0.8), T('head-pop-up', -42, 0.6)],
  },
  'freeze-stare': {
    mood: 'neutral', role: 'listener', durationMs: 3000,
    description: 'Deadpan freeze: only boil/breath/blink. Boy profile 7.00-8.00s, comedy counterpoint.',
    tracks: [T('freeze-hold', 0), T('mouth-flatline', -83, 0.8), T('gaze-lock', -83, 0.7),
      T('boil-line', 0), T('breath-idle', 0, 0.7), T('blink-normal', 1400)],
  },
  'double-take': {
    mood: 'shock', role: 'listener', durationMs: 1800,
    description: 'Look, avert, snap back with eye-pop and jaw drop.',
    tracks: [T('gaze-saccade', -400, 0.8), T('gaze-avert', -200, 0.7), T('double-take', -42),
      T('eye-pop', -42, 0.9), T('jaw-drop', -42, 0.8), T('freeze-hold', 400, 0.5)],
  },
  'shrug-whatever': {
    mood: 'contempt', role: 'speaker', durationMs: 2000,
    description: 'Shrug palms + wave-off + gaze avert + smirk: dismissal.',
    tracks: [T('shrug-palms', -110), T('hand-wave-off', 150, 0.8), T('gaze-avert', -83),
      T('mouth-smirk-slide', -83), T('lid-half-drop', -83, 0.7), T('head-tilt-smug', -83, 0.7)],
  },
  'facepalm': {
    mood: 'disgust', role: 'listener', durationMs: 2200,
    description: 'Anticipation raise, palm slap, head drop into hand, hold, slow blink.',
    tracks: [T('anticipation-dip', -167, 0.5), T('facepalm-slap', -83), T('smear-whip', -83, 0.6),
      T('slump-deflate', 0, 0.5), T('blink-slow', 800, 0.8), T('mouth-flatline', -83)],
  },
  'present-evidence': {
    mood: 'joy', role: 'speaker', durationMs: 2200,
    description: 'Open palms present + lean in + grin + brow pop: showing the phone/proof.',
    tracks: [T('open-palms-present', -110), T('lean-in', -110, 0.8), T('mouth-grin-stretch', -83, 0.9),
      T('brow-raise-pop', -42, 0.8), T('gaze-lock', -110), T('head-bob-talk', 0, 0.7)],
  },
  'count-off': {
    mood: 'anger', role: 'speaker', durationMs: 2600,
    description: 'Counting fingers with nod per point, brow locked: listing charges.',
    tracks: [T('counting-fingers', -83), T('head-nod-yes', -83, 0.8), T('brow-angry-slam', -110, 0.7),
      T('gaze-lock', -110), T('mouth-o-pop', 300, 0.6)],
  },
});
export const PRESET_NAMES = Object.keys(PRESETS);
export function getPreset(name) {
  const p = PRESETS[name];
  if (!p) throw new Error(`getPreset: unknown preset "${name}" (have ${PRESET_NAMES.join(', ')})`);
  return p;
}

/** Director mood -> default preset (gesture/pose can override, see below). */
export const MOOD_TO_PRESET = Object.freeze({
  neutral: 'talk-beat', joy: 'boast-point', laugh: 'laugh-burst',
  anger: 'angry-point', shout: 'scream-explode', sad: 'sad-deflate',
  shock: 'shock-pop', fear: 'recoil', disgust: 'facepalm', love: 'love-eyes',
  smug: 'puff-up-thumbs', confused: 'confused-head-tilt',
  worried: 'listener-reaction', contempt: 'unimpressed-hold',
});
export const GESTURE_TO_PRESET = Object.freeze({
  point: 'angry-point', 'thumbs-up': 'puff-up-thumbs', shrug: 'shrug-whatever',
  facepalm: 'facepalm', recoil: 'recoil', count: 'count-off',
  'wave-off': 'shrug-whatever', 'push-away': 'recoil', beckon: 'present-evidence',
  beat: 'talk-beat', 'beat-both': 'present-evidence', chop: 'angry-point',
});

/**
 * Sample a preset at tMs RELATIVE to the vocal accent (0 = stressed word).
 * opts: intensity 0..1 scales every track; family damps rubber channels.
 * Returns {name, tMs, channels, active:[{primitive,phase,amount}]}.
 */
export function samplePreset(name, tMs, { intensity = 1, family = 'core' } = {}) {
  const preset = getPreset(name);
  const samples = [], active = [];
  for (const track of preset.tracks) {
    const local = tMs - track.offsetMs;
    const def = PRIMITIVES[track.primitive];
    if (!def || local < 0) continue;
    // Held/resting tracks keep contributing after duration (pose stays);
    // returning tracks drop out once done so beats can chain cleanly.
    if (local >= def.durationMs && def.rest === 0 && def.repeat <= 1) continue;
    const s = samplePrimitive(track.primitive, Math.min(local, def.durationMs),
      { intensity, family, scale: track.scale });
    samples.push(s);
    active.push({ primitive: track.primitive, phase: s.phase, amount: s.amount });
  }
  return { name, tMs, channels: composeChannels(samples), active };
}

/**
 * Bind a director-score beat to a preset on the absolute clock.
 * beat: {mood, intensity, gesture, pose, stressedWordTime|vocalAccentTime,
 *        start, end, role:'speaker'|'listener', family}
 * Accent defaults to stressed word, else 40% into the beat (director.js).
 * Returns {preset, accentMs, durationMs, sample(tSec) -> samplePreset result}.
 */
export function presetForBeat(beat = {}) {
  const presetName = (Object.hasOwn(PRESETS,beat.preset) && beat.preset) || (beat.gesture && GESTURE_TO_PRESET[beat.gesture])
    || (beat.pose === 'arms-crossed' ? 'unimpressed-hold' : null)
    || MOOD_TO_PRESET[beat.mood] || 'talk-beat';
  const accentSec = beat.vocalAccentTime ?? beat.stressedWordTime
    ?? ((beat.start ?? 0) + ((beat.end ?? (beat.start ?? 0) + 1) - (beat.start ?? 0)) * 0.4);
  const intensity = clamp(beat.intensity ?? beat.emotionIntensity ?? 0.85);
  const family = beat.family ?? 'core';
  return {
    preset: presetName,
    mood: beat.mood ?? getPreset(presetName).mood,
    intensity,
    accentMs: accentSec * 1000,
    durationMs: getPreset(presetName).durationMs,
    timing: TIMING,
    sample: (tSec) => samplePreset(presetName, tSec * 1000 - accentSec * 1000,
      { intensity, family }),
  };
}

/** Validate every preset track references a real primitive (QA / tests). */
export function validatePresets() {
  const errors = [];
  for (const [name, preset] of Object.entries(PRESETS)) {
    if (!preset.tracks.length) errors.push(`${name}: no tracks`);
    for (const track of preset.tracks) {
      try { getPrimitive(track.primitive); }
      catch { errors.push(`${name}: unknown primitive ${track.primitive}`); }
      if (track.offsetMs < -600 || track.offsetMs > preset.durationMs) {
        errors.push(`${name}/${track.primitive}: offset ${track.offsetMs}ms out of range`);
      }
    }
  }
  return { ok: errors.length === 0, errors };
}
