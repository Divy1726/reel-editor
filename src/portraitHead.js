import * as T from "three";
import { designFor, expressionAt, hairMotion } from "./rig/design.js";
const { sin, cos, PI, abs, exp, pow } = Math;
const g = (x, w) => exp(-(x * x) / (w * w));
const profiles = {
  receding: [
    [-0.475, 0.01, 0.015, 0.12],
    [-0.45, 0.114, 0.157, 0.113],
    [-0.395, 0.216, 0.277, 0.064],
    [-0.313, 0.295, 0.326, 0.022],
    [-0.216, 0.338, 0.353, 0.001],
    [-0.102, 0.363, 0.374, -0.002],
    [0.015, 0.375, 0.377, -0.012],
    [0.135, 0.38, 0.396, -0.018],
    [0.255, 0.37, 0.38, -0.02],
    [0.369, 0.317, 0.33, -0.031],
    [0.45, 0.215, 0.236, -0.034],
    [0.495, 0.104, 0.124, -0.038],
    [0.508, 0.001, 0.002, -0.038],
  ],
  sweep: [
    [-0.48, 0.01, 0.02, 0.1],
    [-0.455, 0.164, 0.179, 0.09],
    [-0.412, 0.297, 0.28, 0.049],
    [-0.349, 0.35, 0.34, 0.012],
    [-0.25, 0.377, 0.372, 0],
    [-0.14, 0.392, 0.403, -0.008],
    [-0.045, 0.395, 0.41, -0.014],
    [0.08, 0.39, 0.398, -0.008],
    [0.19, 0.399, 0.404, -0.016],
    [0.3, 0.367, 0.386, -0.027],
    [0.402, 0.291, 0.312, -0.034],
    [0.465, 0.185, 0.202, -0.043],
    [0.493, 0.002, 0.003, -0.04],
  ],
};
function surface(rows, cols, at) {
  const xyz = [],
    colors = [],
    indices = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, color] = at(i / cols, j / rows);
      xyz.push(x, y, z);
      if (color) colors.push(color.r, color.g, color.b);
      if (i && j) {
        const k = j * (cols + 1) + i;
        indices.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  if (colors.length)
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const tint = (hex, v) =>
  "#" + new T.Color(hex).multiplyScalar(v).getHexString();
export function portraitHead(k, head, c, s, mood) {
  const { group, mesh } = k,
    d = designFor(c),
    sweep = c.portrait === "sweep";
  const [rise, slope, lid, smile, , jaw] = mood;
  const root = group(head);
  const sphere = new T.SphereGeometry(1, 16, 10);
  function oval(parent, col, x, y, z, a, b, h) {
    const o = mesh(parent, sphere, col, x, y, z);
    o.scale.set(a, b, h);
    return o;
  }
  function stroke(parent, color, r, pts, segments = 10) {
    const path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(path, segments, r, 6), color);
  }
  const skin = c.skin,
    lip = sweep ? "#ba7161" : "#b57971",
    shade = tint(skin, 0.89),
    crease = tint(skin, 0.74);
  const profile = profiles[c.portrait];
  function section(y) {
    const i =
      y >= profile.at(-1)[0]
        ? profile.length - 1
        : Math.max(
            1,
            profile.findIndex((row) => row[0] >= y),
          );
    const a = profile[i - 1],
      b = profile[i],
      f = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
    const prev = profile[Math.max(0, i - 2)],
      next = profile[Math.min(profile.length - 1, i + 1)];
    const interp = (k) =>
      a[k] +
      (b[k] - a[k]) * f * f * (3 - 2 * f) +
      (b[0] - a[0]) *
        f *
        (1 - f) *
        (((1 - f) * (b[k] - prev[k])) / (b[0] - prev[0]) -
          (f * (next[k] - a[k])) / (next[0] - a[0]));
    return [
      interp(1) *
        (1 +
          d.jaw * 0.0013 * g(y + 0.31, 0.15) +
          d.cheeks * 0.0006 * g(y + 0.09, 0.1)),
      interp(2),
      interp(3),
    ];
  }
  const eyeX = sweep ? 0.152 : 0.132,
    eyeY = sweep ? 0.042 : 0.018;
  function relief(x, y) {
    const u = abs(x);
    const cheek = g(u - 0.219, 0.1) * g(y + 0.095, 0.087);
    const fold =
      g(u - (0.098 - (y + 0.121) * 0.68), 0.013) * g(y + 0.21, 0.086);
    return (
      (sweep ? 0.039 : 0.03) * cheek +
      0.032 * g(y - eyeY - 0.09, 0.054) * g(u - eyeX, 0.11) -
      0.019 * g(y - eyeY, 0.047) * g(u - eyeX, 0.083) +
      0.038 * g(y + 0.253, 0.084) * g(x, 0.17) +
      0.049 * g(y + 0.369, 0.06) * g(x, 0.113) -
      0.012 * fold +
      (sweep ? 0.051 : 0.074) *
        g(x, sweep ? 0.057 : 0.044) *
        g(y + 0.006, 0.136) +
      (sweep ? 0.093 : 0.061) *
        g(x, sweep ? 0.067 : 0.048) *
        g(y + (sweep ? 0.105 : 0.127), sweep ? 0.064 : 0.058) +
      (sweep ? 0.034 : 0.026) *
        g(u - (sweep ? 0.063 : 0.05), 0.034) *
        g(y + 0.132, 0.032)
    );
  }
  function depth(x, y) {
    const [w, r, b] = section(y);
    return b + r * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + relief(x, y);
  }
  const facial = surface(72, 80, (u, v) => {
    const angle = (u - 0.5) * 2 * PI,
      y = profile[0][0] + (profile.at(-1)[0] - profile[0][0]) * v;
    const [w, r, b] = section(y),
      x = sin(angle) * w,
      front = Math.max(0, cos(angle));
    const color = new T.Color(skin),
      ax = abs(x);
    color.lerp(
      new T.Color("#b25148"),
      front *
        (0.19 * g(ax - 0.231, 0.089) * g(y + 0.108, 0.089) +
          0.16 * g(x, 0.086) * g(y + 0.119, 0.05)),
    );
    color.multiplyScalar(
      1 -
        front *
          ((sweep ? 0.16 : 0.27) *
            g(ax - eyeX, 0.106) *
            g(y - eyeY + 0.008, 0.072) +
            (c.stubble ? 0.25 : 0.04) * g(y + 0.323, 0.11)),
    );
    return [
      x,
      y,
      b +
        cos(angle) * r +
        (front > 0 ? relief(x, y) * Math.min(1, front * 3) : 0),
      color,
    ];
  });
  // Only move the mandible. Keep the skull, gaze, hair and ears fixed.
  const delta = new Float32Array(facial.attributes.position.count * 3);
  for (let i = 0; i < delta.length / 3; i++) {
    const y = facial.attributes.position.getY(i);
    const z = facial.attributes.position.getZ(i);
    delta[3 * i + 1] =
      -0.042 *
      T.MathUtils.smoothstep(-y, 0.298, 0.42) *
      T.MathUtils.smoothstep(z, -0.25, 0.25);
  }
  facial.morphTargetsRelative = true;
  facial.morphAttributes.position = [new T.Float32BufferAttribute(delta, 3)];
  const skull = mesh(
    root,
    facial,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.73 }),
  );
  const eyes = [];
  for (const q of [-1, 1]) {
    const ear = group(
      root,
      q * (sweep ? 0.402 : 0.376),
      sweep ? -0.093 : -0.048,
      0.002,
    );
    ear.rotation.z = -q * 0.15;
    oval(
      ear,
      skin,
      0,
      0,
      0,
      sweep ? 0.077 : 0.057,
      sweep ? 0.12 : 0.108,
      0.052,
    );
    oval(ear, shade, 0.008 * q, 0.004, 0.036, 0.046, 0.072, 0.02);
    oval(ear, skin, -q * 0.009, -0.026, 0.052, 0.024, 0.038, 0.012);
    const x = q * eyeX,
      y = eyeY,
      z = depth(x, y) + 0.015;
    const eye = group(root, x, y, z);
    const w = (sweep ? 0.084 : 0.078) * (1 + d.eyes * 0.0016);
    // A curved almond patch clips the moving iris to the eyelids.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff5e6";
    ctx.fillRect(0, 0, 128, 128);
    const iris = ctx.createRadialGradient(64, 64, 0, 64, 64, 24);
    for (const [t, col] of [
      [0, "#121620"],
      [0.46, "#16151b"],
      [0.5, "#6c92a0"],
      [0.88, "#446579"],
      [0.99, "#233242"],
      [1, "#fff5e6"],
    ])
      iris.addColorStop(t, col);
    ctx.fillStyle = iris;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(57, 55, 4, 0, 2 * PI);
    ctx.fill();
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    const patch = surface(5, 16, (a, b) => {
      const h = a * 2 - 1;
      return [
        w * h,
        (b - 0.5) * 0.068 * (1 - h * h),
        0.018 * (1 - h * h) - q * 0.026 * h - 0.009 * (b - 0.5) ** 2,
      ];
    });
    const uv = [];
    for (let i = 0; i < patch.attributes.position.count; i++)
      uv.push(
        0.5 + patch.attributes.position.getX(i) * 5,
        0.5 + patch.attributes.position.getY(i) * 5,
      );
    patch.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    mesh(
      eye,
      patch,
      new T.MeshStandardMaterial({
        map: tex,
        roughness: 0.38,
        side: T.DoubleSide,
      }),
    );
    for (const sign of [-1, 1]) {
      const arc = Array.from({ length: 9 }, (_, i) => {
        const h = i / 4 - 1;
        return [
          w * h,
          sign * 0.034 * (1 - h * h),
          0.018 * (1 - h * h) - q * 0.026 * h,
        ];
      });
      stroke(eye, sign > 0 ? crease : shade, 0.007, arc);
      stroke(
        eye,
        skin,
        sign > 0 ? 0.013 : 0.009,
        arc.map(([x, y, z]) => [x, y + sign * 0.015, z - 0.004]),
      );
    }
    const brow = group(root, x, y + 0.058, 0);
    const browY = y + 0.058;
    const line = [-0.09, -0.045, 0.025, 0.075, 0.113].map((n, i) => {
      const dy = [-0.01, 0.006, 0.009, -0.001, -0.024][i];
      return [q * n, dy, depth(x + q * n, browY + dy) + 0.007];
    });
    stroke(brow, sweep ? "#c9a77b" : "#806858", sweep ? 0.02 : 0.012, line);
    for (let j = 0; j < 2; j++) {
      const path = [-0.055, 0, 0.05, 0.088].map((n) => {
        const ay = y - 0.055 + 0.02 * (n / 0.08) ** 2 - j * 0.011;
        return [x + q * n, ay, depth(x + q * n, ay) + 0.002];
      });
      stroke(root, shade, (0.0021 * d.age) / 75, path);
    }
    eyes.push({ eye, brow, tex, browY, q });
    const wing = (sweep ? 0.059 : 0.047) * q;
    oval(
      root,
      skin,
      wing,
      -0.126,
      depth(wing, -0.126) - 0.016,
      0.036,
      0.031,
      0.023,
    );
    oval(
      root,
      "#713f35",
      wing * 0.88,
      -0.144,
      depth(wing * 0.88, -0.144) + 0.003,
      0.016,
      0.007,
      0.01,
    );
  }
  const noseZ = depth(0, sweep ? -0.105 : -0.127);
  oval(
    root,
    tint(skin, 0.96),
    0,
    sweep ? -0.105 : -0.127,
    noseZ - 0.031,
    sweep ? 0.061 : 0.046,
    0.045,
    0.034,
  );
  for (const y of [0.208, 0.247]) {
    const pts = Array.from({ length: 11 }, (_, i) => {
      const x = (i - 5) * 0.032,
        dy = y + 0.007 * cos(x * 21);
      return [x, dy, depth(x, dy) + 0.0004];
    });
    stroke(root, tint(skin, 0.85), (0.002 * d.age) / 80, pts);
  }
  const layers = ["#50232a", lip, tint(lip, 1.18), "#f6e6cf"].map((color) => {
    const geo = surface(2, 24, (x, y) => [x, y, 0]);
    const o = mesh(
      root,
      geo,
      new T.MeshStandardMaterial({
        color,
        side: T.DoubleSide,
        roughness: 0.72,
      }),
    );
    o.frustumCulled = false;
    return geo;
  });
  function speak(w, open, curl, asym) {
    layers.forEach((geo, layer) => {
      const pos = geo.attributes.position;
      for (let i = 0; i <= 24; i++) {
        const f = i / 12 - 1,
          x = w * f,
          fall = 1 - f * f;
        const y0 = (sweep ? -0.246 : -0.255) + curl * f * f + asym * f;
        const top = y0 + open * 0.32 * fall;
        const bottom = y0 - open * 0.68 * fall;
        for (let j = 0; j < 3; j++) {
          const v = j / 2;
          const thick = (sweep ? 0.022 : 0.011) * fall;
          const y =
            layer === 0
              ? bottom + (top - bottom) * v
              : layer === 1
                ? top + v * thick * (1 - 0.25 * g(x, 0.028))
                : layer === 2
                  ? bottom - (1 - v) * thick * 1.17
                  : top -
                    (1 - v) *
                      Math.min(0.015, Math.max(0, open - 0.019) * 0.36) *
                      fall;
          pos.setXYZ(
            j * 25 + i,
            x,
            y,
            depth(x, y) +
              0.004 +
              fall *
                (layer === 0
                  ? 0.003
                  : layer === 3
                    ? 0.006
                    : 0.009 + 0.009 * sin(v * PI)),
          );
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }
  const cap = c.cut === "cap";
  const hair = group(root);
  const hairColor = cap ? "#b31d2b" : c.hair;
  const hairGeo = surface(24, 94, (u, v) => {
    const angle = (u - 0.5) * 2 * PI;
    const front = Math.max(0, cos(angle));
    const start = cap
      ? 0.179
      : sweep
        ? -0.1 + 0.357 * pow(front, 0.5)
        : -0.095 + 0.537 * pow(front, 0.54) - 0.025 * cos(angle * 7) * front;
    const finish = profile.at(-1)[0];
    const y = start + (finish - start) * v;
    const [w, r, b] = section(y);
    const extra =
      (cap ? 0.038 : 0.019) * (1 - v) * Math.min(1, v * 55) +
      0.0025 * sin(38 * angle + v * 4) * (1 - v) +
      0.004 * Math.sin(v * PI);
    return [
      (w + extra) * sin(angle),
      y + (cap ? 0.07 : 0.006) * v,
      b + (r + extra) * cos(angle),
      new T.Color(hairColor).multiplyScalar(
        cap ? 1 : 0.91 + 0.085 * cos(angle * 34 + v * 7) + 0.1 * v,
      ),
    ];
  });
  mesh(
    hair,
    hairGeo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 }),
  );
  if (cap) {
    oval(hair, hairColor, 0, 0.245, 0.324, 0.382, 0.034, 0.292);
    oval(hair, hairColor, 0, 0.574, -0.043, 0.032, 0.02, 0.032);
  } else if (sweep) {
    const locks = [
      [
        [-0.348, 0.19, 0.103],
        [-0.286, 0.355, 0.238],
        [-0.16, 0.448, 0.307],
        [0.03, 0.429, 0.337],
        [0.215, 0.333, 0.291],
        [0.399, 0.305, 0.112],
      ],
      [
        [-0.375, 0.28, 0.04],
        [-0.172, 0.49, 0.137],
        [0.09, 0.503, 0.243],
        [0.285, 0.418, 0.214],
        [0.372, 0.343, 0.106],
      ],
      [
        [-0.311, 0.231, 0.216],
        [-0.192, 0.306, 0.344],
        [0.036, 0.331, 0.38],
        [0.257, 0.378, 0.296],
        [0.394, 0.306, 0.16],
      ],
    ];
    locks.forEach((points, i) => {
      const path = new T.CatmullRomCurve3(
        points.map((p) => new T.Vector3(...p)),
      );
      const frame = path.computeFrenetFrames(32, false);
      const geo = surface(32, 32, (u, v) => {
        const j = Math.round(v * 32),
          a = u * 2 * PI;
        const h =
          (0.003 +
            [0.093, 0.09, 0.066][i] * pow(Math.max(0, sin(v * PI)), 0.48)) *
          (1 + 0.038 * cos(a * 10));
        const pt = path
          .getPointAt(v)
          .addScaledVector(frame.normals[j], cos(a) * h)
          .addScaledVector(frame.binormals[j], sin(a) * h);
        pt.z -= 0.064;
        pt.y -= 0.027;
        return [
          ...pt.toArray(),
          new T.Color(c.hair).multiplyScalar(
            0.94 + 0.09 * cos(a * 10) + 0.04 * i,
          ),
        ];
      });
      mesh(
        hair,
        geo,
        new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          roughness: 0.69,
        }),
      );
    });
  }
  return (t, u, level, look, down, accent, round, acting) => {
    const face = expressionAt(s, t, u, acting, d);
    const blink = Math.max(
      acting.blink,
      pow(Math.max(0, cos((t + (s.start || 0) - 0.79) * 2.47)), 84),
    );
    for (const { eye, tex, brow, browY, q } of eyes) {
      const close = q > 0 ? Math.max(blink, acting.wink) : blink;
      const stretch = Math.max(
        0.07,
        (sweep ? 0.79 : 0.53) *
          (1 + (lid - 1) * face.gain + face.wide) *
          (1 - close) *
          (1 - acting.squint * 0.56),
      );
      eye.scale.y = stretch;
      tex.offset.x = T.MathUtils.clamp(-look * 0.125, -0.12, 0.12);
      tex.repeat.y = stretch;
      tex.offset.y =
        0.5 - 0.5 * stretch + T.MathUtils.clamp(down * 0.19, -0.1, 0.1);
      brow.position.y =
        browY +
        rise * face.gain * 0.45 +
        acting.brow * 0.5 +
        (q > 0 ? acting.oneBrow * 0.4 : 0) +
        accent * 0.007;
      brow.rotation.z = -q * slope * face.gain * 0.62;
    }
    hair.rotation.z = cap ? 0 : hairMotion(s, t, acting, d) * 0.22;
    const curl =
      (smile + acting.smileShift) * face.gain * 0.66 - (sweep ? 0.024 : 0.006);
    const open =
      0.006 + jaw * face.gain * (s.offscreen ? 0.05 : 0.61) + level * 0.107;
    speak(
      (sweep ? 0.124 : 0.145) * (1 + curl * 1.6 - round * 0.32),
      open,
      curl,
      face.asymmetry * 0.55,
    );
    skull.morphTargetInfluences[0] = T.MathUtils.clamp(
      (open - 0.006) * 6,
      0,
      1,
    );
  };
}
