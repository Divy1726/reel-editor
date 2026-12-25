import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  const data = await page.evaluate(async () => {
    const { stage } = await import("/src/clayStage.js");
    const { stageTwoCast: cast } = await import("/src/stageTwoCast.js");
    const { parseStory, instructions } = await import("/src/story.js");
    const canvas = document.createElement("canvas"),
      out = stage(canvas, 270, 480, false, true);
    const grid = document.createElement("canvas");
    grid.width = 270 * 4;
    grid.height = 480 * 3;
    const g = grid.getContext("2d");
    let n = 0;
    for (const [boy, girl, action] of [
      ["joey", "rachel", "Turn"],
      ["johnny-bravo", "lois", "Hug"],
      ["shinchan", "nene", "Sit"],
    ]) {
      const previews = new Set();
      for (const view of ["front", "threequarter", "side", "back"]) {
        const samples = [];
        const line = parseStory(
          "[hook]\n[scene: Boy | Home | " +
            action +
            " | View: " +
            view +
            "]\n[boy]\nHello.\n[/hook]",
        ).lines[0];
        if (instructions(line.direction).action !== action)
          throw Error("Script changed action " + line.direction);
        const draw = await out.load(
          {
            actor: action === "Hug" ? "Both" : "Boy",
            who: "Boy",
            look: "M2D",
            action,
            direction: line.direction,
            place: "Home",
            light: "Day",
            crowd: "Off",
            lens: "Wide",
            start: 0,
            end: 2,
            focus: "Performance",
            gesture: "Auto",
            mood: "Happy",
            words: [{ word: "Hello", at: 0 }],
            mouthCues: [[0, 2, "D"]],
            observeInk: (v) => samples.push(v),
          },
          {
            Boy: cast.find((c) => c.id === boy),
            Girl: cast.find((c) => c.id === girl),
          },
          true,
        );
        const t = action === "Turn" ? 1.1 : [0.01, 0.29, 0.6, 1.2][n % 4];
        draw(t, action === "Turn" ? 0.5 : (n % 4) * 0.27);
        const p = samples[0]?.stagePose;
        if (action === "Turn" && p?.view !== view)
          throw Error("View mismatch " + view + " " + JSON.stringify(p));
        if (action === "Sit" && !Number.isFinite(p?.seatY))
          throw Error("Seat missing");
        if (
          action === "Hug" &&
          (samples.length !== 2 ||
            !samples.every(
              ({ stagePose: p }) =>
                p?.armL && p.armR && p.occlusion.armR === "overPartnerBack",
            ))
        )
          throw Error("Hug arms missing " + JSON.stringify(samples));
        g.drawImage(canvas, (n % 4) * 270, Math.floor(n / 4) * 480);
        previews.add(canvas.toDataURL());
        n++;
      }
      if (previews.size !== 4) throw Error(action + " frozen");
    }
    return grid.toDataURL().split(",")[1];
  });
  writeFileSync(".local/v6-actions.png", Buffer.from(data, "base64"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
