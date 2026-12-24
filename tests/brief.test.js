import test from "node:test";
import assert from "node:assert/strict";
import { parseStory, shotsFor, instructions } from "../src/story.js";
import {
  briefPages,
  briefContext,
  intentOf,
  expressionOf,
} from "../src/briefReader.js";
import { makePlan, planShots, directBeat } from "../src/scenePlan.js";
import { checkSequence, speechPose, performancePose } from "../src/acting.js";
import {
  castingNotes,
  deliveryFor,
  shapeSpeech,
  breathFor,
} from "../src/delivery.js";
import { dancePose } from "../src/dance.js";
import { inCar, carPose, carBeats } from "../src/vehicle.js";
import { seated } from "../src/gait.js";
import { soundLayers, soundRegions } from "../src/worldAudio.js";

function make(lines, brief, prediction = {}, settings = {}) {
  const story = parseStory(
    "[hook]\n" + lines + "\n[/hook]\n[narrator] Credits.",
  );
  const plan = makePlan(story, brief, prediction, settings);
  const starts = story.lines.map((_, i) => i * 2);
  const shots = planShots(
    shotsFor(
      story,
      { starts, ends: starts.map((x) => x + 1.34) },
      starts.at(-1),
      plan,
    ),
    plan,
  );
  let previous;
  const result = checkSequence(
    shots.map(
      (shot) =>
        (previous = directBeat(
          shot,
          {
            place: "Library",
            action: "Dance",
            actor: "Both",
            mood: "Angry",
            lens: "Reveal",
          },
          previous,
          plan,
        )),
    ),
  );
  return { plan, shots: result };
}
test("An off-camera narrator and a text prop do not hide either person in the room", () => {
  const { plan } = make(
    "[boy] She texted me.\n[girl] Who is that?",
    "Both are together at Home at night. One phone is the key prop. The narrator stays off camera.",
    { contact: "Hidden" },
  );
  assert.equal(plan.contact, "Together");
  assert.equal(plan.remote, false);
  assert.equal(plan.call, false);
});
test("phone, hidden caller, truthful locations, family and a quoted reveal survive conflicting model picks", () => {
  const { plan, shots } = make(
    "[boy, happy] Staying in bed.\n[girl, soft, sarcastic] What a peaceful evening.\n[boy, nervous] Just the neighbours.\n[girl] Dad saved you dessert!\n[long pause]\n[narrator] She was there.\nWith the family.",
    "Boy is actually at an outdoor beach party. Friends dancing behind him. He claims he is at home. Never show him at home. Girl is at home, sitting with his family. Wide establishing shot first. Keep the camera on him while she speaks. Only her voice on the phone. Reveal after “Dad saved you dessert” and hold silence. Finish with two pins, one in Cape Town and one at home.",
    {
      lead: "Girl",
      location: "Bedroom",
      contact: "Hidden",
      other: "Auto",
      reveal: "2",
    },
  );
  assert.equal(plan.remote, true);
  assert.equal(plan.reveal, 4);
  assert.equal(shots[0].lens, "Wide");
  assert.deepEqual(plan.staging.pins, ["Cape Town", "home"]);
  assert.ok(
    shots
      .slice(0, 4)
      .every(
        (s) =>
          s.actor === "Boy" && s.place === "Beach Party" && s.action === "Call",
      ),
  );
  assert.equal(shots[1].who, "Girl");
  assert.equal(shots[1].moodHint, "soft, sarcastic");
  assert.equal(shots[1].offscreen, true);
  assert.equal(speechPose({ ...shots[1], side: "Boy" }, 0.43, 0.88).volume, 0);
  assert.ok(shots[3].holdReaction);
  assert.ok(
    shots
      .slice(4)
      .every(
        (s) =>
          s.actor === "Girl" &&
          s.place === "Home" &&
          s.family &&
          seated(s) === 1 &&
          s.crowd === "Off",
      ),
  );
});
test("a long brief preserves the middle, last instruction, Unicode and reversed roles", () => {
  const raw =
    "Girl is at the airport. She says she is in the library. Never show her at the library. " +
    "Quiet details in the background. ".repeat(520) +
    " Boy is at the office. Phone call. Keep him hidden until the reveal.\n" +
    "Soft light on the actors. ".repeat(560) +
    "Keep the camera on her while he speaks. Reveal on “Here is the evidence”.\n@4: Close | Happy";
  assert.ok(raw.split(/\s+/).length > 5000);
  const pages = briefPages(raw);
  assert.equal(pages.join(""), raw);
  for (const page of pages) assert.ok(Buffer.byteLength(page) <= 4700);
  assert.equal(briefPages("🗺️".repeat(2000)).join(""), "🗺️".repeat(2000));
  const packed = briefContext(raw, "evidence", 1100);
  assert.ok(Buffer.byteLength(packed) <= 1100 && packed.includes("evidence"));
  const { plan, shots } = make(
    "[girl] Just heading back.\n[boy] From where?\n[boy] Here is the evidence!\n[boy] Got you.",
    raw,
    { location: "Library", contact: "Together", reveal: 1 },
  );
  assert.deepEqual(
    [plan.lead, plan.location, plan.other, plan.reveal],
    ["Girl", "Airport", "Office", 2],
  );
  assert.deepEqual(
    shots.map((s) => s.actor),
    ["Girl", "Girl", "Boy", "Boy"],
  );
  assert.equal(shots[3].lens, "Close");
  assert.equal(shots[3].mood, "Happy");
});
test("background props are not secret actors, and permanent offscreen beats stay hidden", () => {
  const normal = make(
    "[boy] See you.\n[girl] Bye.",
    "Boy is at the park. Palm trees behind him. Girl is in the office. Phone call.",
  );
  assert.equal(normal.plan.contact, "Phone");
  assert.deepEqual(
    normal.shots.map((s) => s.place),
    ["Park", "Office"],
  );
  const take = make(
    "[girl] Stay there.\n[boy] Okay.\n[girl] Bye.",
    "Girl is in the office. He is at home. Never show the boy. Phone call.",
    { reveal: 2, contact: "Hidden" },
  );
  assert.ok(
    take.shots.every((s) => s.actor === "Girl" && s.place === "Office"),
  );
});
test("authored directions override automatic blocking", () => {
  const take = make(
    "[boy] Good morning.\n[scene: Girl | Cafe | Read | Close]\n[girl] Hi.",
    "Girl is at home. Boy is at the office. Phone call. Keep her hidden until the last line.\n@2: Park | Wave",
  );
  assert.deepEqual(
    [take.shots[1].place, take.shots[1].action, take.shots[1].lens],
    ["Cafe", "Read", "Close"],
  );
});
test("unseen phrases exercise learned classifications", () => {
  const examples = {
    real: [
      "She is really in the mountains",
      "The true location is a bowling alley",
      "He physically waits at a bookshop",
    ],
    claim: [
      "She insists she is at a bowling alley",
      "He makes up a story about the station",
      "Her alibi is a long day at work",
    ],
    avoid: [
      "Never put the man at a library",
      "Do not switch to the bus stop",
      "Avoid the bowling alley",
    ],
    direction: [
      "Hold her expression for a moment",
      "Start with a wide view of the kitchen",
      "Her voice was on speaker",
    ],
  };
  for (const [label, phrases] of Object.entries(examples))
    for (const phrase of phrases)
      assert.equal(intentOf(phrase).label, label, phrase);
  for (const [expected, phrase] of Object.entries({
    Happy: "thrilled to see friends",
    Smirk: "just a little flirty",
    Confused: "completely bewildered",
    Nervous: "very anxious about tomorrow",
    Shocked: "suddenly speechless",
    Deadpan: "a flat delivery",
    Sad: "silently heartbroken",
    Angry: "visibly furious",
    Calm: "composed even now",
    Sarcastic: "almost sarcastic here",
    Suspicious: "rather skeptical about it",
    Embarrassed: "a shy glance",
    Laughing: "quietly giggling",
  }))
    assert.equal(expressionOf(phrase).label, expected, phrase);
});
test("voice cues and face poses stay separate from literal speech", () => {
  const plan = {
    voices: castingNotes(
      "The narrator is sarcastic. The girl speaks softly. He is not angry.",
    ),
  };
  const story = parseStory(
    "[narrator] Fine.\n[girl, soft, sarcastic] Sure.\n[boy, nervous] Nothing.",
  );
  const [dry, sarcastic, nervous] = story.lines.map((l) =>
    deliveryFor(l, plan),
  );
  assert.equal(dry.style, "Sarcastic");
  assert.deepEqual(sarcastic, { style: "Sarcastic", soft: true });
  assert.equal(nervous.style, "Nervous");
  assert.ok(breathFor(sarcastic) > breathFor(nervous));
  assert.deepEqual(
    story.lines.map((l) => l.pieces[0].text),
    ["Fine.", "Sure.", "Nothing."],
  );
  const pcm = Int16Array.from({ length: 24000 }, (_, i) =>
    Math.round(32000 * Math.sin(i * 0.1)),
  );
  assert.equal(shapeSpeech(pcm), pcm);
  const quiet = shapeSpeech(pcm, sarcastic);
  assert.ok(quiet.length > shapeSpeech(pcm, nervous).length);
  assert.ok(quiet.every((x) => Math.abs(x) < 31000));
  const face = performancePose(
    { mood: "Smirk", expression: "Sarcastic", start: 0, end: 2 },
    1,
    0.5,
  );
  assert.ok(face.oneBrow > 0 && face.squint > 0);
});
test("dancers vary their steps and shoulders without jumping at a cut or repeating each second", () => {
  const at = dancePose(2, 16);
  assert.deepEqual(at, dancePose(2, 12.7 + 3.3));
  assert.notDeepEqual(at, dancePose(2, 17));
  assert.notDeepEqual(at, dancePose(3, 16));
  const moves = new Set();
  for (let i = 0; i < 12; i++)
    for (let frame = 450; frame <= 540; frame++) {
      const t = frame / 30,
        pose = dancePose(i, t);
      moves.add(pose.limbs[0].upper.toFixed(1));
      assert.ok(
        Math.abs(
          pose.limbs[0].upper - dancePose(i, t + 0.0001).limbs[0].upper,
        ) < 0.01,
      );
      assert.ok(pose.limbs.some((leg) => leg.lift === 0));
    }
  assert.ok(moves.size > 24);
});
test("party lift merges across cuts and the sound bed drops out during the reaction hold", () => {
  const common = { party: true, laughter: true, place: "Beach Party" };
  const sceneSounds = [
    { ...common, start: 0, end: 1 },
    { ...common, start: 1, end: 2, lift: true },
    { ...common, start: 2, end: 3, lift: true },
    { ...common, start: 3, end: 5, holdReaction: true, speechEnd: 4 },
  ];
  const regions = soundRegions({ sceneSounds }, { start: 0, end: 5 }, 0).filter(
    (r) => r.kind === "Club",
  );
  assert.deepEqual(
    regions.map((r) => [r.from, r.to, !!r.lift]),
    [
      [0, 1, false],
      [1, 3, true],
      [3, 4, false],
    ],
  );
  assert.ok(soundLayers(common).includes("Laughter"));
  assert.deepEqual(soundLayers({ ...common, ambience: "Off" }), []);
});
test("driving, stationary cabin, passenger and hood shots have independent controls and motion", () => {
  const expected = [
    "Parked car",
    "Idle car",
    "Drive",
    "Passenger",
    "Sit on hood",
  ];
  const text = [
    "She waits in a parked car",
    "The engine is idling",
    "She drives away",
    "She is in the passenger seat",
    "She sits on the bonnet",
  ];
  for (const [i, line] of text.entries()) {
    assert.equal(instructions(line).action, expected[i]);
    assert.ok(inCar(expected[i]) && seated({ action: expected[i] }) === 1);
  }
  const scene = make("[narrator] " + text.join(".\n") + ".", "Night.");
  assert.deepEqual(
    scene.shots.map((s) => s.action),
    expected,
  );
  const fromBrief = make(
    "[girl] One.\nTwo.\nThree.",
    "Girl waits in a parked car, then starts the engine, then drives away.",
  );
  assert.deepEqual(
    fromBrief.shots.map((s) => s.action),
    expected.slice(0, 3),
  );
  assert.deepEqual(
    carBeats("He claims he is driving. Never show the parked car."),
    [],
  );
  assert.equal(carPose("Parked car", 4).bounce, 0);
  assert.equal(carPose("Idle car", 2).distance, 0);
  assert.ok(carPose("Drive", 3).distance > carPose("Drive", 2).distance);
  assert.ok(
    soundLayers({ action: "Idle car", place: "Car Interior" }).includes("Idle"),
  );
  assert.ok(
    !soundLayers({ action: "Parked car", place: "Car Interior" }).includes(
      "Engine",
    ),
  );
});
test("a call can end in a shared room without moving either actor", () => {
  const { plan, shots } = make(
    "[boy] What do you mean?\n[girl] Turn around.\n[narrator] There she was.",
    "The boy is at a cafe. He is on the phone. She is three tables behind him, hidden until he turns around. Keep the camera on him.",
  );
  assert.equal(plan.remote, false);
  assert.equal(shots.at(-1).place, "Cafe");
  assert.equal(shots.at(-1).actor, "Girl");
  assert.equal(shots.at(-1).lens, "Reveal");
});
test("the driver's role and passenger can be directed together", () => {
  const { shots } = make(
    "[girl, sarcastic] Lovely weather.\n[boy] Sure.",
    "Girl drives with the boy in the passenger seat.",
  );
  assert.ok(
    shots.every(
      (s) => s.actor === "Both" && s.action === "Drive" && s.driver === "Girl",
    ),
  );
  assert.equal(instructions("Sarcastic").mood, "Sarcastic");
});
