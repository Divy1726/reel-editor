import * as T from "three";

import {
  designFor,
  faceProfile,
  expressionAt,
  hairMotion,
} from "./rig/design.js";
import { flowingHair } from "./rig/hair.js";
const { sin, cos, PI } = Math;
// Sculpt a single continuous cheek, jaw and chin surface. Features sit along
// that surface, including the dynamic contour of the lips.
export function sculpt(k, head, c, s, mood) {
  const { ball, group, curve, ring, mesh, random } = k;
  const { skin, hair } = c,
    girl = s.side === "Girl",
    gold = "#e1a557";
  const [rise, slope, lid, smile, , jaw] = mood;
  const design = designFor(c);
  const size = 1 + design.eyes * 0.0013 - design.age * 0.0012;
  const sections = faceProfile(
    [
      [-0.54, 0.02, 0.025],
      [-0.515, 0.132, 0.16],
      [-0.449, 0.248, 0.282],
      [-0.338, 0.345, 0.367],
      [-0.203, 0.417, 0.418],
      [-0.05, 0.452, 0.444],
      [0.116, 0.464, 0.445],
      [0.273, 0.436, 0.395],
      [0.419, 0.342, 0.302],
      [0.51, 0.22, 0.184],
      [0.54, 0, 0],
    ],
    design,
  );
  const geo = new T.SphereGeometry(1, 56, 40),
    pos = geo.attributes.position;
  const shape = new T.CatmullRomCurve3(
    sections.map(([y, r, z]) => new T.Vector3(r, y, z)),
  );
  for (let j = 0; j <= 40; j++) {
    const { x, y, z } = shape.getPoint(1 - j / 40);
    for (let i = 0; i <= 56; i++) {
      const a = (2 * PI * i) / 56;
      pos.setXYZ(j * 57 + i, -x * cos(a), y, z * sin(a));
    }
  }
  geo.computeVertexNormals();
  mesh(head, geo, skin);
  const eyes = [];
  const gloss = new T.MeshStandardMaterial({
    color: "#26130e",
    roughness: 0.24,
  });
  for (const q of [-1, 1]) {
    const x = (n) => q * n;
    const ear = group(head, x(0.458), -0.062, 0.004);
    ear.rotation.z = -q * 0.29;
    ball(ear, skin, 0, 0, 0, 0.112, 0.155, 0.088);
    ball(
      ear,
      girl ? "#ad563e" : "#99452b",
      x(0.019),
      -0.009,
      0.063,
      0.067,
      0.084,
      0.027,
    );
    ball(ear, skin, x(0.003), -0.023, 0.08, 0.039, 0.041, 0.018);
    ring(
      head,
      girl ? gold : "#d1c7b6",
      x(0.496),
      -0.191,
      0.055,
      girl ? 0.083 : 0.052,
      0.012,
    ).rotation.y = 0.579 * q;
    const eye = group(head, x(0.167), 0.031, 0.4);
    ball(eye, "#a85a39", 0, 0.003, -0.011, 0.151, 0.16, 0.111);
    ball(eye, "#fff5dd", 0, 0, 0.002, 0.14, 0.145, 0.118);
    const pivot = group(eye, 0, 0, -0.006);
    ball(pivot, gloss, 0, 0, 0.11, 0.069, 0.072, 0.026);
    ball(pivot, "#130c0f", 0, 0, 0.126, 0.048, 0.052, 0.015);
    ball(pivot, "!#fff8e7", -0.021, 0.025, 0.14, 0.014);
    ball(pivot, "!#ecc7a5", 0.023, -0.021, 0.14, 0.006);
    const lashes = curve(
      eye,
      hair,
      girl ? 0.012 : 0.006,
      [-x(0.09), 0.109, 0.039],
      [x(0.022), 0.145, 0.03],
      [x(0.122), 0.073, 0.026],
      [x(girl ? 0.16 : 0.134), girl ? 0.096 : 0.045, 0.021],
    );
    const closed = curve(
      head,
      hair,
      0.009,
      [x(0.06), 0.033, 0.449],
      [x(0.164), 0.006, 0.429],
      [x(0.279), 0.035, 0.371],
    );
    const brow = group(head, x(0.169), 0.229, 0.392);
    const points = [
      [-x(0.102), 0.001, 0.013],
      [-x(0.017), 0.024, -0.004],
      [x(0.055), 0.025, -0.03],
      [x(0.11), 0.002, -0.066],
    ];
    curve(brow, hair, girl ? 0.019 : 0.034, ...points);
    for (const p of [points[0], points.at(-1)])
      ball(brow, hair, ...p, girl ? 0.019 : 0.034);
    lashes.visible = girl;
    eyes.push({ q, eye, pivot, brow, closed });
    if (girl)
      for (let i = 0; i < 5; i++) {
        const h = 0.23 + random() * 0.106;
        ball(
          head,
          "#a95639",
          x(h),
          -0.107 + random() * 0.038,
          Math.sqrt(0.436 ** 2 - h * h) + 0.004,
          0.008,
        );
      }
  }
  ball(head, skin, 0, -0.046, 0.439, 0.077, 0.127, 0.079);
  ball(
    head,
    skin,
    0,
    -0.11,
    0.488,
    girl ? 0.087 : 0.119,
    girl ? 0.074 : 0.101,
    girl ? 0.097 : 0.121,
  );
  if (c.stubble) {
    const geo = new T.SphereGeometry(1, 6, 5);
    const dots = new T.InstancedMesh(
      geo,
      new T.MeshStandardMaterial({ color: "#613123" }),
      195,
    );
    const tmp = new T.Object3D();
    let index = 0;
    const bristle = (x, y, z) => {
      tmp.position.set(x, y, z);
      tmp.scale.set(0.005, 0.009, 0.005).multiplyScalar(0.78 + 0.38 * random());
      tmp.rotation.z = (random() - 0.5) * 0.75;
      tmp.updateMatrix();
      dots.setMatrixAt(index++, tmp.matrix);
    };
    for (let j = 0; j < 5; j++)
      for (let i = -17; i <= 17; i++) {
        const a = i * 0.079 + 0.038 * random();
        const { x, y, z } = shape.getPoint(
          0.105 + j * 0.026 + 0.143 * a * a + 0.019 * random(),
        );
        bristle(x * sin(a), y, z * cos(a));
      }
    for (let i = -10; i < 10; i++)
      bristle(i * 0.018, -0.213 + 0.009 * random(), 0.419 - 0.00042 * i * i);
    head.add(dots);
  }
  let asymmetry = 0;
  const lipShape = (color, front) => {
    const g = new T.PlaneGeometry(1, 1, 22, 1);
    const surface = mesh(
      head,
      g,
      new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.8 }),
    );
    surface.castShadow = false;
    surface.frustumCulled = false;
    return (width, open, offset, curveAmount) => {
      const points = g.attributes.position;
      for (let i = 0; i <= 22; i++) {
        const z = i / 11 - 1,
          round = Math.sqrt(Math.max(0, 1 - z * z));
        const x = width * z,
          y = -0.283 + z * z * curveAmount + z * asymmetry + offset * round;
        for (let j = 0; j < 2; j++) {
          const Y = y + (j ? -0.6 : 0.4) * open * round;
          const section = shape.getPoint(0.3 + (Y + 0.338) / 1.36);
          const Z =
            section.z * Math.sqrt(Math.max(0.01, 1 - (x / section.x) ** 2));
          points.setXYZ(i + j * 23, x, Y, Z + 0.009 + front);
        }
      }
      points.needsUpdate = true;
    };
  };
  const lips = lipShape("#36151a", 0),
    teeth = lipShape("#fff2d5", 0.0035),
    tongue = lipShape("#ce5d59", 0.004);
  ball(head, hair, 0, 0.245, -0.14, 0.516, 0.392, 0.44);
  const pivot = group(head, 0, 0.32, 0);
  const locks = group(pivot, 0, -0.32, 0);
  const strand = (r, ...ps) => {
    curve(locks, hair, r, ...ps);
    for (const p of [ps[0], ps.at(-1)]) ball(locks, hair, ...p, r);
  };
  const flow = flowingHair(k, head, c);
  const braid = k.group(head, 0.415, 0.253, -0.264);
  if (c.style === "swept") {
    ball(head, hair, 0, 0.279, -0.116, 0.479, 0.316, 0.422);
  } else if (c.style === "cap") {
    ball(head, hair, 0, 0.116, -0.148, 0.473, 0.432, 0.388);
    ball(head, c.jacket, 0, 0.318, -0.047, 0.521, 0.353, 0.507);
    ball(head, c.shirt, 0.013, 0.653, -0.058, 0.048, 0.031, 0.049);
    ball(head, "#ed9e35", 0, 0.319, 0.335, 0.511, 0.048, 0.413).rotation.x =
      -0.062;
    ball(head, c.shirt, 0, 0.475, 0.412, 0.085, 0.09, 0.022);
    for (const q of [-1, 1]) {
      ring(head, "#302233", q * 0.183, 0.032, 0.525, 0.159, 0.014);
      curve(
        head,
        "#302233",
        0.014,
        [q * 0.338, 0.056, 0.521],
        [q * 0.443, 0.032, 0.287],
        [q * 0.493, 0.028, 0.015],
      );
      strand(
        0.053,
        [q * 0.423, 0.02, 0.099],
        [q * 0.449, 0.14, 0.084],
        [q * 0.399, 0.259, 0.06],
      );
    }
    curve(
      head,
      "#302233",
      0.016,
      [-0.037, 0.036, 0.521],
      [0, 0.056, 0.534],
      [0.037, 0.036, 0.521],
    );
  } else if (c.style === "fade") {
    ball(head, hair, 0, 0.283, -0.139, 0.497, 0.344, 0.442);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.099,
        h = 0.54 - 0.013 * i * i;
      strand(
        0.09,
        [x, h - 0.16, -0.28],
        [x + 0.022, h + 0.015, -0.06],
        [x - 0.062, h + 0.072, 0.14],
        [x - 0.113, h - 0.006, 0.285],
      );
    }
    for (let i = 0; i < 2; i++)
      curve(
        head,
        skin,
        0.012,
        [0.43, 0.21 + 0.055 * i, 0.135],
        [0.46, 0.23 + 0.055 * i, 0.049],
        [0.47, 0.265 + 0.055 * i, -0.012],
      );
    ball(head, gold, 0.493, -0.073, 0.088, 0.031);
  } else if (c.style === "braid") {
    ball(head, hair, 0, 0.12, -0.208, 0.522, 0.57, 0.378);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const z = 0.29 - i * 0.05;
        strand(
          0.076,
          [-0.114, 0.484 + i * 0.034, z - 0.158],
          [side * 0.225, 0.403 + i * 0.04, z],
          [side * 0.405, 0.204, z - 0.133],
          [side * 0.441, 0.032, -0.028],
        );
      }
      ring(head, gold, side * 0.476, -0.146, 0.049, 0.091, 0.014);
    }
    for (let i = 0; i < 10; i++) {
      const x = 0.415 + 0.069 * Math.cos(i * 2.83);
      ball(
        braid,
        hair,
        x - 0.415,
        -i * 0.103,
        i * 0.049,
        0.147 - i * 0.005,
        0.142,
        0.127,
      );
    }
    ring(braid, gold, 0.041, -0.933, 0.437, 0.075, 0.017).rotation.x = 1.52;
  } else if (c.style === "bob") {
    ball(head, hair, 0, -0.013, -0.245, 0.524, 0.648, 0.357);
    ball(head, hair, 0, 0.339, -0.058, 0.502, 0.291, 0.429);
    for (const q of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = 0.149 - 0.083 * i;
        strand(
          0.091,
          [q * 0.297, 0.392, z],
          [q * 0.441, 0.151, z + 0.047],
          [q * 0.474, -0.12, z + 0.04],
          [q * (0.43 + i * 0.012), -0.408, z + 0.079],
        );
      }
      strand(
        0.069,
        [0.111, 0.419, 0.285],
        [q * 0.203, 0.369, 0.342],
        [q * 0.343, 0.245, 0.289],
        [q * 0.438, 0.102, 0.192],
      );
    }
    for (let i = 0; i < 2; i++)
      curve(
        head,
        i ? gold : c.shirt,
        0.02,
        [-0.459, 0.163 + i * 0.056, 0.224],
        [-0.387, 0.213 + i * 0.06, 0.311],
        [-0.336, 0.237 + i * 0.06, 0.337],
      );
  } else if (["bun", "ponytail"].includes(c.style)) {
    ball(head, hair, 0, -0.043, -0.274, 0.515, 0.621, 0.286);
    if (c.style === "bun") {
      ball(head, hair, 0.133, 0.577, -0.166, 0.27, 0.247, 0.299);
      for (let i = 0; i < 6; i++)
        ball(
          head,
          hair,
          0.13 + 0.165 * sin(i),
          0.591 + 0.052 * sin(i * 2),
          -0.164 + 0.153 * cos(i),
          0.132,
          0.199,
          0.157,
        );
      ring(head, c.jacket, 0.13, 0.506, -0.156, 0.259, 0.033).rotation.x = 1.37;
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const r = i * 0.056;
        strand(
          0.077,
          [-0.115, 0.449 + r, 0.259 - r],
          [sign * 0.222, 0.375 + r, 0.31 - r],
          [sign * 0.427, 0.19 + r, 0.164 - r],
          [sign * 0.465, 0.013, 0.025 - r],
        );
      }
      strand(
        0.042,
        [sign * 0.389, 0.214, 0.18],
        [sign * 0.408, 0.03, 0.209],
        [sign * 0.377, -0.231, 0.248],
        [sign * 0.453, -0.325, 0.179],
      );
    }
  } else {
    for (const q of [-1, 1])
      strand(
        0.062,
        [q * 0.432, -0.036, 0.133],
        [q * 0.428, 0.227, 0.166],
        [q * 0.254, 0.415, 0.181],
      );
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.129,
        h = 0.473 - 0.022 * i * i,
        z = 0.32 - 0.017 * i * i;
      strand(
        0.102,
        [x - 0.072, h + 0.004, z - 0.466],
        [x - 0.117, h + 0.111, z - 0.19],
        [x - 0.01, h + 0.093, z],
        [x + 0.104, h - 0.006, z + 0.022],
        [x + 0.153, h + 0.047, z - 0.054],
      );
    }
    strand(
      0.076,
      [0.15, 0.509, 0.302],
      [0.018, 0.539, 0.402],
      [-0.134, 0.452, 0.423],
      [-0.097, 0.344, 0.45],
    );
    strand(
      0.037,
      [-0.1, 0.366, 0.449],
      [-0.112, 0.309, 0.456],
      [-0.171, 0.303, 0.442],
    );
  }
  return (t, u, level, look, down, accent, rounding, acting) => {
    const elapsed = t + (s.start || 0) + (girl ? 0.33 : 0);
    const motion = hairMotion(s, t, acting, design);
    flow(motion);
    pivot.rotation.z = motion * (c.style === "curly" ? 0.43 : 0.15);
    braid.rotation.z = Math.max(-0.064, motion);
    const face = expressionAt(s, t, u, acting, design);
    asymmetry = face.asymmetry;
    const blink = Math.max(
      acting.blink,
      Math.pow(
        Math.max(0, cos(elapsed * 2.17 + 0.52 * sin(elapsed * 0.89))),
        65,
      ),
    );
    for (const { q, eye, pivot, brow, closed } of eyes) {
      const close = q > 0 ? Math.max(blink, acting.wink) : blink;
      eye.visible = close < 0.66;
      closed.visible = !eye.visible;
      eye.scale.x = size;
      eye.scale.y =
        size *
        Math.max(
          0.19,
          Math.max(
            0.45,
            (1 + (lid - 1) * face.gain + face.wide + accent * 0.074) *
              (1 - acting.squint * 0.6),
          ) *
            (1 - close * 0.86),
        );
      pivot.rotation.set(
        Math.max(-0.42, Math.min(0.45, down)),
        Math.max(-0.59, Math.min(0.59, look * 0.9 - q * 0.061)),
        0,
      );
      brow.position.y =
        0.214 +
        rise * face.gain +
        acting.brow +
        (q > 0 ? acting.oneBrow * 0.55 : 0) +
        (q > 0 && ["Suspicious", "Smirk", "Confused"].includes(s.mood)
          ? 0.046
          : 0) +
        accent * 0.03 +
        acting.hit * (q === 1 ? 0.052 : 0.022);
      brow.rotation.z = -q * slope * face.gain + 0.045 * sin(elapsed * 2.71);
    }
    const curl = Math.min(0.095, (smile + acting.smileShift) * face.gain);
    const width = (girl ? 0.148 : 0.163) * (1 + curl * 2 - 0.3 * rounding);
    const open =
      0.014 + (s.offscreen ? 0.18 : 1) * jaw * face.gain + level * 0.125;
    lips(width, open, 0, curl);
    teeth(
      width * 0.86,
      Math.max(0, Math.min(0.032, open * 0.31 - 0.009)),
      open * 0.213,
      curl * 0.8,
    );
    tongue(
      width * 0.68,
      Math.max(0, open * 0.27 - 0.012),
      -open * 0.38,
      curl * 0.5,
    );
  };
}
