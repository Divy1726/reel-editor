import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readScript } from "../src/productionPlan.js";
import { choices, hookTime, instructions, shotsFor } from "../src/story.js";
import { directBeat, makePlan, planShots } from "../src/scenePlan.js";
import { directing, direction } from "../src/direction.js";
import { resolveShot } from "../src/shotRecipe.js";
import { outfits, readWardrobe, wardrobePlan } from "../src/wardrobe.js";
import { gestures, handPlan } from "../src/rig/hands.js";
import { actingOptions, cueFor } from "../src/rig/nuance.js";
import { styleOf } from "../src/delivery.js";

const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8")
    .replaceAll("\r\n", "\n")
    .trim();
const guide = read("REELFORGE-MASTER-PROMPT.md");
const brief = read("examples/TYP-Tea-Brief.txt");
const script = read("examples/TYP-Tea-Script.txt");

test("master prompt covers the current scene, performance and hand controls", () => {
  for (const [key, values] of Object.entries(choices)) {
    for (const value of values) {
      const field = key === "sound" ? "SFX: " + value : value;
      assert.ok(guide.includes(field), field);
      assert.equal(instructions(field)[key], value, field);
    }
  }
  for (const mood of choices.mood) {
    assert.ok(guide.includes("| " + mood + " |"), mood);
    assert.equal(styleOf(mood.toLowerCase()), mood);
  }
  for (const [key, label] of [
    ["gazeTarget", "Gaze"],
    ["energy", "Energy"],
    ["cameraMove", "Move"],
  ]) {
    assert.ok(guide.includes(label + ":` " + directing[key].join(", ")), key);
    for (const value of directing[key]) {
      assert.equal(direction({ direction: label + ": " + value })[key], value);
    }
  }
  for (const cue of actingOptions) {
    assert.ok(guide.includes(cue), cue);
    assert.equal(cueFor({ direction: "Acting: " + cue }), cue);
  }
  for (const name of gestures) {
    const field = "Gesture: " + name;
    assert.ok(guide.includes("`" + field + "`"), field);
    assert.equal(handPlan({ action: "Call", direction: field }, 1).name, name);
  }
});

test("each printed wardrobe phrase selects its listed outfit for both roles", () => {
  const table = guide
    .slice(guide.indexOf("| Wardrobe choice |"))
    .split("\n\n")[0];
  const pairs = new Map();
  for (const row of table.split("\n").slice(2)) {
    const fields = row.split("|").map((v) => v.trim());
    pairs.set(fields[1], fields[2]);
    pairs.set(fields[3], fields[4]);
  }
  for (const { name, id } of outfits) {
    assert.ok(pairs.has(name), name);
    for (const role of ["Boy", "Girl"]) {
      const [rule] = readWardrobe(
        role + " wears a navy " + pairs.get(name) + ".",
      );
      assert.equal(rule.role, role);
      assert.equal(rule.cues.style, id, name);
    }
  }
});

test("copyable examples match the master prompt and cover the full story", () => {
  for (const block of [brief, script])
    assert.ok(guide.includes("```text\n" + block + "\n```"));
  const { lines } = readScript({ mode: "Auto", script, brief });
  assert.equal(lines.length, 18);
  assert.equal(lines.filter((l) => l.outro).length, 3);
  assert.equal(lines[8].pieces.at(-1).pause, 0.85);
  const hook = lines.filter((l) => l.hook);
  assert.equal(hook.length, 11);
  const ranges = [...brief.matchAll(/^([\d.]+)-([\d.]+)s \| (.+)$/gm)];
  let end = 0;
  for (const [, from, to] of ranges) {
    assert.equal(+from, end);
    assert.ok(+to > end);
    end = +to;
  }
  assert.equal(end, 41);
  assert.equal(ranges.length, lines.length);
  const anchors = brief
    .split("\n")
    .filter((l) => /^(Boy|Girl|Narrator): "/.test(l));
  assert.deepEqual(
    anchors,
    lines.map((l) => l.who + ': "' + l.text + '"'),
  );
  hook.forEach((l, i) => {
    assert.ok(l.direction.startsWith(ranges[i][3].toLowerCase()), l.text);
  });
});

// The actual voice may land on either side of the estimated 25 second hook.
for (const step of [1.65, 2.6]) {
  test("tea reveal follows speech at " + step + " seconds per line", () => {
    const d = { mode: "Auto", brief, script };
    const story = readScript(d);
    const plan = makePlan(story, brief);
    assert.equal(plan.reveal, 7);
    assert.deepEqual(
      plan.timed.map((t) => t.first),
      Array.from({ length: 11 }, (_, i) => i),
    );
    const recording = {
      starts: story.lines.map((_, i) => i * step),
      ends: story.lines.map((_, i) => (i + 1) * step - 0.15),
      duration: story.lines.length * step,
    };
    const cut = hookTime(d, story, recording);
    assert.ok(Math.abs(cut - 11 * step) < 0.001);
    const shots = planShots(shotsFor(story, recording, cut, plan), plan);
    const draft = { ...d, analysis: { plan }, shots };
    const wardrobe = wardrobePlan(draft);
    let previous;
    const final = shots.map((shot) => {
      previous = directBeat(shot, {}, previous, plan);
      return resolveShot(previous, draft, wardrobe);
    });
    assert.equal(final.length, 11);
    final.forEach((s, i) => {
      const home = [7, 9, 10].includes(i);
      assert.equal(s.actor, home ? "Girl" : "Boy");
      assert.equal(s.place, home ? "Home" : "Beach Party");
      assert.equal(s.action, "Call");
      assert.equal(s.costumes[s.actor].style, home ? "lounge" : "tropical");
    });
    assert.equal(final[0].sound, "Bass");
    assert.equal(final[2].who, "Girl");
    assert.equal(final[2].mood, "Confused");
    assert.equal(cueFor(final[2], true), "tilt");
    assert.equal(direction(final[2]).cameraMove, "Push in");
    assert.equal(handPlan(final[5], 1).name, "Fidget");
    assert.equal(handPlan(final[8], 1).name, "Halt");
    assert.equal(final[8].sound, "None");
    assert.equal(cueFor(final[10], false), "wink");
  });
}
