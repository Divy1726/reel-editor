// CharacterEngine: one universal performance system for every character.
// Inputs (live or director score): mood+intensity, pose, gesture, gaze,
// viseme/mouth cues. Output per step: a renderer-agnostic rig state —
// per-part local/world transforms + face/body parameters. Pixi, canvas,
// SVG or a headless exporter all consume the same state.
import { clamp, damp, lerp, matDecompose } from './math.js';
import { loadCharacter, computeWorldTransforms, partWorldPosition } from './rig.js';
import { solveTwoBone, poleForLimb } from './ik.js';
import { Spring, squashStretch, SmearTracker } from './springs.js';
import { AliveMotion } from './alive.js';
import { MouthController, MouthTimeline } from './mouth.js';
import { scaleMood, blendMoodStates, GazeController, browParams, eyeParams, emotionAttackShape } from './face.js';
import { POSES, blendPoses, handParams, PROPS, clampPoseTarget } from './poses.js';
import { GestureTrack, DirectorAdapter, GESTURES } from './director.js';
import { SecondaryMotion } from './secondary.js';
import { MicroExpressionLayer, applyMicroToMood } from './micro.js';
import { renderPassSpec } from './render.js';

export class CharacterEngine {
  constructor(specInput, { seed = 7, wind = 0 } = {}) {
    this.spec = loadCharacter(specInput);
    this.rig = this.spec.rig;
    this.seed = seed;
    this.time = 0;
    this.alive = new AliveMotion({ seed });
    this.mouthCtl = new MouthController();
    this.mouthTimeline = null;
    this.gazeCtl = new GazeController({ seed: seed + 3 });
    this.moodFrom = scaleMood('neutral', 0);
    this.moodTo = scaleMood('neutral', 0);
    this.moodTargetName = 'neutral';
    this.moodBlend = 1;
    this.moodBlendRate = 1 / 0.45; // expression builds over ~450ms
    this.poseFrom = POSES.idle; this.poseTo = POSES.idle; this.poseBlend = 1;
    this.gestures = new GestureTrack([]);
    this.director = null;
    this.directorBeatStart = null;
    this.squashSpring = new Spring({ stiffness: 140, dampingRatio: 0.32 });
    this.hairSpring = new Spring({ stiffness: 90, dampingRatio: 0.28 }); // legacy handle
    this.secondary = new SecondaryMotion(this.rig.springs ?? [], { wind });
    this.microLayer = new MicroExpressionLayer({ seed: seed + 11 });
    this.smearTracker = new SmearTracker({ fps: 24 });
    this.prevSquashAmount = 0;
    this.prevHeadTilt = 0;
    this.state = null;
  }

  // --- performance inputs -------------------------------------------------
  setMood(mood, intensity = 0.85, { buildSeconds = 0.45, micro = true } = {}) {
    this.moodFrom = this.currentMoodState();
    this.moodTo = scaleMood(mood, intensity);
    this.moodTargetName = this.moodTo.mood;
    this.moodBlend = 0;
    this.moodBlendRate = 1 / Math.max(0.05, buildSeconds);
    // The feeling leaks before it lands: onset micro-expression flash.
    if (micro) this.microLayer.triggerForMood(this.moodTargetName, intensity);
    return this;
  }
  currentMoodState() {
    // Build shaped by the mood's attack curve (shock snaps, sad seeps).
    const shaped = emotionAttackShape(this.moodTargetName, clamp(this.moodBlend));
    return blendMoodStates(this.moodFrom, this.moodTo, shaped);
  }

  setPose(name, { blendSeconds = 0.28 } = {}) {
    if (!POSES[name]) throw new Error(`setPose: unknown pose "${name}"`);
    this.poseFrom = this.currentPose();
    this.poseTo = POSES[name];
    this.poseBlend = 0;
    this.poseBlendRate = 1 / Math.max(0.03, blendSeconds);
    return this;
  }
  currentPose() { return blendPoses(this.poseFrom, this.poseTo, clamp(this.poseBlend)); }

  setViseme(v) { this.mouthTimeline = null; this.mouthCtl.setViseme(v); return this; }
  setMouthCues(cues, options) { this.mouthTimeline = new MouthTimeline(cues, options); return this; }
  setGaze(target) { this.gazeCtl.setTarget(target); return this; }

  /** Schedule a gesture whose apex lands at apexTime (default: 110ms from now). */
  triggerGesture(name, apexTime = this.time + 0.11, intensity = 1) {
    if (!GESTURES[name]) throw new Error(`triggerGesture: unknown gesture "${name}"`);
    this.gestures = new GestureTrack([...this.gestures.gestures, { name, apex: apexTime, intensity }]);
    return this;
  }
  /** Drive the whole performance from a director score (see director.js). */
  setDirectorScore(score, mouthOptions) {
    this.director = new DirectorAdapter(score, mouthOptions);
    this.directorBeatStart = null;
    if (this.director.blinkBeats?.length) this.alive.scheduleBeatBlinks(this.director.blinkBeats);
    return this;
  }
  /** Blink now; pattern: normal|double|slow|squeeze|flutter. */
  blink(pattern = 'normal') { this.alive.blinkNow(this.time, pattern); return this; }
  /** Schedule blinks closed exactly on the given beat times. */
  blinkOnBeat(beatTimes, pattern = 'normal') { this.alive.scheduleBeatBlinks(beatTimes, pattern); return this; }
  /** Trigger a micro-expression flash (see micro.js MICRO_EXPRESSIONS). */
  triggerMicro(name, opts) { this.microLayer.trigger(name, opts); return this; }
  /** Steady wind for hair/cloth secondary motion, -1..1. */
  setWind(w) { this.secondary.setWind(w); return this; }
  /** Squash impulse: negative = land squash, positive = stretch pop. */
  squashImpulse(amount) { this.squashSpring.impulse(amount * 6); return this; }

  // --- simulation -----------------------------------------------------------
  step(dt, { amplitude = null } = {}) {
    dt = clamp(dt, 0, 0.1);
    this.time += dt;
    const t = this.time;
    const alive = this.alive.update(t);

    let moodState, pose, gesture, mouth, emotion = null;
    if (this.director) {
      const d = this.director.sample(t, { amplitude });
      moodState = d.moodState; pose = d.pose; gesture = d.gesture; mouth = d.mouth; emotion = d.emotion ?? null;
      this.gazeCtl.setTarget(d.gaze);
      // Beat onset: micro flash (explicit beat.micro wins over mood onset).
      const beatStart = d.beat?.start ?? null;
      if (beatStart !== null && beatStart !== this.directorBeatStart) {
        this.directorBeatStart = beatStart;
        if (d.micro) this.microLayer.trigger(d.micro, { strength: 0.9 });
        else this.microLayer.triggerForMood(d.beat.mood, d.beat.intensity);
      }
      if (!mouth) { this.mouthCtl.setExpression(moodState.mouthBias, moodState.mouthBiasWeight); mouth = this.mouthCtl.step(dt, { amplitude }); }
    } else {
      this.moodBlend = clamp(this.moodBlend + dt * this.moodBlendRate);
      this.poseBlend = clamp(this.poseBlend + dt * (this.poseBlendRate ?? 4));
      moodState = this.currentMoodState();
      pose = this.currentPose();
      gesture = this.gestures.sample(t);
      if (this.mouthTimeline) mouth = this.mouthTimeline.sample(t, { amplitude });
      else {
        this.mouthCtl.setExpression(moodState.mouthBias, moodState.mouthBiasWeight * 0.8);
        mouth = this.mouthCtl.step(dt, { amplitude });
      }
    }
    // Micro-expression layer: additive flashes over the performed mood.
    const micro = this.microLayer.step(dt);
    moodState = applyMicroToMood(moodState, micro.deltas);
    // Mood mouth-corner colours the viseme shape (smile/frown under speech);
    // micro lip-press (jaw clench / lip twitch) rides the lip channel.
    mouth = {
      ...mouth,
      corner: clamp(mouth.corner + moodState.mouthCorner * 0.35, -1, 1),
      lipPress: clamp((mouth.lipPress ?? 0) + (micro.deltas.lipPress ?? 0)),
    };

    const gaze = this.gazeCtl.step(dt);
    const eyes = eyeParams(moodState, alive.blink, gaze.pupil);
    const squashAmount = this.squashSpring.step(moodState.squashBias, dt);
    const squashVelocity = dt > 0 ? (squashAmount - this.prevSquashAmount) / dt : 0;
    this.prevSquashAmount = squashAmount;
    const squash = squashStretch(squashAmount);
    // Secondary motion: hair/cloth/cheek/prop lag springs (per-part
    // stiffness/damping from the rig), driven by head/torso/squash.
    const secondary = this.secondary.update(dt, {
      headTilt: moodState.headTilt + pose.headTilt + alive.headTilt,
      torsoLean: moodState.lean + pose.torsoLean,
      squashVelocity,
    });
    const hairLag = secondary.hair.value;
    this.hairSpring.value = hairLag; // keep legacy handle in sync

    // Gesture modifies hand targets / head.
    const handL = { ...pose.handL }, handR = { ...pose.handR };
    let handShapeL = pose.handShapeL, handShapeR = pose.handShapeR;
    let headShake = 0, nod = 0, recoil = 0;
    if (gesture.def && gesture.amount !== 0) {
      const { def, amount } = gesture;
      if (def.hand === 'R' || def.hand === 'both') {
        handR.x += def.offset.x * amount; handR.y += def.offset.y * amount;
        if (amount > 0.25 && def.shape) handShapeR = def.shape;
      }
      if (def.hand === 'L' || def.hand === 'both') {
        handL.x -= def.offset.x * amount; handL.y += def.offset.y * amount;
        if (amount > 0.25 && def.shape) handShapeL = def.shape;
      }
      if (def.headShake) headShake = Math.sin(t * 22) * 0.09 * amount;
      if (def.nod) nod = Math.abs(Math.sin(t * 14)) * 0.08 * amount;
      if (def.recoil) recoil = amount;
    }

    // Compose per-part pose overrides.
    const m = this.rig.metrics ?? { armU: 130, armF: 125, headR: 150 };
    const armReach = m.armU + m.armF;
    const postureLean = moodState.lean + pose.torsoLean - recoil * 0.12;
    const slumpY = moodState.slump * 26;
    const partPose = {
      root: { x: alive.hipX, y: pose.hipsY + slumpY * 0.4, scaleX: squash.scaleX, scaleY: squash.scaleY },
      hips: { rotation: alive.hipTilt, y: slumpY * 0.3 },
      torso: { rotation: postureLean + pose.torsoTwist * 0.4, scaleX: alive.chestScale * (1 + moodState.puff * 0.07), y: alive.shoulderY + slumpY * 0.5 },
      neck: { rotation: -postureLean * 0.45 },
      head: {
        rotation: moodState.headTilt + pose.headTilt + alive.headTilt + gaze.head.x * 0.16 + headShake,
        x: gaze.head.x * 14,
        y: alive.headBobY + pose.headY + slumpY * 0.55 + gaze.head.y * 10 + nod * 60,
        scaleX: 1 + Math.abs(squashAmount) * 0.25, scaleY: 1 - squashAmount * 0.35,
      },
      hair: { rotation: hairLag, y: alive.boil * 0.6 },
      hairBack: { rotation: secondary.hairBack.value },
      browL: browParams(moodState, 'L'),
      browR: browParams(moodState, 'R'),
      eyeL: { scaleY: Math.max(0.04, eyes.open) },
      eyeR: { scaleY: Math.max(0.04, eyes.open) },
      cheekL: { scaleY: 1 + moodState.intensity * 0.15 + alive.breath * 0.03 + secondary.cheekL.value * 0.12 },
      cheekR: { scaleY: 1 + moodState.intensity * 0.15 + alive.breath * 0.03 + secondary.cheekR.value * 0.12 },
      mouth: { scaleX: 0.55 + mouth.width * 0.75, scaleY: 0.25 + mouth.jaw * 1.15, rotation: mouth.corner * 0.05 },
      thighL: { rotation: pose.legSwingL }, thighR: { rotation: pose.legSwingR },
      shinL: { rotation: Math.max(0, -pose.legSwingL) * 0.7 }, shinR: { rotation: Math.max(0, -pose.legSwingR) * 0.7 },
      prop: { rotation: (PROPS[pose.prop]?.rotation ?? 0) + alive.boil * 0.01 + secondary.prop.value * 0.5 },
      overlayFx: { y: alive.boil },
    };
    // Strip non-transform fields browParams carries.
    for (const id of ['browL', 'browR']) delete partPose[id].shape;

    // Arm IK: shoulder world pos (pre-arm pose) -> hand target -> joint angles.
    // Shoulder offsets are read from the rig so custom rigs work too.
    const worldNoArms = computeWorldTransforms(this.rig, partPose);
    const solveArm = (side, target) => {
      const upperId = `upperArm${side}`, foreId = `foreArm${side}`;
      const chain = this.rig.ikChains?.find((c) => c.root === upperId)
        ?? { l1: m.armU, l2: m.armF, bend: side === 'L' ? -1 : 1 };
      const shoulder = partWorldPosition(this.rig, partPose, upperId);
      const goal = { x: shoulder.x + clampPoseTarget(target).x * armReach,
                     y: shoulder.y + clampPoseTarget(target).y * armReach };
      // Pole target (elbows down-and-out), cartoon stretch, soft limits —
      // all declared per chain in the rig, sensible defaults otherwise.
      const pole = chain.poleOffset
        ? { x: shoulder.x + chain.poleOffset.x, y: shoulder.y + chain.poleOffset.y }
        : poleForLimb(shoulder, goal, { side, kind: 'arm' });
      const sol = solveTwoBone(shoulder, goal, chain.l1, chain.l2, {
        bend: chain.bend, pole, poleWeight: 1,
        maxStretch: chain.maxStretch ?? 1.08,
        softReach: chain.softReach ?? true,
        jointLimits: chain.jointLimits,
      });
      // Segment artwork points +y (down the arm), so rotation = angle - 90deg,
      // relative to parent world rotation. Stretch scales segments along +y
      // (child offsets inherit it, so the hand truly reaches further).
      const parentOf = (id) => this.rig.parts.find((p) => p.id === id)?.parent;
      const parentRot = matDecompose(worldNoArms[parentOf(upperId)] ?? [1, 0, 0, 1, 0, 0]).rotation;
      const segScale = sol.segmentScale ?? 1;
      partPose[upperId] = { rotation: sol.angle1 - Math.PI / 2 - parentRot, scaleY: segScale, scaleX: 1 / Math.sqrt(segScale) };
      partPose[foreId] = { rotation: sol.angle2 - sol.angle1, scaleY: segScale, scaleX: 1 / Math.sqrt(segScale) };
      return sol;
    };
    const ikL = solveArm('L', handL);
    const ikR = solveArm('R', handR);

    const world = computeWorldTransforms(this.rig, partPose);
    const parts = {};
    for (const part of this.rig.parts) {
      parts[part.id] = {
        local: partPose[part.id] ?? {},
        world: world[part.id],
        worldTransform: matDecompose(world[part.id]),
        z: part.z ?? 0,
        variant: part.id === 'mouth' ? mouth.viseme
          : part.id.startsWith('eye') ? eyes.shape
          : part.id.startsWith('brow') ? moodState.browShape
          : part.id === 'handL' ? handShapeL : part.id === 'handR' ? handShapeR
          : part.id === 'prop' ? pose.prop : null,
      };
    }

    // Smear frames for fast parts (hands/forearms/prop; never face parts).
    const pivotOf = (id) => {
      const part = this.rig.parts.find((p) => p.id === id);
      const w = world[id]; const pv = part?.pivot ?? { x: 0, y: 0 };
      return { x: w[0] * pv.x + w[2] * pv.y + w[4], y: w[1] * pv.x + w[3] * pv.y + w[5], size: part?.size?.w ?? 80 };
    };
    const smear = this.smearTracker.update({
      handL: pivotOf('handL'), handR: pivotOf('handR'),
      foreArmL: pivotOf('foreArmL'), foreArmR: pivotOf('foreArmR'), prop: pivotOf('prop'),
    });
    // Render-pass spec (boiling line / paper grain / line wobble).
    // Sampler functions stripped so state stays structuredClone-able.
    const holding = gesture.phase === 'hold' || gesture.phase === 'idle' || gesture.phase === 'done';
    const render = renderPassSpec({
      partIds: this.rig.parts.map((p) => p.id), time: t,
      mood: moodState.mood, intensity: moodState.intensity,
      motion: clamp(Math.abs(gesture.amount ?? 0)), holding, seed: this.seed + 10,
    });
    delete render.samplers;

    this.state = {
      time: t,
      characterId: this.spec.id,
      mood: moodState.mood, intensity: moodState.intensity, moodState, emotion,
      mouth, eyes, gaze: gaze.target, gazeState: gaze,
      brows: { L: browParams(moodState, 'L'), R: browParams(moodState, 'R') },
      overlays: moodState.overlays,
      alive, squash, gesture: { name: gesture.name, phase: gesture.phase, amount: gesture.amount },
      pose: { ...pose, handL, handR, handShapeL, handShapeR },
      hands: { L: { shape: handShapeL, ...handParams(handShapeL) }, R: { shape: handShapeR, ...handParams(handShapeR) } },
      ik: { L: ikL, R: ikR },
      secondary, micro, smear, render,
      parts,
    };
    return this.state;
  }

  /** Sample N frames over a duration (export/QA helper, deterministic). */
  sampleFrames(duration, fps = 30, opts = {}) {
    const frames = [];
    const steps = Math.max(1, Math.round(duration * fps));
    for (let i = 0; i <= steps; i++) frames.push(structuredClone(this.step(1 / fps, opts)));
    return frames;
  }
}

export const createCharacter = (spec, opts) => new CharacterEngine(spec, opts);
export { lerp };
