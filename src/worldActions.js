import { ease, pedal } from "./gait.js";

export const partners = ["Hold hands", "Hug", "Couple dance"];
export const phonePose = (a) =>
  ["Selfie", "Phone", "Hide phone", "Check phone"].includes(a);
export const fullBody = (a) =>
  [
    "Jump",
    "Ride",
    "Crouch",
    "Pick up",
    "Sprint",
    "Swim",
    "Lie down",
    "Cheer",
    "Enter car",
    "Exit car",
    "DJ",
    ...partners,
  ].includes(a);
export function lift(a, u) {
  if (a !== "Jump") return 0;
  const f = Math.max(0, Math.min(1, (u - 0.16) / 0.64));
  return 1.86 * f * (1 - f);
}
export function phoneTarget(a, t, u) {
  const raise = ease(u * 3.6);
  if (a === "Selfie")
    return [
      -0.4 - 0.216 * raise,
      1.29 + 0.646 * raise + 0.028 * Math.sin(5 * t),
      0.473,
    ];
  if (a === "Hide phone")
    return [
      -0.354 - 0.066 * raise,
      1.409 - 0.574 * raise,
      0.481 - 0.635 * raise,
    ];
  if (a === "Check phone")
    return [-0.27, 1.14 + 0.33 * raise + 0.031 * Math.sin(t * 3), 0.573];
}
// Wrist goals share the clay coordinate system, +Z is toward the lens.
// The ink rig projects these onto its drawing plane. Clay keeps its IK limits.
export function handPose(a, q, t, u, side) {
  const p = Math.sin(t * 5.8),
    r = Math.sin(t * 12.566),
    lift = ease(u * 4) * (1 - ease((u - 0.82) * 6));
  switch (a) {
    case "Crouch":
      return [q * 0.28, 1.02, 0.416];
    case "Fold arms":
      return [-q * 0.195, 1.312 + q * 0.096, 0.359];
    case "Clap":
      return [
        q * (0.108 + 0.276 * (0.5 + 0.5 * Math.cos(t * 12.566))),
        1.416 + 0.06 * p,
        0.49,
      ];
    case "Laugh":
      return [q * 0.204, 1.198 + 0.051 * r, 0.353];
    case "Cry":
      return [q * 0.252, 1.744 + 0.044 * p, 0.467];
    case "Cheer":
    case "Jump":
      return [q * (0.626 + 0.083 * p), 1.346 + 0.695 * lift, 0.134 + 0.078 * r];
    case "Shrug":
      return [q * (0.423 + 0.273 * lift), 0.905 + 0.598 * lift, 0.289];
    case "Argue":
      return [q * 0.46, 1.46 + q * 0.227 * p, 0.412 + 0.12 * r];
    case "Hug":
      return [q * (0.416 - 0.08 * lift), 1.22 + 0.18 * q, 0.263 + 0.42 * lift];
    case "Hold hands":
      if (q === side) return [q * 0.535, 1.095 + 0.035 * p, 0.297];
      break;
    case "Reach":
      if (q < 0) return [-0.273, 1.04 + 0.374 * lift, 0.202 + 0.475 * lift];
      break;
    case "Pick up":
      if (q < 0) return [-0.245, 0.973 - 0.313 * Math.sin(Math.PI * u), 0.399];
      break;
    case "DJ":
      return q > 0 && p > 0.58
        ? [0.492, 1.829, 0.132]
        : [q * (0.282 + 0.068 * p), 1.195 + 0.066 * r, 0.511];
    case "Swim":
      return [
        q * (0.415 + 0.245 * p),
        1.173 + 0.113 * r,
        0.352 + 0.224 * Math.cos(t * 5.8),
      ];
    case "Enter car":
    case "Exit car":
      if (q < 0) return [-0.425, 1.145, 0.37 * lift];
      break;
    case "Selfie":
      if (q > 0) return [0.581, 1.234 + 0.508 * lift, 0.268];
      break;
  }
}
export function leanFor(a, t, u) {
  switch (a) {
    case "Laugh":
      return 0.102 + 0.082 * Math.sin(t * 13);
    case "Cry":
      return 0.165 + 0.038 * Math.sin(t * 8);
    case "DJ":
    case "Argue":
      return 0.064 + 0.072 * Math.cos(t * 12.566);
    case "Lie down":
      return -0.03;
    case "Hug":
      return 0.06 * ease(u * 3);
    case "Swim":
      return 0.303;
    case "Crouch":
      return 0.29;
    case "Pick up":
      return 0.401 * Math.sin(Math.PI * u);
    default:
      return 0;
  }
}
export function interaction(k, scene, s) {
  const { box, drum, ball, group } = k,
    a = s.action;
  if (a === "Ride") {
    const frame = group(scene);
    const rims = [-0.656, 0.656].map((z) => {
      const wheel = group(frame, 0, 0.346, z);
      k.ring(wheel, "#141221", 0, 0, 0, 0.306, 0.045).rotation.y = Math.PI / 2;
      k.ring(wheel, "#ffce67", 0, 0, 0, 0.269, 0.012).rotation.y = Math.PI / 2;
      for (let i = 0; i < 6; i++)
        box(wheel, "#9db2c9", 0, 0, 0, 0.011, 0.546, 0.014).rotation.x =
          (i * Math.PI) / 6;
      drum(wheel, "#223345", 0, 0, 0, 0.055, 0.158).rotation.z = Math.PI / 2;
      return wheel;
    });
    const tube = (from, to) => {
      const [y, z] = from,
        [b, c] = to;
      const rod = drum(
        frame,
        "#1f8dc0",
        0,
        (y + b) / 2,
        (z + c) / 2,
        0.039,
        Math.hypot(y - b, z - c),
      );
      rod.rotation.x = Math.atan2(c - z, b - y);
    };
    const crank = [0.217, 0.122],
      saddle = [0.534, -0.036],
      fork = [0.861, 0.551],
      axle = [0.346, -0.656];
    tube(axle, crank);
    tube(axle, saddle);
    tube(saddle, crank);
    tube(saddle, fork);
    tube(crank, fork);
    tube([0.346, 0.656], [1.072, 0.506]);
    box(frame, "#191627", 0, 0.528, 0, 0.306, 0.115, 0.368, 0.045);
    box(frame, "#292033", 0, 1.082, 0.505, 0.772, 0.067, 0.066, 0.027);
    const boards = [-1, 1].map((q) =>
      box(frame, "#f6ba44", q * 0.155, 0.233, 0.097, 0.207, 0.042, 0.182),
    );
    return (t, u, root) => {
      frame.position.copy(root.position);
      frame.rotation.y = Math.PI / 2;
      for (const rim of rims) rim.rotation.x = t * 5.8;
      boards.forEach((obj, i) => {
        const p = pedal(i ? 1 : -1, t);
        obj.position.set(i ? 0.159 : -0.159, p.lift - 0.012, p.z + 0.048);
      });
    };
  }
  if (a === "DJ") {
    const desk = group(scene, 0, 0, 0.67);
    box(desk, "#211836", 0, 0.571, 0, 1.82, 1.089, 0.523, 0.04);
    for (let i = 0; i < 16; i++)
      box(
        desk,
        i % 2 ? "!#44e7ff" : "!#ff5274",
        -0.75 + 0.1 * i,
        0.535,
        0.278,
        0.062,
        0.22 + Math.sin(i * 1.45) ** 2 * 0.481,
        0.03,
        0.01,
      );
    const records = [-1, 1].map((q) => {
      const disk = drum(desk, "#10101e", q * 0.413, 1.136, 0, 0.184, 0.046);
      drum(disk, "!#ff708a", 0, 0.029, 0, 0.064, 0.015);
      box(disk, "#fff8d7", 0.101, 0.026, 0, 0.078, 0.01, 0.018);
      return disk;
    });
    return (t) => {
      for (const obj of records) obj.rotation.y = t * 4.6;
    };
  }
  if (a === "Lie down") {
    box(scene, "#e3a776", 0, 0.19, 0, 3.61, 0.39, 1.54, 0.083);
    box(scene, "#f4ede3", 0, 0.441, 0, 3.593, 0.208, 1.532, 0.084);
    box(scene, "#327887", 0.801, 0.89, 0, 1.63, 0.898, 1.451, 0.165);
    box(scene, "#83c4ba", 0.143, 1.318, 0, 0.178, 0.066, 1.244, 0.028);
    box(scene, "#ffbc77", -1.017, 0.59, 0, 0.854, 0.185, 0.906, 0.088);
  }
  if (a === "Pick up") {
    const key = group(scene);
    k.ring(key, "#eab945", 0, 0, 0, 0.061, 0.014);
    box(key, "#ffbc2a", 0, -0.095, 0, 0.028, 0.12, 0.027);
    return (t, u, root) => {
      key.position.set(-0.27, 0.092, 0.39);
      if (u >= 0.45 && root?.userData.pickHand) {
        root.userData.pickHand.getWorldPosition(key.position);
        key.position.y -= 0.109;
      }
      key.visible = !!root?.userData.pickHand || u < 0.51;
    };
  }
  if (["Enter car", "Exit car"].includes(a)) {
    const body = group(scene, 0, 0, -1.68);
    box(body, "#eb7044", 0, 0.589, 0, 4.331, 0.811, 1.812, 0.236);
    // Keep the near window open so the seated actor remains visible.
    box(body, "#24233a", -0.111, 1.633, -0.778, 3.08, 1.91, 0.182, 0.075);
    box(body, "#f56b3c", -0.111, 2.601, 0, 3.189, 0.219, 1.869, 0.097);
    for (const x of [-1.616, -0.119, 1.388])
      box(body, "#d6442a", x, 1.743, 0.84, 0.112, 1.558, 0.129, 0.029);
    box(body, "#222537", -0.834, 0.673, 0, 1.321, 0.259, 1.103, 0.106);
    box(body, "#ffcd7a", 1.969, 0.698, 0.826, 0.26, 0.192, 0.092, 0.042);
    for (const q of [-1, 1]) {
      if (q > 0)
        box(
          body,
          "#232742",
          q * 0.622 - 0.11,
          1.772,
          0.843,
          1.407,
          1.443,
          0.072,
          0.08,
        );
      const hub = group(body, q * 1.342, 0.393, 0.857);
      hub.rotation.x = Math.PI * 0.5;
      drum(hub, "#261f2c", 0, 0, 0, 0.398, 0.24);
      drum(hub, "#dfe1e9", 0, 0.137, 0, 0.197, 0.031);
    }
    const hinge = group(body, -1.572, 0, 0.939);
    box(hinge, "#f66a4d", 0.7, 0.761, 0, 1.451, 0.941, 0.084, 0.069);
    for (const x of [0, 1.41])
      box(hinge, "#e45137", x, 1.843, 0, 0.051, 1.391, 0.079);
    box(hinge, "#e45137", 0.709, 2.5, 0, 1.448, 0.075, 0.071);
    box(hinge, "#ffedcf", 1.197, 1.062, 0.066, 0.25, 0.064, 0.065);
    return (t, u) => {
      hinge.rotation.y = -1.333 * ease(Math.min(u, 1 - u) / 0.332);
    };
  }
}
