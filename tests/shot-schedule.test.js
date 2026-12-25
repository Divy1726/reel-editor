import assert from "node:assert/strict";
import test from "node:test";
import { checkSequence, speechPose } from "../src/acting.js";
import {
  parseStory,
  shotsFor,
  instructions,
  recoverShotAction,
} from "../src/story.js";
import { makePlan, planShots, directBeat } from "../src/scenePlan.js";
import { timingWarning, splitSchedule } from "../src/shotSchedule.js";

// Simulate a wrong model response to make sure the director never overwrites
// the author's casting, phone continuity, location or reveal beat.
function direct(script, brief, durations, prediction = {}) {
  const story = parseStory(
    "[hook]\n" + script + "\n[/hook]\n[narrator] Credits.",
  );
  let t = 0;
  const starts = story.lines.map((_, i) => {
    const start = t;
    t += durations?.[i] || 1.5;
    return start;
  });
  const recording = {
    starts,
    ends: starts.map((start, i) => (starts[i + 1] ?? t) - 0.12),
  };
  const plan = makePlan(story, brief, {
    lead: "Girl",
    contact: "Hidden",
    other: "Beach Party",
    location: "Home",
    reveal: 2,
    ...prediction,
  });
  const blocks = planShots(
    shotsFor(story, recording, starts.at(-1), plan),
    plan,
  );
  let prev;
  const shots = checkSequence(
    blocks.map(
      (s) =>
        (prev = directBeat(
          s,
          {
            actor: "Both",
            action: "Dance",
            place: "Library",
            mood: "Angry",
            lens: "Reveal",
          },
          prev,
          plan,
        )),
    ),
  );
  return { story, plan, shots };
}

test("scene tags bind to their spoken block and explicit reset clears staging", () => {
  const { lines } = parseStory(
    "[hook]\n[scene: Girl | Pier | Run | Wide]\n[girl, happy]\nHere.\nThere.\n[boy] Stop.\n[scene: Boy | Phone reaction | Close]\nLook.\n[scene: Auto]\nEnough.\n[/hook]\nBye.",
  );
  assert.deepEqual(
    lines.map((l) => l.direction),
    [
      "girl | pier | run | wide",
      "girl | pier | run | wide",
      "",
      "boy | phone reaction | close",
      "",
      "",
    ],
  );
  assert.equal(instructions("Phone reaction").action, "Call");
  assert.equal(instructions("Checking his phone").action, "Check phone");
  assert.equal(instructions("Phone").action, "Phone");
  assert.equal(instructions("Phone to her ear").action, "Call");
});

const brief = [
  "Boy only on screen from 0s to 44s. Girl is VOICE ONLY on phone, never show girl at beach. Girl first appears only at 45s reveal at home. Boy location always outdoor Beach Party. Girl location always Home, hidden.",
  "0-10s: Wide shot, outdoor beach party, crowd dancing. Boy center, holiday shirt, sunglasses on head, drink in hand, phone to ear, happy confident. Narrator: Evening. He was at home.",
  "10-17s: Close boy smiling. Boy: I'm at home. No noise.",
  "17-36s: Close boy listening, nervous. Girl voice only soft toxic: What music? I never mentioned music.",
  "36-57s: Wide boy frozen, crowd dancing. Narrator: He was finally home. In his imagination. Do NOT show home.",
  "57-62s: REVEAL, first time girl on screen. Cut to Home living room, no beach, no crowd. Girl on sofa smirking, his mother beside her waving. Narrator: She was sitting AT HIS HOME. With his family.",
  "62-70s: Black screen, kinetic text. Narrator: The hard truth.",
].join("\n");
const sceneScript = [
  "[scene: Boy | Beach Party | Phone call | Wide | Party crowd]",
  "[narrator, deadpan] Evening.",
  "He was at home.",
  "[scene: Boy | Beach Party | Phone call | Close | Party crowd]",
  "[boy, happy] I'm at home.",
  "No noise.",
  "[scene: Boy | Beach Party | Phone reaction | Close | no crowd]",
  "[girl, deadpan] What music?",
  "I never mentioned music.",
  "[scene: Boy | Beach Party | Reaction | Wide | Party crowd]",
  "[narrator] He was finally home.",
  "In his imagination.",
  "[scene: Girl | Home | Sitting on sofa with mother | Wide | no crowd]",
  "[narrator] She was sitting",
  "AT HIS HOME.",
  "With his family.",
].join("\n");

test("a timed private caller reveal follows the actual dialogue for recorded and generated audio, including every wrap", () => {
  assert.match(timingWarning(brief), /45s.*57s/);
  assert.equal(timingWarning(brief.replace("45s", "57s")), "");
  for (const durations of [
    [1, 2, 1.2, 0.7, 0.9, 1.2, 1.5, 1.4],
    [5, 6, 4, 8, 10, 15, 9, 6],
  ]) {
    for (const script of [
      sceneScript,
      sceneScript.replace(/^\[scene:.*\]\n/gm, ""),
    ]) {
      const { plan, shots } = direct(script, brief, durations);
      assert.deepEqual(
        [plan.location, plan.other, plan.lead, plan.reveal],
        ["Beach Party", "Home", "Boy", 8],
      );
      assert.equal(shots.length, 11);
      for (const s of shots.slice(0, 8)) {
        assert.deepEqual(
          [s.actor, s.place, s.action, s.focus, s.hidden],
          ["Boy", "Beach Party", "Call", "Performance", true],
        );
        assert.ok(s.sunglasses && s.drink && s.vacation && !s.family);
        assert.equal(s.offscreen, s.who === "Girl");
        if (s.who !== "Boy")
          assert.equal(
            speechPose({ ...s, side: s.actor }, 0.15, 0.85).volume,
            0,
          );
      }
      assert.equal(shots[4].mood, "Nervous");
      assert.equal(shots[0].lens, "Wide");
      assert.equal(shots[3].lens, "Close");
      assert.ok(!shots.slice(1, 8).some((s) => s.sound === "Chime"));
      assert.equal(shots[8].reveal, true);
      for (const s of shots.slice(8)) {
        assert.deepEqual(
          [s.actor, s.place, s.action, s.lens, s.crowd],
          ["Girl", "Home", "Sit", "Wide", "Off"],
        );
        assert.ok(
          s.family && s.motherOnly && !s.sunglasses && !s.drink && !s.party,
        );
      }
    }
  }
});

test("reverse roles, mm:ss ranges, duplicate replies and actor mood are resolved in spoken order", () => {
  const script =
    "[boy] Really?\n[girl] I am home.\n[boy] Really?\n[narrator] He was at work.";
  const brief = [
    "Girl only on screen. Girl location: Airport. Boy location: Office. Boy is voice only, phone call.",
    "00:00–00:03: Close girl smiling at airport. Boy: Really?",
    "00:03–00:07: Wide girl at airport. Girl: I am home.",
    "00:07–00:10: Close girl confused. Boy: Really?",
    "00:10–00:15: Reveal boy at office. Narrator: He was at work.",
  ].join("\n");
  const { shots, plan } = direct(script, brief, undefined, { lead: "Boy" });
  assert.equal(plan.reveal, 3);
  assert.deepEqual(
    shots.map((s) => s.actor),
    ["Girl", "Girl", "Girl", "Boy"],
  );
  assert.deepEqual(
    shots.map((s) => s.place),
    ["Airport", "Airport", "Airport", "Office"],
  );
  assert.deepEqual([shots[0].mood, shots[2].mood], ["Happy", "Confused"]);
  assert.equal(shots[1].lens, "Wide");
});

test("without a transcript match, numeric ranges use actual shot time. Dialogue never becomes a location", () => {
  const brief =
    "Girl is hidden. Boy is at Park. Girl is at Home. On a call.\n0-3s: Wide boy in Park.\n3-9s: Reveal girl at home.";
  const { shots } = direct(
    "[boy] Hello.\n[girl] Nice day.\n[narrator] Here she is.",
    brief,
    [1, 2, 3],
  );
  assert.deepEqual(
    shots.map((s) => [s.actor, s.place]),
    [
      ["Boy", "Park"],
      ["Boy", "Park"],
      ["Girl", "Home"],
    ],
  );
  assert.equal(shots[2].reveal, true);
  const timeline = splitSchedule("0-5s: Boy: I'm at the library.", []);
  assert.equal(timeline.timed[0].fields.place, undefined);
});

test("a phone reaction keeps the handset without a timed brief and ends on an explicit action", () => {
  const script = [
    "[scene: Girl | Park | Call | Close]",
    "[girl] Ross?",
    "[scene: Girl | Park | Reaction | Wide]",
    "[narrator] She paused.",
    "[scene: Girl | Park | Wave | Medium]",
    "[girl] Later.",
  ].join("\n");
  const { shots } = direct(script, "", undefined, { contact: "Auto" });
  assert.deepEqual(
    shots.map((s) => s.action),
    ["Call", "Call", "Wave"],
  );
});

test("the caller label never directs an actor to appear, and shot directions override timed hints", () => {
  const { timed } = splitSchedule(
    "[0s–4s] Girl NOT on screen. Close boy listening. Girl: Hello.",
    [{ text: "Hello.", who: "Girl" }],
  );
  assert.equal(timed[0].fields.actor, "Boy");
  const { shots } = direct(
    "[scene: Girl | Rooftop | Wave | Wide]\n[girl] Hi.\nThere.",
    "0-4s: Close girl at the park. Girl: Hi. There.",
    undefined,
    { contact: "Solo" },
  );
  assert.ok(
    shots.every(
      (s) =>
        s.actor === "Girl" &&
        s.action === "Wave" &&
        s.lens === "Wide" &&
        s.place === "Rooftop",
    ),
  );
});

test("a remote hang-up lowers the phone once and survives wrapping and later reaction shots", () => {
  const brief =
    "Girl on a phone call at the airport. Boy at home. Never show him.";
  for (const [command, action] of [
    ["Hang up", "Hide phone"],
    ["Phone down", "Hide phone"],
    ["End call", "Hide phone"],
    ["No phone", "Listen"],
  ]) {
    const script = [
      "[scene: Girl | Airport | Phone call | Wide]",
      "[girl] Hello.",
      "[scene: Girl | Airport | " + command + " | Medium]",
      "[narrator] A moment.",
      "Silence.",
      "[scene: Girl | Airport | Reaction | Close]",
      "[narrator] She waited.",
      "[scene: Girl | Airport | Phone call | Close]",
      "[girl] Hello again.",
    ].join("\n");
    const { shots } = direct(script, brief);
    assert.deepEqual(
      shots.map((s) => s.action),
      ["Call", action, "Listen", "Listen", "Call"],
    );
    assert.ok(shots.every((s) => s.actor === "Girl" && s.place === "Airport"));
  }
});
test("a timed or narrated hang-up ends a call but a spoken request or quoted claim does not", () => {
  const brief =
    "Girl is at home on the phone. Boy at the office. Only her voice.";
  const { shots } = direct(
    "[boy] Don't hang up.\n[narrator] He said he hung up.\nHe hangs up.\nHe thinks.",
    brief,
  );
  assert.deepEqual(
    shots.map((s) => s.action),
    ["Call", "Call", "Hide phone", "Listen"],
  );
  const timed = direct(
    "[boy] Hi.\n[narrator] One beat.\nSilence.",
    brief +
      "\n0-3s: Boy in office on a phone call. Boy: Hi.\n3-7s: Boy hangs up. Narrator: One beat. Silence.",
  );
  assert.deepEqual(
    timed.shots.map((s) => s.action),
    ["Call", "Hide phone", "Listen"],
  );
});
test("older shot records with labels, obsolete picks or a missing action recover without changing saved locks", () => {
  const old = {
    locked: true,
    place: "Airport",
    actor: "Girl",
    who: "Narrator",
    start: 1.25,
    end: 3.5,
  };
  for (const [item, action] of [
    [{ action: "Phone reaction" }, "Call"],
    [{ action: "Legacy", direction: "Girl | Phone reaction | Close" }, "Call"],
    [
      {
        action: undefined,
        note: { value: "old" },
        direction: "Girl | End call | Wide",
      },
      "Hide phone",
    ],
    [{ action: null, context: { remote: true, callEnded: true } }, "Listen"],
    [{ timing: { fields: { action: "Sit" } } }, "Sit"],
  ]) {
    const saved = { ...old, ...item };
    assert.deepEqual(recoverShotAction(saved), { ...saved, action });
  }
});

test("a delayed first word on shot 3 keeps the silent lead and spoken onset separate", () => {
  const story = parseStory(
    "[hook]\n[narrator]\nFourteen months of silence.\nThen his ex texted.\nBeing wanted like that.\n[/hook]\n[narrator]\nOutro.",
  );
  const shots = shotsFor(story, {
    starts: [0, 1.565, 3.5, 5.7],
    ends: [1.4, 3.3, 5.55, 6.4],
    wordTimes: [[0, .3, .8, 1], [1.565, 1.8, 2.2, 2.6], [3.69, 4, 4.6, 4.9]],
  }, 5.7);
  checkSequence(shots);
  assert.equal(shots[2].start, 3.5);
  assert.equal(shots[2].words[0].at, 3.69);
  assert.equal(shots.at(-1).end, 5.7);
});
