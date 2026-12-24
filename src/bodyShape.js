import { Matrix4, Vector3, Float32BufferAttribute } from "three";
export const shapeFields = {
  shoulders: "Shoulder width",
  chest: "Chest",
  waist: "Waist",
  hips: "Hip width",
  seat: "Seat depth",
};
export const presets = {
  Original: { shoulders: 0, chest: 0, waist: 0, hips: 0, seat: 0 },
  Natural: { shoulders: -12, chest: 56, waist: -42, hips: 54, seat: 55 },
  Defined: { shoulders: 10, chest: 82, waist: -55, hips: 70, seat: 74 },
  Athletic: { shoulders: 60, chest: 28, waist: -16, hips: 12, seat: 22 },
};
export function shapeFor(c, setting = c?.bodyShape) {
  const source =
    setting ||
    (["girl", "nia", "mira"].includes(c?.id) ||
    (c?.installed && /^(Avaturn|Brunette( T)?|VRoid)$/i.test(c.name))
      ? presets.Natural
      : presets.Original);
  return Object.fromEntries(
    Object.keys(shapeFields).map((k) => [
      k,
      Number.isFinite(source[k]) ? Math.max(-100, Math.min(100, source[k])) : 0,
    ]),
  );
}
const peak = (y, center, span) => {
  const t = Math.min(1, Math.abs(y - center) / span);
  return 1 - t * t * (3 - 2 * t);
};
export function profile(y, shape, clay) {
  const shoulder =
    (peak(y, clay ? 1.49 : 2.12, clay ? 0.19 : 0.2) * shape.shoulders) / 100;
  const chest =
    (peak(y, clay ? 1.32 : 1.94, clay ? 0.22 : 0.24) * shape.chest) / 100;
  const waist =
    (peak(y, clay ? 1.08 : 1.68, clay ? 0.21 : 0.22) * shape.waist) / 100;
  const hips = peak(y, clay ? 0.865 : 1.37, clay ? 0.24 : 0.31);
  return {
    width:
      1 +
      0.14 * shoulder +
      0.09 * chest +
      0.21 * waist +
      (0.23 * hips * shape.hips) / 100,
    front: 1 + 0.41 * chest + 0.14 * waist + (0.04 * hips * shape.hips) / 100,
    back: 1 + 0.08 * shoulder + 0.13 * waist + (0.4 * hips * shape.seat) / 100,
  };
}
// Additional volume at the high end of the adult rigs' sliders. Work in
// authored metres, after the skeleton-relative fit, without moving joints.
export function volumeFit(x, y, z, shape, brunette) {
  const high = (amount, base) =>
    Math.max(0, Math.min(1, (amount - base) / (100 - base)));
  const chest = high(shape.chest, 56),
    hips = high(shape.hips, 54),
    seat = high(shape.seat, 55);
  const a = Math.abs(x);
  const bell = (t) => Math.exp(-t * t);
  if (y > 1.185 && chest && a < 0.225 && z > 0) {
    const center = brunette ? 1.335 : 1.367;
    const support =
      chest *
      peak(Math.max(0, Math.abs(y - center) - 0.024), 0, 0.126) *
      peak(Math.max(0, a - 0.137), 0, 0.088) *
      peak(Math.max(0, 0.103 - z), 0, 0.103);
    const cup = bell((a - (brunette ? 0.067 : 0.078)) / 0.069);
    const width = 1 + 0.235 * support;
    return [
      x * width,
      y + (y - center) * 0.24 * support,
      z +
        support *
          (0.012 * cup +
            0.006 -
            0.004 * bell(a / 0.025) +
            0.012 * cup * bell((y - center + 0.057) / 0.037)),
    ];
  }
  if (y < 1.18 && (hips || seat)) {
    const h = brunette ? 0.966 : 0.954;
    const flank = peak(Math.max(0, Math.abs(y - h) - 0.014), 0, 0.196);
    const rear = peak(Math.max(z + 0.075, 0), 0, 0.075);
    const curve = bell((a - 0.094) / 0.089);
    return [
      x * (1 + flank * (0.059 * hips + 0.019 * seat * rear)),
      y + 0.014 * seat * rear * flank,
      z -
        seat * rear * flank * (0.012 + 0.029 * curve - 0.007 * bell(a / 0.031)),
    ];
  }
  return [x, y, z];
}
export const contours = {
  shoulders: 0,
  chest: 100,
  waist: -46,
  hips: 95,
  seat: 100,
};
// Deform torso and garment together in rest space. Keep animation keys,
// joints and the user's original mesh bytes unchanged.
export function fitBody(root, model, c, clay = false) {
  const shape = shapeFor(c);
  if (!Object.values(shape).some(Boolean)) return;
  model.updateWorldMatrix(true, true);
  const inverse = new Matrix4().copy(root.matrixWorld).invert();
  const pos = new Vector3();
  const anchor = (name) => {
    const node = c.bones?.[name] && model.getObjectByName(c.bones[name]);
    return node?.getWorldPosition(new Vector3()).applyMatrix4(inverse);
  };
  const pelvis = anchor("hips"),
    neck = anchor("neck") || anchor("head");
  const span = neck && pelvis ? neck.y - pelvis.y : 0;
  const relative = !clay && span > 0.15 && span < 1.65;
  const centerX = relative ? pelvis.x : 0;
  const shared = new Map();
  if (!clay)
    model.traverse((o) => {
      if (o.isMesh) shared.set(o.geometry, (shared.get(o.geometry) || 0) + 1);
    });
  function fit(mesh) {
    if (!mesh.isMesh || !mesh.visible) return;
    if (!clay && !mesh.isSkinnedMesh) return;
    const enhanced =
      !clay &&
      !c.bottom &&
      c.installed &&
      /^(Avaturn|Brunette( T)?)$/.test(c.name) &&
      (mesh.material?.userData?.cleanTop ||
        mesh.material?.userData?.cleanPants);
    const src = mesh.geometry,
      attr = src.attributes.position;
    if (!attr || !attr.count) return;
    const mat = new Matrix4().multiplyMatrices(inverse, mesh.matrixWorld),
      rev = mat.clone().invert();
    const influences = mesh.skeleton?.bones.map((b) =>
      /forearm|hand|finger|wrist|neck|head|hair|eye|armtwist|lowerarm|shoulder|bip_[lr]_arm|upperarm/i.test(
        b.name,
      )
        ? 0
        : 1,
    );
    const { skinIndex: idx, skinWeight: wt } = src.attributes;
    // Quantized GLBs may put the decode transform into the skin's inverse
    // bind matrices. Evaluate in posed space, then invert to float positions.
    const quantized = mesh.isSkinnedMesh && attr.normalized;
    const matrices =
      quantized &&
      mesh.skeleton.bones.map((b, k) =>
        mat
          .clone()
          .multiply(mesh.bindMatrixInverse)
          .multiply(b.matrixWorld)
          .multiply(mesh.skeleton.boneInverses[k])
          .multiply(mesh.bindMatrix),
      );
    let dst;
    for (let i = 0; i < attr.count; i++) {
      if (matrices) {
        mat.elements.fill(0);
        for (let j = 0; j < 4; j++) {
          const w = wt.getComponent(i, j);
          if (w === 0) continue;
          const elements = matrices[idx.getComponent(i, j)].elements;
          for (let k = 0; k < 16; k++) mat.elements[k] += elements[k] * w;
        }
        if (Math.abs(mat.determinant()) < 1e-12) continue;
        rev.copy(mat).invert();
      }
      pos.fromBufferAttribute(attr, i).applyMatrix4(mat);
      const y = relative ? 1.42 + ((pos.y - pelvis.y) * 0.82) / span : pos.y;
      if (y < (clay ? 0.6 : 1.04) || y > (clay ? 1.66 : 2.32)) continue;
      pos.x -= centerX;
      let weight = 1;
      if (influences && idx && wt) {
        weight = 0;
        for (let j = 0; j < 4; j++)
          weight +=
            (influences[idx.getComponent(i, j)] ?? 0) * wt.getComponent(i, j);
        if (weight < 0.001) continue;
      }
      const limit = clay ? 0.56 : 0.44;
      if (Math.abs(pos.x) > limit || Math.abs(pos.z) > 0.5) continue;
      weight *= Math.min(1, (limit - Math.abs(pos.x)) / 0.12);
      const f = profile(y, shape, clay);
      pos.x *= 1 + (f.width - 1) * weight;
      pos.z *= 1 + ((pos.z > 0 ? f.front : f.back) - 1) * weight;
      pos.x += centerX;
      pos.applyMatrix4(rev);
      if (!dst) {
        dst = shared.get(src) === 1 ? src : src.clone();
        if (quantized) {
          const floats = new Float32BufferAttribute(
            new Float32Array(attr.count * 3),
            3,
          );
          for (let j = 0; j < attr.count; j++)
            floats.setXYZ(j, attr.getX(j), attr.getY(j), attr.getZ(j));
          dst.setAttribute("position", floats);
        }
      }
      if (enhanced)
        pos.fromArray(
          volumeFit(pos.x, pos.y, pos.z, shape, c.name !== "Avaturn"),
        );
      dst.attributes.position.setXYZ(i, pos.x, pos.y, pos.z);
    }
    if (dst) {
      dst.attributes.position.needsUpdate = true;
      if (!quantized) dst.computeVertexNormals();
      dst.computeBoundingBox();
      dst.computeBoundingSphere();
      mesh.geometry = dst;
      if (mesh.isSkinnedMesh) {
        mesh.boundingBox = null;
        mesh.boundingSphere = null;
      }
    }
  }
  if (clay) {
    for (const child of model.children)
      if (
        child.isMesh &&
        (child.position.y > 0.35 ||
          child.geometry.type === "BufferGeometry" ||
          child.geometry.type === "TubeGeometry")
      )
        fit(child);
  } else model.traverseVisible(fit);
}
