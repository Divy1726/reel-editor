// Once per asset update. Offline input: KinemIQ CC0 GLB release v1.0.
// Download link and attribution in SCRIPT-TO-REEL.md. Run from repo root.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AnimationMixer, Vector3, LoopOnce } from "three";
const archive = readFileSync(process.argv[2] || ".local/movement.zip");
if (
  createHash("sha256").update(archive).digest("hex") !==
  "64ca5ab4a92c9da079c5e88ca509391b0a58a24ccf2a1307b16e2f0fc6b23ffc"
)
  throw Error("Expected KinemIQ CC0 GLB v1.0");
const pack = unzipSync(archive);
const names = {
  Walk: "Walk_forwards",
  Run: "Run_jog_forwards",
  "Take seat": "Action_sit_down",
  "Get up": "Action_stand_up_from_sitting",
  Talk: "Idle_talking",
  Dance: "Action_dance",
  Reach: "Action_interact",
  "Pick up": "Action_pick_up_from_a_table",
  "Fold arms": "Idle_arms_folded_waiting",
  Crouch: "Idle_crouching",
  Sprint: "Run_sprint",
};
const output = {};
for (const [action, key] of Object.entries(names)) {
  const { scene, animations } = await new GLTFLoader().parseAsync(
    pack["GLB/" + key + ".glb"].slice().buffer,
    "",
  );
  const clip = animations[0],
    mixer = new AnimationMixer(scene);
  mixer.clipAction(clip).setLoop(LoopOnce, 1).play().clampWhenFinished = true;
  const p = (n) => scene.getObjectByName(n).getWorldPosition(new Vector3());
  const track = [];
  const count = Math.round(clip.duration * 30);
  for (let i = 0; i <= count; i++) {
    mixer.setTime((i / count) * clip.duration);
    const hips = p("pelvis"),
      head = p("Head").sub(hips);
    const hands = ["r", "l"].map((post) => p("hand_" + post).sub(hips));
    track.push(
      [
        hips.y,
        Math.atan2(head.z, head.y),
        head.x,
        ...hands.flatMap((v) => [v.x, v.y, v.z]),
      ].map((x) => Math.round(x * 1000)),
    );
  }
  if (!["Get up", "Take seat", "Reach", "Pick up"].includes(action))
    track[count] = track[0];
  output[action] = track;
}
writeFileSync(
  "src/motionTracks.js",
  "// Sampled KinemIQ / Quaternius CC0 curves. Regenerate with ai/bake-motion.mjs.\n// Channels: hip height, torso pitch, head offset, right wrist xyz, left wrist xyz.\n// prettier-ignore\nexport const tracks = " +
    JSON.stringify(output) +
    ";\n",
);
