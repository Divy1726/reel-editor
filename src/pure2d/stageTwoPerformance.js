// Stage-two universal performance wiring (2026-12-25 audit fix).
//
// ROOT CAUSE found: core cast (Clay Boy/Arlo/Kian...) always render through
// the articulated inkActor skeleton, so acting/performance/pure2d channels
// move limbs, face and body every frame. The 17 stage-two characters, in
// ordinary dialogue actions (Stand/Talk/Listen/React/Laugh/Cry/Argue),
// take the cardPose path on script-to-reel (drawSheetActor): the authored
// SVG pose is kept and only head/torso/mouth/eye/arm layers move. Result:
// identity is present, movement/facial/body acting is near-static — the
// exact gap Divy reported. It is a wiring gap, not a card-art gap.
//
// FIX: this module gives every stage-two character the SAME universal
// channels core gets — rubber squash/stretch, lean, recoil, head pop,
// brow/eye/mouth extremes, arm swing — as sheet-deformation deltas the
// card renderer applies on top of the authored pose, driven by the same
// stress clock (anticipation dip -> snap -> overshoot -> long hold, the
// Not Your Type timing). Identity-locked per character: rubber amount,
// head/mouth/eye scale and signature timing differ per character so the
// silhouette stays instantly recognisable while it acts. Pure 2D,
// deterministic, additive; defaults unchanged when unused.

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x) => {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
};

// Instant-recognition identity + acting ranges per character.
// rubber: squash/stretch amount (kids/absurd high, adults lower).
// cues: what a viewer must read in <1s with no label.
export const STAGE_TWO_IDENTITY = Object.freeze({
  joey: {
    rubber: 0.7,
    head: 1.0,
    mouth: 1.15,
    eyes: 1.0,
    signature: "how-you-doin tilt + sandwich protect",
    cues: "dark quiff, leather jacket, normal sandwich, grin",
  },
  rachel: {
    rubber: 0.55,
    head: 0.98,
    mouth: 1.05,
    eyes: 1.05,
    signature: "hair flip + handbag swing",
    cues: "layered dirty-blonde, Ralph Lauren shirt, handbag",
  },
  monica: {
    rubber: 0.6,
    head: 0.98,
    mouth: 1.1,
    eyes: 1.0,
    signature: "spatula wrist-flick + scold point",
    cues: "dark wavy hair, red top, apron, spatula",
  },
  dekisugi: {
    rubber: 0.8,
    head: 1.12,
    mouth: 1.0,
    eyes: 1.15,
    signature: "smart nod, book cradled at hip",
    cues: "diagonal fringe wedge + cowlick, mint shirt, book",
  },
  shizuka: {
    rubber: 0.85,
    head: 1.12,
    mouth: 1.0,
    eyes: 1.2,
    signature: "violin bow sway",
    cues: "twin pigtails pink bows, pink dress, violin",
  },
  nobita: {
    rubber: 0.95,
    head: 1.15,
    mouth: 1.2,
    eyes: 1.1,
    signature: "cry fountain + slump",
    cues: "huge round glasses, yellow shirt, tears",
  },
  shinchan: {
    rubber: 1.0,
    head: 1.2,
    mouth: 1.3,
    eyes: 0.95,
    signature: "buri-buri hip dance",
    cues: "potato head, thick brows, red tee, huge cheeks",
  },
  nene: {
    rubber: 0.9,
    head: 1.12,
    mouth: 1.15,
    eyes: 1.05,
    signature: "rabbit punch x3",
    cues: "auburn pigtails, angry half-lid, bunny",
  },
  "ai-chan": {
    rubber: 0.8,
    head: 1.08,
    mouth: 1.1,
    eyes: 1.15,
    signature: "rich laugh + hair flip",
    cues: "blonde waves, red bow, pink dress",
  },
  peter: {
    rubber: 0.75,
    head: 1.05,
    mouth: 1.1,
    eyes: 1.0,
    signature: "belly laugh shake",
    cues: "pear gut, wire glasses, two-lobe chin crease, white shirt",
  },
  lois: {
    rubber: 0.6,
    head: 1.0,
    mouth: 1.15,
    eyes: 1.05,
    signature: "hands-on-hips scold",
    cues: "red bell bob, teal blouse, long oval jaw",
  },
  brian: {
    rubber: 0.65,
    head: 1.05,
    mouth: 1.0,
    eyes: 1.0,
    signature: "martini sip + ear lag",
    cues: "white dog, red collar, martini, deadpan",
  },
  "johnny-bravo": {
    rubber: 0.7,
    head: 0.95,
    mouth: 1.15,
    eyes: 0.9,
    signature: "flex + karate chop",
    cues: "inverted triangle, pompadour, shades, toothpick legs",
  },
  mitzi: {
    rubber: 0.6,
    head: 1.0,
    mouth: 1.05,
    eyes: 1.1,
    signature: "eye-roll + hair toss",
    cues: "hair over one eye, purple dress, sassy lashes",
  },
  popeye: {
    rubber: 0.8,
    head: 1.0,
    mouth: 1.2,
    eyes: 0.85,
    signature: "spinach muscle pop",
    cues: "squint, pipe, anchor forearms, spinach can",
  },
  olive: {
    rubber: 0.9,
    head: 1.0,
    mouth: 1.15,
    eyes: 1.1,
    signature: "noodle swoon sway",
    cues: "tall-thin noodle limbs, bun, long nose, red top",
  },
  "mean-man": {
    rubber: 0.55,
    head: 0.95,
    mouth: 1.1,
    eyes: 0.9,
    signature: "stomp shake",
    cues: "bull neck, black beard, protruding jaw, huge build",
  },
});

export const isStageTwo = (c) => !!c && Object.hasOwn(STAGE_TWO_IDENTITY, c.id);
export const identityFor = (c) =>
  isStageTwo(c) ? STAGE_TWO_IDENTITY[c.id] : null;

// Not Your Type beat timing on the shared stress clock:
// anticipation dip (110ms) -> snap (1 frame pop) -> overshoot -> hold.
export function beatPhase(s, t) {
  const at = (s?.start || 0) + t;
  const stress = [s?.directorBeat?.stress, s?.score?.stress].find(
    Number.isFinite,
  );
  if (stress != null) return envelope(at - stress);
  // Overlap neighbouring words instead of resetting the previous gesture
  // abruptly when the next word enters its anticipation window.
  let result = null,
    hasWords = false;
  for (const w of Array.isArray(s?.words) ? s.words : []) {
    if (!Number.isFinite(w?.at)) continue;
    hasWords = true;
    const d = at - w.at - 0.08;
    if (d < -0.11 || d > 1) continue;
    const phase = envelope(d);
    if (!result) result = phase;
    else {
      for (const k of ["snap", "hold", "anticipation"])
        result[k] = Math.max(result[k], phase[k]);
      if (Math.abs(d) < Math.abs(result.d)) result.d = d;
    }
  }
  return result || envelope(hasWords ? 1 : t - 0.28);
}
function envelope(d) {
  const anticipation = smooth((d + 0.11) / 0.11) * (1 - smooth(d / 0.03));
  const snap = smooth(d / 0.035) * (1 - smooth((d - 0.16) / 0.3));
  const hold = smooth((d - 0.05) / 0.08) * (1 - smooth((d - 0.55) / 0.4));
  return { d, anticipation, snap, hold };
}

const MOOD_GAIN = {
  shocked: 1.3,
  laughing: 1.25,
  crying: 1.1,
  shock: 1.3,
  angry: 1.2,
  laugh: 1.25,
  cry: 1.1,
  love: 1.0,
  smug: 0.8,
  sleepy: 0.4,
  neutral: 0.7,
};

/**
 * Universal acting deltas for one stage-two frame. The card renderer
 * applies sheet{} as a transform anchored at the feet (scale/lean/ty),
 * head{} to the head layer, face{} to brow/eye/mouth layers, arms{} as
 * swing offsets — same channels core cast gets from the skeleton, so
 * dialogue no longer freezes in the authored pose.
 */
export function stageTwoFrame(c, s = {}, t = 0, ctx = {}) {
  const id = identityFor(c);
  if (!id) return null;
  const mood = String(
    s.mood || s.expression || ctx.mood || "neutral",
  ).toLowerCase();
  const intensity = ctx.intensity ?? s.intensity;
  const gain =
    (MOOD_GAIN[mood] ?? 0.8) *
    clamp(Number.isFinite(intensity) ? intensity : 1, 0, 1.5);
  const { anticipation, snap, hold } = beatPhase(s, t);
  const breathe = Math.sin(t * 2.1 + (c.id.length % 5)) * 0.008;
  const r = id.rubber * gain;
  const squash = anticipation * 0.06 * r - snap * 0.09 * r;
  return {
    id: c.id,
    identity: id,
    mood,
    sheet: {
      scaleX: 1 + squash,
      scaleY: 1 - squash + breathe,
      lean: (snap * 0.06 - anticipation * 0.03) * r * (ctx.leanDir ?? 1),
      translateY: anticipation * 6 * r - snap * 10 * r,
      recoil: snap * r,
    },
    head: {
      tilt: (snap * 0.12 - anticipation * 0.05) * r,
      scale: id.head * (1 + snap * 0.05 * r),
      pop: snap * r,
    },
    face: {
      brow:
        (mood === "angry" ? -1 : mood.startsWith("shock") ? 1 : 0.4) *
        (0.4 + snap) *
        r,
      eyePop: id.eyes * (1 + snap * 0.18 * r),
      mouthScale: id.mouth * (1 + snap * 0.22 * r + hold * 0.06 * r),
      blink: hold > 0.7 ? 0 : undefined,
    },
    arms: { swing: snap * 0.35 * r, followThrough: hold * 0.12 * r },
    signature: { name: id.signature, amount: snap * r, hold },
    timing: { anticipation, snap, hold },
  };
}

/** QA gate: dialogue frames must actually move (the reported bug). */
export function qaStageTwoFrame(frame) {
  if (!frame) return { ok: false, reason: "no frame" };
  const move =
    Math.abs(frame.sheet.scaleY - 1) +
    Math.abs(frame.sheet.lean) +
    Math.abs(frame.head.tilt) +
    Math.abs(frame.face.mouthScale - frame.identity.mouth);
  return { ok: move > 0.01 || frame.timing.hold > 0, move };
}
