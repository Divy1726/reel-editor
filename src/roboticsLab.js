import { drawLesson } from "./lesson.js";
import * as T from "three";
const cyan = "#49f6ed",
  orange = "#ff9148",
  navy = "#0d2338",
  white = "#edf8fc";
export function roboticsLab(k, scene, s) {
  const { group, box, ball, drum } = k;
  box(scene, navy, 0, 4.7, -2.55, 16, 2, 0.15);
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.48;
    box(scene, "#36536a", x, 1.8, -2.5, 1.46, 5, 0.14);
    box(scene, navy, x, 2, -2.36, 1.32, 2.54, 0.16, 0.06);
    for (let j = 0; j < 3; j++)
      box(
        scene,
        i % 2 ? "#97d9f2" : "#6b94b1",
        x,
        1.28 + j * 0.75,
        -2.26,
        1.19,
        0.71,
        0.06,
        0.025,
      );
    box(scene, white, x, 3.49, -2.27, 1.29, 0.08, 0.1);
    box(scene, cyan, x + 0.68, 2, -2.25, 0.02, 2.43, 0.1);
    box(scene, "#214255", x, 0.48, -2, 1.47, 0.94, 0.71);
    box(scene, white, x, 0.97, -2, 1.48, 0.08, 0.76);
    for (let j = 0; j < 4; j++)
      drum(
        scene,
        j % 2 ? cyan : navy,
        x - 0.52 + j * 0.15,
        1.17,
        -1.85,
        0.058,
        0.31,
      );
  }
  const bench = group(scene);
  box(bench, "#4c7184", 0, 0.785, 0.84, 3.8, 0.14, 1.12, 0.035);
  box(bench, navy, 0, 0.355, 1.24, 3.78, 0.76, 0.18);
  box(bench, cyan, 0, 0.745, 1.34, 3.75, 0.024, 0.031);
  box(bench, "#c3dae3", 0, 0.85, 0.835, 3.82, 0.042, 1.14);
  for (let i = -15; i <= 15; i++)
    box(bench, "#89abb8", i * 0.12, 0.874, 0.84, 0.003, 0.004, 1.08);
  for (let i = 0; i < 9; i++)
    box(bench, "#89abb8", 0, 0.874, 0.33 + i * 0.12, 3.7, 0.004, 0.003);
  // A camera-facing workstation on an angled bracket.
  const hub = group(scene, -0.66, 1.35, 0.72);
  hub.rotation.y = 0.24;
  box(hub, navy, 0, -0.24, 0, 0.082, 0.44, 0.07);
  box(hub, "#25465e", 0, -0.45, 0, 0.43, 0.048, 0.23);
  box(hub, navy, 0, 0, 0, 0.87, 0.62, 0.07, 0.037);
  const display = document.createElement("canvas");
  display.width = 640;
  display.height = 440;
  const c = display.getContext("2d"),
    map = new T.CanvasTexture(display);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const panel = new T.Mesh(
    new T.PlaneGeometry(0.813, 0.557),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  );
  panel.position.z = 0.04;
  hub.add(panel);
  box(scene, navy, 0, 0.889, 0.66, 0.72, 0.035, 0.33, 0.01);
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 4; j++)
      box(
        scene,
        "#638899",
        0.061 * i,
        0.913,
        0.548 + j * 0.068,
        0.05,
        0.016,
        0.045,
      );
  const rover = group(scene, 0.54, 0.89, 1.09);
  if (s.lesson) rover.visible = false;
  const tires = [];
  for (const side of [-1, 1])
    for (const dz of [-0.134, 0.134]) {
      const wheel = group(rover, side * 0.22, 0.103, dz);
      for (const [x, r, len, col] of [
        [0, 0.106, 0.091, navy],
        [side * 0.049, 0.072, 0.01, orange],
        [side * 0.059, 0.032, 0.016, navy],
      ])
        drum(wheel, col, x, 0, 0, r, len).rotation.z = Math.PI / 2;
      box(wheel, white, side * 0.066, 0.048, 0, 0.006, 0.03, 0.01);
      tires.push(wheel);
    }
  box(rover, orange, 0, 0.19, 0, 0.416, 0.2, 0.452, 0.043);
  box(rover, navy, 0, 0.268, 0, 0.424, 0.048, 0.44, 0.02);
  drum(rover, "#648494", 0, 0.335, 0, 0.065, 0.15);
  const head = group(rover, 0, 0.474, 0);
  box(head, white, 0, 0, 0, 0.472, 0.266, 0.307, 0.068);
  box(head, navy, 0, 0, 0.137, 0.408, 0.19, 0.065, 0.04);
  const eyes = [-0.09, 0.09].map((x) =>
    ball(head, cyan, x, 0.004, 0.175, 0.033, 0.05, 0.014),
  );
  drum(head, orange, 0, 0.151, 0, 0.082, 0.052);
  const scanner = group(head, 0, 0.202, 0);
  drum(scanner, navy, 0, 0, 0, 0.07, 0.064);
  ball(scanner, cyan, 0, 0, 0.068, 0.021);
  const mode = s.labBeat;
  const failed = mode === "fault";
  const accent = failed ? "#ff604f" : cyan;
  const label =
    {
      motion: "GAZEBO",
      scan: "LiDAR",
      model: "WEBOTS",
      world: "ISAAC SIM",
      sensor: "AI + SENSORS",
      fault: "TEST FAILED",
      question: "YOUR PROJECT?",
    }[mode] || "ROBOTICS";
  function screen(t, u) {
    c.fillStyle = "#091d30";
    c.fillRect(0, 0, 640, 440);
    c.fillStyle = accent;
    c.font = "bold 56px Arial";
    c.fillText(label, 30, 73, 580);
    c.strokeStyle = "#183b53";
    c.lineWidth = 2;
    for (let i = 0; i < 17; i++) {
      c.beginPath();
      c.moveTo(i * 40, 102);
      c.lineTo(i * 40, 440);
      c.stroke();
    }
    for (let y = 102; y < 440; y += 40) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(640, y);
      c.stroke();
    }
    c.save();
    c.translate(320, 260);
    if (mode === "scan" || mode === "sensor") {
      for (let i = 1; i < 5; i++) {
        c.beginPath();
        c.strokeStyle = "#337587";
        c.arc(0, 0, i * 38, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = orange;
      for (let i = 0; i < 36; i++) {
        const a = i * 0.045 - 1.1;
        c.fillRect(Math.cos(a) * 146, Math.sin(a) * 119, 7, 7);
      }
      if (mode === "sensor") {
        c.strokeStyle = orange;
        c.lineWidth = 4;
        c.strokeRect(49, -102, 118, 169);
        c.fillStyle = white;
        c.font = "bold 24px Arial";
        c.fillText("OBJECT", 49, -111);
      }
      c.rotate(t * 3);
      c.fillStyle = cyan;
      c.fillRect(0, -2, 153, 5);
      for (let i = 0; i < 24; i++) {
        c.rotate(-0.024);
        c.globalAlpha = 0.4 * (1 - i / 24);
        c.fillRect(0, 0, 156, 5);
      }
    } else if (mode === "model") {
      c.translate(0, -20);
      c.strokeStyle = cyan;
      c.lineWidth = 6;
      for (let i = -1; i < 2; i++) {
        c.save();
        c.translate(i * 185, 0);
        c.rotate(0.12 * Math.sin(i + t * 3));
        c.strokeRect(-50, -68, 100, 78);
        c.fillStyle = white;
        c.fillRect(-32, -40, 16, 16);
        c.fillRect(16, -40, 16, 16);
        c.fillStyle = orange;
        c.fillRect(-44, 18, 88, 57);
        if (i === 0) {
          c.fillRect(-32, 85, 18, 50);
          c.fillRect(14, 85, 18, 50);
        } else if (i < 0) {
          for (const x of [-36, 36]) {
            c.beginPath();
            c.arc(x, 90, 23, 0, Math.PI * 2);
            c.stroke();
          }
        } else {
          c.fillRect(-76, 82, 152, 14);
          c.fillRect(-52, 110, 104, 7);
        }
        c.restore();
      }
    } else if (mode === "world") {
      c.scale(1, 0.7);
      c.rotate(0.19 * Math.sin(t));
      for (let i = -2; i < 3; i++)
        for (let j = -1; j < 2; j++) {
          const x = (i - j) * 75,
            y = (i + j) * 39,
            h = 65 + 50 * Math.sin(i * 2 + j + t);
          c.fillStyle = "#205771";
          c.fillRect(x - 28, y - h + 50, 56, h);
          c.fillStyle = i === 0 ? orange : cyan;
          c.fillRect(x - 28, y - h + 41, 56, 14);
        }
    } else if (failed) {
      c.strokeStyle = accent;
      c.lineWidth = 28;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-75, -75);
      c.lineTo(75, 75);
      c.moveTo(-75, 75);
      c.lineTo(75, -75);
      c.stroke();
    } else {
      c.fillStyle = orange;
      c.fillRect(-50, -32, 100, 90);
      c.strokeStyle = cyan;
      c.lineWidth = 6;
      c.beginPath();
      for (let i = 0; i <= 100; i++)
        c.lineTo(-260 + i * 5.2, 66 - 160 * Math.sin((Math.PI * i) / 100) ** 4);
      c.stroke();
      const v = 0.08 + 0.84 * u;
      c.fillStyle = white;
      c.beginPath();
      c.arc(
        -260 + v * 520,
        66 - 160 * Math.sin(Math.PI * v) ** 4,
        22,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.restore();
    map.needsUpdate = true;
  }
  return (t, u) => {
    const now = s.start + t;
    if (s.lesson) {
      drawLesson(c, s.lesson, now, u);
      map.needsUpdate = true;
      return;
    }
    screen(now, u);
    const drive = mode === "motion" || mode === "build";
    rover.position.x = 0.53 + (drive ? 0.34 * (0.5 - u) : 0);
    rover.rotation.y = -0.47 + 0.22 * Math.sin(now * 2);
    for (const wheel of tires) wheel.rotation.x = drive ? u * 6 : 0;
    head.rotation.y = 0.29 * Math.sin(now * 2.3);
    head.rotation.z = failed ? -0.35 * u : 0.04 * Math.sin(now * 3);
    scanner.rotation.y = now * 5;
    for (const eye of eyes)
      eye.scale.y =
        0.05 *
        (failed ? 0.25 : 1 - 0.92 * Math.exp(-(((u - 0.72) / 0.025) ** 2)));
  };
}
