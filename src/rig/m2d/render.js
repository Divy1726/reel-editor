// Render-pass spec: boiling line, paper grain, line wobble.
//
// The reference look is hand-drawn: outlines are re-drawn every few
// frames so they "boil" on holds, fills sit on paper grain, and line
// weight wobbles along the stroke. This module emits deterministic
// parameters per part/frame; renderers (Pixi filters, canvas, SVG
// displacement, headless export) consume the same spec so preview =
// export. Nothing here draws — it is the contract for those who do.
import { clamp, lerp } from './math.js';

/** Deterministic integer hash -> [0,1). Stable across runs/platforms. */
export function hash01(...ints) {
  let h = 2166136261 >>> 0;
  for (const v of ints) {
    h ^= (v | 0) & 0xffffffff;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
  }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const partSeed = (id) => {
  let s = 0;
  for (let i = 0; i < String(id).length; i++) s = (Math.imul(s, 31) + String(id).charCodeAt(i)) | 0;
  return s;
};

/** Smooth value noise in [-1,1] over (x, y, seed) — grain/wobble fields. */
export function valueNoise2D(x, y, seed = 1) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const fade = (t) => t * t * (3 - 2 * t);
  const corner = (cx, cy) => hash01(cx, cy, seed) * 2 - 1;
  return lerp(
    lerp(corner(xi, yi), corner(xi + 1, yi), fade(xf)),
    lerp(corner(xi, yi + 1), corner(xi + 1, yi + 1), fade(xf)),
    fade(yf),
  );
}

export const BOIL_DEFAULTS = Object.freeze({
  fps: 8,               // outline redraws per second on a hold (on threes @24)
  amplitude: 1.6,       // max outline displacement, character units (~px@1000)
  rotationAmplitude: 0.004, // rad of whole-part rotational boil
  lineWidthVariation: 0.14, // ± fraction of outline width per redraw
  cycleLength: 3,       // classic 3-drawing boil cycle before repeating
  holdBoost: 1.35,      // boil reads most on holds: amplify there
  motionDamp: 0.35,     // fast motion: boil nearly vanishes (smear takes over)
  seed: 17,
});

/**
 * Boiling-line offset for one part at time t. The drawing index steps at
 * boil fps and cycles; each part has its own phase so the whole figure
 * never boils in lockstep. `motion` 0..1 (part speed normalised) damps
 * the boil; `holding` boosts it. Returns displacement + line-width scale
 * for the renderer to apply to the OUTLINE pass (not the fill transform,
 * so identity/silhouette never drift).
 */
export function boilOffset(partId, t, { motion = 0, holding = false, ...overrides } = {}) {
  const o = { ...BOIL_DEFAULTS, ...overrides };
  const drawing = Math.floor(t * o.fps);
  const cyclePos = ((drawing % o.cycleLength) + o.cycleLength) % o.cycleLength;
  const seed = partSeed(partId) + o.seed * 7919;
  const dampFactor = lerp(1, o.motionDamp, clamp(motion)) * (holding ? o.holdBoost : 1);
  const amp = o.amplitude * dampFactor;
  return {
    drawing, cyclePos,
    x: (hash01(seed, cyclePos, 1) * 2 - 1) * amp,
    y: (hash01(seed, cyclePos, 2) * 2 - 1) * amp,
    rotation: (hash01(seed, cyclePos, 3) * 2 - 1) * o.rotationAmplitude * dampFactor,
    lineWidthScale: 1 + (hash01(seed, cyclePos, 4) * 2 - 1) * o.lineWidthVariation * dampFactor,
    amplitude: amp,
  };
}

/** Boil pass for a whole rig state: {partId: boilOffset} + pass metadata. */
export function boilLinePass(partIds, t, { motionByPart = {}, holding = false, ...overrides } = {}) {
  const parts = {};
  for (const id of partIds) {
    parts[id] = boilOffset(id, t, { motion: motionByPart[id] ?? 0, holding, ...overrides });
  }
  return {
    type: 'boiling-line',
    fps: overrides.fps ?? BOIL_DEFAULTS.fps,
    drawing: Math.floor(t * (overrides.fps ?? BOIL_DEFAULTS.fps)),
    applyTo: 'outline', // displacement filter / redrawn stroke, never fill
    parts,
  };
}

export const GRAIN_DEFAULTS = Object.freeze({
  scale: 2.2,          // grain cell size in output px (1080-wide export)
  contrast: 0.16,      // ± luminance modulation at full strength
  density: 0.85,       // fraction of cells carrying visible grain
  octaves: 2,          // fbm layers: fine tooth + broad paper blotch
  blotchScale: 90,     // broad unevenness cell size px
  blotchContrast: 0.05,
  blend: 'overlay',    // overlay | multiply | soft-light
  animated: false,     // paper is static; only line boils (true = film grain)
  seed: 23,
});

/**
 * Paper-grain pass spec + a sampler renderers/tests can evaluate:
 * sample(x,y) -> luminance multiplier around 1. Static by default
 * (paper doesn't move; animated grain reads as video noise, not paper).
 */
export function paperGrainPass(overrides = {}) {
  const o = { ...GRAIN_DEFAULTS, ...overrides };
  const sample = (x, y, t = 0) => {
    const tt = o.animated ? Math.floor(t * 12) * 131 : 0;
    let v = valueNoise2D(x / o.scale, y / o.scale, o.seed + tt);
    if (o.octaves > 1) v = v * 0.7 + valueNoise2D(x / (o.scale * 2.7), y / (o.scale * 2.7), o.seed + 5 + tt) * 0.3;
    const gate = hash01(Math.floor(x / o.scale), Math.floor(y / o.scale), o.seed + 9) < o.density ? 1 : 0.25;
    const blotch = valueNoise2D(x / o.blotchScale, y / o.blotchScale, o.seed + 21);
    return 1 + v * o.contrast * gate + blotch * o.blotchContrast;
  };
  return { type: 'paper-grain', ...o, sample };
}

export const WOBBLE_DEFAULTS = Object.freeze({
  amplitude: 1.1,       // outline path displacement, character units
  frequency: 0.045,     // wobble cycles per character unit along the path
  lineWidthBase: 7,     // outline width at reference height 1000
  lineWidthVariation: 0.22, // hand-inked taper: ±22% along a stroke
  taperEnds: true,      // strokes taper where the pen lifts
  celShadowOffset: { x: 6, y: 8 }, // hard-edge cel shadow displacement
  celShadowAlpha: 0.16,
  hatchSpacing: 14,     // hatch-mark spacing in shadow areas
  hatchAngle: -0.6,     // rad
  seed: 31,
});

/**
 * Line-wobble parameters + sampler: wobbleAt(distanceAlongPath, partId)
 * -> {displacement, lineWidthScale}. Deterministic per part so a held
 * drawing wobbles identically until the next boil redraw (pass the boil
 * drawing index as `redraw` to re-roll the wobble with the boil).
 */
export function lineWobblePass(overrides = {}) {
  const o = { ...WOBBLE_DEFAULTS, ...overrides };
  const wobbleAt = (distance, partId = 'head', redraw = 0) => {
    const seed = partSeed(partId) + o.seed * 104729 + redraw * 1299709;
    const n = valueNoise2D(distance * o.frequency, seed % 997, seed);
    const n2 = valueNoise2D(distance * o.frequency * 2.3 + 40, seed % 991, seed + 3);
    return {
      displacement: (n * 0.75 + n2 * 0.25) * o.amplitude,
      lineWidthScale: 1 + n2 * o.lineWidthVariation,
      lineWidth: o.lineWidthBase * (1 + n2 * o.lineWidthVariation),
    };
  };
  return { type: 'line-wobble', ...o, wobbleAt };
}

/**
 * Combined render spec for one frame of one character. Mood/intensity
 * and motion modulate the passes: shock/anger boil harder and ink
 * heavier; fast action damps boil and raises smear instead (springs.js).
 */
export function renderPassSpec({ partIds = [], time = 0, mood = 'neutral', intensity = 0.5, motion = 0, holding = false, seed = 17 } = {}) {
  const heat = { shock: 1.5, anger: 1.35, shout: 1.4, fear: 1.25, laugh: 1.2, sad: 0.75, love: 0.9 }[mood] ?? 1;
  const boilAmp = BOIL_DEFAULTS.amplitude * heat * (0.8 + clamp(intensity) * 0.45);
  const boil = boilLinePass(partIds, time, { motionByPart: Object.fromEntries(partIds.map((id) => [id, motion])), holding, amplitude: boilAmp, seed });
  const grain = paperGrainPass({ seed: seed + 6, contrast: GRAIN_DEFAULTS.contrast * (0.85 + clamp(intensity) * 0.3) });
  const wobble = lineWobblePass({ seed: seed + 14, lineWidthBase: WOBBLE_DEFAULTS.lineWidthBase * (0.9 + heat * 0.15) });
  return {
    time, mood, intensity: clamp(intensity), holding,
    boil, grain: { ...grain, sample: undefined }, wobble: { ...wobble, wobbleAt: undefined },
    // Samplers kept alongside (not serialised into export JSON by default).
    samplers: { grain: grain.sample, wobbleAt: wobble.wobbleAt },
    order: ['fill', 'cel-shadow', 'hatch', 'outline-boil-wobble', 'paper-grain'],
  };
}
