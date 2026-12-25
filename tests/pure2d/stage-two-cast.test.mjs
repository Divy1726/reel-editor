import assert from "node:assert";
import { stageTwoCast, stageTwoShows, stageTwoByShow, signatureTrack } from "../../src/stageTwoCast.js";
assert.equal(stageTwoCast.length, 17);
assert.equal(stageTwoShows.length, 6);
assert.ok(!stageTwoCast.some((c) => c.id === "doraemon"));
for (const c of stageTwoCast) {
  assert.equal(c.looks.length, 6, c.id);
  assert.ok(c.prop && c.signatureAnimation, c.id);
  const d = signatureTrack(c, 0.4);
  assert.ok(Object.values(d).every(Number.isFinite), c.id);
}
assert.equal(stageTwoByShow("Friends").length, 3);
assert.equal(stageTwoByShow("Popeye").length, 3);
for (const c of stageTwoCast) { assert.ok(c.deepDetail?.face?.jaw && c.deepDetail?.body?.head_body && c.deepDetail?.expr?.length>=3, c.id); }
for (const c of stageTwoCast) { assert.ok(c.card?.endsWith(c.id + ".svg"), c.id); assert.ok(c.peak?.character, c.id); }
console.log("stage-two cast: 17 characters, 6 shows OK");

for (const actor of stageTwoCast) {
  assert.ok(actor.previewPlace && actor.style && actor.jacket && actor.shirt);
  for (const t of [0, .05, .75, 1.7, 3.12, 24]) {
    const pose = signatureTrack(actor, t);
    assert.ok(Object.values(pose).every(Number.isFinite), actor.name);
    assert.deepEqual(signatureTrack(actor, t), pose);
  }
}
