import { clothMotion } from "./rhythm.js";
import { bottomPrint } from "../shirtPrint.js";
import * as T from "three";

// Fit the shell in pelvis space. A bent knee moves forward while the fabric
// below it hangs down, so rotating the entire skirt with the femur won't work.
export function fitSkirt(o, c, waist, depth, hip) {
  const rows = 40,
    sides = 64,
    step = depth / rows;
  const geo = new T.CylinderGeometry(1, 1, 1, sides, rows, true);
  const pos = geo.attributes.position,
    samples = [],
    src = o.geometry.attributes.position;
  for (let i = 0; i < src.count; i++) {
    const y = src.getY(i);
    if (
      y < waist - Math.max(0.69, depth + 0.11) ||
      y > waist + 0.05 ||
      Math.abs(src.getX(i)) > 0.28
    )
      continue;
    samples.push(i);
  }
  const posed = new Float32Array(samples.length * 3),
    clearance = new Float32Array(rows + 1);
  const hem = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.72,
      side: T.DoubleSide,
    }),
  );
  const colors = [],
    cloth = new T.Color(c.shirtTint),
    edge = new T.Color(c.trim);
  for (let i = 0; i < pos.count; i++) {
    const col = i < sides + 1 || i >= rows * (sides + 1) ? edge : cloth;
    colors.push(col.r, col.g, col.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  hem.name = "Tailored hem";
  hem.frustumCulled = false;
  hem.matrixAutoUpdate = false;
  bottomPrint(hem, c, depth);
  o.add(hem);
  const local = new T.Matrix4(),
    p = new T.Vector3(),
    inv = new T.Matrix4();
  const bounds = Array.from({ length: 4 }, () => new Float32Array(rows + 1));
  const [right, left, front, back] = bounds;
  const knees = o.skeleton.bones.filter((b) =>
    [c.bones.leftLowerLeg, c.bones.rightLowerLeg].includes(b.name),
  );
  const around = Array.from({ length: sides + 1 }, (_, j) => {
    const a = (2 * Math.PI * j) / sides;
    const arc = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.68);
    return [arc(Math.sin(a)), arc(Math.cos(a)), Math.sin(14 * a)];
  });
  const simulate = clothMotion(depth);
  return (tSeconds = 0, shot = {}) => {
    const sk = o.skeleton;
    hem.matrix
      .copy(o.matrixWorld)
      .invert()
      .multiply(sk.bones[hip].matrixWorld)
      .multiply(sk.boneInverses[hip])
      .multiply(o.bindMatrix);
    hem.matrixWorldNeedsUpdate = true;
    inv.copy(hem.matrix).invert();
    let bend = 0;
    for (const knee of knees)
      bend = Math.max(
        bend,
        T.MathUtils.smoothstep(
          knee
            .getWorldPosition(p)
            .applyMatrix4(local.copy(o.matrixWorld).invert())
            .applyMatrix4(inv).z,
          0.29,
          0.44,
        ),
      );
    const clothOffset = simulate(shot, tSeconds, bend);
    for (const b of bounds) b.fill(0.01);
    let nSample = 0;
    for (const i of samples) {
      o.applyBoneTransform(i, p.fromBufferAttribute(src, i)).applyMatrix4(inv);
      p.toArray(posed, 3 * nSample++);
      const row = Math.round((waist - p.y) / step);
      if (row < -2 || row > rows + 2) continue;
      for (let k = Math.max(0, row - 1); k <= Math.min(rows, row + 1); k++) {
        right[k] = Math.max(right[k], p.x);
        left[k] = Math.max(left[k], -p.x);
        front[k] = Math.max(front[k], p.z);
        back[k] = Math.max(back[k], -p.z);
      }
    }
    // Limit slope on the way down to bridge the leg gap and clear the shins.
    for (const b of bounds) {
      for (let i = 1; i <= rows; i++)
        b[i] = Math.max(b[i], b[i - 1] - step * (b === front ? 0.14 : 0.11));
      for (let i = rows - 1; i >= 0; i--)
        b[i] = Math.max(b[i], b[i + 1] - step * (b === front ? 1.4 : 0.82));
    }
    for (const b of bounds) {
      for (let pass = 0; pass < 4; pass++) {
        let prev = b[0];
        for (let i = 1; i < rows; i++) {
          const val = b[i];
          b[i] = (prev + val * 2 + b[i + 1]) / 4;
          prev = val;
        }
      }
    }
    // A bounding box alone misses the corners of a bent thigh. Project the
    // actual skin samples against our rounded cross section before adding folds.
    clearance.fill(0);
    for (let n = 0; n < samples.length; n++) {
      const x = posed[3 * n],
        z = posed[3 * n + 2],
        row = Math.round((waist - posed[3 * n + 1]) / step);
      if (row < 0 || row > rows + 1) continue;
      const k = Math.min(rows, row);
      const rx = (x > 0 ? right : left)[k],
        rz = (front[k] + back[k]) * 0.5;
      const dz = Math.abs(z - (front[k] - back[k]) * 0.5);
      const f = Math.cbrt((Math.abs(x) / rx) ** 3 + (dz / rz) ** 3);
      const delta = Math.min(0.058, Math.max(0, f - 1) * Math.max(rx, rz));
      if (delta > clearance[k]) clearance[k] = delta;
    }
    for (let i = 1; i <= rows; i++)
      clearance[i] = Math.max(clearance[i], clearance[i - 1] - step * 0.32);
    for (let i = rows - 1; i >= 0; i--)
      clearance[i] = Math.max(clearance[i], clearance[i + 1] - step * 0.32);
    for (let pass = 0; pass < 5; pass++) {
      let prev = clearance[0];
      for (let i = 1; i < rows; i++) {
        const v = clearance[i];
        clearance[i] = (prev + 2 * v + clearance[i + 1]) * 0.25;
        prev = v;
      }
    }
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const ease = T.MathUtils.smoothstep(t, 0, 0.42);
      const pad = 0.005 + clearance[i] + ease * 0.018 + 0.009 * t * t;
      const f = front[i],
        b = back[i];
      for (let j = 0; j <= sides; j++) {
        const [x, z, fold] = around[j];
        const displacement = clothOffset(i, j);
        const ripple = fold * t * (0.006 + 0.18 * displacement) + displacement;
        const rise = depth < 0.4 ? 0.01 * bend * t * Math.max(0, z) : 0;
        pos.setXYZ(
          i * (sides + 1) + j,
          x * ((x > 0 ? right : left)[i] + pad + ripple),
          waist -
            step * i +
            rise +
            Math.abs(displacement) * t * 0.28 +
            0.017 * bend * t * t * Math.cos((j * Math.PI) / 16),
          (f - b) * 0.5 +
            z *
              ((f + b) * 0.5 +
                pad +
                ripple +
                Math.max(0, z) * bend * ease * (depth < 0.4 ? 0.065 : 0.039)),
        );
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
