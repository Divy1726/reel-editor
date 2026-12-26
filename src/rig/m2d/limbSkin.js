import { bindSkin } from "./skin.js";

// Two bone strip in joint space. End rings stay rigid for prop and shoe anchors.
// Each ring has two boundary vertices. Use the shared skin evaluator, then
// rasterize connected spans in one path to avoid internal antialiasing seams.
const identity = [1, 0, 0, 1, 0, 0];
const rest = { root: identity, proximal: identity, distal: identity };
const stations = [
  -1, -0.62, -0.34, -0.21, -0.12, -0.055, 0, 0.055, 0.12, 0.21, 0.34, 0.49,
  0.65, 0.82, 1,
];
function build() {
  const xy = [],
    uv = [],
    triangles = [],
    weights = [],
    flex = [],
    muscle = [],
    taper = [];
  for (const t of stations) {
    const i = xy.length / 2;
    const u = Math.min(1, Math.max(0, 0.5 + t / 0.58));
    const w = u * u * (3 - 2 * u);
    for (const sign of [-1, 1]) {
      xy.push(t, sign);
      uv.push((t + 1) / 2, (1 + sign) / 2);
      weights.push(
        [
          ["proximal", 1 - w],
          ["distal", w],
        ].filter((pair) => pair[1] > 0),
      );
      flex.push(0, sign * 4 * w * (1 - w) * 0.27);
      muscle.push(0, sign * Math.sin(Math.max(0, t) * Math.PI) * 0.85);
      taper.push(0, sign * Math.max(0, t) ** 2);
    }
    if (i) triangles.push(i - 2, i - 1, i, i, i - 1, i + 1);
  }
  return bindSkin(
    { xy, uv, triangles, weights, morphs: { flex, muscle, taper } },
    rest,
    "root",
  );
}
const solve = build();
function bone(x, y, r, ex, ey) {
  const k = r / (Math.hypot(x, y) || 1);
  return [x, y, -y * k, x * k, ex, ey];
}
// Caller owns the returned rings. No retained state between seeks.
export function limbSkin(sx, sy, ex, ey, x, y, r, endRadius, bulge = 0) {
  const a = bone(ex - sx, ey - sy, r, ex, ey),
    b = bone(x - ex, y - ey, r, ex, ey);
  const cos = (a[2] * b[2] + a[3] * b[3]) / (r * r);
  const flex = Math.max(0, Math.min(1, (1 - cos) * 0.65));
  const v = solve(
    { root: identity, proximal: a, distal: b },
    { flex, muscle: bulge / (r * 0.85), taper: endRadius / r - 1 },
  );
  const rings = [];
  for (let i = 0; i < v.length; i += 4) {
    // Recover volume at acute folds where projected normals cancel.
    const span = 0.5 * Math.hypot(v[i] - v[i + 2], v[i + 1] - v[i + 3]);
    const floor =
      r * (1 - 0.15 * flex) * (1 - Math.max(0, stations[i / 4]) ** 2);
    rings.push([
      (v[i] + v[i + 2]) * 0.5,
      (v[i + 1] + v[i + 3]) * 0.5,
      Math.max(floor, span),
    ]);
  }
  rings[0] = [sx, sy, r];
  rings[rings.length - 1] = [x, y, endRadius];
  return rings;
}
export function fillStrip(
  ctx,
  rings,
  color,
  pad = 0,
  offset = 0,
  flatEnd = false,
) {
  ctx.beginPath();
  let prev;
  for (const ring of rings) {
    const [x, y, size] = ring;
    const radius = Math.max(0.001, size + pad),
      cy = y + offset;
    if (prev) {
      const [px, py, pr] = prev;
      const dx = x - px,
        dy = cy - py,
        k = 1 / (Math.hypot(dx, dy) || 1);
      const nx = -dy * k,
        ny = dx * k;
      ctx.moveTo(px - nx * pr, py - ny * pr);
      ctx.lineTo(x - nx * radius, cy - ny * radius);
      ctx.lineTo(x + nx * radius, cy + ny * radius);
      ctx.lineTo(px + nx * pr, py + ny * pr);
      ctx.closePath();
    }
    if (
      (!flatEnd || ring !== rings.at(-1)) &&
      (!flatEnd || rings.length < 3 || ring !== rings.at(-2))
    ) {
      ctx.moveTo(x + radius, cy);
      ctx.arc(x, cy, radius, 0, Math.PI * 2);
    }
    prev = [x, cy, radius];
  }
  ctx.fillStyle = color;
  ctx.fill();
}
