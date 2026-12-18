import { test } from "node:test";
import assert from "node:assert/strict";
import { align, parseScript, plan, empty, dimensions } from "../src/model.js";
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
test("WebVTT timing and stacked title with word offsets", () => {
  const script = "WEBVTT\n\n00:00.000 --> 00:02.000\nTake the long way home";
  const scene = plan({ ...empty(), script }).clips[0];
  assert.equal(scene.end, 2);
  assert.equal(scene.wordStarts.length, 5);
  assert.ok(scene.text.includes("\n"));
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
    ["Hello", "there.", "“Hi!”", "T. Y. P."],
  );
  assert.equal(cues[0].pause, 0.35);
  assert.equal(cues[2].pause, 0.25);
  assert.equal(cues[3].pause, 0.9);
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
  const short = align(parseScript("Hello [short pause] world"), 4);
  const long = align(parseScript("Hello [long pause] world"), 4);
  assert.ok(short[1].start < long[1].start);
  assert.equal(long[1].end, 4);
});
