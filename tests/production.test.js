import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readScript,
  describePlan,
  expandShots,
  addRange,
  changeDirection,
} from "../src/productionPlan.js";
import { makePlan, planKey, planShots } from "../src/scenePlan.js";
import { shotsFor } from "../src/story.js";
import { checkSequence } from "../src/acting.js";
import { gait, strideTime } from "../src/gait.js";

const script =
  "[hook]\n[boy] I am at home.\n[girl] What music?\n[narrator] She's at his house.\n[/hook]\n[narrator] One tiny problem.";
const base = {
  script,
  brief: "The boy is at a club. The girl is on the phone.",
  mode: "Auto",
};
test("Invalid opening boundaries fail at story review before synthesis", () => {
  for (const bad of [
    "",
    "[hook]\nOnly a hook.",
    "First.\n[hook] second.\n[/hook]",
    "Line.\n".repeat(81),
  ])
    assert.throws(() => readScript({ ...base, script: bad }));
  assert.throws(() => readScript({ ...base, mode: "Upload" }));
  assert.equal(readScript(base).lines.length, 4);
});
test("Approved controls change the director inputs and preserve the spoken script", () => {
  const d = {
    ...base,
    planEdits: {
      tone: "Playful",
      location: "Beach Party",
      light: "Night",
      pace: "Slow",
      reveal: "3",
    },
  };
  assert.notEqual(planKey(d), planKey(base));
  const story = readScript(d),
    plan = makePlan(story, d.brief, {}, d);
  assert.equal(plan.location, "Beach Party");
  assert.equal(plan.tone, "Playful");
  assert.equal(plan.pace, "Slow");
  assert.equal(plan.timeOverride, "Night");
  assert.equal(plan.reveal, 2);
  const shots = planShots(
    shotsFor(
      story,
      { starts: [0, 1, 2, 3], ends: [0.9, 1.9, 2.9, 4] },
      3,
      plan,
    ),
    plan,
  );
  assert.equal(shots[1].hidden, true);
  assert.equal(shots[2].reveal, true);
  const summary = describePlan(d, story, plan);
  assert.match(summary.contact, /line 3/);
  assert.equal(summary.ending, "One tiny problem.");
  assert.deepEqual(
    story.lines.map((l) => l.text),
    readScript(base).lines.map((l) => l.text),
  );
});
test("Range edits follow a retimed shot and preserve the take outside the mark", () => {
  const shot = {
    actor: "Boy",
    who: "Girl",
    action: "Call",
    sound: "Buzz",
    start: 4,
    end: 6,
  };
  const changed = addRange(
    shot,
    4.25,
    4.75,
    changeDirection(shot, "action", "Walk"),
  );
  const cuts = expandShots([changed]);
  assert.deepEqual(
    cuts.map((s) => [s.start, s.end, s.action]),
    [
      [4, 4.25, "Call"],
      [4.25, 4.75, "Walk"],
      [4.75, 6, "Call"],
    ],
  );
  assert.deepEqual(cuts.at(-1).motionWindow, { start: 4, end: 6 });
  assert.equal(cuts.at(-1).sound, "None");
  assert.equal(cuts[1].offscreen, true);
  const moved = expandShots([{ ...changed, start: 8, end: 12 }]);
  assert.deepEqual(
    moved.map((s) => s.start),
    [8, 8.5, 9.5],
  );
  assert.throws(() => addRange(shot, 4, 6.1, {}));
  assert.throws(() => addRange({ ...shot, locked: true }, 4, 5, {}));
  assert.throws(() => addRange(shot, 5, 5.001, {}));
  assert.equal(shot.regions, undefined);
});
test("Overlapping marks apply last change per field without holes", () => {
  const shot = { start: 0, end: 3, action: "Walk", mood: "Calm", actor: "Boy" };
  const cuts = expandShots([
    addRange(addRange(shot, 0, 2, { mood: "Happy" }), 1, 3, { lens: "Wide" }),
  ]);
  assert.deepEqual(
    cuts.map((s) => [s.start, s.end, s.mood, s.lens]),
    [
      [0, 1, "Happy", undefined],
      [1, 2, "Happy", "Wide"],
      [2, 3, "Calm", "Wide"],
    ],
  );
});
test("Foot contacts continue across cuts and reset for a different character", () => {
  for (const action of ["Walk", "Run", "Sprint"]) {
    const shot = {
      action,
      actor: "Boy",
      place: "Street",
      context: {},
      lens: "Track",
      cadence: 1.25,
    };
    const [a, b, c] = checkSequence([
      { ...shot, start: 0, end: 1.11 },
      { ...shot, start: 1.11, end: 2.3 },
      { ...shot, actor: "Girl", start: 2.3, end: 3 },
    ]);
    const end = gait(action, strideTime(a, 1.11)),
      start = gait(action, strideTime(b, 0));
    for (const side of [-1, 1])
      assert.deepEqual(end.foot(side), start.foot(side));
    assert.equal(strideTime(c, 0), 0);
  }
});
