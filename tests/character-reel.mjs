import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { renderHook } = await import("/src/hookMovie.js"),
      { catalog, acquire } = await import("/src/catalog.js");
    const files = await catalog();
    const load = (name) => acquire(files.find((f) => f.name === name));
    const boy = await load("AvatarSDK"),
      girl = await load("Brunette"),
      knight = await load("Knight"),
      robot = await load("Robot · Blocky");
    const base = {
      place: "Park",
      who: "Narrator",
      actor: "Boy",
      mood: "Happy",
      light: "Day",
      lens: "Wide",
      action: "Wave",
      cameraMove: "Steady",
      crowd: "Off",
      focus: "Performance",
      text: "",
      words: [],
      mouthCues: [],
    };
    const shots = [
      {},
      { actor: "Girl", action: "Walk" },
      { roleCast: { Boy: robot }, action: "Dance" },
      {
        actor: "Both",
        roleCast: { Boy: knight, Girl: robot },
        action: "Stand",
        extra: { person: girl, action: "Wave", side: "Right", mood: "Happy" },
      },
    ].map((x, i) => ({
      ...base,
      ...x,
      line: i,
      start: i * 1.5,
      end: (i + 1) * 1.5,
    }));
    const file = await renderHook(
      shots,
      { Boy: boy, Girl: girl },
      new Int16Array(24000 * 6),
      { quality: 540, ratio: "9:16", look: "Clay", marks: false, shots },
      new AbortController().signal,
      () => {},
    );
    const v = document.createElement("video");
    v.src = URL.createObjectURL(file);
    v.muted = true;
    await new Promise((r, j) => {
      v.onloadeddata = r;
      v.onerror = j;
    });
    const data = await new Promise((r) => {
      const reader = new FileReader();
      reader.onload = () => r(reader.result.split(",")[1]);
      reader.readAsDataURL(file);
    });
    return { data, duration: v.duration, size: [v.videoWidth, v.videoHeight] };
  });
  console.log(result.duration, result.size, errors);
  assert.deepEqual(errors, []);
  assert.ok(Math.abs(result.duration - 6) < 0.05);
  fs.writeFileSync(
    ".local/Character-Preview.mp4",
    Buffer.from(result.data, "base64"),
  );
} finally {
  await browser.close();
}
