// Pure-2D emotion arcs — suppress → explode → recover, with memory.
// A character who has been swallowing it for three shots does not explode
// like a character hearing it fresh: the memory parameter (0..1, carried
// suppression) lowers the explosion threshold, enlarges the burst, slows
// recovery and leaves a residual baseline. Closed-form in t, seek-safe.
//
// Adult/political: the explosion's rubber channels are damped by
// ADULT_DAMP — suppression and residual stay fully readable (a leader
// visibly holding it in, then a controlled crack, never a cartoon pop).
import { clamp, smooth, familyOf, dampFor, stressAt } from "./locomotion.js";

// Moods that suppress then blow vs. moods that leak steadily.
const VOLATILE = new Set(["Angry", "Shocked", "Nervous", "Suspicious", "Embarrassed"]);

/**
 * Sample the arc at shot time t.
 * ctx: { character, memory (0..1 carried suppression from prior shots),
 *        explodeAt (absolute seconds; default = stress landmark) }
 * Returns phase, level (0 calm..1 peak), tension (suppression build),
 * release (explosion burst), residual (post-recovery baseline) and the
 * render channels they drive.
 */
export function emotionArc(s, t, ctx = {}) {
  const family = familyOf(s, ctx.character || ctx.c);
  const damp = dampFor(family);
  const memory = clamp(ctx.memory ?? s.memory ?? 0);
  const energy = clamp(s.intensity ?? 0.85);
  const mood = s.mood || "Neutral";
  const volatile = VOLATILE.has(mood);
  const at = (s.start || 0) + t;
  // Memory pulls the explosion earlier: they were already near the edge.
  const explodeAt = (ctx.explodeAt ?? stressAt(s, t)) - memory * 0.18;
  const d = at - explodeAt;
  const shotStart = s.start || 0;

  // Suppression: tension ramps from shot start (seeded by memory) to the
  // explosion point, with micro-leaks (tremble/jaw) growing near the edge.
  const suppressSpan = Math.max(0.25, explodeAt - shotStart);
  const build = clamp((at - shotStart) / suppressSpan);
  const tension = d < 0
    ? clamp(memory * 0.55 + build * (0.45 + 0.4 * memory)) * energy
    : clamp(memory * 0.55 + 0.85) * Math.exp(-d * 3.2) * energy;

  // Explosion: fast attack, decay slowed by memory (harder to come down).
  const burstSize = (volatile ? 1 : 0.55) * (0.65 + 0.6 * memory) * energy;
  const release = d < 0 ? 0
    : burstSize * smooth(d / 0.07) * Math.exp(-d * (2.6 - 1.3 * memory));

  // Recovery: exponential settle to a residual floor set by memory —
  // they do not return to who they were before the line.
  const residual = clamp(memory * 0.4 + (volatile ? 0.12 : 0.04)) * energy;
  const recover = d < 0 ? 0 : residual + (1 - residual) * Math.exp(-d * (1.9 - 0.9 * memory)) * burstSize;

  const level = clamp(d < 0 ? tension * 0.75 : Math.max(release, recover * 0.8));
  const phase = d < -0.02 ? "suppress" : d < 0.35 ? "explode" : "recover";
  const leak = tension * clamp(build * 1.4 - 0.3); // micro-leaks near edge
  return {
    family, mood, phase, memory, level, tension, release, residual,
    explodeAt,
    channels: {
      // Suppression leaks (readable even for adults).
      jawClench: clamp(tension * 0.8) * (0.5 + 0.5 * damp),
      tremble: Math.sin(at * 29) * 0.012 * leak * damp,
      lidTighten: clamp(tension * 0.6) * (0.5 + 0.5 * damp),
      breathHold: d < 0 ? clamp(build) : clamp(1 - d * 3),
      // Explosion rubber (full core, 0.28 adult).
      squash: clamp(release) * 0.18 * damp,
      stretch: clamp(release * Math.exp(-Math.max(0, d - 0.12) * 6)) * 0.14 * damp,
      eyePop: clamp(release) * (mood === "Shocked" ? 0.9 : 0.45) * damp,
      mouthScale: 1 + clamp(release) * 0.7 * damp,
      shake: Math.sin(at * 34) * 0.02 * clamp(release) * damp,
      // Recovery residue: shoulders stay up, gaze stays hard.
      shoulderRaise: clamp(residual + tension * 0.3),
      gazeHard: clamp(residual * 1.4 + tension * 0.4),
    },
  };
}

/**
 * Chain arcs across a shot list, carrying memory forward: each shot's
 * unresolved tension (residual + unreleased suppression) seeds the next.
 * Pure fold — returns [{shot, memoryIn, memoryOut, arcAt(t)}] helpers.
 */
export function emotionArcChain(shots, ctx = {}) {
  let memory = clamp(ctx.memory ?? 0);
  return shots.map((s) => {
    const memoryIn = memory;
    const endT = Math.max(0.1, (s.end - s.start) || 2);
    const endArc = emotionArc(s, endT, { ...ctx, memory: memoryIn });
    // What wasn't discharged carries over, decaying slightly between shots.
    memory = clamp((endArc.residual + endArc.tension * 0.5) * 0.85);
    return {
      shot: s, memoryIn, memoryOut: memory,
      arcAt: (t) => emotionArc(s, t, { ...ctx, memory: memoryIn }),
    };
  });
}
