import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeTake,
  lineTakes,
  takePeak,
} from "../../src/performance/take.js";
import {
  readBeat,
  planBeat,
  lineBeat,
  listenerPlan,
} from "../../src/performance/lineBeat.js";
import { speechPose, refreshPerformance } from "../../src/acting.js";
import {
  loadCharacter,
  validateRig,
  computeWorldTransforms,
} from "../../src/rig/m2d/rig.js";
import { bindSkin, rigCoverage } from "../../src/rig/m2d/skin.js";
import { solveTwoBone } from "../../src/rig/m2d/ik.js";
const rate = 24000;
test("actual PCM, speaker medians, silence, seek stability, no cross-talk", () => {
  const pcm = Int16Array.from(
    { length: rate * 3 },
    (_, i) =>
      Math.sin(
        ((2 * Math.PI * i) / rate) * [125, 245, 150][Math.floor(i / rate)],
      ) * 15000,
  );
  const input = { pcm, starts: [0, 1, 2], ends: [1, 2, 3] },
    lines = [{ who: "Boy" }, { who: "Girl" }, { who: "Boy" }];
  const takes = lineTakes(input, lines, rate);
  assert.deepEqual(takes, lineTakes(input, lines, rate));
  for (const [i, t] of takes.entries()) {
    assert(Math.abs(t.frames[3].hz - [125, 245, 150][i]) < 3);
    assert(t.frames[3].confidence > 0.9);
    assert(t.frames.every((f) => f.at >= i && f.at < i + 1));
  }
  assert.equal(takes[0].center, takes[2].center);
  assert.notEqual(takes[1].center, takes[0].center);
  assert.equal(analyzeTake(new Float32Array(rate), rate), null);
  assert.equal(
    lineTakes({ ...input, ends: [1.4, 2, 3] }, lines, rate)[1],
    null,
  );
});
test("word precedence, asymmetric wink, reaction lag, isolation, user override", () => {
  const shot = {
    look: "M2D",
    start: 0,
    end: 2,
    words: [{ at: 0.7, word: "never" }],
    mood: "Shocked",
    direction:
      "Eyes: Wink left | Brow: Raise right | Listener: Recoil | Peak: never",
    take: { frames: [{ at: 0.78, amp: 1, pitch: 2 }] },
  };
  const p = planBeat(shot, {}),
    f = lineBeat(p, 0.7);
  assert.equal(takePeak(shot), 0.7);
  assert.equal(p.peak, 0.7);
  assert(
    f.winkLeft > 0.95 &&
      f.winkRight === 0 &&
      f.browRight > 0 &&
      f.browLeft === 0,
  );
  const listen = listenerPlan(shot, 1);
  assert(listen.peak > 0.85 && listen.beat === "Recoil" && !listen.eyes);
  assert.equal(
    readBeat({ ...shot, beatOverrides: { eyes: "Blink" } }).eyes,
    "Blink",
  );
  assert.equal(listenerPlan({ ...shot, direction: "Listener: Off" }), null);
  assert.equal(listenerPlan({ ...shot, actingCue: "Off" }), null);
  assert.equal(speechPose({ ...shot, passive: true }, 0.7, 1).volume, 0);
  assert.equal(
    speechPose({ ...shot, mouthCues: [[0.68, 0.85, "X"]] }, 0.71, 1).volume,
    0,
  );
  const cut = { ...shot, firstFrame: 0, lastFrame: 60 };
  refreshPerformance(cut, [[0.6, 0.85]]);
  assert(!cut.take);
});
const mesh = {
  xy: [0, 0, 1, 0, 0, 1],
  uv: [0, 0, 1, 0, 0, 1],
  triangles: [0, 1, 2],
  weights: [
    [["root", 1]],
    [
      ["root", 0.5],
      ["tip", 0.5],
    ],
    [["tip", 1]],
  ],
  morphs: { bend: [0, 0, 0, 1, 0, 0] },
};
const rig = {
  parts: [
    { id: "root", mesh },
    { id: "tip", parent: "root", offset: { x: 5, y: 0 } },
  ],
};
test("mesh bind, deform, corrective, return to bind in the same buffer", () => {
  const c = loadCharacter({ name: "Demo", id: "demo", rig });
  assert.deepEqual(rigCoverage(c).weighted, ["root"]);
  const bind = computeWorldTransforms(rig),
    skin = bindSkin(mesh, bind, "root");
  const out = skin(bind);
  assert.deepEqual([...out], mesh.xy);
  assert.equal(
    skin(computeWorldTransforms(rig, { tip: { x: 4 } }), { bend: 0.5 }),
    out,
  );
  assert.deepEqual([...out], [0, 0, 3, 0.5, 4, 1]);
  assert.deepEqual([...skin(bind)], mesh.xy);
});
test("reject malformed art before rendering", () => {
  for (const patch of [
    { weights: [] },
    { uv: [1] },
    { triangles: [0, 0, 2] },
    { morphs: { a: [NaN] } },
    { triangles: [1, 2, 3] },
  ]) {
    assert(
      !validateRig({
        parts: [{ id: "root", mesh: { ...mesh, ...patch } }, rig.parts[1]],
      }).ok,
    );
  }
  for (const parts of [
    [null],
    {},
    [{ id: "constructor" }],
    [{ id: "bad", scaleY: 0 }],
    [{ id: "a", parent: "a" }],
  ])
    assert(!validateRig({ parts }).ok);
  assert.throws(
    () => solveTwoBone({ x: 0, y: 0 }, { x: NaN, y: 1 }, 1, 1),
    /finite/,
  );
});

import { addRange, expandShots } from "../../src/productionPlan.js";
import { direction, cameraPath } from "../../src/direction.js";
import { responses } from "../../src/performance/response.js";
import { rebaseRetakes } from "../../src/retakeCues.js";
test("range controls stay bounded and camera settles", () => {
  const s = {
    start: 4,
    end: 7,
    look: "M2D",
    actor: "Both",
    action: "Talk",
    direction: "Move: Reaction push | Brow: Raise right",
  };
  const parts = expandShots([
    addRange(s, 5, 6, {
      beatOverrides: { eyes: "Wink right", listener: "Side eye" },
    }),
  ]);
  assert.equal(parts.length, 3);
  assert.equal(readBeat(parts[0]).eyes, undefined);
  assert.equal(readBeat(parts[1]).listener, "Side eye");
  assert.equal(readBeat(parts[2]).eyes, undefined);
  assert.deepEqual(parts[1].beatWindow, { start: 5, end: 6 });
  const shot = { ...s, ...direction(s), directorBeat: { stress: 5 } };
  assert.equal(cameraPath(shot, 4).scale, 1);
  assert(cameraPath(shot, 5.1).scale < cameraPath(shot, 6).scale);
  assert.deepEqual(cameraPath(shot, 6), cameraPath(shot, 7));
});
test("responses have distinct apices, return to rest and honor eye overrides", () => {
  const states = responses.map((beat) => {
    const p = planBeat(
      {
        start: 0,
        end: 3,
        direction: "Beat: " + beat + " | Peak: 50% | Eyes: Wink right",
      },
      {},
    );
    const at = lineBeat(p, p.peak);
    assert(at.winkRight > 0.95);
    assert.equal(lineBeat(p, 3).tilt, 0);
    assert.deepEqual(lineBeat(p, p.peak), at);
    return at.tilt;
  });
  assert.ok(responses.length >= 6);
  assert.equal(new Set(states).size, responses.length);
});
test("retake alignment cannot leave an old accent under the new words", () => {
  const cut = {
    firstFrame: 0,
    lastFrame: 90,
    start: 0,
    end: 3,
    take: { frames: [{ at: 0.1 }, { at: 1.2 }, { at: 2.8 }] },
  };
  rebaseRetakes(cut, [
    [
      1,
      2,
      { words: [{ at: 0.05, word: "hi" }], track: { frames: [{ at: 0.4 }] } },
    ],
  ]);
  assert.deepEqual(
    cut.take.frames.map((f) => f.at),
    [0.1, 1.4, 2.8],
  );
});
