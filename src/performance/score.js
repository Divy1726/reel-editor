import { actingGain } from "./strength.js";
// Universal Performance Layer — one performance score for every character
// and every style. Toon 2D, M2D, Clay 3D, Low Poly 3D (Facet), Ink, Facet
// shading and imported GLB/VRM all sample the SAME channels; style adapters
// (adapters.js) translate them per renderer (2D squash vs 3D bone scale,
// drawn overlays vs morph targets, noodle arm vs IK chain).
//
// Additive: nothing here replaces existing pose systems. Channels are deltas
// layered on top, gated by s.performanceLayer !== false, and every extreme
// is damped for the adult/political family so leaders never go childish.
// New characters auto-wire: family is derived from portrait/adult flags or
// defaults to "core"; no registration step exists.
export const LOOKS = ["Toon", "M2D", "Clay", "Facet", "Ink"];
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x) => { const v = clamp(x); return v * v * (3 - 2 * v); };
const pulse = (d, rise = 0.11, fall = 0.245) =>
  smooth((d + rise) / rise) * (1 - smooth((d - 0.035) / fall));
const gauss = (d, w) => Math.exp(-((d / w) ** 2));

/** Adult/political damping: rubber channels scale down, never off. */
export const ADULT_DAMP = 0.28;
export function familyOf(s, c) {
  if (s?.family === "adult" || c?.portrait || s?.adult) return "adult";
  return "core";
}
export const dampFor = (family) => (family === "adult" ? ADULT_DAMP : 1);

/** Stress clock shared by every style (same landmarks as cartoonBeat). */
export function stressAt(s, t) {
  const at = (s.start || 0) + t;
  const word = s.words?.findLast((w) => w.at <= at + 0.12);
  return s.directorBeat?.stress ?? s.score?.stress ??
    (word ? word.at + 0.08 : (s.start || 0) + 0.28);
}
const instructionOf = (s) =>
  [s.gesture, s.direction, s.note, s.timing?.notes, s.action]
    .filter(Boolean).join(" ");

/* ---------------- Hand acting library ---------------- */
// Finger poses are 5-curl vectors [thumb..pinky], 0 open, 1 curled.
// Renderers map them to drawn fingers (2D/Ink), finger bones (Clay/Facet)
// or VRM/GLB finger chains (imported) — same pose, three bodies.
export const FINGER_POSES = Object.freeze({
  open: [0, 0, 0, 0, 0], fist: [0.7, 1, 1, 1, 1],
  point: [0.6, 0, 1, 1, 1], thumbsUp: [0, 1, 1, 1, 1],
  count1: [0.6, 0, 1, 1, 1], count2: [0.6, 0, 0, 1, 1],
  count3: [0.4, 0, 0, 0, 1], count4: [0.9, 0, 0, 0, 0],
  count5: [0, 0, 0, 0, 0], pinch: [0.55, 0.6, 0.25, 0.3, 0.35],
  gripPhone: [0.35, 0.75, 0.8, 0.85, 0.9],
  gripCup: [0.3, 0.65, 0.7, 0.75, 0.8],
  stir: [0.5, 0.7, 0.75, 0.8, 0.85],
  scroll: [0.15, 0.8, 0.85, 0.9, 0.95],
  tuck: [0.25, 0.45, 0.5, 0.55, 0.6],
  tap: [0.3, 0.2, 0.55, 0.6, 0.65],
  fidget: [0.45, 0.55, 0.5, 0.6, 0.55],
  wave: [0, 0.1, 0.1, 0.15, 0.2],
  chop: [0.5, 0.05, 0.05, 0.05, 0.05],
  present: [0.1, 0.15, 0.15, 0.2, 0.25],
});
const HAND_RULES = [
  [/count|one by one|list/i, "count"], [/scroll|swipe|phone/i, "scroll"],
  [/stir|coffee|tea|cup/i, "stir"], [/hair|tuck/i, "tuck"],
  [/tap|drum|table/i, "tap"], [/nervous|fidget|anxious/i, "fidget"],
  [/point/i, "point"], [/thumbs/i, "thumbsUp"], [/wave/i, "wave"],
  [/chop/i, "chop"], [/present|show|evidence/i, "present"],
];
/**
 * Sample hand acting at shot time t. Returns per-hand finger curls plus
 * wrist micro-motion (scroll thumb flick, stir circle, tap bounce, fidget
 * rub) so hands act instead of posing, in every style.
 */
export function handActing(s, t, family = "core") {
  const text = instructionOf(s);
  const hit = HAND_RULES.find(([re]) => re.test(text));
  const mode = s.handActing || hit?.[1] || (s.mood === "Nervous" ? "fidget" : "open");
  const at = (s.start || 0) + t, energy = clamp(s.intensity ?? 0.85);
  const damp = dampFor(family);
  let pose = FINGER_POSES[mode] || FINGER_POSES.open;
  const micro = { x: 0, y: 0, rot: 0, thumb: 0 };
  if (mode === "count") {
    const step = Math.min(5, 1 + Math.floor(Math.max(0, t - 0.2) / 0.42));
    pose = FINGER_POSES["count" + step];
    micro.y = -0.06 * pulse(((t - 0.2) % 0.42) - 0.05, 0.05, 0.18);
  } else if (mode === "scroll") {
    micro.thumb = 0.5 + 0.5 * Math.sin(at * 7.3);
    pose = pose.map((v, i) => (i === 0 ? 0.1 + 0.35 * micro.thumb : v));
  } else if (mode === "stir") {
    micro.x = 0.045 * Math.cos(at * 5.1); micro.y = 0.045 * Math.sin(at * 5.1);
  } else if (mode === "tap") {
    micro.y = -0.05 * Math.abs(Math.sin(at * 6.4)) * energy;
    pose = pose.map((v, i) => (i === 1 ? 0.15 + 0.5 * Math.abs(Math.sin(at * 6.4)) : v));
  } else if (mode === "fidget") {
    micro.x = 0.03 * Math.sin(at * 9.2); micro.rot = 0.08 * Math.sin(at * 7.7);
  } else if (mode === "tuck") {
    micro.y = -0.35 * pulse(t - 0.3, 0.22, 0.5);
  }
  const scale = (v) => v * (0.55 + 0.45 * damp);
  return { mode, fingers: pose.map(scale),
    micro: { x: micro.x * damp, y: micro.y * damp, rot: micro.rot * damp, thumb: micro.thumb } };
}

/* ---------------- Prop business ---------------- */
// Props get used, not held: phone raised/scrolled/lowered, coffee sipped
// with steam, chair pushed, door slammed, bag dropped. Each returns a
// prop transform delta + optional particle cue renderers can draw in 2D
// (canvas) or 3D (sprite/steam mesh) identically.
export const PROP_BUSINESS = Object.freeze({
  phone: { raise: 0.34, tilt: -0.18, scroll: true },
  coffee: { lift: 0.42, tilt: 0.3, steam: true, sipAt: 0.55 },
  chair: { push: 0.5, scrape: true },
  door: { swing: 1.9, slamAt: 0.7 },
  bag: { drop: 0.85, bounce: 0.12 },
});
export function propBusiness(s, t, family = "core") {
  const text = instructionOf(s).toLowerCase();
  const kind = s.propBusiness ||
    (text.includes("phone") ? "phone" : /coffee|tea|cup/.test(text) ? "coffee"
      : text.includes("chair") ? "chair" : text.includes("door") ? "door"
      : /bag|drop/.test(text) ? "bag" : null);
  if (!kind || !PROP_BUSINESS[kind]) return null;
  const damp = dampFor(family), u = clamp(t / Math.max(0.2, (s.end - s.start) || 2));
  const spec = PROP_BUSINESS[kind];
  const out = { kind, x: 0, y: 0, rot: 0, steam: 0, impact: 0 };
  if (kind === "phone") {
    const raise = smooth(u / 0.18) * (1 - smooth((u - 0.82) / 0.18));
    out.y = -spec.raise * raise; out.rot = spec.tilt * raise;
    out.scrollThumb = 0.5 + 0.5 * Math.sin(((s.start || 0) + t) * 7.3);
  } else if (kind === "coffee") {
    const sip = gauss(u - spec.sipAt, 0.16);
    out.y = -spec.lift * sip; out.rot = spec.tilt * sip;
    out.steam = clamp(1 - sip * 0.7) * (0.6 + 0.4 * Math.sin(t * 3.1));
  } else if (kind === "chair") {
    out.x = spec.push * smooth((u - 0.1) / 0.3) * damp;
    out.impact = gauss(u - 0.42, 0.05);
  } else if (kind === "door") {
    out.rot = spec.swing * smooth((u - 0.15) / (spec.slamAt - 0.15));
    out.impact = gauss(u - spec.slamAt, 0.035);
  } else if (kind === "bag") {
    const fall = smooth((u - 0.2) / 0.25);
    out.y = spec.drop * fall - spec.bounce * gauss(u - 0.5, 0.06);
    out.impact = gauss(u - 0.46, 0.04);
  }
  out.impact *= damp === 1 ? 1 : 0.6;
  return out;
}

/* ---------------- Listener reaction system ---------------- */
// The listener reacts DURING the line: flinch on the stressed word, eye-dart
// to the evidence, suppressed laugh, jaw drop delayed ~120ms after the
// twist word. Speaker gets the mirror micro-reactions to their own line.
export function listenerReaction(s, t, family = "core") {
  const at = (s.start || 0) + t;
  const stress = stressAt(s, t), d = at - stress;
  const listen = s.offscreen || s.who === "Narrator" ||
    (s.who && s.side && s.side !== s.who) || s.listener;
  const mood = s.visibleMood || s.mood || "Neutral";
  const damp = dampFor(family);
  const flinch = listen ? pulse(d - 0.02, 0.045, 0.16) : 0;
  const jawDrop = listen && ["Shocked", "Excited"].includes(mood)
    ? pulse(d - 0.12, 0.09, 0.55) : 0;
  const suppressedLaugh = listen && mood === "Laughing"
    ? Math.abs(Math.sin(at * 11)) * pulse(d, 0.15, 0.8) : 0;
  const eyeDart = listen ? (gauss(d - 0.06, 0.07) - gauss(d - 0.34, 0.09)) : 0;
  const browFlash = pulse(d - 0.05, 0.05, 0.22);
  const nodAlong = listen ? 0.5 + 0.5 * Math.sin(at * 4.4) : 0;
  return {
    listen: !!listen,
    flinch: flinch * damp, jawDrop: jawDrop * (0.4 + 0.6 * damp),
    suppressedLaugh: suppressedLaugh * damp, eyeDart: eyeDart * damp,
    browFlash: browFlash * (0.5 + 0.5 * damp),
    nodAlong: listen ? nodAlong * 0.35 * damp : 0,
    recoil: flinch * 0.14 * damp, freeze: jawDrop > 0.6 ? jawDrop : 0,
  };
}

/* ---------------- Face & body extremes ---------------- */
// The absurd-cartoon ceiling, universal: eye pop, mouth scale, vein pulse,
// tear fountain, blush spread, pancake squash, ceiling stretch, spin, fall,
// slide-in. Core cast gets full; adult family is damped to dignified.
export function faceExtremes(s, t, family = "core") {
  const at = (s.start || 0) + t, d = at - stressAt(s, t);
  const mood = s.mood || "Neutral", damp = dampFor(family);
  const energy = clamp(s.intensity ?? 0.85);
  const pop = pulse(d - 0.03, 0.05, 0.3) * energy;
  return {
    eyePop: (["Shocked", "Excited"].includes(mood) ? pop * 0.85 : pop * 0.18) * damp,
    mouthScale: 1 + (mood === "Shocked" ? pop * 0.9 : mood === "Laughing" ? pop * 0.45 : pop * 0.12) * damp,
    veinPulse: mood === "Angry" ? (0.6 + 0.4 * Math.sin(at * 9)) * pulse(d, 0.1, 0.9) * damp : 0,
    tears: mood === "Sad" ? clamp((t - 0.3) / 0.8) * damp : 0,
    blushSpread: mood === "Embarrassed" ? clamp(t / 0.9) * (0.4 + 0.6 * damp) : 0,
    shadowFace: ["Suspicious", "Serious"].includes(mood) ? pulse(d, 0.12, 0.8) * 0.5 : 0,
    sparkle: ["Happy", "Excited"].includes(mood) ? pop * damp : 0,
    steam: mood === "Angry" ? pulse(d - 0.1, 0.15, 0.7) * damp : 0,
  };
}
export function bodyExtremes(s, t, family = "core") {
  const at = (s.start || 0) + t, d = at - stressAt(s, t);
  const text = instructionOf(s).toLowerCase(), damp = dampFor(family);
  const energy = clamp(s.intensity ?? 0.85);
  const squashPulse = pulse(d, 0.07, 0.22) * energy;
  const spin = /\b(?:spin|twirl)s?\b/.test(text) ? smooth((t - 0.15) / 0.55) * Math.PI * 2 * damp : 0;
  const fall = /\b(?:fall|faint|collapse)s?\b/.test(text) ? smooth((t - 0.25) / 0.4) * damp : 0;
  const slide = /\b(?:slide|enter|rush in)\b/.test(text)
    ? (1 - smooth(t / 0.45)) * 1.6 * damp : 0;
  return {
    squash: squashPulse * 0.16 * damp,           // pancake on stress
    stretch: pulse(d - 0.18, 0.09, 0.3) * 0.13 * energy * damp, // rebound tall
    lean: pulse(d, 0.11, 0.4) * 0.09 * damp,
    recoil: pulse(d - 0.02, 0.05, 0.25) * 0.12 * damp,
    spin, fall, slideIn: slide,
    tremble: s.mood === "Nervous" ? Math.sin(at * 31) * 0.008 * damp : 0,
    smear: Math.abs(d) < 1 / 30 && damp === 1,
  };
}

/**
 * The universal sample: every channel, one call, any character/style.
 * Renderers consume via adapters.js; QA consumes the raw score.
 */
export function universalPerformance(s, t, c) {
  if (s?.performanceLayer === false) return null;
  const family = familyOf(s, c);
  const gain = actingGain(s);
  const body = bodyExtremes(s, t, family);
  const reaction = listenerReaction(s, t, family);
  const hands = handActing(s, t, family);
  if (gain !== 1) {
    // Scale accents, never the distance needed to complete a turn or fall.
    for (const key of ["lean", "squash", "stretch", "recoil", "tremble"])
      body[key] *= gain;
    for (const key of ["flinch", "eyeDart", "nodAlong", "recoil"])
      reaction[key] *= gain;
    hands.micro.x *= gain;
    hands.micro.y *= gain;
  }
  return {
    family, look: s.look || "Clay",
    hands,
    prop: propBusiness(s, t, family),
    reaction,
    face: faceExtremes(s, t, family),
    body,
    stressDelta: (s.start || 0) + t - stressAt(s, t),
  };
}
