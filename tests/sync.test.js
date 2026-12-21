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
test("A restart just before an anchor cannot consume the last automatic line", () => {
  const p = project("First line\nKeep this whole line readable\nPinned line");
  p.anchors = { 2: 2.001 };
  const levels = windows([
    [0, 1.75],
    [2, 5],
  ]);
  const { timed } = analyzeTiming(p, levels);
  assert.equal(timed[2].start, 2.001);
  assert.ok(timed[1].end - timed[1].start > 0.1);
  assert.equal(timed[1].end, 2.001);
});
test("Sub-millisecond word spacing preserves a deliberately short pinned line", () => {
  const p = project("This is a short cue\nNext");
  p.anchors = { 0: 0, 1: 0.001 };
  const clips = plan(p).clips.filter((c) => c.track === "text");
  assert.equal(clips[0].end, 0.001);
  assert.equal(clips[1].start, 0.001);
  const starts = clips[0].wordStarts;
  assert.equal(starts.length, 5);
  assert.ok(
    starts.every((x, i) => x >= 0 && x < 1 && (!i || x > starts[i - 1])),
  );
});
test("A late first onset cannot cross an earlier manual boundary", () => {
  const p = project("First line\nSecond line\nPinned line");
  p.anchors = { 2: 2.001 };
  const { timed } = analyzeTiming(p, windows([[2, 5]]));
  assert.ok(timed[0].start < timed[1].start);
  assert.equal(timed[2].start, 2.001);
});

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

test("Pause only advances at restarts, keeps each pasted line and holds through silence", () => {
  const p = {
    ...project("A very long sentence. Same line!\nB\nC"),
    pauseOnly: true,
  };
  const levels = windows([
    [0.3, 0.52],
    [0.62, 0.92],
    [1.2, 1.8],
    [2, 3.5],
    [4, 6],
  ]);
  const timing = analyzeTiming(p, levels);
  assert.deepEqual(
    timing.timed.map((c) => [c.text, c.start, c.end]),
    [
      ["A very long sentence. Same line!", 0.3, 1.2],
      ["B", 1.2, 2],
      ["C", 2, 6],
    ],
  );
  const skipped = plan({ ...p, ignoredResumes: [1200] }, levels);
  assert.deepEqual(
    skipped.clips.filter((c) => c.track === "text").map((c) => c.start),
    [0.3, 2, 4],
  );
  const longer = analyzeTiming({ ...p, pauseMs: 260 }, levels);
  assert.deepEqual(
    longer.timed.map((c) => c.start),
    [0.3, 1.2, 4],
  );
});
test("Pause only surfaces unmatched lines without guessing or moving manual anchors", () => {
  const p = { ...project("One\nTwo\nThree\n[4] Four\nLast"), pauseOnly: true };
  const levels = windows([
    [0, 1],
    [1.4, 4.6],
    [5, 6],
  ]);
  const t = analyzeTiming(p, levels);
  assert.equal(t.missing, 1);
  assert.deepEqual(
    t.timed.map((c) => c.start),
    [0, 1.4, null, 4, 5],
  );
  assert.throws(() => plan(p, levels), /need timing/);
  assert.equal(analyzeTiming(p, windows([])).missing, 4);
  assert.equal(analyzeTiming({ ...p, pauseOnly: false }, levels).missing, 0);
});
test("pinning first text ignores earlier pauses, respects hook and keeps all audio", () => {
  const p = {
    ...project("First\nNext\nLast"),
    pauseOnly: true,
    textStart: 2.375,
    hook: "h",
    hookEnd: 1.2,
    scriptRange: "after",
    hookCaptions: false,
    hookScript: "Hidden\nHook",
  };
  p.assets.push({ id: "h", duration: 1.2 });
  const levels = windows([
    [0, 0.5],
    [1.2, 1.6],
    [2, 2.8],
    [3.2, 4.4],
    [5, 6],
  ]);
  const t = analyzeTiming(p, levels);
  assert.equal(t.missing, 0);
  assert.deepEqual(
    t.scan.pauses.map((g) => g.key),
    [3200, 5000],
  );
  const cut = plan(p, levels);
  assert.deepEqual(
    cut.clips.filter((c) => c.track === "text").map((c) => c.start),
    [2.375, 3.2, 5],
  );
  assert.equal(cut.clips.find((c) => c.track === "voice").start, 0);
  assert.throws(() => plan({ ...p, textStart: 1 }, levels), /text start/);
  assert.throws(() => plan({ ...p, textStart: 6 }, levels), /text start/);
  assert.equal(
    analyzeTiming({ ...p, script: "[0] Fixed\nSecond" }, levels).timed[0].start,
    1.2,
  );
});

test("a loud intro does not set the threshold for quiet speech after a pin", () => {
  const p = { ...project("First\nNext"), pauseOnly: true, textStart: 2.125 };
  const levels = Array.from({ length: 300 }, (_, i) =>
    i < 100 ? 0.9 : i < 110 || (i >= 175 && i < 200) ? 0.0005 : 0.02,
  );
  assert.deepEqual(
    analyzeTiming(p, levels).timed.map((c) => c.start),
    [2.125, 4],
  );
});
