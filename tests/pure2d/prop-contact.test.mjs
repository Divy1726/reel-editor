// Prop-contact anchor tests (pure new module only; no existing repo
// code executed). Gates are in px at the 320px/unit canvas scale:
// phone speaker -> ear <= 8px, mug rim -> mouth <= 8px, for EVERY
// character family/style — the cheek-phone bug must stay dead.
import assert from "node:assert";
import {
  headAnchors, solvePropContact, qaPropContact, legacyMissPx,
  PROP_GRIPS, CONTACT_GATES,
} from "../../src/pure2d/propContact.js";

const CORE = ["boy", "girl", "arlo", "nia", "kian", "mira"];
const STAGE_TWO = ["joey", "rachel", "monica", "dekisugi", "shizuka",
  "nobita", "shinchan", "nene", "ai-chan", "peter", "lois", "brian",
  "johnny-bravo", "mitzi", "popeye", "olive", "mean-man"];
const ADULT = ["modi", "trump", "putin", "kim-jong-un", "macron"];
const PROPS = ["phone", "mug", "book", "violin", "sandwich", "spatula",
  "martini", "spinach", "handbag"];

const casts = [
  ...CORE.map((id) => [{ id }, {}]),
  ...CORE.map((id) => [{ id }, { style: "Ink" }]),
  ...CORE.map((id) => [{ id }, { style: "M2D" }]),
  ...STAGE_TWO.map((id) => [{ id }, {}]),
  ...ADULT.map((portrait) => [{ portrait }, {}]),
  [{ id: "new-imported", build: 0.6 }, {}], // auto-wired, no registration
];

let checked = 0;
for (const [c, opts] of casts) {
  const a = headAnchors(c, opts);
  assert.ok(a.ear.every(Number.isFinite) && a.mouth.every(Number.isFinite),
    `${JSON.stringify(c)} anchors finite`);
  // Ear is on the head side, mouth inboard of it — never swapped.
  assert.ok(a.ear[0] < a.mouth[0], `${JSON.stringify(c)} ear left of mouth`);
  for (const prop of PROPS) {
    const sol = solvePropContact(prop, a);
    const qa = qaPropContact(sol, a);
    assert.ok(qa.ok, `${JSON.stringify(c)} ${prop}: ${qa.issues.join("; ")}`);
    assert.ok(qa.contactPx <= CONTACT_GATES.genericContactPx,
      `${JSON.stringify(c)} ${prop} contact ${qa.contactPx}px`);
    checked++;
  }
  // Phone: speaker nearer ear than cheek, mic toward jaw (inboard+down
  // from speaker), hand grip below speaker.
  const phone = solvePropContact("phone", a);
  assert.ok(Math.hypot(phone.contactPoint[0] - a.ear[0],
    phone.contactPoint[1] - a.ear[1]) * 320 <= CONTACT_GATES.phoneEarPx);
  assert.ok(phone.micPoint[0] > phone.contactPoint[0],
    `${JSON.stringify(c)} mic toward mouth`);
  assert.ok(phone.micPoint[1] > phone.contactPoint[1],
    `${JSON.stringify(c)} mic below speaker`);
  assert.ok(phone.handTarget[1] > phone.contactPoint[1]);
  // Mug: rim on mouth, real sip tilt, handle on the holding-hand side.
  for (const handSide of [-1, 1]) {
    const mug = solvePropContact("mug", a, { handSide });
    assert.ok(qaPropContact(mug, a).contactPx <= CONTACT_GATES.mugMouthPx);
    assert.ok(Math.abs(mug.rotation) >= CONTACT_GATES.sipTiltMin);
    assert.equal(Math.sign(mug.gripLocal[0]), handSide,
      "handle on holding-hand side");
  }
}

// Head motion: phone follows the ear through bob + tilt + nod.
{
  const still = headAnchors({ id: "boy" });
  const moved = headAnchors({ id: "boy" }, {
    head: { x: 0.06, y: -1.16, rot: 0.14, scaleX: 1.13, scaleY: 1.21 },
  });
  assert.ok(Math.abs(moved.ear[0] - still.ear[0]) > 0.03, "ear moved");
  const sol = solvePropContact("phone", moved);
  assert.ok(qaPropContact(sol, moved).ok, "contact holds on moved head");
  const mug = solvePropContact("mug", moved);
  assert.ok(qaPropContact(mug, moved).ok, "mug holds on moved head");
}

// Raise phase: contact exact only at the end; arc stays finite/sane,
// mid-raise does not trip the contact gate.
{
  const a = headAnchors({ id: "girl" });
  for (const phase of [0, 0.3, 0.6, 0.85, 1]) {
    const sol = solvePropContact("phone", a, { phase });
    assert.ok(sol.center.every(Number.isFinite));
    if (phase >= 0.85) assert.ok(qaPropContact(sol, a).ok);
    else assert.ok(qaPropContact(sol, a).ok, "mid-raise not gated");
  }
  const d0 = solvePropContact("phone", a, { phase: 0 }).contactDistance;
  const d1 = solvePropContact("phone", a, { phase: 1 }).contactDistance;
  assert.ok(d1 < d0 && d1 * 320 <= CONTACT_GATES.phoneEarPx);
}

// Legacy regression: the old fixed poses really did miss (proof the
// gates would have caught the cheek bug), new solver does not.
{
  const legacy = legacyMissPx({ id: "boy" });
  assert.ok(legacy.phoneSpeakerToEarPx > 50,
    `legacy speaker miss ${legacy.phoneSpeakerToEarPx}px`);
  assert.ok(legacy.mugRimToMouthPx > 20,
    `legacy mug miss ${legacy.mugRimToMouthPx}px`);
  assert.ok(legacyMissPx({ portrait: "modi" }).phoneSpeakerToEarPx > 50);
  // A deliberately cheek-placed phone fails QA.
  const a = headAnchors({ id: "boy" });
  const bad = { ...solvePropContact("phone", a),
    contactPoint: a.cheek, contactDistance: 0.2 };
  assert.ok(!qaPropContact(bad, a).ok, "cheek phone rejected");
}

// Prop table sanity: real proportions, every prop has grip + anchor.
for (const [name, spec] of Object.entries(PROP_GRIPS)) {
  if (spec.alias) continue;
  assert.ok(spec.size.every((v) => v > 0 && v < 1), `${name} size sane`);
  assert.ok(spec.grip && spec.contact && spec.anchor, `${name} complete`);
}
assert.ok(PROP_GRIPS.sandwich.size[0] <= 0.32, "sandwich not oversized");

console.log(`prop-contact OK: ${checked} cast x prop solutions gated`);
