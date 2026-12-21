import * as T from "three";
import { workshop } from "./workshop.js";
import { puppet, doorAngle } from "./puppet.js";
import { dispose } from "./characters.js";
const wood = "#8e472b",
  steel = "#243247",
  brass = "#d78c41",
  cream = "#ffddad",
  blue = "#1d535d",
  green = "#318164";
function setDress(k, scene, s) {
  const { group, ball, box, ring, drum, cup, add, random } = k;
  const { place: p, action: a, light } = s,
    day = light === "Day",
    drive = a === "Drive",
    ride = a === "Ride",
    door = a.endsWith("door"),
    outdoor =
      drive ||
      ride ||
      ["Street", "Highway", "Park", "Parking", "Station", "Beach"].includes(p);
  const backdrop = group(scene),
    beach = p === "Beach",
    park = p === "Park";
  const sky = day ? "#87cae6" : light === "Warm" ? "#315979" : "#112538";
  scene.background = new T.Color(sky);
  const halo = document.createElement("canvas");
  halo.width = halo.height = 128;
  const ctx = halo.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.32, "#ffffffbc");
  g.addColorStop(0.46, "#ffffff38");
  g.addColorStop(1, "#ffffff00");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(halo);
  const glow = (x, y, z, r, color, opacity) => {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        color,
      }),
    );
    sp.position.set(x, y, z);
    sp.scale.setScalar(r);
    scene.add(sp);
  };
  scene.fog = new T.FogExp2(sky, day ? 0.059 : 0.082);
  add(
    scene,
    new T.HemisphereLight(
      day ? "#fff6df" : "#ffdfcb",
      "#baa2ad",
      day ? 1.63 : 1.57,
    ),
  );
  const key = add(
    scene,
    new T.DirectionalLight(light === "Dramatic" ? "#ff6247" : "#ffd4aa", 2.28),
    -3,
    5,
    3,
  );
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -3,
    right: 3,
    top: 4,
    bottom: -2,
    near: 0.2,
    far: 14,
  });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.009;
  add(
    scene,
    new T.DirectionalLight(day ? "#c1defa" : "#7db9ff", 1.45),
    4,
    3,
    -3,
  );
  add(scene, new T.PointLight("#ff8540", 8, 5), -1.5, 2.8, -1.25);
  box(
    scene,
    beach ? "#d59963" : park ? "#55836a" : outdoor ? "#414555" : "#854a30",
    0,
    -0.11,
    0,
    42,
    0.22,
    40,
  );
  if (!beach)
    for (let i = -6; i <= 6; i++) {
      const h = 1 + random() * 7,
        x = i * 1.55;
      box(
        backdrop,
        i % 2 ? "#324153" : "#254456",
        x,
        h * 0.5,
        -8,
        1.48,
        h,
        1.5,
      );
      for (let j = 0; j < 9; j++)
        ball(
          backdrop,
          random() > 0.5 ? "!#fdba67" : "!#75c6df",
          x + random() - 0.5,
          random() * h,
          -7.15,
          0.047 + random() * 0.054,
        );
    }
  function tree(x, z, size = 1) {
    const o = group(backdrop, x, 0, z);
    o.scale.setScalar(size);
    drum(o, wood, 0, 1, 0, 0.105, 2);
    for (let i = 0; i < 4; i++)
      ball(
        o,
        i % 2 ? "#367957" : "#226048",
        Math.cos(i * 2) * 0.32,
        1.93 + random() * 0.42,
        Math.sin(i * 2) * 0.36,
        0.52,
        0.71,
        0.55,
      );
  }
  function seat(x, z) {
    box(scene, blue, x, 0.497, z, 0.82, 0.139, 0.77, 0.068);
    box(scene, blue, x, 0.908, z - 0.365, 0.837, 0.902, 0.144, 0.07);
    for (const j of [-1, 1])
      for (const l of [-1, 1])
        drum(scene, wood, x + j * 0.302, 0.245, z + l * 0.265, 0.036, 0.49);
  }
  function car(x, z, small) {
    const g = group(scene, x, 0, z);
    if (small) g.scale.setScalar(0.66);
    const paint = small ? blue : "#b02721";
    box(g, paint, 0, 0.492, 0, 1.88, 0.586, 2.84, 0.192);
    box(g, steel, 0, 0.772, -0.86, 1.65, 0.62, 0.64, 0.139);
    box(g, paint, 0, 0.837, 1.064, 1.829, 0.297, 0.81, 0.123);
    for (const sign of [-1, 1]) {
      box(g, steel, sign * 0.864, 0.833, 0, 0.143, 0.522, 1.87, 0.046);
      box(
        g,
        "!#ffdf8c",
        sign * 0.619,
        0.606,
        1.426,
        0.384,
        0.182,
        0.065,
        0.031,
      );
      for (const zz of [-0.86, 0.873]) {
        drum(g, "#1c1c25", sign * 0.898, 0.327, zz, 0.334, 0.221).rotation.z =
          1.57;
        drum(g, "#afb6b6", sign * 1.015, 0.327, zz, 0.183, 0.023).rotation.z =
          1.57;
      }
    }
    ring(g, steel, 0, 1.031, 0.53, 0.276, 0.033).rotation.x = -0.429;
    return g;
  }
  let vehicle, hinge, train;
  if (outdoor) {
    if (beach) {
      box(backdrop, "#2986a7", 0, 0.009, -7, 30, 0.04, 10);
      ball(backdrop, "!#ffc064", 1.76, 2.52, -9, 0.709);
    }
    if (park || beach)
      for (let i = 0; i < 6; i++)
        tree(
          (i % 2 ? -1 : 1) * (1.62 + random() * 3),
          -1 - i,
          beach ? 1.52 : 1,
        );
    if (!park && !beach) {
      for (let i = -5; i < 6; i++) {
        for (const sign of [-1, 1]) {
          box(backdrop, cream, sign * 1.456, 0.008, 2 * i, 0.067, 0.012, 0.932);
          drum(backdrop, steel, sign * 2.75, 1.536, 3 * i, 0.046, 3.072);
          ball(backdrop, "!#ffcb78", sign * 2.75, 3.084, 3 * i, 0.153);
        }
      }
      const pole = group(scene, -1.191, 0, -1.79);
      drum(pole, steel, 0, 1, 0, 0.047, 2);
      box(pole, steel, 0, 2.22, 0, 0.356, 0.969, 0.31, 0.074);
      for (let i = 0; i < 3; i++)
        ball(
          pole,
          ["!#f83823", "#d29726", "#14734f"][i],
          0,
          2.515 - i * 0.294,
          0.164,
          0.117,
        );
    }
    if (p === "Station") {
      train = group(scene, 0, 0, -2.8);
      for (let j = -2; j <= 2; j++) {
        box(train, cream, 4.9 * j, 1.206, 0, 4.81, 2.161, 1.4, 0.19);
        box(train, "#c93b2b", 4.9 * j, 0.652, 0.69, 4.71, 0.246, 0.076);
        for (let i = -2; i <= 2; i++)
          box(
            train,
            blue,
            4.9 * j + i * 0.877,
            1.54,
            0.705,
            0.71,
            0.663,
            0.05,
            0.021,
          );
      }
    }
    if (drive) vehicle = car(0, 0, false);
    else if (p === "Parking" || p === "Street")
      car(1.26, -2.726, true).rotation.y = -0.91;
    if (ride) {
      for (const z of [-0.664, 0.664]) {
        ring(scene, "#28212a", 0, 0.345, z, 0.321, 0.044).rotation.y = 1.57;
        drum(scene, brass, 0, 0.653, z, 0.048, 0.639);
      }
      box(scene, blue, 0, 0.655, 0, 0.162, 0.147, 1.438, 0.052);
      box(scene, steel, 0, 1.03, 0.543, 0.746, 0.068, 0.081);
    }
  } else {
    box(scene, blue, 0, 2.395, -3.57, 18, 5, 0.196);
    // Night windows with miniature city lights
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.374;
      box(
        scene,
        day ? "#7db4c7" : "#142b42",
        x,
        2.05,
        -3.438,
        1.278,
        2.725,
        0.053,
      );
      box(scene, wood, x + 0.679, 2.059, -3.374, 0.092, 2.991, 0.128);
      for (let j = 0; j < 10; j++) {
        const r = 0.018 + random() * 0.047;
        glow(
          x + random() * 1.18 - 0.59,
          0.713 + random() * 2.449,
          -3.38,
          r * 6,
          ["#ffa54f", "#59cafa", "#ffe3a8"][j % 3],
          0.93,
        );
      }
    }
    box(scene, wood, 0, 0.667, -3.266, 15, 0.14, 0.457);
    for (const x of [-1.021, 1.134]) {
      drum(scene, steel, x, 3.622, -1.991, 0.016, 1.797);
      ball(scene, "!#ffbe64", x, 2.655, -1.991, 0.231, 0.254, 0.231);
      glow(x, 2.655, -1.71, 1.23, "#ff9233", 0.64);
      drum(scene, brass, x, 2.836, -1.991, 0.254, 0.164);
      tree(x * 1.346, -2.477, 0.791);
    }
    if (p === "Classroom" || p === "Office") {
      box(scene, wood, 0, 1.956, -2.969, 3.79, 1.716, 0.176);
      box(
        scene,
        p === "Classroom" ? "#174839" : "#f8eaad",
        0,
        1.956,
        -2.86,
        3.6,
        1.52,
        0.06,
      );
      for (let i = 0; i < 4; i++)
        box(
          scene,
          p === "Classroom" ? cream : blue,
          -0.79,
          2.485 - i * 0.217,
          -2.813,
          0.94 + random(),
          0.039,
          0.042,
        );
    }
    if (p === "Bedroom" || p === "Home") {
      box(
        scene,
        p === "Bedroom" ? cream : "#bc6138",
        -0.91,
        0.348,
        -1.84,
        2.51,
        0.637,
        1.331,
        0.181,
      );
      box(scene, blue, -0.91, 0.753, -2.435, 2.539, 1.297, 0.312, 0.135);
      for (const x of [-1.6, -0.52])
        box(scene, cream, x, 0.867, -2.018, 0.873, 0.429, 0.391, 0.19);
      if (p === "Home")
        box(scene, "#151825", 1.429, 1.636, -2.733, 1.62, 0.982, 0.142, 0.062);
    }
    if (p === "Kitchen") {
      box(scene, cream, 0, 0.513, -2.58, 6, 1.021, 0.938);
      box(scene, steel, 0, 1.034, -2.58, 6, 0.079, 1.011);
      for (let i = -4; i <= 4; i++)
        drum(
          scene,
          i % 2 ? brass : blue,
          i * 0.423,
          1.231,
          -2.494,
          0.139,
          0.319,
        );
    }
  }
  if (door) {
    hinge = group(scene, -1.065, 0, 0.401);
    box(hinge, wood, 0.368, 1.488, 0, 0.736, 2.976, 0.113, 0.044);
    for (const y of [0.81, 2.205])
      box(hinge, "#b46235", 0.368, y, 0.06, 0.607, 1.056, 0.065);
    ball(hinge, brass, 0.64, 1.236, 0.119, 0.076);
  }
  const desk =
    ["Type", "Drink"].includes(a) ||
    (["Cafe", "Restaurant", "Classroom", "Office"].includes(p) &&
      !door &&
      !["Walk", "Run", "Stand", "Drive", "Ride"].includes(a));
  if (desk || a === "Sit") {
    if (s.actor === "Both") {
      seat(-0.64, 0);
      seat(0.64, 0);
    } else seat(0, 0);
  }
  if (desk) {
    box(scene, wood, 0, 0.81, 0.875, 3.59, 0.123, 1.077, 0.046);
    for (const x of [-1.26, 1.26])
      drum(scene, steel, x, 0.413, 0.868, 0.079, 0.827);
    if (a !== "Drink") cup(scene, 0.52, 0.961, 0.905);
    if (a === "Type" || p === "Office") {
      box(scene, "#99999e", 0, 0.896, 0.709, 0.824, 0.038, 0.513);
      box(
        scene,
        "#464751",
        0,
        1.133,
        0.982,
        0.834,
        0.483,
        0.049,
        0.023,
      ).rotation.x = 0.195;
      ball(scene, cream, 0, 1.142, 1.015, 0.042);
    }
  }
  return (t, u) => {
    if (train) train.position.x = u * 4 - 2;
    if (hinge) hinge.rotation.y = doorAngle(a, u);
    if (vehicle || ride) backdrop.position.z = -((t * 4) % 6);
  };
}

export function stage(canvas, width, height, shadows = true) {
  const engine = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  engine.setSize(width, height, false);
  engine.shadowMap.enabled = shadows;
  engine.shadowMap.type = T.PCFShadowMap;
  engine.toneMapping = T.ACESFilmicToneMapping;
  engine.toneMappingExposure = 1.19;
  const camera = new T.PerspectiveCamera(36, width / height, 0.03, 55);
  let scene;
  async function load(s, cast, inspection = false) {
    if (scene) dispose(scene);
    scene = new T.Scene();
    const k = workshop(),
      room = setDress(k, scene, s);
    const pair = s.actor === "Both",
      moving = ["Walk", "Run"].includes(s.action);
    const actors = [];
    for (const role of pair ? ["Boy", "Girl"] : [s.actor]) {
      const root = k.group(scene);
      const active =
        !pair || s.who === role || (s.who === "Narrator" && role === "Boy");
      const pose = await puppet(
        k,
        root,
        cast[role],
        active ? s : { ...s, action: "Listen", mood: "Suspicious" },
      );
      actors.push({ pose, root, active, side: role === "Boy" ? -1 : 1 });
    }
    return (sec, level = 0, orbit = 0) => {
      const t = Math.floor(sec * 24) / 24,
        u = Math.min(1, t / Math.max(0.01, s.end - s.start)),
        ease = u * u * (3 - 2 * u);
      room(t, ease);
      const x = moving ? (u - 0.5) * 1.02 : 0;
      for (const { pose, active, root, side } of actors) {
        root.position.x = x + (pair ? side * 0.645 : 0);
        root.rotation.y = inspection
          ? orbit
          : pair
            ? -side * 0.566
            : moving
              ? 0.974
              : s.action.endsWith("door")
                ? 0
                : 0.124;
        pose(t, u, active ? level : 0);
      }
      const lens = s.lens,
        wide =
          lens === "Wide" || moving || inspection || s.action.endsWith("door"),
        close = ["Close", "Reaction", "Extreme"].includes(lens);
      const shotWidth = pair
        ? lens === "Shoulder"
          ? 2.215
          : 2.989
        : wide
          ? 2.564
          : {
              Extreme: 1.24,
              Close: 1.49,
              Reaction: 1.54,
              Push: 2.109 - 0.456 * ease,
              Shoulder: 1.941,
            }[lens] || 1.66;
      const distance =
        Math.max(
          shotWidth / camera.aspect,
          wide ? 3.57 : pair ? 3.219 : close ? 1.834 : 2.439,
        ) *
          1.54 +
        0.167;
      const sitting =
        ["Sit", "Drive", "Ride", "Type", "Drink"].includes(s.action) ||
        (["Restaurant", "Office", "Classroom", "Cafe"].includes(s.place) &&
          !moving &&
          !s.action.endsWith("door") &&
          s.action !== "Stand");
      const y = (wide ? 1.349 : close ? 2.042 : 1.773) - (sitting ? 0.31 : 0);
      const pan =
        lens === "Pan"
          ? (ease - 0.5) * 0.56
          : lens === "Shoulder"
            ? s.who === "Girl"
              ? -1.04
              : 1.04
            : moving
              ? 0.61
              : 0.16 - 0.123 * ease;
      const target = s.action.endsWith("door")
        ? -0.26
        : lens === "Track"
          ? x
          : 0;
      camera.position.set(
        target + distance * Math.sin(pan),
        y + (wide ? 0.324 : 0.189),
        distance * Math.cos(pan),
      );
      camera.lookAt(target, y, 0);
      engine.render(scene, camera);
    };
  }
  return {
    load,
    close() {
      if (scene) dispose(scene);
      engine.dispose();
      engine.forceContextLoss();
    },
  };
}
