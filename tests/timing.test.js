import { test } from "node:test";
import assert from "node:assert/strict";
import {
  align,
  parseScript,
  plan,
  empty,
  dimensions,
  timelineGap,
  fillHookGap,
  analyzeTiming,
} from "../src/model.js";
test("supports bracket anchors and verbatim subtitle timing", () => {
  const cues = parseScript("Hello\n[00:01.25] Aage\nNext");
  assert.equal(align(cues, 5)[1].start, 1.25);
  const s = "1\n00:00:00,120 --> 00:00:02,000\nHi\nthere";
  assert.deepEqual(align(parseScript(s), 3), [
    { start: 0.12, end: 2, text: "Hi\nthere" },
  ]);
  assert.throws(() => align(parseScript(s), 1));
});
test("follows pauses while keeping cues ordered", () => {
  const levels = Array.from({ length: 200 }, (_, i) =>
    i > 109 && i < 120 ? 0 : 1,
  );
  let result = align(parseScript("one\ntwo"), 4, levels);
  assert.ok(result[0].end >= 2.2 && result[0].end < 2.4);
  assert.equal(result[1].end, 4);
});
test("voice bounds, hook and clean insert", () => {
  let p = {
    ...empty(),
    assets: [{ id: "a", duration: 8 }, { id: "b", duration: 2 }, { id: "c" }],
    voice: "a",
    hook: "b",
    script: "First\n[00:02] Second\n[00:05] Third",
    inserts: [{ id: "c", line: 2, clean: true }],
  };
  let { clips } = plan(p);
  assert.equal(clips.find((c) => c.asset === "a").end, 8);
  assert.equal(clips.find((c) => c.asset === "c").start, 2);
  assert.deepEqual(
    clips.filter((c) => c.track === "text").map((c) => c.text),
    ["First", "Third"],
  );
  assert.deepEqual(dimensions("9:16"), [1080, 1920]);
});
import { subtitleFile, textClip } from "../src/model.js";
test("exports visible scenes even with overlaps", () => {
  const p = {
    clips: [textClip("background", 0, 4), textClip("foreground", 1.2, 2.3)],
  };
  assert.deepEqual(parseScript(subtitleFile(p)), [
    { start: 0, end: 1.2, text: "background" },
    { start: 1.2, end: 2.3, text: "foreground" },
    { start: 2.3, end: 4, text: "background" },
  ]);
});
test("hook caption toggle and mixed automatic and pinned images", () => {
  const p = {
    ...empty(),
    assets: [{ id: "hook", duration: 2 }, { id: "one" }, { id: "two" }],
    hook: "hook",
    hookCaptions: false,
    script: "[0] opening\n[2] cue two\n[4] cue three",
    inserts: [{ id: "one", line: 3 }, { id: "two" }],
  };
  const { clips } = plan(p);
  assert.equal(clips.find((c) => c.asset === "two").start, 2);
  assert.equal(clips.find((c) => c.asset === "one").start, 4);
  assert.equal(clips.find((c) => c.track === "text").start, 2);
});
test("WebVTT timing and original title text with word offsets", () => {
  const script = "WEBVTT\n\n00:00.000 --> 00:02.000\nTake the long way home";
  const scene = plan({ ...empty(), script }).clips[0];
  assert.equal(scene.end, 2);
  assert.equal(scene.wordStarts.length, 5);
  assert.equal(scene.text, "Take the long way home");
  assert.ok(scene.wordStarts.every((t, i, a) => !i || t > a[i - 1]));
});
import { scriptCues, tagCount } from "../src/model.js";
test("direction tags and pasted line breaks are reversible", () => {
  const script =
    "[dry] Hello [short pause] there.\\\n\\\n[phone notification — 11:47 PM]\\\n[guest, casual] “Hi!” [beat]\nT. Y. P. [long pause]";
  assert.equal(tagCount(script), 6);
  const p = { ...empty(), script };
  const cues = scriptCues(p);
  assert.deepEqual(
    cues.map((c) => c.text),
    ["Hello there.", "“Hi!”", "T. Y. P."],
  );
  assert.equal(cues[0].pause, 0.35);
  assert.equal(cues[1].pause, 0.25);
  assert.equal(cues[2].pause, 0.9);
  assert.doesNotMatch(subtitleFile(plan(p)), /[\[\]\\]/);
  assert.match(subtitleFile(plan({ ...p, tags: false })), /\[dry\]/);
  assert.equal(p.script, script);
  assert.deepEqual(parseScript("[dry]\n[beat]"), []);
});
test("tag processing respects numeric anchors, tap marks and timed subtitles", () => {
  const script = "[00:01.50] [calm] First\n[3] Second [short pause]";
  assert.equal(tagCount(script), 2);
  assert.deepEqual(parseScript(script), [
    { text: "First", start: 1.5 },
    { text: "Second", start: 3 },
  ]);
  assert.deepEqual(parseScript(script, false)[0], {
    text: "[calm] First",
    start: 1.5,
  });
  const sync = { script, tagSync: { tags: true, marks: [0, 1.4] } };
  assert.equal(scriptCues(sync)[1].start, 1.4);
  assert.equal(scriptCues({ ...sync, tags: false })[1].start, 3);
  const vtt =
    "WEBVTT\n\n00:00.100 --> 00:01.000\n[ringing]\n\n00:01.500 --> 00:04.000\n[calm] Hello\nthere";
  assert.deepEqual(parseScript(vtt), [
    { text: "Hello\nthere", start: 1.5, end: 4 },
  ]);
  assert.equal(parseScript(vtt, false)[0].text, "[ringing]");
});
test("plain script pauses affect pacing within fixed narration length", () => {
  const short = align(parseScript("Hello [short pause] world\nNext line"), 4);
  const long = align(parseScript("Hello [long pause] world\nNext line"), 4);
  assert.ok(short[1].start < long[1].start);
  assert.equal(long[1].end, 4);
});
const intro = {
  ...empty(),
  hook: "h",
  hookCaptions: false,
  voice: "v",
  assets: [{ id: "h", duration: 2.5 }, { id: "v", duration: 8 }, { id: "m" }],
  script: "[0] First\n[2] Second\n[5] Third",
};
test("post-hook text keeps every line, shifts inserts and leaves audio at zero", () => {
  const p = plan({
    ...intro,
    scriptRange: "after",
    inserts: [{ id: "m", line: 1 }],
  });
  assert.deepEqual(
    p.clips
      .filter((c) => c.track === "text")
      .map((c) => [c.text, c.start, c.end]),
    [
      ["First", 2.5, 4.5],
      ["Second", 4.5, 7.5],
      ["Third", 7.5, 8],
    ],
  );
  assert.equal(p.clips.find((c) => c.track === "voice").start, 0);
  assert.equal(p.clips.find((c) => c.asset === "m").start, 2.5);
  assert.equal(parseScript(subtitleFile(p))[0].start, 2.5);
  assert.throws(
    () => plan({ ...intro, hookEnd: 8, scriptRange: "after" }),
    /Shorten/,
  );
});
test("full-script mode trims a crossing caption and preserves anchor timing", () => {
  const p = plan({ ...intro, scriptRange: "full" });
  assert.deepEqual(
    p.clips.filter((c) => c.track === "text").map((c) => [c.text, c.start]),
    [
      ["Second", 2.5],
      ["Third", 5],
    ],
  );
  const original = plan({ ...intro, hookCaptions: true, scriptRange: "full" });
  assert.equal(original.clips.find((c) => c.track === "text").start, 0);
});
test("no voice track still leaves time for all post-hook lines", () => {
  const p = plan({
    ...intro,
    voice: "",
    scriptRange: "after",
    script: "First\nSecond",
    hookEnd: 8,
  });
  assert.equal(p.clips.find((c) => c.track === "text").start, 8);
  assert.ok(p.clips.at(-1).end > 10);
});

test("separate narration stays on either side of a precise hook boundary, regardless of caption visibility", () => {
  const p = {
    ...intro,
    assets: [
      { id: "h", type: "video", duration: 2.5 },
      { id: "v", type: "audio", duration: 8 },
      { id: "m", type: "image" },
    ],
    hookEnd: 4.253,
    scriptRange: "after",
    hookCaptions: true,
    hookScript: "[calm] One. Still here!\n[2.5] Two",
    script: "[0] Three [short pause] still three.\n[1.5] Four",
  };
  const levels = Array(400).fill(0.2);
  const analysis = analyzeTiming(p, levels);
  assert.equal(analysis.hookTimed.length, 2);
  assert.equal(analysis.timed.length, 2);
  const built = plan(p, levels, analysis);
  const captions = (project) =>
    project.clips
      .filter((c) => c.track === "text")
      .map((c) => [c.text, c.start, c.end]);
  assert.deepEqual(captions(built), [
    ["One. Still here!", 0, 2.5],
    ["Two", 2.5, 4.253],
    ["Three still three.", 4.253, 5.753],
    ["Four", 5.753, 8],
  ]);
  assert.deepEqual(
    captions(plan({ ...p, hookCaptions: false }, levels)),
    captions(built).slice(2),
  );
  assert.deepEqual(timelineGap(built), { start: 2.5, end: 4.253 });
  assert.equal(fillHookGap(built, "v"), built);
  const filled = fillHookGap(built, "m");
  assert.equal(timelineGap(filled), null);
  assert.deepEqual(filled.clips.slice(0, -1), built.clips);
  const { start, end, volume } = filled.clips.at(-1);
  assert.deepEqual([start, end, volume], [2.5, 4.253, 0]);
  assert.equal(timelineGap(plan(filled, levels)), null);
  assert.equal(
    timelineGap(
      plan(
        {
          ...p,
          assets: [{ ...p.assets[0], duration: 5 }, ...p.assets.slice(1)],
        },
        levels,
      ),
    ),
    null,
  );
});

test("after hook is the exact boundary even with delayed speech, more inserts and pins", () => {
  const p = {
    ...empty(),
    hook: "h",
    voice: "v",
    assets: [
      { id: "h", type: "video", duration: 16 },
      { id: "v", duration: 70 },
      { id: "a" },
      { id: "b" },
      { id: "c" },
    ],
    script: "[0] Opening\n[18] First\n[35] Second\n[55] Last",
    inserts: [
      { id: "a", line: "" },
      { id: "b", line: "" },
      { id: "c", line: 4 },
    ],
  };
  assert.deepEqual(
    plan(p)
      .clips.filter((c) => c.insert)
      .map((c) => [c.start, c.end]),
    [
      [16, 35],
      [35, 55],
      [55, 70],
    ],
  );
  assert.equal(
    plan({ ...p, inserts: [{ id: "a", line: "spread" }] }).clips.find(
      (c) => c.insert,
    ).start,
    35,
  );
});
