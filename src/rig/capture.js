import { Group } from "three";
import { BVHLoader } from "three/addons/loaders/BVHLoader.js";
import { bakeMotion } from "./transfer.js";

// A BVH declares its own loop bounds. Validate dimensions and the complete
// sample table before allocating Three keyframe tracks.
export async function captureMotion(file, signal) {
  if (!file || file.size > 8 * 1024 * 1024)
    throw Error("Choose a BVH file up to 8 MiB.");
  const text = (await file.text()).replace(/^\uFEFF/, "").trim();
  signal?.throwIfAborted();
  const parts = text.split(/^\s*MOTION\s*$/m);
  if (parts.length !== 2 || !/^HIERARCHY\s+ROOT\s+/i.test(parts[0]))
    throw Error("Expected a BVH hierarchy and motion table.");
  const rows = parts[1]
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const n = Number(rows.shift()?.match(/^Frames:\s*(\d+)$/)?.[1]);
  const dt = Number(rows.shift()?.match(/^Frame Time:\s*([.0-9eE+-]+)$/)?.[1]);
  if (
    !Number.isInteger(n) ||
    n < 2 ||
    n > 2401 ||
    n !== rows.length ||
    !(dt > 0 && (n - 1) * dt <= 20.001)
  )
    throw Error("Use a complete capture of up to 20 seconds and 2,401 frames.");
  const header = parts[0]
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  let channels = 0,
    bones = 0,
    depth = 0;
  if (header.length > 1800) throw Error("Simplify the BVH skeleton.");
  for (const line of header) {
    if (line === "{") depth++;
    if (line === "}") depth--;
    if (depth < 0 || depth > 64) throw Error("Invalid BVH hierarchy.");
    if (/^CHANNELS\s/.test(line)) {
      const [, count, ...names] = line.split(/\s+/);
      if (
        !/^[1-6]$/.test(count) ||
        names.length !== Number(count) ||
        names.some((x) => !/^([XYZ])(position|rotation)$/.test(x))
      )
        throw Error("Unsupported BVH channels.");
      channels += names.length;
      bones++;
    }
  }
  if (depth || bones > 200 || bones < 14 || n * bones > 180000)
    throw Error(
      "Use a smaller humanoid skeleton with head, hips, arms and legs.",
    );
  for (const line of rows) {
    const data = line.split(/\s+/);
    if (
      data.length !== channels ||
      data.some((x) => !(Math.abs(Number(x)) < 1e7))
    )
      throw Error("Incomplete or invalid BVH frame.");
  }
  const { skeleton, clip } = new BVHLoader().parse(
    [...header, "MOTION", "Frames: " + n, "Frame Time: " + dt, ...rows].join(
      "\n",
    ),
  );
  const scene = new Group();
  scene.add(skeleton.bones[0]);
  clip.name = file.name.replace(/\.bvh$/i, "").slice(0, 100) || "Capture";
  try {
    return bakeMotion({ scene, animations: [clip] }, clip.name, signal);
  } finally {
    skeleton.dispose();
  }
}
