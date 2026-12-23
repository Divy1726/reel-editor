import { objects } from "./directorObjects.js";
const clamp = (x, min, max, fallback) =>
  Number.isFinite(+x) ? Math.max(min, Math.min(max, +x)) : fallback;
export function layout(items) {
  return (Array.isArray(items) ? items : [])
    .slice(0, 8)
    .filter((p) => p && Object.hasOwn(objects, p.kind))
    .map((p) => {
      const scale = clamp(p.scale, 0.4, 1.6, 1);
      const [name, width] = objects[p.kind];
      return {
        kind: p.kind,
        name,
        x: clamp(p.x, -6, 6, 0),
        z: clamp(p.z, -5, 1, -1.5),
        yaw: clamp(p.yaw, -180, 180, 0),
        scale,
        width: width * scale,
      };
    });
}
// Clearance in the track's longitudinal / lateral basis. Construct the
// entire path once. A distance table keeps motion tied to the stride clock.
export function lane(items, heading, pair = false) {
  const dx = Math.sin(heading),
    dz = Math.cos(heading);
  const all = items.map((p) => ({
    along: p.x * dx + p.z * dz,
    across: p.z * dx - p.x * dz,
    radius: p.width * 0.71 + (pair ? 1.18 : 0.44),
  }));
  const direct = all.filter((o) => Math.abs(o.across) < o.radius);
  if (!direct.length) return null;
  // A detour can itself strike the next prop. Expand the path's envelope
  // to include adjacent obstacles, then choose the smaller lateral excursion.
  function route(side) {
    const obstacles = direct.slice();
    for (const a of obstacles) {
      for (const b of all) {
        if (obstacles.includes(b) || side * b.across <= 0) continue;
        if (side * (b.across - a.across) > a.radius + b.radius) continue;
        if (
          Math.abs(a.along - b.along) <=
          a.radius + b.radius + Math.max(1.2, a.radius * 1.8)
        )
          obstacles.push(b);
      }
    }
    return {
      obstacles,
      side,
      cost: Math.max(...obstacles.map((o) => o.radius + side * o.across)),
    };
  }
  const left = route(-1),
    right = route(1);
  const { obstacles, side } = left.cost < right.cost ? left : right;
  function sample(d) {
    let shift = 0;
    for (const o of obstacles) {
      const outside = Math.max(0, Math.abs(d - o.along) - o.radius);
      const u = Math.min(1, outside / Math.max(1.2, o.radius * 1.8));
      shift = Math.max(
        shift,
        (o.radius + side * o.across) * (1 - u * u * (3 - 2 * u)),
      );
    }
    return { x: d * dx - shift * dz * side, z: d * dz + shift * dx * side };
  }
  const table = [{ ...sample(-16), arc: 0 }];
  for (let i = 1; i <= 640; i++) {
    const p = sample(-16 + i * 0.05),
      last = table.at(-1);
    table.push({
      ...p,
      arc: last.arc + Math.hypot(p.x - last.x, p.z - last.z),
    });
  }
  const point = (d) => {
    const arc = d + table[320].arc;
    let lo = 0,
      hi = 640;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (table[mid].arc < arc) lo = mid;
      else hi = mid;
    }
    const a = table[lo],
      b = table[hi],
      u = (arc - a.arc) / (b.arc - a.arc);
    return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
  };
  return (d) => {
    const a = point(d - 0.12),
      b = point(d + 0.12);
    return { ...point(d), heading: Math.atan2(b.x - a.x, b.z - a.z) };
  };
}
export function stagePreset(s) {
  return {
    decor: layout(s.decor).map(({ kind, x, z, yaw, scale }) => ({
      kind,
      x,
      z,
      yaw,
      scale,
    })),
    grade: s.grade || "Auto",
    cameraMove: s.cameraMove || "Auto",
    lens: s.lens,
    light: s.light,
    weather: s.weather,
    crowd: s.crowd,
    ambienceLevel: s.ambienceLevel ?? 1,
    soundPan: s.soundPan ?? 0,
  };
}
