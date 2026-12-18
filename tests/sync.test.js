import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeTiming,
  empty,
  plan,
  subtitleFile,
  parseScript,
} from "../src/model.js";

function project(script, seconds = 6) {
  return {
    ...empty(),
    script,
    voice: "voice",
    assets: [{ id: "voice", duration: seconds }],
  };
}
function windows(ranges, seconds = 6) {
  return Array.from({ length: seconds * 50 }, (_, i) =>
    ranges.some(([a, b]) => i / 50 >= a && i / 50 < b) ? 0.2 : 0.0005,
  );
}
test("uneven speech spans and leading silence set the cue starts", () => {
  const levels = windows([
    [0.44, 1],
    [1.26, 4.18],
    [4.88, 5.68],
  ]);
  const p = project("[calm] First line\nYes\nLast one");
  const result = analyzeTiming(p, levels);
  assert.equal(result.scan.pauses.length, 2);
  assert.deepEqual(
    result.timed.map((c) => c.start),
    [0.44, 1.26, 4.88],
  );
  assert.deepEqual(
    parseScript(subtitleFile(plan(p, levels))).map((c) => c.start),
    [0.44, 1.26, 4.88],
  );
  assert.equal(result.timed.at(-1).end, 6);
});
test("post-hook matching ignores the hook and keeps absolute video times", () => {
  const p = project("First\nLast");
  p.assets.push({ id: "intro", duration: 2 });
  Object.assign(p, {
    hook: "intro",
    hookCaptions: false,
    scriptRange: "after",
    inserts: [{ id: "photo", line: 2 }],
  });
  p.assets.push({ id: "photo" });
  const levels = windows([
    [0, 0.5],
    [1, 1.66],
    [2.48, 3.5],
    [4.5, 5.8],
  ]);
  const result = analyzeTiming(p, levels);
  assert.equal(result.scan.pauses.length, 1);
  assert.deepEqual(
    result.timed.map((c) => c.start),
    [2.48, 4.5],
  );
  assert.equal(
    plan(p, levels).clips.find((c) => c.asset === "photo").start,
    4.5,
  );
});
test("manual anchors, subtitles and tap timings override detected pauses", () => {
  const levels = windows([
    [1, 1.8],
    [2.14, 3.02],
    [4.1, 6],
  ]);
  const mixed = analyzeTiming(project("First\nSecond\n[4] Third"), levels);
  assert.deepEqual(
    mixed.timed.map((c) => c.start),
    [1, 2.14, 4],
  );
  const srt = project("1\n00:00:00,100 --> 00:00:01,400\nFirst");
  assert.equal(analyzeTiming(srt, levels).timed[0].end, 1.4);
  const tapped = {
    ...project("[dry] One\nTwo"),
    tagSync: { tags: true, marks: [0, 2.75] },
  };
  assert.deepEqual(
    analyzeTiming(tapped, levels).timed.map((c) => c.start),
    [0, 2.75],
  );
});
test("fewer or extra pauses preserve cue order and never reuse a pause", () => {
  for (const levels of [
    windows([
      [0, 2.9],
      [3.2, 6],
    ]),
    windows([
      [0, 1],
      [1.3, 2],
      [2.6, 3],
      [3.18, 4],
      [4.22, 5],
      [5.5, 6],
    ]),
    windows([]),
    windows([[0, 6]]),
  ]) {
    const { timed } = analyzeTiming(project("One\nTwo\nThree\nFour"), levels);
    assert.equal(timed.length, 4);
    timed.forEach((c, i) => {
      assert.ok(c.end > c.start);
      if (i) assert.equal(c.start, timed[i - 1].end);
    });
    assert.equal(timed.at(-1).end, 6);
  }
});
test("plain script boundaries survive punctuation, repeated lines, long sentences and extra audio pauses", () => {
  const lines = [
    "Wait... what? It worked!",
    "This is a deliberately long line with more than ten words and it must never split into separate scenes.",
    "Same.",
    "Same.",
    "You --> me.",
  ];
  const p = project(lines.join("\r\n\r\n"), 12);
  const levels = windows(
    [
      [0, 1],
      [1.2, 2],
      [2.3, 4],
      [5, 6],
      [6.3, 8],
      [8.7, 10],
      [11, 12],
    ],
    12,
  );
  for (const tags of [true, false]) {
    const result = plan({ ...p, tags }, levels);
    assert.deepEqual(
      result.clips.filter((c) => c.track === "text").map((c) => c.text),
      lines,
    );
    assert.deepEqual(
      parseScript(subtitleFile(result), tags).map((c) => c.text),
      lines,
    );
  }
});
test("inline pauses cannot create clips or change insert and tap line numbers", () => {
  const p = project(
    "[calm] Wait [short pause] for it. Really?\\\n[beat]\n[guest] Here we go.\nDone.",
  );
  p.assets.push({ id: "photo" });
  p.inserts = [{ id: "photo", line: 2 }];
  p.tagSync = { tags: true, marks: [0, 2, 4] };
  const result = plan(p);
  assert.deepEqual(
    result.clips
      .filter((c) => c.track === "text")
      .map((c) => [c.start, c.text]),
    [
      [0, "Wait for it. Really?"],
      [2, "Here we go."],
      [4, "Done."],
    ],
  );
  assert.equal(result.clips.find((c) => c.asset === "photo").start, 2);
  assert.deepEqual(
    parseScript(p.script, false).map((c) => c.text),
    [
      "[calm] Wait [short pause] for it. Really?",
      "[beat]",
      "[guest] Here we go.",
      "Done.",
    ],
  );
});
