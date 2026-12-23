import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStory } from "../src/story.js";
import { speechGroups } from "../src/speechGroups.js";
import { castDialogue, speakerVoice } from "../src/speakers.js";
import { verifySpeech } from "../src/speechQuality.js";
import { captureMotion } from "../src/rig/capture.js";

test("Named voices remain independent across consecutive lines, listeners and a recast", () => {
  const { lines } = parseStory(
    "[boy: Ben, nervous] Hello\n[boy: Max] Again\n[girl: Maya] What?\n[boy] Back.",
  );
  assert.equal(speechGroups(lines).length, 4);
  assert.equal(lines[0].emotion, "nervous");
  const d = {
    voices: [{ id: "v1", roles: ["Boy"] }],
    map: { Boy: "default" },
    speakers: {
      "Boy:ben": { person: { id: "b" }, voice: "v1" },
      "Boy:max": { person: { id: "m" } },
      "Girl:maya": { person: { id: "g" } },
    },
  };
  assert.equal(speakerVoice(d, lines[0]), "v1");
  assert.equal(speakerVoice(d, lines[1]), "default");
  const shots = castDialogue(
    lines.map((l, line) => ({ actor: "Boy", line })),
    lines,
    d,
  );
  assert.deepEqual(
    shots.map((s) => s.roleCast?.Boy?.id),
    ["b", "m", "m", undefined],
  );
  shots[0].locked = true;
  shots[1].roleCast.Boy = { id: "manual" };
  d.speakers = {};
  castDialogue(shots, lines, d);
  assert.deepEqual(
    shots.map((s) => s.roleCast?.Boy?.id),
    ["b", "manual", undefined, undefined],
  );
});
test("Max Think accepts only a clean retake, protects unaffected audio and stops at three retries", async () => {
  for (const pass of [0, 2, 5]) {
    const clips = new Map([
      ["a", 0],
      ["b", 44],
    ]);
    const lines = ["hello", "there"].map((text, i) => ({
      text,
      pieces: [{ keys: [i ? "b" : "a"], spoken: text }],
    }));
    let tries = 0;
    const recording = await verifySpeech({
      clips,
      lines,
      maxThink: true,
      checked: new Set(),
      record: async (m) => ({
        starts: [0, 1],
        ends: [0.9, 1.9],
        transcript: {
          words: [
            {
              text: m.get("a") === pass ? "hello" : "nothing",
              start: 0.1,
              end: 0.5,
              confidence: 0.98,
            },
            { text: "there", start: 1.1, end: 1.5, confidence: 0.99 },
          ],
        },
      }),
      retake: async (keys, m) => {
        assert.deepEqual(keys, ["a"]);
        m.set("a", ++tries);
      },
    });
    assert.equal(tries, Math.min(3, pass));
    assert.equal(clips.get("a"), pass === 2 ? 2 : 0);
    assert.equal(clips.get("b"), 44);
    assert.equal(recording.takeAudit.replaced, +(pass === 2));
  }
});
function bvh() {
  const bones = [];
  function joint(name, offset, children = []) {
    bones.push(name);
    return [
      (name === "Hips" ? "ROOT" : "JOINT") + " " + name,
      "{",
      "OFFSET " + offset,
      "CHANNELS 3 Zrotation Xrotation Yrotation",
      ...children.map((args) => joint(...args)),
      "}",
    ].join("\n");
  }
  const limbs = ["Left", "Right"].flatMap((s, i) => [
    [
      s + "Arm",
      (i ? -1 : 1) + " 1 0",
      [[s + "ForeArm", "0 -1 0", [[s + "Hand", "0 -1 0"]]]],
    ],
    [
      s + "UpLeg",
      (i ? -1 : 1) + " 0 0",
      [[s + "Leg", "0 -1 0", [[s + "Foot", "0 -1 0"]]]],
    ],
  ]);
  const header = joint("Hips", "0 0 0", [["Head", "0 2 0"], ...limbs]);
  const frame = Array(bones.length * 3).fill(0),
    initial = frame.join(" ");
  frame[bones.indexOf("LeftArm") * 3] = 90;
  return [
    "HIERARCHY",
    header,
    "MOTION",
    "Frames: 2",
    "Frame Time: 0.5",
    initial,
    frame.join(" "),
  ].join("\n");
}
test("BVH parser bakes real joint rotation and rejects bogus frame counts", async () => {
  const read = (s) => captureMotion(new File([s], "wave.bvh"));
  const clip = await read(bvh());
  assert.equal(clip.frames, 16);
  assert.ok(Math.abs(clip.samples[0]) < 0.001);
  assert.ok(clip.samples[24 * 15] > 0.99);
  await assert.rejects(
    read(bvh().replace("Frames: 2", "Frames: 20000000")),
    /complete capture/,
  );
  await assert.rejects(read(bvh().replace("90 0", "NaN 0")), /invalid BVH/);
});
import { Group, Mesh, PlaneGeometry, Object3D, BoxGeometry } from "three";
import { inspectSet, groundMap } from "../src/terrain.js";
import { shapeFor } from "../src/bodyShape.js";
import { dressShot } from "../src/wardrobe.js";
test("Floor, path markers and blockers follow set transforms", () => {
  const root = new Group();
  const floor = new Mesh(new PlaneGeometry(9, 9));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.55;
  root.add(floor);
  assert.equal(inspectSet(root), null);
  floor.name = "RF_Floor";
  const cube = new Mesh(new BoxGeometry(1, 1, 1));
  cube.name = "RF_Block_0";
  root.add(cube);
  for (const n of [1, 0, 2]) {
    const mark = new Object3D();
    mark.name = "RF_Path_" + n;
    mark.position.x = n - 1;
    root.add(mark);
  }
  root.updateMatrixWorld(true);
  const map = groundMap(inspectSet(root));
  assert.ok(Math.abs(map.height(0.26, 0.05) - 0.55) < 0.0001);
  assert.equal(map.blocks.length, 1);
  assert.ok(map.route(-0.2).x < 0 && map.route(0.2).x > 0);
});
test("Print and body shape follow the selected identity, including overrides and locked shots", () => {
  const d = {
    cast: { Girl: "girl" },
    prints: { "Girl:girl": { text: "NOVA", side: "Both" } },
    fits: { girl: { hips: 55 } },
  };
  const shot = { place: "Park", actor: "Girl", start: 0, end: 1 };
  const costume = (s) => dressShot(s, d, []).costumes.Girl;
  assert.equal(costume(shot).print.text, "NOVA");
  assert.equal(costume(shot).bodyShape.hips, 55);
  assert.equal(
    costume({ ...shot, roleCast: { Girl: { id: "nia" } } }).print,
    undefined,
  );
  assert.equal(costume({ ...shot, locked: true }).print, undefined);
  assert.equal(shapeFor({}, { hips: 1200 }).hips, 100);
});
