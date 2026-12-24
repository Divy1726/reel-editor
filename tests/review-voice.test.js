import test from "node:test";
import assert from "node:assert/strict";
import {
  parseNote,
  makeProposal,
  applyProposals,
  scopes,
  reusable,
} from "../src/reviewEdits.js";
import {
  projectTakes,
  voiceTargets,
  readingFor,
  takeMap,
  slotPCM,
  fitTake,
} from "../src/reviewVoice.js";
import { pronounce, carefulReading, assessLine } from "../src/speechQuality.js";

import { typReference, extractSpelling } from "../src/typReference.js";

test("TYP outro can reuse the same narrator without replacing the earlier sentence", () => {
  const source = {
    start: 22.66,
    end: 24.92,
    voice: "warm",
    version: 2,
    who: "Narrator",
    text: "TYP doesn't create problems.",
  };
  const target = { ...source, start: 28.08, end: 29.1, text: "T. Y. P." };
  const note = {
    request: 'Retake this voice line. Pronounce TYP as "tee why pee".',
  };
  assert.equal(typReference([source, target], target, note), source);
  for (const diff of [
    { voice: "other" },
    { version: 1 },
    { who: "Boy" },
    { text: "Use TYP." },
  ])
    assert.equal(
      typReference([{ ...source, ...diff }], target, note),
      undefined,
    );
  assert.equal(typReference([source], target, note, true), undefined);
  assert.equal(
    typReference([source], target, { ...note, reading: "custom" }),
    undefined,
  );
  assert.equal(typReference([source], source, note), undefined);
});

test("TYP cut follows the final vowel and requires a quiet boundary", () => {
  const levels = new Int16Array(48000).fill(5000);
  const points = [[0], [0.14], [0.3], [0.58]];
  assert.equal(extractSpelling(levels, points), undefined);
  levels.fill(0, 18000, 21120);
  const cut = extractSpelling(levels, points);
  assert.ok(cut.length > 18000 && cut.length < 21120);
  assert.equal(cut.at(-1), 0);
  assert.equal(extractSpelling(levels, []), undefined);
});

const request = "ios pronunciation not perfect speak all word together";
const p = {
  script:
    "[girl] Are you on iOS?\n[boy] Not yet.\n[outro]\n[narrator] Available on iOS and Android.",
  voice: "wav",
  anchors: { 0: 0, 1: 2, 2: 3 },
  mute: {},
  clips: [
    { id: "vo", track: "voice", asset: "wav", start: 0, end: 6, volume: 1 },
    {
      id: "bg",
      track: "music",
      asset: "music",
      start: 0,
      end: 7,
      volume: 0.22,
    },
    {
      id: "title",
      track: "text",
      start: 3,
      end: 7,
      slate: true,
      text: "NOW AVAILABLE ON",
    },
  ],
};
const asset = { name: "Turbo narration.wav", duration: 6 };
const takes = projectTakes(p, asset);
const note = { request, at: 6.7, target: "title", scope: scopes[0] };
test("Ask AI gives voice corrections priority over stamps, animation and SFX", () => {
  for (const cmd of [
    request,
    "voice glitch fix karo",
    "audio sahi nahi hai",
    "TYP pronunciation wrong",
    "re-record the voiceover",
    'pronounce CEO as "see ee oh"',
    "Say: Hello world",
    "iOS sahi bolo",
    "retake this voice line",
  ])
    assert.deepEqual(parseNote(cmd), ["retake"], cmd);
  assert.deepEqual(parseNote("overlay WRONG on YES"), ["stamp"]);
  assert.deepEqual(parseNote("mute SFX"), ["mute"]);
  assert.deepEqual(parseNote("restore voice timing"), ["sync"]);
  assert.deepEqual(parseNote("lower background music"), ["musicDown"]);
  assert.deepEqual(parseNote("make voice louder"), ["voiceUp"]);
  assert.equal(reusable("retake"), false);
  assert.equal(reusable("musicDown"), false);
});
test("iOS casing, custom spellings, and retry variants are checked as the same acronym", () => {
  for (const name of ["IOS", "ios", "iOS", "I.O.S", "i-o-s", "I O S"])
    assert.equal(pronounce(name), "I O S");
  assert.equal(pronounce("iOS", "iOS = my own reading"), "my own reading");
  assert.equal(carefulReading(pronounce("iOS")), "eye-oh-ess");
  assert.equal(
    assessLine("iOS", "I O S", [{ text: "iOS", confidence: 0.9 }], 0.65).retry,
    false,
  );
});
test("late outro, repeated names, range, whole reel and exact boundary use spoken source time", () => {
  assert.equal(takes.length, 3);
  const [last] = voiceTargets(p, note, takes);
  assert.equal(last.who, "Narrator");
  assert.equal(last.at, 3);
  assert.equal(
    readingFor(last, note, {})[0].text,
    "Available on I O S and Android.",
  );
  assert.equal(
    readingFor(last, { ...note, reading: "Say my own version." }, {})[0].text,
    "Say my own version.",
  );
  assert.equal(
    readingFor(
      last,
      { ...note, request: 'Pronounce iOS as "eye oh ess"' },
      {},
    )[0].text,
    "Available on eye oh ess and Android.",
  );
  assert.deepEqual(
    voiceTargets(p, { ...note, scope: scopes[1] }, takes).map((t) => t.index),
    [0, 2],
  );
  assert.deepEqual(
    voiceTargets(
      p,
      { ...note, request: "voice fix", at: 2, end: 3 },
      takes,
    ).map((t) => t.index),
    [1],
  );
  assert.equal(
    voiceTargets(p, { ...note, request: "voice fix", at: 2 }, takes)[0].who,
    "Boy",
  );
  assert.throws(
    () => voiceTargets(p, { ...note, request: "Fix CEO pronunciation" }, takes),
    /No spoken match/,
  );
  assert.deepEqual(projectTakes({ ...p, anchors: {} }, asset), []);
  assert.deepEqual(projectTakes(p, { ...asset, mixed: true }), []);
});
test("a saved take keeps the original role, speed, delivery and readout without storing profile audio", () => {
  const line = {
    first: 0,
    last: 1,
    text: "TYP is here",
    voice: "abc",
    version: 2,
    who: "Girl",
    delivery: { style: "Happy" },
    pieces: [{ text: "TYP is here", spoken: "T Y P is here", pause: 0 }],
  };
  const stored = takeMap([line], { starts: [0.03], ends: [1.9] }, 1.1);
  const [take] = projectTakes({}, { takes: stored });
  assert.equal(take.voice, "abc");
  assert.equal(take.version, 2);
  assert.equal(take.speed, 1.1);
  assert.equal(take.delivery.style, "Happy");
  assert.equal(take.parts[0].text, "T Y P is here");
  assert.equal(
    readingFor(take, { request: 'Pronounce TYP as "tee why pee"' }, {})[0].text,
    "tee why pee is here",
  );
});
test("voice slot preserves cuts, rejects silent or excessively long speech, and keeps internal pauses", () => {
  const pcm = new Int16Array(6000).fill(4000);
  const take = { start: 1, end: 2, parts: [{ pause: 0.25 }, { pause: 0 }] };
  const out = slotPCM(take, [pcm, pcm]);
  assert.equal(out.length, 24000);
  assert.equal(out[9000], 0);
  assert.equal(out[13000], 4000);
  assert.equal(fitTake(pcm, 5400).length, 5400);
  assert.throws(() => fitTake(pcm, 4000), /too long/);
  assert.throws(() => slotPCM(take, [new Int16Array(6000)]), /silent/);
});
test("audio levels are targeted, undoable and distinct from text, music and SFX", () => {
  const mix = (request, extra = {}) =>
    makeProposal(p, { ...note, request, ...extra }, parseNote(request));
  const changed = applyProposals(p, [
    mix("mute voice", { at: 1, end: 2 }),
    mix("music volume kam karo", { scope: scopes[1] }),
  ]);
  assert.deepEqual(changed.clips[0].reviewLevels, [
    { from: 1, to: 2, factor: 0 },
  ]);
  assert.equal(changed.clips[1].volume, 0.22 * 0.75);
  assert.equal(p.clips[0].reviewLevels, undefined);
  assert.equal(p.clips[1].volume, 0.22);
  assert.deepEqual(changed.clips[2], p.clips[2]);
});
