// Secondary motion: hair / cloth / cheek / prop lag springs with
// per-part stiffness+damping, segmented follow-through chains, gravity
// sag and wind. Primary animation moves the body; these layers trail
// behind it and settle after it stops — the "alive" difference between
// a cutout puppet and a drawn character.
import { clamp } from './math.js';
import { Spring } from './springs.js';

/**
 * Per-part presets. stiffness ~ (rad/s)^2, dampingRatio <1 = overshoot.
 * lag: how much of the driver (head/body rotation+velocity) feeds in.
 * gravity: resting sag (rad) the part hangs toward. maxAngle clamps so
 * hair never detaches visually from the head.
 */
export const SECONDARY_PRESETS = Object.freeze({
  hair:     { stiffness: 90,  dampingRatio: 0.28, lag: 0.7,  gravity: 0.02, maxAngle: 0.55, property: 'rotation' },
  hairBack: { stiffness: 55,  dampingRatio: 0.24, lag: 0.9,  gravity: 0.05, maxAngle: 0.7,  property: 'rotation' },
  braid:    { stiffness: 42,  dampingRatio: 0.2,  lag: 1.0,  gravity: 0.1,  maxAngle: 0.9,  property: 'rotation' },
  ponytail: { stiffness: 48,  dampingRatio: 0.22, lag: 1.0,  gravity: 0.08, maxAngle: 0.95, property: 'rotation' },
  clothHem: { stiffness: 65,  dampingRatio: 0.3,  lag: 0.8,  gravity: 0.04, maxAngle: 0.6,  property: 'rotation' },
  sleeve:   { stiffness: 110, dampingRatio: 0.35, lag: 0.55, gravity: 0.02, maxAngle: 0.45, property: 'rotation' },
  scarf:    { stiffness: 38,  dampingRatio: 0.18, lag: 1.05, gravity: 0.06, maxAngle: 1.1,  property: 'rotation' },
  earring:  { stiffness: 220, dampingRatio: 0.12, lag: 0.6,  gravity: 0,    maxAngle: 0.8,  property: 'rotation' },
  cheek:    { stiffness: 160, dampingRatio: 0.3,  lag: 0.35, gravity: 0,    maxAngle: 0.3,  property: 'scaleY' },
  prop:     { stiffness: 70,  dampingRatio: 0.4,  lag: 0.5,  gravity: 0.03, maxAngle: 0.5,  property: 'rotation' },
  belly:    { stiffness: 85,  dampingRatio: 0.26, lag: 0.45, gravity: 0.02, maxAngle: 0.35, property: 'scaleY' },
});
export const SECONDARY_PARTS = Object.freeze({
  hair: 'hair', hairBack: 'hairBack', cheekL: 'cheek', cheekR: 'cheek', prop: 'prop',
});

/**
 * One lagging part. Driven by a target angle (e.g. -headTilt) plus the
 * driver's angular velocity (inertia: fast head turns fling hair) and
 * wind. Output is clamped to maxAngle around the gravity rest pose.
 */
export class LagSpring {
  constructor(preset = 'hair', overrides = {}) {
    const p = typeof preset === 'string' ? (SECONDARY_PRESETS[preset] ?? SECONDARY_PRESETS.hair) : preset;
    this.preset = { ...p, ...overrides };
    this.spring = new Spring({ stiffness: this.preset.stiffness, dampingRatio: this.preset.dampingRatio });
    this.prevDriver = null;
  }
  impulse(v) { this.spring.impulse(v); return this; }
  /**
   * driver: {angle, velocity?} of the parent (head/torso/hand).
   * wind: -1..1 steady push. Returns {value, velocity, overshoot}.
   */
  step(driver, dt, { wind = 0 } = {}) {
    const angle = typeof driver === 'number' ? driver : driver?.angle ?? 0;
    let velocity = typeof driver === 'object' ? driver?.velocity : null;
    if (velocity == null) {
      velocity = this.prevDriver != null && dt > 0 ? (angle - this.prevDriver) / dt : 0;
    }
    this.prevDriver = angle;
    const { lag, gravity, maxAngle } = this.preset;
    // Target: trail opposite the driver, sag with gravity, lean with wind.
    // Inertia kick: driver acceleration enters as spring velocity.
    const target = clamp(-angle * lag + gravity + wind * 0.12, -maxAngle, maxAngle);
    if (dt > 0) this.spring.velocity += clamp(-velocity * lag, -6, 6) * dt * 2.2;
    const raw = this.spring.step(target, dt);
    const value = clamp(raw, -maxAngle, maxAngle);
    return { value, velocity: this.spring.velocity, overshoot: value - target, target };
  }
  get value() { return this.spring.value; }
}

/**
 * Segmented follow-through chain (ponytail, braid, scarf, coat tail):
 * each segment springs toward the previous segment's angle with
 * decreasing stiffness, so a wave travels down the chain and the tip
 * settles last. Angles are relative rotations per segment.
 */
export class SecondaryChain {
  constructor({ segments = 4, stiffness = 70, dampingRatio = 0.25, falloff = 0.72, maxAngle = 0.9 } = {}) {
    this.maxAngle = maxAngle;
    this.springs = Array.from({ length: segments }, (_, i) => new Spring({
      stiffness: stiffness * Math.pow(falloff, i),
      dampingRatio: Math.max(0.08, dampingRatio - i * 0.03),
    }));
  }
  impulse(v) { this.springs[0]?.impulse(v); return this; }
  /** rootAngle: driver rotation; returns per-segment relative angles. */
  step(rootAngle, dt, { wind = 0, gravity = 0.05 } = {}) {
    const out = [];
    let driver = -rootAngle;
    for (let i = 0; i < this.springs.length; i++) {
      const target = clamp(driver * 0.85 + gravity + wind * 0.1 * (i + 1) / this.springs.length,
        -this.maxAngle, this.maxAngle);
      const v = clamp(this.springs[i].step(target, dt), -this.maxAngle, this.maxAngle);
      out.push(v);
      driver = v; // next segment chases this one: phase lag down the chain
    }
    return out;
  }
  get angles() { return this.springs.map((s) => s.value); }
}

/**
 * Whole-character secondary system: one LagSpring per mapped part,
 * driven by head/torso/hand motion. Rig `springs` entries can override
 * stiffness/damping per part (character JSON stays the source of truth).
 */
export class SecondaryMotion {
  constructor(rigSprings = [], { wind = 0 } = {}) {
    this.wind = wind;
    this.parts = {};
    for (const [partId, presetName] of Object.entries(SECONDARY_PARTS)) {
      const rigEntry = rigSprings.find((s) => s.part === partId);
      this.parts[partId] = new LagSpring(presetName, rigEntry
        ? { stiffness: rigEntry.stiffness, dampingRatio: rigEntry.dampingRatio } : {});
    }
    this.hairChain = new SecondaryChain({ segments: 3, stiffness: 80, dampingRatio: 0.26 });
    this.prevHead = null; this.prevTorso = null;
  }
  setWind(w) { this.wind = clamp(w, -1, 1); return this; }
  impulse(partId, v) { this.parts[partId]?.impulse(v); return this; }
  /**
   * drivers: {headTilt, torsoLean, handVelocity?, squashVelocity?}
   * Returns {partId:{value,velocity,overshoot}, hairChain:[angles]}.
   */
  update(dt, drivers = {}) {
    const head = drivers.headTilt ?? 0, torso = drivers.torsoLean ?? 0;
    const headVel = this.prevHead != null && dt > 0 ? (head - this.prevHead) / dt : 0;
    const torsoVel = this.prevTorso != null && dt > 0 ? (torso - this.prevTorso) / dt : 0;
    this.prevHead = head; this.prevTorso = torso;
    const out = {};
    out.hair = this.parts.hair.step({ angle: head, velocity: headVel }, dt, { wind: this.wind });
    out.hairBack = this.parts.hairBack.step({ angle: head * 0.85 + torso * 0.3, velocity: headVel * 0.85 }, dt, { wind: this.wind * 1.2 });
    // Cheeks jiggle from squash/head bob, not rotation: feed as pseudo-angle.
    const cheekDriver = (drivers.squashVelocity ?? 0) * 0.25 + head * 0.2;
    out.cheekL = this.parts.cheekL.step({ angle: cheekDriver, velocity: headVel * 0.3 }, dt);
    out.cheekR = this.parts.cheekR.step({ angle: cheekDriver, velocity: headVel * 0.3 }, dt);
    out.prop = this.parts.prop.step({ angle: torso + (drivers.handVelocity ?? 0) * 0.15, velocity: torsoVel }, dt, { wind: this.wind * 0.5 });
    out.hairChain = this.hairChain.step(head, dt, { wind: this.wind });
    out.wind = this.wind;
    return out;
  }
}
