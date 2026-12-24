import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { callAudio, callPanels, callMode } from "../src/calls.js";
import { parseStory } from "../src/story.js";
import { parseScript } from "../src/model.js";
import { castDialogue, discussion } from "../src/speakers.js";
import { speechGroups } from "../src/speechGroups.js";
const script = fs.readFileSync("examples/Call-Script.txt", "utf8");
const { lines } = parseStory(script);
const d = { people: [] };
test("an incoming caller stays off camera and events do not replay on each cut", () => {
  const rows = parseStory(
    "[call: Arlo | Nia]\n[incoming: Nia]\n[boy: Arlo] Wait. Hello?\n[hangup]",
  ).lines;
  const [a, b] = castDialogue([{ line: 0 }, { line: 0 }], rows, d);
  assert.equal(a.call.event.cmd, "incoming");
  assert.equal(a.call.ended, undefined);
  assert.equal(b.call.ended, true);
  assert.equal(b.call.event, undefined);
  assert.deepEqual(
    callPanels(a.call, a.discussion, 540, 960).map((t) => t.member.name),
    ["Arlo"],
  );
});
test("call tags stay out of speech and captions, including call transitions", () => {
  assert.deepEqual(
    parseScript(script).map((l) => l.text),
    lines.map((l) => l.text),
  );
  assert.equal(lines.length, 7);
  assert.equal(speechGroups(lines).length, 7);
  const shots = castDialogue(
    lines.map((l, line) => ({ line, who: l.who })),
    lines,
    d,
  );
  assert.deepEqual(
    shots.map((s) => s.discussion?.length),
    [2, 2, 2, 3, 3, 2, undefined],
  );
  assert.deepEqual(
    shots[3].discussion.map((m) => m.place),
    ["Home", "Cafe", "Office"],
  );
  assert.deepEqual(
    shots[3].discussion.map((m) => m.speaking),
    [false, false, true],
  );
  assert.equal(lines[0].call.ringing, "Nia");
  assert.equal(lines[1].call.ringing, undefined);
  assert.equal(lines[5].call.ended, true);
  assert.equal(lines[6].call, undefined);
  assert.equal(
    callPanels(shots[4].call, shots[4].discussion, 540, 960)[0].member.name,
    "Arlo",
  );
  assert.equal(
    callPanels(shots[1].call, shots[1].discussion, 540, 960)[0].member.name,
    "Nia",
  );
});
test("2–5 feeds cover odd and even frame sizes exactly, in stable order", () => {
  for (const [w, h] of [
    [1080, 1920],
    [961, 543],
    [901, 901],
  ])
    for (let n = 2; n <= 5; n++) {
      const names = Array.from({ length: n }, (_, i) => String(i));
      const call = { names, mode: "auto", layout: "auto" };
      assert.equal(callMode(call), n === 2 ? "video" : "conference");
      const tiles = callPanels(
        call,
        names.map((name) => ({ name })),
        w,
        h,
      );
      assert.equal(
        tiles.reduce((n, t) => n + t.w * t.h, 0),
        w * h,
      );
      assert.deepEqual(
        tiles.map((t) => t.member.name),
        names,
      );
    }
});
test("reject closes the call, invalid rosters and layouts block rendering", () => {
  const seq = parseStory(
    "[call: Arlo | Nia]\n[incoming: Arlo]\n[girl: Nia] Hello?\n[reject]\n[girl: Nia] No.\n[boy: Arlo] Fine.",
  ).lines;
  assert.equal(seq[1].call.ended, true);
  assert.equal(seq[2].call, undefined);
  for (const invalid of [
    "[layout: broken]",
    "[join: Nia]",
    "[leave: Nia]",
    "[focus: Nobody]",
  ])
    assert.throws(
      () =>
        discussion(
          parseStory(script.replace("[mode: Audio]", invalid)).lines,
          d,
        ),
      /Call on line/,
    );
});
test("phone filter preserves length, original takes, narrator, muted filter and clean video speech", () => {
  const pcm = Int16Array.from({ length: 5000 }, (_, i) => (i * 73) % 7000);
  const backup = pcm.slice(),
    l = lines[0];
  const mix = callAudio(
    pcm,
    [
      l,
      { ...l, who: "Narrator" },
      lines[2],
      { ...l, call: { ...l.call, filter: false } },
    ],
    [0, 1, 2, 3],
    [1, 2, 3, 4],
    1000,
  );
  assert.deepEqual(pcm, backup);
  assert.notDeepEqual(mix.slice(0, 1000), pcm.slice(0, 1000));
  assert.deepEqual(mix.slice(1000), pcm.slice(1000));
});
