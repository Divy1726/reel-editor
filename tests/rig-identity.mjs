import { page, browser, errors } from "./browser.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync(".local", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173");
  await page.exposeFunction("saveSheet", (name, data) =>
    writeFileSync(".local/" + name + ".png", Buffer.from(data, "base64")),
  );
  await page.evaluate(
    async ({ name, ids, actions }) => {
      const { stageTwoCast } = await import("/src/stageTwoCast.js");
      const { politicalCast } = await import("/src/politicalCast.js");
      const portraits = politicalCast.map((c) => ({ ...c, role: "Boy" }));
      const { inkActor } = await import("/src/inkActor.js");
      const { workshop } = await import("/src/workshop.js");
      const { makeCutout } = await import("/src/rig/cutout.js");
      const motion = await import("/src/rig/m2d/performance.js");
      const list = ids
        ? ids
            .split(",")
            .map((id) =>
              [...stageTwoCast, ...portraits].find((c) => c.id === id),
            )
        : name === "portraits"
          ? portraits
          : stageTwoCast;
      const cols = actions.split(",");
      const cv = document.createElement("canvas");
      const cell = cols.some(a => a.split("@")[0] === "Point") ? 306 : 224;
      cv.width = cell * cols.length;
      cv.height = list.length * 340;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#e8d7c2";
      ctx.fillRect(0, 0, cv.width, cv.height);
      const k = Object.assign(workshop("Toon"), { motion, makeCutout });
      for (const [i, c] of list.entries()) {
        for (const [j, a] of cols.entries()) {
          const root = k.group({ add() {} });
          const [label, stamp] = a.split("@");
          const time = stamp == null ? 0.56 : Number(stamp);
          const action = label === "Card" ? "Stand" : label;
          const shot = {
            actor: c.role,
            side: c.role,
            who: c.role,
            look: "Toon",
            action,
            direction:
              name === "portraits"
                ? "Beat: Double take | Eyes: Dart | Fingers: Open | Peak: 28% | Diction: Clear"
                : "",
            start: 0,
            end: 2,
            mood: "Calm",
            place: "Home",
            marks: false,
            cardPreview: label === "Card",
          };
          const draw = await inkActor(k, root, c, shot, action === "Sit");
          draw(time, time / 2, action === "Talk" ? 0.7 : 0);
          const image = root.children[0].material.map.image;
          const x = j * cell,
            y = i * 340;
          ctx.fillStyle = "#232730";
          ctx.fillRect(x, y, cell, 22);
          ctx.fillStyle = "#ffeecc";
          ctx.font = "bold 13px Arial";
          ctx.fillText(c.name + " · " + a, x + 10, y + 16);
          const width = image.width * 224 / 704;
          ctx.drawImage(
            image,
            0,
            114,
            image.width,
            955,
            x + (cell-width)/2,
            y + 25,
            width,
            305,
          );
          root.traverse((o) => {
            o.geometry?.dispose();
            o.material?.map?.dispose();
            o.material?.dispose();
          });
          image.width = 0;
        }
      }
      await window.saveSheet(name, cv.toDataURL().split(",")[1]);
    },
    {
      name: process.env.NAME || "identity",
      ids: process.env.IDS,
      actions: process.env.ACTIONS || "Card,Stand,Talk,Walk,Call",
    },
  );
  if (errors.length) throw errors[0];
} finally {
  await browser.close();
}
