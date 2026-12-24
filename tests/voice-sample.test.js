import test from "node:test";
import assert from "node:assert/strict";
import {
  bounds,
  inspectSample,
  profilePCM,
  reduceNoise,
  rate,
  durationError,
} from "../src/voiceSample.js";

test("automatic trim preserves internal pauses and leaves consonant padding", () => {
  const input = new Float32Array(11 * rate);
  input.fill(0.4, rate, 4 * rate);
  input.fill(0.2, 6 * rate, 10 * rate);
  const [a, b] = bounds(input);
  assert.equal(a, 0.84 * rate);
  assert.equal(b, Math.round(10.2 * rate));
  assert.equal(input.subarray(a, b)[5 * rate - a], 0);
  assert.deepEqual(bounds(input.slice(0, 6 * rate)), [0, 6 * rate]);
});
test("duration, level, clipping and invalid input checks precede normalization", () => {
  const data = new Float32Array(60 * rate + 1).fill(0.1);
  assert.equal(inspectSample(data).error, durationError);
  assert.equal(inspectSample(data.subarray(0, 60 * rate)).error, "");
  assert.equal(
    inspectSample(data.subarray(0, 6 * rate - 1)).error,
    durationError,
  );
  const clip = data.subarray(0, 6 * rate);
  assert.equal(inspectSample(clip).error, "");
  assert.equal(profilePCM(clip, inspectSample(clip).peak)[0], 28500);
  assert.match(inspectSample(clip.fill(-1)).error, /clipped/);
  assert.match(inspectSample(clip.fill(0)).error, /quiet/);
  assert.ok(inspectSample(clip.fill(NaN)).error);
});
test("noise reduction attenuates a low stationary floor without mutating or retiming the take", () => {
  const data = new Float32Array(rate * 8).fill(0.004);
  data.fill(0.3, rate, rate * 7);
  const filtered = reduceNoise(data);
  assert.equal(filtered.length, data.length);
  assert.ok(Math.abs(filtered[rate / 2]) < 0.0001);
  assert.ok(filtered[rate] > 0.25);
  assert.ok(data[rate / 2] > 0.003);
});
