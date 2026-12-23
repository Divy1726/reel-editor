import { portraitDesign } from "./portraitDesign.js";
import * as T from "three";
import { applyPrint } from "./shirtPrint.js";
export function dressFormal(k, body, c) {
  const { mesh, box, curve } = k;
  const { jacket, shirt, trim, cut } = c;
  const first = body.children.length;
  const traditional = [
    "kurta",
    "shawl",
    "nehru",
    "thobe",
    "bisht",
    "cloak",
    "robe",
  ].includes(cut);
  const high = ["mao", "high", "field", "crew"].includes(cut);
  const plain = ["shirt", "polo"].includes(cut),
    zip = cut === "zip",
    long = cut === "coat";
  const build = portraitDesign[c.portrait].body,
    { width: w, depth: radius } = build;
  const floor = traditional
    ? ["thobe", "bisht", "cloak", "robe"].includes(cut)
      ? 0.32
      : 0.535
    : long
      ? 0.693
      : 0.806;
  const collar = k.drum(
    body,
    zip || high || traditional ? jacket : shirt,
    0,
    1.584,
    0,
    build.neck + 0.014,
    0.09,
  );
  collar.scale.z *= 1.08;

  const hem = traditional ? 0.069 : 0;
  const rings = [
    [floor, w + hem + 0.008, radius - 0.019 + hem],
    [floor + 0.02, w + hem + 0.012, radius + hem],
    ...(cut === "nehru"
      ? [
          [0.787, w + 0.031, radius + 0.033],
          [0.796, w + 0.035, radius + 0.039],
          [0.806, w + 0.035, radius + 0.039],
        ]
      : []),
    [0.872, w + 0.009, radius],
    [1.02, w, radius],
    [1.25, w + build.waist, radius],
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
      color: cut === "nehru" ? trim : jacket,
      roughness: 0.9,
      side: T.DoubleSide,
    }),
  );
  if (cut === "nehru") {
    // Fit the tunic below the vest with a vertex tint so print projection keeps a single material.

    const colors = [];
    for (const [y] of rings)
      for (let i = 0; i < 40; i++)
        colors.push(...new T.Color(y < 0.8 ? trim : jacket).toArray());
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    garment.material.color.set("#ffffff");
    garment.material.vertexColors = true;
  }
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
  if (traditional || high) {
    const light =
      cut === "bisht"
        ? "#ffffff"
        : cut === "cloak"
          ? trim
          : cut === "nehru"
            ? trim
            : jacket;
    const band = cut === "bisht" || cut === "cloak";
    const line = cut === "bisht" ? trim : contrast;
    if (band || cut === "nehru") {
      if (band) {
        const strip = [],
          faces = [];
        for (const [y, w, z] of rings) {
          for (let i = -4; i <= 4; i++) {
            const x = i * 0.032;
            const n = strip.length / 3;
            strip.push(x, y, z * Math.sqrt(1 - (x / w) ** 2) + 0.012);
            if (n >= 9 && i > -4)
              faces.push(n - 10, n - 9, n, n - 10, n, n - 1);
          }
        }
        const front = new T.BufferGeometry();
        front.setAttribute("position", new T.Float32BufferAttribute(strip, 3));
        front.setIndex(faces);
        front.computeVertexNormals();
        mesh(body, front, light);
      }
      for (const q of [-1, 1]) {
        if (band)
          curve(
            body,
            line,
            0.012,
            ...rings.map(([y, w, z]) => [
              q * 0.127,
              y,
              z * Math.sqrt(1 - (0.127 / w) ** 2) + 0.017,
            ]),
          );
        else {
          panel(
            jacket,
            [
              [q * 0.013, 1.55],
              [q * 0.164, 1.59],
              [q * 0.174, 0.78],
              [q * 0.013, 0.78],
            ],
            0.044,
          );
        }
      }
    }
    if (cut === "robe" || cut === "shawl") {
      for (const q of cut === "robe" ? [1] : [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = q * (0.182 + i * 0.035);
          curve(
            body,
            i === 3 ? contrast : trim,
            0.026,
            [x, 1.496, -0.112],
            [x, 1.549, 0.077],
            [x, 1.43, radius - 0.014],
            [x * 0.81, 1.05, radius + 0.027],
            [
              cut === "robe" ? -0.16 + i * 0.039 : x,
              floor + 0.05,
              radius + 0.044,
            ],
          );
        }
      }
    }
    if (["mao", "field", "nehru", "high"].includes(cut)) {
      for (const q of [-1, 1]) {
        const x = q * 0.205;
        box(
          body,
          contrast,
          x,
          1.347,
          radius - 0.025,
          0.139,
          0.04,
          0.021,
          0.008,
        );
        if (cut === "field" || cut === "mao")
          box(
            body,
            jacket,
            x,
            1.256,
            radius - 0.031,
            0.132,
            0.146,
            0.022,
            0.01,
          );
      }
    }
    if (!band && !["robe", "crew", "shawl"].includes(cut)) {
      for (let i = 0; i < (high || cut === "nehru" ? 6 : 3); i++)
        k.ball(
          body,
          cut === "nehru" ? "#b49763" : trim,
          0,
          1.475 - 0.117 * i,
          radius + (cut === "nehru" ? 0.05 : 0.009),
          0.017,
          0.017,
          0.009,
        );
    }
    if (cut === "crew")
      curve(
        body,
        contrast,
        0.014,
        [-0.136, 1.591, 0.119],
        [0, 1.537, radius - 0.021],
        [0.136, 1.591, 0.119],
      );
    if (traditional) {
      // Fold long hems up over seated knees. Only body-space fabric pieces are deformed.
      const parts = body.children
        .slice(first)
        .filter(
          (n) =>
            n.isMesh &&
            n.position.lengthSq() === 0 &&
            n.geometry.attributes.position.array.some(
              (v, i) => i % 3 === 1 && v < 0.81,
            ),
        )
        .map((n) => {
          const pos = n.geometry.attributes.position;
          return { pos, geo: n.geometry, rest: pos.array.slice() };
        });
      let prior = 0;
      body.userData.hem = (seat) => {
        if (prior === seat) return;
        prior = seat;
        for (const { pos, geo, rest } of parts) {
          for (let i = 0; i < pos.count; i++) {
            const y = rest[i * 3 + 1],
              z = rest[i * 3 + 2],
              amount = seat * Math.max(0, 0.86 - y);
            pos.setXYZ(
              i,
              rest[i * 3],
              y + amount * 0.76,
              z + amount * (z > 0 ? 1.22 : 0.47),
            );
          }
          pos.needsUpdate = true;
          geo.computeVertexNormals();
        }
      };
    }
    return;
  }
  if (!plain && !zip) {
    panel(
      shirt,
      [
        [-0.139, 1.61],
        [0.139, 1.61],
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
    if (cut !== "open") {
      if (c.signature.includes("patterned"))
        for (let i = 0; i < 7; i++)
          curve(
            body,
            "#aaa6c4",
            0.005,
            [-0.021, 1.372 - i * 0.056, radius + 0.048],
            [0, 1.39 - i * 0.056, radius + 0.048],
            [0.021, 1.408 - i * 0.056, radius + 0.048],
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
          [-0.041, 1.559],
          [0.041, 1.559],
          [0.019, 1.442],
          [-0.019, 1.442],
        ],
        0.046,
      );
    }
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
          [0.012 * q, 1.561],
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

// Sweep a continuous fabric surface through the solved joint in local space.
// Transport the ring frame through the bend so the sleeve cannot twist at vertical poses.
function fabric(proxy, radius, profile, material = proxy.material) {
  const sides = 16,
    geo = new T.BufferGeometry(),
    indices = [];
  const pos = new T.BufferAttribute(
    new Float32Array(profile.length * sides * 3),
    3,
  ).setUsage(T.DynamicDrawUsage);
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < sides; i++) {
      const a = j * sides + i,
        b = j * sides + ((i + 1) % sides);
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  geo.setAttribute("position", pos);
  geo.setIndex(indices);
  const tube = new T.Mesh(geo, material);
  tube.frustumCulled = false;
  proxy.parent.add(tube);
  proxy.visible = false;
  const a = new T.Vector3(),
    b = a.clone(),
    dir = a.clone(),
    last = a.clone(),
    x = a.clone(),
    z = a.clone(),
    mid = a.clone(),
    p = a.clone(),
    q = new T.Quaternion();
  const circle = Array.from({ length: sides }, (_, i) => [
    Math.cos((i * 2 * Math.PI) / sides),
    Math.sin((i * 2 * Math.PI) / sides),
  ]);
  const update = (start, joint, end) => {
    a.subVectors(joint, start).normalize();
    b.subVectors(end, joint).normalize();
    last.copy(a);
    x.set(Math.abs(a.x) < 0.85 ? 1 : 0, 0, Math.abs(a.x) < 0.85 ? 0 : 1);
    x.addScaledVector(a, -x.dot(a)).normalize();
    let index = 0;
    for (const [t, r] of profile) {
      const m = T.MathUtils.smoothstep(t, 0.74, 1.26);
      dir.lerpVectors(a, b, m).normalize();
      x.applyQuaternion(q.setFromUnitVectors(last, dir));
      z.crossVectors(dir, x);
      last.copy(dir);
      if (t <= 1) mid.lerpVectors(start, joint, t);
      else mid.lerpVectors(joint, end, t - 1);
      for (const [u, v] of circle) {
        p.copy(mid)
          .addScaledVector(x, radius * r * u)
          .addScaledVector(z, radius * r * v);
        pos.setXYZ(index++, p.x, p.y, p.z);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return update;
}
export function tailorLimbs(arms, legs, short, build) {
  for (const { thigh, calf, kneeCap } of legs) {
    calf.visible = kneeCap.visible = false;
    thigh.userData.wrap = fabric(thigh, build.leg, [
      [-0.16, 0],
      [-0.1, 1],
      [0.22, 1.05],
      [0.7, 0.95],
      [0.9, 0.91],
      [1, 0.93],
      [1.13, 0.88],
      [1.38, 0.92],
      [1.83, 0.87],
      [1.9, 0.92],
      [1.96, 0.9],
      [1.98, 0],
    ]);
  }
  for (const { upper, lower, elbowCap, cuff } of arms) {
    const cap = [
      [-0.26, 0],
      [-0.2, 0.74],
      [-0.11, 1.03],
      [0, 1.08],
      [0.44, 0.99],
    ];
    if (!short) {
      lower.visible = elbowCap.visible = false;
      cuff.geometry = new T.CylinderGeometry(1, 1, 1, 16);
      cuff.scale.set(build.sleeve * 0.79, 0.045, build.sleeve * 0.79);
    }
    const sleeve = fabric(upper, build.sleeve, [
      ...cap,
      ...(short
        ? [
            [0.77, 1],
            [0.78, 0],
          ]
        : [
            [0.78, 0.91],
            [0.91, 0.94],
            [1, 0.91],
            [1.12, 0.88],
            [1.28, 0.91],
            [1.6, 0.85],
            [1.89, 0.81],
            [1.9, 0],
          ]),
    ]);
    upper.userData.wrap = sleeve;
    if (short) {
      lower.visible = elbowCap.visible = cuff.visible = false;
      const forearm = fabric(
        upper,
        build.sleeve,
        [
          [0.67, 0],
          [0.71, 0.83],
          [0.93, 0.86],
          [1, 0.88],
          [1.18, 0.87],
          [1.52, 0.83],
          [1.94, 0.61],
          [2, 0.54],
          [2.04, 0],
        ],
        lower.material,
      );
      upper.userData.wrap = (a, b, c) => {
        sleeve(a, b, c);
        forearm(a, b, c);
      };
    }
  }
}
