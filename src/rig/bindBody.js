import { Vector3, Quaternion } from "three";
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
  function body(t, u, procedural) {
    const seat = seated(s, u),
      walk = gait(s.action, strideTime(s, t), seat, u);
    if (procedural) {
      model.position.copy(base);
      if (walk.moving || seat)
        model.position.y += walk.height - 0.941 - 0.21 * seat;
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
        if (procedural && (walk.moving || seat)) {
          const goal = leg.rest.clone();
          goal.y += step.lift;
          goal.z += step.z;
          solve(leg, goal, new Vector3(q * 0.06, 0, 1));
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
      const local = new Vector3(q * 0.18, -0.86, 0.22 + step.arm * 0.55);
      if (plan.name === "Point") local.set(q * 0.5, -0.15 + 0.22 * lift, 0.79);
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
