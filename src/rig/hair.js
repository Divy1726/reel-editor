import * as T from "three";
import {
  computeCurvePointTangent,
  stepNormalBishopFrame,
} from "./strandFrameMath.ts";
// Static tapered locks share an animated root. Build a transported frame along
// each curve once, not on every video frame. No strand solver or GPU compute.
export function lock(k, root, color, width, points) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const samples = path.getPoints(16).flatMap((v) => v.toArray());
  const tangent = [],
    frame = [],
    verts = [],
    indices = [];
  let normal = [0, 0, 1];
  const sides = 7;
  for (let i = 0; i <= 16; i++) {
    computeCurvePointTangent(samples, 0, 17, i, tangent);
    stepNormalBishopFrame(...tangent, ...normal, 0, 0, 1, frame);
    normal = frame.slice(3);
    const r = width * (0.04 + 0.96 * Math.pow(1 - i / 16, 0.54));
    for (let j = 0; j < sides; j++) {
      const a = (2 * Math.PI * j) / sides;
      for (let d = 0; d < 3; d++)
        verts.push(
          samples[i * 3 + d] +
            r * (frame[d] * Math.cos(a) + 0.68 * normal[d] * Math.sin(a)),
        );
      if (i) {
        const m = i * sides + j,
          n = i * sides + ((j + 1) % sides);
        indices.push(m - sides, m, n, n, n - sides, m - sides);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  k.mesh(root, geo, color);
}
export function flowingHair(k, head, c) {
  const roots = [];
  const pivot = (x, y, z, weight) => {
    const g = k.group(head, x, y, z);
    roots.push({ g, weight });
    return g;
  };
  const color = new T.Color(c.hair)
    .lerp(new T.Color("#c9b7aa"), 0.068)
    .getStyle();
  if (c.style === "swept") {
    const top = pivot(0.26, 0.39, 0, 0.35);
    for (let i = 0; i < 7; i++) {
      const h = 0.018 * i;
      lock(k, top, i % 3 ? c.hair : color, 0.127, [
        [0.12, -0.15, -0.16 + h],
        [0.044, 0.115 + h, 0.031 + h],
        [-0.279, 0.144 - h * 0.45, 0.253 + h],
        [-0.49, 0.086 - h, 0.259 + h],
        [-0.693, -0.047 - h, 0.104 + h],
      ]);
    }
  } else if (c.style === "ponytail") {
    const tail = pivot(0.17, 0.32, -0.39, 1);
    k.ball(tail, c.jacket, 0, 0, 0, 0.132, 0.125, 0.105);
    for (let j = 0; j < 6; j++) {
      const h = j * 0.043;
      lock(k, tail, j % 3 ? c.hair : color, 0.134, [
        [0, 0, -0.02],
        [0.153 + h, 0.049, -0.164],
        [0.306 + h, -0.224, -0.21],
        [0.29 + h, -0.64, 0.011],
        [0.48 + h, -0.92 + h, 0.043],
      ]);
    }
  }
  if (["bob", "bun", "braid", "ponytail"].includes(c.style)) {
    for (const q of [-1, 1]) {
      const fringe = pivot(q * 0.343, 0.282, 0.229, 0.62);
      lock(k, fringe, color, 0.041, [
        [0, 0, 0],
        [q * 0.069, -0.13, -0.01],
        [q * 0.056, -0.329, 0.056],
        [q * 0.12, -0.495, 0.016],
      ]);
    }
  }
  return (motion) => {
    for (const { g, weight } of roots) {
      g.rotation.z = motion * weight;
      g.rotation.x = 0.56 * motion * weight;
    }
  };
}
