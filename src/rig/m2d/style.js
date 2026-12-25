// M2D style adapter: Muse's movement/expression/taste layer on top of the
// existing Toon production path. Additive only — Toon/Clay/Facet/Ink behavior
// is untouched; every function here runs only when look === "M2D".
// Politicians (adult family) keep adult proportions and damped channels:
// samplePreset family "adult" scales rubber channels by ADULT_FACTOR.
import { presetForBeat } from "./movement/presets.js";
import { MOODS } from "./face.js";
import { evaluateQA } from "./qa.js";
import { renderPassSpec } from "./render.js";

export const M2D_LOOK = "M2D";
export const isM2D = (look) => look === M2D_LOOK;
// Looks that ride the layered-cartoon (Toon) render path.
export const isCartoonLook = (look) => look === "Toon" || look === M2D_LOOK;

const MOOD_MAP = {
  Happy: "joy",
  Laughing: "laugh",
  Smirk: "smug",
  Angry: "anger",
  Sad: "sad",
  Shocked: "shock",
  Confused: "confused",
  Nervous: "worried",
  Embarrassed: "worried",
  Suspicious: "contempt",
  Excited: "joy",
  Love: "love",
  Scared: "fear",
  Disgusted: "disgust",
  Shout: "shout",
  Deadpan: "neutral",
  Neutral: "neutral",
  Calm: "neutral",
  Serious: "neutral",
};
export const m2dMood = (mood) => MOOD_MAP[mood] || "neutral";

const GESTURE_MAP = [
  [/\bpoint(?:s|ing)?\b/i, "point"],
  [/thumbs/i, "thumbs-up"],
  [/shrug/i, "shrug"],
  [/facepalm|hand on (?:his|her|the) face/i, "facepalm"],
  [/recoil|step back|flinch/i, "recoil"],
  [/\bcount(?:s|ing)?\b/i, "count"],
  [/wave off|dismiss/i, "wave-off"],
  [/push away/i, "push-away"],
  [/beckon|come here/i, "beckon"],
  [/chop/i, "chop"],
  [/arms crossed|cross(?:es)? (?:his|her)? ?arms/i, "arms-crossed"],
  [/arms (?:fly|up|raised)|hands up/i, "arms-fly-up"],
];

/**
 * Augment a cartoonBeat() result with the M2D movement preset sampled on the
 * same stress clock. Named gestures (point, thumbs-to-self via puff-up-thumbs,
 * arms-crossed hold, arms-fly-up shock-pop, ...) come from the 68-primitive /
 * 20-preset catalog. Channels are additive deltas; the base beat stays intact.
 */
export function m2dBeat(s, t, baseBeat, adult = false) {
  const instruction = [
    s.gesture,
    s.action,
    s.direction,
    s.note,
    s.timing?.notes,
  ]
    .filter(Boolean)
    .join(" ");
  const named = instruction
    .match(/(?:^|[| ])m2d\s*:\s*([a-z-]+)/i)?.[1]
    ?.toLowerCase();
  const listener =
    s.passive || s.offscreen || s.action === "Listen" || (s.side && s.who && s.who !== s.side && !s.presenter);
  const gestureHit = GESTURE_MAP.find(([re]) => re.test(instruction));
  const stress =
    s.directorBeat?.stress ??
    s.score?.stress ??
    (Number.isFinite(baseBeat?.delta)
      ? (s.start || 0) + t - baseBeat.delta
      : null) ??
    (s.start || 0) + 0.28;
  const automatic = listener
    ? s.mood === "Shocked"
      ? "double-take"
      : "listener-reaction"
    : /double[- ]take/i.test(instruction)
      ? "double-take"
      : /freeze|deadpan/i.test(instruction)
        ? "freeze-stare"
        : /chin up/i.test(instruction)
          ? "smug-chin-up"
          : /present evidence/i.test(instruction)
            ? "present-evidence"
            : undefined;
  const bound = presetForBeat({
    preset: s.passive ? automatic : named || automatic,
    mood:
      gestureHit?.[1] === "arms-fly-up"
        ? "shock"
        : m2dMood(
            s.expression === "Love" || s.expression === "Shout"
              ? s.expression
              : s.mood,
          ),
    gesture:
      gestureHit &&
      gestureHit[1] !== "arms-crossed" &&
      gestureHit[1] !== "arms-fly-up"
        ? gestureHit[1]
        : undefined,
    pose: gestureHit?.[1] === "arms-crossed" ? "arms-crossed" : undefined,
    intensity: baseBeat?.energy ?? s.intensity ?? 0.85,
    family: adult ? "adult" : "core",
    vocalAccentTime: stress,
    start: s.start || 0,
    end: s.end > (s.start || 0) ? s.end : (s.start || 0) + (s.duration || 2),
  });
  const sample = bound.sample((s.start || 0) + t);
  const ch = sample.channels || {};
  return {
    ...baseBeat,
    m2d: {
      preset: bound.preset,
      active: sample.active,
      channels: ch,
      // Convenience deltas for the canvas actor (adult-damped upstream).
      lean: ch.lean || 0,
      headTilt: ch.headTilt || 0,
      squash: ch.squash || 0,
      puff: ch.puff || 0,
      eyeScale: 1 + (ch.eyeScale || 0),
      handL: { x: ch.handLX || 0, y: ch.handLY || 0, bend: ch.armBendL || 0 },
      handR: { x: ch.handRX || 0, y: ch.handRY || 0, bend: ch.armBendR || 0 },
      gazeX: ch.gazeX || 0,
      tremble: ch.tremble || 0,
      smear: !!ch.smear || !!baseBeat?.smear,
    },
  };
}

/** Expression overlays for the current mood (10-overlay set in face.js). */
export function m2dOverlays(s) {
  if (s.mood === "Embarrassed") return ["blush", "sweat"];
  if (s.mood === "Suspicious") return ["shadow-face"];
  if (s.mood === "Excited") return ["sparkle"];
  if (s.mood === "Angry") return ["vein", "steam"];
  if (s.expression === "Dizzy") return ["dizzy"];
  if (s.mood === "Shocked") return ["shock-lines", "sweat", "exclaim"];
  return (
    MOODS[
      m2dMood(
        s.expression === "Love" || s.expression === "Shout"
          ? s.expression
          : s.mood,
      )
    ]?.overlays || []
  );
}

/**
 * Draw M2D overlays on the actor canvas. Coordinates match inkActor's
 * head-local space (head center ~0,0, radius ~0.45). Amount 0..1.
 * Adult family: smaller, subtler marks — never childish.
 */
export function drawM2DOverlays(ctx, s, amount = 1, adult = false) {
  const overlays = m2dOverlays(s);
  if (!overlays.length || amount <= 0.02) return;
  const k = (adult ? 0.55 : 1) * Math.min(1, amount);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  for (const name of overlays) {
    if (name === "blush") {
      ctx.fillStyle = `rgba(244,114,140,${0.45 * k})`;
      for (const q of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(q * 0.3, 0.16, 0.09, 0.045, q * 0.3, 0, 2 * Math.PI);
        ctx.fill();
      }
    } else if (name === "sweat") {
      ctx.fillStyle = `rgba(125,211,252,${0.9 * k})`;
      ctx.strokeStyle = "#171219";
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(0.52, -0.42);
      ctx.quadraticCurveTo(0.62, -0.24, 0.52, -0.18);
      ctx.quadraticCurveTo(0.42, -0.24, 0.52, -0.42);
      ctx.fill();
      ctx.stroke();
    } else if (name === "vein" || name === "anger-mark") {
      ctx.strokeStyle = `rgba(220,38,38,${0.9 * k})`;
      ctx.lineWidth = 0.03;
      const x = -0.42,
        y = -0.38,
        r = 0.07 * k + 0.02;
      ctx.beginPath();
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx * r, y + dy * r);
      }
      ctx.stroke();
    } else if (name === "tears") {
      ctx.strokeStyle = `rgba(56,189,248,${0.85 * k})`;
      ctx.lineWidth = 0.028;
      for (const q of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(q * 0.17, 0.02);
        ctx.quadraticCurveTo(q * 0.24, 0.22, q * 0.19, 0.4);
        ctx.stroke();
      }
    } else if (name === "shock-lines") {
      ctx.strokeStyle = `rgba(23,18,25,${0.8 * k})`;
      ctx.lineWidth = 0.02;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.58, -0.05 + Math.sin(a) * 0.58);
        ctx.lineTo(Math.cos(a) * 0.72, -0.05 + Math.sin(a) * 0.72);
        ctx.stroke();
      }
    } else if (name === "heart-eyes" || name === "hearts") {
      ctx.fillStyle = `rgba(236,72,153,${0.95 * k})`;
      for (const q of [-1, 1]) {
        const x = q * 0.17,
          y = -0.05,
          r = 0.055 * k + 0.02;
        ctx.beginPath();
        ctx.moveTo(x, y + r);
        ctx.bezierCurveTo(
          x - r * 1.4,
          y - r * 0.4,
          x - r * 0.5,
          y - r * 1.3,
          x,
          y - r * 0.4,
        );
        ctx.bezierCurveTo(
          x + r * 0.5,
          y - r * 1.3,
          x + r * 1.4,
          y - r * 0.4,
          x,
          y + r,
        );
        ctx.fill();
      }
    } else if (name === "sparkle") {
      ctx.fillStyle = `rgba(250,204,21,${0.95 * k})`;
      for (const [x, y] of [
        [0.55, -0.35],
        [-0.55, -0.2],
      ]) {
        const r = 0.06 * k + 0.015;
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * 0.3, y - r * 0.3);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x + r * 0.3, y + r * 0.3);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r * 0.3, y + r * 0.3);
        ctx.lineTo(x - r, y);
        ctx.lineTo(x - r * 0.3, y - r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    } else if (name === "steam") {
      ctx.strokeStyle = `rgba(148,163,184,${0.8 * k})`;
      ctx.lineWidth = 0.025;
      for (const q of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(q * 0.45, -0.45);
        ctx.quadraticCurveTo(q * 0.55, -0.6, q * 0.45, -0.75);
        ctx.stroke();
      }
    } else if (name === "exclaim") {
      ctx.fillStyle = `rgba(220,38,38,${0.95 * k})`;
      ctx.font = `bold ${0.34 * k + 0.1}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("!", 0.58, -0.42);
    } else if (name === "dizzy") {
      ctx.strokeStyle = `rgba(23,18,25,${0.8 * k})`;
      ctx.lineWidth = 0.018;
      for (const q of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(q * 0.17, -0.05, 0.07, 0, 3.5 * Math.PI);
        ctx.stroke();
      }
    } else if (name === "shadow-face") {
      ctx.fillStyle = `rgba(30,27,75,${0.28 * k})`;
      ctx.beginPath();
      ctx.ellipse(0, -0.12, 0.44, 0.3, 0, Math.PI, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Background sets shipped with M2D (8 sets x day/evening/night plates). */
export const M2D_SETS = Object.freeze([
  "cafe",
  "home",
  "beach",
  "club",
  "library",
  "office",
  "street",
  "bedroom",
]);
export const M2D_SET_VARIANTS = Object.freeze(["day", "evening", "night"]);
export function m2dSetPlate(place, light) {
  const key = String(place === "Meeting Room" ? "office" : place || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  const set =
    M2D_SETS.find((name) => key.includes(name)) ||
    (key.includes("nightclub") ? "club" : null);
  if (!set) return null;
  const variant = /night/i.test(light || "")
    ? "night"
    : /evening|sunset|dusk/i.test(light || "")
      ? "evening"
      : "day";
  return {
    set,
    variant,
    path: `src/rig/m2d/backgrounds/variants/${set}-${variant}.svg`,
  };
}

/** Hard QA gates: mouth moves 100%, no frozen pose >3s, apex within 80ms. */
export const m2dQA = (input) => evaluateQA(input);
/** Paper grain + boiling line + line wobble render-pass spec. */
export const m2dRenderPass = (input) => renderPassSpec(input);
