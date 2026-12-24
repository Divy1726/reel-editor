import { frameGuard } from "../src/frameCheck.js";
import { Group, Object3D, PerspectiveCamera } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import {
  compileStory,
  directSequence,
  notesFor,
  directionBrief,
} from "../src/directorEngine.js";
import { performancePose, speechPose, checkSequence } from "../src/acting.js";
import { parseStory, shotsFor } from "../src/story.js";
import { makePlan, planShots, directBeat, planKey } from "../src/scenePlan.js";
import { deliveryFor } from "../src/delivery.js";
import { verifyPeaks, expectedSpeech } from "../src/verifyMovie.js";
import {
  alignRetake,
  rebaseRetakes,
  retimeCaption,
} from "../src/retakeCues.js";
import {
  searchURL,
  samplePublic,
  frameURL,
  previews,
  styleOf,
  learnShot,
  tasteFor,
  remember,
} from "../src/visualGuide.js";
const fixture = (text, brief = "", vibe = "Auto") => {
  const story = parseStory("[hook]\n" + text + "\n[/hook]\n[narrator] End.");
  const d = { brief, vibe },
    plan = makePlan(story, brief, {}, d);
  const ir = compileStory(d, story, plan);
  const starts = story.lines.map((_, i) => i * 2);
  const shots = planShots(
    shotsFor(
      story,
      { starts, ends: starts.map((v) => v + 1.4) },
      starts.at(-1),
      plan,
    ),
    plan,
  );
  let prev;
  const initial = shots.map(
    (s) =>
      (prev = directBeat(
        s,
        {
          actor: "Girl",
          place: "Forest",
          action: "Close door",
          intent: "Neutral",
          motive: "Speaker",
        },
        prev,
        plan,
      )),
  );
  return {
    plan,
    story,
    ir,
    shots: checkSequence(directSequence(initial, ir, plan)),
  };
};
const stories = [
  ["Boy", "Lab", "Type", "Narrator", "Model the wheels."],
  ["Girl", "Lab", "Point", "Narrator", "Where is the scanner?"],
  ["Boy", "Home", "Talk", "Boy", "Nobody called."],
  ["Girl", "Home", "React", "Boy", "I was at work."],
  ["Boy", "Beach Party", "Call", "Girl", "And the DJ?"],
  ["Girl", "Home", "Call", "Girl", "Please tell me."],
  ["Girl", "Cafe", "Check phone", "Narrator", "The message arrived."],
  ["Boy", "Library", "Stand", "Narrator", "The library was closed."],
  ["Boy", "Park", "Walk", "Boy", "Let's go."],
  ["Girl", "Park", "Run", "Narrator", "She ran."],
  ["Boy", "Home", "Check phone", "Boy", "Fourteen months."],
  ["Girl", "Cafe", "Listen", "Boy", "I miss talking."],
  ["Girl", "Home", "Talk", "Girl", "Honestly, I forgot."],
  ["Boy", "Lab", "React", "Narrator", "The robot failed."],
  ["Girl", "Cafe", "Talk", "Girl", "Did you read that?"],
  ["Boy", "Beach Party", "Call", "Boy", "I am home."],
  ["Boy", "Home", "React", "Girl", "He texted you?"],
  ["Girl", "Library", "Read", "Narrator", "She read the note."],
  ["Boy", "Cafe", "Talk", "Boy", "This is a library."],
  ["Boy", "Park", "Stand", "Narrator", "Stay right here."],
  ["Boy", "Lab", "Point", "Narrator", "TEST before you build."],
  ["Girl", "Beach Party", "React", "Narrator", "Wait for it."],
  ["Girl", "Park", "Walk", "Girl", "We have time."],
  ["Boy", "Home", "Listen", "Girl", "Would you answer me?"],
  ["Girl", "Lab", "Type", "Girl", "Simulate it first."],
  ["Boy", "Library", "Check phone", "Narrator", "One notification."],
  ["Girl", "Home", "Stand", "Narrator", "Everything changed."],
  ["Boy", "Park", "Point", "Boy", "Look."],
  ["Girl", "Cafe", "Call", "Boy", "I can hear music."],
  ["Boy", "Lab", "Talk", "Narrator", "Which platform fits?"],
];
for (const [actor, place, action, who, line] of stories)
  test("Story · " + line, () => {
    const run = () =>
      fixture(
        "[scene: " +
          [actor, place, action, "Medium", "Day", "No crowd"].join(" | ") +
          "]\n[" +
          who.toLowerCase() +
          "]\n" +
          line,
        "",
        "Dry sarcasm",
      ).shots;
    const shots = run();
    assert.deepEqual(run(), shots);
    assert.deepEqual(run(), shots);
    const s = shots[0];
    assert.equal(s.actor, actor);
    assert.equal(s.place, place);
    assert.equal(s.who, who);
    assert.equal(s.action, action);
    assert.equal(s.directorBeat.listener, actor !== who && who !== "Narrator");
    if (who !== actor)
      assert.equal(speechPose({ ...s, side: actor }, 0.3, 1).volume, 0);
    const pose = (t) => performancePose({ ...s, side: actor }, t, t / 2);
    const p = pose(0.6);
    pose(1.1);
    assert.deepEqual(pose(0.6), p);
    for (const v of Object.values(p))
      if (typeof v === "number") assert.ok(Number.isFinite(v));
  });
test("Hidden caller, real location and contradictory reveal seconds", () => {
  const { ir, shots } = fixture(
    "[boy]\nI am home.\n[girl]\nReally?\n[boy]\nI promise.\n[narrator]\nShe was sitting with his family.",
    "Boy always at Beach Party. Girl is at Home. Girl voice only on phone. Reveal on line 4. Girl first appears only at 45s.\n57-62s: REVEAL, first time girl on screen.",
  );
  assert.ok(
    ir.warnings.some((w) => w.includes("45.00s") && w.includes("57.00s")),
  );
  assert.ok(
    shots
      .slice(0, 3)
      .every((s) => s.actor === "Boy" && s.place === "Beach Party"),
  );
  assert.equal(shots[1].offscreen, true);
});
test("Scope linked directions without leaking into other dialogue", () => {
  const brief =
    "No crowds.\n@2: side glance.\nReveal after “Nothing.”\nLocation: ForbiddenAsteroid.\nAfter “Missing” stop.\n@45: invalid";
  const { ir } = fixture("[boy]\nNothing.\n[girl]\nSure?\n[boy]\nYes.", brief);
  for (const n of ir.notes) assert.equal(brief.slice(n.from, n.to), n.text);
  assert.match(notesFor(ir, { line: 1 }), /side glance/);
  assert.doesNotMatch(notesFor(ir, { line: 2 }), /side glance/);
  assert.equal(ir.warnings.length, 3);
});
test("Keep declarations at the end of long briefs and report conflicting permanent locations", () => {
  const { ir } = fixture(
    "[boy]\nHello.",
    "Neutral. ".repeat(3000) + "Boy always in Lab. Boy always in Cafe.",
  );
  assert.ok(ir.warnings.some((w) => w.includes("permanent")));
  assert.equal(ir.fixed.length, 0);
});
test("Preserve locks, custom regions, scene edits, group calls and inserts", () => {
  const plan = { contact: "Hidden", lead: "Boy", call: true, remote: true };
  const ir = compileStory(
    { brief: "Boy always at Home." },
    { lines: [{ who: "Girl", text: "Hello" }] },
    plan,
  );
  for (const flag of [
    "locked",
    "edited",
    "regions",
    "discussion",
    "call",
    "insert",
  ]) {
    const s = {
      actor: "Girl",
      who: "Girl",
      line: 0,
      hidden: true,
      [flag]: [1],
    };
    assert.equal(directSequence([s], ir, plan)[0], s);
  }
});
test("Preferences isolate Default and explicit emotions have precedence", () => {
  assert.notEqual(
    planKey({ vibe: "Suspense" }),
    planKey({ vibe: "Dry sarcasm" }),
  );
  assert.equal(
    deliveryFor({ emotion: "happy" }, { vibe: "Dry sarcasm" }).style,
    "Happy",
  );
  assert.equal(deliveryFor({}, { vibe: "Dry sarcasm" }).style, "Sarcastic");
  assert.equal(
    directionBrief({
      profile: "default",
      taste: { profile: "default", lens: "Wide" },
    }),
    "",
  );
  const db = new Map();
  globalThis.localStorage = {
    getItem: (k) => db.get(k),
    setItem: (k, v) => db.set(k, v),
    removeItem: (k) => db.delete(k),
  };
  try {
    remember("default", {});
    assert.equal(db.size, 0);
    remember("custom", {});
    learnShot("custom", { lens: "Wide", text: "private" });
    assert.deepEqual(tasteFor("custom"), { profile: "custom", lens: "Wide" });
    assert.equal(tasteFor("other"), null);
    remember("custom", null);
    assert.equal(db.size, 0);
  } finally {
    delete globalThis.localStorage;
  }
});
test("Commons search is explicit, video thumbnails only, references retain measurements", () => {
  const good =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/b/file.webm/frame.jpg?utm_source=x";
  const result = previews({
    query: {
      pages: [good, good.replace("thumb.wikimedia.org", "evil.example")].map(
        (thumburl) => ({
          title: "File:Ocean",
          imageinfo: [{ thumburl, mime: "video/webm" }],
        }),
      ),
    },
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].url, good.split("?")[0]);
  assert.equal(
    new URL(searchURL("blue ocean")).searchParams.get("gsrsearch"),
    "filetype:video blue ocean",
  );
  assert.equal(styleOf([[20], [20], [20]]).motion, "Still");
  assert.equal(styleOf([[30], [240]]).pace, "Fast");
});
test("Rebuild only the accepted retake interval, fall back when local aligners are unavailable", async () => {
  const signal = new AbortController().signal;
  const timing = await alignRetake(
    { parts: [{ text: "hello again" }] },
    new Int16Array(24000),
    signal,
    {},
    () => {},
    async (_, r) => (r.wordTimes = [[0, 0.52]]),
    async () => ({
      cues: [
        [0, 0.55, "A"],
        [0.55, 1, "D"],
      ],
    }),
  );
  const cut = {
    firstFrame: 0,
    lastFrame: 90,
    start: 0,
    end: 3,
    mouthCues: [[0, 3, "F"]],
    words: [{ at: 1.3, word: "bad" }],
    directorBeat: { stress: 1.3 },
  };
  assert.deepEqual(
    rebaseRetakes(cut, [
      [1, 2, timing],
      [2, 3, null],
    ]),
    [[2, 3]],
  );
  assert.deepEqual(cut.mouthCues, [
    [0, 1, "F"],
    [1, 1.55, "A"],
    [1.55, 2, "D"],
    [2, 3, "F"],
  ]);
  assert.equal(cut.words[1].at, 1.52);
  assert.equal(cut.directorBeat.word, "again");
});
test("Caption highlights follow matched retakes without moving manual text", () => {
  const c = {
    track: "text",
    text: "More time.",
    start: 4,
    end: 6,
    scriptIndex: 3,
  };
  const changes = [
    {
      first: 3,
      last: 3,
      at: 4,
      until: 6,
      alignment: {
        words: [
          { word: "More", at: 0 },
          { word: "time", at: 1.5 },
        ],
      },
    },
  ];
  assert.deepEqual(retimeCaption(c, changes).wordStarts, [0, 0.75]);
  for (const edit of [
    { locked: true },
    { text: "Different words" },
    { scriptIndex: 4 },
  ]) {
    const revised = { ...c, ...edit };
    assert.equal(retimeCaption(revised, changes), revised);
  }
});
test("Device-space contact catches escaped fingers, flipped thumb and ear detachment", () => {
  const root = new Group(),
    phone = new Group(),
    pads = Array.from({ length: 4 }, () => new Object3D()),
    thumb = new Object3D();
  root.add(phone, ...pads, thumb);
  root.userData.phoneContact = { phone, pads, thumb };
  const camera = new PerspectiveCamera(40, 1, 0.01, 10);
  camera.position.z = 3;
  const measure = () => {
    const g = frameGuard();
    g.check(camera, [{ root }], 0);
    return g.measurements.grip;
  };
  assert.equal(measure(), 0);
  thumb.position.z = 0.22;
  assert.ok(measure() > 0.1);
  thumb.position.z = -0.03;
  for (const p of pads) p.position.x = 0.45;
  assert.ok(measure() > 0.1);
  for (const p of pads) p.position.x = 0.06;
  root.userData.faceAnchor = new Object3D();
  root.add(root.userData.faceAnchor);
  root.userData.phoneContact.call = true;
  root.userData.faceAnchor.position.x = 0.16;
  assert.equal(measure(), 0);
  root.userData.faceAnchor.position.x = 0.5;
  assert.ok(measure() > 0.1);
});
test("Unseen paraphrase · the voice can lie without changing the set", () => {
  const { shots, ir } = fixture(
    "[boy]\nYou know I am at the library.\n[girl]\nAre you really?",
    "Boy always in Cafe. Girl is voice only on the phone. Never show Girl.",
  );
  assert.ok(shots.every((s) => s.place === "Cafe" && s.actor === "Boy"));
  assert.ok(ir.turns[0].claimed.includes("Library"));
});
test("Online sampling is bounded to six JPEG previews and never requests source video", async () => {
  const url =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/b/ocean.webm/330px-ocean.webm.jpg";
  assert.equal(frameURL(url, 2), url.replace("330px", "330px-seek%3D2"));
  const seen = [];
  const g = await samplePublic(url, new AbortController().signal, async (u) => {
    seen.push(u);
    return [seen.length * 4];
  });
  assert.equal(g.samples, 6);
  assert.ok(seen.every((u) => u.endsWith(".jpg")));
  assert.equal(frameURL("https://evil.example/a.jpg", 1), null);
});
test("Do not add gesture pulses to explicit holds, freeze shots or named gaze", async () => {
  const { express } = await import("../src/performanceCurves.js");
  const pose = {
    head: 0,
    brow: 0,
    oneBrow: 0,
    nod: 0,
    torso: 0,
    gesture: 0,
    lower: 0,
    tilt: 0,
    smileShift: 0,
    wide: 0,
    gaze: 0,
  };
  const s = {
    action: "React",
    start: 0,
    side: "Boy",
    mood: "Nervous",
    directorBeat: { stress: 1, energy: 1, listener: true },
  };
  assert.equal(express({ ...s, action: "Freeze" }, pose, 0.85), pose);
  assert.equal(express({ ...s, holdReaction: true }, pose, 0.85), pose);
  assert.ok(express(s, pose, 0.875).gaze < -0.1);
  assert.equal(express({ ...s, gazeTarget: "Camera" }, pose, 0.875).gaze, 0);
});
test("Reject missing muxed audio, respect silent edits", () => {
  assert.throws(() => verifyPeaks([0.1, 0.1], [0, 0]), /dropped/);
  verifyPeaks([0, 0, 0.1, 0.1], [0, 0, 0.1, 0.1]);
  const clip = { start: 0, end: 1, volume: 1 },
    cache = {
      get: () => ({
        buffer: {
          numberOfChannels: 1,
          sampleRate: 8,
          getChannelData: () => [0.1],
        },
      }),
    };
  assert.ok(expectedSpeech([clip], cache));
  assert.ok(
    !expectedSpeech(
      [{ ...clip, reviewLevels: [{ from: 0, to: 1, factor: 0 }] }],
      cache,
    ),
  );
});
