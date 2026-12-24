// Pure-2D two-actor contact solver — hand-hold, hug (merged silhouette),
// push, prop pass, shoulder tap, plus contact shadows. Deterministic and
// seek-safe: contact(shot, t, ctx) solves both actors' positions, hand
// targets and shadow ellipses from shot time alone. Units: body-widths,
// origin at ground centre between the pair, y up-negative (canvas style:
// hands/heads have negative y, ground is 0).
//
// Core cast leans/recoils full absurd; if either actor is adult/political
// that actor's rubber (lean, bounce, recoil) is damped by ADULT_DAMP while
// the contact geometry itself (hands meeting, gap) stays exact — a leader
// still holds the hand, just without the cartoon wobble.
import { clamp, smooth, familyOf, dampFor, stressAt } from "./locomotion.js";

export const CONTACT_KINDS = Object.freeze(
  ["handHold", "hug", "push", "propPass", "shoulderTap", "none"]);
const KIND_RULES = [
  [/hug|embrace/i, "hug"],
  [/hold(?:s|ing)? hands|hand.?hold|clasp/i, "handHold"],
  [/push|shove/i, "push"],
  [/pass|hand (?:over|him|her|the)|give (?:him|her|the)/i, "propPass"],
  [/tap.*shoulder|shoulder.*tap|pat.*shoulder/i, "shoulderTap"],
];
// Solved centre-to-centre gap per kind (body-widths).
const GAP = Object.freeze({
  handHold: 1.15, hug: 0.62, push: 1.05, propPass: 1.3, shoulderTap: 1.2, none: 1.6,
});
export function contactKind(s, ctx = {}) {
  if (ctx.kind && CONTACT_KINDS.includes(ctx.kind)) return ctx.kind;
  if (s.contact && CONTACT_KINDS.includes(s.contact)) return s.contact;
  const text = [s.gesture, s.direction, s.note, s.action].filter(Boolean).join(" ");
  return KIND_RULES.find(([re]) => re.test(text))?.[1] || "none";
}
const gauss = (d, w) => Math.exp(-((d / w) ** 2));

/**
 * ctx: { kind, a: {x, character}, b: {x, character}, prop: "phone"|... }
 * Actors start at ctx.a.x / ctx.b.x (default -0.9 / +0.9) and ease into
 * the solved gap; hands are solved so they actually meet at the contact
 * point instead of each actor posing independently.
 */
export function contact(s, t, ctx = {}) {
  const kind = contactKind(s, ctx);
  const dur = Math.max(0.2, (s.end - s.start) || 2);
  const u = clamp(t / dur);
  const dampA = dampFor(familyOf(s, ctx.a?.character || ctx.a?.c));
  const dampB = dampFor(familyOf({ ...s, family: ctx.b?.family }, ctx.b?.character || ctx.b?.c));
  const energy = clamp(s.intensity ?? 0.85);
  const stressD = (s.start || 0) + t - stressAt(s, t);

  const startA = ctx.a?.x ?? -0.9, startB = ctx.b?.x ?? 0.9;
  const mid = (startA + startB) / 2;
  const gap = GAP[kind];
  const settle = smooth(u / 0.35); // walk/step into contact range
  let ax = startA + (mid - gap / 2 - startA) * settle;
  let bx = startB + (mid + gap / 2 - startB) * settle;
  let aLean = 0, bLean = 0, aY = 0, bY = 0, impact = 0;
  // Idle breathing bob so held poses stay alive (damped for adults).
  aY -= Math.sin(t * 2.1) * 0.012 * dampA;
  bY -= Math.sin(t * 2.1 + 1.3) * 0.012 * dampB;

  const shoulderY = -1.55, hipY = -0.95;
  let handA = { x: ax + 0.32, y: hipY }, handB = { x: bx - 0.32, y: hipY };
  let contactPoint = null, overlap = 0, prop = null;
  let headOffset = { a: 0, b: 0 }, turnB = 0;

  if (kind === "handHold") {
    // Clasp point between them at hip height, gentle swing; both inner
    // hands solve exactly onto it (fingers interlock offset by 0.03).
    const swing = Math.sin(t * 1.7) * 0.06 * Math.min(dampA, dampB) * energy;
    contactPoint = { x: mid + swing, y: hipY + 0.08 + Math.abs(Math.sin(t * 1.7)) * -0.03 };
    const reach = smooth((u - 0.1) / 0.3);
    handA = { x: handA.x + (contactPoint.x - 0.03 - handA.x) * reach,
              y: handA.y + (contactPoint.y - handA.y) * reach };
    handB = { x: handB.x + (contactPoint.x + 0.03 - handB.x) * reach,
              y: handB.y + (contactPoint.y - handB.y) * reach };
    aLean = 0.05 * dampA; bLean = -0.05 * dampB; // lean toward each other
  } else if (kind === "hug") {
    // Silhouettes merge: gap closes to 0.62, arms wrap behind the partner's
    // back, heads offset to opposite sides so both faces stay readable.
    const squeeze = smooth((u - 0.15) / 0.35) * (1 + 0.12 * gauss(stressD, 0.3));
    overlap = clamp(squeeze) * 0.55;
    ax += 0.06 * squeeze; bx -= 0.06 * squeeze;
    handA = { x: bx + 0.30, y: shoulderY + 0.35 };   // behind B's back
    handB = { x: ax - 0.30, y: shoulderY + 0.5 };
    contactPoint = { x: mid, y: shoulderY + 0.3 };
    aLean = 0.10 * squeeze * dampA; bLean = -0.10 * squeeze * dampB;
    const rock = Math.sin(t * 1.4) * 0.03 * Math.min(dampA, dampB);
    aLean += rock; bLean += rock;
    headOffset = { a: -0.16 * squeeze, b: 0.16 * squeeze };
  } else if (kind === "push") {
    // A lunges at the stress landmark; B recoils on a closed-form damped
    // spring (seek-safe) and staggers back, arms windmilling (core only).
    const hit = gauss(stressD, 0.06);
    const recoil = stressD > 0
      ? Math.exp(-stressD * 2.6) * Math.sin(stressD * 7) * 0.5 : 0;
    impact = hit;
    ax += 0.22 * gauss(stressD - 0.02, 0.12) * (0.4 + 0.6 * dampA);
    bx += Math.max(0, recoil) * (0.45 + 0.55 * dampB) * energy;
    aLean = 0.28 * gauss(stressD, 0.14) * (0.35 + 0.65 * dampA);
    bLean = -0.3 * Math.max(0, recoil) * (0.35 + 0.65 * dampB);
    handA = { x: bx - 0.34, y: shoulderY + 0.25 };   // palms on B's chest
    handB = { x: bx + 0.4, y: shoulderY - 0.1 - Math.abs(recoil) * 0.3 * dampB };
    contactPoint = { x: bx - 0.34, y: shoulderY + 0.25 };
    bY -= Math.abs(recoil) * 0.08 * dampB;
  } else if (kind === "propPass") {
    // Prop arcs hand-to-hand; holder flips at the midpoint, both hands
    // track it so the pass reads as given, not teleported.
    const pass = smooth((u - 0.3) / 0.35);
    const from = { x: ax + 0.38, y: hipY - 0.25 }, to = { x: bx - 0.38, y: hipY - 0.25 };
    prop = {
      kind: ctx.prop || s.prop || "phone",
      x: from.x + (to.x - from.x) * pass,
      y: from.y + (to.y - from.y) * pass - Math.sin(pass * Math.PI) * 0.18,
      rot: Math.sin(pass * Math.PI) * 0.4 * Math.min(dampA, dampB),
      holder: pass < 0.5 ? "a" : "b",
    };
    handA = pass < 0.55 ? { x: prop.x - 0.05, y: prop.y + 0.06 } : { x: ax + 0.3, y: hipY };
    handB = pass > 0.45 ? { x: prop.x + 0.05, y: prop.y + 0.06 } : { x: bx - 0.3, y: hipY };
    contactPoint = { x: prop.x, y: prop.y };
  } else if (kind === "shoulderTap") {
    // Two taps on B's near shoulder; B turns toward A after the second.
    const tapPulse = gauss((t % 0.9) - 0.35, 0.07) + gauss((t % 0.9) - 0.62, 0.07);
    const shoulder = { x: bx - 0.30, y: shoulderY };
    const reach = clamp(tapPulse) * smooth(u / 0.2);
    handA = { x: handA.x + (shoulder.x - handA.x) * reach,
              y: handA.y + (shoulder.y - handA.y) * reach };
    impact = clamp(tapPulse) * 0.6;
    bLean = -0.06 * clamp(tapPulse) * dampB;
    contactPoint = shoulder;
    turnB = smooth((t - 0.75) / 0.4); // head/body turn toward tapper
  }

  // Contact shadows: one ellipse per actor plus a merged darker pool
  // between them that strengthens as the gap closes (grounds the contact).
  const closeness = clamp(1.4 - (bx - ax));
  const shadows = [
    { x: ax, y: 0, rx: 0.42, ry: 0.09, alpha: 0.32 },
    { x: bx, y: 0, rx: 0.42, ry: 0.09, alpha: 0.32 },
    { x: mid, y: 0, rx: 0.3 + closeness * 0.35, ry: 0.08, alpha: 0.38 * closeness },
  ];
  return {
    kind, gap: bx - ax, contactPoint, overlap, impact, prop, shadows,
    a: { x: ax, y: aY, lean: aLean, facing: 1, hand: handA,
         headOffset: headOffset.a },
    b: { x: bx, y: bY, lean: bLean, facing: -1, hand: handB,
         headOffset: headOffset.b, turn: turnB },
  };
}
