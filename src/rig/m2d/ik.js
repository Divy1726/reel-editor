// Two-bone IK (arms / legs) — analytic, renderer-agnostic, with pole
// targets, cartoon stretch limits and soft joint limits. Plus a FABRIK
// chain solver for spines / hair strands / tails (3+ bones).
import { clamp, lerp } from './math.js';

/**
 * Default IK behaviour. maxStretch: how far past full reach the chain may
 * noodle-stretch (1 = rigid, 1.12 = 12% cartoon stretch). Joint limits are
 * the interior elbow/knee angle in radians (PI = straight).
 */
export const IK_DEFAULTS = Object.freeze({
  maxStretch: 1,           // rigid by default (backward compatible)
  softReachStart: 0.92,    // fraction of reach where soft clamping begins
  softReachStrength: 0.35, // how much of the last stretch is eased away
  minJointAngle: 0.12,     // elbow/knee never folds fully shut
  maxJointAngle: Math.PI - 0.02, // never hyperextends past straight
  softLimitBand: 0.18,     // rad band over which limits engage smoothly
});

/** Smooth clamp: identity inside, asymptotically approaches the bound. */
export function softClamp(v, lo, hi, softBand = 0.1) {
  if (softBand <= 0) return clamp(v, lo, hi);
  if (v > hi - softBand) return Math.min(hi - 1e-9, hi - softBand + softBand * Math.tanh((v - (hi - softBand)) / softBand));
  if (v < lo + softBand) return Math.max(lo + 1e-9, lo + softBand - softBand * Math.tanh(((lo + softBand) - v) / softBand));
  return v;
}

/**
 * Solve a 2-bone chain.
 * Backward compatible: solveTwoBone(root, target, l1, l2, bend)
 * Finer form: solveTwoBone(root, target, l1, l2, {
 *   bend, pole:{x,y}, poleWeight,       // pole = where elbow/knee points
 *   maxStretch,                          // e.g. 1.12 noodle-arm reach
 *   softReach,                           // ease last bit of reach, no pop
 *   jointLimits:{min,max,softBand},     // interior-angle limits
 * })
 * Returns elbow/end/angles plus jointAngle, effectiveLengths,
 * segmentScale (artwork stretch), limitApplied, poleSide, bend.
 */
export function solveTwoBone(root, target, l1, l2, bendOrOpts = 1) {
  if(![root?.x,root?.y,target?.x,target?.y,l1,l2].every(Number.isFinite))throw new Error('solveTwoBone: finite points and lengths required')
  if (!(l1 > 0) || !(l2 > 0)) throw new Error('solveTwoBone: lengths must be > 0');
  const opts = typeof bendOrOpts === 'object' && bendOrOpts !== null ? bendOrOpts : { bend: bendOrOpts };
  const maxStretch = Math.max(1, opts.maxStretch ?? IK_DEFAULTS.maxStretch);
  const limits = {
    min: opts.jointLimits?.min ?? IK_DEFAULTS.minJointAngle,
    max: opts.jointLimits?.max ?? IK_DEFAULTS.maxJointAngle,
    softBand: opts.jointLimits?.softBand ?? IK_DEFAULTS.softLimitBand,
  };
  const dx = target.x - root.x, dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const ux = rawDist < 1e-9 ? 1 : dx / rawDist;
  const uy = rawDist < 1e-9 ? 0 : dy / rawDist;

  // Reach window implied by joint limits: dist^2 = l1^2+l2^2-2*l1*l2*cos(a).
  const distForAngle = (a) => Math.sqrt(Math.max(0, l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(a)));
  let minReach = Math.max(Math.abs(l1 - l2) + 1e-6, distForAngle(limits.min));
  let maxReachRigid = Math.min(l1 + l2 - 1e-6, distForAngle(limits.max));
  if (minReach > maxReachRigid) { const mid = (l1 + l2) / 2; minReach = mid; maxReachRigid = mid + 1e-6; }

  // Cartoon stretch: only overshoot beyond rigid reach stretches segments.
  let segmentScale = 1;
  if (rawDist > maxReachRigid && maxStretch > 1) {
    segmentScale = clamp(rawDist / (l1 + l2), 1, maxStretch);
  }
  const el1 = l1 * segmentScale, el2 = l2 * segmentScale;
  // A stretched cartoon arm may go fully straight; rigid arms keep the limit.
  const maxReach = segmentScale > 1 ? (l1 + l2) * segmentScale - 1e-6 : maxReachRigid * segmentScale;
  const minReachEff = minReach * segmentScale;

  let dist = rawDist, softReachFactor = 1;
  if (opts.softReach) {
    const start = (opts.softReachStart ?? IK_DEFAULTS.softReachStart) * maxReach;
    if (dist > start) {
      const strength = opts.softReachStrength ?? IK_DEFAULTS.softReachStrength;
      dist = softClamp(dist, minReachEff, maxReach, (maxReach - start) * (1 + strength));
      softReachFactor = dist / Math.max(rawDist, 1e-9);
    }
  }
  dist = clamp(dist, minReachEff, maxReach);
  const limitApplied = rawDist < minReachEff - 1e-9 || rawDist > maxReach + 1e-9 || Math.abs(dist - rawDist) > 1e-6;

  const end = { x: root.x + ux * dist, y: root.y + uy * dist };
  const a = (el1 * el1 - el2 * el2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, el1 * el1 - a * a));

  // Pole picks which circle intersection the elbow uses (nearer the pole).
  let sign = (opts.bend ?? 1) >= 0 ? 1 : -1;
  let poleSide = null;
  if (opts.pole && (opts.poleWeight ?? 1) > 0) {
    const elbowFor = (s) => ({ x: root.x + ux * a - uy * h * s, y: root.y + uy * a + ux * h * s });
    const ePos = elbowFor(1), eNeg = elbowFor(-1);
    const poleSign = Math.hypot(ePos.x - opts.pole.x, ePos.y - opts.pole.y)
      <= Math.hypot(eNeg.x - opts.pole.x, eNeg.y - opts.pole.y) ? 1 : -1;
    poleSide = poleSign;
    // Weak pole only wins near-straight (flip invisible); strong always wins.
    if ((opts.poleWeight ?? 1) >= 0.5 || h < 0.15 * el1) sign = poleSign;
  }
  const elbow = { x: root.x + ux * a - uy * h * sign, y: root.y + uy * a + ux * h * sign };
  const cosJoint = clamp((el1 * el1 + el2 * el2 - dist * dist) / (2 * el1 * el2), -1, 1);
  return {
    elbow, end,
    angle1: Math.atan2(elbow.y - root.y, elbow.x - root.x),
    angle2: Math.atan2(end.y - elbow.y, end.x - elbow.x),
    reached: rawDist <= maxReach + 1e-6 && rawDist >= minReachEff - 1e-6,
    stretch: rawDist / (l1 + l2),
    jointAngle: Math.acos(cosJoint),
    effectiveLengths: { l1: el1, l2: el2 },
    segmentScale, limitApplied, poleSide, softReachFactor, bend: sign,
  };
}

/** Forward kinematics for the same chain (inverse of solveTwoBone). */
export function fkTwoBone(root, angle1, angle2, l1, l2) {
  const elbow = { x: root.x + Math.cos(angle1) * l1, y: root.y + Math.sin(angle1) * l1 };
  const end = { x: elbow.x + Math.cos(angle2) * l2, y: elbow.y + Math.sin(angle2) * l2 };
  return { elbow, end };
}

/**
 * Default pole for a limb: elbows down-and-out, knees forward. Stops
 * elbows flipping when a hand crosses the body midline.
 */
export function poleForLimb(root, target, { side = 'R', kind = 'arm', distance = 400 } = {}) {
  const out = side === 'L' ? -1 : 1;
  const mid = { x: (root.x + target.x) / 2, y: (root.y + target.y) / 2 };
  return kind === 'leg'
    ? { x: mid.x + out * distance * 0.25, y: mid.y - distance * 0.1 }
    : { x: mid.x + out * distance * 0.55, y: mid.y + distance };
}

/**
 * FABRIK chain solver (spine, neck+head, hair strand, tail, scarf).
 * points: joint positions (root first, pinned), lengths between them.
 * Options: iterations, tolerance, pole/poleWeight bias, maxBendPerJoint
 * (rad, soft-clamped). Returns new points; input not mutated.
 */
export function solveChainFABRIK(points, lengths, target, { iterations = 12, tolerance = 0.01, pole = null, poleWeight = 0.25, maxBendPerJoint = null } = {}) {
  if (!Array.isArray(points) || points.length < 2) throw new Error('solveChainFABRIK: need >= 2 points');
  if(!Array.isArray(lengths)||!lengths.every(x=>Number.isFinite(x)&&x>0)||![...points,target,...(pole?[pole]:[])].every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y))||!Number.isFinite(iterations)||iterations<1||iterations>256)throw Error("solveChainFABRIK: invalid points, lengths or iterations")
  if (lengths.length !== points.length - 1) throw new Error('solveChainFABRIK: lengths must be points.length - 1');
  const pts = points.map((p) => ({ ...p }));
  const root = { ...pts[0] };
  const total = lengths.reduce((s, v) => s + v, 0);
  const distToTarget = Math.hypot(target.x - root.x, target.y - root.y);
  if (distToTarget >= total) {
    const ux = (target.x - root.x) / (distToTarget || 1), uy = (target.y - root.y) / (distToTarget || 1);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) { acc += lengths[i - 1]; pts[i] = { x: root.x + ux * acc, y: root.y + uy * acc }; }
    return pts;
  }
  for (let iter = 0; iter < iterations; iter++) {
    pts[pts.length - 1] = { ...target };
    for (let i = pts.length - 2; i >= 0; i--) {
      const d = Math.hypot(pts[i].x - pts[i + 1].x, pts[i].y - pts[i + 1].y) || 1e-9;
      const r = lengths[i] / d;
      pts[i] = { x: pts[i + 1].x + (pts[i].x - pts[i + 1].x) * r, y: pts[i + 1].y + (pts[i].y - pts[i + 1].y) * r };
    }
    pts[0] = { ...root };
    for (let i = 1; i < pts.length; i++) {
      let want = pts[i];
      if (pole && i < pts.length - 1) {
        want = { x: lerp(want.x, pole.x, poleWeight * 0.15), y: lerp(want.y, pole.y, poleWeight * 0.15) };
      }
      if (maxBendPerJoint != null && i >= 2) {
        const prevDir = Math.atan2(pts[i - 1].y - pts[i - 2].y, pts[i - 1].x - pts[i - 2].x);
        let delta = Math.atan2(want.y - pts[i - 1].y, want.x - pts[i - 1].x) - prevDir;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        delta = softClamp(delta, -maxBendPerJoint, maxBendPerJoint, maxBendPerJoint * 0.35);
        const dir = prevDir + delta;
        pts[i] = { x: pts[i - 1].x + Math.cos(dir) * lengths[i - 1], y: pts[i - 1].y + Math.sin(dir) * lengths[i - 1] };
        continue;
      }
      const d = Math.hypot(want.x - pts[i - 1].x, want.y - pts[i - 1].y) || 1e-9;
      const r = lengths[i - 1] / d;
      pts[i] = { x: pts[i - 1].x + (want.x - pts[i - 1].x) * r, y: pts[i - 1].y + (want.y - pts[i - 1].y) * r };
    }
    const end = pts[pts.length - 1];
    if (Math.hypot(end.x - target.x, end.y - target.y) < tolerance) break;
  }
  return pts;
}
