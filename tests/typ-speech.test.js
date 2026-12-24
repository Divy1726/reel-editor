import { test } from "node:test";
import assert from "node:assert/strict";
import { speakWithTYP, hasTYP } from "../src/typSpeech.js";
import { pronounce } from "../src/speechQuality.js";

test("TYP uses one locked take per voice across chunks, including sentence and outro", async () => {
  const bank = new Map(),
    calls = [];
  const word = new Int16Array(19200).fill(3000);
  const speech = new Int16Array(9600).fill(1200);
  async function render(lines) {
    calls.push(...lines);
    return lines.map((l) => (l.text === "tee why pee." ? word : speech));
  }
  const line = (text, voice = "one") => ({
    text: pronounce(text),
    voice,
    speed: 1.07,
  });
  const [a, b, c] = await speakWithTYP(
    [
      line("TYP doesn't create problems."),
      line("Use T.Y.P. today"),
      line("typical"),
    ],
    render,
    bank,
  );
  const [d, e] = await speakWithTYP(
    [line("T. Y. P."), line("TYP", "two")],
    render,
    bank,
  );
  assert.deepEqual(d, word);
  assert.ok(calls.filter((l) => l.typFlow === 1).length === 2);
  assert.deepEqual(a.slice(0, d.length), d);
  assert.deepEqual(
    b.slice(speech.length + 600, speech.length + 600 + d.length),
    d,
  );
  assert.deepEqual(a.slice(-speech.length), speech);
  assert.equal(c, speech);
  assert.deepEqual(d, e);
  assert.deepEqual(
    calls.filter((l) => l.text === "tee why pee.").map((l) => l.voice),
    ["one", "two"],
  );
  assert.ok(
    calls
      .filter((l) => l.text !== "tee why pee.")
      .every((l) => l.speed === 1.07),
  );
  for (const text of ["T.y.p.", "typ", "T ‑ Y ‑ P", "T.Y.P", "T y p"])
    assert.ok(hasTYP(text));
  for (const text of ["typical", "tip", "type", "styp"])
    assert.ok(!hasTYP(text));
});

test("plain speech is sent untouched and retry keeps the locked TYP take", async () => {
  const bank = new Map(),
    sent = [];
  const render = async (lines) => {
    sent.push(...lines);
    return lines.map(() => new Int16Array(12000));
  };
  const plain = { text: "A typical day.", speed: 0.94 };
  await speakWithTYP([plain], render, bank);
  assert.equal(sent[0], plain);
  await speakWithTYP([{ voice: "n", text: "T Y P and T Y P" }], render, bank);
  await speakWithTYP(
    [{ voice: "n", text: "Tee, why, pee", retry: true }],
    render,
    bank,
  );
  assert.deepEqual(
    sent.slice(1).map((l) => l.text),
    ["tee why pee.", "and"],
  );
});
