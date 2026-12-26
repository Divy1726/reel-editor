// Pin the actual authored bytes and layers. Coordinates in source canvas pixels.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { stageTwoRigLayers } from "../../src/pure2d/stageTwoRigLayers.js";
import { stageTwoRigs } from "../../src/pure2d/stageTwoRig.js";
import { stageTwoPlates } from "../../src/pure2d/stageTwoPlates.js";
import { stageTwoCast } from "../../src/stageTwoCast.js";
import { landmarks } from "../../src/rig/plate.js";
const path = new URL(
  "../../docs/stage-two-rig7/asset-lock.json",
  import.meta.url,
);
const sha = (v) => createHash("sha256").update(v).digest("hex");
const bytes = (src) => {
  const buf = src.startsWith('/rig-plates/') ? readFileSync(new URL('../../public'+src, import.meta.url)) : Buffer.from(src.split(",")[1], "base64");
  assert.equal(buf.toString("ascii", 8, 12), "WEBP");
  return buf;
};
const lock = { schema: 1, actors: {} };
const parts = [
  "head",
  "torso",
  "pelvis",
  ...["arm_l", "arm_r", "leg_l", "leg_r"].flatMap((key) => [
    key + "_upper",
    key + "_lower",
  ]),
];
assert.equal(stageTwoCast.length, 17);
for (const { id, card } of stageTwoCast) {
  const plate = stageTwoPlates[id],
    rig = stageTwoRigs[id],
    layers = stageTwoRigLayers[id];
  assert.deepEqual(Object.keys(layers).sort(), [...parts].sort());
  const source = readFileSync(new URL("../../public/" + card, import.meta.url));
  const [w, h] = rig.canvas;
  const masks = {};
  for (const key of parts) {
    const v = layers[key];
    assert(
      v.x >= 0 &&
        v.y >= 0 &&
        v.w > 0 &&
        v.h > 0 &&
        v.x + v.w <= w &&
        v.y + v.h <= h,
      id + " " + key,
    );
    masks[key] = sha(bytes(v.src));
  }
  lock.actors[id] = {
    plate: sha(bytes(plate.src)),
    svg: sha(source),
    size: [plate.w, plate.h],
    bones: sha(JSON.stringify(rig.bones)),
    face: sha(JSON.stringify(landmarks[id])),
    masks,
  };
}
if (process.argv.includes("--write"))
  writeFileSync(path, JSON.stringify(lock, null, 2) + "\n");
else
  assert.deepEqual(
    lock,
    JSON.parse(readFileSync(path, "utf8")),
    "Source art or landmarks changed. Inspect action sheets before updating the lock.",
  );
console.log("17 actor sources, 187 mask bounds and hashes checked");
