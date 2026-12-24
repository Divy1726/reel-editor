import { page, browser } from "./browser.mjs";

try {
  await page.goto("http://127.0.0.1:5173/");
  await page.evaluate(async () => {
    const { kinetic } = await import("/src/kinetic.js");
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d");
    const c = {
      scene: "type",
      id: "caption",
      track: "text",
      scriptIndex: 15,
      text: "It points at them.",
      start: 25.014,
      end: 26.203,
      wordStarts: [0, 0.121, 0.505, 0.64],
      align: "center",
      size: 110,
    };
    const p = { clips: [c], brandColor: "#e00000" };
    for (const scene of ["type", "file", "scan", "translate", "glitch"]) {
      const samples = [15, 18].map((scriptIndex) => {
        ctx.clearRect(0, 0, 720, 1280);
        if (!kinetic(ctx, p, { ...c, scene, scriptIndex }, 720, 1280, 25.55))
          throw Error(scene);
        return canvas.toDataURL();
      });
      if (samples[0] !== samples[1])
        throw Error(scene + " still has numbering");
    }
  });
} finally {
  await browser.close();
}
