// Springs (hair, cheeks, props, follow-through) + squash-and-stretch.
import { clamp } from './math.js';

/**
 * Damped spring toward a moving target. Semi-implicit Euler with substeps,
 * so it stays stable at low frame rates and for stiff springs.
 * stiffness ~ (rad/s)^2, dampingRatio 1 = critically damped, <1 = bouncy.
 */
export class Spring {
  constructor({ value = 0, stiffness = 120, dampingRatio = 0.35 } = {}) {
    this.value = value; this.velocity = 0;
    this.stiffness = stiffness; this.dampingRatio = dampingRatio;
  }
  get damping() { return 2 * this.dampingRatio * Math.sqrt(this.stiffness); }
  /** Natural frequency in Hz — tune secondary parts by feel (hair ~1.5Hz). */
  get frequencyHz() { return Math.sqrt(this.stiffness) / (2 * Math.PI); }
  setParams({ stiffness, dampingRatio } = {}) {
    if (stiffness > 0) this.stiffness = stiffness;
    if (dampingRatio != null) this.dampingRatio = clamp(dampingRatio, 0.01, 2);
    return this;
  }
  impulse(v) { this.velocity += v; return this; }
  snap(value) { this.value = value; this.velocity = 0; return this; }
  step(target, dt) {
    if (!(dt > 0)) return this.value;
    const steps = Math.min(16, Math.max(1, Math.ceil(dt / (1 / 240))));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const accel = this.stiffness * (target - this.value) - this.damping * this.velocity;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
}

export class Spring2D {
  constructor(opts = {}) {
    this.x = new Spring({ ...opts, value: opts.x ?? 0 });
    this.y = new Spring({ ...opts, value: opts.y ?? 0 });
  }
  step(target, dt) { return { x: this.x.step(target.x, dt), y: this.y.step(target.y, dt) }; }
  get value() { return { x: this.x.value, y: this.y.value }; }
}

/**
 * Volume-preserving squash & stretch.
 * amount > 0 = stretch tall, < 0 = squash wide. Area is preserved exactly
 * (scaleX * scaleY === 1) so characters feel rubbery, not inflated.
 * `axis` rotates the squash direction (e.g. along velocity).
 */
export function squashStretch(amount, axis = 0) {
  const a = clamp(amount, -0.6, 0.8);
  const scaleY = 1 + a;
  return { scaleX: 1 / scaleY, scaleY, rotation: axis, amount: a };
}

/** Squash derived from vertical velocity (landing squash, jump stretch). */
export function squashFromVelocity(vy, gain = 0.00045, max = 0.35) {
  return squashStretch(clamp(vy * gain, -max, max));
}

/** Smear-frame factor: fast moves stretch along motion + fade a ghost copy. */
export function smearForVelocity(vx, vy, threshold = 900) {
  const speed = Math.hypot(vx, vy);
  const t = clamp((speed - threshold) / threshold);
  return { active: t > 0, amount: t, stretch: 1 + t * 0.9, axis: Math.atan2(vy, vx), ghostAlpha: t * 0.45 };
}

/**
 * Smear-frame generation rules (the drawn-animation grammar, as data):
 *  - A smear replaces the in-between only when the part travels more than
 *    ~0.9x its own size in one drawing (below that, normal in-betweens read).
 *  - 0.9-1.6 sizes/frame: 'stretch' smear (elongated single shape).
 *  - 1.6-2.6: 'multiples' (2-3 ghost copies along the arc, fading back).
 *  - >2.6 or hard direction reversal at speed: 'drybrush'/'arc' smear.
 *  - Never smear a held pose, a face/mouth (identity + lip sync), or for
 *    more than maxSmearFrames in a row — the eye needs a clean drawing.
 *  - Smear axis follows velocity; on an arc it follows the chord, ghosts
 *    sit on the arc (perpendicular bow), alphas decay geometrically.
 * Input positions are part-pivot world coords; partSize = part width-ish.
 */
export const SMEAR_RULES = Object.freeze({
  stretchAt: 0.9,        // sizes travelled per drawing
  multiplesAt: 1.6,
  drybrushAt: 2.6,
  reversalCos: -0.35,    // direction change sharper than ~110deg counts
  maxSmearFrames: 3,
  maxStretch: 2.4,
  ghostAlphaDecay: 0.55,
  neverSmear: ['head', 'mouth', 'eyeL', 'eyeR', 'browL', 'browR', 'nose'],
});
export function smearFrame({ prev, current, next = null, partSize = 100, partId = null, consecutiveSmears = 0, fps = 24, rules = SMEAR_RULES } = {}) {
  const none = { active: false, type: 'none', amount: 0, stretch: 1, axis: 0, ghosts: [], reason: 'below-threshold' };
  if (!prev || !current || !(partSize > 0)) return { ...none, reason: 'no-motion-data' };
  if (partId && rules.neverSmear.includes(partId)) return { ...none, reason: 'identity-part' };
  if (consecutiveSmears >= rules.maxSmearFrames) return { ...none, reason: 'max-consecutive' };
  const vx = current.x - prev.x, vy = current.y - prev.y;
  const travel = Math.hypot(vx, vy);
  const sizes = travel / partSize;
  if (sizes < rules.stretchAt) return none;
  const axis = Math.atan2(vy, vx);
  // Direction reversal (whip / recoil) smears even at moderate travel.
  let reversal = false;
  if (next) {
    const nx = next.x - current.x, ny = next.y - current.y;
    const nl = Math.hypot(nx, ny);
    if (nl > 1e-9 && travel > 1e-9) reversal = (vx * nx + vy * ny) / (travel * nl) < rules.reversalCos;
  }
  const amount = clamp((sizes - rules.stretchAt) / (rules.drybrushAt - rules.stretchAt));
  const type = reversal && sizes >= rules.multiplesAt ? 'arc'
    : sizes >= rules.drybrushAt ? 'drybrush'
    : sizes >= rules.multiplesAt ? 'multiples' : 'stretch';
  const stretch = Math.min(rules.maxStretch, 1 + amount * 1.4 + (type === 'stretch' ? 0.25 : 0));
  // Ghost copies trail along the path; arc ghosts bow perpendicular.
  const ghostCount = type === 'stretch' ? 1 : type === 'multiples' ? 3 : 4;
  const ghosts = [];
  for (let i = 1; i <= ghostCount; i++) {
    const f = i / (ghostCount + 1);
    const bow = type === 'arc' ? Math.sin(f * Math.PI) * travel * 0.18 : 0;
    ghosts.push({
      x: current.x - vx * f - Math.sin(axis) * bow,
      y: current.y - vy * f + Math.cos(axis) * bow,
      alpha: 0.5 * Math.pow(rules.ghostAlphaDecay, i - 1) * (0.4 + 0.6 * amount),
      scaleAlongAxis: 1 + (stretch - 1) * (1 - f * 0.6),
      rotation: axis,
    });
  }
  return {
    active: true, type, amount, stretch, axis, ghosts,
    sizesPerFrame: sizes, speed: travel * fps, reversal,
    holdFrames: 1, // a smear is exactly one drawing, then a clean pose
    reason: reversal ? 'direction-reversal' : 'fast-travel',
  };
}

/** Track per-part motion history and emit smears obeying the rules above. */
export class SmearTracker {
  constructor({ fps = 24, rules = SMEAR_RULES } = {}) {
    this.fps = fps; this.rules = rules;
    this.prev = new Map(); this.consecutive = new Map();
  }
  /** positions: {partId:{x,y,size}} -> {partId: smearFrame result (active only)} */
  update(positions) {
    const out = {};
    for (const [id, pos] of Object.entries(positions)) {
      const prev = this.prev.get(id);
      const result = smearFrame({
        prev, current: pos, partSize: pos.size ?? 100, partId: id,
        consecutiveSmears: this.consecutive.get(id) ?? 0, fps: this.fps, rules: this.rules,
      });
      this.consecutive.set(id, result.active ? (this.consecutive.get(id) ?? 0) + 1 : 0);
      if (result.active) out[id] = result;
      this.prev.set(id, { x: pos.x, y: pos.y });
    }
    return out;
  }
  reset() { this.prev.clear(); this.consecutive.clear(); }
}
