import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseNote,
  speechRepairs,
  makeProposal,
  applicable,
  remembered,
  applyProposals,
  scopes,
} from "../src/reviewEdits.js";

const clip = (id, start, role = "answer") => ({
  id,
  track: "text",
  text: "Yes indeed",
  start,
  end: start + 1,
  role,
  size: 100,
});
const p = {
  clips: [
    clip("a", 0),
    clip("b", 1, "question"),
    clip("c", 2),
    { ...clip("d", 3), slate: true },
  ],
  sfx: true,
};
test("marked Hinglish edit keeps original caption and time, never edits the input", () => {
  const copy = structuredClone(p);
  const request = "YES ke upar WRONG overlap karo";
  const ops = parseNote(request);
  assert.deepEqual(ops, ["stamp"]);
  const mark = makeProposal(
    p,
    { target: "a", at: 0.4, box: { x: 0.2, y: 0.3, w: 0.4, h: 0.2 }, request },
    ops,
  );
  const second = makeProposal(
    p,
    { target: "b", at: 1.3, word: 1 },
    parseNote("red karo aur SFX kam karo"),
  );
  const result = applyProposals(p, [mark, second]);
  assert.deepEqual(p, copy);
  assert.equal(result.clips[0].text, "Yes indeed");
  assert.equal(result.clips[0].verdict.x, 0.4);
  assert.equal(result.clips[0].verdict.at, 0.4);
  assert.deepEqual(result.clips[1].redWords, [1]);
  assert.equal(result.clips[1].fxLevel, 0.5);
  assert.equal(applyProposals(p, [mark]).clips[1].fxLevel, undefined);
});
test("scope and time boundaries are explicit", () => {
  const target = (scope, end) =>
    makeProposal(p, { target: "a", at: 0.5, end, scope }, ["bigger"]).targets;
  assert.deepEqual(target(scopes[0]), ["a"]);
  assert.deepEqual(target(scopes[0], 2), ["a", "b"]);
  assert.deepEqual(target(scopes[1]), ["a", "b", "c"]);
  assert.deepEqual(target(scopes[2]), ["a", "c"]);
  assert.deepEqual(target(scopes[3]), ["a"]);
});
test("model cannot inject actions, retime across neighbors or stamp ending", () => {
  for (const [target, op] of [
    ["a", "__proto__"],
    ["a", "go"],
    ["b", "earlier"],
    ["d", "stamp"],
    ["a", "rate"],
  ]) {
    assert.equal(
      applicable(p, makeProposal(p, { target, at: 0 }, [op])),
      false,
    );
  }
  assert.deepEqual(parseNote("speed up"), ["fast"]);
  assert.deepEqual(parseNote("SFX hatao"), ["mute"]);
});
test("remembered styles apply to matching roles and alternate cuts only", () => {
  const project = { ...p, run: { choices: [{ clips: p.clips }] } };
  const result = remembered(project, [
    { role: "answer", ops: ["stamp", "later", "smaller"] },
  ]);
  for (const clips of [result.clips, result.run.choices[0].clips]) {
    assert.deepEqual(
      clips.map((c) => c.size),
      [84, 100, 84, 100],
    );
    assert.equal(clips[0].verdict, undefined);
    assert.equal(clips[0].start, 0);
  }
  assert.equal(project.clips[0].size, 100);
});

test("grouped speech repair respects anchors, script order and clip length", () => {
  const rows = p.clips.slice(0, 3).map((c, i) => ({ ...c, scriptIndex: i }));
  const project = {
    ...p,
    clips: rows,
    script: "Yes indeed\nYes indeed\nYes indeed",
  };
  const spoken = new Map([
    ["b", 1.5],
    ["c", 2.4],
  ]);
  const edits = speechRepairs(project, rows, spoken);
  assert.equal(edits.length, 1);
  const fixed = applyProposals(project, edits);
  assert.deepEqual(
    fixed.clips.map((c) => [c.start, c.end]),
    [
      [0, 1.5],
      [1.5, 2.4],
      [2.4, 3],
    ],
  );
  assert.equal(rows[0].end, 1);
  const locked = { ...project, anchors: { 1: 1, 2: 2 } };
  assert.equal(speechRepairs(locked, rows, spoken).length, 0);
  assert.equal(
    speechRepairs(
      project,
      rows,
      new Map([
        ["b", 1.9],
        ["c", 2.9],
      ]),
    ).length,
    0,
  );
});

import { sceneCues } from "../src/motion.js";
test("effects are checked with the exact same schedule used in preview and export", () => {
  const c = {
    ...clip("yes", 2),
    extraHit: "bell",
    extraAt: 0.25,
    verdict: { at: 0.75 },
  };
  assert.deepEqual(sceneCues(p, c), [
    { kind: "bell", at: 2.25 },
    { kind: "stamp", at: 2.75 },
  ]);
  assert.deepEqual(sceneCues(p, { ...c, fxMuted: true }), []);
  assert.deepEqual(sceneCues({ ...p, sfx: false }, c), []);
  assert.deepEqual(parseNote("SFX badhao"), ["louder"]);
});
