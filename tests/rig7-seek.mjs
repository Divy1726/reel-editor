import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js");
    const { politicalCast } = await import("/src/politicalCast.js");
    const portraits = politicalCast.map((c) => ({ ...c, role: "Boy" }));
    const { inkActor } = await import("/src/inkActor.js");
    const { workshop } = await import("/src/workshop.js");
    const { makeCutout } = await import("/src/rig/cutout.js");
    const motion = await import("/src/rig/m2d/performance.js");
    const target = document.createElement("canvas");
    target.width = 88;
    target.height = 136;
    const ctx = target.getContext("2d", { willReadFrequently: true });
    // Canvas silently ignores invalid transforms, which can put the head at the waist.
    const proto = CanvasRenderingContext2D.prototype;
    for (const method of ["transform", "rotate", "scale", "translate"]) {
      const original = proto[method];
      proto[method] = function (...args) {
        if (!args.every(Number.isFinite))
          throw Error(method + " " + args.join(","));
        return original.apply(this, args);
      };
    }
    const faults = [];
    let checks = 0;
    for (const look of ["Ink", "Toon", "M2D"]) {
      const k = Object.assign(workshop(look), { motion, makeCutout });
      for (const c of [...stageTwoCast, ...portraits]) {
        for (const action of [
          "Talk",
          "Listen",
          "Call",
          "Check phone",
          "Wave",
          "Point",
          "Walk",
          "Sit",
          "Run",
          "Drink",
          "Dance",
          "Turn",
          "Type",
        ]) {
          const root = k.group({ add() {} });
          const shot = {
            actor: c.role,
            side: c.role,
            who: c.role,
            look,
            action,
            direction:
              "Beat: Double take | Head: Nod | Eyes: Dart | Peak: 40% | Fingers: Open | Diction: Clear",
            start: 0,
            end: 2,
            mood: "Happy",
            place: "Home",
            words: [{ word: "Hello", at: 0 }],
            text: "Hello",
            mouthCues: [
              [0, 0.5, "D"],
              [0.5, 2, "A"],
            ],
            marks: false,
          };
          const draw = await inkActor(k, root, c, shot, action === "Sit");
          const image = root.children[0].material.map.image;
          const read = (t) => {
            draw(t, t / 2, 0.74);
            ctx.clearRect(0, 0, 88, 136);
            ctx.drawImage(image, 0, 0, 88, 136);
            return ctx.getImageData(0, 0, 88, 136).data;
          };
          if (action === "Point") {
            const peak = read(0.8);
            for (let row = 0; row < 136; row++) {
              if (
                peak[row * 88 * 4 + 3] > 128 ||
                peak[(row + 1) * 88 * 4 - 1] > 128
              ) {
                faults.push({ look, id: c.id, action, edge: row });
                break;
              }
            }
          }
          const a = read(0.27),
            b = read(0.87),
            again = read(0.27);
          let changes = 0,
            drift = 0,
            pixels = 0;
          for (let j = 3; j < a.length; j += 4) {
            if (a[j] > 100) pixels++;
            if (Math.abs(a[j] - b[j]) > 20) changes++;
            if (Math.abs(a[j] - again[j]) > 10) drift++;
          }
          if (pixels < 90 || changes < 6 || drift > 0)
            faults.push({ look, id: c.id, action, pixels, changes, drift });
          checks++;
          root.traverse((o) => {
            o.geometry?.dispose();
            o.material?.map?.dispose();
            o.material?.dispose();
          });
          image.width = 0;
        }
      }
    }
    return { checks, faults };
  });
  console.log(result.checks, result.faults.length, result.faults.slice(0, 3));
  assert.equal(result.checks, 34 * 13 * 3);
  assert.equal(result.faults.length, 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
