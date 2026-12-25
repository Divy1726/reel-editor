// Hand library + pose library. Poses are parameter sets (joint rotations,
// IK hand targets in torso space, head/torso offsets) shared by every
// character — proportions scale them, no per-character pose code.
// Hand targets: x/y relative to shoulder, in units of arm length (1 = full reach).
import { clamp, lerp, blendParams } from './math.js';

// finger curl 0 straight .. 1 fully curled; thumb separate; spread 0..1.
export const HANDS = Object.freeze({
  relaxed:      { curl: [0.35, 0.4, 0.45, 0.5], thumb: 0.3, spread: 0.25 },
  open:         { curl: [0.05, 0.05, 0.08, 0.1], thumb: 0.05, spread: 0.9 },
  point:        { curl: [0, 0.95, 0.95, 0.95], thumb: 0.7, spread: 0.1 },
  fist:         { curl: [1, 1, 1, 1], thumb: 0.85, spread: 0 },
  'thumbs-up':  { curl: [1, 1, 1, 1], thumb: 0, spread: 0 },
  'phone-grip': { curl: [0.75, 0.8, 0.85, 0.9], thumb: 0.45, spread: 0.15 },
  'phone-grip-2': { curl: [0.7, 0.75, 0.8, 0.85], thumb: 0.35, spread: 0.2 },
  'cup-grip':   { curl: [0.65, 0.7, 0.75, 0.8], thumb: 0.55, spread: 0.2 },
  counting:     { curl: [0, 0, 0.9, 0.9], thumb: 0.9, spread: 0.6 },
  facepalm:     { curl: [0.15, 0.15, 0.2, 0.25], thumb: 0.2, spread: 0.7 },
  wave:         { curl: [0.05, 0.05, 0.08, 0.1], thumb: 0.1, spread: 0.85 },
  shrug:        { curl: [0.1, 0.1, 0.15, 0.2], thumb: 0.15, spread: 0.8 },
});
export const HAND_NAMES = Object.keys(HANDS);
export const handParams = (name) => HANDS[name] ?? HANDS.relaxed;

// Pose fields: handL/handR targets {x,y} (arm-length units from shoulder),
// handShapeL/R, head {tilt,y}, torso {lean,twist}, hipsY, legL/legR swing,
// prop: which prop the right hand holds (phone/coffee/laptop/null).
const P = (o) => ({
  handL: { x: -0.25, y: 0.85 }, handR: { x: 0.25, y: 0.85 },
  handShapeL: 'relaxed', handShapeR: 'relaxed',
  headTilt: 0, headY: 0, torsoLean: 0, torsoTwist: 0, hipsY: 0,
  legSwingL: 0, legSwingR: 0, prop: null, ...o,
});
export const POSES = Object.freeze({
  idle:          P({}),
  talk:          P({ handL: { x: -0.55, y: 0.35 }, handR: { x: 0.6, y: 0.3 }, handShapeL: 'open', handShapeR: 'open', torsoLean: 0.05 }),
  listen:        P({ handL: { x: -0.2, y: 0.8 }, handR: { x: 0.35, y: 0.55 }, headTilt: 0.08, torsoLean: 0.03 }),
  'react-shock': P({ handL: { x: -0.95, y: -0.35 }, handR: { x: 0.95, y: -0.35 }, handShapeL: 'open', handShapeR: 'open', headY: -14, torsoLean: -0.12, hipsY: -10 }),
  'react-laugh': P({ handL: { x: -0.3, y: 0.5 }, handR: { x: 0.3, y: 0.45 }, handShapeL: 'open', handShapeR: 'open', headTilt: -0.14, headY: 8, torsoLean: 0.1, hipsY: 12 }),
  'angry-point': P({ handL: { x: -0.35, y: 0.7 }, handR: { x: 1.0, y: -0.05 }, handShapeL: 'fist', handShapeR: 'point', torsoLean: 0.16, torsoTwist: -0.1, headTilt: 0.05 }),
  // phone-call/coffee-sip hand targets are FALLBACKS only: the renderer
  // solves the real target from pure2d/propContact.js (speaker on ear
  // anchor, mug rim on mouth anchor) so contact is exact per character.
  'phone-call':  P({ handL: { x: -0.2, y: 0.85 }, handR: { x: 0.52, y: -0.62 }, handShapeR: 'phone-grip', headTilt: 0.1, prop: 'phone', propAnchor: 'ear' }),
  'phone-look':  P({ handL: { x: -0.12, y: 0.28 }, handR: { x: 0.12, y: 0.28 }, handShapeL: 'phone-grip-2', handShapeR: 'phone-grip-2', headTilt: 0.02, headY: 16, torsoLean: 0.09, prop: 'phone' }),
  'coffee-hold': P({ handL: { x: -0.25, y: 0.8 }, handR: { x: 0.42, y: 0.42 }, handShapeR: 'cup-grip', prop: 'coffee' }),
  'coffee-sip':  P({ handL: { x: -0.25, y: 0.8 }, handR: { x: 0.3, y: -0.35 }, handShapeR: 'cup-grip', headTilt: -0.12, prop: 'coffee', propAnchor: 'mouth' }),
  hug:           P({ handL: { x: -0.95, y: 0.05 }, handR: { x: 0.95, y: 0.05 }, handShapeL: 'open', handShapeR: 'open', torsoLean: 0.08 }),
  sit:           P({ hipsY: 150, legSwingL: -1.25, legSwingR: -1.25, handL: { x: -0.4, y: 0.55 }, handR: { x: 0.4, y: 0.55 } }),
  lean:          P({ torsoLean: -0.14, torsoTwist: 0.12, handL: { x: -0.5, y: 0.6 }, handR: { x: 0.28, y: 0.75 }, headTilt: -0.08 }),
  'arms-crossed': P({ handL: { x: 0.45, y: 0.3 }, handR: { x: -0.45, y: 0.38 }, handShapeL: 'fist', handShapeR: 'fist', torsoLean: -0.05, headTilt: -0.06 }),
  'hands-on-head': P({ handL: { x: -0.55, y: -0.85 }, handR: { x: 0.55, y: -0.85 }, handShapeL: 'open', handShapeR: 'open', headY: 10, torsoLean: 0.06 }),
  shrug:         P({ handL: { x: -0.85, y: 0.15 }, handR: { x: 0.85, y: 0.15 }, handShapeL: 'shrug', handShapeR: 'shrug', headTilt: 0.12, hipsY: -6 }),
  facepalm:      P({ handL: { x: -0.25, y: 0.8 }, handR: { x: 0.18, y: -0.55 }, handShapeR: 'facepalm', headY: 18, torsoLean: 0.12 }),
  wave:          P({ handL: { x: -0.25, y: 0.85 }, handR: { x: 0.75, y: -0.75 }, handShapeR: 'wave', headTilt: 0.1 }),
  walk:          P({}),   // driven by walkCycle()
  run:           P({ torsoLean: 0.22 }), // driven by walkCycle(phase, {run:true})
});
export const POSE_NAMES = Object.keys(POSES);

/** Blend two poses (targets lerp, shapes switch at midpoint). */
export function blendPoses(a, b, t) {
  const out = blendParams(a, b, t, ['headTilt', 'headY', 'torsoLean', 'torsoTwist', 'hipsY', 'legSwingL', 'legSwingR']);
  out.handL = { x: lerp(a.handL.x, b.handL.x, t), y: lerp(a.handL.y, b.handL.y, t) };
  out.handR = { x: lerp(a.handR.x, b.handR.x, t), y: lerp(a.handR.y, b.handR.y, t) };
  const pick = t < 0.5 ? a : b;
  out.handShapeL = pick.handShapeL; out.handShapeR = pick.handShapeR; out.prop = pick.prop;
  return out;
}

/**
 * 8-frame-style walk/run cycle as continuous params. phase in cycles.
 * Returns a pose: opposite arm/leg swing, bob, forward lean when running.
 */
export function walkCycle(phase, { run = false } = {}) {
  const w = phase * Math.PI * 2;
  const amp = run ? 0.95 : 0.55;
  const swing = Math.sin(w) * amp;
  const bob = -Math.abs(Math.cos(w)) * (run ? 26 : 12);
  return P({
    legSwingL: swing, legSwingR: -swing,
    handL: { x: -0.25, y: 0.85 - Math.sin(w) * (run ? 0.5 : 0.28) },
    handR: { x: 0.25, y: 0.85 + Math.sin(w) * (run ? 0.5 : 0.28) },
    handShapeL: run ? 'fist' : 'relaxed', handShapeR: run ? 'fist' : 'relaxed',
    hipsY: bob, torsoLean: run ? 0.24 : 0.06, headY: bob * 0.4,
  });
}

/** Prop grip definitions: anchor offset in hand space + grip hand shape. */
export const PROPS = Object.freeze({
  // offset = hand->prop-centre fallback; anchored props (phone/coffee)
  // are placed by propContact solver, offset must not override contact.
  phone: { handShape: 'phone-grip', offset: { x: 0, y: -40 }, rotation: -0.12, screen: true, anchor: 'ear' },
  coffee: { handShape: 'cup-grip', offset: { x: 6, y: -26 }, rotation: 0.05, screen: false, anchor: 'mouth' },
  laptop: { handShape: 'open', offset: { x: 0, y: 10 }, rotation: 0, screen: true },
  map: { handShape: 'phone-grip-2', offset: { x: 0, y: -10 }, rotation: 0.08, screen: true },
});
export const clampPoseTarget = (v) => ({ x: clamp(v.x, -1.2, 1.2), y: clamp(v.y, -1.2, 1.2) });
