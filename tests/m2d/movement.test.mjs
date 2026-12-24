// Standalone movement tests. Run: node tests/movement.test.mjs
// (Does not touch tests/run-tests.mjs; another agent owns that runner.)
import assert from 'node:assert/strict';
import {
  PRIMITIVES, PRIMITIVE_NAMES, PRIMITIVE_CATEGORIES, TIMING, FRAME_MS,
  getPrimitive, primitivesByCategory, envelopeAt, samplePrimitive,
  composeChannels, MOVEMENT_EASINGS,
} from '../../src/rig/m2d/movement/primitives.js';
import {
  PRESETS, PRESET_NAMES, MOOD_TO_PRESET, samplePreset, presetForBeat,
  validatePresets,
} from '../../src/rig/m2d/movement/presets.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`ok ${passed} - ${name}`); };
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

test('catalog size: >=60 primitives across face/head/hands/body', () => {
  assert.ok(PRIMITIVE_NAMES.length >= 60, PRIMITIVE_NAMES.length);
  assert.deepEqual([...PRIMITIVE_CATEGORIES].sort(), ['body', 'face', 'hands', 'head']);
  for (const cat of PRIMITIVE_CATEGORIES) assert.ok(primitivesByCategory(cat).length >= 8, cat);
});

test('required vocabulary present (clip moves)', () => {
  for (const n of ['eye-pop', 'brow-angry-slam', 'brow-one-up', 'lid-half-drop',
    'mouth-grin-stretch', 'mouth-shout-open', 'head-tilt-smug', 'head-bob-talk',
    'point-jab', 'thumbs-to-self', 'arms-crossed-snap', 'arms-fly-up',
    'open-palms-present', 'noodle-arm-bend', 'lean-in', 'puff-up',
    'recoil-body', 'freeze-hold', 'anticipation-dip', 'stretch-pop',
    'landing-squash', 'settle-oscillation', 'smear-whip', 'breath-idle',
    'blink-normal', 'blink-slow', 'weight-shift', 'boil-line', 'laugh-bob',
    'tremble', 'gaze-saccade', 'double-take', 'facepalm-slap', 'shrug-palms']) {
    assert.ok(PRIMITIVES[n], n);
  }
});

test('every primitive: sane timing, easing, channels, observed note', () => {
  for (const p of Object.values(PRIMITIVES)) {
    assert.ok(p.durationMs >= 42 && p.durationMs <= 6500, `${p.name} duration ${p.durationMs}`);
    assert.ok(near(p.frames24, Math.round(p.durationMs / 1000 * 24 * 10) / 10, 0.11), p.name);
    assert.ok(MOVEMENT_EASINGS[p.easing], `${p.name} easing ${p.easing}`);
    assert.ok(p.anticipationMs >= 0 && p.anticipationMs <= 300, p.name);
    assert.ok(p.apexMs > 0 && p.apexMs < p.durationMs, `${p.name} apex ${p.apexMs}`);
    assert.ok(p.holdMs >= 0, p.name);
    assert.ok(p.rest === 0 || p.rest === 1, p.name);
    assert.ok(Object.keys(p.channels).length >= 1, p.name);
    assert.ok(p.observed.length > 15 && p.description.length > 15, p.name);
    for (const v of Object.values(p.channels)) {
      // px channels (browRaise/headY/hipsY) run to ~34; unit channels <=2
      if (typeof v === 'number') assert.ok(Number.isFinite(v) && Math.abs(v) <= 40, `${p.name} ${v}`);
    }
  }
});

test('timing law constants match clip measurements', () => {
  assert.ok(near(FRAME_MS, 41.667, 0.01));
  assert.equal(TIMING.snapMs, 42);            // 1 frame eye-pop f157->158
  assert.equal(TIMING.popMs, 83);             // 2 frames
  assert.equal(TIMING.anticipationMs, 110);   // director gesture wind-up
  assert.equal(TIMING.followThroughMs, 320);
  assert.equal(TIMING.settleOvershoot, 0.12);
  assert.equal(TIMING.boilFps, 8);
  assert.equal(TIMING.mouthClosureMs, 35);
  assert.equal(TIMING.mouthLeadMs, 50);
});

test('envelope: anticipation dips, apex overshoots, hold reads, settle returns', () => {
  const dip = envelopeAt('point-jab', 55);
  assert.equal(dip.phase, 'anticipation'); assert.ok(dip.amount < 0, dip.amount);
  const apex = envelopeAt('eye-pop', getPrimitive('eye-pop').apexMs + 1);
  assert.ok(apex.amount > 1, apex.amount); // +12% overshoot
  const hold = envelopeAt('arms-crossed-snap', 1500);
  assert.ok(near(hold.amount, 1, 0.05), hold.amount);
  assert.equal(envelopeAt('eye-pop', -10).phase, 'idle');
  assert.equal(envelopeAt('eye-pop', 99999).amount, 0);   // rest 0
  assert.equal(envelopeAt('arms-crossed-snap', 99999).amount, 1); // rest 1 pose stays
});

test('samplePrimitive scales with intensity and damps adult rubber', () => {
  const full = samplePrimitive('mouth-shout-open', 200, { intensity: 1 });
  const half = samplePrimitive('mouth-shout-open', 200, { intensity: 0.25 });
  assert.ok(full.channels.mouthWidth > half.channels.mouthWidth);
  const adult = samplePrimitive('mouth-shout-open', 200, { intensity: 1, family: 'political-adult' });
  assert.ok(adult.channels.mouthWidth < full.channels.mouthWidth * 0.6);
  assert.ok(near(adult.channels.headTilt, full.channels.headTilt)); // timing/tilt undamped
  assert.throws(() => samplePrimitive('nope', 0), /unknown primitive/);
});

test('hand shapes switch at apex, not before', () => {
  const p = getPrimitive('point-jab');
  assert.equal(samplePrimitive('point-jab', p.apexMs - 20).channels.handShapeR, undefined);
  assert.equal(samplePrimitive('point-jab', p.apexMs + 20).channels.handShapeR, 'point');
});

test('composeChannels adds numerics, last hand shape wins', () => {
  const out = composeChannels([{ channels: { lean: 0.1, handShapeR: 'open' } },
    { channels: { lean: 0.05, handShapeR: 'point' } }]);
  assert.ok(near(out.lean, 0.15)); assert.equal(out.handShapeR, 'point');
});

test('presets: >=16 beats, all tracks valid, offsets accent-relative', () => {
  assert.ok(PRESET_NAMES.length >= 16, PRESET_NAMES.length);
  assert.deepEqual(validatePresets(), { ok: true, errors: [] });
  for (const n of ['boast-point', 'puff-up-thumbs', 'unimpressed-hold', 'shock-pop',
    'scream-explode', 'recoil', 'laugh-burst', 'angry-point']) assert.ok(PRESETS[n], n);
});

test('samplePreset: scream-explode peaks at accent, quiet before wind-up', () => {
  const before = samplePreset('scream-explode', -800);
  assert.ok(Math.abs(before.channels.mouthJaw ?? 0) < 0.05);
  const crouch = samplePreset('scream-explode', -80);
  assert.ok((crouch.channels.squash ?? 0) < 0, `crouch squash ${crouch.channels.squash}`);
  const peak = samplePreset('scream-explode', 120);
  assert.ok(peak.channels.mouthJaw > 0.7, peak.channels.mouthJaw);
  assert.ok(peak.channels.handLY < -1.2, peak.channels.handLY); // arms overhead
  assert.ok(peak.channels.eyeScale > 0.25, peak.channels.eyeScale);
  assert.ok(peak.active.length >= 5);
});

test('samplePreset: unimpressed hold stays crossed+half-lid for seconds', () => {
  for (const t of [200, 1500, 4000]) {
    const s = samplePreset('unimpressed-hold', t);
    assert.ok(s.channels.handLX > 0.3 && s.channels.handRX < -0.3, `t=${t} crossed`);
    assert.ok(s.channels.eyeOpen < -0.25, `t=${t} half lid ${s.channels.eyeOpen}`);
  }
});

test('presetForBeat maps director mood/gesture/accent to absolute time', () => {
  const b = presetForBeat({ mood: 'smug', intensity: 0.9, start: 2, end: 4, stressedWordTime: 2.8 });
  assert.equal(b.preset, 'puff-up-thumbs'); assert.equal(b.accentMs, 2800);
  const atAccent = b.sample(2.8 + 0.15);
  assert.ok((atAccent.channels.puff ?? 0) > 0.3, atAccent.channels.puff);
  assert.equal(presetForBeat({ mood: 'contempt', pose: 'arms-crossed' }).preset, 'unimpressed-hold');
  assert.equal(presetForBeat({ mood: 'joy', gesture: 'facepalm' }).preset, 'facepalm');
  for (const [mood, preset] of Object.entries(MOOD_TO_PRESET)) {
    assert.ok(PRESETS[preset], `${mood}->${preset}`);
  }
});

test('intensity 0 is neutral, intensity scales preset amplitude', () => {
  const zero = samplePreset('boast-point', 200, { intensity: 0 });
  for (const v of Object.values(zero.channels)) {
    if (typeof v === 'number') assert.ok(Math.abs(v) < 1e-9);
  }
  const lo = samplePreset('boast-point', 200, { intensity: 0.3 });
  const hi = samplePreset('boast-point', 200, { intensity: 1 });
  assert.ok(Math.abs(hi.channels.handRX) > Math.abs(lo.channels.handRX));
});

console.log(`\n${passed} movement tests passed (${PRIMITIVE_NAMES.length} primitives, ${PRESET_NAMES.length} presets)`);
