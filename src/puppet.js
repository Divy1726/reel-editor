import { sculpt } from "./sculpt.js";
import { gait, leg, joint, ease, seated } from "./gait.js";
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
    girl = ["bun", "bob"].includes(c.style),
    dark = "#27171b",
    gold = "#dfaa64",
    white = "#ffefdb";
  const { action: a, mood: m } = s,
    tilt = moods[m][4];

  const walk = a === "Walk" || a === "Run",
    run = a === "Run",
    reading = a === "Phone",
    call = a === "Call",
    drinking = a === "Drink";
  const body = group(root),
    head = group(body, 0, 2.087, 0.006);
  const face = sculpt(k, head, c, s, moods[m]);
  ball(body, skin, 0, 1.59, 0, 0.159, 0.26, 0.163);
  ball(body, "#252433", 0, 0.866, 0, 0.298, 0.173, 0.197);
  box(body, shirt, 0, 1.244, 0, 0.592, 0.738, 0.423, 0.194);
  box(body, jacket, 0, 1.229, -0.067, 0.729, 0.789, 0.372, 0.178);
  const arms = [],
    legs = [];
  if (c.style === "bob")
    ring(body, shirt, 0, 1.567, 0.023, 0.237, 0.074).rotation.x = 1.52;
  const trim =
    c.style === "cap" || c.style === "bob"
      ? shirt
      : girl
        ? "#94dac4"
        : "#fc6c43";
  for (const sign of [-1, 1]) {
    const x = (n) => sign * n;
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
    const elbowCap = ball(body, jacket, 0, 0, 0, 0.112),
      cuff = ball(body, trim, 0, 0, 0, 0.109, 0.056, 0.109);
    for (let i = 0; i < 7; i++)
      ball(
        body,
        trim,
        x(0.279 + 0.008 * i),
        1.463 - i * 0.051,
        0.235 - i * 0.001,
        0.006,
        0.016,
        0.008,
      );
    arms.push({ upper, lower, hand, sign, elbowCap, cuff });
    const shoe = group(root);
    box(shoe, "#1c1924", 0, 0, 0.06, 0.211, 0.159, 0.34, 0.071);
    box(shoe, "#d2b493", 0, -0.068, 0.06, 0.212, 0.049, 0.34, 0.021);
    for (let i = 0; i < 3; i++)
      box(shoe, "#f9deb6", 0, 0.068, 0.06 + i * 0.042, 0.141, 0.011, 0.018);
    legs.push({
      kneeCap: ball(root, "#302d39", 0, 0, 0, 0.105),
      thigh: ball(root, "#322e39", 0, 0, 0, 1),
      calf: ball(root, "#2a2532", 0, 0, 0, 1),
      shoe,
      sign,
    });
  }

  const prop =
    reading || call ? phone(body) : drinking ? cup(body, 0, 0, 0) : null;
  if (reading) prop.add(new T.PointLight("#a5dafa", 0.18, 1));
  const question = s.text?.includes("?"),
    direction = s.side === "Girl" ? -1 : 1;
  const levelAt = (t, level) => {
    const at = s.start + t,
      words = s.words || [],
      i = words.findLastIndex((w) => w.at <= at + 0.035);
    if (i < 0) return { accent: level * 0.44, round: 0, volume: level };
    const w = words[i],
      span = (words[i + 1]?.at ?? s.end) - w.at;
    const u = Math.max(0, Math.min(1, (at - w.at) / Math.max(0.045, span)));
    const round = /o|u|wh/i.test(w.word) ? sin(u * PI) : 0;
    const volume = level * (/^[pbm]/i.test(w.word) ? ease(u * 6) : 1);
    return {
      accent:
        Math.exp(-(((at - w.at - 0.104) / 0.104) ** 2)) *
        (w.word.length > 4 ? 1 : 0.5),
      round,
      volume,
    };
  };
  return (t, u, level) => {
    const seat = seated(s, u),
      g = gait(a, t, seat),
      { accent, round, volume } = levelAt(t, level);
    const beat = (s.start || 0) + t + (girl ? 1.1 : 0),
      breath = sin(beat * 2.9);
    const emphasis = sin(u * PI),
      sip = drinking ? emphasis ** 3 : 0,
      change = seat * (1 - seat) * 4;
    const react = ease((u - 0.16) * 4) * (1 - ease((u - 0.78) * 6));
    const startled = m === "Shocked" || m === "Confused",
      sceptic = m === "Suspicious";
    const lean =
      (run ? 0.244 : walk ? 0.077 : seat * 0.061) +
      change * 0.284 +
      (a === "Type" ? 0.097 : 0) +
      (startled ? -0.1 * react : sceptic ? 0.105 * react : 0.0);
    body.rotation.set(
      lean,
      g.twist * 0.64 + 0.025 * breath,
      walk ? g.shift * 0.93 : 0.018 * cos(beat * 2.12),
    );
    body.position.set(
      g.shift + 0.87 * body.rotation.z,
      g.height - 0.87 + 0.006 * breath,
      -0.87 * sin(lean) + change * 0.104,
    );
    const glance = reading
      ? 1 - ease((u - 0.57) * 4) * 0.86
      : a === "Read" || a === "Type"
        ? 1
        : 0;
    const turn =
      direction *
      (call ? 0.22 : reading ? 0.11 - 0.37 * glance : walk ? 0 : 0.117);
    head.rotation.set(
      0.25 * glance -
        0.66 * lean -
        0.062 * accent +
        0.031 * breath -
        0.211 * sip +
        (question ? -0.057 * react : 0),
      turn +
        0.064 * sin(beat * 2.1) +
        (m === "Nervous" ? 0.083 * sin(t * 6) : 0) -
        body.rotation.y * 0.59,
      tilt * (0.4 + 0.63 * react) + 0.027 * breath + (call ? 0.147 : 0),
    );
    face(
      t,
      u,
      volume,
      glance
        ? -0.29 * glance
        : direction * (0.11 + 0.128 * react) + 0.086 * sin(beat * 2.17),
      0.33 * glance - 0.04 * breath,
      Math.max(accent * 0.58, react * 0.67),
      round,
    );
    for (const { thigh, calf, kneeCap, shoe, sign: q } of legs) {
      const { hip, ankle, knee, angle } = leg(g, q);
      kneeCap.position.copy(knee);
      bone(thigh, hip, knee, 0.124);
      bone(calf, knee, ankle, 0.101);
      shoe.position.copy(ankle);
      shoe.rotation.x = angle;
    }
    for (const { upper, lower, hand, sign: q, elbowCap, cuff } of arms) {
      const shoulder = v(0.336 * q, 1.449, 0);
      const wave = g.foot(q).arm;
      const goal = v(q * 0.437, 0.806, 0.117);
      if (walk)
        goal.set(
          q * 0.435,
          run ? 1.21 + 0.244 * wave : 0.83 + 0.142 * Math.abs(wave),
          run ? 0.241 + 0.331 * wave : 0.32 * wave,
        );
      else if (
        ["Take seat", "Get up", "Sit"].includes(a) &&
        (["Take seat", "Get up"].includes(a) ||
          !["Cafe", "Library", "Restaurant", "Office", "Classroom"].includes(
            s.place,
          ))
      ) {
        goal.lerp(v(q * 0.209, 1.076, 0.397), seat);
        goal.z += 0.083 * change;
        goal.y += 0.12 * change;
      } else if (seat) goal.set(q * 0.334, 1.203, 0.497);
      if (a === "Type")
        goal.set(q * 0.162, 1.22 + 0.024 * sin(19 * t + q), 0.581);
      if (a === "Drive" || a === "Ride")
        goal.set(q * 0.271, 1.322 + q * 0.038 * breath, 0.512);
      if (q < 0) {
        if (a === "Wave") goal.set(-0.589 + 0.094 * sin(13 * t), 1.95, 0.241);
        if (a === "Point") goal.set(-0.382, 1.264, 0.615 * emphasis);
        if (a.endsWith("door")) {
          const angle = doorAngle(a, u);
          const knob = v(
            -1.065 + 0.64 * cos(angle) + 0.119 * sin(angle),
            1.236,
            0.401 - 0.64 * sin(angle) + 0.119 * cos(angle),
          );
          goal.lerp(knob, ease(Math.min(u, 1 - u) / 0.14));
        }
        if (prop) {
          if (reading)
            prop.position.set(
              -0.373,
              1.37 + 0.16 * glance + 0.03 * breath,
              0.572,
            );
          if (call)
            prop.position.set(
              -0.53 + 0.015 * breath,
              1.992,
              0.14 + 0.061 * react,
            );
          if (drinking)
            prop.position.set(
              -0.256 + 0.264 * sip,
              1.306 + 0.462 * sip,
              0.631 - 0.078 * sip,
            );
          prop.rotation.set(
            drinking ? -sip * 0.72 : reading ? 0.217 : 0.092,
            call ? -1.32 : -0.23,
            call ? -0.17 : 0.064,
          );
          goal
            .copy(prop.position)
            .add(
              v(
                drinking ? -0.089 : call ? -0.058 : -0.082,
                drinking ? 0 : call ? -0.107 : -0.081,
                call ? 0.067 : 0.011,
              ),
            );
        }
      } else if (["React", "Talk", "Call", "Listen"].includes(a)) {
        const lift =
          (sceptic || startled ? 0.6 : 0.41) * react + 0.056 * accent;
        goal.set(
          0.348 + 0.082 * react + 0.029 * breath,
          (seat ? 1.211 : 0.977) + lift,
          seat ? 0.485 : 0.298 + emphasis * 0.174,
        );
        if (m === "Nervous" && react > 0.0)
          goal.lerp(v(0.514, 1.815, 0.17), react);
      }
      const elbow = joint(shoulder, goal, v(q * 0.694, -1, -0.781), 0.367);
      elbowCap.position.copy(elbow);
      bone(upper, shoulder, elbow, 0.132);
      bone(lower, elbow, goal, 0.113);
      hand.position.copy(goal);
      hand.rotation.z = q * (walk ? 0.52 : seat ? 0.112 : 0.284);
      cuff.position.lerpVectors(elbow, goal, 0.794);
      cuff.quaternion.copy(lower.quaternion);
    }
  };
}
