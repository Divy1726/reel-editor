import {listenerPlan} from "./performance/lineBeat.js";
import {trackDrawing} from "./rig/drawingQA.js";
import {paperSet,drawSet} from "./rig/paperSet.js";
import { flatCast } from "./characterLooks.js";
import { objects } from "./directorObjects.js";
import { lane, layout } from "./staging.js";
import { modelBank } from "./worldAssets.js";
import { designFor } from "./rig/design.js";
import { cameraBeat } from "./shotPerformance.js";
import { cameraLanguage, colorScript } from "./performance/cameraEdit.js";
import { backgroundLife } from "./performance/world.js";
import { wear } from "./wardrobe.js";
import { recoverShotAction } from "./story.js";
import { inCar, carPose } from "./vehicle.js";
import { roadster } from "./roadster.js";
import { partners, fullBody, interaction, lift } from "./worldActions.js";
import { worldInfo, isWater } from "./worldCatalog.js";
import { roboticsLab } from "./roboticsLab.js";
import { buildWorld } from "./worldStage.js";
import { frameGuard } from "./frameCheck.js";
import { depthLens, roomLife } from "./depthLens.js";
import { inkActor } from "./inkActor.js";
import { dressWorld } from "./world.js";
import { setDetails, insert } from "./cutaways.js";
import {
  seated,
  gait,
  strideTime,
  seatedReach,
  ease as smooth,
} from "./gait.js";
import { callView } from "./callView.js";
import * as T from "three";
import { workshop } from "./workshop.js";
import { puppet, doorAngle } from "./puppet.js";
import { cameraCompensation, relight } from "./cinema.js";
import { cameraPath, cameraAccent } from "./direction.js";
import { dispose } from "./characters.js";
const wood = "#8e472b",
  steel = "#243247",
  brass = "#d78c41",
  cream = "#ffddad",
  blue = "#1d535d",
  green = "#318164";
// Place the seat around the actor's hip pivot. The cushion stops before the
// knees and slopes down with the thighs so the shin can pass its front edge.
function chair(k, scene) {
  const base = k.group(scene);
  const cushion = k.box(
    base,
    blue,
    0,
    0.456,
    -0.046,
    0.948,
    0.132,
    0.568,
    0.062,
  );
  cushion.rotation.x = 0.18;
  const back = k.box(base, blue, 0, 0.961, -0.33, 0.938, 0.95, 0.136, 0.066);
  back.rotation.x = -0.11;
  for (const side of [-1, 1]) {
    for (const z of [-0.239, 0.151]) {
      const height = 0.428 - z * 0.18;
      k.drum(base, wood, side * 0.377, height / 2, z, 0.036, height);
    }
  }
  // Retain grounding even in close shots where the floor is part of
  // the pre-blurred backdrop and no longer receives live shadows.
  const shadow = new T.MeshBasicMaterial({
    map: scene.userData.halo,
    color: 0x150d23,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const contact = (x, z, w, d) => {
    const patch = k.mesh(base, new T.PlaneGeometry(w, d), shadow, x, 0.003, z);
    patch.rotation.x = -Math.PI / 2;
  };
  contact(0, 0.08, 1.76, 1.9);
  for (const side of [-1, 1]) {
    contact(side * 0.16, 0.45 + side * 0.034, 0.45, 0.7);
  }
  return base;
}

async function setDress(k, scene, s) {
  const { group, ball, box, ring, drum, cup, add, random } = k;
  const { place: p, action: a, light } = s,
    day = light === "Day",
    drive = inCar(a),
    ride = a === "Ride",
    door = a.endsWith("door"),
    info = worldInfo(p),
    bespoke =
      !!s.customWorld ||
      !!(info && info.kind !== "classic" && !(drive && p === "Car Interior")),
    outdoor =
      drive ||
      ride ||
      [
        "Street",
        "Highway",
        "Park",
        "Parking",
        "Station",
        "Rooftop",
        "Town",
        "Beach",
      ].includes(p);
  const backdrop = group(scene),
    beach = info?.kind === "shore",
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
  scene.userData.halo = map;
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
  scene.fog = new T.FogExp2(sky, day ? 0.022 : 0.039);
  add(
    scene,
    new T.HemisphereLight(
      day ? "#fff6df" : "#ffdfcb",
      "#baa2ad",
      day ? 1.22 : 0.915,
    ),
  );
  const key = add(
    scene,
    new T.DirectionalLight(light === "Dramatic" ? "#ff6247" : "#ffd4aa", 2.96),
    -3,
    4,
    4,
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
  key.shadow.normalBias = 0.006;
  key.shadow.bias = -0.00018;
  key.shadow.radius = 3.5;
  add(
    scene,
    new T.DirectionalLight(day ? "#c1defa" : "#7db9ff", 2.75),
    4,
    3,
    -3,
  );
  add(scene, new T.PointLight("#ff8540", 8, 5), -1.5, 2.8, -1.25);
  if(paperSet(s)){
    scene.userData.live=true;
    scene.userData.dressing=[];
    map.dispose();
    return ()=>{};
  }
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
  if (!bespoke && p !== "Town")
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
  let hinge, train;
  const vehicle = drive ? roadster(k, scene, s) : null;
  if (!bespoke && outdoor) {
    if (park)
      for (let i = 0; i < 6; i++)
        tree((i % 2 ? -1 : 1) * (1.62 + random() * 3), -1 - i, 1);
    if (!drive && !park && p !== "Rooftop" && p !== "Town") {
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
    if (!drive && (p === "Parking" || p === "Street"))
      car(1.26, -2.726, true).rotation.y = -0.91;
  } else if (!bespoke) {
    box(scene, blue, 0, 4.395, -3.57, 24, 9, 0.196);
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
    if (!["Home", "Bedroom"].includes(p))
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
    if (p === "Home" && (s.family || s.sofa)) {
      box(scene, "#aa5942", 0, 0.265, -1.54, 3.86, 0.53, 1.15, 0.16);
      box(scene, "#af553d", 0, 0.76, -1.98, 3.88, 1.34, 0.344, 0.17);
      for (const q of [-1, 1]) {
        box(
          scene,
          "#b76448",
          1.83 * q,
          0.514,
          -1.538,
          0.28,
          0.863,
          1.24,
          0.118,
        );
        box(
          scene,
          "#ffd198",
          (s.sofa ? 1.13 : 0.41) * q,
          0.824,
          -1.673,
          0.718,
          0.723,
          0.229,
          0.113,
        ).rotation.z = q * 0.19;
      }
    } else if (p === "Bedroom" || p === "Home") {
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
  if (!s.family && !s.sofa) setDetails(k, scene, p);
  dressWorld(k, scene, p, light);
  const environment =
    drive && p === "Car Interior" && !s.customWorld
      ? null
      : s.labBeat
        ? roboticsLab(k, scene, s)
        : await buildWorld(k, scene, s);
  scene.userData.live =
    drive || !!environment || bespoke || !!s.sofa || !!s.family;
  const dressing = scene.children.filter((x) => !x.isLight);
  if (door) {
    hinge = group(scene, -1.065, 0, 0.401);
    box(hinge, wood, 0.368, 1.488, 0, 0.736, 2.976, 0.113, 0.044);
    for (const y of [0.81, 2.205])
      box(hinge, "#b46235", 0.368, y, 0.06, 0.607, 1.056, 0.065);
    ball(hinge, brass, 0.64, 1.236, 0.119, 0.076);
  }
  const desk =
    !s.labBeat &&
    !fullBody(a) &&
    (!bespoke ||
      [
        "Candlelight Dinner",
        "Coffee Patio",
        "Beach Cafe",
        "Lab",
        "Meeting Room",
        "Coworking",
        "Cafeteria",
        "Food Court",
      ].includes(p)) &&
    !["Take seat", "Get up"].includes(a) &&
    (s.context?.posture !== "Stand" ||
      ["Read", "Drink", "Type", "Sit"].includes(a)) &&
    ((p==="Meeting Room" && a==="Sit") || ["Type", "Drink", "Read"].includes(a) ||
      (["Cafe", "Restaurant", "Classroom", "Office", "Library"].includes(p) &&
        !door &&
        !["Walk", "Run", "Dance", "Stand", "Drive", "Ride"].includes(a)));
  scene.userData.desk = desk || !!s.labBeat;
  if (desk) {
    const tableWidth=Math.max(3.59,(s.discussion?.length||0)*1.34+.22);
    if (!["Take seat", "Get up"].includes(a))
      box(scene, "#713620", 0, 0.402, 1.264, tableWidth-.07, 0.759, 0.154, 0.031);
    box(scene, wood, 0, 0.81, 0.875, tableWidth, 0.123, 1.077, 0.046);
    for (const x of [-1.26, 1.26])
      drum(scene, steel, x, 0.413, 0.868, 0.079, 0.827);
    if (!["Drink", "Toast", "Freeze"].includes(a))
      cup(scene, 0.525, 0.961, 0.868);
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
  scene.userData.dressing = dressing;
  return (t, u, x) => {
    environment?.(t, s.labBeat ? u : x);
    if (train) train.position.x = u * 4 - 2;
    if (hinge) hinge.rotation.y = doorAngle(a, u);
    vehicle?.(t);
    if (ride) backdrop.position.z = -((t * 4) % 6);
  };
}

async function placeObject(scene, s) {
  const entry = objects[s.prop];
  if (!entry) return;
  const [key, width] = entry;
  const place = await modelBank([key]);
  const side = s.propSide === "Left" ? -1 : 1;
  const scale = Number(s.propScale || 1);
  const w = width * scale;
  const distance = 0.52 + Math.max(0.75, w * 0.5);
  const x = side * ((s.actor === "Both" ? 0.97 : 0.55) + w * 0.21);
  place(
    scene,
    key,
    x,
    0,
    -distance,
    w,
    -side * 0.38,
    3.7 * scale,
  ).userData.frameBlocker = true;
}

export function stage(canvas, width, height, shadows = true, preserve = true, preview = false) {
  const engine = new T.WebGLRenderer({
    canvas,
    antialias: shadows || preserve,
    powerPreference: "high-performance",
    alpha: false,
    preserveDrawingBuffer: preserve,
  });
  engine.setSize(width, height, false);
  engine.shadowMap.enabled = shadows;
  engine.shadowMap.type = T.PCFShadowMap;
  engine.toneMapping = T.ACESFilmicToneMapping;
  engine.toneMappingExposure = 1.19;
  const camera = new T.PerspectiveCamera(36, width / height, 0.05, 55);

  let scene,
    plate,
    focusPass,
    disposed = false;
  let conference;
  function clear() {
    conference?.close();
    conference = undefined;
    if(scene?.background?.isTexture && scene.background!==plate)scene.background.dispose();
    plate?.dispose();
    focusPass?.dispose();
    focusPass = null;
    if (scene) {
      scene.traverse((n) => {
        if (n.isInstancedMesh) n.dispose();
      });
      dispose(scene);
    }
    plate = scene = null;
  }
  // Blur only the static set, once per shot. The actor and the table stay
  // live in 3D. A slightly overscanned background prevents dark blur borders.
  function backdrop() {
    const props = scene.userData.dressing;
    const visible = scene.children.filter(
      (o) => !o.isLight && !props.includes(o) && o.visible,
    );
    visible.forEach((o) => (o.visible = false));
    engine.render(scene, camera);
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    const ctx = image.getContext("2d"),
      r = Math.min(width, height) * 0.009;
    ctx.filter = "blur(" + r + "px) saturate(1.26) brightness(.79)";
    ctx.drawImage(canvas, -r * 3, -r * 3, width + r * 6, height + r * 6);
    ctx.filter = "none";
    const vignette = ctx.createRadialGradient(
      width / 2,
      height * 0.43,
      0,
      width / 2,
      height * 0.43,
      Math.max(width, height) * 0.62,
    );
    vignette.addColorStop(0, "rgba(32,18,20,0)");
    vignette.addColorStop(1, "rgba(22,7,15,.44)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    plate = new T.CanvasTexture(image);
    plate.colorSpace = T.SRGBColorSpace;
    scene.background = plate;
    visible.forEach((o) => (o.visible = true));
    props.forEach((o) => (o.visible = false));
  }
  async function load(s, cast, inspection = false) {
    if (!inspection && s.call && s.discussion?.length && !s.insert) {
      clear();
      const next = await callView(stage,engine,camera,width,height,s,cast);
      if (disposed) { next.close(); return () => {}; }
      conference=next;
      return next.draw;
    }
    const group = !inspection && s.actor==="Both" && (!s.focus || s.focus==="Performance") ? s.discussion : null;
    if(!group && s.discussion)s={...s,discussion:undefined};
    if (!inspection && s.roleCast) cast = { ...cast, ...s.roleCast };
    const coverage={voiced:0,opened:0};
    const offset = s.motionWindow ? s.start - s.motionWindow.start : 0;
    if (s.motionWindow) s = { ...s, ...s.motionWindow };
    s = recoverShotAction(s);
    s = {...s, performanceLayer: s.performanceLayer ?? (s.look === 'M2D')};
    if (s.mood === "Sarcastic")
      s = { ...s, mood: "Smirk", expression: "Sarcastic" };
    if (partners.includes(s.action) && !s.hidden && !s.context?.remote)
      s = { ...s, actor: "Both" };
    let photo;
    const cut = s.focus && s.focus !== "Performance";
    if (s.focus === "Story") {
      // The same post can be seen by either speaker. Pose a single fixed
      // photograph, independent of the viewing actor, time or camera angle.
      const lead = s.context?.lead || "Boy",
        guest = lead === "Boy" ? "Girl" : "Boy";
      const together = !!s.context?.friend;
      const other = {
        ...cast[lead],
        style: cast[lead].style === "cap" ? "curly" : "cap",
        model: null,
        shirt: "#ebe0bc",
        jacket: cast[lead].style === "cap" ? "#178362" : "#365890",
        skin: "#9e542d",
        hair: "#491d13",
        stubble: false,
      };
      const pose = await load(
        {
          start: 1,
          end: 3,
          light: s.light,
          who: lead,
          portrait: true,
          costumes: s.costumes && { [lead]: s.costumes[lead] },
          look: s.look,
          place: s.context?.base || s.place,
          focus: "Performance",
          action: "Drink",
          lens: "Medium",
          actor: together ? "Both" : lead,
          mood: "Happy",
        },
        { ...cast, [guest]: other },
      );
      if (disposed) return () => {};
      pose(0.26, 0);
      photo = document.createElement("canvas");
      photo.width = photo.height = 512;
      const l = Math.min(width, height);
      photo
        .getContext("2d")
        .drawImage(
          canvas,
          (width - l) / 2,
          (height - l) * (together ? 0.459 : 0.43),
          l,
          l,
          0,
          0,
          512,
          512,
        );
    }
    clear();
    scene = new T.Scene();
    const k = workshop(s.look);
    // Keep close-ups and every export full resolution, including small call tiles.
    if(preview && width<=540 && ["Wide","Track","Medium"].includes(s.lens))
      k.textureScale = s.lens === "Medium" ? .875 :
        s.discussion?.length >= 3 ? .5 : s.actor === "Both" ? .625 : .75
    if (s.look === "M2D") k.motion = await import("./rig/m2d/performance.js");
    if (s.look === "Toon" || s.look === "M2D" || s.look === "Ink") k.makeCutout = (await import("./rig/cutout.js")).makeCutout;
    const room = await setDress(
        k,
        scene,
        cut ? { ...s, action: "Stand", context: {} } : { ...s, drawnDriver: flatCast(s.look,cast[s.actor === "Both" ? "Boy" : s.actor]) },
      );
    if (disposed) {
      dispose(scene);
      return () => {};
    }
    if(!cut && paperSet(s)){
      for(const obj of scene.userData.dressing) obj.visible=false;
      const lead = s.actor==="Both" ? "Boy" : s.actor;
      await drawSet(scene,s,width,height,cast[lead]?.stageTwo ? cast[lead].id : undefined);
      if (disposed) return () => {};
    }
    relight(scene, s);
    const items = cut || inspection ? [] : layout(s.decor);
    if (items.length) {
      const drawProp = await modelBank(items.map((p) => p.name));
      if (disposed) return () => {};
      for (const p of items) {
        const mesh = drawProp(
          scene,
          p.name,
          p.x,
          0,
          p.z,
          p.width,
          (p.yaw * Math.PI) / 180,
          3.7 * p.scale,
        );
        mesh.userData.frameBlocker = true;
      }
    }
    if (!cut && s.prop && s.prop !== "None") {
      await placeObject(scene, s);
      scene.userData.live = true;
    }
    const driver = s.driver || (s.action === "Passenger" ? "Girl" : "Boy");
    const auto = !cut && inCar(s.action),
      hood = auto && s.action === "Sit on hood";
    const reveal =
      !auto && !inspection && !cut && s.lens === "Reveal" && s.actor !== "Both";
    const fox =
      !inspection && !cut && s.fox && s.fox !== "None"
        ? await (await import("./animal.js")).foxActor(scene, s)
        : null;
    if (disposed) {
      dispose(scene);
      return () => {};
    }
    const life = roomLife(k, scene, s);
    const playProp = !cut && interaction(k, scene, s);
    const paired = partners.includes(s.action),
      hug = s.action === "Hug",
      lying = s.action === "Lie down",
      swim = s.action === "Swim" && isWater(s.place),
      carMove = ["Enter car", "Exit car"].includes(s.action);

    const cycling = !cut && s.action === "Ride";
    const pair = s.actor === "Both",
      moving = !cut && ["Walk", "Run", "Sprint"].includes(s.action);
    const hugInset = hug && pair && !group && s.performanceLayer && s.stageTwoEvaluator!==false &&
      s.pure2d!==false && ["M2D","Toon","Ink"].includes(s.look) && cast.Boy?.stageTwo && cast.Girl?.stageTwo
      ? .433 : .304;
    const actors = [],
      detail = cut && insert(k, scene, s, photo);
    if (!cut)
      for (const [index,role] of (group ? group.map(m=>m.role) : pair ? ["Boy","Girl"] : [s.actor]).entries()) {
        const member = group?.[index];
        const person = member?.person || cast[role];
        const root = k.group(scene);
        const active = member ? member.speaking :
          !pair ||
          s.who === role ||
          (s.who === "Narrator" && role === (s.context?.lead || "Boy"));
        const shot = {
          ...s,
          ...(s.score?.presenter && !pair && !group && {who:role,offscreen:false}),
          ...(hug && {hugInset}),
          adult: !!person?.portrait,
          passive: !active,
          dialogueText:s.text, dialogueMood:s.expression||s.mood,
          reaction: active ? null : listenerPlan(s,index),
          actingCue: active ? s.actingCue : "Off",
          gesture: active ? s.gesture : "Auto",
          side: role,
          observeSpeech: (p,v,at)=>{
            if(s.scoreCut!=="simulation" && !shot.passive && shot.action!=="Listen" && v>.075 && at<(s.speechEnd??s.end) && !s.offscreen && (s.who===role||s.score?.presenter)){
              coverage.voiced++;
              if(p.volume>.045)coverage.opened++;
            }
          },
          action: s.action === "Couple dance" ? "Dance" : s.action,
        };
        if (
          !active &&
          !moving &&
          !paired &&
          !["Dance", "Swim", "Jump", "Clap", "Cheer"].includes(s.action)
        )
          Object.assign(shot, {
            action: s.portrait ? "Wave" : seated(s) ? "Sit" : "Listen",
            mood: s.portrait ? "Happy" : auto ? "Calm" : "Suspicious",
          });
        if (member && !active) Object.assign(shot,{
          who:"Narrator", offscreen:true, words:[], mouthCues:[], text:"",
          action:seated(s)?"Sit":"Listen",mood:index%2?"Calm":"Deadpan",
          expression:"Calm",gesture:"Auto",performance:null,marks:false,
          previousAction:undefined, start:s.start,end:s.end,
        });
        if (auto && pair)
          shot.action = hood
            ? s.action
            : role === driver
              ? s.action === "Passenger"
                ? "Parked car"
                : s.action
              : "Passenger";
        const transition = ["Take seat", "Get up"].includes(shot.action);
        const seat =
          !carMove &&
          !s.family &&
          !s.sofa &&
          !auto &&
          !["Drive", "Ride"].includes(s.action) &&
          (transition || seated(shot))
            ? chair(k, scene)
            : null;
        const ink = flatCast(s.look, person);
        if (ink && s.look==="Ink" && s.observeInk) shot.observeInk=sample=>s.observeInk(sample,role);
        if (ink && (s.look==="Toon" || s.look==="M2D")) {
          if(seat) seat.visible=false;
          const observe=trackDrawing(coverage,shot);
          shot.observeInk=s.observeInk ? sample=>{observe(sample);s.observeInk(sample,role);} : observe;
        }
        if (s.subtle) shot.marks = false;
        const outfit = member?.outfit || s.costumes?.[role];
        const costume = outfit
          ? wear(person, outfit, role)
          : s.vacation
            ? { ...person, jacket: "#008079", shirt: "#ffe1a8" }
            : person;
        if (outfit) {
          shot.sunglasses = outfit.sunglasses;
          shot.vacation = outfit.style === "tropical";
        }
        if (!costume.model) {
          const design = designFor(costume);
          root.scale.x = 1 + design.frame * 0.00115;
          if (ink && !seat && !auto && !hood && !shot.sofa && !shot.family)
            root.scale.y += design.height * 0.0006;
        }
        const pose = ink
          ? await inkActor(
              k,
              root,
              costume,
              shot,
              !!seat || hood || s.family || s.sofa,
            )
          : await puppet(k, root, costume, shot);
        if (disposed) {
          dispose(root);
          return () => {};
        }
        actors.push({
          seat,
          transition,
          role,
          pose,
          root,
          active,
          ink,
          index,
          side: role === "Boy" ? -1 : 1,
        });
      }
    // Silent supporting cast use their own rigs, never either caller's voice.
    const family = [];
    let supporting;
    if (!inspection && !cut && !auto && !s.family && s.extra?.person) {
      const { person, side, action, mood } = s.extra;
      const q = side === "Left" ? -1 : 1;
      // A separate pose closure and root even when both actors share a definition.
      const root = k.group(scene, q * (pair ? 1.83 : 1.16), 0, -0.38);
      root.scale.setScalar(0.873);
      root.rotation.y = -q * 0.24;
      const role = q < 0 ? "Girl" : "Boy";
      const support = {
        ...s,
        actor: role,
        side: role,
        action,
        mood: mood === "Sarcastic" ? "Smirk" : mood,
        expression: mood,
        who: "Narrator",
        text: "",
        mouthCues: [],
        words: [],
        passive: true,
        offscreen: true,
        drink: false,
        hidden: false,
        gesture: "Auto",
        actingCue: "Off",
        previousAction: undefined,
        performance: null,
        sofa: false,
        marks: false,
        context: {},
      };
      supporting = { root, q };
      family.push(
        flatCast(s.look, person)
          ? await inkActor(k, root, person, support, false)
          : await puppet(k, root, person, support),
      );
      if (disposed) {
        dispose(root);
        return () => {};
      }
    }
    if (s.family && !cut && s.place === "Home" && !pair) {
      for (const q of s.motherOnly ? [-1] : [-1, 1]) {
        const root = k.group(
          scene,
          q * (s.motherOnly ? 0.607 : 1.116),
          0.002,
          -1.152,
        );
        root.scale.setScalar(0.946);
        root.rotation.y = flatCast(s.look, {}) ? 0 : -q * 0.137;
        const relative = {
          style: q < 0 ? "bob" : "curly",
          skin: q < 0 ? "#c68858" : "#ab6239",
          hair: q < 0 ? "#594456" : "#797587",
          jacket: q < 0 ? "#9c395e" : "#414267",
          shirt: q < 0 ? "#ffe9aa" : "#dce5ec",
          stubble: q > 0,
        };
        const shot = {
          ...s,
          actor: q < 0 ? "Girl" : "Boy",
          side: q < 0 ? "Girl" : "Boy",
          actingCue: "Off",
          passive: true,
          gesture: "Auto",
          context: { posture: "Sit" },
          action: q < 0 ? "Wave" : "Sit",
          mood: "Happy",
          who: "Narrator",
          words: [],
          mouthCues: [],
          marks: false,
          offscreen: true,
          hidden: false,
          drink: false,
          sunglasses: false,
          vacation: false,
        };
        family.push(
          flatCast(s.look, relative)
            ? await inkActor(k, root, relative, shot, true)
            : await puppet(k, root, relative, shot),
        );
      }
    }
    let foreground;
    if (reveal) {
      const role = s.actor === "Girl" ? "Boy" : "Girl";
      const root = k.group(scene);
      const extra = {
        ...s,
        passive: true,
        actingCue: "Off",
        gesture: "Auto",
        side: role,
        who: "Narrator",
        mood: "Confused",
        action: seated(s) ? "Sit" : "Listen",
        words: [],
        mouthCues: [],
        offscreen: true,
      };
      if (!flatCast(s.look, cast[role])) {
        const pose = await puppet(
          k,
          root,
          wear(cast[role], s.costumes?.[role], role),
          extra,
        );
        foreground = { root, pose };
      }
      focusPass = depthLens(engine, width, height, camera);
    }
    const lens = s.lens,
      transition = ["Get up", "Take seat"].includes(s.action);
    const wide =
      lens === "Wide" ||
      fullBody(s.action) ||
      s.action === "Dance" ||
      moving ||
      transition ||
      inspection ||
      s.action.endsWith("door");
    const close = ["Close", "Reaction", "Extreme"].includes(lens);
    const blur =
      !playProp &&
      !scene.userData.live &&
      !reveal &&
      (cut ||
        (!moving &&
          !wide &&
          !["Drive", "Ride"].includes(s.action) &&
          s.place !== "Station"));
    const span = Math.max(0.01, s.end - s.start),
      side = s.actor === "Girl" ? -1 : 1;
    const blockers = [];
    scene.traverse((o) => {
      if (blockers.length < 12 && o.userData.frameBlocker) blockers.push(o);
    });
    const guard = frameGuard({
      blockers,
      wide: wide && !auto && !reveal && !cut && !scene.userData.desk,
    });
    const seatedFullBody =
      !pair &&
      !wide &&
      !cut &&
      !scene.userData.desk &&
      actors[0]?.seat &&
      ["Medium", "Shoulder"].includes(lens) &&
      camera.aspect < 0.65;
    const performance =
      !inspection &&
      !cut &&
      !auto &&
      !pair &&
      !s.family &&
      !s.edited &&
      !s.locked
        ? s.performance
        : null;
    const rim =
      performance && (performance.accent || performance.flash)
        ? new T.PointLight(performance.accent ? "#ff1835" : "#8edcff", 0, 3.4)
        : null;
    if (rim) {
      rim.position.set(
        performance.accent ? 0.85 : -0.48,
        1.86,
        performance.accent ? -0.6 : 0.79,
      );
      scene.add(rim);
    }
    const forward =
      cycling || scene.userData.live || worldInfo(s.place)?.kind !== "classic"
        ? Math.PI / 2
        : 1.19;
    const terrain =
      !inspection && !auto && !cut && !s.family && !s.sofa
        ? scene.userData.ground
        : null;
    const route =
      moving || cycling
        ? terrain?.route ||
          lane([...items, ...(terrain?.blocks || [])], forward, pair)
        : null;
    const naturalCast =
      actors.length > 0 &&
      actors.every(
        ({ role, root }) => cast[role]?.model && root.userData.faceAnchor,
      );
    const intimate =
      naturalCast &&
      !inspection &&
      !cut &&
      !auto &&
      !group &&
      !reveal &&
      !moving &&
      !s.family &&
      !s.sofa &&
      !s.labBeat &&
      !s.cameraPath &&
      (close || (pair && s.action === "Hold hands" && lens === "Medium"));
    const accentTime = cameraAccent(s);
    const draw = (sec, level = 0, orbit = 0) => {
      if (disposed) return;
      const t = Math.min(span, Math.max(0, sec + offset)),
        u = t / span,
        ease = u * u * (3 - 2 * u);

      const move = performance && cameraBeat(performance, u, t);
      if (rim) rim.intensity = performance.accent ? 2.9 : move.pulse * 1.35;
      life(t);
      scene.userData.animatePlate?.(t);
      fox?.(t);
      for (const pose of family) pose(t + s.start, u, 0);

      const motion = gait(s.action, strideTime(s, t));

      const travel = cycling
        ? (t - span * 0.5) * 2.036
        : moving
          ? motion.travel -
            (s.travelCenter ?? gait(s.action, strideTime(s, span * 0.5)).travel)
          : 0;
      const position = route?.(travel);
      const heading = position?.heading ?? forward,
        x = position?.x ?? Math.sin(heading) * travel,
        z = position?.z ?? Math.cos(heading) * travel;
      const elevation = terrain?.height(x, z) || 0;
      room(t, ease, x);
      keyFollow(scene, x, z);
      for (const {
        role,
        pose,
        root,
        side: q,
        index,active,ink,
        transition: changing,
      } of actors) {
        const embrace = smooth(u * 3.12);
        const car = carMove
          ? smooth((s.action === "Enter car" ? u : 1 - u) * 1.41 - 0.26)
          : 0;
        const gap = hug
          ? 0.731 - hugInset * embrace
          : s.action === "Hold hands"
            ? (naturalCast ? 0.45 : 0.61)
            : s.action === "Couple dance"
              ? 0.716 + 0.042 * Math.sin((t + s.start) * 6.283)
              : 0.656;
        root.position.set(
          x +
            (pair ? q * gap : s.family && s.motherOnly ? 0.607 : 0) +
            (lying ? 1.23 : 0),
          lying
            ? 1.142
            : swim
              ? -1.238 + 0.048 * Math.sin(5 * t)
              : lift(s.action, u) - 0.26 * car,
          z -
            ((s.family || s.sofa) && !pair ? 1.098 : 0) -
            car * 0.8 +
            (hug ? 0.293 * q * embrace : 0) +
            (changing ? seatedReach * (1 - seated(s, u)) : 0),
        );
        root.rotation.z = lying ? Math.PI / 2 : 0;
        root.rotation.x = 0.287 * Math.sin(car * Math.PI);
        root.rotation.y = inspection
          ? orbit
          : cycling
            ? heading
            : pair && !moving
              ? -q *
                (hug
                  ? 1.283
                  : s.action === "Couple dance"
                    ? 0.635 + Math.sin(t * 3.14) * 0.15
                    : s.portrait
                      ? 0.24
                      : 0.394)
              : moving
                ? heading
                : s.action.endsWith("door") || transition
                  ? 0
                  : side * 0.095;
        if (auto) {
          root.position.x = pair
            ? (role === driver ? -1 : 1) * 0.586
            : hood
              ? 0
              : s.action === "Passenger"
                ? 0.586
                : -0.586;
          root.position.y =
            (hood ? 0.419 : 0.015) +
            carPose(s.action, (s.start || 0) + t).bounce;
          root.position.z = hood ? 1.722 : -0.183;
          root.rotation.y = 0;
        }
        if (terrain)
          root.position.y += terrain.height(root.position.x, root.position.z);
        if(group){
          const lane=index-(group.length-1)/2;
          const speaker=group.findIndex(m=>m.speaking);
          root.position.x=lane*1.34;
          root.position.z=-Math.abs(lane)*.09;
          root.rotation.y=ink?0:active||speaker<0?-lane*.12:Math.sign(speaker-index)*.36;
        }
        if(s.score && !inspection && !pair && !group && !ink && !s.sofa && !s.edited && !s.locked && ["Talk","React","Stand","Listen","Check phone","Call"].includes(s.action)){
          const time=s.start+t, dt=time-s.score.stress;
          const lift=Math.exp(-(((dt-.16)/.28)**2)), side=role==="Boy"?1:-1;
          root.rotation.z+=side*(.014*Math.sin(time*1.93)+.011*Math.sin(time*3.26)+.021*lift);
          root.rotation.x+=.009*Math.sin(time*2.73)+(s.score.twist?-.049:.022)*lift;
          root.rotation.y+=side*(.038*Math.sin(time*1.38)+.048*lift);
        }
        pose(t, u, (group ? active : s.who === role || s.score?.presenter) ? level : 0);
        if(coverage.voiced || coverage.drawn) Object.assign(guard.measurements,coverage);
        if (carMove) {
          root.position.x += 0.514 - 1.324 * car;
          root.position.z += 0.222 - 1.153 * car;
          root.position.y += 0.262 * car;
          root.rotation.y -= 0.762 * Math.sin(car * Math.PI);
        }
      }
      if (playProp)
        playProp(t, u, actors.find((person) => person.active)?.root);
      const rate = s.pace === "Quick" ? 1.35 : s.pace === "Slow" ? 0.79 : 1;
      const push = smooth(Math.min(1, u * rate));
      const baseWidth =
        s.sofa && lens === "Medium"
          ? 2.95
          : auto
            ? wide || pair || hood
              ? 4.217
              : close
                ? 1.865
                : 2.982
            : s.family && wide
              ? s.motherOnly
                ? 2.86
                : 3.514
              : s.lift && wide
                ? 3.038 - 0.59 * push
                : ["Beach Party", "Rooftop Party"].includes(s.place) && wide
                  ? 4.27 - 0.25 * smooth(((s.start || 0) + t) / 2.4)
                  : s.subtle && close
                    ? 1.527 +
                      0.1 * Math.cos(((s.start || 0) + t) * 0.74) -
                      (s.holdReaction ? 0.14 * push : 0)
                    : lying
                      ? 3.61
                      : carMove
                        ? 4.86
                        : pair
                          ? lens === "Shoulder"
                            ? 2.364
                            : 2.759
                          : wide
                            ? transition
                              ? 2.68
                              : 2.47
                            : {
                                Extreme: 1.276,
                                Close: 1.515,
                                Reaction: 1.47,
                                Push:
                                  1.745 -
                                  (s.intent === "Tense" ? 0.395 : 0.296) * push,
                                Shoulder: 1.813,
                              }[lens] || 1.778;
      const path =
        inspection || auto || cut ? null : cameraPath(s, (s.start || 0) + t, accentTime);
      const shotWidth = path
        ? Math.max(1.26, baseWidth * path.scale)
        : move
          ? Math.max(
              1.26,
              (close && performance.close ? 1.47 : baseWidth) * move.scale,
            )
          : baseWidth;
      const frameHeight = Math.max(
        // Allow room for the full hand silhouette in portrait shots.
        Math.max(shotWidth, ["Wave", "Point"].includes(s.action) ? 2.14 : 0) /
          camera.aspect,
        seatedFullBody ? 3.23 : 0,
        s.action === "Jump"
          ? 4.15
          : wide
            ? 3.55
            : pair
              ? 3.29
              : close
                ? 1.638
                : 2.329,
      );
      const distance = frameHeight * 1.538 + 0.177;
      const sitting = seated(s, u);
      const y =
        elevation +
        (s.action === "Couple dance"
          ? 1.148
          : swim
            ? 0.847
            : lying
              ? 1.04
              : s.action === "Jump"
                ? 1.659
                : wide || seatedFullBody || (s.sofa && !close)
                  ? 1.327
                  : (close ? 1.957 : 1.717) - sitting * 0.3);
      const yaw = path
        ? path.yaw
        : auto
          ? inspection
            ? orbit
            : hood
              ? 0.266
              : wide
                ? -0.391 - 0.106 * push
                : -0.141
          : s.family
            ? 0
            : move && !moving
              ? move.yaw
              : s.subtle
                ? -0.036 + 0.088 * Math.sin((t + (s.start || 0)) * 0.495)
                : cycling
                  ? 0.327
                  : s.action === "Couple dance" && !s.portrait
                    ? 0.192 * (2 * push - 1)
                    : s.portrait
                      ? 0
                      : transition
                        ? actors.some(a => a.ink)
                          ? 0
                          : 0.97
                        : lens === "Pan"
                          ? (push - 0.5) * 0.56
                          : lens === "Shoulder"
                            ? -side * (pair ? 0.674 : 0.828)
                            : moving
                              ? 0.225
                              : -side *
                                (0.122 +
                                  0.077 *
                                    (s.who === "Narrator" || lens === "Push"
                                      ? ease
                                      : 0.5));
      const lead =
        path?.lead && moving
          ? path.lead *
            Math.cos(yaw) *
            Math.sin(heading) *
            Math.sin(Math.PI * u)
          : 0;
      const target = auto
        ? wide || pair || hood
          ? 0
          : actors[0].root.position.x
        : x +
          lead +
          (transition && !actors.some(a => a.ink)
            ? -0.614
            : s.action.endsWith("door")
              ? -0.25
              : moving
                ? 0.094
                : pair
                  ? 0
                  : side * (lens === "Reaction" ? 0.105 : 0.037));
      camera.position.set(
        target + distance * Math.sin(yaw),
        y +
          (path?.rise || 0) +
          (auto
            ? wide
              ? 1.027
              : 0.561
            : wide && s.place === "Beach Party"
              ? s.lift
                ? 0.618
                : 1.48
              : wide
                ? 0.398
                : 0.131),
        z -
          (s.sofa ? 1.098 : 0) +
          distance * Math.cos(yaw) +
          (auto ? (hood ? 1.561 : 0.42) : 0),
      );
      camera.lookAt(target, y, hood ? 1.66 : s.family || s.sofa ? -1.1 : z);
      for (const { root, ink, seat } of actors) {
        if (ink && !group) root.rotation.y = yaw;
        if (seat) {
          seat.position.x = root.position.x;
          if(group)seat.position.z=root.position.z;
          // Only the flat cast faces a moving camera. Keep its chair fixed.
          seat.rotation.y = ink && lens !== "Shoulder" ? 0 : root.rotation.y;
        }
      }
      if (detail) {
        detail(t, ease);
        const phone = ["Clock", "Story", "Silent", "Map", "Message"].includes(s.focus);
        const dist =
          Math.max(
            phone ? 1.123 : 1.636,
            (phone ? 1.124 : 1.529) / camera.aspect,
          ) * 1.539;
        const aim = s.focus === "Guitar" ? 1.647 : 1.563;
        camera.position.set(
          0.18 - 0.199 * ease,
          aim + 0.14,
          0.68 + Math.max(2.44, dist) * (1 - 0.055 * ease),
        );
        camera.lookAt(0, aim, 0.41);
      }
      if (reveal) {
        const pan = smooth(u * 1.45);
        const heightAtSubject = Math.max(
          3.14,
          (3.14 - 1.31 * pan) / camera.aspect,
        );
        const focusY = 1.87 - 0.3 * sitting;
        const offset = side * (0.56 - 0.49 * pan);
        camera.position.set(offset, focusY + 0.69 - 0.54 * pan, 8.4);
        camera.lookAt(side * (0.34 - 0.24 * pan), focusY, 0);
        camera.zoom = (8.4 * Math.tan(Math.PI / 10) * 2) / heightAtSubject;
        if (foreground) {
          foreground.root.position.set(side * 0.908, 0, 4.48);
          foreground.root.rotation.y = Math.PI + side * 0.47;
          foreground.pose(t, u, 0);
        }
      } else camera.zoom = 1;
      camera.updateProjectionMatrix();
      const lab =
        s.labBeat &&
        !inspection &&
        !cut &&
        !pair &&
        !moving &&
        !s.family &&
        !s.sofa;
      const insert =
        lab && (s.scoreCut==="simulation" || (!s.score &&
        s.cameraMove !== "Steady" &&
        u >
          ({ scan: 0.2, model: 0.56, world: 0.5, sensor: 0.27 }[s.labBeat] ??
            0.4) &&
        [
          "lesson",
          "build",
          "motion",
          "scan",
          "model",
          "world",
          "sensor",
        ].includes(s.labBeat)));
      if (lab) {
        const close = s.lens === "Close" || s.lens === "Reaction";
        const distance = close
          ? 4.1
          : Math.max(5.6, 3.55 / camera.aspect) + (s.lens === "Wide" ? 1.5 : 0);
        const travel = s.cameraMove === "Steady" ? 0 : ease;
        camera.zoom = 1;
        camera.position.set(
          0.15 - 0.3 * travel,
          2.15,
          distance - 0.28 * travel,
        );
        camera.lookAt(-0.045, close ? 1.94 : 1.59, 0);
        if (insert) {
          const rover = s.labBeat === "build";
          const distance = Math.max(2, 1.52 / camera.aspect) - 0.22 * ease;
          camera.position.set(
            rover ? -0.13 + 0.5 * ease : -0.25 + 0.35 * ease,
            rover ? 1.65 : 1.53,
            (rover ? 1.09 : 0.72) + distance,
          );
          camera.lookAt(
            rover ? 0.48 : -0.66,
            rover ? 1.13 : 1.27,
            rover ? 1.09 : 0.72,
          );
        }
        camera.updateProjectionMatrix();
      }
      if (path?.dolly && !reveal && !s.labBeat)
        cameraCompensation(
          camera,
          new T.Vector3(target, y, s.family || s.sofa ? -1.1 : z),
          path.dolly,
        );
      if (supporting && s.lens === "Wide") {
        // Keep the support out of the reverse shot's line of sight. Fit the
        // complete group horizontally even on a portrait canvas.
        const x = supporting.q * 0.55,
          halfWidth = pair ? 1.97 : 1.38;
        const height = Math.max(1.72, halfWidth / camera.aspect);
        const z = 6.3;
        camera.position.set(x, 1.54, z);
        camera.lookAt(x, 1.31, 0);
        camera.zoom = (z * Math.tan((camera.fov * Math.PI) / 360)) / height;
        camera.updateProjectionMatrix();
      }
      if(group){
        const z=8, half=Math.max(1.58, (group.length*.67+.06)/camera.aspect);
        camera.position.set(0,1.73,z);
        camera.lookAt(0,1.23,0);
        camera.zoom=z*Math.tan(camera.fov*Math.PI/360)/half;
        camera.updateProjectionMatrix();
      }
      // Human rigs have much smaller heads than the clay cast. Compose from
      // their actual head joints, reserving the lower third for hands and captions.
      if (intimate && !lab) {
        const center = new T.Vector3();
        for (const { root } of actors)
          center.add(
            root.userData.faceAnchor.getWorldPosition(new T.Vector3()),
          );
        center.divideScalar(actors.length);
        const handset = ["Phone", "Check phone", "Call", "Selfie"].includes(
          s.action,
        );
        const size = pair
          ? 1.48
          : handset
            ? 0.82
            : lens === "Extreme"
              ? 0.56
              : lens === "Reaction" || s.action === "Freeze"
                ? 0.59
                : 0.65;
        const pushIn =
          s.cameraMove === "Push in"
            ? 0.115
            : s.cameraMove === "Pull out"
              ? -0.075
              : s.cameraMove === "Steady"
                ? 0
                : 0.045;
        const height =
          Math.max(size / camera.aspect, pair ? 1.73 : handset ? 1.26 : 1.05) *
          (1 - pushIn * ease);
        const dist =
          height / (2 * Math.tan((camera.fov * Math.PI) / 360)) + 0.09;
        center.y -= pair ? 0.61 : height * 0.112;
        if (!pair) center.x += handset ? -0.07 : side * 0.046;
        const angle = pair
          ? 0
          : Math.max(-0.24, Math.min(0.24, yaw)) * 0.46 - side * 0.045;
        camera.position
          .copy(center)
          .add(
            new T.Vector3(
              Math.sin(angle) * dist,
              0.085,
              Math.cos(angle) * dist,
            ),
          );
        camera.lookAt(center);
      }
      if (inspection && s.inspectDetail && actors.length === 1 && !auto) {
        const { root } = actors[0];
        const target = (root.userData.faceAnchor || root).getWorldPosition(
          new T.Vector3(),
        );
        if (!root.userData.faceAnchor) target.y += 2.06;
        target.y -= 0.19;
        camera.zoom = 1;
        const distance = 1.06 / Math.tan((camera.fov * Math.PI) / 360);
        camera.position.copy(target);
        camera.position.z += distance;
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      } else if (!insert) guard.check(camera, actors, t, inspection);
      // Universal camera language + color script + background life:
      // punch-in/whip/shake/OTS deltas over the existing solve, restored
      // after render so seeks stay deterministic. All styles identical.
      const uniCam = s.cameraMove !== 'Reaction push' && !cut && !insert && !group && !s.family && s.cameraMove !== 'Steady' && cameraLanguage(s, t);
      const uniBase = uniCam && { zoom: camera.zoom, pos: camera.position.clone(), rot: camera.rotation.z };
      if (uniCam) {
        camera.zoom *= Math.min(1.08, uniCam.zoom);
        camera.position.x += uniCam.panX + uniCam.shakeX + uniCam.ots * 0.4;
        camera.position.y += uniCam.panY + uniCam.shakeY;
        camera.rotation.z += uniCam.dutch;
        camera.updateProjectionMatrix();
      }
      const exposure=engine.toneMappingExposure;
      if(s.performanceLayer && !insert && !cut){
        const grade=colorScript(s,t), life=backgroundLife(s,t);
        engine.toneMappingExposure=exposure*(1+grade.flash*.22+grade.warmth*.07+life.neon*.03);
      }
      if (blur && !plate) backdrop();
      if (reveal)
        focusPass.render(
          scene,
          foreground ? 4.27 + 3.87 * smooth((u - 0.035) * 2.65) : 8.14,
        );
      else engine.render(scene, camera);
      engine.toneMappingExposure=exposure;
      if (uniBase) {
        camera.zoom = uniBase.zoom;
        camera.position.copy(uniBase.pos);
        camera.rotation.z = uniBase.rot;
        camera.updateProjectionMatrix();
      }
    };
    if(group) draw.groupCenters=()=>actors.map(({root})=>(root.userData.faceAnchor||root).getWorldPosition(new T.Vector3()).project(camera).x);
    draw.metrics = guard.measurements;
    return draw;
  }
  return {
    load,
    close() {
      disposed = true;
      clear();
      engine.dispose();
      engine.forceContextLoss();
    },
  };
}
function keyFollow(scene, x, z) {
  const key = scene.children.find((o) => o.isDirectionalLight);
  key.position.set(x - 3, 4, z + 4);
  key.target.position.set(x, 0, z);
  key.target.updateMatrixWorld();
}
