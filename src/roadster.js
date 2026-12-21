import { carPose } from "./vehicle.js";

// Two-seat roadster, +Z forward. A tracking camera keeps the actors near
// the origin. Wheel phase and scenery come from the same travelled distance.
export function roadster(k, scene, s) {
  const { box, ball, group, drum, ring } = k;
  const paint = "#ce3030",
    shadow = "#651d36",
    metal = "#cad6da",
    leather = "#783c32",
    ink = "#141827";
  const car = group(scene),
    body = group(car),
    wheels = [];
  const hood = s.action === "Sit on hood",
    running = ["Drive", "Idle car"].includes(s.action);
  const lamp = running ? "!#ffecad" : "#bbcdf1";
  box(body, shadow, 0, 0.439, 0, 2.551, 0.44, 3.72, 0.185);
  box(body, paint, 0, 0.69, 1.087, 2.596, 0.503, 1.63, 0.179);
  box(body, paint, 0, 0.714, -1.286, 2.621, 0.68, 1.078, 0.215);
  box(body, ink, 0, 0.534, 1.901, 1.42, 0.311, 0.073, 0.036);
  box(body, metal, 0, 0.302, 1.924, 2.215, 0.066, 0.145, 0.031);
  for (let i = 0; i < 4; i++)
    box(body, "#434456", 0, 0.446 + 0.068 * i, 1.946, 1.36, 0.018, 0.026);
  box(body, metal, 0, 0.571, 1.995, 0.153, 0.095, 0.027, 0.008);
  for (const q of [-1, 1]) {
    // Bucket seats recessed into the body, two headrests and stitched inserts.
    const x = q * 0.586;
    box(body, leather, x, 0.428, -0.183, 1.054, 0.211, 1.097, 0.099);
    box(body, leather, x, 1.042, -0.669, 1.01, 1.344, 0.294, 0.141).rotation.x =
      -0.094;
    box(body, "#c97453", x, 1.019, -0.526, 0.719, 0.893, 0.105, 0.048);
    box(body, leather, x, 1.717, -0.747, 0.581, 0.384, 0.249, 0.111);
    box(body, paint, q * 1.233, 0.738, 0, 0.157, 0.602, 2.056, 0.071);
    box(body, metal, q * 1.231, 1.053, -0.123, 0.109, 0.039, 1.476);
    box(body, ink, q * 1.314, 0.881, -0.261, 0.041, 0.071, 0.296);
    box(body, paint, q * 1.338, 1.146, 0.524, 0.354, 0.152, 0.183, 0.067);
    box(body, shadow, q * 0.984, 0.635, 1.841, 0.519, 0.324, 0.128, 0.055);
    box(body, lamp, q * 0.979, 0.674, 1.919, 0.424, 0.122, 0.056, 0.027);
    box(body, "!#ef7325", q * 1.068, 0.563, 1.922, 0.202, 0.038, 0.044);
    box(body, "#fa6350", q * 0.673, 0.947, 1.072, 0.057, 0.015, 1.056);
    if (!hood) {
      box(
        body,
        metal,
        q * 1.163,
        1.19,
        0.544,
        0.069,
        0.68,
        0.067,
        0.032,
      ).rotation.x = 0.386;
    }
    for (const z of [-1.13, 1.112]) {
      const hub = group(car, q * 1.24, 0.39, z);
      wheels.push(hub);
      drum(hub, "#171926", 0, 0, 0, 0.388, 0.221).rotation.z = 1.571;
      drum(hub, metal, 0.119 * q, 0, 0, 0.244, 0.034).rotation.z = 1.571;
      drum(hub, ink, 0.143 * q, 0, 0, 0.207, 0.024).rotation.z = 1.571;
      for (let j = 0; j < 4; j++)
        box(
          hub,
          metal,
          q * 0.159,
          0,
          0,
          0.029,
          0.427,
          0.047,
          0.012,
        ).rotation.x = (j * Math.PI) / 4;
      drum(hub, shadow, 0.177 * q, 0, 0, 0.062, 0.041).rotation.z = 1.571;
    }
  }
  box(body, ink, 0, 0.913, 0.486, 2.301, 0.244, 0.314, 0.066);
  const wheel = group(body, -0.586, 1.138, 0.338);
  wheel.rotation.x = -0.267;
  ring(wheel, ink, 0, 0, 0, 0.285, 0.036);
  for (const angle of [0, Math.PI * 0.5])
    box(wheel, metal, 0, 0, 0, 0.523, 0.043, 0.055, 0.016).rotation.z = angle;
  ball(wheel, ink, 0, 0, -0.026, 0.094, 0.092, 0.055);
  if (s.look === "Ink" && s.action !== "Passenger" && !hood)
    wheel.visible = false;
  const lane = group(scene),
    lights = group(scene);
  for (const q of [-1, 1]) {
    for (let j = -10; j <= 8; j++) {
      box(lane, "#fff3bb", q * 1.78, 0.009, j * 2.7, 0.082, 0.017, 1.292);
      if (j % 3 === 0 && j <= 0) {
        drum(lights, ink, q * 3.171, 1.93, j * 2.7, 0.061, 3.86);
        box(lights, ink, q * 2.86, 3.857, j * 2.7, 0.677, 0.083, 0.081);
        box(
          lights,
          "!#ffdc93",
          q * 2.593,
          3.787,
          j * 2.7,
          0.272,
          0.064,
          0.146,
          0.029,
        );
      }
    }
  }
  return (t) => {
    const pose = carPose(s.action, t + s.start);
    body.position.y = pose.bounce;
    for (const hub of wheels) hub.rotation.x = pose.spin;
    wheel.rotation.z = pose.steering;
    lane.position.z = -(pose.distance % 2.7);
    lights.position.z = -(pose.distance % 8.1);
    for (const post of lights.children)
      post.visible = post.position.z + lights.position.z > -16.2;
  };
}
