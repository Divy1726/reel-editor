// Pure-2D layer entry point — locomotion, contact, turnaround, cloth/hair,
// face depth, voice drive, emotion arcs, crowd, evidence inserts.
// Additive: nothing here replaces existing pose/render systems. Every
// module is a pure deterministic function of (shot, t, ctx); core cast
// full absurd, adult/political rubber damped by ADULT_DAMP (0.28), new
// characters auto-wired from params with no registration.
export * from "./body.js";
export * from "./locomotion.js";
export * from "./contact.js";
export * from "./propContact.js";
export * from "./stageTwoPerformance.js";
export * from "./turnaround.js";
export * from "./clothHair.js";
export * from "./faceDepth.js";
export * from "./voiceDrive.js";
export * from "./emotionArcs.js";
export * from "./crowd.js";
export * from "./evidence.js";
// Open-world places + effects/presets/consume/taste/A-B (namespaced to
// avoid helper-name collisions: ADULT_DAMP/clamp/familyOf exist per module).
export * as places from "./places.js";
export * as placeRender from "./placeRender.js";
export * as effects from "./effects.js";
export * as presets from "./presets.js";
export * as consume from "./consume.js";
export * as taste from "./taste.js";
export * as abHarness from "./abHarness.js";

import { locomotion, familyOf } from "./locomotion.js";
import { contact, contactKind } from "./contact.js";
import { clothHair } from "./clothHair.js";
import { faceDepth } from "./faceDepth.js";
import { voiceDrive } from "./voiceDrive.js";
import { emotionArc } from "./emotionArcs.js";
import { crowd } from "./crowd.js";
import { evidenceInsert, evidenceKind } from "./evidence.js";
import { headAnchors, solvePropContact, qaPropContact } from "./propContact.js";
import { stageTwoFrame } from "./stageTwoPerformance.js";

/**
 * Everything a pure-2D renderer needs for one frame. Contact/crowd/
 * evidence only compute when the shot calls for them (ctx flags or
 * gesture inference), so plain dialogue shots stay cheap.
 * ctx: { character, partner, envelope, memory, crowd: {count,...}|true,
 *        evidence: {...}|true, wind, velocity, ...module ctx passthrough }
 */
export function pure2dFrame(s, t, ctx = {}) {
  if (s?.pure2d === false) return null;
  const loco = locomotion(s, t, ctx);
  const kind = contactKind(s, ctx);
  return {
    family: familyOf(s, ctx.character || ctx.c),
    locomotion: loco,
    cloth: clothHair(s, t, { ...ctx, velocity: ctx.velocity ?? loco.speed,
      facing: loco.facing }),
    face: faceDepth(s, t, ctx),
    voice: voiceDrive(s, t, ctx),
    emotion: emotionArc(s, t, ctx),
    contact: kind !== "none" || ctx.partner
      ? contact(s, t, { ...ctx, kind: kind === "none" ? undefined : kind }) : null,
    crowd: ctx.crowd ? crowd(s, t, ctx.crowd === true ? {} : ctx.crowd) : null,
    evidence: ctx.evidence || s.evidence
      ? evidenceInsert(s, t, ctx.evidence === true ? {} : ctx.evidence || {}) : null,
    evidenceKind: evidenceKind(s, ctx.evidence || {}),
    // Stage-two 17: same universal acting channels as core cast, as
    // sheet-deformation deltas (fixes frozen authored pose in dialogue).
    stageTwo: stageTwoFrame(ctx.character || ctx.c || {}, s, t, ctx),
    // Prop contact: Call -> phone speaker on ear, Drink -> mug rim on
    // mouth, or ctx.prop for book/violin/sandwich/spatula/martini/
    // spinach. Solved from head anchors, QA-gated in px.
    propContact: (() => {
      const prop = ctx.prop || (s.action === "Call" ? "phone"
        : s.action === "Drink" ? "mug" : null);
      if (!prop) return null;
      const anchors = headAnchors(ctx.character || ctx.c || {},
        { style: s.look, adult: ctx.adult, head: ctx.head });
      const sol = solvePropContact(prop, anchors,
        { phase: ctx.propPhase ?? 1, handSide: ctx.handSide });
      return { anchors, solution: sol, qa: qaPropContact(sol, anchors) };
    })(),
  };
}
