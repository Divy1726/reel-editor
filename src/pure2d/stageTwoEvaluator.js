import manifest from "./stageTwoRigManifest.json" with { type: "json" };
import { beatPhase } from "./stageTwoPerformance.js";

// Bind to the live drawing. The supplied manifest describes normalized proof
// assets, not the pixel coordinates of the production SVGs.
export function bindStageRig(art) {
  const spec = manifest.characters[art.id];
  if (!certifyRig(spec).certified)
    throw Error("Incomplete stage rig: " + art.id);
  const { floor: H, hip, shoulder, shoulderY, eye, width, mouth, neck } = art;
  const W = 600;
  const anchors = {
    ...spec.anchors,
    hip: hip / H,
    neck: neck / H,
    headw: width / W,
    shoulder_l: [(300 - shoulder) / W, shoulderY / H],
    shoulder_r: [(300 + shoulder) / W, shoulderY / H],
    ear: [(300 + width * 0.5) / W, (eye + width * 0.105) / H],
    mouth: [mouth[0] / W, mouth[1] / H],
  };
  return { ...spec, anchors, width: W, height: H, id: art.id };
}
export function solveTwoBone(root, target, l1, l2, bend = 1) {
  const dx = target.x - root.x,
    dy = target.y - root.y;
  const dist = Math.max(1e-6, Math.hypot(dx, dy));
  const reach = Math.max(1e-6, Math.abs(l1 - l2), Math.min(dist, l1 + l2));
  const ux = dist <= 1e-6 ? 1 : dx / dist,
    uy = dist <= 1e-6 ? 0 : dy / dist;
  const end = { x: root.x + ux * reach, y: root.y + uy * reach };
  const cosA = Math.max(
    -1,
    Math.min(1, (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach)),
  );
  const ang =
    Math.atan2(end.y - root.y, end.x - root.x) + bend * Math.acos(cosA);
  return {
    elbow: { x: root.x + l1 * Math.cos(ang), y: root.y + l1 * Math.sin(ang) },
    end,
    contactError: Math.hypot(end.x - target.x, end.y - target.y),
  };
}
// Pose-to-pose comedy envelope: anticipation -> snap -> overshoot -> hold -> settle.
export function beatEnvelope(t, apex = 0.18, hold = 0.55) {
  if (t < 0) return 0;
  if (t < apex * 0.6) return -0.35 * (t / (apex * 0.6)); // anticipation dip
  if (t < apex) return -0.35 + 1.6 * ((t - apex * 0.6) / (apex * 0.4)); // snap past 1
  if (t < apex + 0.12) return 1.25 - 0.25 * ((t - apex) / 0.12); // overshoot settle
  if (t < apex + hold) return 1 + 0.02 * Math.sin(t * 40); // held tremble
  return Math.max(0, 1 - (t - apex - hold) / 0.3); // recover
}
export const CLIPS = {
  // normalized intents, channel masks, contact windows
  sad: { dur: 1.6, mask: ["face", "head", "root"] },
  happy: { dur: 1.2, mask: ["face", "head", "root"] },
  back: { dur: 1, mask: ["root", "head"] },
  idle: { dur: 2.4, mask: ["face", "head", "root"] },
  shock: { dur: 1.1, mask: ["face", "head", "armL", "armR", "root"] },
  angry: { dur: 1.4, mask: ["face", "head", "armR"] },
  laugh: { dur: 1.6, mask: ["face", "head", "root"] },
  walk: {
    dur: 0.8,
    mask: ["legL", "legR", "armL", "armR", "root"],
    footContact: [0, 0.5],
  },
  run: {
    dur: 0.45,
    mask: ["legL", "legR", "armL", "armR", "root"],
    footContact: [0, 0.4],
  },
  sit: { dur: 1.0, mask: ["legL", "legR", "root"], seatContact: true },
  phone: { dur: 2.0, mask: ["armR", "face"], propTarget: "ear" },
  drink: { dur: 1.6, mask: ["armR", "face"], propTarget: "mouth" },
  hug: { dur: 1.8, mask: ["armL", "armR", "root"], pairContact: "partnerBack" },
  turn: {
    dur: 0.9,
    mask: ["root", "head"],
    views: ["front", "threequarter", "side", "back"],
  },
  deadpan: { dur: 1.2, mask: ["face", "head"] },
};
export function evaluateActor(rig, intent, t) {
  const clip = Object.hasOwn(CLIPS, intent.clip)
    ? CLIPS[intent.clip]
    : CLIPS.idle;
  const e = beatEnvelope(intent.beatTime ?? t) * (intent.gain ?? 1);
  const a = rig.anchors,
    H = rig.height,
    W = rig.width;
  const pose = {
    clip: Object.hasOwn(CLIPS, intent.clip) ? intent.clip : "idle",
    envelope: e,
    expression: intent.expression || "neutral",
    viseme: intent.viseme || "X",
    gaze: intent.gaze || 0,
    squash: clip.mask.includes("root") ? 1 - 0.06 * e : 1,
    lean: clip.mask.includes("head") ? 0.05 * e : 0,
  };
  const shoulderR = { x: a.shoulder_r[0] * W, y: a.shoulder_r[1] * H };
  const shoulderL = { x: a.shoulder_l[0] * W, y: a.shoulder_l[1] * H };
  if (!intent.liveGrip && clip.propTarget === "ear")
    pose.armR = solveTwoBone(
      shoulderR,
      { x: a.ear[0] * W, y: a.ear[1] * H + H * 0.045 },
      H * 0.17,
      H * 0.17,
      1,
    );
  if (!intent.liveGrip && clip.propTarget === "mouth")
    pose.armR = solveTwoBone(
      shoulderR,
      { x: a.mouth[0] * W + W * 0.085, y: a.mouth[1] * H + H * 0.057 },
      H * 0.17,
      H * 0.17,
      1,
    );
  if (intent.legAt && ["walk", "run", "sit"].includes(intent.clip)) {
    pose.legs = [-1, 1].map(intent.legAt);
  } else if (intent.clip === "walk" || intent.clip === "run") {
    const ph = (intent.phase ?? t / clip.dur) * Math.PI * 2,
      hipY = a.hip * H,
      mx = (a.shoulder_l[0] + a.shoulder_r[0]) * W * 0.5;
    pose.legs = [0, Math.PI].map((off, k) => {
      const stride = W * (intent.clip === "run" ? 0.2 : 0.15);
      const foot = {
        x: mx + Math.sin(ph + off) * stride,
        y: H * 0.985 - Math.max(0, Math.cos(ph + off)) * H * 0.05,
      };
      return solveTwoBone(
        { x: mx + (k ? W * 0.07 : -W * 0.07), y: hipY },
        foot,
        (H - hipY) * 0.52,
        (H - hipY) * 0.52,
        -1,
      );
    });
  }
  if (intent.clip === "turn" || intent.clip === "back") {
    const requested = intent.clip === "back" ? "back" : intent.view;
    pose.view = CLIPS.turn.views.includes(requested) ? requested : "side";
  }
  if (intent.clip === "sit") pose.seatY = intent.seatY ?? H * 0.8;
  if (intent.clip === "hug") {
    pose.occlusion = { armL: "behindPartner", armR: "overPartnerBack" };
    if (intent.partnerBack) {
      pose.armL = solveTwoBone(
        shoulderL,
        intent.partnerBack,
        H * 0.24,
        H * 0.24,
        1,
      );
      pose.armR = solveTwoBone(
        shoulderR,
        intent.partnerBack,
        H * 0.24,
        H * 0.24,
        -1,
      );
    }
  }
  return pose;
}
// Check the data contract only. This does not certify visual approval.
export function certifyRig(rig) {
  const need = ["head", "torso", "arm_l", "arm_r", "leg_l", "leg_r", "pelvis"];
  const missing = need.filter((p) => !rig?.layers?.includes(p));
  if (!/^[0-9a-f]{64}$/i.test(rig?.sourceHash || ""))
    missing.push("sourceHash");
  for (const key of ["mouth", "ear", "shoulder_r", "shoulder_l"]) {
    const pair = rig?.anchors?.[key];
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      !pair.every(Number.isFinite)
    )
      missing.push(key);
  }
  if (!Number.isFinite(rig?.anchors?.hip)) missing.push("hip");
  return {
    certified: !missing.length,
    missing,
    note: missing.length ? "incomplete rig" : "ok",
  };
}

export function stagePose(
  rig,
  s,
  t,
  {
    action,
    walk,
    run,
    seat,
    call,
    phase,
    mood,
    gain,
    speech,
    gaze,
    legAt,
    seatY,
  },
) {
  const clip = walk
    ? run
      ? "run"
      : "walk"
    : call
      ? "phone"
      : action === "Drink"
        ? "drink"
        : action === "Hug"
          ? "hug"
          : action === "Turn"
            ? "turn"
            : action === "Back"
              ? "back"
              : seat > 0.5
                ? "sit"
                : action === "Laugh"
                  ? "laugh"
                  : {
                      Shocked: "shock",
                      Confused: "shock",
                      Happy: "happy",
                      Angry: "angry",
                      Sad: "sad",
                      Deadpan: "deadpan",
                      Laughing: "laugh",
                    }[mood] || "idle";
  const { d } = beatPhase(s, t);
  const requested =
    clip === "turn"
      ? String(
          s.turnView ||
            s.view ||
            [s.direction, s.note, s.timing?.notes]
              .join(" ")
              .match(
                /\b(?:view|turn)\s*:\s*(front|three[ -]?quarter|side|back)\b/i,
              )?.[1] ||
            "side",
        )
          .toLowerCase()
          .replace(/[ -]/g, "")
      : "side";
  const view = CLIPS.turn.views.includes(requested) ? requested : "side";
  const pose = evaluateActor(
    rig,
    {
      clip,
      expression: mood,
      viseme: speech.shape,
      gaze,
      phase,
      gain,
      beatTime: d + 0.18,
      legAt,
      liveGrip: true,
      view,
      seatY,
    },
    t,
  );
  if (pose.view) {
    const progress = Math.max(
      0,
      Math.min(1, t / Math.min(CLIPS.turn.dur, (s.end - s.start || 2) * 0.7)),
    );
    pose.yaw =
      { front: 0, threequarter: 0.25, side: 0.5, back: 1 }[pose.view] *
      (clip === "back" ? 1 : progress * progress * (3 - 2 * progress));
  }
  if (walk) {
    // Follow the locomotion clock. Do not start a second stride oscillator.
    pose.lean = (run ? 0.04 : 0.022) * Math.sin(phase * 2 * Math.PI) * gain;
    pose.squash = 1;
  }
  return pose;
}

// Keep the projected arm's depth and the animated prop's exact grip. Use the
// two-bone bend as the elbow pole, never a second wrist transform.
export function contactPole(pose, sx, sy, x, y, ex, ey, body) {
  if (!["phone", "drink", "hug"].includes(pose.clip)) return [ex, ey];
  const sign = Math.sign((x - sx) * (ey - sy) - (y - sy) * (ex - sx)) || 1;
  const sol = solveTwoBone(
    { x: sx, y: sy },
    { x, y },
    body.upperArm,
    body.forearm,
    sign,
  );
  if (pose.clip === "hug") pose[sx < 0 ? "armL" : "armR"] = sol;
  pose.contact = sol;
  return [ex * 0.65 + sol.elbow.x * 0.35, ey * 0.65 + sol.elbow.y * 0.35];
}
