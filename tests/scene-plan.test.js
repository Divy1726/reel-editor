import test from "node:test";
import assert from "node:assert/strict";
import {
  parseStory,
  shotsFor,
  instructions,
  recoverShotAction,
} from "../src/story.js";
import {
  useReactionPause,
  planShots,
  makePlan,
  directBeat,
  planKey,
} from "../src/scenePlan.js";
import { checkSequence, speechPose, performancePose } from "../src/acting.js";
import { frameGuard } from "../src/frameCheck.js";
import { sampleMotion, seated, gait, leg } from "../src/gait.js";
import { soundEvents } from "../src/motion.js";
import { Group, PerspectiveCamera } from "three";

function build(lines, brief = "", model = {}, pick = {}) {
  const script = "[hook]\n" + lines + "\n[/hook]\n[narrator] The end.";
  const story = parseStory(script);
  const plan = makePlan(story, brief, model);
  const times = {
    starts: story.lines.map((l, i) => i * 1.48),
    ends: story.lines.map((l, i) => i * 1.48 + 1),
  };
  const raw = planShots(
    shotsFor(story, times, times.starts.at(-1), plan),
    plan,
  );
  let prev;
  const shots = checkSequence(
    raw.map((s) => (prev = directBeat(s, pick, prev, plan))),
  );
  return { story, plan, shots };
}

test("A hidden speaker stays off camera and the listener keeps silent", () => {
  const { shots, story, plan } = build(
    "[girl] I am home.\n[boy] How is the view?\n[boy] Look behind you.\n[narrator] There he was.",
    "Tense. Real location: Rooftop. Lead: Girl. Boy is hidden until the last line.",
    { location: "Bedroom", lead: "Boy" },
    { action: "Run", actor: "Both" },
  );
  assert.equal(plan.location, "Rooftop");
  assert.deepEqual(
    shots.map((s) => s.actor),
    ["Girl", "Girl", "Girl", "Boy"],
  );
  assert.equal(shots[1].who, "Boy");
  assert.equal(shots[1].offscreen, true);
  assert.equal(shots[2].action, "Turn");
  assert.equal(shots[3].lens, "Reveal");
  assert.equal(shots[3].mood, "Suspicious");
  assert.equal(shots[3].action, "Listen");
  assert.equal(story.lines.length, 5);
  assert.ok(shots.every((s) => s.place === "Rooftop"));
  assert.equal(speechPose({ ...shots[1], side: "Girl" }, 0.4, 0.85).volume, 0);
});

test("A claim cannot change the set or turn a figure of speech into a prop", () => {
  const { shots } = build(
    "[boy] I'm at the library.\n[narrator] Interesting library.\nHe was finally studying.\nHis options.\n[girl] Really?",
    "A playful lie on a phone call. Actual setting: Cafe. Lead: Boy.",
    { other: "Office" },
  );
  assert.equal(shots[1].place, "Cafe");
  assert.equal(shots[2].focus, "Performance");
  assert.equal(shots[2].action, "React");
  assert.equal(shots.at(-1).place, "Office");
  assert.equal(shots.at(-1).actor, "Girl");
});

test("Numbered directions affect only one spoken line. Script tags win on conflict", () => {
  const { story, shots } = build(
    "[boy] Stop.\n[short pause]\n[girl] Right here.\n[scene: Both | Studio | Wide]\n[boy] Watch us.",
    "Setting: Park.\n@2: Boy | Reaction | Nervous\n@3: Girl | Close",
  );
  assert.deepEqual(
    story.lines.slice(0, 3).map((x) => x.text),
    ["Stop.", "Right here.", "Watch us."],
  );
  assert.equal(shots[1].actor, "Boy");
  assert.equal(shots[1].lens, "Reaction");
  assert.equal(shots[1].mood, "Nervous");
  assert.equal(shots[1].offscreen, true);
  assert.equal(shots[2].actor, "Both");
  assert.equal(shots[2].lens, "Wide");
  assert.equal(shots[2].place, "Studio");
});

test("Movement follows events in a new setting and survives a silent brief", () => {
  const { shots } = build(
    "[narrator] She walks in the park.\nShe runs.\nShe entered the office.\nShe sits down.\nShe gets up.\nShe dances.",
    "Setting: Park. A playful race.",
  );
  assert.deepEqual(
    shots.map((s) => s.action),
    ["Walk", "Run", "Listen", "Take seat", "Get up", "Dance"],
  );
  assert.equal(shots.at(-1).place, "Office");
  assert.equal(shots[4].lens, "Track");
  assert.equal(seated(shots.at(-1)), 0);
  const other = build(
    "[boy] Wish me luck.",
    "Setting: Park. He runs along the path.",
    {},
    { action: "Run" },
  );
  assert.equal(other.shots[0].action, "Run");
  const clean = build("[girl] Here I am.", "", {}, { action: "Run" });
  assert.notEqual(clean.shots[0].action, "Run");
});
test("The visual cache invalidates on brief edits, independent of voice choices", () => {
  const a = { script: "A moment.", brief: "Playful" };
  assert.notEqual(planKey(a), planKey({ ...a, brief: "Tense" }));
  assert.equal(planKey(a), planKey({ ...a, speed: 2 }));
});
test("Voice cues change mouth shapes and close at the end of speech", () => {
  const s = {
    side: "Girl",
    who: "Girl",
    start: 2,
    end: 4,
    speechEnd: 3,
    mouthCues: [
      [2, 2.2, "A"],
      [2.2, 2.4, "D"],
      [2.4, 3, "F"],
    ],
  };
  assert.equal(speechPose(s, 0.12, 1).volume, 0);
  assert.ok(speechPose(s, 0.29, 1).volume > 0.9);
  assert.equal(speechPose(s, 0.58, 1).round, 1);
  assert.equal(speechPose(s, 1.1, 1).volume, 0);
  assert.equal(speechPose({ ...s, who: "Narrator" }, 0.32, 1).volume, 0);
});
test("Eyes lead shoulders and repeat at the same time when scrubbing", () => {
  const s = { start: 0, end: 2, action: "Turn", side: "Boy", speechEnd: 1 };
  const a = performancePose(s, 1.28, 0.64);
  assert.ok(a.gaze > a.torso);
  assert.ok(performancePose(s, 1.93, 0.96).torso > 0.78);
  assert.deepEqual(a, performancePose(s, 1.28, 0.64));
});
test("A camera correction never overwrites a manually locked shot", () => {
  const shot = {
    action: "Walk",
    start: 0,
    end: 2,
    lens: "Extreme",
    context: {},
  };
  const [open] = checkSequence([{ ...shot }]),
    [locked] = checkSequence([{ ...shot, locked: true }]);
  assert.equal(open.lens, "Track");
  assert.equal(locked.lens, "Extreme");
  assert.ok(locked.checks[0].startsWith("Check"));
  assert.throws(() => checkSequence([{ ...shot, start: 0.4 }]), /gap/);
});
test("Imported curves loop and the stand-to-chair transfer keeps both ankles planted", () => {
  for (const a of ["Walk", "Run", "Talk", "Dance"])
    assert.deepEqual(sampleMotion(a, 0), sampleMotion(a, 1));
  for (const action of ["Take seat", "Get up"]) {
    for (const q of [-1, 1]) {
      let first;
      for (let f = 0; f <= 30; f++) {
        const seat = seated({ action }, f / 30);
        const z =
          leg(gait(action, f / 30, seat), q).ankle.z + 0.39 * (1 - seat);
        first ??= z;
        assert.ok(Math.abs(first - z) < 1e-6);
      }
    }
  }
});
test("Projected head and foot measurements use real 3D transforms", () => {
  const guard = frameGuard(),
    root = new Group(),
    face = new Group(),
    foot = new Group();
  root.add(face, foot);
  root.userData = { feet: [foot], faceAnchor: face };
  foot.userData.planted = true;
  const camera = new PerspectiveCamera(36, 0.5625, 0.05, 55);
  camera.position.z = 4;
  face.position.x = 0.61;
  guard.check(camera, [{ root }], 0, false);
  assert.ok(camera.zoom < 1);
  root.position.x = 0.07;
  guard.check(camera, [{ root }], 1 / 30, false);
  assert.ok(guard.measurements.slip > 0.06);
});
test("The pin sounds follow the map animation clock", () => {
  const events = soundEvents({
    track: "text",
    scene: "location",
    start: 4,
    end: 6,
  });
  assert.deepEqual(
    events.map((x) => x.at),
    [4.28, 5.04],
  );
});

test("Explicit solo pronouns and dialogue beat a mistaken model cast", () => {
  const { shots, plan } = build(
    "She walks.\nThen she runs.\nShe sits down.\nShe gets up.",
    "A girl is training alone in a park.",
    { contact: "Solo", lead: "Boy" },
    { actor: "Boy" },
  );
  assert.equal(plan.lead, "Girl");
  assert.ok(shots.every((s) => s.actor === "Girl"));
  const speech = build("[girl] Back again.", "", {
    contact: "Solo",
    lead: "Boy",
  });
  assert.equal(speech.shots[0].actor, "Girl");
});

test("A final pause can stage a reveal without adding a spoken line or extending the hook", () => {
  const { shots, plan } = build(
    "[boy] I'm alone.\n[girl] Turn around.",
    "Lead: Boy. He is at a restaurant. She is hidden.",
  );
  const extended = useReactionPause(shots, { ends: [0.8, 2.1] }, plan);
  assert.equal(extended.length, 3);
  assert.equal(extended.at(-1).line, 1);
  assert.equal(extended.at(-1).start, extended[1].end);
  assert.equal(extended.at(-1).end, shots.at(-1).end);
  assert.equal(extended.at(-1).reveal, true);
  assert.equal(useReactionPause(shots, { ends: [0.8, 2.65] }, plan).length, 2);
});

test("cast and camera tags preserve the action selected for a phone scene", () => {
  const tag = "Boy | Beach Party | Reaction | Wide | Party crowd";
  assert.deepEqual(instructions(tag), {
    actor: "Boy",
    place: "Beach Party",
    lens: "Wide",
    crowd: "Party",
  });
  for (const actor of ["Boy", "Girl", "Both"]) {
    assert.deepEqual(instructions(actor), { actor });
  }
  const { shots } = build(
    "[scene: " +
      tag +
      "]\n[narrator, deadpan] A quiet evening.\n[scene: Boy | Beach Party | Phone call | Close | Party crowd]\n[boy, nervous] Are you there?",
    "Boy is at a beach party. Girl is at home. On the phone. Stay on him while she speaks.",
    { contact: "Phone" },
  );
  assert.deepEqual(
    shots.map((s) => [s.action, s.lens]),
    [
      ["Call", "Wide"],
      ["Call", "Close"],
    ],
  );
  const directed = build("[scene: Girl | Wide]\n[girl] Ready.", "@1: Wave");
  assert.equal(directed.shots[0].action, "Wave");
});

test("restore only the missing action of an already saved shot", () => {
  const old = {
    action: undefined,
    actor: "Boy",
    who: "Narrator",
    context: { remote: true },
    direction: "Boy | Reaction | Wide",
    locked: true,
    start: 2,
    end: 5,
  };
  assert.deepEqual(recoverShotAction(old), { ...old, action: "Call" });
  assert.equal(old.action, undefined);
  const valid = { ...old, action: "Turn" };
  assert.equal(recoverShotAction(valid), valid);
  assert.equal(
    recoverShotAction({ ...old, context: { act: "Sit" } }).action,
    "Sit",
  );
  assert.equal(recoverShotAction({ ...old, cue: "Wave" }).action, "Wave");
  assert.equal(recoverShotAction({ ...old, note: "Run" }).action, "Run");
  assert.equal(recoverShotAction({ ...old, context: null }).action, "Listen");
});
