// Pure-2D locomotion — walk / side-step / enter / exit / slide / hop / run
// for the hand-drawn M2D cast. Pure and deterministic: locomotion(shot, t,
// ctx) is a closed-form function of shot time t (seconds into the shot), so
// seeking, scrubbing and re-rendering always agree. Units are body-widths
// for x/y offsets and radians for angles; the canvas renderer scales them.
//
// Conventions mirror src/performance/score.js (shot {start,end,mood,
// gesture,score,words}); helpers are mirrored locally so this folder stays
// self-contained. Core cast gets full absurd rubber; the adult/political
// family keeps its translation (leaders still walk) but every rubber
// channel — bob, squash, smear, arm swing — is damped by ADULT_DAMP.
// New characters auto-wire: family derives from portrait/adult flags.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x) => { const v = clamp(x); return v * v * (3 - 2 * v); };
export const ADULT_DAMP = 0.28;
export function familyOf(s, c) {
  if (s?.family === "adult" || c?.portrait || s?.adult) return "adult";
  return "core";
}
export const dampFor = (family) => (family === "adult" ? ADULT_DAMP : 1);
/** Stress landmark, same rule as score.js stressAt. */
export function stressAt(s, t) {
  const at = (s.start || 0) + t;
  const word = s.words?.findLast((w) => w.at <= at + 0.12);
  return s.directorBeat?.stress ?? s.score?.stress ??
    (word ? word.at + 0.08 : (s.start || 0) + 0.28);
}
/** Deterministic 0..1 hash of a string/number seed (auto-wire identity). */
export function hash01(seed) {
  let h = 2166136261;
  const str = String(seed ?? "core");
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 100000) / 100000;
}
const TAU = Math.PI * 2;
const instructionOf = (s) =>
  [s.gesture, s.direction, s.note, s.timing?.notes, s.action].filter(Boolean).join(" ");

export const LOCOMOTION_MODES = Object.freeze(
  ["walk", "sideStep", "enter", "exit", "slide", "hop", "run", "idle"]);
const MODE_RULES = [
  [/side.?step|shuffle (?:side|over)|scoot/i, "sideStep"],
  [/slide|skid|glide in/i, "slide"],
  [/hop|bounce (?:in|over)|skip/i, "hop"],
  [/run|rush|dash|sprint|chase/i, "run"],
  [/enter|walk in|come in|arrive/i, "enter"],
  [/exit|walk out|leave|storm out/i, "exit"],
  [/walk|stroll|pace/i, "walk"],
];
export function locomotionMode(s, ctx = {}) {
  if (ctx.mode && LOCOMOTION_MODES.includes(ctx.mode)) return ctx.mode;
  if (s.locomotion && LOCOMOTION_MODES.includes(s.locomotion)) return s.locomotion;
  const hit = MODE_RULES.find(([re]) => re.test(instructionOf(s)));
  return hit ? hit[1] : "idle";
}

// Per-mode gait constants: steps/sec, stride (body-widths), bob height,
// arm-swing amplitude, forward lean, smear threshold on swing velocity.
const GAITS = Object.freeze({
  walk:     { freq: 1.9, stride: 0.42, bob: 0.045, arm: 0.55, lean: 0.06, smearAt: 9 },
  sideStep: { freq: 2.6, stride: 0.30, bob: 0.030, arm: 0.25, lean: 0.02, smearAt: 9 },
  enter:    { freq: 2.3, stride: 0.50, bob: 0.055, arm: 0.70, lean: 0.10, smearAt: 6.5 },
  exit:     { freq: 2.3, stride: 0.50, bob: 0.055, arm: 0.70, lean: 0.10, smearAt: 6.5 },
  slide:    { freq: 0,   stride: 0,    bob: 0.012, arm: 0.90, lean: -0.22, smearAt: 3 },
  hop:      { freq: 1.6, stride: 0.55, bob: 0.16,  arm: 0.80, lean: 0.08, smearAt: 7 },
  run:      { freq: 3.4, stride: 0.85, bob: 0.085, arm: 1.05, lean: 0.24, smearAt: 4.5 },
  idle:     { freq: 0,   stride: 0,    bob: 0.008, arm: 0.05, lean: 0,    smearAt: 99 },
});

/**
 * One leg of the cycle. phase 0..1 per stride; stance half plants the foot
 * (footX locked in world space while the body passes over it), swing half
 * lifts and reaches. Smear flags frames where swing velocity is high
 * enough that the renderer should draw a smeared leg wedge instead.
 */
function legCycle(phase, gait, bodyX, dir, damp) {
  const p = ((phase % 1) + 1) % 1;
  const stance = p < 0.5;
  // Swing offset relative to hip: linear back-to-front in stance (cancels
  // body travel => planted), eased reach in swing.
  const rel = stance
    ? gait.stride * (0.5 - 2 * p)                // +stride/2 -> -stride/2: cancels body travel
    : gait.stride * (-0.5 + smooth((p - 0.5) * 2));
  const lift = stance ? 0 : Math.sin((p - 0.5) * Math.PI) * gait.bob * 2.2 * damp;
  const swingVel = stance ? 0
    : gait.stride * Math.PI * Math.cos((p - 0.5) * TAU) * gait.freq;
  return {
    phase: p, planted: stance,
    swing: rel * dir,                       // hip-relative foot x
    footX: bodyX + rel * dir,               // world foot x (locked in stance)
    lift, knee: stance ? 0.08 : 0.35 + 0.55 * Math.sin((p - 0.5) * Math.PI),
    smear: Math.abs(swingVel) > gait.smearAt && damp === 1,
    smearAmount: clamp(Math.abs(swingVel) / 10) * damp,
  };
}

/**
 * Sample locomotion at shot time t.
 * ctx: { character|c, mode, from (x start), to (x end), facing (1|-1),
 *        turnAt (seconds into shot to flip direction), speed (multiplier) }
 * Returns body offset, facing/flip, legs with planting + smear, opposite
 * arm swing, bob/squash/lean, dust cue and parallax layer speeds (in
 * body-widths/sec, negative = background scrolls against travel).
 */
export function locomotion(s, t, ctx = {}) {
  const family = familyOf(s, ctx.character || ctx.c);
  const damp = dampFor(family);
  const mode = locomotionMode(s, ctx);
  const gait = GAITS[mode];
  const dur = Math.max(0.2, (s.end - s.start) || 2);
  const u = clamp(t / dur);
  const energy = clamp(s.intensity ?? 0.85);
  const speedMul = ctx.speed ?? 1;

  // Travel: enter/exit/slide cross the frame; walk/run/hop/sideStep move
  // from ctx.from to ctx.to (default: march in place, parallax does travel).
  const from = ctx.from ?? (mode === "enter" || mode === "slide" ? -2.4
    : mode === "exit" ? 0 : 0);
  const to = ctx.to ?? (mode === "exit" ? 2.4 : 0);
  const travel = to - from;
  let ease;
  if (mode === "slide") ease = 1 - Math.pow(1 - u, 3);          // friction glide
  else if (mode === "enter") ease = smooth(u / 0.72);            // arrive, then act
  else if (mode === "exit") ease = smooth((u - 0.18) / 0.82);    // act, then leave
  else ease = u;                                                 // steady march
  const x = from + travel * ease;
  const vx = travel * (mode === "slide" ? 3 * Math.pow(1 - u, 2) / dur
    : mode === "enter" || mode === "exit" ? 1.5 / dur : 1 / dur) * speedMul;

  // Direction + flip: facing follows travel unless pinned; a turnAt flip
  // squashes scaleX through zero with a rubber squash at the midpoint.
  let facing = ctx.facing ?? (travel < 0 ? -1 : 1);
  let flip = facing, flipSquash = 0;
  if (ctx.turnAt != null) {
    const k = clamp((t - ctx.turnAt) / 0.22);
    flip = facing * (1 - 2 * smooth(k));
    flipSquash = Math.sin(k * Math.PI) * 0.18 * damp;
    if (k >= 1) facing = -facing;
  }

  // Gait phase from distance travelled when moving, else from time, so
  // feet never skate: phase advances stride-length per cycle.
  const dist = Math.abs(travel * ease);
  const phase = gait.stride > 0 && travel !== 0
    ? dist / (gait.stride * 2)
    : t * gait.freq * speedMul;
  const moving = gait.freq > 0 && (travel === 0 ? u < 1 : ease > 0.001 && ease < 0.999);
  const amp = moving ? 1 : clamp(1 - Math.abs(u - 0.5) * 0); // settle handled by ease

  const bobPhase = phase * TAU * 2; // two bobs per stride
  let bob = Math.abs(Math.sin(bobPhase / 2)) * gait.bob * damp * energy;
  let squash = Math.cos(bobPhase) * 0.05 * damp * (moving ? 1 : 0.3);
  if (mode === "hop") { // parabolic arcs, squash on landing
    const hp = (t * gait.freq * speedMul) % 1;
    bob = (4 * hp * (1 - hp) * gait.bob + 0.02) * damp;
    squash = (hp < 0.12 || hp > 0.9 ? 0.16 : -0.08) * damp;
  }
  if (mode === "slide") squash = 0.10 * (1 - u) * damp; // crouch into the skid

  const legs = {
    left: legCycle(phase, gait, x, facing, damp),
    right: legCycle(phase + 0.5, gait, x, facing, damp),
  };
  if (mode === "sideStep") { // facing camera: legs cross, no forward reach
    legs.left.swing *= 0.6; legs.right.swing *= 0.6;
    legs.left.cross = Math.sin(phase * TAU) * 0.5;
    legs.right.cross = -legs.left.cross;
  }
  if (mode === "slide" || mode === "idle") { // planted stance, arms balance
    legs.left = { ...legs.left, planted: true, swing: 0.28 * facing, lift: 0, smear: mode === "slide" && u < 0.3 && damp === 1, smearAmount: (1 - u) * damp };
    legs.right = { ...legs.right, planted: true, swing: -0.28 * facing, lift: 0, smear: false, smearAmount: 0 };
  }
  // Arms swing opposite the same-side leg; slide/hop throw them wide.
  const armSwing = Math.sin(phase * TAU) * gait.arm * damp * energy * amp;
  const arms = mode === "slide" || mode === "hop"
    ? { left: -gait.arm * damp, right: gait.arm * damp, spread: 1 }
    : { left: armSwing, right: -armSwing, spread: 0.25 };

  const groundSpeed = travel !== 0 ? vx : gait.stride * 2 * gait.freq * facing * (moving ? 1 : 0);
  return {
    mode, family, x, y: -bob, bob, facing, flip, flipSquash,
    lean: gait.lean * facing * (0.4 + 0.6 * damp) * energy,
    squash, stretch: -squash * 0.7, phase: ((phase % 1) + 1) % 1,
    legs, arms, speed: groundSpeed,
    dust: mode === "slide" ? (1 - u) * damp
      : mode === "run" || mode === "hop" ? 0.5 * damp * energy : 0,
    skid: mode === "slide" ? clamp(1 - u * 1.4) : 0,
    // Parallax: far layers crawl, foreground whips past.
    parallax: { bg: -groundSpeed * 0.15, mid: -groundSpeed * 0.45, fg: -groundSpeed * 1.3 },
  };
}
