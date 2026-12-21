import test from "node:test";
import assert from "node:assert/strict";
import { pronounce, assessLine, verifySpeech } from "../src/speechQuality.js";
import { parseStory } from "../src/story.js";

test("Visual emphasis, clocks and spoken initialisms stay out of caption text", () => {
  const { lines } = parseStory(
    "[narrator] THAILAND IS NOT HOME.\nTHE DJ IS IN PARIS.\n9:30 in the evening.\nT. Y. P\nAvailable on iOS and Android.",
  );
  assert.deepEqual(
    lines.map((l) => pronounce(l.pieces[0].text)),
    [
      "Thailand is not home.",
      "The Dee Jay is in Paris.",
      "nine thirty in the evening.",
      "Tee Why Pee",
      "Available on eye oh ess and Android.",
    ],
  );
  assert.equal(lines[0].text, "THAILAND IS NOT HOME.");
  assert.equal(
    pronounce("T.Y.P. at 4:05 PM"),
    "Tee Why Pee. at four oh five pee em",
  );
  assert.equal(pronounce("I’m HERE at 8:00."), "I'm here at eight o'clock.");
  assert.equal(pronounce("AT HIS HOME."), "At his home.");
  assert.equal(pronounce("9:30PM"), "nine thirty pee em");
  assert.equal(pronounce("“THAILAND IS NOT HOME.”"), '"Thailand is not home."');
});
test("Explicit pronunciations are literal, longest first, and never re-expanded", () => {
  const rules =
    "York = Yaw-k\nNew York = NY\nNY = New York\nTYP = Tipe\nDC+ = Dee See Plus";
  assert.equal(
    pronounce("TYP in New York, York, DC+.", rules),
    "Tipe in NY, Yaw-k, Dee See Plus.",
  );
  assert.equal(
    pronounce("[laugh] THAILAND", "Thailand = TIE land"),
    "[laugh] TIE land",
  );
  assert.equal(pronounce("Typical TYP", rules), "Typical Tipe");
});
const asr = (text, start = 0) =>
  text
    ? text.split(" ").map((text, j) => ({
        text,
        start: start + j * 0.1,
        end: start + j * 0.1 + 0.08,
        confidence: 0.95,
      }))
    : [];
const check = (text, heard) =>
  assessLine(text, pronounce(text), asr(heard), 1.5);
test("Missing middle words, substitutions, repeated phrases and letter-spelled names are not hidden by first-word confidence", () => {
  const text = "I never mentioned music.";
  for (const heard of [
    "I never music",
    "I never mentioned a mentioned a photo",
    "I never mentioned mentioned music",
    "I never mentioned",
    "I never mentioned news.",
    "",
  ])
    assert(check(text, heard).retry, heard);
  for (const heard of [
    "T A L and is not home",
    "Tay-talent is not home",
    "Thailand is not come",
  ])
    assert(check("THAILAND IS NOT HOME.", heard).retry, heard);
  assert.equal(check(text, "I never mentioned music").cost, 0);
  assert.equal(check("THAILAND IS NOT HOME.", "Thailand is not home").cost, 0);
});
test("ASR spellings, punctuation and the user's phonetic dictionary don't force a retake", () => {
  for (const [text, heard] of [
    ["[laugh] The neighbours called.", "The neighbors called"],
    ["It's 9:30.", "It is nine thirty."],
    ["T. Y. P", "TYP"],
    ["The DJ.", "The D J."],
    ["I'm on my way.", "I am on my way."],
    ["I never mentioned music.", "I never mentioned music"],
    ["A coffee shop.", "A coffeeshop."],
  ])
    assert.equal(check(text, heard).cost, 0, text);
  assert.equal(assessLine("Arlo", "Are low", asr("Arlo"), 1).cost, 0);
  assert.equal(assessLine("Arlo", "Are low", asr("Are low"), 1).cost, 0);
});
function recording(takes) {
  let cursor = 0;
  const starts = [],
    ends = [],
    words = [];
  for (const take of takes.values()) {
    starts.push(cursor);
    words.push(...asr(take, cursor));
    cursor += Math.max(1, take.length / 20);
    ends.push(cursor);
    cursor += 0.12;
  }
  return { starts, ends, transcript: { words }, duration: cursor };
}
function fixture(heard) {
  const lines = [
    "Really?",
    "I never mentioned music.",
    "THAILAND IS NOT HOME.",
  ].map((text, i) => ({
    text,
    pieces: [{ keys: [i], spoken: pronounce(text) }],
  }));
  return {
    lines,
    clips: new Map(heard.map((v, i) => [i, v])),
    checked: new Set(),
    record: recording,
  };
}
test("Only an improved take replaces cached speech. Partial acceptance re-aligns the exact final recording once", async () => {
  const args = fixture([
    "Really",
    "I never mentioned a mentioned a photo",
    "T A L and is not home",
  ]);
  let takes = 0,
    alignments = 0;
  args.record = (clips) => {
    alignments++;
    return recording(clips);
  };
  args.retake = (keys, next, n) => {
    takes++;
    assert.deepEqual(keys, [1, 2]);
    assert.equal(n, 2);
    next.set(1, "I never mentioned music.");
    // Fewer extraneous words but still missing the country.
    next.set(2, "Is not home.");
  };
  const final = await verifySpeech(args);
  assert.equal(takes, 1);
  assert.equal(alignments, 3);
  assert.deepEqual(
    [...args.clips.values()],
    ["Really", "I never mentioned music.", "T A L and is not home"],
  );
  assert.equal(final.starts[2], recording(args.clips).starts[2]);
  assert.deepEqual(final.speechReview, [3]);
  await verifySpeech(args);
  assert.equal(takes, 1);
});
test("Manual regeneration never rewrites a different line, even with an older unverified cache", async () => {
  const args = fixture(["Really", "Music", "T A L and is not home"]);
  args.redo = 2;
  args.retake = (keys, next) => {
    assert.deepEqual(keys, [2]);
    next.set(2, "Thailand is not home");
  };
  const final = await verifySpeech(args);
  assert.equal(args.clips.get(1), "Music");
  assert.equal(args.clips.get(2), "Thailand is not home");
  assert.deepEqual(final.speechReview, [2]);
  assert.deepEqual([...args.checked], [2]);
});
test("Cancellation cannot replace an earlier successful take", async () => {
  const args = fixture(["Really", "Music", "Thailand is not home."]);
  args.retake = (_, next) => {
    next.set(1, "Something else");
    throw Error("Cancelled");
  };
  await assert.rejects(verifySpeech(args), /Cancelled/);
  assert.equal(args.clips.get(1), "Music");
  assert.equal(args.checked.size, 0);
});
