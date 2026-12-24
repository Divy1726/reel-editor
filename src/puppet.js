import { illustrateRig } from "./rig/illustration.js";
import { transferDriver, motionFor } from "./rig/transfer.js";
import { discoverRig } from "./rig/facial.js";
import { tailorImported } from "./rig/tailorImported.js";
import { bindBody } from "./rig/bindBody.js";
import { importedFingers } from "./rig/fingers.js";
import { faceDriver } from "./rig/facial.js";
import { clayHand, phoneContact } from "./rig/hands.js";
import { designFor } from "./rig/design.js";
import { fitBody } from "./bodyShape.js";
import { applyPrint, printOutfit } from "./shirtPrint.js";
import { clayTop } from "./fabric.js";
import { carPose } from "./vehicle.js";
import { phonePose, phoneTarget, handPose, leanFor } from "./worldActions.js";
import { speechPose, performancePose } from "./acting.js";
import { boneAdapter, importedAdapter } from "./performance/adapters.js";
import { portraitDesign } from "./portraitDesign.js";
import { portraitHead } from "./portraitHead.js";
import { dressFormal, tailorLimbs } from "./formalSuit.js";
import { suitFor } from "./politicalCast.js";
import { sculpt } from "./sculpt.js";
import {
  gait,
  strideTime,
  leg,
  joint,
  ease,
  seated,
  sampleMotion,
} from "./gait.js";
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
  // Hidden accessory racks can be wider/taller than the entire actor.
  model.updateMatrixWorld(true);
  const bounds = new T.Box3();
  model.traverseVisible((o) => {
    if (!o.isMesh) return;
    if (o.isSkinnedMesh) {
      o.computeBoundingBox();
      bounds.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));
    } else {
      o.geometry.computeBoundingBox();
      bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
    }
  });
  if (!(bounds.max.y > bounds.min.y))
    throw Error("The imported model has no visible geometry.");
  const origin = bounds.getCenter(v()),
    scale = 2.65 / (bounds.max.y - bounds.min.y);
  model.scale.multiplyScalar(scale);
  model.position.set(
    -origin.x * scale,
    -bounds.min.y * scale,
    -origin.z * scale,
  );
  root.add(model);
  fitBody(root, model, c);
  if (c.shirtTint || c.pantsTint)
    model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [].concat(o.material || []))
        if (m.userData.cleanTop) {
          if (c.shirtTint) m.color.set(c.shirtTint);
        } else if (m.userData.cleanPants && c.pantsTint)
          m.color.set(c.pantsTint);
    });
  const drape = tailorImported(model, c);
  if (c.print && !c.bottom) printOutfit(model, root, c);
  if (asset.userData.vrmCore) {
    const { vrmActor } = await import("./rig/vrmActor.js");
    return vrmActor(k, root, asset.userData.vrmCore, s);
  }
  const body = bindBody(k, model, root, c, s);
  let transfer;
  if (motionFor(s)) {
    let bones = c.bones;
    try {
      bones = { ...discoverRig(asset).bones, ...bones };
    } catch {
      /* Keep the actor's manual mapping. */
    }
    transfer = transferDriver(
      s,
      (name) => model.getObjectByName(bones[name]),
      root,
    );
    if (!transfer)
      throw Error(
        "This motion needs a complete arm and leg rig. Restore automatic motion in Scenes.",
      );
  }
  const rest = [];
  model.traverse((o) => {
    if (o.isBone) rest.push([o, o.quaternion.clone()]);
  });
  const mixer = new T.AnimationMixer(model),
    clip =
      asset.animations.find(
        (a) => a.name === (c.animations[s.action] || s.action),
      ) ||
      asset.animations.find((a) => a.name === (c.animations.Idle || "Idle"));
  const prior = asset.animations.find(
    (a) => a.name === (c.animations[s.previousAction] || s.previousAction),
  );
  const action = clip && mixer.clipAction(clip).play();
  if (
    action &&
    ["Wave", "Point", "Jump", "Turn", "Shrug", "Take seat", "Get up"].includes(
      s.action,
    ) &&
    clip.name === (c.animations[s.action] || s.action)
  ) {
    action.setLoop(T.LoopOnce, 1);
    action.clampWhenFinished = true;
  }
  const blend =
    prior && prior !== clip && action ? mixer.clipAction(prior).play() : null;
  const head = model.getObjectByName(c.bones.head),
    rot = head.rotation.clone();
  root.userData.faceAnchor = head;
  const shapes = [];
  model.traverse((o) => {
    o.castShadow = true;
    if (o.morphTargetDictionary) shapes.push(o);
  });
  const drive = faceDriver(shapes, c, s);
  const fingers = importedFingers(model, s, clip);
  return (t, u, level) => {
    const acting = performancePose(s, t, u),
      speech = speechPose(s, t, level);
    // Restore procedural deltas before evaluating an arbitrary timeline seek.
    if (transfer || !clip)
      for (const [o, rotation] of rest) o.quaternion.copy(rotation);
    if (clip) {
      if (blend) {
        const amt = ease(t / Math.min(0.22, (s.end - s.start) * 0.42));
        blend.setEffectiveWeight(1 - amt);
        action.setEffectiveWeight(amt);
      }
      if (!transfer) head.rotation.copy(rot);
      if (action) action.paused = false;
      const cycle =
        ["Walk", "Run", "Sprint"].includes(s.action) &&
        clip.name === c.animations[s.action];
      const transition =
        ["Take seat", "Get up", "Jump"].includes(s.action) &&
        clip.name === c.animations[s.action];
      const period =
        s.action === "Walk" ? 1.07 : s.action === "Run" ? 0.68 : 0.538;
      mixer.setTime(
        cycle
          ? (strideTime(s, t) * clip.duration) / period
          : transition
            ? u * clip.duration
            : t,
      );
      // Three skips unchanged tracks. Preserve the native pose before adding procedural layers.
      if (transfer)
        for (const [o, rotation] of rest) rotation.copy(o.quaternion);
    } else
      head.rotation.set(
        rot.x + sin(t * 3) * 0.045,
        rot.y + sin(t * 2) * 0.13,
        rot.z + moods[s.mood][4],
      );
    if (clip?.name !== (c.animations.Turn || "Turn"))
      head.rotation.y += acting.head;
    head.rotation.x += acting.nod;
    head.rotation.z += acting.tilt;
    const extra=importedAdapter(acting.universal);
    if(extra && !phonePose(s.action)){
      head.rotation.x+=extra.headRot.x;
      head.rotation.y+=extra.headRot.y;
      head.rotation.z+=extra.headRot.z;
    }
    if (
      !clip &&
      [
        "Talk",
        "React",
        "Listen",
        "Check phone",
        "Freeze",
        "Hold hands",
      ].includes(s.action)
    ) {
      const direction = s.side === "Girl" ? -1 : 1;
      const reading = s.action === "Check phone" || s.gazeTarget === "Phone";
      const focus = reading
        ? -0.2
        : s.gazeTarget === "Away"
          ? -0.23 * direction
          : s.gazeTarget === "Partner" || s.action === "Hold hands"
            ? direction * (s.action === "Hold hands" ? 0.58 : 0.21)
            : 0;
      head.rotation.y += focus;
      head.rotation.x += reading
        ? 0.21
        : s.gazeTarget === "Down"
          ? 0.115
          : 0.045 * speech.accent;
      // Keep a sliver of eye white on a reverse shot, avoiding a hard side stare.
      acting.gaze = Math.min(0.29, Math.max(-0.29, acting.gaze));
      acting.lower = Math.min(0.21, acting.lower);
    }
    body(t, u, !clip || clip.name !== (c.animations[s.action] || s.action), !!transfer);
    transfer?.(t, u);
    fingers(t, u);
    body.grip?.(t);
    if (drape) {
      model.updateMatrixWorld(true);
      drape(t,s);
    }
    drive(
      t,
      u,
      speech,
      acting,
      Math.max(blink((s.start || 0) + t), acting.blink),
    );
  };
}
const blink = (t) => Math.pow(Math.max(0, cos((t - 0.94) * 2.7)), 75);
export function doorAngle(action, u) {
  const amt = Math.min(1, Math.max(0, (u - 0.14) / 0.72));
  return 1.25 * (action === "Close door" ? 1 - amt : amt);
}
export async function puppet(k, root, c, s) {
  const pose = await buildPuppet(k, root, c, s);
  if (s.look !== "Ink") illustrateRig(root, s.look === "Toon" || s.look === "M2D" ? "Ink" : s.look);
  return pose;
}
async function buildPuppet(k, root, c, s) {
  if (c.model) return imported(k, root, c, s);
  const build = portraitDesign[c.portrait]?.body;
  if (c.portrait && !c.cut) c = suitFor(c);
  const { group, ball, box, curve, ring, bone, cup, phone } = k;
  const { skin, hair, jacket, shirt } = c,
    girl = !c.portrait && s.side === "Girl",
    dark = "#27171b",
    gold = "#dfaa64",
    white = "#ffefdb";
  const { action: a, mood: m } = s,
    tilt = moods[m][4];

  const walk = a === "Walk" || a === "Run" || a === "Sprint",
    run = a === "Run" || a === "Sprint",
    reading = phonePose(a),
    onPhone =
      s.hidden && !s.context?.callEnded && (a === "Turn" || a === "Freeze"),
    call = a === "Call" || onPhone,
    drinking = ["Drink", "Toast", "Freeze"].includes(a);
  const body = group(root),
    head = group(body, 0, 2.087, 0.006);
  root.userData.faceAnchor = head;
  const design = designFor(c);
  body.scale.y += design.height * 0.00094;
  if (c.portrait) {
    body.scale.y *= build.torso;
    head.position.y = build.headY;
    head.scale.setScalar(build.head);
  }
  const face = (c.portrait ? portraitHead : sculpt)(k, head, c, s, moods[m]);
  if (s.sunglasses && !c.portrait) {
    const glasses = group(head, 0, 0.372, 0.461);
    box(glasses, gold, 0, 0.046, 0, 0.714, 0.024, 0.024);
    for (const q of [-1, 1]) {
      box(glasses, "#101b38", q * 0.181, 0, 0, 0.31, 0.19, 0.058, 0.028);
      box(
        glasses,
        "#82d5de",
        q * 0.181 - 0.044,
        0.021,
        0.031,
        0.109,
        0.021,
        0.01,
      ).rotation.z = 0.58;
    }
  }
  ball(
    body,
    skin,
    0,
    1.59,
    0,
    build?.neck ?? 0.159,
    0.26,
    build?.neck ?? 0.163,
  );
  const tailored = c.cut && c.cut !== "original";
  const short = ["tee", "tank", "polo", "dress"].includes(c.cut);
  const sleeve =
    c.cut === "nehru"
      ? c.trim
      : c.pattern === "varsity"
        ? shirt
        : c.cut === "tank"
          ? skin
          : jacket;
  const waist = ball(
    body,
    c.pants || "#252433",
    0,
    0.866,
    0,
    build?.hip ?? 0.298,
    0.173,
    0.197,
  );
  const lower = c.print?.area === "Lower";
  if (lower && !["coat", "long", "dress"].includes(c.cut)) {
    waist.material = waist.material.clone();
    applyPrint(waist, waist.material, body, c.print, 0.787, 0.29);
  }
  if (c.portrait && c.signature) dressFormal(k, body, c);
  else if (tailored) clayTop(k, body, c, s.look === "Facet");
  else {
    const front = box(body, shirt, 0, 1.244, 0, 0.592, 0.738, 0.423, 0.194);
    const back = box(
      body,
      jacket,
      0,
      1.229,
      -0.067,
      0.729,
      0.789,
      0.372,
      0.178,
    );
    if (c.print && !lower)
      for (const m of [front, back]) {
        m.material = m.material.clone();
        applyPrint(
          m,
          m.material,
          body,
          c.print,
          1.16,
          m === front ? 0.208 : 0.46,
        );
      }
  }
  const arms = [],
    legs = [];
  if (!tailored) {
    if (c.style === "fade") {
      curve(
        body,
        shirt,
        0.067,
        [-0.32, 1.462, 0.215],
        [0, 1.274, 0.244],
        [0.32, 1.462, 0.215],
      );
      for (let i = 0; i < 3; i++)
        ring(body, shirt, 0, 1.48 - i * 0.03, 0.018, 0.226, 0.021).rotation.x =
          1.46;
    }
    if (c.style === "braid") {
      curve(
        body,
        gold,
        0.016,
        [-0.172, 1.52, 0.178],
        [0, 1.32, 0.254],
        [0.172, 1.52, 0.178],
      );
      ball(body, gold, 0, 1.292, 0.26, 0.037, 0.053, 0.024);
    }
    if (c.style === "bob")
      ring(body, shirt, 0, 1.567, 0.023, 0.237, 0.074).rotation.x = 1.52;
  }
  const trim =
    c.trim ||
    (c.style === "cap" || c.style === "bob"
      ? shirt
      : girl
        ? "#94dac4"
        : "#fc6c43");
  for (const sign of [-1, 1]) {
    const x = (n) => sign * n;
    if (!tailored) {
      ball(
        body,
        jacket,
        x(0.243),
        1.227,
        0.018,
        0.159,
        0.406,
        0.239,
      ).rotation.z = sign * 0.13;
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
    }
    const upper = ball(body, sleeve, 0, 0, 0, 1),
      lower = ball(body, short ? skin : sleeve, 0, 0, 0, 1);
    const hand = group(body),
      articulate = clayHand(k, hand, skin, sign, s);
    const elbowCap = ball(body, short ? skin : sleeve, 0, 0, 0, 0.112),
      cuff = ball(
        body,
        short
          ? skin
          : build && !["suit", "cap", "coat", "open"].includes(c.cut)
            ? sleeve
            : c.portrait
              ? shirt
              : trim,
        0,
        0,
        0,
        0.109,
        0.056,
        0.109,
      );
    if (!tailored)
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
    arms.push({ articulate, upper, lower, hand, sign, elbowCap, cuff });
    const shoe = group(root);
    if (build) {
      shoe.scale.setScalar(build.shoe);
      const traditional = [
        "robe",
        "kurta",
        "nehru",
        "shawl",
        "thobe",
        "bisht",
        "cloak",
      ].includes(c.cut);
      const leather = traditional
        ? "#573625"
        : c.cut === "polo"
          ? "#453f3b"
          : "#1d1c21";
      if (traditional) {
        shoe.scale.y *= 0.84;
        shoe.scale.z *= 1.09;
      }
      ball(shoe, leather, 0, -0.008, 0.07, 0.106, 0.079, 0.178);
      ball(shoe, leather, 0, 0.019, -0.004, 0.106, 0.093, 0.114);
    } else box(shoe, "#1c1924", 0, 0, 0.06, 0.211, 0.159, 0.34, 0.071);
    box(
      shoe,
      c.portrait ? "#16151a" : c.trim || "#d2b493",
      0,
      -0.068,
      0.06,
      0.212,
      0.049,
      0.34,
      0.021,
    );
    if (!c.portrait)
      for (let i = 0; i < 3; i++)
        box(shoe, "#f9deb6", 0, 0.068, 0.06 + i * 0.042, 0.141, 0.011, 0.018);
    legs.push({
      kneeCap: ball(root, c.pants || "#302d39", 0, 0, 0, 0.105),
      thigh: ball(root, c.pants || "#322e39", 0, 0, 0, 1),
      calf: ball(root, c.pants || "#2a2532", 0, 0, 0, 1),
      shoe,
      sign,
    });
  }

  fitBody(body, body, c, true);
  if (build) tailorLimbs(arms, legs, short, build);
  const prop =
    reading || call ? phone(body) : drinking ? cup(body, 0, 0, 0) : null;
  const secondCup =
    (onPhone && a === "Freeze") || (call && s.drink)
      ? cup(body, 0, 0, 0)
      : null;
  // The portrait phone already has an unlit screen. Avoid a new lighting shader variant on cuts.
  if (reading && !build) prop.add(new T.PointLight("#a5dafa", 0.18, 1));
  if (a === "Pick up") root.userData.pickHand = arms[0].hand;
  root.userData.feet = legs.map((x) => x.shoe);
  root.userData.grips = [prop, secondCup].flatMap((object, i) =>
    object
      ? [
          {
            object,
            hand: arms[i].hand,
            maxDistance: i === 1 ? 0.125 : call ? 0.153 : 0.13,
          },
        ]
      : [],
  );
  const question = s.text?.includes("?"),
    direction = s.side === "Girl" ? -1 : 1;
  if (a === "Toast" && prop) {
    const straw = k.drum(prop, "#e8d5ba", 0.041, 0.193, 0, 0.012, 0.222);
    straw.rotation.z = -0.16;
    for (const dx of [-0.043, 0.028])
      box(prop, "#fff6da", dx, 0.094, 0.018, 0.049, 0.035, 0.052, 0.009);
  }
  return (t, u, level) => {
    const seat = seated(s, u),
      g = gait(a, strideTime(s, t), seat, u),
      { accent, round, volume } = speechPose(s, t, level),
      acting = performancePose(s, t, u);
    const beat = (s.start || 0) + t + (girl ? 1.1 : 0),
      breath = sin(beat * 2.9);
    const track =
      g.sample ||
      sampleMotion(
        a,
        a === "Dance" ? beat % 1 : a === "Talk" ? (beat / 2.933) % 1 : u,
      );
    const emphasis = sin(u * PI),
      sip = a === "Drink" ? emphasis ** 3 : 0,
      change = seat * (1 - seat) * 4;
    const react = ease((u - 0.16) * 4) * (1 - ease((u - 0.78) * 6));
    const startled = m === "Shocked" || m === "Confused",
      sceptic = m === "Suspicious";
    const lean =
      (acting.gestureCue?.lean || 0) +
      leanFor(a, t, u) +
      (run ? 0.244 : walk ? 0.077 : seat * 0.061) +
      (a === "Take seat" || a === "Get up"
        ? Math.max(0, track[1] - 0.184) * 0.49
        : change * 0.284) +
      (a === "Dance"
        ? track[1] * 0.55
        : walk
          ? (track[1] - (run ? 0.5 : 0.21)) * 0.22
          : 0) +
      (a === "Type" ? 0.097 : 0) +
      (startled ? -0.1 * react : sceptic ? 0.105 * react : 0.0);
    body.userData.hem?.(seat);
    // Universal Performance Layer: bone-scale squash/stretch + reaction
    // deltas, identical score as 2D (Clay full, Facet gentler, adult damped).
    const uni = boneAdapter(acting.universal, s.look);
    if (uni) {
      if (!body.userData.uniBase) body.userData.uniBase = body.scale.clone();
      const b0 = body.userData.uniBase;
      body.scale.set(b0.x * uni.bodyScale.x, b0.y * uni.bodyScale.y, b0.z * uni.bodyScale.z);
    }
    body.rotation.set(
      lean + (uni ? uni.headRot.x * 0.4 : 0),
      acting.torso + g.twist * 0.64 + 0.025 * breath + (uni ? uni.spinY : 0),
      (a === "Dance"
        ? -track[2] * 1.4
        : walk
          ? g.shift * 0.93
          : 0.018 * cos(beat * 2.12)) + (uni ? uni.torsoRotZ + uni.rootRotZ : 0),
    );
    body.position.set(
      g.shift + 0.87 * body.rotation.z,
      g.height -
        0.87 * (body.scale.y - 1) -
        0.87 +
        0.006 * breath * (1 - seat) +
        (a === "Dance" ? track[0] - 0.92 : 0),
      -0.87 * sin(lean) + change * 0.104,
    );
    const glance =
      a === "Selfie"
        ? -0.16
        : a === "Hide phone"
          ? 1 - ease(u * 4)
          : reading
            ? 1 - ease((u - 0.57) * 4) * 0.86
            : a === "Read" || a === "Type"
              ? 1
              : 0;
    const directed = s.gazeTarget && s.gazeTarget !== "Auto";
    const turn = directed
      ? 0
      : direction *
        (call ? 0.22 : reading ? 0.11 - 0.37 * glance : walk ? 0 : 0.117);
    head.rotation.set(
      acting.nod +
        acting.lower -
        acting.hit * 0.081 +
        (directed ? 0 : 0.25 * glance) -
        0.66 * lean -
        0.062 * accent +
        0.031 * breath -
        0.211 * sip +
        (question ? -0.057 * react : 0),
      turn +
        acting.head +
        acting.torso * 0.59 +
        0.064 * sin(beat * 2.1) +
        (m === "Nervous" ? 0.083 * sin(t * 6) : 0) -
        body.rotation.y * 0.59,
      acting.tilt +
        tilt * (0.4 + 0.63 * react) +
        0.027 * breath +
        (call ? 0.147 : 0),
    );
    face(
      t,
      u,
      volume,
      directed
        ? acting.gaze
        : glance
          ? -0.29 * glance
          : acting.gaze +
            direction * (0.11 + 0.128 * react) +
            0.086 * sin(beat * 2.17),
      acting.lower + (directed ? 0 : 0.33 * glance - 0.04 * breath),
      Math.max(accent * 0.58, react * 0.67),
      round,
      acting,
    );
    for (const { thigh, calf, kneeCap, shoe, sign: q } of legs) {
      const { hip, ankle, knee, angle } = leg(g, q);
      kneeCap.position.copy(knee);
      bone(thigh, hip, knee, c.portrait ? 0.146 : 0.124);
      bone(calf, knee, ankle, c.portrait ? 0.137 : 0.101);
      thigh.userData.wrap?.(hip, knee, ankle);
      shoe.position.copy(ankle);
      shoe.userData.planted =
        (walk || a === "Take seat" || a === "Get up") && !g.foot(q).lift;
      shoe.rotation.x = angle;
    }
    for (const {
      articulate,
      upper,
      lower,
      hand,
      sign: q,
      elbowCap,
      cuff,
    } of arms) {
      const shoulder = v(
        (build?.shoulder ?? 0.336) * q,
        build ? 1.46 - build.drop : 1.449,
        0,
      );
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
      if (a === "Drive" || a === "Idle car" || a === "Parked car") {
        const steer = carPose(a, (s.start || 0) + t).steering;
        goal.set(q * 0.285 * cos(steer), 1.352 + q * 0.285 * sin(steer), 0.49);
      } else if (a === "Ride")
        goal.set(q * 0.271, 1.322 + q * 0.038 * breath, 0.512);
      if (a === "Turn") goal.set(q * 0.34, seat ? 1.22 : 1.02, 0.36);
      if (q < 0) {
        if (a === "Wave")
          goal.set(
            s.family
              ? -0.713 + 0.058 * sin(11 * t)
              : -0.589 + 0.094 * sin(13 * t),
            1.95,
            0.241,
          );
        if (a === "Point")
          goal.set(-0.348 - 0.21 * emphasis, 1.236 + 0.245 * emphasis, 0.39);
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
          if (call) {
            // A phone follows the ear through a turn. Solve the wrist last.
            prop.position
              .set(build ? -build.ear : -0.536, -0.101, 0.052)
              .applyQuaternion(head.quaternion)
              .add(head.position);
          }
          if (drinking && !onPhone)
            prop.position.set(
              -0.256 + 0.264 * sip,
              1.306 + 0.462 * sip,
              0.631 - 0.078 * sip,
            );
          if (a === "Toast" || (a === "Freeze" && !onPhone)) {
            const toast = a === "Toast";
            const lift = toast
              ? ease((u - 0.13) * 2.92) * (1 - 0.27 * ease((u - 0.78) * 5))
              : ease(u * 3.1) * (1 - 0.45 * ease((u - 0.8) * 5));
            prop.position.set(
              -0.295 - (toast ? 0.12 : 0.018) * lift,
              1.24 + lift * (toast ? 0.499 : 0.307),
              0.546 - 0.044 * lift,
            );
          }
          const target = phoneTarget(a, t, u);
          if (target) prop.position.set(...target);
          if (call) prop.rotation.set(0.04, -Math.PI / 2, -0.09);
          else prop.rotation.set(drinking ? -sip * 0.72 : 0.217, -0.23, 0.064);
          if (call) prop.quaternion.premultiply(head.quaternion);
          if (reading || call) phoneContact(goal, prop);
          else goal.copy(prop.position).add(v(-0.106, 0, 0.011));
        }
      } else if (["React", "Talk", "Call", "Listen"].includes(a)) {
        const lift =
          (sceptic || startled ? 0.41 : 0.32) *
            acting.gesture *
            (s.offscreen ? 0.35 : 1) +
          0.065 * accent;
        goal.set(
          0.348 + 0.082 * react + 0.029 * breath,
          (seat ? 1.211 : 0.977) + lift,
          seat ? 0.485 : 0.298 + emphasis * 0.174,
        );
        if (s.performance?.lapel && q > 0)
          goal.lerp(v(0.125, 1.47, 0.36), acting.gesture);
        else if (m === "Nervous" && !s.offscreen && react > 0.0)
          goal.lerp(
            v(0.514, 1.815, 0.17),
            Math.min(1, s.performance ? acting.gesture : react) * 0.75,
          );
      }
      if (track && (walk || a === "Dance" || a === "Talk")) {
        const col = q < 0 ? 3 : 6;
        const pos = v(
          track[col] * 1.25,
          0.88 + track[col + 1] * 1.35,
          track[col + 2] * 1.2,
        );
        if (walk) goal.lerp(pos, run ? 0.38 : 0.58);
        else if (a === "Dance") goal.copy(pos);
        else if (!seat || q > 0) goal.lerp(pos, seat ? 0.24 : 0.49);
      }
      // Keep the IK target reachable without detaching a held prop.
      if (q > 0 && secondCup) {
        const lift = s.drink
          ? 0.04 * Math.sin(2 * t)
          : ease(u * 3.1) * (1 - ease((u - 0.68) * 3.4));
        secondCup.position.set(
          0.431 - 0.2 * lift,
          1.183 + 0.417 * lift,
          0.639 - 0.078 * lift,
        );
        goal.copy(secondCup.position).add(v(0.111, 0, 0.02));
      }
      const held = q < 0 ? prop : secondCup;
      const next = handPose(a, q, t, u, direction);
      if (next && !held) {
        goal.set(...next);
        if (track) {
          const j = q < 0 ? 3 : 6;
          goal.lerp(
            v(track[j] * 1.26, 0.88 + track[j + 1] * 1.29, track[j + 2] * 1.21),
            a === "Pick up" ? 0.09 : a === "Reach" ? 0.29 : 0.21,
          );
        }
      }
      articulate.prepare(t, u, held ? null : goal);
      const grip = held ? goal.clone().sub(held.position) : null;
      const arm = goal.clone().sub(shoulder);
      const limit = build ? build.reach * 1.99 : 0.762;
      if (arm.length() > limit && !a.endsWith("door")) {
        goal.copy(shoulder).add(arm.setLength(limit));
        if (grip) held.position.copy(goal).sub(grip);
      }
      const elbow = joint(
        shoulder,
        goal,
        v(q * 0.694, -1, -0.781),
        build?.reach ?? 0.384,
      );
      elbowCap.position.copy(elbow);
      bone(upper, shoulder, elbow, 0.132);
      const wrist = held ? goal.clone().lerp(elbow, 0.14) : goal;
      bone(lower, elbow, wrist, 0.113);
      upper.userData.wrap?.(shoulder, elbow, wrist);
      if (build) hand.scale.setScalar(held ? 0.93 : build.hand);
      hand.position.copy(goal);
      articulate.fit(goal, elbow, held);

      cuff.position.lerpVectors(
        elbow,
        build && !short ? wrist : goal,
        build && !short ? 0.932 : 0.794,
      );
      cuff.quaternion.copy(lower.quaternion);
    }
  };
}
