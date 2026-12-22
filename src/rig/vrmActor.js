import { Vector3, Quaternion } from "three";
import { performancePose, speechPose } from "../acting.js";
import { seated, gait, strideTime } from "../gait.js";
import { phonePose } from "../worldActions.js";
import { handFrame, handPlan } from "./hands.js";

// VRM 1.0 normalized bones use a +Z forward T-pose, independent of author bone names.
const p = (n) => n.getWorldPosition(new Vector3());
function aim(node, child, goal) {
  const at = p(node),
    parent = node.parent.getWorldQuaternion(new Quaternion());
  const world = new Quaternion().setFromUnitVectors(
    p(child).sub(at).normalize(),
    goal.clone().sub(at).normalize(),
  );
  node.quaternion.premultiply(
    parent.clone().invert().multiply(world).multiply(parent),
  );
}
function reach(upper, lower, hand, goal, pole) {
  const base = p(upper),
    elbow = p(lower),
    axis = goal.clone().sub(base);
  const a = base.distanceTo(elbow),
    b = elbow.distanceTo(p(hand));
  if (Math.min(a, b, axis.length()) < 1e-5) return;
  const d = Math.min(a + b, Math.max(Math.abs(a - b) + 1e-6, axis.length()));
  axis.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  aim(
    upper,
    lower,
    base
      .addScaledVector(axis, along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along))),
  );
  aim(lower, hand, goal);
}
const feelings = {
  Happy: "happy",
  Smirk: "happy",
  Laughing: "happy",
  Sad: "sad",
  Nervous: "sad",
  Shocked: "surprised",
  Confused: "surprised",
  Angry: "angry",
  Calm: "relaxed",
};
const digits = ["Index", "Middle", "Ring", "Little", "Thumb"];
export function vrmActor(k, root, core, s) {
  const { humanoid, expressionManager: face } = core;
  const node = (n) => humanoid.getNormalizedBoneNode(n);
  root.userData.faceAnchor = humanoid.getRawBoneNode("head");
  const sides = [-1, 1].map((q) => {
    const side = q < 0 ? "right" : "left";
    return {
      side,
      q,
      plan: handPlan(s, q),
      digits: digits.map((key) =>
        (key === "Thumb"
          ? ["Metacarpal", "Proximal", "Distal"]
          : ["Proximal", "Intermediate", "Distal"]
        ).map((part) => node(side + key + part)),
      ),
    };
  });
  const call =
    s.action === "Call" ||
    (s.hidden &&
      !s.context?.callEnded &&
      ["Turn", "Freeze"].includes(s.action));
  const phone = call || phonePose(s.action) ? k.phone(root) : null;
  const base = core.scene.position.clone();
  if (phone)
    root.userData.grips = [
      {
        object: phone,
        hand: humanoid.getRawBoneNode("rightHand"),
        maxDistance: 0.24,
      },
    ];
  return (t, u, level) => {
    humanoid.resetNormalizedPose();
    const acting = performancePose(s, t, u),
      speech = speechPose(s, t, level),
      seat = Number(seated(s, u)) || 0;
    const time = t + (s.start || 0),
      walk = gait(s.action, strideTime(s, t), seat, u);
    const step = walk.foot(-1).arm * (walk.run ? 0.72 : 0.46);
    core.scene.position.copy(base);
    core.scene.position.y += walk.height - 0.941 - 0.21 * seat;
    node("head").rotation.set(acting.nod, acting.head, acting.tilt);
    node("spine").rotation.set(
      0.03 * Math.sin(time * 2),
      acting.torso,
      0.018 * step,
    );
    for (const { q, side, plan, digits } of sides) {
      const foot = walk.foot(q);
      const bend = 1.5 * seat + Math.min(1.35, foot.lift * 3.2);
      node(side + "UpperLeg").rotation.x =
        -1.5 * seat - (walk.moving ? foot.z * 0.86 + bend * 0.55 : 0);
      node(side + "LowerLeg").rotation.x = bend;
      node(side + "Foot").rotation.x =
        foot.angle - node(side + "UpperLeg").rotation.x - bend;
      const arm = node(side + "UpperArm"),
        fore = node(side + "LowerArm"),
        wrist = node(side + "Hand");
      const { pose, lift } = handFrame(plan, s, q, t, u);
      const wave = plan.name === "Wave" || plan.name === "Halt",
        point = plan.name === "Point";
      const up = wave || point ? 0.84 + 0.16 * lift : lift * 0.54;
      arm.rotation.set(
        -q * step * 0.73,
        -q * (0.16 + up * 0.25),
        -q * (1.32 - up * (wave ? 1.86 : 1.25)),
        "ZXY",
      );
      fore.rotation.y = -q * (0.21 + (point ? 0 : up * 0.8));
      if (wave) fore.rotation.z = q * (0.92 + 0.2 * Math.sin(11 * t));
      wrist.rotation.z = q * pose[20] * 0.4;
      digits.forEach((chain, i) =>
        chain.forEach((part, j) => {
          if (!part) return;
          const amount = Math.max(0, Math.min(1.38, pose[i * 3 + j]));
          if (i === 4) part.rotation.y = q * amount * 0.55;
          else
            part.rotation.z = -q * (plan.grip ? [0.55, 0.9, 0.45][j] : amount);
        }),
      );
      if (q < 0 && phone) {
        const head = root.worldToLocal(p(node("head")));
        phone.position
          .set(call ? -0.21 : -0.22, call ? -0.035 : -0.43, call ? 0.055 : 0.56)
          .applyQuaternion(node("head").quaternion)
          .add(head);
        phone.rotation.set(0.06, call ? -1.53 : -0.13, 0);
        phone.quaternion.premultiply(node("head").quaternion);
        const target = phone.localToWorld(new Vector3(-0.04, -0.15, 0.07));
        const pole = new Vector3(-0.55, -1, -0.25).applyQuaternion(
          root.getWorldQuaternion(new Quaternion()),
        );
        reach(arm, fore, wrist, target, pole);
      }
    }
    if (face) {
      face.resetValues();
      const set = (key, v) => {
        if (key && face.getExpression(key))
          face.setValue(key, Math.max(0, Math.min(1, v)));
      };
      set(feelings[s.mood], 0.45 + acting.smileShift);
      set(
        "blink",
        Math.max(
          acting.blink,
          Math.max(0, Math.cos((time - 0.94) * 2.7)) ** 75,
        ),
      );
      set("lookLeft", acting.gaze);
      set("lookRight", -acting.gaze);
      set("lookDown", acting.lower);
      const vowel =
        { B: "ih", C: "ee", E: "oh", F: "ou" }[speech.shape] || "aa";
      set(face.getExpression(vowel) ? vowel : "aa", speech.volume);
    }
    core.update(0);
  };
}
