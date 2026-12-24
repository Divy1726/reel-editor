import { rhythm } from "./rhythm.js";
import { Vector3, Quaternion, Euler } from "three";
import { handPlan, handFrame } from "./hands.js";
import { seated, gait, strideTime } from "../gait.js";
import { phonePose } from "../worldActions.js";
import { fingerBindings } from "./fingers.js";
import { phoneGrip } from "./phoneGrip.js";
import { reach } from "./reach.js";
import { discoverRig } from "./facial.js";

// Bind once. Measure in the actor frame rather than assuming source units or bone axes.
export function bindBody(k, model, root, c, s) {
  let inferred = {};
  try {
    inferred = discoverRig({ scene: model, animations: [] }).bones;
  } catch {
    /* Explicit rigs may use unrelated names. */
  }
  const names = { ...inferred, ...c.bones };
  const bone = (name) =>
    names[name] ? model.getObjectByName(names[name]) : null;
  const point = (node) =>
    root.worldToLocal(node.getWorldPosition(new Vector3()));
  const sides = ["right", "left"].map((side, i) => {
    const chain = (parts) => {
      const nodes = parts.map((part) => bone(side + part));
      if (nodes.some((n) => !n)) return null;
      const [upper, lower, tip] = nodes;
      if (!upper.getObjectById(lower.id) || !lower.getObjectById(tip.id))
        return null;
      const length =
        point(upper).distanceTo(point(lower)) +
        point(lower).distanceTo(point(tip));
      if (length < 0.08 || !Number.isFinite(length)) return null;
      return {
        nodes,
        length,
        rest: point(tip),
        rot: nodes.map((n) => n.quaternion.clone()),
      };
    };
    const q = i ? 1 : -1;
    return {
      q,
      arm: chain(["UpperArm", "LowerArm", "Hand"]),
      leg: chain(["UpperLeg", "LowerLeg", "Foot"]),
      plan: handPlan(s, q),
    };
  });
  const hand = sides[0].arm?.nodes[2];
  if (hand && s.action === "Pick up") root.userData.pickHand = hand;
  const call =
    s.action === "Call" ||
    (s.hidden &&
      !s.context?.callEnded &&
      ["Freeze", "Turn"].includes(s.action));
  const phone = hand && (call || phonePose(s.action)) ? k.phone(root) : null;
  if (phone) phone.scale.setScalar(0.49);
  if (phone) root.userData.grips = [{ object: phone, hand, maxDistance: 0.24 }];
  root.userData.feet = sides.flatMap((r) => (r.leg ? [r.leg.nodes[2]] : []));
  const base = model.position.clone();
  const head = bone("head");
  const digits = [];
  if (phone)
    for (const { q, index, bone } of fingerBindings(model))
      if (q < 0) digits[index] = bone;
  const grip = phoneGrip(root, phone, sides[0].arm?.nodes, digits, call);
  const headRest =
    phone && head
      ? root
          .getWorldQuaternion(new Quaternion())
          .invert()
          .multiply(head.getWorldQuaternion(new Quaternion()))
          .invert()
      : null;
  const adult = c.installed && /^(Avaturn|Brunette( T)?)$/.test(c.name);
  const hips = bone("hips"),
    spine = bone("spine");
  const posture = [hips, spine]
    .filter(Boolean)
    .map((joint) => [joint, joint.quaternion.clone()]);
  const rotationToActor = (n) =>
    root
      .getWorldQuaternion(new Quaternion())
      .invert()
      .multiply(n.getWorldQuaternion(new Quaternion()));
  for (const { leg } of sides)
    if (adult && leg) leg.sole = rotationToActor(leg.nodes[2]);
  function rotate(n, x, y, z) {
    if (!n) return;
    const frame = rotationToActor(n.parent);
    const delta = new Quaternion().setFromEuler(new Euler(x, y, z));
    n.quaternion.premultiply(
      frame.clone().invert().multiply(delta).multiply(frame),
    );
  }
  function body(t, u, procedural, transferred = false) {
    const seat = seated(s, u),
      walk = gait(s.action, strideTime(s, t), seat, u);
    if (procedural) {
      model.position.copy(base);
      if (walk.moving || seat)
        model.position.y += walk.height - 0.941 - 0.21 * seat;
    }
    const live = adult && procedural && !transferred;
    const { dance, phase, sway, pulse } = rhythm(s, t);
    const stepDance = live && dance && !seat;
    const ground =
      live &&
      (walk.moving ||
        seat ||
        stepDance ||
        ["Take seat", "Get up", "Crouch", "Pick up", "Stand", "Jump"].includes(
          s.action,
        ));
    if (live) {
      for (const [joint, rotation] of posture) joint.quaternion.copy(rotation);
      const breath = Math.sin(2.46 * (t + (s.start || 0)));
      const shift = walk.moving
        ? walk.shift
        : stepDance
          ? 0.095 * sway
          : seat
            ? 0.012 * breath
            : 0.009 * sway;
      model.position.x += shift;
      if (stepDance) model.position.y -= 0.035 + 0.075 * pulse;
      else if (["Pick up", "Crouch", "Jump"].includes(s.action))
        model.position.y += walk.height - 0.941;
      const turn = walk.moving
        ? walk.twist * 0.58
        : stepDance
          ? 0.18 * Math.sin(phase - 0.53)
          : 0.017 * breath;
      const roll = stepDance ? 0.102 * sway : walk.moving ? -0.045 * sway : 0;
      const lean = walk.moving
        ? walk.run
          ? 0.15
          : 0.04
        : stepDance
          ? 0.043 * pulse
          : seat
            ? 0.032 + 0.018 * breath
            : 0;
      rotate(hips, 0, turn, roll);
      const fold =
        s.action === "Pick up"
          ? 0.62 * Math.sin(Math.PI * u)
          : s.action === "Crouch"
            ? 0.29
            : seat
              ? 0.18 * Math.sin(seat * Math.PI)
              : 0;
      rotate(spine, lean + fold + 0.012 * breath, -1.65 * turn, -1.28 * roll);
    }
    for (const { q, arm, leg, plan } of sides) {
      const step = walk.foot(q);
      const solve = (chain, goal, pole) => {
        chain.nodes.forEach((n, j) => n.quaternion.copy(chain.rot[j]));
        reach(
          ...chain.nodes,
          root.localToWorld(goal),
          pole.applyQuaternion(root.getWorldQuaternion(new Quaternion())),
        );
      };
      if (leg) {
        leg.nodes[2].userData.planted = walk.moving && step.lift < 0.001;
        if (procedural && (walk.moving || seat || ground)) {
          const goal = leg.rest.clone();
          goal.y += step.lift;
          goal.z += step.z;
          const pickup = stepDance ? Math.max(0, -q * sway) ** 2 : 0;
          if (stepDance) {
            goal.x += q * (0.045 + 0.094 * pickup);
            goal.z += 0.094 * pickup * Math.cos(phase * 0.5);
            goal.y += 0.089 * pickup;
          }
          if (live && s.action === "Jump")
            goal.y += Math.max(
              0,
              0.09 * Math.sin((Math.PI * (u - 0.19)) / 0.59),
            );
          solve(leg, goal, new Vector3(q * (stepDance ? 0.21 : 0.06), 0, 1));
          if (ground) {
            const foot = leg.nodes[2];
            foot.quaternion
              .copy(rotationToActor(foot.parent).invert())
              .multiply(leg.sole);
            rotate(foot, step.angle + 0.17 * pickup, 0, 0);
          }
        }
      }
      if (!arm) continue;
      if (phone && q < 0) {
        const anchor = point(head);
        phone.position
          .copy(anchor)
          .add(
            new Vector3(
              call ? -0.157 : -0.168,
              call ? 0.012 : -0.285 + 0.025 * Math.sin(t * 3),
              call ? 0.012 : 0.462,
            ),
          );
        phone.rotation.set(
          call ? 0.04 : -0.28,
          call ? -1.52 : -0.28,
          call ? 0.12 : -0.08,
        );
        if (call && headRest) {
          const turn = root
            .getWorldQuaternion(new Quaternion())
            .invert()
            .multiply(head.getWorldQuaternion(new Quaternion()))
            .multiply(headRest);
          phone.position
            .set(/^avaturn$/i.test(c.name) ? -0.186 : -0.153, 0.042, 0.015)
            .applyQuaternion(turn)
            .add(anchor);
          phone.quaternion.premultiply(turn);
        }
        if (grip) continue;
        solve(
          arm,
          root.worldToLocal(
            phone.localToWorld(new Vector3(-0.132, -0.23, 0.056)),
          ),
          new Vector3(-0.55, -1, -0.25),
        );
        continue;
      }
      if (
        s.action === "Hold hands" &&
        s.actor === "Both" &&
        q === (s.side === "Boy" ? 1 : -1)
      ) {
        const f = Math.min(1, u * 3.2);
        const meet = f * f * (3 - 2 * f);
        const target = new Vector3(
          q * (0.405 - 0.16 * (1 - meet)),
          1.49 + 0.21 * meet,
          0.27,
        ).applyAxisAngle(new Vector3(0, 1, 0), -root.rotation.y);
        solve(arm, target, new Vector3(q * 0.46, -1, -0.4));
        continue;
      }
      if (!procedural) continue;
      const { lift } = handFrame(plan, s, q, t, u);
      const goal = point(arm.nodes[0]);
      const local = new Vector3(
        q * (live && c.bottom ? 0.26 : 0.18),
        -0.86,
        0.22 + step.arm * 0.55,
      );
      if (
        live &&
        (!s.gesture || s.gesture === "Auto") &&
        ["Jump", "Pick up", "Crouch"].includes(s.action)
      ) {
        if (s.action === "Jump") {
          const lift = Math.sin(
            Math.PI * Math.min(1, Math.max(0, (u - 0.08) / 0.75)),
          );
          local.set(
            q * (0.24 + 0.34 * lift),
            -0.8 + 1.42 * lift,
            0.32 + 0.25 * lift,
          );
        } else if (s.action === "Crouch") local.set(q * 0.13, -0.45, 0.68);
        else if (q < 0)
          local.set(0.04, -0.88, 0.43 + 0.15 * Math.sin(Math.PI * u));
      } else if (live && walk.moving && (!s.gesture || s.gesture === "Auto")) {
        const swing = step.arm;
        local.set(
          q * ((c.bottom ? 0.272 : 0.22) + 0.035 * Math.abs(swing)),
          walk.run ? -0.61 + 0.2 * swing : -0.855 + 0.09 * swing,
          (walk.run ? 0.35 : 0.16) + (walk.run ? 0.52 : 0.42) * swing,
        );
      } else if (stepDance && (!s.gesture || s.gesture === "Auto")) {
        const beat = phase + 0.74 * q;
        local.set(
          q * (0.58 + 0.18 * Math.sin(beat)),
          0.16 + 0.52 * Math.sin(beat * 0.5) + 0.11 * Math.cos(beat * 2),
          0.38 + 0.19 * Math.cos(beat),
        );
      } else if (
        live &&
        seat &&
        ["Sit", "Take seat", "Get up"].includes(s.action)
      ) {
        local.lerp(
          new Vector3(
            -q * 0.064,
            -0.62 + 0.023 * Math.sin(2 * t + q),
            0.56 + 0.045 * Math.sin(t * 3 + q),
          ),
          seat,
        );
      } else if (plan.name === "Point")
        local.set(q * 0.5, -0.15 + 0.22 * lift, 0.79);
      else if (plan.name === "Wave" || plan.name === "Halt")
        local.set(
          q * (0.53 + 0.19 * Math.sin(11 * t)),
          0.45 + 0.14 * lift,
          0.31,
        );
      else if (s.action === "Type")
        local.set(-q * 0.16, -0.51 + 0.04 * Math.sin(t * 18 + q), 0.72);
      else if (s.action === "Clap")
        local.set(-q * (0.27 + 0.12 * Math.cos(15 * t)), -0.31, 0.62);
      else if (s.action === "Dance" || s.action === "Cheer")
        local.set(q * 0.53, 0.51 + 0.29 * Math.sin(6 * t + q), 0.27);
      else if (seat) local.set(-q * 0.12, -0.59, 0.52);
      else if (
        s.subtle &&
        (!s.gesture || s.gesture === "Auto") &&
        ["React", "Listen", "Talk"].includes(s.action)
      )
        local.set(
          q * 0.1,
          -0.82 + Math.min(0.16, lift * 0.25),
          0.31 + 0.07 * Math.sin(u * Math.PI),
        );
      else if (lift) local.set(q * 0.24, -0.78 + lift, 0.26 + 0.28 * lift);
      solve(
        arm,
        goal.addScaledVector(local, arm.length),
        new Vector3(q * 0.45, -1, -0.61),
      );
    }
  }
  body.grip = grip;
  return body;
}
