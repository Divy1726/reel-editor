import test from "node:test";
import assert from "node:assert/strict";
import { parseStory, shotsFor, directShot, hookTime } from "../src/story.js";
import { gait, leg, seated } from "../src/gait.js";
import { parseScript } from "../src/model.js";

function plan(script, times, model = {}) {
  const story = parseStory(script);
  const starts = times.map((t) => t[0]);
  const recording = {
    starts,
    ends: starts.map((_, i) => starts[i + 1] ?? starts[i] + 1),
    wordTimes: times,
    duration: starts.at(-1) + 1,
  };
  const end = hookTime({ mode: "Tags" }, story, recording);
  let previous;
  return shotsFor(story, recording, end).map(
    (s) => (previous = directShot(s, model, previous)),
  );
}
test("Keep remote speakers apart, stage facts and cut to props on the word clock", () => {
  const script =
    "[hook]\n[narrator]\nSaturday. 4:15 in the afternoon.\nHe told her he was at the library.\nPhone on silent.\nA library. With a coffee machine. And live music.\nHis friend was posting a story from the same cafe table.\n[girl] Why did he tag you?\n[boy] The library has a guitar section.\n[/hook]\n[narrator] The truth.";
  const shots = plan(
    script,
    [
      [0, 1.15, 1.6, 1.8, 2],
      [3],
      [5],
      [7, 7.18, 7.4, 7.71, 7.9, 8.12, 8.77, 9.08, 9.55],
      [10],
      [12],
      [14],
      [16],
    ],
    { place: "Street", actor: "Both", action: "Run" },
  );
  assert.equal(shots[0].focus, "Clock");
  assert.equal(shots[0].context.time, "4:15");
  const guitar = shots.find((s) => s.focus === "Guitar");
  assert.equal(guitar.start, 8.77);
  assert.equal(shots.find((s) => s.focus === "Espresso").end, guitar.start);
  assert.equal(shots.find((s) => s.who === "Girl").place, "Home");
  assert(shots.some((s) => s.focus === "Story"));
  assert(
    shots
      .filter((s) => s.who === "Boy")
      .every((s) => s.focus === "Performance" && s.place === "Cafe"),
  );
  assert(
    shots.every(
      (s) => s.actor !== "Both" && s.action !== "Run" && s.light === "Day",
    ),
  );
  assert(
    shots.every(
      (s, i) => s.start === (shots[i - 1]?.end ?? 0) && s.start < s.end,
    ),
  );
  assert.equal(shots.at(-1).end, 16);
});
test("Stage directions stay silent, work with standalone speaker tags and expire", () => {
  const script =
    "[hook]\n[scene: Girl | Park | Run | Track | Day]\n[girl, nervous]\nWait for me!\n[boy] What's happening?\n[/hook]\nBye.";
  const [a, b] = plan(script, [[0], [1], [3]]);
  assert.deepEqual(
    [a.actor, a.action, a.place, a.lens, a.mood],
    ["Girl", "Run", "Park", "Track", "Nervous"],
  );
  assert.equal(b.actor, "Boy");
  assert.notEqual(b.action, "Run");
  assert.deepEqual(
    parseStory(script).lines.map((l) => l.text),
    parseScript(script, true, true).map((l) => l.text),
  );
  assert.equal(parseStory(script).lines[0].pieces[0].text, "Wait for me!");
});
test("Walk, run and posture transitions respond to narration, not invented travel", () => {
  const script =
    "[hook]\nShe walks through the park.\nShe runs to the door.\nShe sits down.\nShe smiles.\nShe gets up.\n[/hook]\nThe end.";
  const shots = plan(script, [[0], [2], [4], [6], [8], [10]]);
  assert.deepEqual(
    shots.map((s) => s.action),
    ["Walk", "Run", "Take seat", "Listen", "Get up"],
  );
  assert.equal(seated(shots[3]), 1);
  assert.equal(seated(shots[2], 0), 0);
  assert.equal(seated(shots[2], 1), 1);
  assert.equal(seated(shots[4], 1), 0);
});
test("No sliding in stance, heels clear the floor, the run has a flight phase", () => {
  for (const action of ["Walk", "Run"]) {
    let flying = false;
    for (let i = 0; i <= 200; i++) {
      const g = gait(action, i / 100),
        next = gait(action, (i + 1) / 100);
      flying ||= g.foot(-1).lift > 0 && g.foot(1).lift > 0;
      for (const side of [-1, 1]) {
        const { ankle, knee, hip } = leg(g, side);
        assert(ankle.y >= 0.093);
        assert(knee.distanceTo(hip) < 0.49 && knee.distanceTo(ankle) < 0.49);
        if (!g.foot(side).lift && !next.foot(side).lift) {
          const drift =
            g.travel + ankle.z - (next.travel + leg(next, side).ankle.z);
          assert(Math.abs(drift) < 1e-6);
        }
      }
    }
    assert.equal(flying, action === "Run");
  }
});

import { pageBreaks } from "../src/phraseTiming.js";
test("A caption keeps whole thoughts, avoids orphan words and never loses a word", () => {
  const pages = (s) => {
    const words = s.split(" ");
    const breaks = pageBreaks(
      words,
      Array.from({ length: words.length + 1 }, (_, i) => i * 0.32),
    );
    return breaks.map((end, i) =>
      words.slice(breaks[i - 1] || 0, end).join(" "),
    );
  };
  assert.deepEqual(
    pages("The library has a guitar section. Very modern library."),
    ["The library has a guitar section.", "Very modern library."],
  );
  assert.deepEqual(pages("A library. With a coffee machine. And live music."), [
    "A library.",
    "With a coffee machine.",
    "And live music.",
  ]);
  const s = "Then why did your friend just tag you at a cafe?";
  const groups = pages(s);
  assert.equal(groups.join(" "), s);
  assert(groups.every((g) => g.includes(" ")));
});

import { guestCast, characterFile, readCharacter } from "../src/characters.js";
test("Guest cast designs round trip and new locations can be directed", async () => {
  for (const { id, ...actor } of guestCast) {
    const file = new File([characterFile(actor)], id + ".json");
    assert.deepEqual(await readCharacter(file), actor);
  }
  for (const place of ["Town", "Arcade", "Rooftop", "Studio"]) {
    const [shot] = plan(
      "[hook]\n[scene: Girl | " +
        place +
        " | Walk | Track]\n[narrator] She took a shortcut.\n[/hook]\nDone.",
      [[0], [1.8]],
    );
    assert.equal(shot.place, place);
    assert.equal(shot.action, "Walk");
  }
});
