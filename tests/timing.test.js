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
