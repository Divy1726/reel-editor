import * as T from "three";
import { modelData } from "./characters.js";
const v = (...p) => new T.Vector3(...p),
  { sin, cos, PI } = Math;
const moods = {
  // brow height, slope, eyelid, smile, tilt, jaw
  Calm: [0, 0, 1, 0.01, 0, 0],
  Happy: [0.02, 0.1, 0.9, 0.055, 0.09, 0.01],
  Sad: [0, 0.38, 0.79, -0.04, -0.14, 0],
  Angry: [-0.03, -0.46, 0.83, -0.035, 0.02, 0.017],
  Suspicious: [-0.025, -0.2, 0.68, -0.01, 0.19, 0],
  Shocked: [0.07, 0, 1, 0, -0.05, 0.08],
  Deadpan: [-0.022, 0, 0.63, 0, 0.02, 0],
  Nervous: [0.027, 0.36, 1, 0.018, -0.13, 0.025],
  Confused: [0.02, 0.31, 0.94, -0.02, 0.2, 0.02],
  Smirk: [0.008, 0.02, 0.85, 0.032, -0.1, 0],
  Laughing: [0.025, 0.1, 0.43, 0.05, 0.14, 0.065],
  Embarrassed: [0.02, 0.32, 0.87, 0.028, -0.17, 0.01],
};
async function imported(k, root, c, s) {
  const asset = await modelData(c.model),
    model = asset.scene;
  const bounds = new T.Box3().setFromObject(model),
    origin = bounds.getCenter(v()),
    scale = 2.65 / (bounds.max.y - bounds.min.y);
  model.scale.multiplyScalar(scale);
  model.position.set(
    -origin.x * scale,
    -bounds.min.y * scale,
    -origin.z * scale,
  );
  root.add(model);
  const mixer = new T.AnimationMixer(model),
    clip =
      asset.animations.find(
        (a) => a.name === (c.animations[s.action] || s.action),
      ) || asset.animations.find((a) => a.name === "Idle");
  if (clip) mixer.clipAction(clip).play();
  const head = model.getObjectByName(c.bones.head),
    rot = head.rotation.clone();
  const shapes = [];
  model.traverse((o) => {
    o.castShadow = true;
    if (o.morphTargetDictionary) shapes.push(o);
  });
  return (t, u, level) => {
    if (clip) mixer.setTime(t);
    else
      head.rotation.set(
        rot.x + sin(t * 3) * 0.045,
        rot.y + sin(t * 2) * 0.13,
        rot.z + moods[s.mood][4],
      );
    for (const m of shapes) {
      for (const [name, value] of Object.entries({
        [s.mood]: 0.8,
        blink: blink(t),
        mouth: level,
      })) {
        const i = m.morphTargetDictionary[c.expressions[name] || name];
        if (i != null) m.morphTargetInfluences[i] = value;
      }
    }
  };
}
const blink = (t) => Math.pow(Math.max(0, cos((t - 0.94) * 2.7)), 75);
export function doorAngle(action, u) {
  const amt = Math.min(1, Math.max(0, (u - 0.14) / 0.72));
  return 1.25 * (action === "Close door" ? 1 - amt : amt);
}
export async function puppet(k, root, c, s) {
  if (c.model) return imported(k, root, c, s);
  const { group, ball, box, curve, ring, bone, cup, phone } = k;
  const { skin, hair, jacket, shirt } = c,
    girl = c.style === "bun",
    dark = "#27171b",
    gold = "#dfaa64",
    white = "#ffefdb";
  const { action: a, mood: m } = s,
    [brow, slope, lid, smile, tilt, jaw] = moods[m];
  const seated =
    ["Sit", "Drive", "Ride", "Type", "Drink"].includes(a) ||
    (["Cafe", "Restaurant", "Classroom", "Office"].includes(s.place) &&
      !["Walk", "Run", "Stand", "Open door", "Close door"].includes(a));
  const walk = a === "Walk" || a === "Run",
    run = a === "Run",
    reading = a === "Phone",
    drinking = a === "Drink",
    call = a === "Call";
  const body = group(root),
    head = group(body, 0, 2.065, 0);
  ball(body, skin, 0, 1.59, 0, 0.174, 0.26, 0.165);
  ball(body, "#282435", 0, 0.857, 0, 0.29, 0.18, 0.197);
  ball(body, shirt, 0, 1.221, 0, 0.319, 0.451, 0.226);
  ball(body, jacket, 0, 1.208, -0.078, 0.366, 0.452, 0.22);
  ball(head, skin, 0, 0, 0, 0.48, 0.516, 0.443);
  ball(head, skin, 0, -0.181, 0.042, 0.413, 0.354, 0.382);
  const sides = [-1, 1],
    eyes = [],
    arms = [],
    legs = [];
  for (const sign of sides) {
    const x = (n) => sign * n;
    ball(head, skin, x(0.468), -0.044, 0.012, 0.109, 0.158, 0.094).rotation.z =
      -sign * 0.29;
    ball(head, "#9f4a31", x(0.508), -0.046, 0.082, 0.053, 0.088, 0.025);
    ring(
      head,
      girl ? gold : "#ccc1ae",
      x(0.5),
      -0.195,
      0.073,
      girl ? 0.079 : 0.051,
      0.014,
    ).rotation.y = 0.38 * sign;
    const eye = group(head, x(0.16), 0.026, 0.406);
    const closed = curve(
      head,
      hair,
      0.009,
      [x(0.093), 0.007, 0.455],
      [x(0.16), -0.006, 0.439],
      [x(0.246), 0.009, 0.397],
    );
    ball(eye, white, 0, 0, 0, 0.144, 0.151, 0.131);
    const pupil = group(eye);
    ball(pupil, "#341917", 0, 0, 0.121, 0.058, 0.061, 0.025);
    ball(pupil, "#100d13", 0, 0, 0.135, 0.042, 0.046, 0.017);
    ball(pupil, "!#ffffee", -0.014, 0.02, 0.151, 0.012);
    const browGroup = group(head, x(0.173), 0.228, 0.399);
    curve(
      browGroup,
      hair,
      girl ? 0.026 : 0.037,
      [-x(0.112), 0, 0.021],
      [0, 0.018, 0.001],
      [x(0.103), 0, -0.049],
    );
    for (const j of [-1, 1])
      ball(
        browGroup,
        hair,
        x(0.105 * j),
        0,
        j < 0 ? 0.021 : -0.049,
        girl ? 0.026 : 0.037,
      );
    if (girl)
      curve(
        eye,
        hair,
        0.012,
        [-x(0.086), 0.105, 0.041],
        [x(0.03), 0.144, 0.027],
        [x(0.122), 0.088, 0],
        [x(0.17), 0.107, -0.01],
      );
    eyes.push({ eye, pupil, browGroup, sign, closed });
    ball(body, jacket, x(0.243), 1.227, 0.018, 0.159, 0.406, 0.239).rotation.z =
      sign * 0.13;
    curve(
      body,
      jacket,
      0.069,
      [x(0.279), 1.568, -0.085],
      [x(0.218), 1.527, 0.158],
      [x(0.111), 1.441, 0.241],
    );
    curve(
      body,
      gold,
      0.011,
      [x(0.11), 1.431, 0.224],
      [x(0.091), 1.205, 0.236],
      [x(0.097), 0.92, 0.194],
    );
    for (let i = 0; i < 11; i++)
      box(
        body,
        "#ffba80",
        x(0.113),
        1.41 - 0.045 * i,
        0.233 - 0.24 * (i / 11 - 0.37) ** 2,
        0.024,
        0.015,
        0.012,
      );
    const upper = ball(body, jacket, 0, 0, 0, 1),
      lower = ball(body, jacket, 0, 0, 0, 1);
    const hand = group(body),
      holding = sign < 0 && (reading || call || drinking);
    ball(hand, skin, 0, 0, 0, 0.102, 0.123, 0.082);
    for (let j = 0; j < 4; j++)
      ball(
        hand,
        skin,
        x(-0.061),
        0.067 - j * 0.052,
        holding ? 0.069 : 0.039,
        0.095 - j * 0.006,
        0.031,
        0.043,
      ).rotation.z = sign * 0.08;
    ball(hand, skin, -x(0.074), 0.059, -0.046, 0.056, 0.082, 0.041).rotation.z =
      -sign * 0.38;
    arms.push({ upper, lower, hand, sign });
    const shoe = group(body);
    box(shoe, "#1c1924", 0, 0, 0.06, 0.211, 0.159, 0.34, 0.071);
    box(shoe, "#d2b493", 0, -0.068, 0.06, 0.212, 0.049, 0.34, 0.021);
    legs.push({
      thigh: ball(body, "#322e39", 0, 0, 0, 1),
      calf: ball(body, "#2a2532", 0, 0, 0, 1),
      shoe,
      sign,
    });
  }
  ball(head, skin, 0, -0.086, 0.474, 0.135, 0.119, 0.149);
  ball(head, skin, 0, -0.024, 0.424, 0.079, 0.153, 0.087);
  const corners = [];
  const mouth = group(head, 0, -0.262, 0.407);
  for (let i = -8; i <= 8; i++) {
    const t = i / 8,
      y = smile * t * t + (m === "Smirk" ? t * 0.026 : 0);
    const corner = ball(
      head,
      "#49201e",
      0.021 * i,
      -0.26 + y,
      0.413 - 0.038 * t * t,
      0.022,
      0.012,
      0.013,
    );
    corners.push(corner);
  }
  const lips = ball(mouth, "#35161a", 0, 0, 0.004, 0.136, 0.02, 0.021);
  const teeth = ball(mouth, white, 0, 0.016, 0.019, 0.104, 0.014, 0.009);
  if (c.stubble) {
    for (let j = 0; j < 4; j++)
      for (let i = -13; i <= 13; i++) {
        const u = i * 0.088,
          angle = 0.61 + j * 0.114 - 0.48 * (u * u);
        ball(
          head,
          "#563126",
          0.411 * sin(u) * cos(angle),
          -0.182 - 0.357 * sin(angle),
          0.042 + 0.383 * cos(u) * cos(angle),
          0.007,
          0.012,
          0.008,
        );
      }
    for (let i = -9; i <= 9; i++)
      if (Math.abs(i) > 1)
        ball(
          head,
          "#57301e",
          i * 0.021,
          -0.201 - 0.014 * cos(i),
          0.42 - 0.00047 * i * i,
          0.007,
          0.014,
          0.008,
        );
  }
  ball(head, hair, 0, 0.244, -0.127, 0.526, 0.396, 0.453);
  if (girl) {
    ball(head, hair, 0.166, 0.625, -0.121, 0.289, 0.243, 0.284);
    ring(head, jacket, 0.13, 0.543, -0.12, 0.235, 0.041).rotation.x = 1.29;
    ball(head, hair, 0, -0.036, -0.298, 0.517, 0.619, 0.272);
  }
  for (const sign of sides) {
    curve(
      head,
      hair,
      0.069,
      [sign * 0.456, -0.018, 0.133],
      [sign * 0.425, 0.239, 0.161],
      [sign * 0.29, 0.426, 0.191],
    );
    if (girl)
      curve(
        head,
        hair,
        0.048,
        [sign * 0.31, 0.43, 0.28],
        [sign * 0.436, 0.226, 0.21],
        [sign * 0.443, 0.018, 0.206],
        [sign * 0.404, -0.26, 0.23],
        [sign * 0.49, -0.46, 0.201],
      );
  }
  // Thick rolled locks, with slightly irregular ridges along the sweep.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.122,
      h = 0.484 - 0.018 * i * i,
      z = 0.339 - 0.017 * i * i;
    curve(
      head,
      hair,
      0.108,
      [x - 0.14, h + 0.012, z - 0.42],
      [x - 0.105, h + 0.093, z - 0.18],
      [x, h + 0.055, z],
      [x + 0.104, h - 0.018, z + 0.025],
      [x + 0.16, h + 0.045, z - 0.044],
    );
  }
  curve(
    head,
    hair,
    0.078,
    [0.09, 0.459, 0.309],
    [-0.014, 0.546, 0.421],
    [-0.169, 0.435, 0.442],
    [-0.124, 0.347, 0.472],
  );
  ball(head, hair, -0.125, 0.343, 0.472, 0.078);
  const prop =
    reading || call ? phone(body) : drinking ? cup(body, 0, 0, 0) : null;
  if (prop && !drinking) prop.add(new T.PointLight("#afdeff", 0.13, 1));
  return (t, u, level) => {
    const beat = sin(t * (run ? 12 : 7)),
      nod = sin(t * 3.1),
      gesture = sin(u * PI),
      sip = drinking ? gesture ** 2 : 0;
    body.position.y =
      (seated ? -0.31 : 0) + (walk ? Math.abs(beat) * 0.056 : nod * 0.009);
    head.rotation.set(
      (reading ? 0.222 : a === "Type" ? 0.235 : 0) +
        0.042 * nod +
        level * 0.055 -
        sip * 0.157,
      m === "Suspicious" ? 0.215 : -0.088 + 0.084 * sin(t * 2),
      tilt + 0.029 * nod + (call ? 0.16 : 0),
    );
    if (m === "Laughing") head.rotation.x += sin(t * 17) * 0.075;
    for (const { eye, pupil, browGroup, sign, closed } of eyes) {
      const blinkAmount = blink(t + (girl ? 0.371 : 0));
      eye.visible = blinkAmount < 0.62;
      closed.visible = !eye.visible;
      eye.scale.y = lid * (1 - 0.66 * blinkAmount);
      pupil.position.set(
        (reading ? -0.045 : 0.017 * sin(t * 2.9)) - 0.018 * sign,
        reading ? -0.039 : a === "Type" ? -0.051 : 0.014 * nod,
        -0.01,
      );
      browGroup.position.y =
        0.226 +
        brow +
        (sign > 0 && ["Suspicious", "Smirk", "Confused"].includes(m)
          ? 0.071
          : 0) +
        0.014 * nod;
      browGroup.rotation.z = -sign * slope;
    }
    const open = 0.008 + jaw + level * 0.071;
    for (const c of corners) c.visible = open < 0.028;
    lips.visible = open >= 0.028;
    lips.scale.y = open;
    lips.position.y = -open * 0.28;
    teeth.visible = open > 0.028;
    teeth.position.y = open * 0.35;
    for (const { thigh, calf, shoe, sign: q } of legs) {
      const hip = v(q * 0.153, 0.87, 0),
        swing = walk ? beat * q : 0;
      const knee = v(
        q * 0.167,
        seated ? 0.84 : 0.5,
        seated ? 0.366 : 0.048 + 0.215 * swing,
      );
      const ankle = v(
        q * 0.16,
        seated
          ? 0.418
          : 0.099 +
              Math.max(0, -q * cos(t * (run ? 12 : 7))) * (walk ? 0.158 : 0),
        seated ? 0.4 : swing * (run ? 0.46 : 0.34),
      );
      bone(thigh, hip, knee, 0.131);
      bone(calf, knee, ankle, 0.105);
      shoe.position.copy(ankle);
    }
    for (const { upper, lower, hand, sign: q } of arms) {
      const shoulder = v(0.336 * q, 1.449, 0);
      let goal = v(q * 0.457, 0.887 + 0.017 * nod, 0.118);
      if (walk)
        goal.set(
          q * 0.433,
          run ? 1.22 : 1.01,
          -beat * q * 0.341 + (run ? 0.266 : 0),
        );
      if (seated) goal.set(q * 0.42, 1.24, 0.504);
      if (a === "Type")
        goal.set(q * 0.151, 1.225 + 0.031 * sin(19 * t + q), 0.597);
      if (a === "Drive" || a === "Ride")
        goal.set(q * 0.279, 1.33 + q * 0.038 * nod, 0.529);
      if (q < 0) {
        if (a === "Wave") goal.set(-0.589 + 0.094 * sin(13 * t), 1.95, 0.241);
        if (a === "Point") goal.set(-0.506, 1.3, 0.618 * gesture);
        if (a.endsWith("door")) {
          const angle = doorAngle(a, u);
          const knob = v(
            -1.065 + 0.64 * cos(angle) + 0.119 * sin(angle),
            1.236,
            0.401 - 0.64 * sin(angle) + 0.119 * cos(angle),
          );
          goal.lerp(knob, Math.min(1, u / 0.14, (1 - u) / 0.14));
        }
        if (reading || call || drinking) {
          if (reading) prop.position.set(-0.425, 1.562 + 0.04 * nod, 0.676);
          if (call) prop.position.set(-0.55, 1.984, 0.118);
          if (drinking)
            prop.position.set(
              -0.282 + 0.267 * sip,
              1.307 + 0.431 * sip,
              0.626 - 0.081 * sip,
            );
          prop.rotation.set(
            drinking ? -sip * 0.78 : reading ? 0.261 : 0,
            call ? -1.39 : -0.26,
            0.09,
          );
          goal
            .copy(prop.position)
            .add(
              v(
                drinking ? -0.106 : call ? -0.05 : -0.086,
                drinking ? 0 : call ? -0.082 : -0.094,
                call ? 0.071 : 0,
              ),
            );
        }
      } else if (a === "React" || a === "Talk" || m === "Shocked")
        goal.set(0.461 + 0.074 * nod, 1.095 + gesture * 0.44, 0.375);
      const d = goal.clone().sub(shoulder),
        out = v(q * 0.51, -1, -0.66);
      out.addScaledVector(d, -d.dot(out) / d.lengthSq()).normalize();
      const elbow = shoulder
        .clone()
        .lerp(goal, 0.5)
        .addScaledVector(
          out,
          Math.sqrt(Math.max(0.004, 0.365 ** 2 - d.lengthSq() / 4)),
        );
      bone(upper, shoulder, elbow, 0.129);
      bone(lower, elbow, goal, 0.115);
      hand.position.copy(goal);
      hand.rotation.z = q * (walk ? 0.72 : seated ? 0.14 : 0.41);
    }
  };
}
