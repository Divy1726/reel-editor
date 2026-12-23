import * as T from "three";
import { applyPrint } from "./shirtPrint.js";
export function dressFormal(k, body, c) {
  const { mesh, box, curve } = k;
  const { jacket, shirt, trim, cut } = c;
  const plain = ["shirt", "polo"].includes(cut),
    zip = cut === "zip",
    long = cut === "coat";
  const full = c.portrait === "sweep",
    w = full ? 0.388 : 0.347;
  const floor = long ? 0.717 : 0.806;
  const shoulder = new T.SphereGeometry(1, 16, 10);
  for (const sign of [-1, 1])
    mesh(body, shoulder, jacket, sign * 0.314, 1.44, 0).scale.set(
      0.139,
      0.117,
      0.147,
    );
  const collar = k.drum(body, zip ? jacket : shirt, 0, 1.584, 0, 0.176, 0.09);
  collar.scale.z *= 1.08;
  const radius = full ? 0.284 : 0.253;
  const rings = [
    [floor, w + 0.008, radius - 0.019],
    [floor + 0.02, w + 0.012, radius],
    [1.02, w, radius],
    [1.25, w - 0.012, radius],
    [1.461, w + 0.009, radius - 0.016],
    [1.52, w - 0.018, radius - 0.038],
    [1.584, 0.193, 0.18],
    [1.611, 0.14, 0.143],
  ];
  const pos = [],
    ix = [];
  for (const [y, x, z] of rings) {
    for (let j = 0; j < 40; j++) {
      const i = pos.length / 3,
        t = (j * 2 * Math.PI) / 40;
      pos.push(x * Math.sin(t), y, z * Math.cos(t));
      if (i >= 40) {
        const n = j === 39 ? i - 39 : i + 1;
        ix.push(i - 40, n - 40, i, i, n - 40, n);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const garment = mesh(
    body,
    geo,
    new T.MeshStandardMaterial({
      color: jacket,
      roughness: 0.9,
      side: T.DoubleSide,
    }),
  );
  if (c.print && (long || c.print.area !== "Lower"))
    applyPrint(
      garment,
      garment.material,
      body,
      c.print,
      c.print.area === "Lower" ? 0.81 : 1.235,
      0.42,
    );
  const fabric = new T.Color(jacket);
  const contrast = "#" + fabric.clone().multiplyScalar(1.68).getHexString();
  function panel(col, coords, z) {
    const shape = new T.Shape(coords.map(([x, y]) => new T.Vector2(x, y)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    const points = geo.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i),
        y = points.getY(i);
      points.setZ(
        i,
        points.getZ(i) +
          radius +
          z -
          0.83 * x * x -
          0.56 * Math.max(0, y - 1.46),
      );
    }
    geo.computeVertexNormals();
    return mesh(body, geo, col);
  }
  if (!plain && !zip) {
    panel(
      shirt,
      [
        [-0.139, 1.58],
        [0.139, 1.58],
        [0.138, 1.458],
        [-0.138, 1.458],
      ],
      0.024,
    );
    panel(
      shirt,
      [
        [-0.138, 1.458],
        [0.138, 1.458],
        [0.09, 1.22],
        [0.072, 0.943],
        [-0.072, 0.943],
        [-0.09, 1.22],
      ],
      0.023,
    );
    panel(
      trim,
      [
        [-0.018, 1.46],
        [-0.046, 0.949],
        [0, 0.899],
        [0.046, 0.949],
        [0.018, 1.46],
      ],
      0.036,
    );
    panel(
      trim,
      [
        [-0.041, 1.541],
        [0.041, 1.541],
        [0.019, 1.442],
        [-0.019, 1.442],
      ],
      0.046,
    );
  }
  if (zip) {
    box(body, trim, 0, 1.18, radius, 0.013, 0.671, 0.018);
    box(body, trim, 0, 1.469, radius + 0.021, 0.027, 0.048, 0.018);
  }
  for (const q of [-1, 1]) {
    if (!zip)
      panel(
        plain ? jacket : shirt,
        [
          [0.012 * q, 1.539],
          [0.124 * q, 1.604],
          [0.166 * q, 1.526],
          [0.096 * q, 1.424],
        ],
        0.031,
      );
    if (!plain && !zip) {
      panel(
        contrast,
        [
          [0.149 * q, 1.58],
          [0.295 * q, 1.443],
          [0.221 * q, 1.43],
          [0.271 * q, 1.386],
          [0.078 * q, 1.113],
        ],
        0.029,
      );
      panel(
        jacket,
        [
          [0.155 * q, 1.58],
          [0.263 * q, 1.511],
          [0.288 * q, 1.467],
          [0.176 * q, 1.448],
        ],
        0.031,
      );
      panel(
        contrast,
        [
          [0.19 * q, 0.985],
          [0.316 * q, 0.985],
          [0.316 * q, 0.93],
          [0.19 * q, 0.93],
        ],
        0.004,
      );
    }
    if (!plain)
      curve(
        body,
        contrast,
        0.005,
        [q * 0.096, 1.15, radius],
        [q * 0.087, 1.03, radius + 0.007],
        [q * 0.087, floor + 0.01, radius - 0.009],
      );
  }
  if (!zip)
    for (let j = 0; j < (plain ? 4 : 2); j++) {
      const x = plain ? 0 : 0.102,
        y = plain ? 1.425 - j * 0.113 : 1.112 - j * 0.101;
      box(
        body,
        plain ? "#a7a6a4" : "#111925",
        x,
        y,
        radius + 0.007,
        0.026,
        0.026,
        0.017,
        0.007,
      );
    }
}
// Replace rounded clay limb proxies with stitched tapered sections on the
// same solved shoulder, wrist, knee and ankle transforms.
export function tailorLimbs(arms, legs, short) {
  const leg = new T.CylinderGeometry(0.99, 0.838, 1.73, 16);
  const trouser = new T.CylinderGeometry(0.894, 0.947, 1.81, 16);
  const sleeve = new T.CylinderGeometry(0.85, 0.91, 1.53, 16);
  for (const { thigh, calf, kneeCap } of legs) {
    thigh.geometry = leg;
    calf.geometry = trouser;
    kneeCap.scale.setScalar(0.124);
  }
  for (const { upper, lower } of arms) {
    upper.geometry = sleeve;
    if (!short) lower.geometry = sleeve;
  }
}
