import test from "node:test";
import assert from "node:assert/strict";
import {
  syncWords,
  matchWords,
  refine,
  alignmentWindows,
} from "../src/alignVoice.js";
import {
  empty,
  scriptCues,
  parseScript,
  base,
  duration,
} from "../src/model.js";
import { directedPlan, starter, autoBuild, logo } from "../src/director.js";

const spoken = (text, start = 0) =>
  text
    .split(" ")
    .map((text, i) => ({
      text,
      start: start + i * 0.4,
      end: start + i * 0.4 + 0.3,
      confidence: 0.95,
    }));
const source =
  "[deadpan] Pick your target.\n[short pause] Take a chance.\n[girl] Did you hear TWO glasses?\nAvailable on iOS and Android.";
const project = () =>
  starter(
    {
      ...empty(),
      script: source,
      voice: "v",
      hook: "h",
      assets: [
        { id: "v", type: "audio", name: "Voice.wav", duration: 9 },
        { id: "h", type: "video", duration: 2.2 },
        { id: "m", type: "image" },
      ],
    },
    { style: base, preset: "TYP Signature", hookStyle: { band: "Frosted" } },
  );
function cut(p, words, choices) {
  const timed = syncWords(scriptCues(p), words, 9);
  return directedPlan(
    p,
    [],
    { timed, until: 2.2, length: 9 },
    {
      format: "Story",
      placements: [3],
      cues:
        choices ||
        ["setup", "pivot", "punch", "close"].map((role, i) => ({
          role,
          focus: i === 2 ? 3 : -1,
        })),
    },
  );
}
const text = (p) => p.clips.filter((c) => c.track === "text");
const narration = spoken(
  "Pick your target take a chance did you hear two glasses Available on ios and android",
  0.4,
);

test("word alignment preserves case, Unicode, punctuation, repeated words and compounds", () => {
  const a = matchWords(
    ["Wait", "wait", "landmine", "don’t", "wine", "glasses", "café"],
    spoken("wait wait land mine actually dont wineglasses cafe"),
  );
  assert.deepEqual(
    a.map((w) => w.text),
    ["wait", "wait", "mine", "dont", "wineglasses", "wineglasses", "cafe"],
  );
  assert.ok(a[4].start < a[5].start);
  assert.equal(a[2].start, 0.8);
});
test("an unmatched line is estimated between its neighbours and flagged", () => {
  const cues = parseScript("Here we go\nNothing matched.\nHeard this");
  const t = syncWords(
    cues,
    [...spoken("here we go", 0.4), ...spoken("heard this", 4)],
    6,
  );
  assert.deepEqual(
    t.map((x) => x.review),
    [false, true, false],
  );
  assert.equal(t[0].start, 0.4);
  assert.equal(t[2].start, 4);
  assert.ok(t[1].start > 0.4 && t[1].end === 4);
  assert.deepEqual(
    t.map((x) => x.text),
    cues.map((x) => x.text),
  );
});
test("hard timestamps isolate manual edits in both directions", () => {
  const cues = parseScript("Here\n[2] Go\nA\n[5] Here\nGo");
  const words = [
    ...spoken("here"),
    ...spoken("go a", 2),
    ...spoken("here go", 5),
  ];
  const a = syncWords(cues, words, 7);
  cues[2].start = 4.1;
  const b = syncWords(cues, words, 7);
  assert.deepEqual(b.slice(3), a.slice(3));
  assert.deepEqual(b[0], a[0]);
  assert.equal(b[2].start, 4.1);
  assert.throws(() =>
    syncWords(parseScript("[3] First\n[2] second"), words, 7),
  );
});
test("one cue per line across hook, one slate, muted hook, continuous audio", () => {
  const p = project(),
    next = cut(p, narration),
    rows = text(next);
  assert.deepEqual(
    rows.map((c) => c.text),
    scriptCues(p).map((c) => c.text),
  );
  assert.equal(rows[1].cutAt, 2.2);
  assert.equal(rows[1].bodyIndex, 2);
  assert.deepEqual(rows[2].redWords, [3]);
  assert.ok(rows[2].underline && rows[2].focusBoost > 1);
  assert.equal(rows.filter((c) => c.slate).length, 1);
  assert.equal(next.logo, logo.id);
  assert.equal(next.clips.find((c) => c.isHook).volume, 0);
  const voice = next.clips.find((c) => c.track === "voice");
  assert.equal(voice.start, 0);
  assert.equal(voice.end, 9);
  assert.equal(next.clips.find((c) => c.track === "music").end, duration(next));
});
test("explicit After hook takes precedence over director recommendations", () => {
  const p = project();
  p.inserts = [{ id: "m", line: "" }];
  assert.equal(cut(p, narration).clips.find((c) => c.insert).start, 2.2);
  p.inserts = [{ id: "m", line: "auto" }];
  const result = cut(p, narration);
  assert.equal(result.clips.find((c) => c.insert).start, text(result)[2].start);
  assert.equal(result.inserts[0].line, "auto");
});
test("AI off builds without any inference service and respects opt outs", async () => {
  const p = starter(
    { ...project(), ending: false, bed: false },
    { style: base, preset: "TYP Signature" },
  );
  const next = await autoBuild(p, { duration: 9 }, [], false);
  assert.equal(next.generated, "Pause sync");
  assert.ok(!next.clips.some((c) => c.slate || c.track === "music"));
  assert.equal(text(next).length, 4);
});
test("new projects share a single logo and never duplicate an availability card", () => {
  const p = project();
  const r = starter(p, { style: base, preset: "TYP Signature" });
  assert.equal(r.assets.filter((a) => a.id === logo.id).length, 1);
  r.script = "Pick your target.\nTake a chance.\nDid you hear two glasses?";
  const c = cut(r, narration);
  assert.equal(text(c).filter((x) => x.slate).length, 1);
  assert.equal(text(c).at(-1).start, 9);
});
test("forced alignment improves uncertain words and protects pins", () => {
  const lines = syncWords(
    parseScript("One\nLost phrase\n[4] Last"),
    [...spoken("one"), ...spoken("last", 4)],
    5,
  );
  const windows = alignmentWindows(lines);
  assert.equal(windows.length, 1);
  const better = refine(lines, [
    {
      first: 0,
      points: [
        [0, 0.9],
        [1.25, 0.91],
        [1.86, 0.4],
        [4.12, 0.8],
      ],
    },
  ]);
  assert.equal(better[1].start, 1.25);
  assert.equal(better[0].end, 1.25);
  assert.equal(better[2].start, 4);
  assert.equal(better[1].review, true);
  assert.ok(better[1].wordStarts[1] > 0.2);
  assert.notEqual(better[1].start, lines[1].start);
});
test("hidden hook captions keep unsaid words after the cut", () => {
  const p = project();
  p.hookCaptions = false;
  const row = text(cut(p, narration))[0];
  assert.equal(row.bodyIndex, 2);
  assert.equal(row.cutAt, 2.2);
  assert.equal(row.text, "Take a chance.");
});
