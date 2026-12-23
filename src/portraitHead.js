import * as T from "three";
import { designFor, expressionAt, hairMotion } from "./rig/design.js";
const { sin, cos, PI, abs, exp, pow } = Math;
const g = (x, w) => exp(-(x * x) / (w * w));
import { portraitDesign } from "./portraitDesign.js";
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
    p = portraitDesign[c.portrait];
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
    lip = p.lip,
    shade = tint(skin, 0.84),
    crease = tint(skin, 0.74);
  const profile = p.sections;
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
  const eyeX = p.spacing,
    eyeY = p.eyeY;
  function relief(x, y) {
    const u = abs(x);
    const cheek = g(u - 0.219, 0.1) * g(y + 0.095, 0.087);
    const fold =
      g(u - (0.098 - (y + 0.121) * 0.68), 0.013) * g(y + 0.21, 0.086);
    return (
      p.cheek * cheek +
      0.032 * g(y - eyeY - 0.09, 0.054) * g(u - eyeX, 0.11) -
      0.021 * g(y - eyeY, 0.051) * g(u - eyeX, 0.083) +
      0.033 * g(y + 0.253, 0.084) * g(x, 0.17) +
      p.chin * g(y + 0.369, 0.06) * g(x, 0.113) -
      p.fold * fold +
      p.bridge * g(x, p.bridgeWidth) * g(y + 0.006, 0.136) +
      p.nose * g(x, p.noseWidth) * g(y + p.noseDepth, p.noseFall) +
      p.wingVolume * g(u - p.ala, 0.034) * g(y + 0.132, 0.032)
    );
  }
  function depth(x, y) {
    const [w, r, b] = section(y);
    return b + r * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + relief(x, y);
  }
  const facial = surface(68, 88, (u, v) => {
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
          (p.socket * g(ax - eyeX, 0.106) * g(y - eyeY + 0.008, 0.072) +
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
    const ear = group(root, q * p.earX, p.earY, 0.002);
    ear.rotation.z = -q * 0.15;
    oval(ear, skin, 0, 0, 0, p.earW, p.earH, 0.052);
    oval(ear, shade, 0.008 * q, 0.004, 0.036, 0.046, 0.072, 0.02);
    oval(ear, skin, -q * 0.009, -0.026, 0.052, 0.024, 0.038, 0.012);
    const x = q * eyeX,
      y = eyeY,
      z = depth(x, y) + 0.015;
    const eye = group(root, x, y, z);
    const w = p.eyeW * (1 + d.eyes * 0.0016);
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
      [0.5, p.iris],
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
        0.012 * (1 - h * h) +
          depth(x + w * h, y) -
          depth(x, y) -
          0.009 * (b - 0.5) ** 2,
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
          0.012 * (1 - h * h) + depth(x + w * h, y) - depth(x, y),
        ];
      });
      stroke(eye, sign > 0 ? crease : shade, 0.004, arc);
      stroke(
        eye,
        skin,
        sign > 0 ? 0.012 : 0.008,
        arc.map(([x, y, z]) => [x, y + sign * 0.012, z - 0.005]),
      );
    }
    const brow = group(root, x, y + 0.058, 0);
    const browY = y + 0.058;
    const line = [-0.09, -0.045, 0.025, 0.075, 0.113].map((n, i) => {
      const dy = p.browArc[i];
      return [q * n, dy, depth(x + q * n, browY + dy) + 0.007];
    });
    stroke(brow, p.brow, p.browW, line);
    for (let j = 0; j < 1; j++) {
      const path = [-0.041, -0.012, 0.024, 0.052, 0.079].map((n) => {
        const ay = y - 0.055 + 0.02 * (n / 0.08) ** 2 - j * 0.011;
        return [x + q * n, ay, depth(x + q * n, ay) + 0.002];
      });
      stroke(root, shade, (0.0016 * d.age) / 75, path);
    }
    eyes.push({ eye, brow, tex, browY, q });
    const wing = p.wing * q;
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
  const noseZ = depth(0, p.tipY);
  oval(
    root,
    tint(skin, 0.96),
    0,
    p.tipCenter,
    noseZ - 0.031,
    p.tipW,
    0.045,
    0.034,
  );
  for (const y of [0.208, 0.247]) {
    const pts = Array.from({ length: 11 }, (_, i) => {
      const x = (i - 5) * 0.032,
        dy = y + 0.007 * cos(x * 21);
      return [x, dy, depth(x, dy) + 0.0004];
    });
    stroke(root, tint(skin, 0.92), (0.0015 * d.age) / 80, pts);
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
        const y0 = p.mouthY + curl * f * f + asym * f;
        const top = y0 + open * 0.32 * fall;
        const bottom = y0 - open * 0.68 * fall;
        for (let j = 0; j < 3; j++) {
          const v = j / 2;
          const thick = p.lipW * fall;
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
  const animateBeard = detailPortrait({
    p,
    c,
    root,
    stroke,
    mesh,
    oval,
    depth,
    section,
    surface,
  });
  const cap = c.cut === "cap";
  const hair = group(root);
  const hairColor = cap ? "#b31d2b" : c.hair;
  const hairGeo = surface(18, 84, (u, v) => {
    const angle = (u - 0.5) * 2 * PI;
    const front = Math.max(0, cos(angle));
    const arc = (abs(angle) * (p.hairline.length - 1)) / PI;
    const index = Math.min(p.hairline.length - 2, Math.floor(arc));
    const start = cap
      ? 0.185
      : T.MathUtils.lerp(
          p.hairline[index],
          p.hairline[index + 1],
          arc - index,
        ) +
        p.part * sin(angle * 2.6) * front +
        0.004 * sin(23 * angle);
    const finish = profile.at(-1)[0];
    const y = start + (finish - start) * v;
    const [w, r, b] = section(y);
    const extra =
      (cap ? 0.038 : p.volume) * (1 - v) * Math.min(1, v * 55) +
      0.0025 * sin(38 * angle + v * 4) * (1 - v) +
      0.004 * Math.sin(v * PI);
    const style = p.hair;
    const x = sin(angle) * w;
    const crest =
      {
        white: 0.038,
        comb: 0.023,
        part: 0.068,
        high: 0.093,
        curl: 0.037,
        wave: 0.054,
        quiff: 0.069,
        side: 0.02,
        crop: 0.013,
        thin: 0.006,
        temples: 0.006,
      }[style] || 0;
    const flow = angle * 24 + v * (p.part < 0 ? -11 : 10);
    const ridge =
      crest *
      (style === "curl"
        ? sin(angle * 29 + v * 5) * sin(v * 28) * 0.33
        : sin(flow) * 0.077) *
      sin(v * PI);
    const pomp =
      crest *
      (style === "high" ? 1.32 : 1) *
      Math.sin(v * PI * 0.69) *
      (1 + x * (p.part > 0 ? 1 : -1)) *
      (0.78 + 0.45 * front);
    const push = extra + ridge + crest * front * 0.66 * sin(v * PI);
    return [
      (w + push) * sin(angle),
      y + (cap ? 0.07 : 0.006) * v + pomp + ridge,
      b + (r + push) * cos(angle),
      new T.Color(hairColor).multiplyScalar(
        cap ? 1 : 0.91 + 0.045 * cos(angle * 31 + v * 9) + 0.13 * v,
      ),
    ];
  });
  if (p.hair !== "shaved")
    mesh(
      hair,
      hairGeo,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 }),
    );
  if (cap) {
    oval(hair, hairColor, 0, 0.245, 0.324, 0.382, 0.034, 0.292);
    oval(hair, hairColor, 0, 0.574, -0.043, 0.032, 0.02, 0.032);
  } else {
    if (!p.hair)
      p.locks.forEach(([radius, ...points], i) => {
        const path = new T.CatmullRomCurve3(
          points.map((p) => new T.Vector3(...p)),
        );
        const frame = path.computeFrenetFrames(22, false);
        const geo = surface(22, 18, (u, v) => {
          const j = Math.round(v * 22),
            a = u * 2 * PI;
          const h =
            (0.003 + radius * pow(Math.max(0, sin(v * PI)), 0.48)) *
            (1 + 0.022 * cos(a * 7));
          const pt = path
            .getPointAt(v)
            .addScaledVector(frame.normals[j], cos(a) * h)
            .addScaledVector(frame.binormals[j], sin(a) * h);

          return [
            ...pt.toArray(),
            new T.Color(c.hair).multiplyScalar(
              0.89 + 0.11 * cos(a * 7 + v * 2) + 0.038 * i,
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
        p.aperture *
          (1 + (lid - 1) * face.gain + face.wide) *
          (1 - close) *
          (1 - acting.squint * 0.56),
      );
      eye.scale.y = Math.min(1.18, stretch);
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
    const curl = (smile + acting.smileShift) * face.gain * 0.66 - p.frown;
    const open = Math.min(
      0.136,
      0.005 + jaw * face.gain * (s.offscreen ? 0.05 : 0.56) + level * 0.099,
    );
    speak(
      p.mouthW * (1 + curl * 1.6 - round * 0.32),
      open,
      curl,
      face.asymmetry * 0.55,
    );
    skull.morphTargetInfluences[0] = T.MathUtils.clamp(
      (open - 0.006) * 6,
      0,
      1,
    );
    animateBeard(skull.morphTargetInfluences[0]);
  };
}

// Accessories follow the local head frame, with the beard seated on the moving jaw.
function detailPortrait({
  p,
  c,
  root,
  stroke,
  mesh,
  oval,
  depth,
  section,
  surface,
}) {
  const { frames, beard, hair } = p;
  const none = () => {};
  if (!frames) return none;
  if (frames === "stud") {
    for (const q of [-1, 1])
      oval(
        root,
        "#e1ac47",
        q * (p.earX + 0.022),
        -0.125,
        0.043,
        0.023,
        0.029,
        0.016,
      );
    oval(root, "#b64221", 0, 0.158, depth(0, 0.158), 0.011, 0.035, 0.006);
  } else if (frames !== "none") {
    const dark = frames === "black" || frames === "square",
      col = dark ? "#31292b" : "#a38961";
    const y = p.eyeY - 0.024,
      z = depth(0, y) + 0.022;
    for (const q of [-1, 1]) {
      const x = p.spacing * q,
        w = p.spacing - 0.021;
      const pts = Array.from({ length: 33 }, (_, i) => {
        const a = (i * Math.PI) / 16,
          shape = (v) => Math.sign(v) * Math.abs(v) ** (dark ? 0.53 : 0.77);
        return [
          x + w * shape(Math.cos(a)),
          y + 0.084 * shape(Math.sin(a)),
          z - 0.046 * (1 + q * Math.cos(a)) * 0.5,
        ];
      });
      stroke(
        root,
        col,
        dark ? 0.013 : frames === "wire" ? 0.006 : 0.003,
        pts,
        32,
      );
      stroke(root, col, dark ? 0.012 : 0.006, [
        [q * (2 * p.spacing - 0.021), y + 0.032, z - 0.047],
        [q * (p.earX - 0.012), y + 0.034, 0.26],
        [q * (p.earX + 0.019), 0.009, 0.027],
      ]);
    }
    stroke(root, col, dark ? 0.013 : 0.006, [
      [-0.025, y + 0.01, z],
      [0, y + 0.027, z + 0.012],
      [0.025, y + 0.01, z],
    ]);
  }
  if (hair === "turban") {
    for (let i = 0; i < 7; i++) {
      const roll = oval(
        root,
        i % 2 ? "#201e26" : "#15151c",
        0,
        0.257 + i * 0.042,
        -0.023,
        0.434 - 0.007 * i,
        0.146,
        0.472 - 0.008 * i,
      );
      roll.rotation.z = (i % 2 ? 1 : -1) * (0.14 - i * 0.011);
    }
  } else if (hair === "ghutra") {
    const red = c.signature.includes("red-shemagh") || c.cut === "bisht";
    const fabric = surface(54, 96, (u, v) => {
      const a = (u - 0.5) * Math.PI * 2,
        w = Math.abs(a),
        top = 0.605 - 0.34 * v;
      const fold = 0.024 * sin(a * 12 + v * 3) * v;
      const drape = T.MathUtils.smoothstep(v, 0.67, 1);
      const long = 1.33 * T.MathUtils.smoothstep(w, 0.64, 1.21);
      const y = top - drape * long + 0.052 * Math.cos(4 * a) * v;
      const r =
        0.446 * Math.sin((Math.min(1, v * 1.44) * Math.PI) / 2) +
        fold +
        0.11 * drape;
      const pattern =
        Math.round(u * 128 + v * 54) % 4 === 0 ||
        Math.round(u * 128 - v * 54) % 4 === 0;
      return [
        r * sin(a),
        y,
        r * cos(a) - 0.015,
        new T.Color(red && pattern ? "#bf2339" : "#fff9f4"),
      ];
    });
    mesh(
      root,
      fabric,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    for (const y of [0.422, 0.463])
      stroke(
        root,
        "#17141a",
        0.026,
        Array.from({ length: 41 }, (_, i) => [
          0.431 * sin((i * PI) / 20),
          y,
          0.431 * cos((i * PI) / 20) - 0.016,
        ]),
        40,
      );
  }
  if (beard === "none") return none;
  const [col, len] = {
    silver: ["#f0eae0", 0.092],
    salt: ["#a9998a", 0.039],
    short: ["#91867b", 0.048],
    long: ["#dfdad4", 0.207],
    stubble: ["#97877d", 0.011],
    dark: ["#46362e", 0.022],
    moustache: ["#645249", 0],
    full: ["#261d1a", 0.092],
    grey: ["#7e7066", 0],
  }[beard];
  for (const q of [-1, 1]) {
    const points = Array.from({ length: 9 }, (_, i) => {
      const f = i / 8,
        x = q * (0.009 + f * p.mouthW * 1.055),
        y = p.mouthY + 0.065 - 0.055 * f ** 1.8;
      return [x, y, depth(x, y) + 0.012];
    });
    stroke(root, col, len > 0.05 ? 0.028 : 0.019, points);
  }
  if (!len) return none;
  const shell = surface(34, 88, (u, v) => {
    const a = (u - 0.5) * 3.72,
      f = abs(a),
      under = 1 - T.MathUtils.smoothstep(f, 0.13, 0.54);
    const start =
      T.MathUtils.lerp(-0.19, 0.009, T.MathUtils.smoothstep(f, 0.59, 1.62)) +
      (p.mouthY + 0.104) * under;
    const y = start + (-0.467 - start) * v;
    const [w, r, b] = section(y);
    const grain = 0.004 * cos(149 * a + v * 6) + 0.002 * cos(a * 73 - v * 11);
    const lift = 0.009 + Math.min(0.036, len * 0.39) * sin(v * PI) + grain;
    const x = w * sin(a);
    const z =
      cos(a) > 0
        ? T.MathUtils.lerp(b + r * cos(a), depth(x, y), Math.min(1, cos(a) * 4))
        : b + r * cos(a);
    const drape = Math.max(0, len - 0.02) * sin(PI * v * 0.82);
    return [
      (w + lift + drape * 0.27) * sin(a),
      y - len * v ** 2 * (1 - 0.23 * f),
      z + (lift + drape * 0.38) * cos(a),
      new T.Color(col).multiplyScalar(0.88 + grain * 34),
    ];
  });
  const jaw = mesh(
    root,
    shell,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.94,
      side: T.DoubleSide,
    }),
  );
  return (amount) => {
    jaw.position.y = -0.041 * amount;
  };
}
