// Preview benchmark. Force a readback each frame so work isn't just queued.
import { browser, page, errors } from "./browser.mjs";
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import assert from "node:assert/strict";
const name = process.env.BASE ? "before" : "after";
const mem = () => {
  let vramMiB;
  try {
    vramMiB = execFileSync(
      "nvidia-smi",
      ["--query-gpu=memory.used", "--format=csv,noheader,nounits"],
      { encoding: "utf8" },
    ).trim();
  } catch {}
  return {
    systemUsedMiB: Math.round((os.totalmem() - os.freemem()) / 1048576),
    vramMiB,
  };
};
try {
  await page.goto(
    "http://127.0.0.1:" +
      (process.env.BASE ? "5188" : "5173") +
      "/package.json",
    { timeout: 60000 },
  );
  await page.exposeFunction("systemMemory", mem);
  const results = await page.evaluate(async () => {
    const start = performance.now(),
      { stage } = await import("/src/clayStage.js"),
      { stageTwoCast } = await import("/src/stageTwoCast.js");
    const cv = document.createElement("canvas"),
      out = stage(cv, 540, 960, false, true, true);
    const read = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    const [Boy, Girl, third] = ["joey", "rachel", "monica"].map((id) =>
      stageTwoCast.find((c) => c.id === id),
    );
    const results = {
      startup: performance.now() - start,
      initial: await window.systemMemory(),
      runs: [],
    };
    const gl = cv.getContext("webgl2");
    results.renderer = gl?.getParameter(
      gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
    );
    for (const n of [1, 2, 3]) {
      const t0 = performance.now();
      const draw = await out.load(
        {
          look: "M2D",
          actor: n === 1 ? "Boy" : "Both",
          who: "Boy",
          place: "Home",
          action: "Talk",
          light: "Day",
          lens: "Wide",
          start: 0,
          end: 180,
          text: "Testing",
          mood: "Confused",
          crowd: "Off",
          focus: "Performance",
          discussion:
            n === 3
              ? [Boy, Girl, third].map((person, i) => ({
                  person,
                  role: ["Boy", "Girl", "Guest"][i],
                  speaking: !i,
                }))
              : undefined,
        },
        { Boy, Girl },
        false,
      );
      const load = performance.now() - t0;
      function measure(t) {
        const a = performance.now();
        draw(t, 0.54);
        read.drawImage(cv, 0, 0, 120, 214);
        read.getImageData(60, 100, 1, 1);
        return performance.now() - a;
      }
      for (let j = 0; j < 8; j++) measure(j / 30);
      const times = Array.from({ length: 75 }, (_, i) => measure(i / 30)).sort(
        (a, b) => a - b,
      );
      const mean = times.reduce((a, b) => a + b) / times.length;
      const seeks = Array.from({ length: 32 }, (_, i) =>
        measure((i * 37.615) % 180),
      ).sort((a, b) => a - b);
      results.runs.push({
        n,
        load,
        mean,
        p95: times[71],
        fps: 1000 / mean,
        seekP95: seeks[30],
        memory: await window.systemMemory(),
      });
    }
    return results;
  });
  writeFileSync(
    (process.env.PROOF_DIR || ".local/audit/") + name + "-bench.json",
    JSON.stringify(results, null, 2),
  );
  console.log(JSON.stringify(results));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
