import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-250));
  });
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(
    async ({ quick, baseline }) => {
      const T = await import("/node_modules/.vite/deps/three.js");
      const { puppet } = await import("/src/puppet.js"),
        { politicalCast, suitFor, tailoring } =
          await import("/src/politicalCast.js"),
        { workshop } = await import("/src/workshop.js"),
        { dispose } = await import("/src/characters.js");
      const r = new T.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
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
      sheet.height = 480 * politicalCast.length;
      const g = sheet.getContext("2d");
      const looks = document.createElement("canvas");
      looks.width = 240 * Math.max(...politicalCast.map((c) => c.looks.length));
      looks.height = 390 * politicalCast.length;
      const files = {};
      const catalog = document.createElement("canvas");
      catalog.width = 1200;
      catalog.height = Math.ceil(politicalCast.length / 5) * 342;
      const card = catalog.getContext("2d");
      card.fillStyle = "#171921";
      card.fillRect(0, 0, catalog.width, catalog.height);
      function grid(n) {
        const el = document.createElement("canvas");
        el.width = n * 240;
        el.height = politicalCast.length * 330;
        return el.getContext("2d");
      }
      const motions = grid(8),
        angles = grid(7),
        expressions = grid(7);
      function label(ctx, x, y, msg) {
        ctx.fillStyle = "#14151b";
        ctx.fillRect(x, y, 240, 30);
        ctx.font = "bold 14px Arial";
        ctx.fillStyle = "#eee";
        ctx.fillText(msg, x + 10, y + 20, 222);
      }

      const encode = (cv) => cv.toDataURL("image/webp", 0.94).split(",")[1];
      function snap(actor, turn, span, center, w, h) {
        if (r.domElement.width !== w || r.domElement.height !== h)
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
          actor.traverse((node) => {
            if (
              node.isMesh &&
              !node.geometry.attributes.position.array.every(Number.isFinite)
            )
              throw Error("Invalid vertex " + c.id);
          });
          if (!i) {
            for (const [idx, angle] of [0, 0.72, Math.PI / 2, 0.16].entries()) {
              const face = idx !== 3;
              const img = snap(
                actor,
                angle,
                face ? 1.06 : 2.65,
                face ? 2 : 1.23,
                720,
                900,
              );
              g.drawImage(img, idx * 360, row * 480, 360, 450);
            }
            for (const [j, yaw] of [
              0,
              0.72,
              -Math.PI / 2,
              Math.PI / 2,
              0,
              0.72,
              Math.PI / 2,
            ].entries()) {
              angles.drawImage(
                snap(
                  actor,
                  yaw,
                  j < 4 ? 0.88 : 2.65,
                  j < 4 ? 1.99 : 1.23,
                  480,
                  600,
                ),
                240 * j,
                330 * row,
                240,
                300,
              );
              label(
                angles,
                j * 240,
                row * 330 + 300,
                c.name +
                  " / " +
                  [
                    "Front",
                    "3⁄4",
                    "Profile L",
                    "Profile R",
                    "Full",
                    "Full 3⁄4",
                    "Side",
                  ][j],
              );
            }
            const x = (row % 5) * 240,
              y = Math.floor(row / 5) * 342;
            card.drawImage(
              snap(actor, 0.23, 1.27, 1.81, 480, 580),
              x,
              y,
              240,
              290,
            );
            card.fillStyle = "#fafafa";
            card.font = "bold 17px Arial";
            card.fillText(c.name, x + 12, y + 311, 220);
            card.fillStyle = "#bbc2d4";
            card.font = "14px Arial";
            card.fillText(c.country, x + 12, y + 330);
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
          pose(1.4, 0.47, 0);
          looks
            .getContext("2d")
            .drawImage(
              snap(actor, 0.15, 2.64, 1.24, 400, 600),
              240 * i,
              row * 390,
              240,
              360,
            );
          label(
            looks.getContext("2d"),
            240 * i,
            row * 390 + 360,
            tailoring[signature][0],
          );
          scene.remove(actor);
          dispose(actor);
          if (r.info.memory.geometries)
            throw Error("Retained geometries " + c.id);
        }
        if (!quick)
          for (const [j, action] of [
            "Stand",
            "Walk",
            "Sit",
            "Call",
            "Check phone",
            "Point",
            "Wave",
            "Talk",
          ].entries()) {
            const actor = new T.Group();
            scene.add(actor);
            const pose = await puppet(workshop("Clay"), actor, suitFor(c), {
              action,
              side: "Boy",
              actor: "Boy",
              who: "Boy",
              start: 0,
              end: 3,
              mood: "Calm",
              place: "Park",
              look: "Clay",
            });
            for (let step = 0; step < 36; step++) {
              pose(step / 20, step / 60, step % 2 ? 0.56 : 0);
              actor.updateMatrixWorld(true);
              actor.traverse((n) => {
                if (!n.matrixWorld.elements.every(Number.isFinite))
                  throw Error("Bad transform " + action);
              });
            }
            motions.drawImage(
              snap(actor, -0.23, 2.65, 1.22, 480, 600),
              240 * j,
              330 * row,
              240,
              300,
            );
            label(motions, 240 * j, 330 * row + 300, c.name + " / " + action);
            scene.remove(actor);
            dispose(actor);
          }
        if (!quick)
          for (const [j, mood] of [
            "Calm",
            "Smirk",
            "Confused",
            "Deadpan",
            "Shocked",
            "Angry",
            "Happy",
          ].entries()) {
            const actor = new T.Group();
            scene.add(actor);
            const pose = await puppet(workshop("Clay"), actor, suitFor(c), {
              action: "Talk",
              side: "Boy",
              actor: "Boy",
              who: "Boy",
              start: 0,
              end: 3,
              mood,
              place: "Park",
              look: "Clay",
            });
            pose(1.4, 0.47, j > 3 ? 0.65 : 0);
            expressions.drawImage(
              snap(actor, 0.1, 0.86, 1.99, 480, 600),
              240 * j,
              330 * row,
              240,
              300,
            );
            label(expressions, 240 * j, 330 * row + 300, c.name + " / " + mood);
            scene.remove(actor);
            dispose(actor);
          }
      }
      if (!quick) files.motions = encode(motions.canvas);
      files.angles = encode(angles.canvas);
      if (!quick) files.expressions = encode(expressions.canvas);
      files.views = encode(sheet);
      for (const [row, c] of politicalCast.entries()) {
        g.fillStyle = "#111217";
        g.fillRect(0, row * 480 + 450, 1440, 30);
        g.fillStyle = "#f7eee7";
        g.font = "bold 16px Arial";
        ["Front", "Three-quarter", "Profile", "Full body"].forEach((v, i) =>
          g.fillText(
            c.name + " · " + c.country + " / " + v,
            i * 360 + 14,
            row * 480 + 471,
          ),
        );
      }
      if (baseline) {
        const img = new Image();
        img.src = "data:image/webp;base64," + baseline;
        await img.decode();
        const pair = document.createElement("canvas");
        pair.width = 1440;
        pair.height = img.height;
        const ctx = pair.getContext("2d");
        for (const [i, id] of ["rf-putin", "rf-trump"].entries()) {
          const row = politicalCast.findIndex((c) => c.id === id);
          for (const j of [0, 1, 2, 3]) {
            const x = j * 360,
              y = i * 480;
            ctx.drawImage(
              j % 2 ? sheet : img,
              j < 2 ? 0 : 1080,
              (j % 2 ? row : i) * 480,
              360,
              450,
              x,
              y,
              360,
              450,
            );
            ctx.fillStyle = "#14151b";
            ctx.fillRect(x, y + 450, 360, 30);
            ctx.font = "bold 16px Arial";
            ctx.fillStyle = "#eee";
            ctx.fillText(
              politicalCast[row].name +
                "   /   " +
                (j % 2 ? "After" : "Before"),
              x + 12,
              y + 471,
            );
          }
        }
        files.comparison = encode(pair);
      }
      files.catalog = encode(catalog);
      files.sheet = encode(sheet);
      files.looks = encode(looks);
      report.push({ ...r.info.memory });
      r.dispose();
      return { report, files };
    },
    {
      quick: process.argv.includes("--quick"),
      baseline: fs.existsSync(".local/before-views.webp")
        ? fs.readFileSync(".local/before-views.webp").toString("base64")
        : null,
    },
  );
  console.log(result.report);
  fs.writeFileSync(
    ".local/portrait-metrics.json",
    JSON.stringify(result.report),
  );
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
