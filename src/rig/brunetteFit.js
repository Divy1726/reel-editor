import * as T from "three";
import { eveningUV, fittedDepth } from "./eveningTexture.js";

// Add one midpoint per shared edge before fitting the low-poly top. Blend bone
// weights by joint ID, since adjacent vertices don't share the same slots.
export function refineTop(g) {
  if (!g.index) return g;
  const { position: p, skinIndex: ids, skinWeight: weights } = g.attributes;
  const unpack = (a) =>
    Array.from({ length: a.count * a.itemSize }, (_, i) =>
      a.getComponent(Math.floor(i / a.itemSize), i % a.itemSize),
    );
  const points = unpack(p),
    bones = unpack(ids),
    values = unpack(weights);
  const edges = new Map(),
    faces = [];
  function mid(i, j) {
    const key = Math.min(i, j) * p.count + Math.max(i, j);
    if (edges.has(key)) return edges.get(key);
    const n = points.length / 3;
    for (let k = 0; k < 3; k++)
      points.push((p.getComponent(i, k) + p.getComponent(j, k)) / 2);
    const mix = new Map();
    for (const x of [i, j])
      for (let k = 0; k < 4; k++) {
        const bone = ids.getComponent(x, k);
        mix.set(bone, (mix.get(bone) || 0) + weights.getComponent(x, k));
      }
    const top = [...mix].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = top.reduce((s, v) => s + v[1], 0) || 1;
    for (let k = 0; k < 4; k++) {
      bones.push(top[k]?.[0] ?? 0);
      values.push((top[k]?.[1] ?? 0) / total);
    }
    edges.set(key, n);
    return n;
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const a = g.index.getX(i),
      b = g.index.getX(i + 1),
      c = g.index.getX(i + 2);
    const ab = mid(a, b),
      bc = mid(b, c),
      ca = mid(c, a);
    faces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const out = new T.BufferGeometry();
  out.setIndex(faces);
  out.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  out.setAttribute("skinIndex", new T.Uint16BufferAttribute(bones, 4));
  out.setAttribute("skinWeight", new T.Float32BufferAttribute(values, 4));
  return out;
}
const smooth = T.MathUtils.smoothstep;
export function brunetteFit(x, y, z, chest, lower) {
  const a = Math.abs(x);
  if (lower) {
    // Align the high waistband and keep the brief panel over the leg split.
    const panelY = y + 0.018 * smooth(y, 0.84, 1.13);
    return [x, y, z, ...eveningUV(x, panelY, z - 0.023)];
  }
  if (a > 0.154 && y < 1.422 && z < 0.05) {
    // Collapse the rolled sleeve onto the forearm, tapering to the wrist.
    const t = smooth(a, 0.17, 0.25);
    const center = 0.328 - (y - 1.155) * 0.73;
    const dz = z + 0.022,
      dx = (a - center) * 0.81;
    const r = Math.hypot(dx, dz) || 1;
    const shrink =
      1 + t * (Math.min(1.25, (0.034 + 0.005 * smooth(y, 1.19, 1.29)) / r) - 1);
    return [
      Math.sign(x) * (center + (a - center) * shrink),
      y,
      dz * shrink - 0.022,
      x > 0 ? 0.95 : 0.05,
      0.924,
    ];
  }
  // Rest-pose chest and shoulder landmarks differ from the one-piece panel.
  const h = y + 0.033 * smooth(y, 1.16, 1.31) + 0.033 * smooth(y, 1.355, 1.47);
  const width = 1.12 - (0.06 * chest) / 100;
  const depth = fittedDepth(x * width, h, z, chest);
  const w =
    smooth(y, 1.19, 1.285) *
    (1 - smooth(y, 1.391, 1.453)) *
    (1 - smooth(a, 0.089, 0.139)) *
    smooth(z, 0.045, 0.1);
  return [
    x,
    y,
    z + w * (depth - z),
    ...eveningUV(x * width, h, z + 0.045 * smooth(y, 1.32, 1.385) - 0.012),
  ];
}
