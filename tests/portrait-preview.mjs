import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-250));
  });
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async (quick) => {
    const T = await import("/node_modules/.vite/deps/three.js");
    const { puppet } = await import("/src/puppet.js"),
      { politicalCast, suitFor } = await import("/src/politicalCast.js"),
      { workshop } = await import("/src/workshop.js"),
      { dispose } = await import("/src/characters.js");
    const r = new T.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    const gl = r.getContext(),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    const report = [
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "Unknown GPU",
    ];
    const scene = new T.Scene();
    scene.background = new T.Color("#242630");
    scene.add(new T.HemisphereLight(0xfff4ec, 0xb8bded, 1.14));
    for (const [x, y, z, color, intensity] of [
      [-3, 5, 4, 0xffe5d2, 2.1],
      [4, 1, 2, 0xcce3ff, 0.7],
      [2, 3, -3, 0xffd9ab, 3.5],
    ]) {
      const l = new T.DirectionalLight(color, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    }
    const sheet = document.createElement("canvas");
    sheet.width = 1440;
    sheet.height = 960;
    const g = sheet.getContext("2d");
    const looks = document.createElement("canvas");
    looks.width = 1440;
    looks.height = 720;
    const files = {};
    const encode = (cv) => cv.toDataURL("image/webp", 0.94).split(",")[1];
    function snap(actor, turn, span, center, w, h) {
      r.setSize(w, h);
      const cam = new T.OrthographicCamera(
        (-span * w) / h / 2,
        (span * w) / h / 2,
        span / 2,
        -span / 2,
        0.01,
        20,
      );
      cam.position.set(0, center, 5);
      actor.rotation.y = turn;
      r.render(scene, cam);
      return r.domElement;
    }
    for (const [row, c] of politicalCast.entries()) {
      for (const [i, signature] of c.looks.entries()) {
        if (quick && i) continue;
        const start = performance.now(),
          actor = new T.Group();
        scene.add(actor);
        const pose = await puppet(
          workshop("Clay"),
          actor,
          suitFor(c, { signature }),
          {
            action: "Stand",
            side: "Boy",
            who: "Boy",
            actor: "Boy",
            start: 0,
            end: 3,
            mood: "Calm",
            place: "Park",
            look: "Clay",
          },
        );
        const load = performance.now() - start;
        pose(1.4, 0.47, 0);
        const center = actor.userData.faceAnchor.getWorldPosition(
          new T.Vector3(),
        );
        if (!i) {
          for (const [idx, angle] of [0, 0.72, Math.PI / 2, 0.16].entries()) {
            const face = idx !== 3;
            const img = snap(
              actor,
              angle,
              face ? 1.18 : 2.65,
              face ? center.y + 0.025 : 1.23,
              720,
              900,
            );
            g.drawImage(img, idx * 360, row * 480, 360, 450);
          }
          files[c.id] = encode(snap(actor, 0.24, 2.61, 1.23, 480, 600));
          if (!quick) {
            const before = performance.now();
            for (let j = 0; j < 24; j++) {
              pose(j / 15, j / 45, 0.35);
              snap(actor, 0.38, 2.61, 1.23, 480, 600);
              gl.readPixels(
                0,
                0,
                1,
                1,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                new Uint8Array(4),
              );
            }
            const ms = (performance.now() - before) / 24;
            report.push({
              name: c.name,
              load,
              ms,
              fps: 1000 / ms,
              ...r.info.render,
              ...r.info.memory,
            });
          }
        }
        looks
          .getContext("2d")
          .drawImage(
            snap(actor, 0.15, 2.64, 1.24, 400, 600),
            240 * i,
            row * 360,
            240,
            360,
          );
        scene.remove(actor);
        dispose(actor);
      }
    }
    files.views = encode(sheet);
    for (const [row, c] of politicalCast.entries()) {
      g.fillStyle = "#111217";
      g.fillRect(0, row * 480 + 450, 1440, 30);
      g.fillStyle = "#f7eee7";
      g.font = "bold 16px Arial";
      ["Front", "Three-quarter", "Profile", "Full body"].forEach((v, i) =>
        g.fillText(c.name + "   /   " + v, i * 360 + 14, row * 480 + 471),
      );
    }
    files.sheet = encode(sheet);
    files.looks = encode(looks);
    report.push({ ...r.info.memory });
    r.dispose();
    return { report, files };
  }, process.argv.includes("--quick"));
  console.log(result.report);
  assert.deepEqual(errors, []);
  for (const [id, bytes] of Object.entries(result.files))
    fs.writeFileSync(
      (id.startsWith("rf-") && process.argv.includes("--publish")
        ? "public/cast/"
        : ".local/") +
        id +
        ".webp",
      Buffer.from(bytes, "base64"),
    );
} finally {
  await browser.close();
}
