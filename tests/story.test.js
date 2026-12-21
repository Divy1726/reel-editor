import test from "node:test";
import assert from "node:assert/strict";
import { parseStory, hookTime, shotsFor, directShot } from "../src/story.js";
import { characterFile, originals, readCharacter } from "../src/characters.js";
import { effects } from "../src/audioTools.js";
test("English script preserves one caption per line and keeps stage directions out of the speech", () => {
  const { lines, marked } = parseStory(
    "[hook]\n[boy, nervous] Hello [short pause] again!\n[laugh] Bye.\\\n[/hook]\n[girl] Where?\n[long pause]\n[narrator] At home.\n[outro]\nDiscover what you miss.",
  );
  assert(marked);
  assert.deepEqual(
    lines.map((l) => l.text),
    ["Hello again!", "Bye.", "Where?", "At home.", "Discover what you miss."],
  );
  assert.deepEqual(
    lines.map((l) => l.who),
    ["Boy", "Boy", "Girl", "Narrator", "Narrator"],
  );
  assert.equal(lines[0].pieces[0].pause, 0.28);
  assert.equal(lines[0].emotion, "nervous");
  assert(lines[1].pieces[0].text.includes("[laugh]"));
  assert.equal(lines[2].pieces[0].pause, 0.85);
  assert.equal(lines.at(-1).outro, true);
  assert.deepEqual(
    lines.map((l) => l.hook),
    [true, true, false, false, false],
  );
});
test("Hook tags and explicit seconds use actual generated timing", () => {
  const story = parseStory(
    "[hook]\nHello world.\nI walked home.\n[/hook]\nThe end.",
  );
  const r = { duration: 5, starts: [0, 1.33, 3.296], ends: [1.2, 3, 4.8] };
  assert.equal(hookTime({ mode: "Auto" }, story, r), 3.296);
  assert.equal(hookTime({ mode: "Seconds", seconds: 2.36 }, story, r), 2.36);
  assert.equal(
    hookTime({ mode: "Upload", upload: { duration: 3.77 } }, story, r),
    3.77,
  );
  assert.throws(() =>
    hookTime({ mode: "Upload", upload: { duration: 3 }, trim: 4 }, story, r),
  );
  assert.throws(() => hookTime({ mode: "Seconds", seconds: 5 }, story, r));
  assert.throws(() => hookTime({ mode: "Tags" }, parseStory("One\nTwo"), r));
});
test("One caption can cover a continuous sequence of shots", () => {
  const story = parseStory(
    "I closed the door, then drove my car, then checked my phone.\nDone.",
  );
  const r = { duration: 8, starts: [0, 7], ends: [6.8, 7.8] };
  const shots = shotsFor(story, r, 6.25);
  assert.deepEqual(
    shots.map((s) => directShot(s).action),
    ["Close door", "Drive", "Phone"],
  );
  assert.equal(shots.at(-1).end, 6.25);
  assert(
    shots.every(
      (s, i) => s.start === (shots[i - 1]?.end || 0) && s.end > s.start,
    ),
  );
  assert.equal(story.lines.length, 2);
});
test("Character design exports safely round trip without library ids or executable code", async () => {
  const json = characterFile(originals[0]);
  const { id, ...expected } = originals[0];
  assert.deepEqual(
    await readCharacter(new File([json], "cast.json")),
    expected,
  );
  await assert.rejects(
    readCharacter(new File(["document.body.remove()"], "evil.js")),
  );
  await assert.rejects(
    readCharacter(
      new File(
        [
          JSON.stringify({
            ...expected,
            format: "ReelForge/1",
            jacket: "url(http://example.com)",
          }),
        ],
        "bad.json",
      ),
    ),
  );
});
test("Scene effects track the hook asset and respect the effects switch", () => {
  const p = {
    sfx: true,
    mute: {},
    sceneAsset: "a",
    clips: [{ asset: "a", track: "visual", isHook: true, start: 0, end: 2 }],
    sceneSounds: [{ start: 0, end: 2, sound: "Chime" }],
  };
  const node = {
    connect() {
      return this;
    },
    start() {},
    stop() {},
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    gain: {
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
    },
  };
  const ctx = {
    createOscillator: () => node,
    createGain: () => node,
    currentTime: 0,
  };
  const sources = [];
  effects(p, ctx, 0, sources);
  assert.equal(sources.length, 2);
  effects({ ...p, sfx: false }, ctx, 0, sources);
  effects({ ...p, sceneAsset: "b" }, ctx, 0, sources);
  assert.equal(sources.length, 2);
});
