import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStory } from "../src/story.js";
import { discussion, castDialogue } from "../src/speakers.js";
import { shotManifest, resolveShot } from "../src/shotRecipe.js";
import { originals } from "../src/characters.js";
const cast = { Boy: originals[0], Girl: originals[1] };
const text = `[hook]
[group: Arlo | Nia | Kian]
[scene: Both | Cafe | Talk | Wide | Day | No crowd]
[boy: Arlo, calm]
Hello.
[boy: Kian]
Hi.
[group: Arlo | Nia | Kian]
[girl: Nia]
Really?
[/hook]`;
const { lines } = parseStory(text);
const d = {
  script: text,
  people: [],
  voices: [],
  cast: { Boy: "boy", Girl: "girl" },
  look: "Clay",
  map: {},
  shots: [],
};
test("Group applies to one line, including future speakers, without speaking the cast list", () => {
  assert.deepEqual(
    lines.map((l) => l.text),
    ["Hello.", "Hi.", "Really?"],
  );
  const shots = castDialogue(
    lines.map((l, line) => ({
      line,
      start: line,
      end: line + 1,
      place: "Cafe",
      action: "Talk",
      mood: "Calm",
      who: l.who,
      actor: l.who,
      focus: "Performance",
      text: l.text,
    })),
    lines,
    d,
  );
  assert.equal(shots[1].discussion, undefined);
  assert.equal(shots[1].roleCast.Boy.id, "kian");
  assert.deepEqual(
    shots[0].discussion.map((m) => m.person.id),
    ["arlo", "nia", "kian"],
  );
  assert.deepEqual(
    shots[0].discussion.map((m) => m.speaking),
    [true, false, false],
  );
  assert.deepEqual(
    shots[2].discussion.map((m) => m.speaking),
    [false, true, false],
  );
  const shot = resolveShot(shots[0], {
    ...d,
    shots,
    prints: { "Boy:kian": { text: "TEST" } },
  });
  assert.equal(shot.discussion[2].outfit.print.text, "TEST");
  assert.ok(!shot.discussion[0].outfit.print);
  const manifest = shotManifest({ ...d, shots }, cast, shots);
  assert.deepEqual(
    manifest.shots[0].cuts[0].actors.map((a) => a.id),
    ["arlo", "nia", "kian"],
  );
});
test("Group validation rejects missing, duplicate and off-camera speakers", () => {
  for (const [group, reason] of [
    ["Arlo", /2 to 5/],
    ["Arlo | Unknown", /named speaker/],
    ["Arlo | Arlo", /different/],
    ["Nia | Kian", /Include/],
  ]) {
    assert.throws(
      () =>
        discussion(
          parseStory(text.replace("Arlo | Nia | Kian", group)).lines,
          d,
        ),
      reason,
    );
  }
});
test("Narrator stays offscreen, user bindings beat automatic lookup, and locked casts persist", () => {
  const named = parseStory(
    text
      .replace("[boy: Arlo, calm]", "[narrator]")
      .replace("[boy: Kian]", "[boy: Arlo]\nBack.\n[boy: Kian]"),
  ).lines;
  const custom = {
    ...d,
    speakers: { "Boy:arlo": { person: { id: "custom" } } },
  };
  const [shot] = castDialogue([{ line: 0, action: "Sit" }], named, custom);
  assert.ok(shot.discussion.every((m) => !m.speaking));
  assert.equal(shot.discussion[0].person.id, "custom");
  shot.locked = true;
  castDialogue([shot], named, d);
  assert.equal(shot.discussion[0].person.id, "custom");
});
test("Three named speakers can share one library role", () => {
  const rows = parseStory(
    text
      .replaceAll("Arlo", "Trump")
      .replaceAll("Nia", "Modi")
      .replaceAll("girl:", "boy:")
      .replaceAll("Kian", "Putin"),
  ).lines;
  assert.deepEqual(
    discussion(rows, d)
      .get(2)
      .map((m) => m.person.id),
    ["rf-trump", "rf-modi", "rf-putin"],
  );
});
import fs from "node:fs";
import { instructions } from "../src/story.js";
for (const name of ["Cafe", "Summit"])
  test(name + " example pairs every timed line with the script", () => {
    const read = (kind) =>
      fs.readFileSync("examples/Group-" + name + "-" + kind + ".txt", "utf8");
    const rows = parseStory(read("Script")).lines;
    const anchors = [
      ...read("Brief").matchAll(/^(Boy|Girl|Narrator): "(.+)"$/gm),
    ];
    assert.deepEqual(
      anchors.slice(0, rows.length).map((a) => [a[1], a[2]]),
      rows.map((l) => [l.who, l.text]),
    );
    assert.equal(discussion(rows, d).size, 2);
    for (const l of rows.filter((l) => l.hook)) {
      const cue = instructions(l.direction);
      assert.equal(cue.actor, l.groupNames ? "Both" : l.who);
      assert.equal(cue.place, name === "Cafe" ? "Cafe" : "Meeting Room");
    }
  });
