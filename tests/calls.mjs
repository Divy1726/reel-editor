import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  const sheet = await page.evaluate(
    async (script) => {
      const { stage } = await import("/src/clayStage.js"),
        { parseStory, shotsFor, hookTime } = await import("/src/story.js"),
        { castDialogue } = await import("/src/speakers.js"),
        { resolveShot } = await import("/src/shotRecipe.js"),
        { originals } = await import("/src/characters.js");
      const canvas = document.createElement("canvas"),
        grid = document.createElement("canvas");
      grid.width = 1200;
      grid.height = 720;
      const ctx = grid.getContext("2d");
      const cuts = [];
      const out = stage(canvas, 540, 960, false, true);

      for (const [i, lineIndex] of [0, 2, 3].entries()) {
        const { lines } = parseStory(script);
        const d = {
          script,
          brief: "",
          look: "Clay",
          world: "Auto",
          cast: { Boy: "boy", Girl: "girl" },
          people: [],
          shots: [],
        };
        const recording = {
          starts: lines.map((_, i) => i * 2),
          ends: lines.map((_, i) => i * 2 + 1.9),
          duration: lines.length * 2,
        };
        const shots = castDialogue(
          shotsFor(
            { lines },
            recording,
            hookTime(d, { lines, marked: true }, recording),
          ).map((s) => ({
            ...s,
            actor: s.who,
            action: "Talk",
            focus: "Performance",
            mood: "Calm",
            look: "Clay",
          })),
          lines,
          d,
        );
        d.shots = shots;
        const shot = resolveShot(shots[lineIndex], d);
        cuts.push(shot);
        const draw = await out.load(shot, {
          Boy: originals[0],
          Girl: originals[1],
        });
        for (let j = 0; j < 5; j++) draw(0.3 + j * 0.1, 0.55);
        if (!draw.metrics.frames) throw Error("No rendered frames");
        ctx.drawImage(canvas, i * 400, 0, 400, 720);
      }
      const { lines } = parseStory(
        "[hook]\n[call: Arlo | Nia | Kian | Mira | Clay Boy]\n[boy: Arlo] Hello.\n[/call]\n[/hook]\n[narrator] End.",
      );
      const five = castDialogue(
        [
          {
            line: 0,
            start: 0,
            end: 1,
            place: "Home",
            light: "Day",
            who: "Boy",
            mood: "Happy",
            text: "Hello.",
            look: "Clay",
          },
        ],
        lines,
        { people: [] },
      )[0];
      const fiveDraw = await out.load(five, {
        Boy: originals[0],
        Girl: originals[1],
      });
      fiveDraw(0.3, 0.4);
      if (!fiveDraw.metrics.frames) throw Error("No five-person frame");
      out.close();
      const { renderHook } = await import("/src/hookMovie.js");
      const sequence = cuts.map((s, i) => ({
        ...s,
        start: i * 0.4,
        end: (i + 1) * 0.4,
        line: i,
        words: [],
        mouthCues: [],
      }));
      const pcm = new Int16Array(24000 * 2);
      const file = await renderHook(
        sequence,
        { Boy: originals[0], Girl: originals[1] },
        pcm,
        {
          quality: 540,
          ratio: "9:16",
          look: "Clay",
          marks: false,
          shots: sequence,
        },
        new AbortController().signal,
        () => {},
      );
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      await new Promise((ok, fail) => {
        video.onloadeddata = ok;
        video.onerror = fail;
      });
      if (
        Math.abs(video.duration - 1.2) > 0.06 ||
        video.videoWidth !== 540 ||
        video.videoHeight !== 960
      )
        throw Error("Invalid video");
      const data = await new Promise((ok) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result.split(",")[1]);
        reader.readAsDataURL(file);
      });
      URL.revokeObjectURL(video.src);
      return { data, image: grid.toDataURL("image/webp", 0.94).split(",")[1] };
    },
    fs.readFileSync("examples/Call-Script.txt", "utf8"),
  );
  fs.writeFileSync(".local/calls.webp", Buffer.from(sheet.image, "base64"));
  fs.writeFileSync(".local/calls.mp4", Buffer.from(sheet.data, "base64"));
  assert.deepEqual(errors, []);
  console.log("Call preview and MP4 passed");
} finally {
  await browser.close();
}
