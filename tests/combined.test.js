import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { cameraCompensation, lightingFor, cinemaMove } from "../src/cinema.js";
import { direction } from "../src/direction.js";
import { lane, layout, stagePreset } from "../src/staging.js";
import { soundRegions } from "../src/worldAudio.js";
import { motionFor } from "../src/rig/transfer.js";

test("offset lanes avoid adjacent props, preserve speed and allow arbitrary seeks", () => {
  const props = layout([0, 1, -1].map((z) => ({ kind: "Bush", x: 0, z })));
  const path = lane(props, Math.PI / 2);
  const mid = path(0);
  for (let i = -800; i <= 800; i++) {
    const d = i / 100,
      a = path(d),
      b = path(d + 0.01);
    assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 0.01) < 0.0001);
    for (const p of props)
      assert.ok(Math.hypot(a.x - p.x, a.z - p.z) >= p.width * 0.71 + 0.439);
  }
  assert.deepEqual(path(0), mid);
  assert.equal(lane([{ width: 1, x: 0, z: -4 }], Math.PI / 2), null);
});
test("bounded set presets exclude speech, identity and timing", () => {
  const s = stagePreset({
    decor: [
      null,
      { kind: "constructor" },
      ...Array(12).fill({ kind: "Rocks", scale: 3, x: -700 }),
    ],
    actor: "Boy",
    text: "line",
    start: 20,
    ambienceLevel: 0,
  });
  assert.equal(s.decor.length, 6);
  assert.equal(s.decor[0].scale, 1.6);
  assert.equal(s.decor[0].x, -6);
  assert.equal(s.ambienceLevel, 0);
  for (const field of ["actor", "text", "start"]) assert.ok(!(field in s));
});
test("shot notes and explicit controls select cinematic paths", () => {
  for (const name of ["Crane down", "Dolly zoom", "Orbit reveal", "Follow"]) {
    const shot = { direction: "Move: " + name + " | avoid Noir | Moonlight" };
    assert.equal(direction(shot).cameraMove, name);
    assert.equal(lightingFor(shot), "Moonlight");
    assert.equal(lightingFor({ ...shot, grade: "Soft studio" }), "Soft studio");
    assert.ok(cinemaMove(name, 0.5).scale > 0);
  }
});
test("dolly zoom keeps subject height while shifting background", () => {
  const c = new PerspectiveCamera(42, 9 / 16, 0.1, 100);
  c.position.z = 5;
  c.updateMatrixWorld();
  const height = (z) => new Vector3(0, 1, z).project(c).y;
  const before = height(0),
    bg = height(-4);
  cameraCompensation(c, new Vector3(), 0.8);
  c.updateMatrixWorld();
  assert.ok(Math.abs(before - height(0)) < 1e-6);
  assert.ok(Math.abs(bg - height(-4)) > 0.01);
});
test("muted and quieter scene beds survive trimming", () => {
  const sceneSounds = [1, 0.5, 0.5, 0].map((ambienceLevel, start) => ({
    start,
    end: start + 1,
    place: "Beach Party",
    ambienceLevel,
  }));
  const regions = soundRegions({ sceneSounds }, { start: 0, end: 4 }, 0.4);
  assert.ok(regions.length);
  assert.ok(regions.some((r) => r.from === 0.4 && r.to === 1));
  assert.ok(regions.some((r) => r.from === 1 && r.to === 3 && r.gain === 0.5));
  assert.ok(regions.every((r) => r.to <= 3));
});
test("motion does not leak to supporting roles or changed actions", () => {
  const clip = { action: "Stand", weight: 1 };
  const s = { side: "Boy", action: "Stand", motionByRole: { Boy: clip } };
  assert.equal(motionFor(s), clip);
  for (const change of [
    { side: "Girl" },
    { action: "Type" },
    { passive: true },
    { insert: true },
  ])
    assert.equal(motionFor({ ...s, ...change }), null);
});
