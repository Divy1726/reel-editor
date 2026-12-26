// Mesh coordinates in bind-world pixels. UVs refer to the approved texture.
// Only prepared, non-overlapping artwork should supply a mesh.
const finite = (a, n) =>
  Array.isArray(a) && a.length === n && a.every(Number.isFinite);
export function validateSkin(mesh, ids) {
  const n = mesh?.xy?.length / 2;
  if (
    !Number.isInteger(n) ||
    n < 3 ||
    n > 8192 ||
    !finite(mesh.xy, 2 * n) ||
    !finite(mesh.uv, 2 * n) ||
    mesh.uv.some((v) => v < 0 || v > 1)
  )
    throw Error("mesh: invalid xy/uv");
  if (!Array.isArray(mesh.weights) || mesh.weights.length !== n)
    throw Error("mesh: missing weights");
  for (const row of mesh.weights) {
    if (!Array.isArray(row) || !row.length || row.length > 4)
      throw Error("mesh: require 1-4 influences");
    const seen = new Set();
    let sum = 0;
    for (const pair of row) {
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        !ids.has(pair[0]) ||
        seen.has(pair[0]) ||
        !Number.isFinite(pair[1]) ||
        pair[1] <= 0
      )
        throw Error("mesh: invalid influence");
      seen.add(pair[0]);
      sum += pair[1];
    }
    if (Math.abs(sum - 1) > 0.00001)
      throw Error("mesh: weights must sum to one");
  }
  const tri = mesh.triangles;
  if (
    !Array.isArray(tri) ||
    !tri.length ||
    tri.length % 3 ||
    tri.length > 49152 ||
    tri.some((i) => !Number.isInteger(i) || i < 0 || i >= n)
  )
    throw Error("mesh: invalid triangles");
  const used = new Set(tri);
  if (used.size !== n) throw Error("mesh: unused vertices");
  for (let i = 0; i < tri.length; i += 3) {
    const a = 2 * tri[i],
      b = 2 * tri[i + 1],
      c = 2 * tri[i + 2];
    for (const v of [mesh.xy, mesh.uv])
      if (
        Math.abs(
          (v[b] - v[a]) * (v[c + 1] - v[a + 1]) -
            (v[b + 1] - v[a + 1]) * (v[c] - v[a]),
        ) < 1e-10
      )
        throw Error("mesh: degenerate triangle");
  }
  const morphs = Object.entries(mesh.morphs ?? {});
  if (morphs.length > 32 || morphs.some(([id, v]) => !id || !finite(v, 2 * n)))
    throw Error("mesh: invalid corrective deltas");
}
function inverse([a, b, c, d, x, y]) {
  const det = a * d - b * c;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-9)
    throw Error("mesh: singular transform");
  return [
    d / det,
    -b / det,
    -c / det,
    a / det,
    (c * y - d * x) / det,
    (b * x - a * y) / det,
  ];
}
export function bindSkin(mesh, bind, owner) {
  validateSkin(mesh, new Set(Object.keys(bind)));
  const rows = mesh.weights.map((row) =>
    row.map(([id, w]) => ({ id, w, inv: inverse(bind[id]) })),
  );
  const out = new Float32Array(mesh.xy.length),
    morphs = Object.entries(mesh.morphs ?? {});
  return (world, gains = {}) => {
    const t = inverse(world[owner]);
    for (let i = 0; i < rows.length; i++) {
      let x = mesh.xy[2 * i],
        y = mesh.xy[2 * i + 1],
        X = 0,
        Y = 0;
      for (const [key, v] of morphs) {
        const k = Number.isFinite(gains[key])
          ? Math.max(-1, Math.min(1, gains[key]))
          : 0;
        x += k * v[2 * i];
        y += k * v[2 * i + 1];
      }
      for (const { id, w, inv: m } of rows[i]) {
        const u = m[0] * x + m[2] * y + m[4],
          v = m[1] * x + m[3] * y + m[5],
          a = world[id];
        X += w * (a[0] * u + a[2] * v + a[4]);
        Y += w * (a[1] * u + a[3] * v + a[5]);
      }
      out[2 * i] = t[0] * X + t[2] * Y + t[4];
      out[2 * i + 1] = t[1] * X + t[3] * Y + t[5];
      if (!Number.isFinite(out[2 * i] + out[2 * i + 1]))
        throw Error("mesh: non-finite result");
    }
    return out;
  };
}
export function rigCoverage(spec) {
  const parts = spec.rig?.parts ?? [];
  return {
    weighted: parts.filter((p) => p.mesh).map((p) => p.id),
    rigid: parts.filter((p) => !p.mesh).map((p) => p.id),
    visemes: spec.rig?.variantSets?.mouth ?? [],
    warnings: spec._warnings || [],
    views: Object.keys(spec.views ?? {}),
    approval: spec.approval || "unreviewed",
  };
}
