import { page, browser, errors, click } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  page.setDefaultTimeout(20000);
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-250));
  });
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Characters");
  const group = page.getByRole("group", {
    name: "Global Political Characters",
  });
  const field = (name) => page.getByLabel(name, { exact: true });
  for (const [role, name, key] of [
    ["Boy", "Donald Trump", "red-cap"],
    ["Girl", "Vladimir Putin", "zip-jacket"],
  ]) {
    await click(role);
    await group.getByRole("button", { name, exact: true }).click();
    const outfit = field(role + " outfit");
    await outfit.selectOption(key);
    assert.equal(await outfit.locator("option").count(), 6);
    await page.waitForTimeout(500);
  }
  await page.locator(".sr-bench summary").click();
  await click("Customize a copy");
  await click("Create");
  assert.equal(await field("Boy character").inputValue(), "rf-trump");
  assert.match(
    await field("Girl character").locator("option:checked").textContent(),
    /Vladimir Putin copy/,
  );
  const result = await page.evaluate(async () => {
    const { politicalCast } = await import("/src/politicalCast.js");
    const { characterFile, readCharacter } = await import("/src/characters.js");
    const { stage } = await import("/src/clayStage.js");
    const { dressShot } = await import("/src/wardrobe.js");
    const cv = document.createElement("canvas"),
      screen = document.createElement("canvas");
    screen.width = 1200;
    screen.height = 1080;
    const ctx = screen.getContext("2d");
    const output = stage(cv, 400, 720, false, true);
    const cast = { Boy: politicalCast[1], Girl: politicalCast[0] };
    for (const c of politicalCast) {
      const copy = await readCharacter(
        new File([characterFile(c)], "copy.json"),
      );
      if (copy.portrait !== c.portrait || copy.looks.length !== 6)
        throw Error("Lost portrait");
    }
    const rows = [];
    for (const [i, action] of [
      "Stand",
      "Talk",
      "Walk",
      "Sit",
      "Call",
      "Point",
      "Wave",
      "Run",
      "Clap",
      "Laugh",
      "Shrug",
      "Check phone",
      "Fold arms",
      "Talk",
      "Talk",
      "Talk",
      "Talk",
      "Talk",
    ].entries()) {
      const shot = {
        place: "Office",
        light: ["Warm", "Day", "Night"][i % 3],
        look: i === 1 ? "Ink" : "Clay",
        mood: [
          "Calm",
          "Happy",
          "Sad",
          "Angry",
          "Confused",
          "Suspicious",
          "Smirk",
          "Shocked",
          "Deadpan",
          "Nervous",
          "Embarrassed",
          "Laughing",
        ][i % 12],
        action,
        actor: "Both",
        who: i % 2 ? "Girl" : "Boy",
        lens: "Wide",
        focus: "Performance",
        start: 0,
        end: 2,
        crowd: "Off",
      };
      const start = performance.now();
      const draw = await output.load(
        dressShot(shot, { cast, shots: [shot] }),
        cast,
        true,
      );
      const loaded = performance.now();
      for (let j = 0; j < 8; j++) {
        draw(0.15 + j * 0.17, j % 2 ? 0.52 : 0);
        ctx.drawImage(cv, (i % 6) * 200, Math.floor(i / 6) * 360, 200, 360);
      }
      rows.push([
        action,
        Math.round(loaded - start),
        Math.round((performance.now() - loaded) / 8),
      ]);
    }
    output.close();
    return { rows, img: screen.toDataURL("image/webp", 0.93).split(",")[1] };
  });
  console.log(result.rows);
  fs.writeFileSync(".local/pair.webp", Buffer.from(result.img, "base64"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
