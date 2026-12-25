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
      const { inkActor } = await import("/src/inkActor.js");
      const { workshop } = await import("/src/workshop.js");
      const { makeCutout } = await import("/src/rig/cutout.js");
      const motion = await import("/src/rig/m2d/performance.js");
      const list = ids
        ? ids.split(",").map((id) => stageTwoCast.find((c) => c.id === id))
        : stageTwoCast;
      const cols = actions.split(",");
      const cv = document.createElement("canvas");
      cv.width = 224 * cols.length;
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
          const x = j * 224,
            y = i * 340;
          ctx.fillStyle = "#232730";
          ctx.fillRect(x, y, 224, 22);
          ctx.fillStyle = "#ffeecc";
          ctx.font = "bold 13px Arial";
          ctx.fillText(c.name + " · " + a, x + 10, y + 16);
          ctx.drawImage(image, 0, 114, 704, 955, x, y + 25, 224, 305);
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
