import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  const demo = fs.readFileSync("examples/Group-Cafe-Script.txt", "utf8");
  await page.getByLabel("Full script", { exact: true }).fill(demo);
  await page.getByText("Named speakers", { exact: true }).waitFor();
  assert.equal(
    await page.getByLabel("Arlo · Boy character", { exact: true }).inputValue(),
    "auto",
  );
  await page
    .getByLabel("Full script", { exact: true })
    .fill(demo.replace("Arlo | Nia", "Missing | Nia"));
  await page.getByText(/Group on line 1/).waitFor();
  await page.getByLabel("Full script", { exact: true }).fill(demo);
  const sheet = await page.evaluate(
    async (scripts) => {
      const { stage } = await import("/src/clayStage.js"),
        { parseStory, instructions } = await import("/src/story.js"),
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
      for (const [i, script] of scripts.entries()) {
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
        const shots = castDialogue(
          lines.map((l, line) => ({
            line,
            start: line * 2,
            end: line * 2 + 2,
            look: "Clay",
            text: l.text,
            who: l.who,
            actor: l.who,
            focus: "Performance",
            mood: "Calm",
            action: "Talk",
            ...instructions(l.direction),
          })),
          lines,
          d,
        );
        d.shots = shots;
        const shot = resolveShot(
          shots.find((s) => s.discussion),
          d,
        );
        cuts.push(...(i === 2 ? [shot] : shots.filter((s) => s.discussion)));
        const draw = await out.load(shot, {
          Boy: originals[0],
          Girl: originals[1],
        });
        for (let j = 0; j < 5; j++) draw(0.3 + j * 0.1, 0.55);
        if (!draw.metrics.frames) throw Error("No rendered frames");
        ctx.drawImage(canvas, i * 400, 0, 400, 720);
        // Only the active actor may change with the speech level at a frozen timestamp.
        const first = ctx.getImageData(i * 400, 0, 400, 720).data;
        draw(0.7, 0);
        ctx.drawImage(canvas, i * 400, 0, 400, 720);
        const second = ctx.getImageData(i * 400, 0, 400, 720).data;
        const centers = draw
          .groupCenters()
          .map((x) => Math.round((x + 1) * 200));
        const radius =
          Math.min(...centers.slice(1).map((x, j) => x - centers[j])) * 0.36;
        if (radius < 12 || centers.some((x) => x < radius || x > 400 - radius))
          throw Error("Cast outside frame: " + centers);
        const changes = centers.map(() => 0);
        for (let p = 0; p < first.length; p += 4)
          if (Math.abs(first[p] - second[p]) > 8) {
            const index = centers.findIndex(
              (x) => Math.abs(x - ((p / 4) % 400)) < radius,
            );
            if (index >= 0) changes[index]++;
          }
        if (
          !changes[shot.discussion.findIndex((m) => m.speaking)] ||
          changes.some((n, index) => !shot.discussion[index].speaking && n > 3)
        )
          throw Error("Unexpected voice change by actor " + changes);
        draw(0.7, 0.55);
        ctx.drawImage(canvas, i * 400, 0, 400, 720);
      }
      out.close();
      const { renderHook } = await import("/src/hookMovie.js");
      const sequence = cuts.map((s, i) => ({
        ...s,
        start: i * 1.4,
        end: (i + 1) * 1.4,
        line: i,
        words: [],
        mouthCues: [],
      }));
      const pcm = Int16Array.from(
        { length: 24000 * 7 },
        (_, i) => Math.sin(i * 0.15) * 3500 * (0.5 + 0.5 * Math.sin(i / 875)),
      );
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
        Math.abs(video.duration - 7) > 0.06 ||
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
    [
      demo,
      fs.readFileSync("examples/Group-Summit-Script.txt", "utf8"),
      demo
        .replaceAll("Arlo | Nia | Kian", "Arlo | Nia | Kian | Mira | Clay Boy")
        .replace(
          "[/hook]",
          "[girl: Mira] Yes.\n[boy: Clay Boy] Fine.\n[/hook]",
        ),
    ],
  );
  fs.writeFileSync(".local/groups.webp", Buffer.from(sheet.image, "base64"));
  fs.writeFileSync(
    ".local/group-preview.mp4",
    Buffer.from(sheet.data, "base64"),
  );
  assert.deepEqual(errors, []);
  console.log("Group controls, validation and 3/5-person 9:16 renders passed.");
} finally {
  await browser.close();
}
