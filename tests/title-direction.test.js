import test from "node:test";
import assert from "node:assert/strict";
import { titleDirection, applyTitleDirection } from "../src/titleDirection.js";
const project = (brief) => ({
  sceneAsset: "hook",
  logo: "original",
  storyBrief: brief,
  clips: [
    { track: "text", text: "At the station", start: 0, end: 5, hookText: true },
    {
      track: "text",
      text: "The map.",
      start: 5,
      end: 7,
      scene: "location",
      sceneLock: true,
    },
    { track: "text", text: "Gave it away.", start: 7, end: 8, scene: "glitch" },
    { track: "text", text: "He laughed.", start: 8, end: 9, scene: "impact" },
    { track: "text", text: "T. Y. P", start: 9, end: 10, soloLogo: true },
    {
      track: "text",
      text: "Discover what you miss.",
      start: 10,
      end: 12,
      size: 155,
    },
    {
      track: "text",
      text: "Available on iOS and Android.",
      start: 12,
      end: 16,
      slate: true,
    },
  ],
});
test("timed type and brand directions follow the matching voice, even in a shorter reel", () => {
  const p = project(
    "50-60s: Black screen, centered kinetic text only. Narrator: The map. Gave it away.\n70-75s: Black outro, original red TYP logo centered, text centered below.",
  );
  const before = structuredClone(p);
  applyTitleDirection(p);
  assert.deepEqual(p.clips[0], before.clips[0]);
  for (const c of p.clips.slice(1, 3)) {
    assert.equal(c.scene, undefined);
    assert.equal(c.align, "center");
    assert.equal(c.plain, true);
  }
  assert.deepEqual(p.clips[3], before.clips[3]);
  for (const c of p.clips.slice(4)) {
    assert.equal(c.centerBrand, true);
    assert.equal(c.brandAt, 9);
    assert.equal(c.plain, true);
  }
  assert.deepEqual(
    p.clips.map((c) => [c.text, c.start, c.end]),
    before.clips.map((c) => [c.text, c.start, c.end]),
  );
  const once = structuredClone(p);
  applyTitleDirection(p);
  assert.deepEqual(p, once);
});
test("explicit scene choices beat automatic layouts, blank briefs and non-story projects remain unchanged", () => {
  assert.deepEqual(titleDirection('Narrator: "This is text only."'), {});
  assert.deepEqual(titleDirection("A logo in a lobby. A centered boy."), {});
  const p = project("No map. Black background and kinetic text only.");
  p.clips[1].explicitScene = true;
  applyTitleDirection(p);
  assert.equal(p.clips[1].scene, "location");
  assert.equal(p.clips[2].scene, undefined);
  const q = project("");
  const copy = structuredClone(q);
  applyTitleDirection(q);
  assert.deepEqual(q, copy);
  q.sceneAsset = undefined;
  q.storyBrief = "Kinetic text only.";
  applyTitleDirection(q);
  assert.deepEqual(q.clips, copy.clips);
});
test("Directed red words and underlines span hook and body without changing captions", () => {
  const p = project(
    'Captions: white with red punch words: STATION, THE MAP.\n30–42s | Black screen kinetic text\nRed underline under GAVE IT AWAY.\nNarrator: "Gave it away."',
  );
  const before = p.clips.map((c) => c.text);
  applyTitleDirection(p);
  assert.deepEqual(p.clips[0].redWords, [2]);
  assert.deepEqual(p.clips[1].redWords, [0, 1]);
  assert.equal(p.clips[2].underline, true);
  assert.deepEqual(p.clips[2].lineWords, [0, 1, 2]);
  assert.deepEqual(
    p.clips.map((c) => c.text),
    before,
  );
});
