// Pure 2D animation/expression presets — timed channel curves, composable,
// auto-wired to any character. A preset is data: keyframes [u, channels]
// over normalized time u 0..1. Renderers sample channels and apply them as
// deltas over their existing pose; nothing here draws or mutates state.
//
// Channels (defaults): x,y travel (frame units), scaleX,scaleY (1 = rest),
// rot/headTilt (radians), opacity, eyePop, jawDrop, brow (-1..1), blush,
// shake, armRaise, hop. Core cast: full absurd. Adult/politician family:
// absurd channels damped x0.28, travel softened, opacity untouched so
// entrances/exits still read — dignified, never childish.
import { ADULT_DAMP, clamp, smooth, familyOf, dampFor } from "./effects.js";
export { ADULT_DAMP, familyOf, dampFor };
const r4 = (x) => Math.round(x * 10000) / 10000;

export const CHANNELS = Object.freeze({
  x: 0, y: 0, scaleX: 1, scaleY: 1, rot: 0, opacity: 1, eyePop: 0,
  jawDrop: 0, brow: 0, blush: 0, shake: 0, armRaise: 0, headTilt: 0, hop: 0,
});
// How each channel responds to adult damping: "absurd" scales fully by
// damp, "travel" softens to a dignified glide, "keep" is never damped.
const DAMP_MODE = {
  x: "travel", y: "travel", hop: "absurd", scaleX: "absurd", scaleY: "absurd",
  rot: "absurd", headTilt: "absurd", eyePop: "absurd", jawDrop: "absurd",
  brow: "absurd", blush: "absurd", shake: "absurd", armRaise: "absurd",
  opacity: "keep",
};

const P = (category, dur, keys, extra = {}) =>
  Object.freeze({ category, dur, keys: Object.freeze(keys.map(([u, c]) =>
    Object.freeze([u, Object.freeze(c)]))), ...extra });

export const PRESETS = Object.freeze({
  /* ---- Entrances ---- */
  popIn: P("entrance", 0.45, [[0, { scaleX: 0.2, scaleY: 0.2, opacity: 0 }],
    [0.55, { scaleX: 1.18, scaleY: 0.86, opacity: 1 }], [0.78, { scaleX: 0.95, scaleY: 1.08 }],
    [1, { scaleX: 1, scaleY: 1 }]]),
  slideInLeft: P("entrance", 0.5, [[0, { x: -0.85, rot: -0.08, opacity: 0 }],
    [0.7, { x: 0.04, rot: 0.03, opacity: 1 }], [1, { x: 0, rot: 0 }]]),
  slideInRight: P("entrance", 0.5, [[0, { x: 0.85, rot: 0.08, opacity: 0 }],
    [0.7, { x: -0.04, rot: -0.03, opacity: 1 }], [1, { x: 0, rot: 0 }]]),
  dropIn: P("entrance", 0.55, [[0, { y: -0.9, scaleY: 1.25, scaleX: 0.85 }],
    [0.62, { y: 0, scaleY: 0.72, scaleX: 1.22 }], [0.82, { y: -0.06, scaleY: 1.06, scaleX: 0.96 }],
    [1, { y: 0, scaleY: 1, scaleX: 1 }]]),
  spinIn: P("entrance", 0.6, [[0, { rot: -6.28, scaleX: 0.3, scaleY: 0.3, opacity: 0 }],
    [0.75, { rot: 0.25, scaleX: 1.08, scaleY: 1.08, opacity: 1 }], [1, { rot: 0, scaleX: 1, scaleY: 1 }]]),
  zoomSmashIn: P("entrance", 0.4, [[0, { scaleX: 2.6, scaleY: 2.6, opacity: 0 }],
    [0.5, { scaleX: 0.92, scaleY: 0.92, opacity: 1, shake: 0.5 }], [1, { scaleX: 1, scaleY: 1, shake: 0 }]]),
  peekIn: P("entrance", 0.7, [[0, { x: -0.55, headTilt: 0.35 }],
    [0.45, { x: -0.34, headTilt: 0.3, eyePop: 0.4 }], [1, { x: 0, headTilt: 0, eyePop: 0 }]]),
  bounceIn: P("entrance", 0.8, [[0, { y: -0.5, opacity: 0 }], [0.4, { y: 0, scaleY: 0.8, opacity: 1 }],
    [0.58, { y: -0.14, scaleY: 1.08 }], [0.76, { y: 0, scaleY: 0.93 }],
    [0.9, { y: -0.04, scaleY: 1.02 }], [1, { y: 0, scaleY: 1 }]]),
  stretchIn: P("entrance", 0.5, [[0, { scaleY: 0.15, scaleX: 1.5, opacity: 0 }],
    [0.6, { scaleY: 1.22, scaleX: 0.88, opacity: 1 }], [1, { scaleY: 1, scaleX: 1 }]]),

  /* ---- Exits ---- */
  popOut: P("exit", 0.35, [[0, { scaleX: 1, scaleY: 1, opacity: 1 }],
    [0.4, { scaleX: 1.2, scaleY: 0.85, opacity: 1 }], [1, { scaleX: 0.1, scaleY: 0.1, opacity: 0 }]]),
  slideOutLeft: P("exit", 0.45, [[0, { x: 0, opacity: 1 }],
    [0.3, { x: 0.05, rot: 0.04 }], [1, { x: -0.9, rot: -0.1, opacity: 0 }]]),
  slideOutRight: P("exit", 0.45, [[0, { x: 0, opacity: 1 }],
    [0.3, { x: -0.05, rot: -0.04 }], [1, { x: 0.9, rot: 0.1, opacity: 0 }]]),
  shrinkAway: P("exit", 0.6, [[0, { scaleX: 1, scaleY: 1, opacity: 1 }],
    [1, { scaleX: 0.05, scaleY: 0.05, y: 0.18, opacity: 0 }]]),
  spinOut: P("exit", 0.55, [[0, { rot: 0, scaleX: 1, scaleY: 1, opacity: 1 }],
    [1, { rot: 6.28, scaleX: 0.2, scaleY: 0.2, opacity: 0 }]]),
  fallOut: P("exit", 0.6, [[0, { y: 0, rot: 0 }], [0.25, { y: -0.05, rot: 0.06 }],
    [1, { y: 1.0, rot: 0.5, opacity: 0 }]]),
  zoomOut: P("exit", 0.45, [[0, { scaleX: 1, scaleY: 1, opacity: 1 }],
    [1, { scaleX: 3, scaleY: 3, opacity: 0 }]]),
  meltDown: P("exit", 0.8, [[0, { scaleY: 1, scaleX: 1, opacity: 1 }],
    [0.6, { scaleY: 0.45, scaleX: 1.35, y: 0.14, opacity: 1 }],
    [1, { scaleY: 0.08, scaleX: 1.7, y: 0.3, opacity: 0 }]]),

  /* ---- Reactions ---- */
  shockPop: P("reaction", 0.7, [[0, {}], [0.16, { eyePop: 1, jawDrop: 1, scaleY: 1.14, scaleX: 0.92, hop: 0.09, brow: 1 }],
    [0.55, { eyePop: 0.85, jawDrop: 0.8, scaleY: 1.05 }], [1, { eyePop: 0.15, jawDrop: 0.1, scaleY: 1, scaleX: 1, hop: 0, brow: 0.2 }]]),
  jawDropHold: P("reaction", 1.1, [[0, {}], [0.2, { jawDrop: 1, eyePop: 0.6 }],
    [0.8, { jawDrop: 0.95, eyePop: 0.5, headTilt: 0.06 }], [1, { jawDrop: 0.2, eyePop: 0.1 }]]),
  doubleTake: P("reaction", 0.8, [[0, { headTilt: 0 }], [0.22, { headTilt: -0.4, eyePop: 0.3 }],
    [0.42, { headTilt: 0.05 }], [0.6, { headTilt: -0.55, eyePop: 0.9, jawDrop: 0.6 }],
    [1, { headTilt: -0.1, eyePop: 0.4, jawDrop: 0.2 }]]),
  facepalm: P("reaction", 1.0, [[0, {}], [0.3, { armRaise: 1, headTilt: 0.22, brow: -0.4 }],
    [0.75, { armRaise: 1, headTilt: 0.28, shake: 0.12 }], [1, { armRaise: 0.2, headTilt: 0.08, shake: 0 }]]),
  laughShake: P("reaction", 1.2, [[0, {}], [0.15, { shake: 0.7, jawDrop: 0.8, scaleY: 0.94 }],
    [0.5, { shake: 1, jawDrop: 0.9, hop: 0.03 }], [0.85, { shake: 0.5, jawDrop: 0.6 }],
    [1, { shake: 0, jawDrop: 0.15, scaleY: 1, hop: 0 }]]),
  cryWobble: P("reaction", 1.4, [[0, {}], [0.3, { brow: 0.8, jawDrop: 0.35, shake: 0.25, scaleY: 0.96 }],
    [0.7, { brow: 0.9, jawDrop: 0.45, shake: 0.35 }], [1, { brow: 0.5, jawDrop: 0.2, shake: 0.1, scaleY: 1 }]]),
  angrySteam: P("reaction", 1.0, [[0, {}], [0.25, { brow: -1, shake: 0.45, scaleX: 1.06, blush: 0.7 }],
    [0.65, { brow: -1, shake: 0.7, jawDrop: 0.4 }], [1, { brow: -0.6, shake: 0.15, scaleX: 1, blush: 0.3, jawDrop: 0.1 }]]),
  heartEyes: P("reaction", 1.2, [[0, {}], [0.3, { eyePop: 0.7, blush: 1, headTilt: 0.14, scaleY: 1.04 }],
    [0.75, { eyePop: 0.8, blush: 1, hop: 0.025 }], [1, { eyePop: 0.3, blush: 0.6, headTilt: 0.05, hop: 0 }]]),
  dizzyStars: P("reaction", 1.3, [[0, {}], [0.3, { rot: 0.16, headTilt: 0.3, eyePop: 0.3 }],
    [0.6, { rot: -0.16, headTilt: -0.3 }], [0.85, { rot: 0.1, headTilt: 0.18 }],
    [1, { rot: 0, headTilt: 0.05, eyePop: 0.1 }]]),
  nervousSweat: P("reaction", 1.1, [[0, {}], [0.3, { shake: 0.4, brow: 0.7, scaleY: 0.97 }],
    [0.7, { shake: 0.55, brow: 0.8, jawDrop: 0.25 }], [1, { shake: 0.2, brow: 0.4, scaleY: 1 }]]),
  smugNod: P("reaction", 0.9, [[0, {}], [0.3, { headTilt: -0.12, brow: -0.25 }],
    [0.55, { headTilt: 0.08 }], [0.8, { headTilt: -0.1 }], [1, { headTilt: 0, brow: -0.1 }]]),
  eyeRoll: P("reaction", 0.9, [[0, {}], [0.35, { headTilt: 0.18, brow: -0.3 }],
    [0.7, { headTilt: -0.14, brow: 0.2 }], [1, { headTilt: 0, brow: 0 }]]),
  gaspFreeze: P("reaction", 0.9, [[0, {}], [0.12, { eyePop: 0.9, jawDrop: 0.7, scaleY: 1.08 }],
    [0.7, { eyePop: 0.9, jawDrop: 0.7, scaleY: 1.08 }], [1, { eyePop: 0.2, jawDrop: 0.15, scaleY: 1 }]]),
  recoilFlinch: P("reaction", 0.6, [[0, {}], [0.18, { x: -0.09, rot: -0.09, eyePop: 0.6, armRaise: 0.7 }],
    [0.55, { x: -0.05, rot: -0.04 }], [1, { x: 0, rot: 0, eyePop: 0.1, armRaise: 0.1 }]]),
  pointAccuse: P("reaction", 0.9, [[0, {}], [0.22, { armRaise: 1, brow: -0.7, x: 0.04, jawDrop: 0.45 }],
    [0.7, { armRaise: 1, brow: -0.8, shake: 0.18 }], [1, { armRaise: 0.4, brow: -0.3, x: 0, shake: 0 }]]),
  shrug: P("reaction", 0.9, [[0, {}], [0.35, { armRaise: 0.75, headTilt: 0.16, brow: 0.55, scaleY: 0.96 }],
    [0.7, { armRaise: 0.8, headTilt: -0.12, brow: 0.6 }], [1, { armRaise: 0.1, headTilt: 0, brow: 0.1, scaleY: 1 }]]),
  swoon: P("reaction", 1.2, [[0, {}], [0.4, { rot: 0.22, blush: 0.9, eyePop: 0.2, y: 0.05 }],
    [0.75, { rot: 0.3, y: 0.1, scaleY: 0.94 }], [1, { rot: 0.08, y: 0.02, blush: 0.5, scaleY: 1 }]]),
  victoryJump: P("reaction", 0.9, [[0, {}], [0.2, { scaleY: 0.82, scaleX: 1.12 }],
    [0.45, { hop: 0.22, scaleY: 1.15, scaleX: 0.9, armRaise: 1 }],
    [0.72, { hop: 0, scaleY: 0.86, scaleX: 1.1 }], [1, { scaleY: 1, scaleX: 1, armRaise: 0.3 }]]),

  /* ---- Loops (u wraps; first/last keys match for seamless repeat) ---- */
  idleBob: P("loop", 1.6, [[0, { y: 0 }], [0.5, { y: 0.012, scaleY: 0.995 }], [1, { y: 0, scaleY: 1 }]], { loop: true }),
  breathe: P("loop", 2.4, [[0, { scaleX: 1, scaleY: 1 }], [0.45, { scaleX: 1.018, scaleY: 1.012 }],
    [1, { scaleX: 1, scaleY: 1 }]], { loop: true }),
  sway: P("loop", 2.0, [[0, { rot: -0.035, x: -0.012 }], [0.5, { rot: 0.035, x: 0.012 }],
    [1, { rot: -0.035, x: -0.012 }]], { loop: true }),
  tapFoot: P("loop", 0.55, [[0, { y: 0, brow: -0.3 }], [0.5, { y: -0.014, rot: 0.012 }],
    [1, { y: 0, rot: 0, brow: -0.3 }]], { loop: true }),
  thinkTilt: P("loop", 2.2, [[0, { headTilt: 0.1, brow: 0.25 }], [0.5, { headTilt: -0.08, brow: 0.4 }],
    [1, { headTilt: 0.1, brow: 0.25 }]], { loop: true }),
  bounceHappy: P("loop", 0.7, [[0, { hop: 0, scaleY: 0.94, scaleX: 1.05 }],
    [0.45, { hop: 0.07, scaleY: 1.07, scaleX: 0.95 }], [1, { hop: 0, scaleY: 0.94, scaleX: 1.05 }]], { loop: true }),
  shiver: P("loop", 0.4, [[0, { shake: 0.55, scaleY: 0.97 }], [0.5, { shake: 0.75, x: 0.006 }],
    [1, { shake: 0.55, x: 0, scaleY: 0.97 }]], { loop: true }),
  floatDreamy: P("loop", 2.8, [[0, { y: 0, rot: -0.02 }], [0.5, { y: -0.035, rot: 0.025 }],
    [1, { y: 0, rot: -0.02 }]], { loop: true }),
  headBang: P("loop", 0.5, [[0, { headTilt: -0.22, y: -0.01 }], [0.5, { headTilt: 0.28, y: 0.02 }],
    [1, { headTilt: -0.22, y: -0.01 }]], { loop: true }),
  waveLoop: P("loop", 0.8, [[0, { armRaise: 0.9, rot: 0.05 }], [0.5, { armRaise: 1, rot: -0.05 }],
    [1, { armRaise: 0.9, rot: 0.05 }]], { loop: true }),
  typingBob: P("loop", 0.45, [[0, { y: 0, headTilt: 0.06 }], [0.5, { y: 0.01, headTilt: 0.1 }],
    [1, { y: 0, headTilt: 0.06 }]], { loop: true }),
  nervousPace: P("loop", 1.4, [[0, { x: -0.07, rot: -0.03 }], [0.5, { x: 0.07, rot: 0.03 }],
    [1, { x: -0.07, rot: -0.03 }]], { loop: true }),
});

export const PRESET_NAMES = Object.freeze(Object.keys(PRESETS));
export const listPresets = (category) => PRESET_NAMES
  .filter((n) => !category || PRESETS[n].category === category)
  .map((n) => ({ name: n, category: PRESETS[n].category, dur: PRESETS[n].dur,
    loop: !!PRESETS[n].loop }));

/** Structural check; returns list of problems ([] = valid). */
export function validatePreset(name, preset = PRESETS[name]) {
  const problems = [];
  if (!preset) return [`unknown preset: ${name}`];
  let prev = -1;
  for (const [u, ch] of preset.keys) {
    if (u < 0 || u > 1 || u <= prev) problems.push(`${name}: key u ${u} not increasing in 0..1`);
    prev = u;
    for (const k of Object.keys(ch)) if (!(k in CHANNELS)) problems.push(`${name}: bad channel ${k}`);
  }
  if (preset.keys[0][0] !== 0 || preset.keys.at(-1)[0] !== 1)
    problems.push(`${name}: keys must span 0..1`);
  if (!(preset.dur > 0)) problems.push(`${name}: dur must be > 0`);
  return problems;
}

function dampChannel(ch, value, damp) {
  const mode = DAMP_MODE[ch] || "absurd";
  if (mode === "keep" || damp === 1) return value;
  const rest = CHANNELS[ch];
  const factor = mode === "travel" ? 0.45 + 0.55 * damp : damp;
  return rest + (value - rest) * factor;
}

/** Sample one preset at normalized u (loops wrap). Intensity scales absurd
    channels; family damping applies after. Returns full channel set. */
export function samplePreset(name, u, { who, intensity = 1 } = {}) {
  const preset = PRESETS[name];
  if (!preset) throw new Error(`unknown preset: ${name}`);
  const uu = preset.loop ? ((u % 1) + 1) % 1 : clamp(u);
  const keys = preset.keys;
  let i = 1;
  while (i < keys.length - 1 && uu > keys[i][0]) i++;
  const [u0, c0] = keys[i - 1], [u1, c1] = keys[i];
  const k = smooth((uu - u0) / Math.max(1e-6, u1 - u0));
  const damp = dampFor(who), out = {};
  for (const ch of Object.keys(CHANNELS)) {
    const a = c0[ch] ?? CHANNELS[ch], b = c1[ch] ?? CHANNELS[ch];
    let v = a + (b - a) * k;
    if (DAMP_MODE[ch] === "absurd") v = CHANNELS[ch] + (v - CHANNELS[ch]) * clamp(intensity, 0, 1.5);
    out[ch] = r4(dampChannel(ch, v, damp));
  }
  return out;
}

/** Sample by absolute time: preset placed at `at`, optional dur override. */
export function samplePresetAt(name, t, { at = 0, dur, who, intensity = 1 } = {}) {
  const preset = PRESETS[name];
  if (!preset) throw new Error(`unknown preset: ${name}`);
  const d = dur ?? preset.dur;
  if (!preset.loop && (t < at || t > at + d)) return null; // inactive window
  return samplePreset(name, (t - at) / d, { who, intensity });
}

/** Compose placed presets at time t. Additive on delta channels, opacity
    multiplies, scale multiplies around rest. Later entries win ties by
    weight. Entries: {name, at, dur?, weight?, intensity?}. */
export function composePresets(entries = [], t = 0, { who } = {}) {
  const out = { ...CHANNELS };
  let active = 0;
  for (const e of entries) {
    const s = samplePresetAt(e.name, t, { at: e.at ?? 0, dur: e.dur, who,
      intensity: e.intensity ?? 1 });
    if (!s) continue;
    active++;
    const w = clamp(e.weight ?? 1, 0, 2);
    for (const ch of Object.keys(CHANNELS)) {
      if (ch === "opacity") out.opacity *= 1 - (1 - s.opacity) * Math.min(1, w);
      else if (ch === "scaleX" || ch === "scaleY")
        out[ch] *= 1 + (s[ch] - 1) * w;
      else out[ch] += (s[ch] - CHANNELS[ch]) * w;
    }
  }
  for (const ch of Object.keys(out)) out[ch] = r4(out[ch]);
  out.opacity = r4(clamp(out.opacity));
  return { channels: out, active };
}

/** Auto-wire any character (known or brand new): binds family once, returns
    a sampler. No registry — portrait/adult/politician flags => damped. */
export function wireCharacter(who = {}) {
  const family = familyOf(who);
  return { name: who.name || who.side || "character", family,
    damp: dampFor(who),
    sample: (name, u, opts = {}) => samplePreset(name, u, { who, ...opts }),
    compose: (entries, t) => composePresets(entries, t, { who }) };
}

/** Mood -> sensible default reaction preset (director convenience). */
export const MOOD_PRESET = Object.freeze({
  Shocked: "shockPop", Laughing: "laughShake", Angry: "angrySteam",
  Sad: "cryWobble", Nervous: "nervousSweat", Embarrassed: "heartEyes",
  Happy: "bounceHappy", Excited: "victoryJump", Suspicious: "eyeRoll",
  Serious: "smugNod", Neutral: "idleBob",
});
