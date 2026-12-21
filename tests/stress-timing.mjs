import assert from "node:assert/strict";
import { empty, plan, analyzeTiming, scriptCues } from "../src/model.js";
import { syncWords } from "../src/alignVoice.js";
import { parseStory, shotsFor } from "../src/story.js";
import { makePlan, planShots, directBeat } from "../src/scenePlan.js";
import { checkSequence } from "../src/acting.js";
import { briefPages } from "../src/briefReader.js";
import { speechGroups, restoreCaptions } from "../src/speechGroups.js";
let seed = 389;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Keep the same seed so any failure can be replayed by case number.
const long =
  "At the airport, she looks at the screen and smiles. ".repeat(400) +
  "🙃".repeat(4000);
const pages = briefPages(long);
assert.equal(pages.join(""), long);
assert.ok(pages.every((p) => Buffer.byteLength(p) <= 4700));
for (let n = 0; n < 1000; n++) {
  const count = n % 10 === 0 ? 80 : 2 + Math.floor(random() * 79);
  const seconds = n === 0 ? 600 : count * (0.55 + random() * 2);
  const script = Array.from(
    { length: count },
    (_, i) =>
      "Test " +
      i +
      " " +
      [
        "here.",
        "Can you meet me later?",
        "Never mind.",
        "Really?",
        "Just a minute please.",
        "Everybody knew that he was at the beach party last night.",
      ][Math.floor(random() * 6)],
  );
  const words = script.flatMap((t, i) => {
    const parts = t.split(" ");
    return parts.map((text, j) => ({
      text,
      start: ((i + j / parts.length) * seconds) / count,
      end: ((i + (j + 0.93) / parts.length) * seconds) / count,
      confidence: 0.96,
    }));
  });
  const levels = Array.from({ length: Math.ceil(seconds * 50) }, (_, i) =>
    i % 51 < 14 ? 0 : random() * 0.5,
  );
  const voice = { type: "audio", id: "v", duration: seconds };
  const hook = { type: "video", id: "h", duration: seconds * 0.15 };
  const anchors = Object.fromEntries(
    script.flatMap((t, i) =>
      i % 10 === 0 ? [[i, (i * seconds) / count]] : [],
    ),
  );
  const p = {
    ...empty(),
    assets: [voice, hook, { id: "img", type: "image" }],
    hook: "h",
    voice: "v",
    script: script.join("\n"),
    anchors,
    inserts: [{ id: "img", line: "" }],
  };
  const analysis = analyzeTiming(p, levels),
    q = plan(p, levels, analysis);
  const items = q.clips.filter((c) => c.track === "text");
  assert.equal(items.length, count);
  assert.equal(q.clips.find((c) => c.insert).start, hook.duration);
  for (const [i, c] of items.entries()) {
    assert.equal(c.text, script[i]);
    assert.ok(
      c.wordStarts.every((x, j, a) => x >= 0 && x < 1 && (!j || x > a[j - 1])),
      `case ${n} clip ${i}`,
    );
    assert.ok(
      c.start >= 0 && c.end > c.start && c.end <= seconds + 0.001,
      "invalid clip " + i,
    );
    if (i) assert.ok(c.start >= items[i - 1].end - 0.001, "overlap");
    if (i in anchors)
      assert.ok(Math.abs(c.start - anchors[i]) < 0.001, "anchor " + i);
  }
  const rows = syncWords(scriptCues(p), words, seconds);
  assert.equal(rows.length, count);
  for (const [i, row] of rows.entries()) {
    assert.ok(row.end > row.start && row.start >= 0);
    assert.equal(row.text, script[i]);
    assert.ok(
      row.wordStarts.every(
        (x, j, a) => x >= 0 && x <= 1 && (!j || x >= a[j - 1]),
      ),
    );
  }

  if (n < 60) {
    const story = parseStory(
      "[hook]\n" +
        script
          .map(
            (s, i) =>
              (i % 3 === 0
                ? "[boy, nervous] "
                : i % 3 === 1
                  ? "[girl, sarcastic] "
                  : "[narrator] ") + s,
          )
          .join("\n") +
        "\n[/hook]",
    );
    const grouping = speechGroups(story.lines);
    const starts = script.map((t, i) => (i * seconds) / count),
      ends = starts.map((t) => t + (seconds / count) * 0.86);
    const r = restoreCaptions(story.lines, grouping, {
      starts,
      ends,
      wordTimes: starts.map((t, i) =>
        script[i]
          .split(" ")
          .map((_, j, a) => t + ((ends[i] - t) * j) / a.length),
      ),
    });
    const director = makePlan(
      story,
      "Boy is at a rooftop party in Dubai, girl is at Home. Keep camera on the boy during the phone call. Girl is hidden until reveal on line " +
        (count - 1) +
        ".",
    );
    let prev;
    const shots = checkSequence(
      planShots(shotsFor(story, r, seconds, director), director).map(
        (s) =>
          (prev = directBeat(
            s,
            { actor: "Both", action: "Drink", place: "Cafe" },
            prev,
            director,
          )),
      ),
    );
    assert.ok(shots.length >= count);
    assert.ok(shots.every((s) => s.line >= count - 2 || s.actor === "Boy"));
  }
}
console.log("1000 timelines and 60 storyboards", pages.length, "brief pages");
