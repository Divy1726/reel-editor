// Pure-2D cloth & hair follow-through — braid, jacket hem/flaps, skirt,
// dupatta. Drawn lag springs, but SEEK-SAFE: no integrated state. Every
// item is a closed-form damped-oscillator response to known impulses
// (the shot's stress landmark, locomotion bob frequency, wind), summed
// analytically at time t. Scrub anywhere, get the same drawing.
//
// Core cast: big laggy swings. Adult/political: amplitude damped by
// ADULT_DAMP — a leader's jacket/dupatta settles with dignity.
import { clamp, familyOf, dampFor, stressAt } from "./locomotion.js";

export const CLOTH_ITEMS = Object.freeze(["braid", "jacket", "skirt", "dupatta", "hair"]);
// Per item: segment count, length (body-widths), spring freq (Hz), damping
// ratio, lag per segment (s), anchor offset from body centre.
const SPECS = Object.freeze({
  braid:   { segs: 7, len: 0.85, freq: 1.5, zeta: 0.16, lag: 0.045, anchor: { x: 0.18, y: -1.95 } },
  hair:    { segs: 5, len: 0.55, freq: 2.1, zeta: 0.22, lag: 0.03,  anchor: { x: 0, y: -2.05 } },
  jacket:  { segs: 4, len: 0.42, freq: 2.6, zeta: 0.30, lag: 0.025, anchor: { x: 0, y: -1.15 } },
  skirt:   { segs: 5, len: 0.55, freq: 1.9, zeta: 0.24, lag: 0.035, anchor: { x: 0, y: -0.95 } },
  dupatta: { segs: 8, len: 1.05, freq: 1.2, zeta: 0.13, lag: 0.055, anchor: { x: -0.15, y: -1.6 } },
});

/**
 * Closed-form underdamped spring response to impulses [{at, amp}]:
 * sum of A·e^(−ζωΔt)·sin(ωd·Δt) for Δt>0. This is the whole trick —
 * identical result whether you render frame 1 then 90, or seek to 90.
 */
export function springResponse(impulses, t, freq, zeta) {
  const w = 2 * Math.PI * freq, wd = w * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  let x = 0;
  for (const im of impulses) {
    const dt = t - im.at;
    if (dt <= 0) continue;
    x += im.amp * Math.exp(-zeta * w * dt) * Math.sin(wd * dt);
  }
  return x;
}

/** Which items a character wears — auto-wired from params, overridable. */
export function clothItemsFor(s, ctx = {}) {
  if (ctx.items) return ctx.items.filter((i) => SPECS[i]);
  const c = ctx.character || ctx.c || {};
  const items = ["jacket"];
  if (c.braid || c.style === "braid") items.push("braid");
  else if (["bob", "long", "bun"].includes(c.style)) items.push("hair");
  if (c.skirt) items.push("skirt");
  if (c.dupatta) items.push("dupatta");
  const text = [s.gesture, s.note].filter(Boolean).join(" ");
  if (/dupatta/i.test(text) && !items.includes("dupatta")) items.push("dupatta");
  if (/braid/i.test(text) && !items.includes("braid")) items.push("braid");
  return items;
}

/**
 * Sample cloth/hair at shot time t.
 * ctx: { character, items, velocity (body x-speed), bobFreq (Hz from
 *        locomotion), wind (-1..1), facing }
 * Returns per item: anchor, segment points [{x,y,angle}] root->tip with
 * increasing lag, sway angle, lift. Points are body-relative; the
 * renderer adds the actor position.
 */
export function clothHair(s, t, ctx = {}) {
  const family = familyOf(s, ctx.character || ctx.c);
  const damp = dampFor(family);
  const energy = clamp(s.intensity ?? 0.85);
  const stressLocal = stressAt(s, t) - (s.start || 0);
  const velocity = ctx.velocity ?? 0;
  const wind = clamp(ctx.wind ?? 0.15, -1, 1);
  const facing = ctx.facing ?? 1;
  const out = { family, items: {} };

  for (const name of clothItemsFor(s, ctx)) {
    const spec = SPECS[name];
    // Impulses: shot start (entrance settle), stress landmark (the beat
    // whips cloth), plus continuous forcing from bob + wind as sinusoids.
    const impulses = [
      { at: 0.02, amp: 0.35 * energy },
      { at: Math.max(0.05, stressLocal), amp: 0.8 * energy },
    ];
    if (ctx.impulses) impulses.push(...ctx.impulses);
    const bobFreq = ctx.bobFreq ?? 1.9;
    const points = [];
    let px = spec.anchor.x, py = spec.anchor.y;
    for (let i = 0; i < spec.segs; i++) {
      const k = (i + 1) / spec.segs;               // 0 root .. 1 tip
      const lagT = t - spec.lag * i;               // tip trails the root
      const spring = springResponse(impulses, Math.max(0, lagT), spec.freq, spec.zeta);
      const bob = Math.sin(2 * Math.PI * bobFreq * lagT) * 0.05 * Math.abs(velocity);
      // Steady lean: cloth streams opposite travel, lifts with wind.
      const stream = clamp(-velocity * 0.35, -0.6, 0.6) + wind * 0.22;
      const sway = (spring * 0.55 + bob + stream) * k * damp * energy;
      const lift = clamp(Math.abs(velocity) * 0.12 + Math.max(0, wind) * 0.1, 0, 0.4) * k * damp;
      const angle = sway;                          // radians from straight down
      const segLen = spec.len / spec.segs;
      px += Math.sin(angle) * segLen * facing;
      py += Math.cos(angle) * segLen * (1 - lift * 0.5);
      points.push({ x: px, y: py, angle });
    }
    const tip = points[points.length - 1];
    out.items[name] = {
      anchor: { ...spec.anchor }, points,
      sway: tip.angle, lift: clamp(Math.abs(tip.x - spec.anchor.x)),
      // Hem flare for skirt/jacket/dupatta edges (renderer width scale).
      flare: 1 + Math.abs(tip.angle) * 0.6 * damp,
    };
  }
  return out;
}
