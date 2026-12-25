// Body table tests (pure module only; no existing repo code executed).
import assert from "node:assert";
import {
  BUILDS,
  bodyFor,
  torsoStations,
  postureFor,
  applyPosture,
  projectedArm,
  solveArm,
  turnaroundAnchors,
  qaBody,
  BODY_CONTACT_SHEET,
} from "../../src/pure2d/body.js";

const poses = [
  [0.65, -0.49],
  [-0.25, -0.33],
  [0.48, -1.49],
  [0.42, 0],
  [-0.5, -1.01],
  [0.24, -0.12],
];
// All 40 characters: QA clean, socket in cap at torso edge, never ribs.
assert.equal(Object.keys(BUILDS).length, 40);
for (const slug of Object.keys(BUILDS)) {
  const adult = !["boy", "girl", "arlo", "nia", "kian", "mira"].includes(slug);
  const body = bodyFor({ id: slug, portrait: adult ? slug : null }, { adult });
  const qa = qaBody(body, poses);
  assert.ok(qa.ok, `${slug}: ${qa.issues.join("; ")}`);
  const p = applyPosture(body, {});
  assert.ok(p.right.socket[1] < body.chestY, `${slug} socket above chest`);
  assert.ok(
    Math.abs(p.right.socket[0]) > body.shoulderHalf * 0.55,
    `${slug} socket at edge`,
  );
  if (adult) assert.ok(body.elastic <= 0.035, `${slug} adult damped`);
}
// Per-character builds differ: Kim widest, Macron slim, girl waist < boy.
const kim = bodyFor({ portrait: "kim-jong-un" }, { adult: true });
const macron = bodyFor({ portrait: "macron" }, { adult: true });
assert.ok(kim.shoulderHalf > macron.shoulderHalf + 0.05);
assert.ok(kim.bellyHalf > macron.bellyHalf);
assert.ok(bodyFor({ id: "girl" }).waistHalf < bodyFor({ id: "boy" }).waistHalf);
// New/imported character auto-wires with sane table.
const fresh = bodyFor({ id: "zoya", build: 0.7 });
assert.ok(qaBody(fresh, poses).ok);
// Posture: shrug lifts both sockets, slump drops+leans, puff raises chest,
// contrapposto tilts shoulders opposite hips, cap moves WITH socket.
const core = bodyFor({ id: "boy" });
const base = applyPosture(core, {});
const shrug = applyPosture(core, postureFor({ gesture: "shrug whatever" }));
assert.ok(shrug.right.socket[1] < base.right.socket[1] - 0.03);
assert.ok(
  Math.abs(
    shrug.right.cap[1] -
      base.right.cap[1] -
      (shrug.right.socket[1] - base.right.socket[1]),
  ) < 1e-9,
  "cap follows socket",
);
const slump = applyPosture(core, postureFor({ mood: "Sad" }));
assert.ok(slump.right.socket[1] > base.right.socket[1]);
assert.ok(slump.squashY < 1 && slump.torsoLean > 0);
const puff = applyPosture(core, postureFor({ gesture: "puff proud perfect" }));
assert.ok(puff.chestOut > 0 && puff.right.socket[1] < base.right.socket[1]);
const contra = applyPosture(core, { weight: 1, weightSide: 1 });
assert.ok(contra.hipShift > 0 && contra.shoulderTilt < 0);
// Adult posture damped vs core.
const adultShrug = applyPosture(macron, postureFor({ gesture: "shrug" }));
const adultBase = applyPosture(macron, {});
assert.ok(
  Math.abs(adultShrug.right.socket[1] - adultBase.right.socket[1]) <
    Math.abs(shrug.right.socket[1] - base.right.socket[1]),
);
// IK: fixed ratio, stretch capped, wrist inset, elbow bends outward.
for (const target of poses) {
  const r = solveArm(core, base.right.socket, target);
  assert.ok(
    Math.abs(r.upperLen / r.foreLen - core.upperArm / core.forearm) < 0.02,
  );
  assert.ok(r.stretch <= 1.28);
  assert.ok(Math.hypot(r.hand[0] - r.wrist[0], r.hand[1] - r.wrist[1]) > 0.05);
}
const far = solveArm(core, base.right.socket, [3, -3]);
assert.ok(
  Math.hypot(
    far.hand[0] - base.right.socket[0],
    far.hand[1] - base.right.socket[1],
  ) <=
    core.reach * 1.28 + 1e-9,
);
// Torso stations curved: waist narrower than shoulder for core girl.
const st = torsoStations(bodyFor({ id: "girl" }));
assert.ok(st[3][1] < st[1][1] && st[5][1] > st[3][1]);
// Turnaround anchors all views finite, side narrower, back no face.
for (const view of BODY_CONTACT_SHEET.views) {
  const a = turnaroundAnchors(core, view);
  assert.ok(a.stations.every(([y, w]) => Number.isFinite(y + w)));
  if (view === "back") assert.equal(a.faceVisible, false);
  if (view === "side") assert.ok(a.stations[1][1] < torsoStations(core)[1][1]);
}
assert.equal(BODY_CONTACT_SHEET.characters.length, 40);

// Exercise actual catalog IDs instead of assuming they match the design slugs.
import { politicalCast } from "../../src/politicalCast.js";
const mapped = politicalCast.map((c) => bodyFor(c).slug);
assert.equal(new Set(mapped).size, 17);
for (const slug of mapped) assert.ok(BUILDS[slug], slug);
for (const slug of Object.keys(BUILDS)) {
  const b = bodyFor({ id: slug }, { adult: mapped.includes(slug) });
  const socket = applyPosture(b).right.socket;
  const r = solveArm(b, socket, socket);
  assert.ok(
    Math.abs(r.upperLen - b.upperArm) < 1e-6 &&
      Math.abs(r.foreLen - b.forearm) < 1e-6,
  );
}

// The near arm must stay on the shoulder even while leaning or walking.
for (const slug of Object.keys(BUILDS)) {
  for (const shoulders of [-100, 0, 100]) {
    const b = bodyFor(
      { id: slug },
      { adult: mapped.includes(slug), shape: { shoulders } },
    );
    for (const action of [
      "Walk",
      "Run",
      "Shrug",
      "Lean in",
      "Slump",
      "Recoil",
      "Boast",
    ]) {
      const pose = applyPosture(
        b,
        postureFor({ action }, { walk: action === "Walk" }),
      );
      for (const joint of [pose.left, pose.right]) {
        const [x, y] = joint.socket;
        assert.ok(
          Math.abs(Math.abs(x) - b.shoulderHalf) < b.armWidth * 0.15,
          slug,
        );
        assert.ok(y < b.chestY && y > b.torsoTop, slug);
      }
    }
  }
}
// Pass through both bend directions and the socket. The projected elbow
// must remain continuous and repeat exactly when previewing out of order.
for (const adult of [false, true])
  for (const side of [-1, 1]) {
    const body = bodyFor({}, { adult });
    const socket = [side * 0.27, -0.6];
    let last;
    for (let i = -120; i <= 120; i++) {
      const target = [
        socket[0] + side * i * 0.008,
        socket[1] + 0.14 * Math.sin(i * 0.02),
      ];
      const solve = () =>
        projectedArm(body, socket, target, [side * 0.45, -0.26]);
      const frame = solve();
      assert.deepEqual(frame, solve());
      assert.ok(
        frame.elbow.concat(frame.hand, frame.depth).every(Number.isFinite),
      );
      assert.ok(
        Math.hypot(frame.hand[0] - socket[0], frame.hand[1] - socket[1]) <=
          body.reach * 1.28 + 1e-8,
      );
      if (last)
        assert.ok(
          Math.hypot(last[0] - frame.elbow[0], last[1] - frame.elbow[1]) < 0.04,
          "elbow flipped",
        );
      last = frame.elbow;
    }
  }
console.log("body.test.mjs: all pass");
