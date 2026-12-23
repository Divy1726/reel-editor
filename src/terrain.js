import { Vector3, Raycaster, Box3, CatmullRomCurve3 } from "three";
// A small optional authoring convention. Only explicitly named geometry is
// sampled. The same set without a floor remains a backdrop.
export function inspectSet(obj) {
  const floors = [],
    walls = [],
    path = [];
  let triangles = 0;
  obj.traverseVisible((o) => {
    const match = /^RF_Path_(\d+)$/i.exec(o.name);
    if (match) path.push({ n: Number(match[1]), o });
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) return;
    if (/^RF_Floor(?:[_.-]|$)/i.test(o.name)) {
      floors.push(o);
      triangles += Math.floor(
        (o.geometry.index?.count || o.geometry.attributes.position.count) / 3,
      );
    } else if (/^RF_Block(?:[_.-]|$)/i.test(o.name)) walls.push(o);
  });
  if (!floors.length) return null;
  if (triangles > 25000 || walls.length > 32 || path.length > 64)
    throw Error(
      "Use up to 25,000 floor triangles, 32 blockers and 64 path points.",
    );
  return {
    floors,
    walls,
    path: path.sort((a, b) => a.n - b.n).map((p) => p.o),
  };
}
export function groundMap({ floors, walls, path }) {
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 32);
  const cache = new Map();
  function sample(x, z) {
    const key = x + ":" + z;
    if (cache.has(key)) return cache.get(key);
    ray.ray.origin.set(x / 20, 16, z / 20);
    const y = ray.intersectObjects(floors, false)[0]?.point.y;
    if (cache.size >= 4096) cache.clear();
    cache.set(key, y ?? 0);
    return y ?? 0;
  }
  function height(x, z) {
    const a = Math.floor(x * 20),
      b = Math.floor(z * 20),
      dx = x * 20 - a,
      dz = z * 20 - b;
    return (
      (sample(a, b) * (1 - dx) + sample(a + 1, b) * dx) * (1 - dz) +
      (sample(a, b + 1) * (1 - dx) + sample(a + 1, b + 1) * dx) * dz
    );
  }
  const blocks = walls.flatMap((o) => {
    const box = new Box3().setFromObject(o),
      center = box.getCenter(new Vector3()),
      size = box.getSize(new Vector3());
    return size.x > 0 && size.z > 0
      ? [
          {
            x: center.x,
            z: center.z,
            width: Math.hypot(size.x, size.z) / Math.SQRT2,
          },
        ]
      : [];
  });
  const points = path.map((o) => {
    const p = o.getWorldPosition(new Vector3());
    p.y = 0;
    return p;
  });
  const curve = points.length > 1 ? new CatmullRomCurve3(points) : null;
  const length = curve?.getLength() || 0;
  const route =
    length > 0.1
      ? (d) => {
          const t = Math.min(1, Math.max(0, 0.5 + d / length));
          const p = curve.getPointAt(t),
            v = curve.getTangentAt(t);
          return { x: p.x, z: p.z, heading: Math.atan2(v.x, v.z) };
        }
      : null;
  return { height, blocks, route, length };
}
