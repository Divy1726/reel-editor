import test from "node:test";
import assert from "node:assert/strict";
import { stageTwoCast } from "../../src/stageTwoCast.js";
import {
  roomTheme,
  hairTuck,
  carryPose,
  signaturePlan,
  isSitcomActor,
} from "../../src/rig/sitcom.js";

test("only the six sitcom actors get routines and themed rooms", () => {
  const six = stageTwoCast.filter(isSitcomActor);
  assert.deepEqual(six.map((c) => c.id).sort(), [
    "brian",
    "joey",
    "lois",
    "monica",
    "peter",
    "rachel",
  ]);
  for (const actor of stageTwoCast) {
    const id = actor.id;
    assert.equal(!!roomTheme(id, "Home"), six.includes(actor));
    assert.equal(roomTheme(id, "Beach Party"), null);
    const plan = signaturePlan(id, { action: "Talk" }, "");
    assert.equal(!!plan, six.includes(actor));
    if (!plan) continue;
    for (let i = 0; i < 120; i++)
      assert.ok(
        carryPose(plan, -0.3, -0.5, i / 30, 0.6, true).every(Number.isFinite),
      );
    for (const action of [
      "Call",
      "Check phone",
      "Hug",
      "Type",
      "Drink",
      "Drive",
      "Read",
    ])
      assert.equal(signaturePlan(id, { action }, ""), null);
    assert.equal(
      signaturePlan(id, { action: "Listen" }, "Signature prop: Off").item,
      null,
    );
  }
});

test("Rachel tucks hair on the absolute clock, including after seeks", () => {
  const s = { action: "Talk", start: 0 };
  const auto = signaturePlan("rachel", { ...s, mood: "Nervous" }, "");
  for (const t of [0.7, 0.92]) assert.equal(hairTuck(auto, s, t), 1);
  for (const t of [0, 2, 6.25, 13.5, 18.7])
    assert.equal(hairTuck(auto, s, t), 0);
  assert.equal(hairTuck(auto, { ...s, start: 0.45 }, 0.25), 1);
  assert.equal(hairTuck(signaturePlan("rachel", s, ""), s, 0.7), 0);
  assert.equal(
    hairTuck(
      signaturePlan("rachel", { ...s, start: 6, mood: "Nervous" }, ""),
      { ...s, start: 6 },
      0.7,
    ),
    0,
  );
  for (const note of ["Hair set: Off", "Gesture: Halt", "Fingers: Curl"])
    assert.equal(hairTuck(signaturePlan("rachel", s, note), s, 0.7), 0);
  assert.equal(
    hairTuck(
      signaturePlan("rachel", { ...s, start: 8 }, "Hair set: On"),
      { ...s, start: 8 },
      0.7,
    ),
    1,
  );
});

import { planHair, hairContact, hairLag } from "../../src/rig/hairMotion.js";
test("five directed contacts release and settle on the same seekable clock", () => {
  const positions = new Set();
  for (const name of ["tuck", "brush", "nervous", "shoulder", "sweep"]) {
    const event = planHair({ start: 3, end: 5 }, "Hair set: " + name);
    assert.equal(event.explicit, true);
    const mid = hairContact(event, 3.83);
    positions.add(JSON.stringify([mid.x, mid.y]));
    assert.ok(mid.touch > 0.8 && mid.push > 0);
    assert.equal(hairContact(event, 4.96), null);
    assert.deepEqual(mid, hairContact(event, 3.83));
  }
  assert.equal(positions.size, 5);
  assert.equal(planHair({ start: 3, end: 3.4 }, "Hair set: brush"), undefined);
  assert.deepEqual(
    hairLag(0, false, 52, null, () => null),
    { middle: 0, tip: 0 },
  );
});
