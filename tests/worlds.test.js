import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  library,
  locationsIn,
  shotWorld,
  worldInfo,
} from "../src/worldCatalog.js";
import { soundRegions, soundLayers } from "../src/worldAudio.js";
import {
  parseStory,
  shotsFor,
  choices,
  instructions,
  soundFor,
} from "../src/story.js";
import { makePlan, planShots, directBeat, planKey } from "../src/scenePlan.js";
import { gait, seated, sampleMotion } from "../src/gait.js";
import { checkSequence } from "../src/acting.js";

function shoot(lines, brief = "", options = {}, prediction = {}) {
  const story = parseStory("[hook]\n" + lines + "\n[/hook]\n[narrator] Done.");
  const times = {
    starts: story.lines.map((_, i) => i * 2),
    ends: story.lines.map((_, i) => i * 2 + 1.94),
  };
  const plan = makePlan(story, brief, prediction, options);
  const raw = planShots(
    shotsFor(story, times, times.starts.at(-1), plan),
    plan,
  );
  let previous;
  return checkSequence(
    raw.map(
      (shot) =>
        (previous = directBeat(
          shot,
          { place: "Home", action: "Talk" },
          previous,
          plan,
        )),
    ),
  );
}
test("Every set is addressable by name and ships with a thumbnail", () => {
  assert.ok(library.length >= 108);
  assert.equal(new Set(choices.place).size, library.length);
  for (const w of library) {
    assert.equal(worldInfo(w.name), w);
    assert.equal(instructions(w.name).place, w.name, w.name);
    assert.ok(
      existsSync(
        "public/worlds/thumbs/" +
          w.name.toLowerCase().replaceAll(" ", "-") +
          ".webp",
      ),
      w.name,
    );
  }
});
test("Disambiguate party venues, props, idle words and actions", () => {
  assert.deepEqual(
    locationsIn(
      "the book club, a chocolate bar of gold, third party, club soda",
    ),
    [],
  );
  assert.deepEqual(
    locationsIn("a beach club next to a pool party, then the dance floor"),
    ["Beach Party", "Pool Party", "Nightclub"],
  );
  assert.equal(instructions("dance floor").action, undefined);
  const shots = shoot(
    "The ocean waves roll onto the beach.\nA swimming pool.\nHe waves at her.",
  );
  assert.notEqual(shots[0].action, "Wave");
  assert.notEqual(shots[1].action, "Swim");
  assert.equal(shots[2].action, "Wave");
});
test("The silent brief changes scenes, never voice text or timing", () => {
  const lines = [
    "She took a selfie.",
    "They danced together.",
    "He hid his phone.",
  ];
  const shots = shoot(
    lines.join("\n"),
    "Sunset Beach → Beach Party → Nightclub",
    {},
    { location: "Office" },
  );
  assert.deepEqual(
    shots.map((x) => x.text),
    lines,
  );
  assert.deepEqual(
    shots.map((x) => x.place),
    ["Sunset Beach", "Beach Party", "Nightclub"],
  );
  assert.deepEqual(
    shots.map((x) => x.action),
    ["Selfie", "Couple dance", "Hide phone"],
  );
  assert.deepEqual(
    shots.map((x) => x.actor),
    ["Girl", "Both", "Boy"],
  );
  assert.deepEqual(
    shots.map((x) => x.light),
    ["Warm", "Night", "Night"],
  );
  assert.deepEqual(
    shots.map((x) => x.start),
    [0, 2, 4],
  );
  assert.equal(shots[0].focus, "Performance");
  assert.equal(shots[0].sound, "Shutter");
});
test("Single set overrides Auto, numbered cues and scene tags override a set", () => {
  const shots = shoot(
    "She walks through the forest.\n[scene: Girl | DJ Stage | DJ | Wide | Party crowd | Night]\n[girl] Hi.\n[narrator] They run to the hotel.",
    "@3: Boy | Pier | Sprint | Rain",
    { world: "custom-1", crowd: "Off", weather: "Clear", worldTime: "Day" },
  );
  assert.deepEqual(
    shots.map((s) => s.place),
    ["custom-1", "DJ Stage", "Pier"],
  );
  assert.equal(shots[0].weather, "Clear");
  assert.equal(shots[0].light, "Day");
  assert.equal(shots[1].crowd, "Party");
  assert.equal(shots[1].light, "Night");
  assert.equal(shots[2].weather, "Rain");
  assert.equal(shots[2].action, "Sprint");
  const item = { id: "custom-1", name: "Rooftop" };
  assert.equal(shotWorld(shots[0], { environments: [item] }).customWorld, item);
  assert.notEqual(planKey({}), planKey({ world: "Beach" }));
  assert.notEqual(planKey({}), planKey({ weather: "Rain" }));
});
test("Location and prop mentions in excuses do not move a call", () => {
  const shots = shoot(
    "[boy] I'm at home.\n[girl] Is that a DJ booth?\n[boy] The library has music.",
    "Real location: Nightclub. He lies about studying. Phone call.",
    {},
    { lead: "Boy", other: "Bedroom" },
  );
  assert.equal(shots[0].place, "Nightclub");
  assert.equal(shots[2].place, "Nightclub");
  assert.notEqual(shots[1].action, "DJ");
});
test("Ambience continues across a cut, seeks from original time and obeys mute", () => {
  const opening = { start: 2, end: 8, offset: 0.5 };
  const p = {
    sceneSounds: [
      { place: "Beach", start: 0, end: 3 },
      { place: "Beach", start: 3, end: 6 },
      { place: "Pool", start: 6, end: 9, ambience: "Off" },
    ],
  };
  assert.deepEqual(soundRegions(p, opening, 3.5), [
    { kind: "Surf", from: 3.5, to: 7.5, offset: 2 },
  ]);
  assert.deepEqual(soundLayers({ place: "Beach Party", weather: "Rain" }), [
    "Surf",
    "Rain",
    "Club",
    "Murmur",
  ]);
  assert.deepEqual(soundLayers({ place: "Beach Party", crowd: "Off" }), [
    "Surf",
  ]);
  assert.deepEqual(
    soundLayers({ place: "Nightclub", ambience: "Off", weather: "Rain" }),
    [],
  );
  for (const name of choices.action)
    assert.ok(choices.sound.includes(soundFor(name)), name);
});
test("New body poses use finite KinemIQ samples and planted sprint contacts", () => {
  for (const a of ["Reach", "Pick up", "Sprint", "Crouch", "Fold arms"]) {
    assert.ok(sampleMotion(a, 0.42).every(Number.isFinite));
  }
  for (const action of ["Sprint", "Jump", "Swim", "Couple dance", "Crouch"])
    assert.equal(seated({ action, place: "Cafe" }), 0);
  const a = gait("Sprint", 0),
    b = gait("Sprint", 0.054);
  assert.ok(b.travel > gait("Run", 0.054).travel);
  assert.ok(Math.abs(a.foot(-1).z - b.foot(-1).z - b.travel) < 1e-6);
});
test("Rounding the hook boundary cannot pull a kinetic line into the opening", () => {
  const story = parseStory("[hook]\nThe coast.\n[/hook]\nThe next line.");
  const shots = shotsFor(
    story,
    { starts: [0, 2.67855], ends: [2.558, 4] },
    2.679,
  );
  assert.equal(shots.length, 1);
  assert.equal(shots[0].end, 2.679);
});
test("Explicit audio directions leave weather and extras alone", () => {
  assert.deepEqual(instructions("SFX: Crowd"), { sound: "Crowd" });
  assert.deepEqual(instructions("SFX: Rain"), { sound: "Rain" });
  assert.equal(
    instructions("Show her checking her phone").action,
    "Check phone",
  );
  assert.equal(instructions("Party crowd | DJ Stage").place, "DJ Stage");
  assert.equal(instructions("Dancing crowd").action, undefined);
  assert.equal(planKey({ ambience: false }), planKey({ ambience: true }));
});
test("Passenger weight and seat posture reverse when leaving the car", () => {
  for (const u of [0, 0.12, 0.38, 0.5, 0.88, 1])
    assert.ok(
      Math.abs(
        seated({ action: "Enter car" }, u) -
          seated({ action: "Exit car" }, 1 - u),
      ) < 0.0001,
    );
  assert.equal(seated({ action: "Enter car" }, 1), 1);
});
