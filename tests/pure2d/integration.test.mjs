import assert from "node:assert/strict";
import { parseStory } from "../../src/story.js";
import { actingTrack } from "../../src/pure2d/actingTrack.js";
import { PRESET_NAMES } from "../../src/pure2d/presets.js";
import { drawnSets } from "../../src/pure2d/catalog.js";
import { setFor } from "../../src/pure2d/selection.js";
const d = { look: "M2D", drawnSet: "metro", world: "Metro" };
for (const [id] of drawnSets) {
  const shot = parseStory(
    "[hook]\n[scene: Boy | Set: " + id + " | Talk]\n[boy] Hello\n[/hook]",
  ).lines[0];
  assert.equal(setFor(shot, d), id);
  assert.equal(setFor(shot, { ...d, look: "Clay" }), undefined);
  assert.equal(shot.text, "Hello");
}
assert.equal(setFor({ place: "Metro" }, d), "metro");
assert.equal(setFor({ place: "Cafe" }, d), undefined);
assert.equal(setFor({ place: "Metro", customWorld: true }, d), undefined);
function sample(track, t, level) {
  const p = {
    handL: { x: 0, y: 0 },
    handR: { x: 0, y: 0 },
    open: 1,
    pupil: 1,
    lean: 0,
    squash: 0,
    headTilt: 0,
  };
  track(t, level, p, {
    hair: 0,
    cloth: 0,
    bob: 0,
    corner: 0,
    chest: 1,
    brow: 0,
  });
  assert.ok(
    !JSON.stringify({ ...p, motion: p.motion || {} }).includes("null"),
    JSON.stringify(p),
  );
  return p;
}
const base = {
  action: "Talk",
  actor: "Boy",
  who: "Boy",
  start: 4,
  end: 6,
  mood: "Happy",
  score: { stress: 4.42 },
};
for (const adult of [false, true])
  for (const name of PRESET_NAMES) {
    const direction = parseStory(
      "[scene: Boy | Talk | Motion: " + name + "]\n[boy] Hello",
    ).lines[0].direction;
    const track = actingTrack({ ...base, direction }, { id: "actor" }, adult);
    let active = false;
    for (let tick = 0; tick < 60; tick++)
      active = !!sample(track, tick / 30, 0.67).motion || active;
    assert.ok(active, name);
    assert.deepEqual(sample(track, 0.4, 0.67), sample(track, 0.4, 0.67));
  }
const listen = actingTrack({ ...base, who: "Girl" }, {}, false),
  speak = actingTrack(base, {}, false);
assert.deepEqual(sample(listen, 0.32, 1), sample(listen, 0.32, 0));
assert.notDeepEqual(sample(speak, 0.32, 1), sample(speak, 0.32, 0));
console.log(
  drawnSets.length,
  "set tags and",
  PRESET_NAMES.length,
  "motion tags, adult/core, speaker isolation OK",
);
