import test from "node:test";
import assert from "node:assert/strict";
import { limbSkin } from "../../src/rig/m2d/limbSkin.js";
import { listenerPlan, lineBeat } from "../../src/performance/lineBeat.js";
import { cameraPath, cameraAccent } from "../../src/direction.js";

test("deformed joint cannot collapse or detach endpoints at any bend", () => {
  for (let deg = -180; deg <= 180; deg++) {
    const a = (deg * Math.PI) / 180,
      x = Math.cos(a) * 0.42,
      y = Math.sin(a) * 0.42;
    const rings = limbSkin(-0.35, 0, 0, 0, x, y, 0.1, 0.05, 0.034);
    assert.deepEqual(rings[0], [-0.35, 0, 0.1]);
    assert.deepEqual(rings.at(-1), [x, y, 0.05]);
    assert.ok(rings.flat().every(Number.isFinite));
    assert.ok(rings[6][2] >= 0.085 - 1e-6);
    assert.ok(rings.every((p) => p[2] > 0 && p[2] < 0.15));
  }
  const bent = limbSkin(-0.35, 0, 0, 0, 0, 0.42, 0.1, 0.05);
  assert.ok(bent[5][1] < 0 && bent[7][0] > 0);
  assert.deepEqual(limbSkin(-0.35, 0, 0, 0, 0, 0.42, 0.1, 0.05), bent);
});
test("reaction camera and receiving actors use explicit speaker markers", () => {
  const shot = {
    cameraMove: "Reaction push",
    start: 8,
    end: 12,
    direction: "Peak: 75%",
    score: { stress: 9 },
    mood: "Happy",
  };
  assert.equal(cameraAccent(shot), 11);
  assert.equal(cameraPath(shot, 9.2).scale, 1);
  assert.ok(cameraPath(shot, 11.12).scale < 0.95);
  for (const [expression, beat] of Object.entries({
    Nervous: "Swallow",
    Laugh: "Delayed laugh",
    Embarrassed: "Quiet wince",
    Shocked: "Stunned hold",
  })) {
    const plan = listenerPlan({ ...shot, expression });
    assert.equal(plan.beat, beat);
    assert.equal(plan.peak, 11.19);
    assert.ok(lineBeat(plan, 11.19).curl > 0);
    assert.equal(lineBeat(plan, 15).curl, 0);
  }
});

import { exportFrameCount, firstFrame } from "../../src/patchFrames.js";
test("rounded MP4 time does not append a frame or trim real audio", () => {
  for (const fps of [24, 25, 30, 50, 60]) {
    for (let n = 1; n < 3600; n++) {
      const seconds = Math.round((n * 1e6) / fps) / 1e6;
      assert.equal(exportFrameCount(seconds, fps), n);
      assert.equal(exportFrameCount(seconds + 1 / 48000, fps), n + 1);
    }
  }
  assert.equal(firstFrame(21.566667, 30), 648);
  assert.equal(exportFrameCount(21.566667, 30), 647);
});
