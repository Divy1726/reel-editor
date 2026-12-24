// Headless Node tests for the ReelForge 2D engine. Run: node tests/run-tests.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  loadCharacter, validateCharacter, validateRig, buildDefaultRig, STANDARD_PARTS,
  computeWorldTransforms, partWorldPosition, solveTwoBone, fkTwoBone,
  Spring, squashStretch, smearForVelocity, AliveMotion,
  VISEMES, MouthTimeline, MouthController, phonemeToViseme, isClosure,
  scaleMood, blendMoodStates, GazeController, gazeOffsetFor, MOOD_NAMES,
  POSES, POSE_NAMES, HANDS, blendPoses, walkCycle,
  gestureEnvelope, GestureTrack, DirectorAdapter, normalizeBeat,
  evaluateQA, CharacterEngine, matApply,
  // finer-detail systems
  EASINGS, EASING_NAMES, cubicBezier, anticipationHoldSettle, apexEnvelope,
  KeyframeTrack, heldProgress, onTwos, onThrees,
  softClamp, poleForLimb, solveChainFABRIK,
  smearFrame, SmearTracker, SMEAR_RULES,
  SECONDARY_PRESETS, LagSpring, SecondaryChain, SecondaryMotion,
  BLINK_PATTERNS, blinkEnvelope, blinkDuration,
  saccadeDuration, EMOTION_CURVES, emotionIntensityAt, emotionAttackShape,
  coarticulateParams, VISEME_DOMINANCE, mouthChannels,
  MICRO_EXPRESSIONS, MicroExpressionLayer, microEnvelope, applyMicroToMood,
  boilOffset, boilLinePass, paperGrainPass, lineWobblePass, renderPassSpec, valueNoise2D,
} from '../../src/rig/m2d/index.js';
import { createPixiCharacter, createPaperGrainOverlay } from '../../src/rig/m2d/pixi-adapter.js';

const here = dirname(fileURLToPath(import.meta.url));
const readJson = (p) => JSON.parse(readFileSync(join(here, p), 'utf8'));
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`ok ${passed} - ${name}`); };
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

// --- rig spec / auto-wiring -------------------------------------------------
test('parameter-only new character auto-wires a full rig', () => {
  const zoya = loadCharacter(readJson('../../src/rig/m2d/examples/new-character.json'));
  assert.equal(zoya.rig.parts.length, STANDARD_PARTS.length);
  for (const id of STANDARD_PARTS) assert.ok(zoya.rig.parts.some((p) => p.id === id), id);
  assert.equal(zoya.rig.ikChains.length, 4);
  assert.deepEqual(zoya.rig.variantSets.mouth, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X']);
  assert.ok(validateRig(zoya.rig).ok);
});
test('all example characters load (core + political-adult, same engine)', () => {
  for (const f of ['clay-boy', 'clay-girl', 'new-character', 'adult-leader']) {
    const c = loadCharacter(readJson(`../../src/rig/m2d/examples/${f}.json`));
    assert.ok(c.rig.parts.length >= 30, f);
  }
  const adult = loadCharacter(readJson('../../src/rig/m2d/examples/adult-leader.json'));
  const core = loadCharacter(readJson('../../src/rig/m2d/examples/clay-boy.json'));
  assert.ok(adult.rig.metrics.headR < core.rig.metrics.headR, 'adult head smaller than cartoon head');
});
test('validator rejects childish political proportions + bad specs', () => {
  const bad = validateCharacter({ id: 'x', name: 'X', family: 'political-adult', proportions: { headScale: 1.6, eyeScale: 1.8 } });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.includes('headScale')));
  assert.equal(validateCharacter({ name: 'no id' }).ok, false);
  assert.equal(validateCharacter({ id: 'x', name: 'X', palette: { skin: 'red' } }).ok, false);
  assert.equal(validateCharacter({ id: 'x', name: 'X', hair: { style: 'mohawk-9000' } }).ok, false);
  assert.throws(() => loadCharacter({ id: 'x' }), /Invalid character/);
});
test('rig validator catches duplicates, missing parents, cycles', () => {
  const rig = buildDefaultRig({ family: 'core', proportions: {} });
  const dup = structuredClone(rig); dup.parts.push({ ...dup.parts[1] });
  assert.equal(validateRig(dup).ok, false);
  const orphan = structuredClone(rig); orphan.parts[1].parent = 'nope';
  assert.equal(validateRig(orphan).ok, false);
  const cycle = structuredClone(rig);
  cycle.parts.find((p) => p.id === 'root').parent = 'head';
  assert.ok(validateRig(cycle).errors.some((e) => e.includes('cycle')));
});
test('schemas are valid JSON with expected titles', () => {
  assert.equal(readJson('../../src/rig/m2d/schema/character.schema.json').title, 'ReelForge 2D Character');
  assert.equal(readJson('../../src/rig/m2d/schema/rig.schema.json').title, 'ReelForge 2D Cutout Rig');
});

// --- transforms / IK / springs ----------------------------------------------
test('pivot lands on offset; parent transform propagates', () => {
  const rig = buildDefaultRig({ family: 'core', proportions: {} });
  const world = computeWorldTransforms(rig, {});
  const mouth = rig.parts.find((p) => p.id === 'mouth');
  const pivotWorld = matApply(world.mouth, mouth.pivot);
  const headPos = partWorldPosition(rig, {}, 'head');
  assert.ok(Number.isFinite(pivotWorld.x) && Number.isFinite(headPos.y));
  const moved = partWorldPosition(rig, { root: { x: 100, y: 50 } }, 'head');
  assert.ok(near(moved.x - headPos.x, 100, 1e-6) && near(moved.y - headPos.y, 50, 1e-6));
  const rotated = computeWorldTransforms(rig, { head: { rotation: 0.5 } });
  assert.notDeepEqual(rotated.mouth, world.mouth, 'rotating head moves mouth');
});
test('2-bone IK reaches target, clamps out-of-reach, FK inverts it', () => {
  const root = { x: 0, y: 0 };
  const sol = solveTwoBone(root, { x: 120, y: 80 }, 100, 90, 1);
  assert.ok(sol.reached);
  assert.ok(near(Math.hypot(sol.elbow.x, sol.elbow.y), 100, 1e-6));
  assert.ok(near(Math.hypot(sol.end.x - sol.elbow.x, sol.end.y - sol.elbow.y), 90, 1e-6));
  const fk = fkTwoBone(root, sol.angle1, sol.angle2, 100, 90);
  assert.ok(near(fk.end.x, 120, 1e-6) && near(fk.end.y, 80, 1e-6));
  const far = solveTwoBone(root, { x: 1000, y: 0 }, 100, 90, -1);
  assert.equal(far.reached, false);
  assert.ok(Math.hypot(far.end.x, far.end.y) <= 190);
  const bendA = solveTwoBone(root, { x: 100, y: 0 }, 100, 100, 1);
  const bendB = solveTwoBone(root, { x: 100, y: 0 }, 100, 100, -1);
  assert.ok(Math.sign(bendA.elbow.y) !== Math.sign(bendB.elbow.y), 'bend flips elbow side');
});
test('spring converges with overshoot when underdamped; squash preserves area', () => {
  const s = new Spring({ stiffness: 120, dampingRatio: 0.25 });
  let max = -Infinity, v = 0;
  for (let i = 0; i < 240; i++) { v = s.step(1, 1 / 60); max = Math.max(max, v); }
  assert.ok(max > 1.05, `overshoot ${max}`);
  assert.ok(near(v, 1, 0.01));
  for (const a of [-0.4, -0.1, 0.2, 0.5]) {
    const sq = squashStretch(a);
    assert.ok(near(sq.scaleX * sq.scaleY, 1, 1e-9), 'area preserved');
  }
  assert.equal(smearForVelocity(2000, 0).active, true);
  assert.equal(smearForVelocity(10, 0).active, false);
});

// --- alive motion -------------------------------------------------------------
test('alive-motion: blinks, breathes, never still over 10s', () => {
  const alive = new AliveMotion({ seed: 3 });
  let blinks = 0, prevBlink = 0, minBreath = 1, maxBreath = -1, prev = null, stillSteps = 0;
  for (let i = 0; i <= 600; i++) {
    const a = alive.update(i / 60);
    if (a.blink > 0.9 && prevBlink <= 0.9) blinks++;
    prevBlink = a.blink;
    minBreath = Math.min(minBreath, a.breath); maxBreath = Math.max(maxBreath, a.breath);
    if (prev && Math.abs(a.hipX - prev.hipX) < 1e-9 && Math.abs(a.breath - prev.breath) < 1e-9) stillSteps++;
    prev = a;
  }
  assert.ok(blinks >= 2, `blinks=${blinks}`);
  assert.ok(maxBreath - minBreath > 1.5, 'breath cycles');
  assert.equal(stillSteps, 0);
});

// --- mouth / lip sync ---------------------------------------------------------
test('Rhubarb viseme set A-H/X complete; phoneme mapping sane', () => {
  assert.deepEqual(Object.keys(VISEMES).sort(), ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X']);
  assert.equal(VISEMES.A.jaw, 0); assert.equal(VISEMES.D.jaw, 1);
  assert.equal(phonemeToViseme('M'), 'A'); assert.equal(phonemeToViseme('AA1'), 'D');
  assert.equal(phonemeToViseme('UW'), 'F'); assert.equal(phonemeToViseme('F'), 'G');
  assert.equal(phonemeToViseme('L'), 'H'); assert.ok(isClosure('A') && !isClosure('D'));
});
test('mouth timeline: lead, closure snap faster than opening, rest in pauses', () => {
  const tl = MouthTimeline.fromRhubarb({ mouthCues: [
    { start: 0.0, end: 0.3, value: 'D' }, { start: 0.3, end: 0.45, value: 'A' },
    { start: 0.45, end: 0.8, value: 'E' },
  ] });
  // Lead: at t=0.27 (30ms before closure cue at 0.30) mouth already closing.
  assert.ok(tl.sample(0.27).jaw < tl.sample(0.15).jaw, 'mouth leads voice');
  // Closure snap: 40ms after cue start (minus lead) jaw nearly shut.
  assert.ok(tl.sample(0.30 + 0.04 - 0.05).jaw < 0.25, `jaw=${tl.sample(0.29).jaw}`);
  // Opening eases slower: still mid-way shortly after E starts.
  const opening = tl.sample(0.45 + 0.02 - 0.05).jaw;
  assert.ok(opening > 0.02 && opening < VISEMES.E.jaw, `opening jaw=${opening}`);
  assert.equal(tl.sample(0.6).viseme, 'E');
  assert.ok(tl.sample(2.0).jaw < 0.1, 'rest shape in pause');
  // Coarticulation: rounding pre-shapes before E (rounded) begins.
  assert.ok(tl.sample(0.36).rounding > VISEMES.A.rounding, 'pre-rounding');
  // Amplitude modulates but never opens a closure.
  assert.equal(tl.sample(0.32, { amplitude: 1 }).jaw, tl.sample(0.32).jaw);
});
test('live mouth controller eases, never pops', () => {
  const m = new MouthController();
  m.setViseme('D');
  const first = m.step(1 / 60);
  assert.ok(first.jaw > 0 && first.jaw < 0.9, `first jaw=${first.jaw}`);
  let out;
  for (let i = 0; i < 30; i++) out = m.step(1 / 60);
  assert.ok(out.jaw > 0.95);
  m.setViseme('A');
  for (let i = 0; i < 4; i++) out = m.step(1 / 60); // ~67ms
  assert.ok(out.jaw < 0.2, `closure jaw=${out.jaw}`);
});

// --- face / gaze / intensity --------------------------------------------------
test('emotion intensity scales face+posture+squash together; overlays gate in', () => {
  const mild = scaleMood('anger', 0.3), furious = scaleMood('anger', 1);
  assert.ok(furious.browAngle > mild.browAngle && mild.browAngle > 0);
  assert.ok(furious.lean > mild.lean && furious.puff > mild.puff);
  assert.ok(Math.abs(furious.squashBias) > Math.abs(mild.squashBias));
  assert.equal(scaleMood('anger', 0).browAngle, 0);
  assert.ok(furious.overlays.some((o) => o.name === 'vein'));
  assert.ok(!mild.overlays.some((o) => o.name === 'anger-mark'));
  for (const name of MOOD_NAMES) assert.ok(scaleMood(name, 0.8).mood === name);
  const blended = blendMoodStates(scaleMood('joy', 1), scaleMood('sad', 1), 0.5);
  assert.ok(Math.abs(blended.mouthCorner) < 0.2, 'mid-blend corner near neutral');
});
test('gaze: eyes saccade fast, head follows slower', () => {
  const g = new GazeController();
  g.setTarget('phone');
  const first = g.step(1 / 60);
  assert.ok(first.pupil.y > first.head.y, 'eyes lead head');
  let s;
  for (let i = 0; i < 120; i++) s = g.step(1 / 60);
  assert.ok(near(s.pupil.y, gazeOffsetFor('phone').y, 0.02));
});

// --- poses / hands --------------------------------------------------------------
test('pose + hand libraries complete; blending and walk cycle work', () => {
  for (const p of ['idle', 'talk', 'listen', 'react-shock', 'react-laugh', 'angry-point',
    'phone-call', 'phone-look', 'coffee-hold', 'coffee-sip', 'hug', 'walk', 'sit', 'lean',
    'arms-crossed', 'hands-on-head', 'shrug']) assert.ok(POSES[p], p);
  for (const h of ['open', 'point', 'phone-grip', 'cup-grip', 'fist', 'thumbs-up', 'counting', 'facepalm', 'wave']) assert.ok(HANDS[h], h);
  const mid = blendPoses(POSES.idle, POSES['angry-point'], 0.5);
  assert.ok(mid.handR.x > POSES.idle.handR.x && mid.handR.x < POSES['angry-point'].handR.x);
  const w1 = walkCycle(0.25), w2 = walkCycle(0.75);
  assert.ok(Math.sign(w1.legSwingL) !== Math.sign(w2.legSwingL), 'legs alternate');
  assert.ok(walkCycle(0.25, { run: true }).torsoLean > walkCycle(0.25).torsoLean);
  assert.ok(POSE_NAMES.length >= 17);
});

// --- director / gesture ---------------------------------------------------------
test('gesture envelope: anticipation, apex exactly on stressed word, settle', () => {
  const apex = 2.0;
  assert.equal(gestureEnvelope(apex - 0.3, apex).phase, 'idle');
  assert.ok(gestureEnvelope(apex - 0.06, apex).amount < 0, 'wind-up pulls back');
  assert.equal(gestureEnvelope(apex, apex).amount, 1);
  const follow = gestureEnvelope(apex + 0.1, apex);
  assert.ok(follow.amount > 0 && follow.amount < 1.15);
  assert.equal(gestureEnvelope(apex + 1, apex).phase, 'done');
  const track = new GestureTrack([{ name: 'point', apex: 1.5, intensity: 1 }]);
  assert.equal(track.sample(1.5).amount, 1);
  assert.deepEqual(track.apexTimes(), [1.5]);
});
test('director adapter builds expression over the line, anchors gesture to stressed word', () => {
  const d = new DirectorAdapter({
    beats: [
      { start: 0, end: 1, mood: 'neutral', intensity: 0.5, pose: 'listen', gaze: 'partner' },
      { start: 1, end: 3, mood: 'anger', intensity: 1, pose: 'angry-point', gaze: 'partner', gesture: 'point', stressedWordTime: 2.0 },
    ],
    mouthCues: [{ start: 1, end: 1.4, value: 'D' }, { start: 1.4, end: 1.6, value: 'A' }, { start: 1.6, end: 2.2, value: 'C' }],
  });
  const early = d.sample(1.05), late = d.sample(2.5);
  assert.ok(late.moodState.browAngle > early.moodState.browAngle, 'expression builds, not instant');
  assert.equal(d.sample(2.0).gesture.amount, 1, 'apex on stressed word');
  assert.ok(d.sample(1.2).mouth.jaw > 0.5);
  assert.equal(normalizeBeat({ mood: 'bogus' }).mood, 'neutral');
});

// --- QA gates -------------------------------------------------------------------
test('QA gates pass a good take and fail frozen/silent/late takes', () => {
  const engine = new CharacterEngine(readJson('../../src/rig/m2d/examples/clay-boy.json'));
  engine.setDirectorScore({
    beats: [{ start: 0, end: 3, mood: 'joy', intensity: 0.9, pose: 'talk', gaze: 'partner', gesture: 'beat', stressedWordTime: 1.0 }],
    mouthCues: [
      { start: 0.1, end: 0.4, value: 'D' }, { start: 0.4, end: 0.55, value: 'A' },
      { start: 0.55, end: 0.95, value: 'C' }, { start: 0.95, end: 1.1, value: 'A' },
      { start: 1.1, end: 1.6, value: 'E' }, { start: 1.6, end: 2.2, value: 'X' },
    ],
  });
  const frames = engine.sampleFrames(3, 30);
  const qa = evaluateQA({
    frames, speakingIntervals: [{ start: 0.1, end: 1.6 }],
    gestureApexes: [1.0], stressedWords: [1.04],
    beats: [{ start: 0, end: 3, mood: 'joy', gaze: 'partner' }],
  });
  assert.ok(qa.pass, JSON.stringify(qa.gates, null, 1));
  const frozen = Array.from({ length: 150 }, (_, i) => ({ t: i / 30, mouth: { jaw: 0 }, pose: { x: 1 } }));
  const bad = evaluateQA({ frames: frozen, speakingIntervals: [{ start: 0, end: 2 }], gestureApexes: [1], stressedWords: [1.5] });
  assert.equal(bad.pass, false);
  assert.equal(bad.gates.mouthMoves.pass, false);
  assert.equal(bad.gates.noFrozenPose.pass, false);
  assert.equal(bad.gates.gestureApex.pass, false);
});

// --- engine integration -----------------------------------------------------------
test('engine step: full state, IK hand near target, variants, determinism', () => {
  const spec = readJson('../../src/rig/m2d/examples/clay-girl.json');
  const a = new CharacterEngine(spec, { seed: 11 });
  const b = new CharacterEngine(spec, { seed: 11 });
  a.setMood('shock', 1); b.setMood('shock', 1);
  a.setPose('react-shock'); b.setPose('react-shock');
  a.setViseme('D'); b.setViseme('D');
  a.setGaze('camera'); b.setGaze('camera');
  let sa, sb;
  for (let i = 0; i < 60; i++) { sa = a.step(1 / 60); sb = b.step(1 / 60); }
  assert.equal(sa.mood, 'shock');
  assert.ok(sa.mouth.jaw > 0.7, `jaw=${sa.mouth.jaw}`);
  assert.equal(sa.parts.mouth.variant, 'D');
  assert.ok(sa.eyes.open > 1, 'shock eyes wide');
  assert.ok(sa.overlays.some((o) => o.name === 'shock-lines'));
  assert.ok(sa.ik.R.reached || sa.ik.R.stretch > 0);
  assert.deepEqual(sa.parts.head.world, sb.parts.head.world, 'deterministic with same seed');
  assert.equal(Object.keys(sa.parts).length, STANDARD_PARTS.length);
});
test('engine: mood builds over time, gesture apex, blink, squash impulse', () => {
  const e = new CharacterEngine(readJson('../../src/rig/m2d/examples/new-character.json'));
  e.setMood('anger', 1, { buildSeconds: 0.6 });
  const early = e.step(1 / 60);
  let late;
  for (let i = 0; i < 60; i++) late = e.step(1 / 60);
  assert.ok(late.moodState.browAngle > early.moodState.browAngle + 0.2);
  e.triggerGesture('point', e.time + 0.11, 1);
  let atApex;
  for (let i = 0; i < 8; i++) atApex = e.step(1 / 60);
  assert.ok(atApex.gesture.amount > 0.7, `gesture amount=${atApex.gesture.amount} phase=${atApex.gesture.phase}`);
  e.blink();
  assert.ok(e.step(0.05).alive.blink > 0.3);
  e.squashImpulse(-1);
  let minSquash = 0;
  for (let i = 0; i < 30; i++) minSquash = Math.min(minSquash, e.step(1 / 60).squash.amount);
  assert.ok(minSquash < -0.05, `squash=${minSquash}`);
  assert.throws(() => e.setPose('nope'), /unknown pose/);
});
test('engine runs adult + core through identical code path', () => {
  for (const f of ['clay-boy', 'adult-leader']) {
    const e = new CharacterEngine(readJson(`../../src/rig/m2d/examples/${f}.json`));
    e.setMood('smug', 0.8); e.setPose('arms-crossed'); e.setViseme('B');
    const s = e.step(1 / 60);
    assert.equal(s.characterId, e.spec.id);
    assert.ok(Number.isFinite(s.parts.head.worldTransform.x));
  }
});

// --- Pixi adapter (mock PIXI: verifies mapping without a browser) ----------------
test('pixi adapter builds hierarchy + applies state (mock PIXI)', () => {
  class Container {
    constructor() { this.children = []; this.position = { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } };
      this.scale = { x: 1, y: 1, set(x, y) { this.x = x; this.y = y; } }; this.rotation = 0; this.visible = true; }
    addChild(c) { this.children.push(c); return c; }
    destroy() { this.destroyed = true; }
  }
  class Graphics extends Container {
    roundRect() { return this; } fill() { return this; } stroke() { return this; }
  }
  const PIXI = { Container, Graphics, Sprite: class extends Container {} };
  const engine = new CharacterEngine(readJson('../../src/rig/m2d/examples/clay-boy.json'));
  const view = createPixiCharacter(PIXI, engine.spec);
  assert.equal(view.nodes.size, STANDARD_PARTS.length);
  engine.setViseme('D'); engine.setPose('talk');
  const state = engine.step(1 / 60);
  view.applyState(state);
  const mouthNode = view.nodes.get('mouth');
  assert.equal(mouthNode.variants.D.visible, true);
  assert.equal(mouthNode.variants.A.visible, false);
  assert.equal(view.nodes.get('prop').node.visible, false, 'prop hidden when not held');
  view.destroy();
  assert.ok(view.container.destroyed);
});

// --- finer detail: easing library ---------------------------------------------
test('easing library: endpoints exact, back overshoots, cubic-bezier solves', () => {
  for (const name of EASING_NAMES) {
    assert.ok(near(EASINGS[name](0), 0, 1e-9), `${name}(0)`);
    assert.ok(near(EASINGS[name](1), 1, 1e-9), `${name}(1)`);
  }
  assert.ok(EASINGS.easeOutBack(0.7) > 1, 'back overshoots mid-way');
  assert.ok(EASINGS.snap(0.3) > 0.8, 'snap travels early');
  assert.ok(EASINGS.creep(0.3) < 0.05, 'creep travels late');
  const ease = cubicBezier(0.25, 0.1, 0.25, 1);
  assert.equal(ease(0), 0); assert.equal(ease(1), 1);
  assert.ok(ease(0.5) > 0.7 && ease(0.5) < 0.9, `bezier(0.5)=${ease(0.5)}`);
});
test('anticipation/hold/settle envelope + apex envelope + held drawings', () => {
  assert.ok(anticipationHoldSettle(0.09).amount < 0, 'wind-up dips opposite');
  assert.equal(anticipationHoldSettle(0.09).phase, 'anticipation');
  assert.equal(anticipationHoldSettle(0.55).phase, 'hold');
  assert.ok(near(anticipationHoldSettle(0.65).amount, 1, 0.02), 'holds at pose');
  assert.ok(near(anticipationHoldSettle(1).amount, 0, 1e-9), 'settles to rest');
  assert.ok(near(anticipationHoldSettle(1, { rest: 1 }).amount, 1, 1e-9), 'settles at pose');
  assert.ok(apexEnvelope(1.95, 2).amount < 0, 'apex wind-up');
  assert.equal(apexEnvelope(2, 2).amount, 1);
  assert.equal(apexEnvelope(2.1, 2, { holdMs: 200 }).phase, 'hold');
  assert.equal(heldProgress(0.5, { drawingsPerSecond: 12 }), 0.5);
  assert.ok(onTwos(0.53) < 0.53 && onThrees(0.53) <= onTwos(0.53), 'held drawings step');
  const track = new KeyframeTrack([{ t: 0, value: 0, hold: true }, { t: 1, value: 10 }, { t: 2, value: 20, easing: 'linear' }]);
  assert.equal(track.sample(0.5), 0, 'hold key keeps value');
  assert.equal(track.phaseAt(0.5), 'hold');
  assert.ok(track.sample(1.5) > 10 && track.sample(1.5) < 20);
});

// --- finer detail: IK -----------------------------------------------------------
test('IK pole target picks elbow side; stretch limits noodle reach', () => {
  const root = { x: 0, y: 0 };
  const below = solveTwoBone(root, { x: 100, y: 0 }, 100, 100, { pole: { x: 50, y: 500 } });
  const above = solveTwoBone(root, { x: 100, y: 0 }, 100, 100, { pole: { x: 50, y: -500 }, bend: 1 });
  assert.ok(below.elbow.y > 0 && above.elbow.y < 0, 'pole overrides bend');
  assert.equal(below.poleSide, 1); assert.equal(above.poleSide, -1);
  assert.ok(near(Math.hypot(below.elbow.x, below.elbow.y), 100, 1e-6), 'segment length preserved');
  const stretched = solveTwoBone(root, { x: 205, y: 0 }, 100, 90, { maxStretch: 1.12 });
  assert.ok(stretched.reached && near(stretched.end.x, 205, 0.01), `end=${stretched.end.x}`);
  assert.ok(stretched.segmentScale > 1.05 && stretched.segmentScale <= 1.12);
  const capped = solveTwoBone(root, { x: 205, y: 0 }, 100, 90, { maxStretch: 1.02 });
  assert.ok(!capped.reached && capped.end.x <= 190 * 1.02 + 0.01, 'stretch capped');
  assert.equal(solveTwoBone(root, { x: 205, y: 0 }, 100, 90, 1).segmentScale, 1, 'rigid by default');
  const pole = poleForLimb(root, { x: 100, y: 100 }, { side: 'R', kind: 'arm' });
  assert.ok(pole.x > 50 && pole.y > 100, 'elbow pole down-and-out');
});
test('IK soft joint limits + soft reach prevent pops', () => {
  const root = { x: 0, y: 0 };
  const folded = solveTwoBone(root, { x: 30, y: 0 }, 100, 90, { jointLimits: { min: 1.2, max: Math.PI - 0.02 } });
  assert.ok(folded.jointAngle >= 1.19, `joint=${folded.jointAngle}`);
  assert.ok(folded.limitApplied && Math.hypot(folded.end.x, folded.end.y) > 100);
  const soft = solveTwoBone(root, { x: 189, y: 0 }, 100, 90, { softReach: true });
  assert.ok(soft.end.x < 189 && soft.end.x > 170, `soft end=${soft.end.x}`);
  assert.ok(soft.softReachFactor < 1);
  assert.ok(near(softClamp(0.5, 0, 1, 0.2), 0.5, 1e-9), 'softClamp identity inside');
  assert.ok(softClamp(5, 0, 1, 0.2) < 1, 'softClamp asymptotes');
});
test('FABRIK chain reaches target, preserves lengths, respects bend limit', () => {
  const pts = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 100, y: 0 }, { x: 150, y: 0 }];
  const solved = solveChainFABRIK(pts, [50, 50, 50], { x: 80, y: 60 });
  assert.deepEqual(solved[0], { x: 0, y: 0 }, 'root pinned');
  assert.ok(Math.hypot(solved[3].x - 80, solved[3].y - 60) < 1, 'end on target');
  for (let i = 1; i < 4; i++) {
    assert.ok(near(Math.hypot(solved[i].x - solved[i - 1].x, solved[i].y - solved[i - 1].y), 50, 0.5), 'length kept');
  }
  assert.deepEqual(pts[3], { x: 150, y: 0 }, 'input not mutated');
  const bent = solveChainFABRIK(pts, [50, 50, 50], { x: 40, y: 90 }, { maxBendPerJoint: 0.3 });
  const dirs = [1, 2, 3].map((i) => Math.atan2(bent[i].y - bent[i - 1].y, bent[i].x - bent[i - 1].x));
  assert.ok(Math.abs(dirs[1] - dirs[0]) <= 0.35 && Math.abs(dirs[2] - dirs[1]) <= 0.35, 'bend soft-limited');
  const far = solveChainFABRIK(pts, [50, 50, 50], { x: 1000, y: 0 });
  assert.ok(near(far[3].x, 150, 1e-6), 'out of reach lays straight');
});

// --- finer detail: secondary motion + smear -------------------------------------
test('secondary lag springs: per-part presets, trail, clamp, settle', () => {
  assert.ok(SECONDARY_PRESETS.hairBack.stiffness < SECONDARY_PRESETS.hair.stiffness, 'back hair looser');
  assert.ok(SECONDARY_PRESETS.earring.dampingRatio < SECONDARY_PRESETS.prop.dampingRatio, 'earring swings');
  const hair = new LagSpring('hair');
  let out;
  for (let i = 0; i < 180; i++) out = hair.step({ angle: 0.5 }, 1 / 60);
  assert.ok(out.value < -0.2, `hair trails opposite head tilt: ${out.value}`);
  assert.ok(Math.abs(out.value) <= SECONDARY_PRESETS.hair.maxAngle, 'clamped');
  const stiff = new LagSpring('hair', { stiffness: 400 });
  const loose = new LagSpring('hair', { stiffness: 30 });
  for (let i = 0; i < 12; i++) { stiff.step({ angle: 0.5 }, 1 / 60); loose.step({ angle: 0.5 }, 1 / 60); }
  assert.ok(Math.abs(stiff.value) > Math.abs(loose.value), 'stiffer follows sooner');
});
test('secondary chain: wave travels down, tip settles last; system + wind', () => {
  const chain = new SecondaryChain({ segments: 4 });
  let angles;
  for (let i = 0; i < 6; i++) angles = chain.step(0.6, 1 / 60);
  assert.equal(angles.length, 4);
  assert.ok(Math.abs(angles[0]) > Math.abs(angles[3]), 'root leads, tip lags');
  for (let i = 0; i < 300; i++) angles = chain.step(0.6, 1 / 60);
  assert.ok(angles.every((a) => Math.abs(a) > 0.1), 'whole chain eventually trails');
  const sys = new SecondaryMotion([{ part: 'hair', stiffness: 90, dampingRatio: 0.28 }]);
  sys.setWind(0.8);
  let state;
  for (let i = 0; i < 120; i++) state = sys.update(1 / 60, { headTilt: 0.3, torsoLean: 0.1, squashVelocity: 0.5 });
  assert.ok(state.hair.value < 0 && state.hairChain.length === 3 && state.wind === 0.8);
  assert.ok(Number.isFinite(state.cheekL.value) && Number.isFinite(state.prop.value));
});
test('smear generation rules: thresholds, types, ghosts, never face, max run', () => {
  const at = (x, extra = {}) => smearFrame({ prev: { x: 0, y: 0 }, current: { x, y: 0 }, partSize: 100, ...extra });
  assert.equal(at(50).active, false, 'slow move: normal in-between');
  assert.equal(at(120).type, 'stretch');
  assert.equal(at(200).type, 'multiples');
  assert.equal(at(200).ghosts.length, 3);
  assert.ok(at(200).ghosts[0].alpha > at(200).ghosts[2].alpha, 'ghosts fade back');
  assert.equal(at(300).type, 'drybrush');
  assert.equal(at(200, { next: { x: 40, y: 0 } }).type, 'arc', 'reversal arcs');
  assert.equal(at(300, { partId: 'mouth' }).active, false, 'never smear identity parts');
  assert.equal(at(300, { consecutiveSmears: SMEAR_RULES.maxSmearFrames }).active, false, 'clean drawing forced');
  const tracker = new SmearTracker();
  tracker.update({ handR: { x: 0, y: 0, size: 80 } });
  assert.ok(tracker.update({ handR: { x: 220, y: 0, size: 80 } }).handR.active);
  tracker.reset();
  assert.deepEqual(tracker.update({ handR: { x: 220, y: 0, size: 80 } }), {});
});

// --- finer detail: blink + gaze + emotion ---------------------------------------
test('blink patterns: double, slow, flutter envelopes', () => {
  assert.ok(blinkDuration('slow') > blinkDuration('normal') * 2, 'slow blink lingers');
  assert.ok(blinkEnvelope(0.07, 'normal').amount > 0.9, 'normal closed at 70ms');
  const dbl = BLINK_PATTERNS.double;
  const firstPeak = dbl.close + dbl.hold / 2;
  const secondPeak = dbl.close + dbl.hold + dbl.open + dbl.gap + dbl.close + dbl.hold / 2;
  assert.ok(blinkEnvelope(firstPeak, 'double').amount > 0.9);
  assert.ok(blinkEnvelope(secondPeak, 'double').amount > 0.9, 'second blink lands');
  assert.equal(blinkEnvelope(dbl.close + dbl.hold + dbl.open + dbl.gap / 2, 'double').phase, 'gap');
  let flutterMax = 0;
  for (let t = 0; t < blinkDuration('flutter'); t += 0.005) flutterMax = Math.max(flutterMax, blinkEnvelope(t, 'flutter').amount);
  assert.ok(flutterMax <= 0.76 && flutterMax > 0.6, `flutter partial: ${flutterMax}`);
  assert.equal(blinkEnvelope(5, 'normal').done, true);
});
test('blink-on-beat closes exactly on the beat; patterns via AliveMotion', () => {
  const alive = new AliveMotion({ seed: 1, blinkMin: 10, blinkMax: 11 });
  alive.scheduleBeatBlinks([2.0]);
  let atBeat = null;
  for (let t = 0; t <= 2.001; t += 0.01) { const a = alive.update(t); if (Math.abs(t - 2) < 0.001) atBeat = a; }
  assert.ok(atBeat.blink > 0.9, `closed on beat: ${atBeat.blink}`);
  alive.blinkNow(3, 'slow');
  assert.equal(alive.update(3.05).blinkPattern, 'slow');
  assert.ok(alive.update(3.3).blink > 0.5, 'slow blink still closing/closed');
});
test('gaze saccades are ballistic; fixation micro-saccades + drift', () => {
  assert.ok(saccadeDuration(1) > saccadeDuration(0.2), 'main sequence');
  const g = new GazeController({ seed: 5 });
  g.setTarget('partner');
  const first = g.step(1 / 60);
  assert.equal(first.mode, 'saccade');
  assert.ok(first.pupil.x > 0.3, `ballistic jump: ${first.pupil.x}`);
  let s;
  for (let i = 0; i < 240; i++) s = g.step(1 / 60);
  assert.equal(s.mode, 'fixation');
  assert.ok(s.microSaccadeCount >= 1, `micro-saccades: ${s.microSaccadeCount}`);
  assert.ok(Math.abs(s.pupil.x - gazeOffsetFor('partner').x) < 0.04, 'fixates near target');
  const before = s.saccadeCount;
  g.setTarget('partner'); // same target: no new saccade
  assert.equal(g.saccadeCount, before);
});
test('emotion intensity curves: attack/hold/decay differ per mood', () => {
  for (const mood of MOOD_NAMES) assert.ok(EMOTION_CURVES[mood], mood);
  assert.ok(emotionIntensityAt('shock', 0.07, 1).intensity > 0.9, 'shock slams in');
  assert.ok(emotionIntensityAt('sad', 0.07, 1).intensity < 0.2, 'sad seeps in');
  assert.equal(emotionIntensityAt('shock', 2, 1).phase, 'done', 'shock decays fast');
  assert.ok(emotionIntensityAt('sad', 2, 1).intensity > 0.3, 'sad lingers');
  assert.ok(emotionIntensityAt('anger', 0.5, 1).intensity > 0.8, 'anger holds');
  assert.ok(emotionAttackShape('shock', 0.3) > emotionAttackShape('sad', 0.3), 'attack shaping');
  assert.ok(near(emotionAttackShape('joy', 1), 1, 0.02));
});

// --- finer detail: mouth coarticulation -----------------------------------------
test('coarticulation context rules: lenition, pre-round, carryover, pre-close', () => {
  const b = coarticulateParams('D', 'B', 'D', { ...VISEMES.B }, 0.5);
  assert.ok(b.jaw > VISEMES.B.jaw, 'B opens between vowels');
  const d = coarticulateParams('C', 'D', 'F', { ...VISEMES.D }, 0.8);
  assert.ok(d.rounding > VISEMES.D.rounding && d.width < VISEMES.D.width, 'D pre-rounds before F');
  const c = coarticulateParams('F', 'C', 'D', { ...VISEMES.C }, 0.1);
  assert.ok(c.rounding > VISEMES.C.rounding, 'rounding carryover after F');
  const pre = coarticulateParams('C', 'D', 'A', { ...VISEMES.D }, 0.9);
  assert.ok(pre.jaw < VISEMES.D.jaw && pre.lipPress > 0, 'pre-close before A');
  assert.ok(VISEME_DOMINANCE.F.windowMs > VISEME_DOMINANCE.B.windowMs, 'rounding dominates longer');
  const ch = mouthChannels(VISEMES.E, { jawMs: 75, lipMs: 45 });
  assert.equal(ch.jawChannel.jaw, VISEMES.E.jaw);
  assert.equal(ch.lipChannel.rounding, VISEMES.E.rounding);
});
test('mouth timeline: undershoot on short cues, two channels, context fields', () => {
  const short = new MouthTimeline([
    { start: 0, end: 0.3, value: 'A' }, { start: 0.3, end: 0.34, value: 'D' }, { start: 0.34, end: 0.7, value: 'A' },
  ]);
  const long = new MouthTimeline([
    { start: 0, end: 0.3, value: 'A' }, { start: 0.3, end: 0.7, value: 'D' },
  ]);
  assert.ok(short.sample(0.27).jaw < long.sample(0.27).jaw, 'short cue undershoots');
  assert.ok(short.sample(0.27).coarticulation.undershoot < 1);
  const s = long.sample(0.5);
  assert.ok(s.jawChannel && s.lipChannel && s.lipChannel.rateMs < s.jawChannel.rateMs, 'lips faster than jaw');
  assert.equal(s.coarticulation.cur, 'D');
});
test('mouth controller two-channel: lips lead jaw, next viseme pre-shapes', () => {
  const m = new MouthController();
  m.setViseme('F');
  const first = m.step(1 / 60);
  const lipProgress = (first.rounding - VISEMES.X.rounding) / (VISEMES.F.rounding - VISEMES.X.rounding);
  const jawProgress = (first.jaw - VISEMES.X.jaw) / (VISEMES.F.jaw - VISEMES.X.jaw);
  assert.ok(lipProgress > jawProgress, `lip ${lipProgress} > jaw ${jawProgress}`);
  const m2 = new MouthController();
  m2.setViseme('C', { next: 'F' });
  let out;
  for (let i = 0; i < 60; i++) out = m2.step(1 / 60);
  assert.ok(out.rounding > 0.2, `pre-rounded toward next: ${out.rounding}`);
  assert.equal(out.coarticulation.next, 'F');
});

// --- finer detail: micro-expressions ---------------------------------------------
test('micro-expression flashes: envelope, layer deltas, mood application', () => {
  assert.equal(microEnvelope(0, 0.3), 0);
  assert.ok(microEnvelope(0.09, 0.3) > 0.9, 'fast attack to peak');
  assert.equal(microEnvelope(0.31, 0.3), 0, 'flash ends');
  const layer = new MicroExpressionLayer({ seed: 2 });
  layer.trigger('brow-flash');
  let out;
  for (let i = 0; i < 5; i++) out = layer.step(1 / 60);
  assert.ok(out.active && out.deltas.browAngle > 0.1, `brow flash: ${out.deltas.browAngle}`);
  for (let i = 0; i < 60; i++) out = layer.step(1 / 60);
  assert.equal(out.active, false, 'flash decays away');
  assert.throws(() => layer.trigger('nope'), /unknown micro/);
  const mood = applyMicroToMood(scaleMood('joy', 0.8), MICRO_EXPRESSIONS['brow-flash']);
  assert.ok(mood.browAngle > scaleMood('joy', 0.8).browAngle, 'delta applied');
  const onset = new MicroExpressionLayer();
  onset.triggerForMood('shock', 1);
  assert.ok(onset.step(0.05).flashes.some((f) => f.name === 'eye-widen'));
});

// --- finer detail: render passes --------------------------------------------------
test('boiling line: deterministic 3-drawing cycle, hold boost, motion damp', () => {
  const a = boilOffset('hair', 1.0);
  assert.deepEqual(a, boilOffset('hair', 1.0), 'deterministic');
  assert.equal(boilOffset('hair', 1.0).cyclePos, boilOffset('hair', 1.0 + 3 / 8).cyclePos, '3-drawing cycle');
  assert.notDeepEqual(boilOffset('hair', 1.0), boilOffset('head', 1.0), 'per-part phase');
  assert.ok(boilOffset('hair', 1, { holding: true }).amplitude > a.amplitude, 'boils on holds');
  assert.ok(boilOffset('hair', 1, { motion: 1 }).amplitude < a.amplitude, 'damped in fast motion');
  const pass = boilLinePass(['head', 'hair'], 0.5);
  assert.equal(pass.applyTo, 'outline');
  assert.ok(pass.parts.head && pass.parts.hair);
});
test('paper grain + line wobble samplers: deterministic, bounded, static paper', () => {
  const grain = paperGrainPass();
  assert.equal(grain.sample(100, 200), grain.sample(100, 200), 'deterministic');
  assert.equal(grain.sample(100, 200, 0), grain.sample(100, 200, 5), 'paper does not move');
  for (const [x, y] of [[0, 0], [500, 900], [1079, 1919]]) {
    const v = grain.sample(x, y);
    assert.ok(v > 0.65 && v < 1.35, `grain multiplier ${v}`);
  }
  assert.ok(Math.abs(valueNoise2D(3.3, 7.7, 1)) <= 1);
  const wobble = lineWobblePass();
  assert.deepEqual(wobble.wobbleAt(120, 'hair'), wobble.wobbleAt(120, 'hair'));
  assert.ok(wobble.wobbleAt(120, 'hair').lineWidth > 0);
  assert.notDeepEqual(wobble.wobbleAt(120, 'hair', 0), wobble.wobbleAt(120, 'hair', 1), 'redraw re-rolls wobble');
});
test('render pass spec: mood heat, pass order, serialisable core', () => {
  const shock = renderPassSpec({ partIds: ['head', 'hair'], time: 1, mood: 'shock', intensity: 1, holding: true });
  const sad = renderPassSpec({ partIds: ['head', 'hair'], time: 1, mood: 'sad', intensity: 1, holding: true });
  assert.ok(shock.boil.parts.head.amplitude > sad.boil.parts.head.amplitude, 'shock boils harder');
  assert.deepEqual(shock.order, ['fill', 'cel-shadow', 'hatch', 'outline-boil-wobble', 'paper-grain']);
  const { samplers, ...serialisable } = shock;
  assert.ok(samplers.grain && samplers.wobbleAt);
  assert.ok(structuredClone(serialisable), 'spec clones for export');
});

// --- finer detail: integration -----------------------------------------------------
test('rig auto-wiring carries pole/stretch/limits + secondary springs; validator guards', () => {
  const rig = buildDefaultRig({ family: 'core', proportions: {} });
  const arm = rig.ikChains.find((c) => c.id === 'armR');
  assert.ok(arm.poleOffset && arm.maxStretch > 1 && arm.jointLimits.min < arm.jointLimits.max);
  assert.ok(rig.springs.some((s) => s.part === 'hairBack' && s.preset === 'hairBack'));
  const bad = structuredClone(rig);
  bad.ikChains[0].maxStretch = 3;
  assert.equal(validateRig(bad).ok, false);
  const bad2 = structuredClone(rig);
  bad2.ikChains[0].jointLimits = { min: 2, max: 1 };
  assert.equal(validateRig(bad2).ok, false);
});
test('director: gesture hold, micro + blink-on-beat fields, emotion phase', () => {
  const d = new DirectorAdapter({
    beats: [{ start: 0, end: 3, mood: 'anger', intensity: 1, pose: 'angry-point', gaze: 'partner',
      gesture: 'point', stressedWordTime: 1.0, holdMs: 250, micro: 'brow-flash', blinkOnBeat: true }],
  });
  assert.equal(d.sample(1.1).gesture.phase, 'hold', 'apex held readable');
  assert.equal(d.sample(0.5).micro, 'brow-flash');
  assert.deepEqual(d.blinkBeats, [1.0]);
  assert.ok(['attack', 'hold', 'decay'].includes(d.sample(0.5).emotion.phase));
  assert.equal(normalizeBeat({ micro: 'lip-twitch', blinkOnBeat: true }).micro, 'lip-twitch');
});
test('engine integrated finer state: secondary, micro, render, smear, pole IK', () => {
  const e = new CharacterEngine(readJson('../../src/rig/m2d/examples/clay-boy.json'), { seed: 11 });
  e.setMood('shock', 1);
  e.setPose('react-shock');
  e.setWind(0.5);
  let s;
  for (let i = 0; i < 30; i++) s = e.step(1 / 60);
  assert.ok(s.secondary.hair && s.secondary.hairChain.length === 3, 'secondary in state');
  assert.ok(s.render.boil.parts.head && s.render.grain && s.render.wobble, 'render spec in state');
  assert.ok(s.smear && typeof s.smear === 'object', 'smear map in state');
  assert.ok(s.ik.R.poleSide !== null && s.ik.R.segmentScale >= 1, 'pole IK in state');
  assert.ok(structuredClone(s), 'state cloneable (sampleFrames-safe)');
  const e2 = new CharacterEngine(readJson('../../src/rig/m2d/examples/clay-boy.json'));
  e2.triggerMicro('brow-flash');
  let m;
  for (let i = 0; i < 5; i++) m = e2.step(1 / 60);
  assert.ok(m.micro.active && m.micro.deltas.browAngle > 0, 'micro flash in state');
  e2.blink('double');
  assert.equal(e2.step(1 / 60).alive.blinkPattern, 'double');
  const frames = e.sampleFrames(0.5, 30);
  assert.ok(frames.every((f) => f.render && f.secondary), 'sampled frames carry finer state');
});
test('pixi adapter: boil holder jitter + paper grain overlay (mock PIXI)', () => {
  class Container {
    constructor() { this.children = []; this.position = { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } };
      this.scale = { x: 1, y: 1, set(x, y) { this.x = x; this.y = y; } }; this.rotation = 0; this.visible = true; }
    addChild(c) { this.children.push(c); return c; }
    destroy() { this.destroyed = true; }
  }
  class Graphics extends Container { roundRect() { return this; } fill() { return this; } stroke() { return this; } }
  const PIXI = { Container, Graphics, Sprite: class extends Container {} };
  const engine = new CharacterEngine(readJson('../../src/rig/m2d/examples/clay-boy.json'));
  const view = createPixiCharacter(PIXI, engine.spec);
  const state = engine.step(1 / 60);
  view.applyState(state);
  const hair = view.nodes.get('hair');
  assert.equal(hair.holder.position.x, state.render.boil.parts.hair.x, 'boil on art holder');
  const grain = createPaperGrainOverlay(PIXI, { width: 60, height: 60, cell: 6, grain: state.render.grain });
  assert.equal(grain.label, 'paper-grain');
});

console.log(`\nAll ${passed} tests passed.`);
