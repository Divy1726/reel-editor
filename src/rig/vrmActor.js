import { Vector3, Quaternion } from "three";
import { performancePose, speechPose } from "../acting.js";
import { seated, gait, strideTime } from "../gait.js";
import { phonePose } from "../worldActions.js";
import { handFrame, handPlan } from "./hands.js";

// VRM 1.0 normalized bones use a +Z forward T-pose, independent of author bone names.
const p = (n) => n.getWorldPosition(new Vector3());
import { transferDriver } from "./transfer.js";
import { phoneGrip } from "./phoneGrip.js";
import { reach } from "./reach.js";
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
import { importedAdapter } from "../performance/adapters.js";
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
  const transfer = transferDriver(s, node, root);
  const call =
    s.action === "Call" ||
    (s.hidden &&
      !s.context?.callEnded &&
      ["Turn", "Freeze"].includes(s.action));
  const phone = call || phonePose(s.action) ? k.phone(root) : null;
  if (phone) phone.scale.setScalar(0.49);
  const grip = phoneGrip(
    root,
    phone,
    ["rightUpperArm", "rightLowerArm", "rightHand"].map(node),
    sides[0].digits.flat(),
    call,
  );
  const base = core.scene.position.clone();
  root.userData.feet = sides
    .map(({ side }) => humanoid.getRawBoneNode(side + "Foot"))
    .filter(Boolean);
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
    const extra=importedAdapter(acting.universal);
    const delta=!phone && extra?.headRot;
    node("head").rotation.set(acting.nod+(delta?.x||0), acting.head+(delta?.y||0), acting.tilt+(delta?.z||0));
    node("spine").rotation.set(
      0.03 * Math.sin(time * 2),
      acting.torso,
      0.018 * step,
    );
    for (const { q, side, plan, digits } of sides) {
      const foot = walk.foot(q);
      const rawFoot = humanoid.getRawBoneNode(side + "Foot");
      if (rawFoot) rawFoot.userData.planted = walk.moving && foot.lift < 0.001;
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
      if (s.action === "Dance" || s.action === "Cheer") {
        arm.rotation.z = q * (0.5 + 0.44 * Math.sin(time * 6 + q));
        fore.rotation.z = q * 0.67;
      }
      if (s.action === "Type" || s.action === "Clap" || s.action === "Drive") {
        const clap = s.action === "Clap",
          type = s.action === "Type";
        const goal = root.localToWorld(
          new Vector3(
            q *
              (clap ? 0.06 + 0.2 * (1 + Math.cos(t * 14)) : type ? 0.18 : 0.33),
            type ? 0.95 + 0.032 * Math.sin(19 * t + q) : clap ? 1.52 : 1.26,
            type ? 0.61 : 0.53,
          ),
        );
        reach(
          arm,
          fore,
          wrist,
          goal,
          new Vector3(0.54 * q, -1, -0.26).applyQuaternion(
            root.getWorldQuaternion(new Quaternion()),
          ),
        );
      }
      wrist.rotation.z = q * pose[20] * 0.4;
      digits.forEach((chain, i) =>
        chain.forEach((part, j) => {
          if (!part) return;
          const finger = extra?.fingerChains[(i+1)%5];
          const change = finger && !plan.grip && q>0 && !wave && !point && acting.universal.hands.mode!=="open";
          const amount = Math.max(0, Math.min(1.38, change ? pose[i*3+j]*.4+finger.curl*.6 : pose[i * 3 + j]));
          if (i === 4) part.rotation.y = q * amount * 0.55;
          else
            part.rotation.z = -q * (plan.grip ? [0.55, 0.9, 0.45][j] : amount);
        }),
      );
      if (q < 0 && phone) {
        const head = root.worldToLocal(p(node("head")));
        phone.position
          .set(
            call ? -0.157 : -0.168,
            call ? 0.012 : -0.285,
            call ? 0.012 : 0.462,
          )
          .applyQuaternion(node("head").quaternion)
          .add(head);
        phone.rotation.set(
          call ? 0.04 : -0.28,
          call ? -1.53 : -0.28,
          call ? 0.12 : -0.08,
        );
        phone.quaternion.premultiply(node("head").quaternion);
        const target = phone.localToWorld(new Vector3(-0.132, -0.23, 0.056));
        const pole = new Vector3(-0.55, -1, -0.25).applyQuaternion(
          root.getWorldQuaternion(new Quaternion()),
        );
        reach(arm, fore, wrist, target, pole);
      }
    }
    transfer?.(t, u);
    grip?.(t);
    if (face) {
      face.resetValues();
      const set = (key, v) => {
        if (key && face.getExpression(key))
          face.setValue(key, Math.max(0, Math.min(1, v)));
      };
      if(extra) for(const [key,value] of Object.entries(extra.blendshapes))
        if(key!=="aa" && key!=="blink")set(key,value*.45);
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
      set("lookUp", -acting.lower);
      const vowel =
        { B: "ih", C: "ee", E: "oh", F: "ou" }[speech.shape] || "aa";
      set(face.getExpression(vowel) ? vowel : "aa", speech.volume);
    }
    core.update(0);
  };
}
