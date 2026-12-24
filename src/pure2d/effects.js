// Pure 2D cartoon effects — renderer-agnostic specs, no drawing here.
// Every function returns plain data (normalized 0..1 frame coords, seconds,
// channel values) that any stage (M2D canvas, export compositor, preview)
// can draw. Deterministic: same inputs + seed => identical spec, seek-safe.
//
// Family rule (shared with src/performance): core cast gets full absurd;
// adult/politician family is damped by ADULT_DAMP (0.28) on rubber/absurd
// channels so leaders stay dignified, never childish. Damping scales the
// effect down, it never removes readability (opacity/layout stay intact).
export const ADULT_DAMP = 0.28;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x) => { const v = clamp(x); return v * v * (3 - 2 * v); };
const r4 = (x) => Math.round(x * 10000) / 10000;

/** Auto-wire any character: family from explicit flags, default core. */
export function familyOf(who) {
  if (!who) return "core";
  if (typeof who === "string") return who === "adult" ? "adult" : "core";
  if (who.family === "adult" || who.adult || who.politician || who.portrait)
    return "adult";
  return "core";
}
export const dampFor = (who) => (familyOf(who) === "adult" ? ADULT_DAMP : 1);

/** Deterministic PRNG (mulberry32) + string seed hashing. */
export function seedOf(seed = 1) {
  if (typeof seed === "number") return seed >>> 0;
  let h = 2166136261;
  for (const ch of String(seed)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed = 1) {
  let a = seedOf(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- Impact frames ----------------
   2-4 held frames on a hit: invert/flash, radial burst, scale punch.
   Core: full invert + burst. Adult: no invert, soft flash, thin burst. */
export function impactFrame({ at = 0, intensity = 0.9, who, fps = 30, seed = 1 } = {}) {
  const damp = dampFor(who), k = clamp(intensity) * (0.35 + 0.65 * damp);
  const rand = rng(seed);
  const frames = [
    { offset: 0, invert: damp === 1, flash: r4(0.9 * k), scale: r4(1 + 0.16 * k),
      shake: r4(0.03 * k), holdFrames: 2 },
    { offset: 2, invert: false, flash: r4(0.35 * k), scale: r4(1 + 0.07 * k),
      shake: r4(0.015 * k), holdFrames: 1 },
    { offset: 3, invert: false, flash: 0, scale: 1, shake: 0, holdFrames: 1 },
  ].map((f) => ({ ...f, at: r4(at + f.offset / fps) }));
  const lines = Math.round((10 + 26 * k) * (damp === 1 ? 1 : 0.45));
  const burst = Array.from({ length: lines }, (_, i) => ({
    angle: r4((i / lines) * Math.PI * 2 + (rand() - 0.5) * 0.12),
    inner: r4(0.18 + rand() * 0.1), outer: r4(0.55 + rand() * 0.45 * k),
    width: r4(0.004 + rand() * 0.01 * k), alpha: r4(0.5 + rand() * 0.5),
  }));
  return { kind: "impactFrame", at, fps, damp, frames, burst,
    freezeFrames: damp === 1 ? 3 : 1 };
}

/* ---------------- Speed lines ----------------
   Directional streaks for dashes/whips/zooms. angle = travel direction;
   lines trail opposite it. Adult: fewer, shorter, fainter. */
export function speedLines({ angle = 0, intensity = 0.8, who, seed = 1, count } = {}) {
  const damp = dampFor(who), k = clamp(intensity);
  const n = count ?? Math.round((14 + 40 * k) * (damp === 1 ? 1 : 0.4));
  const rand = rng(seed);
  const lines = Array.from({ length: n }, () => {
    const lane = rand() * 2 - 1;                       // -1..1 across frame
    const len = (0.25 + rand() * 0.65) * (0.4 + 0.6 * k) * (damp === 1 ? 1 : 0.55);
    return {
      lane: r4(lane), start: r4(rand() * 0.5), length: r4(len),
      width: r4(0.002 + rand() * 0.008 * k),
      alpha: r4((0.25 + rand() * 0.75) * k * (damp === 1 ? 1 : 0.6)),
      speed: r4(1.6 + rand() * 2.2),                   // frame-widths/sec
    };
  });
  return { kind: "speedLines", angle, damp, lines,
    // Position of a line's head along travel axis at time t (wraps).
    headAt: (line, t) => r4(((line.start + line.speed * t) % 1.4) - 0.2) };
}

/* ---------------- Background emotion effects ----------------
   Full-frame / over-head emotion weather. Particle field is a pure
   function of t (seek-safe): positions derive from seed + wrapped phase. */
export const EMOTION_EFFECTS = Object.freeze({
  flames:       { mood: "Angry",       rise: 0.55, sway: 0.05, size: 0.09, hue: "#ff7a2f" },
  rainCloud:    { mood: "Sad",         rise: -0.7, sway: 0.01, size: 0.02, hue: "#7fa8c9" },
  flowers:      { mood: "Happy",       rise: -0.12, sway: 0.09, size: 0.045, hue: "#ffb7d5" },
  sparkles:     { mood: "Excited",     rise: 0.08, sway: 0.03, size: 0.03, hue: "#ffe98a" },
  darknessAura: { mood: "Suspicious",  rise: 0.02, sway: 0.01, size: 0.16, hue: "#241b33" },
  heartsRain:   { mood: "Embarrassed", rise: -0.3, sway: 0.07, size: 0.05, hue: "#ff6b9d" },
  sweatDrops:   { mood: "Nervous",     rise: -0.5, sway: 0.02, size: 0.028, hue: "#a8d8f0" },
  steamPuffs:   { mood: "Angry",       rise: 0.4, sway: 0.04, size: 0.06, hue: "#f2f2f2" },
});
const MOOD_TO_EFFECT = Object.freeze({
  Angry: "flames", Sad: "rainCloud", Happy: "flowers", Excited: "sparkles",
  Suspicious: "darknessAura", Serious: "darknessAura", Embarrassed: "heartsRain",
  Nervous: "sweatDrops", Shocked: "sparkles", Laughing: "flowers",
});

export function backgroundEmotion(effectOrMood, { t = 0, intensity = 0.85, who, seed = 1, anchor = { x: 0.5, y: 0.42 } } = {}) {
  const kind = EMOTION_EFFECTS[effectOrMood] ? effectOrMood
    : MOOD_TO_EFFECT[effectOrMood] || "sparkles";
  const spec = EMOTION_EFFECTS[kind];
  const damp = dampFor(who), k = clamp(intensity) * (0.3 + 0.7 * damp);
  const n = Math.round(42 * k) + 4;
  const rand = rng(`${seed}:${kind}`);
  const overHead = kind === "rainCloud" || kind === "steamPuffs" || kind === "sweatDrops";
  const particles = Array.from({ length: n }, () => {
    const bx = rand(), by = rand(), ph = rand(), sz = 0.5 + rand(), rot = rand() * Math.PI * 2;
    const travel = ((by + t * spec.rise) % 1 + 1) % 1;
    const x = overHead
      ? anchor.x + (bx - 0.5) * 0.42 + Math.sin(t * 2 + ph * 9) * spec.sway
      : bx + Math.sin(t * 1.7 + ph * 9) * spec.sway;
    const y = overHead ? anchor.y - 0.34 + travel * 0.3 : travel;
    return { x: r4(clamp(x, -0.05, 1.05)), y: r4(y),
      size: r4(spec.size * sz * (0.5 + 0.5 * k)), rot: r4(rot + t * (ph - 0.5)),
      alpha: r4(k * (0.35 + 0.65 * Math.sin(ph * Math.PI))), phase: r4(ph) };
  });
  return { kind, mood: spec.mood, hue: spec.hue, damp, anchor, particles,
    cloud: kind === "rainCloud"
      ? { x: anchor.x, y: r4(anchor.y - 0.38), w: 0.46, h: 0.13, grey: r4(0.35 + 0.4 * k),
          dripRate: r4(6 * k) }
      : null,
    aura: kind === "darknessAura"
      ? { radius: r4(0.34 + 0.3 * k), darkness: r4(0.55 * k), pulse: r4(0.5 + 0.5 * Math.sin(t * 2.4)) }
      : null,
    vignetteBoost: kind === "darknessAura" ? r4(0.3 * k) : 0 };
}

/* ---------------- Chibi reaction inset ----------------
   Small corner inset of the same character reacting big. Core: true chibi
   (head 2.2x, body squashed). Adult: dignified mini-portrait inset instead
   — same layout slot, adult proportions, restrained expression. */
export function chibiInset({ emotion = "Shocked", who, corner = "bottomRight", at = 0, dur = 1.2 } = {}) {
  const damp = dampFor(who), adult = damp !== 1;
  const rects = { bottomRight: { x: 0.68, y: 0.66 }, bottomLeft: { x: 0.04, y: 0.66 },
    topRight: { x: 0.68, y: 0.05 }, topLeft: { x: 0.04, y: 0.05 } };
  const r = rects[corner] || rects.bottomRight;
  const expr = {
    Shocked: { eyePop: 1, jawDrop: 1, brow: 1 }, Laughing: { eyePop: 0.2, jawDrop: 0.8, brow: 0.4 },
    Angry: { eyePop: 0.4, jawDrop: 0.5, brow: -1 }, Sad: { eyePop: 0.1, jawDrop: 0.15, brow: 0.7 },
    Happy: { eyePop: 0.35, jawDrop: 0.45, brow: 0.5 }, Embarrassed: { eyePop: 0.5, jawDrop: 0.3, brow: 0.6 },
  }[emotion] || { eyePop: 0.3, jawDrop: 0.3, brow: 0.2 };
  return { kind: adult ? "portraitInset" : "chibiInset", emotion, at, dur, damp,
    rect: { ...r, w: 0.28, h: 0.3 }, corner,
    headScale: adult ? 1 : 2.2, bodySquash: adult ? 1 : 0.55,
    popIn: { dur: 0.18, overshoot: r4(0.35 * damp), ease: "backOut" },
    expression: Object.fromEntries(Object.entries(expr).map(([k, v]) => [k, r4(v * damp)])),
    border: { width: 0.008, radius: 0.03, burstBehind: !adult } };
}

/* ---------------- Thought bubble ---------------- */
export function thoughtBubble({ text = "", at = 0, dur = 2, who, from = { x: 0.5, y: 0.34 }, side = 1 } = {}) {
  const damp = dampFor(who);
  const cx = clamp(from.x + side * 0.24, 0.2, 0.8), cy = clamp(from.y - 0.3, 0.1, 0.6);
  const trail = [0.16, 0.3, 0.46].map((u, i) => ({
    x: r4(from.x + (cx - from.x) * u), y: r4(from.y + (cy - from.y) * u),
    r: r4((0.014 + i * 0.012) * (0.6 + 0.4 * damp)) }));
  const w = clamp(0.24 + text.length * 0.006, 0.26, 0.62);
  return { kind: "thoughtBubble", text, at, dur, damp,
    bubble: { x: r4(cx), y: r4(cy), w: r4(w), h: r4(w * 0.62), scallops: adultScallops(damp) },
    trail,
    wobble: { amp: r4(0.012 * damp), freq: 2.2 },   // gentle breathing scale
    enter: { dur: 0.28, ease: "backOut", overshoot: r4(0.25 * damp) },
    exit: { dur: 0.2, ease: "fadePop" },
    sample: (t) => {                                 // scale/alpha at time t
      const u = (t - at) / Math.max(0.01, dur);
      const inK = smooth(clamp((t - at) / 0.28));
      const outK = 1 - smooth(clamp((u - 0.88) / 0.12));
      return { scale: r4((0.6 + 0.4 * inK) * (1 + 0.012 * damp * Math.sin(t * 13.8))),
        alpha: r4(clamp(inK) * clamp(outK)) };
    } };
}
const adultScallops = (damp) => (damp === 1 ? 9 : 0); // adult: clean ellipse

/* ---------------- Memory flashback frame ---------------- */
export function flashbackFrame({ at = 0, dur = 2.5, who } = {}) {
  const damp = dampFor(who);
  const spec = { kind: "flashbackFrame", at, dur, damp,
    sepia: 0.72, saturation: 0.42, warmth: 0.3, contrast: 0.92,
    vignette: 0.46, grain: 0.22, blurEdges: 0.35,
    wavyEdge: { amp: r4(0.014 * (0.4 + 0.6 * damp)), freq: 3.1, speed: 1.4 },
    enter: { dur: 0.45, ease: "wavyDissolve" }, exit: { dur: 0.4, ease: "wavyDissolve" } };
  spec.sample = (t) => {
    const inK = smooth(clamp((t - at) / spec.enter.dur));
    const outK = 1 - smooth(clamp((t - (at + dur - spec.exit.dur)) / spec.exit.dur));
    const k = clamp(Math.min(inK, outK));
    return { sepia: r4(spec.sepia * k), saturation: r4(1 - (1 - spec.saturation) * k),
      vignette: r4(spec.vignette * k), grain: r4(spec.grain * k),
      wavyAmp: r4(spec.wavyEdge.amp * k * (0.7 + 0.3 * Math.sin(t * spec.wavyEdge.speed * 6.28))),
      strength: r4(k) };
  };
  return spec;
}

/* ---------------- Split-screen duet layout ---------------- */
export function splitScreenDuet({ a = {}, b = {}, ratio = 0.5, orientation = "vertical", beatAt = null } = {}) {
  const r = clamp(ratio, 0.25, 0.75), vertical = orientation !== "horizontal";
  const panel = (who, i) => ({
    who: who.name || who.side || (i ? "B" : "A"), family: familyOf(who),
    rect: vertical
      ? { x: i ? r : 0, y: 0, w: i ? 1 - r : r, h: 1 }
      : { x: 0, y: i ? r : 0, w: 1, h: i ? 1 - r : r },
    facing: vertical ? (i ? -1 : 1) : 1,       // face each other across divider
    anchor: vertical ? { x: i ? r + (1 - r) / 2 : r / 2, y: 0.55 }
                     : { x: 0.5, y: i ? r + (1 - r) / 2 : r / 2 },
  });
  return { kind: "splitScreenDuet", orientation, ratio: r,
    panels: [panel(a, 0), panel(b, 1)],
    divider: { axis: vertical ? "x" : "y", at: r, width: 0.006, style: "inkLine",
      wobble: 0.002, syncPulseAt: beatAt },
    // Divider slides toward whoever holds the stress beat.
    ratioAt: (t, holder = 0) => beatAt == null ? r
      : r4(clamp(r + (holder ? -0.08 : 0.08) * smooth(clamp((t - beatAt + 0.1) / 0.25)), 0.25, 0.75)) };
}

/* ---------------- Cartoon SFX words (drawn text spec) ---------------- */
export const SFX_WORDS = Object.freeze({
  BOOM: { fill: "#ffcf3f", outline: "#1a1207", tilt: -0.09, burst: true },
  POP: { fill: "#ff8fb2", outline: "#2a0a16", tilt: 0.07, burst: false },
  THUD: { fill: "#b08968", outline: "#1c120a", tilt: -0.04, burst: false },
  WHAM: { fill: "#ff5d47", outline: "#200806", tilt: -0.12, burst: true },
  BOING: { fill: "#7fe07a", outline: "#0c2410", tilt: 0.1, burst: false },
  SCRATCH: { fill: "#e8e8e8", outline: "#141414", tilt: -0.16, burst: false },
  DING: { fill: "#fff3a0", outline: "#332a05", tilt: 0.05, burst: false },
  SPLASH: { fill: "#6fc7ff", outline: "#08222f", tilt: -0.06, burst: false },
});
export function sfxWord(word = "POP", { at = 0, dur = 0.7, who, seed = 1, pos = { x: 0.5, y: 0.4 }, size = 0.16 } = {}) {
  const text = String(word).toUpperCase();
  const style = SFX_WORDS[text] || { fill: "#ffffff", outline: "#111111", tilt: -0.06, burst: false };
  const damp = dampFor(who), rand = rng(`${seed}:${text}`);
  const letters = [...text].map((ch, i) => ({
    ch, i,
    dx: r4((i - (text.length - 1) / 2) * size * 0.72),
    dy: r4((rand() - 0.5) * size * 0.34 * damp + Math.sin(i * 1.7) * size * 0.08 * damp),
    rot: r4((rand() - 0.5) * 0.36 * damp), scale: r4(1 + (rand() - 0.5) * 0.3 * damp),
    delay: r4(i * 0.028 * damp),               // letters land in sequence
  }));
  return { kind: "sfxWord", text, at, dur, damp, pos,
    font: { family: "cartoonDisplay", size: r4(size * (0.55 + 0.45 * damp)),
      fill: style.fill, outline: style.outline, outlineWidth: r4(size * 0.14),
      tilt: r4(style.tilt * damp), letterSpacing: 0.02 },
    letters, burstBehind: style.burst && damp === 1,
    curve: [ // pop-in, hold, drop-out keyframes [u, scale, alpha, dy]
      [0, 0.3, 0, 0], [0.14, 1 + 0.45 * damp, 1, 0], [0.26, 1, 1, 0],
      [0.8, 1, 1, 0], [1, 0.92, 0, 0.03] ],
    sample: (t) => {
      const u = clamp((t - at) / Math.max(0.01, dur));
      const keys = [[0, 0.3, 0], [0.14, 1 + 0.45 * damp, 1], [0.26, 1, 1], [0.8, 1, 1], [1, 0.92, 0]];
      for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
        const [u0, s0, a0] = keys[i - 1], [u1, s1, a1] = keys[i];
        const k = smooth((u - u0) / Math.max(1e-6, u1 - u0));
        return { scale: r4(s0 + (s1 - s0) * k), alpha: r4(a0 + (a1 - a0) * k) };
      }
      return { scale: 0.92, alpha: 0 };
    } };
}

/* ---------------- Transition library ----------------
   sample(u) with u 0..1 across the cut; returns channel deltas for the
   outgoing (out) and incoming (in) shots. Adult cuts stay calmer. */
export const TRANSITIONS = Object.freeze({
  whip: { dur: 0.28, sample: (u, damp = 1) => {
    const k = smooth(u);
    return { out: { x: r4(-k * 1.1), blur: r4(Math.sin(u * Math.PI) * 0.9 * damp) },
             in: { x: r4((1 - k) * 1.1), blur: r4(Math.sin(u * Math.PI) * 0.9 * damp) },
             cutAt: 0.5 }; } },
  iris: { dur: 0.55, sample: (u, damp = 1) => ({
    out: { irisRadius: r4(1 - smooth(clamp(u / 0.5))) },
    in: { irisRadius: r4(smooth(clamp((u - 0.5) / 0.5))) },
    irisCenter: { x: 0.5, y: 0.45 }, cutAt: 0.5, edge: damp === 1 ? "scallop" : "clean" }) },
  pageTurn: { dur: 0.6, sample: (u, damp = 1) => {
    const k = smooth(u);
    return { out: { curl: r4(k), curlAngle: r4(-0.6 * damp), shadow: r4(Math.sin(u * Math.PI) * 0.45) },
             in: { reveal: r4(k) }, cutAt: 1 }; } },
  smashZoom: { dur: 0.32, sample: (u, damp = 1) => ({
    out: { scale: r4(1 + smooth(clamp(u / 0.45)) * 2.6 * (0.4 + 0.6 * damp)),
           blur: r4(smooth(clamp(u / 0.45)) * 0.8) },
    in: { scale: r4(1 + (1 - smooth(clamp((u - 0.45) / 0.55))) * 0.5 * damp) },
    flash: r4(Math.exp(-(((u - 0.45) / 0.07) ** 2)) * 0.5 * damp), cutAt: 0.45 }) },
  matchCut: { dur: 0.12, sample: (u) => ({
    out: { alpha: u < 0.5 ? 1 : 0 }, in: { alpha: u < 0.5 ? 0 : 1 },
    matchAnchor: { x: 0.5, y: 0.45 }, cutAt: 0.5 }) },
  dipToBlack: { dur: 0.5, sample: (u) => ({
    out: { alpha: r4(1 - smooth(clamp(u / 0.5))) },
    in: { alpha: r4(smooth(clamp((u - 0.5) / 0.5))) }, cutAt: 0.5 }) },
  slidePush: { dur: 0.42, sample: (u, damp = 1) => {
    const k = smooth(u);
    return { out: { x: r4(-k) }, in: { x: r4(1 - k) },
             overshoot: r4(Math.sin(u * Math.PI) * 0.02 * damp), cutAt: 1 }; } },
});
export function transition(name, u, { who } = {}) {
  const tr = TRANSITIONS[name] || TRANSITIONS.matchCut;
  return { kind: "transition", name: TRANSITIONS[name] ? name : "matchCut",
    dur: tr.dur, u: r4(clamp(u)), ...tr.sample(clamp(u), dampFor(who)) };
}

/** One-call mood bundle: background weather + inset + SFX word suggestion. */
export function effectForMood(mood, { t = 0, who, seed = 1 } = {}) {
  return { mood, background: backgroundEmotion(mood, { t, who, seed }),
    inset: ["Shocked", "Laughing", "Angry"].includes(mood)
      ? chibiInset({ emotion: mood, who, at: t }) : null,
    word: { Shocked: "POP", Angry: "WHAM", Laughing: "BOING" }[mood] || null };
}
