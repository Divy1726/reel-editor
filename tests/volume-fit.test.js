import test from "node:test";
import assert from "node:assert/strict";
import { volumeFit, presets, contours, shapeFor } from "../src/bodyShape.js";

test("Adult high-range fit grows the front silhouette and keeps natural and neutral fits", () => {
  for (const brunette of [true, false]) {
    const p = [0.094, brunette ? 1.335 : 1.367, 0.16];
    for (const setting of [presets.Natural, presets.Original, presets.Athletic])
      assert.deepEqual(volumeFit(...p, setting, brunette), p);
    let prev = p;
    for (let chest = 57; chest <= 100; chest++) {
      const fit = volumeFit(...p, { ...contours, chest }, brunette);
      assert.ok(fit[0] > prev[0] && fit[2] > prev[2]);
      prev = fit;
    }
    assert.ok(prev[0] > 1.18 * p[0]);
    assert.deepEqual(shapeFor({}, contours), contours);
  }
});
test("Seat volume rounds both sides, preserves symmetry and protects arms and lower legs", () => {
  for (const brunette of [true, false]) {
    const l = volumeFit(-0.1, 0.96, -0.1, contours, brunette);
    const r = volumeFit(0.1, 0.96, -0.1, contours, brunette);
    assert.deepEqual(l, [-r[0], r[1], r[2]]);
    assert.ok(r[2] < -0.125 && r[0] > 0.105);
    for (const p of [
      [0.25, 1.34, 0.13],
      [0.12, 0.52, 0.05],
      [0.04, 1.62, 0.08],
    ])
      assert.deepEqual(volumeFit(...p, contours, brunette), p);
  }
});
