import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
page.on("console", (m) => {
  if (/shader error|VALIDATE_STATUS|INVALID_OPERATION/i.test(m.text()))
    errors.push(m.text().slice(0, 1500));
});
try {
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await click("Characters");
  const group = page.getByRole("group", { name: "Character style" });
  const active = group.locator("[aria-pressed=true]");
  for (const [text, value] of [
    ["Low 3D", "Facet"],
    ["3D", "Clay"],
    ["M2D", "M2D"],
    ["2D", "Toon"],
  ]) {
    const btn = group.getByRole("button", { name: text, exact: true });
    await btn.click();
    await btn.click();
    assert.deepEqual(await active.allTextContents(), [text]);
    await click("Create");
    assert.equal(
      await page.getByLabel("Visual style", { exact: true }).inputValue(),
      value,
    );
    await click("Characters");
  }
  await page.waitForTimeout(600);
  if (process.env.LOOK_SHEET)
    await page
      .locator(".sr-library-title")
      .screenshot({ path: ".local/switch.png" });
  await click("Create");
  await page.getByLabel("Visual style", { exact: true }).selectOption("Clay");
  await click("Characters");
  assert.deepEqual(await active.allTextContents(), ["3D"]);
  await page.goto("http://127.0.0.1:5173/");
  page.on("console", (m) => {
    if (m.text().startsWith("checked")) console.log(m.text());
  });
  await page.exposeFunction("saveSheet", (data) => {
    if (process.env.LOOK_SHEET)
      fs.writeFileSync(".local/looks.png", Buffer.from(data, "base64"));
  });
  const report = await page.evaluate(async (all) => {
    const { catalog, acquire } = await import("/src/catalog.js");
    const { stage } = await import("/src/clayStage.js");
    const { originals, guestCast } = await import("/src/characters.js");
    const { politicalCast } = await import("/src/politicalCast.js");
    const files = await catalog();
    const names = ["AvatarSDK", "Brunette", "VRoid", "Avaturn"];
    const list = [
      originals[0],
      ...files.filter((f) => names.includes(f.name)),
      politicalCast[0],
      ...(all
        ? [
            ...originals.slice(1),
            ...guestCast,
            ...files.filter((f) => !names.includes(f.name)),
            ...politicalCast.slice(1),
          ]
        : []),
    ];
    const cv = document.createElement("canvas"),
      out = stage(cv, 360, 640, false, true);
    const sheet = document.createElement("canvas");
    sheet.width = 4 * 216;
    sheet.height = Math.min(6, list.length) * 384;
    const ctx = sheet.getContext("2d");
    const rows = [];
    for (const [i, file] of list.entries()) {
      const actor = files.includes(file) ? await acquire(file) : file;
      const role =
        actor.roles?.includes("Girl") ||
        /Avaturn|VRoid|Brunette|Girl|Nia|Mira|Princess/.test(actor.name)
          ? "Girl"
          : "Boy";
      const cast = { Boy: actor, Girl: actor };
      const result = new Set();
      for (const [j, look] of ["Toon", "M2D", "Clay", "Facet"].entries()) {
        const shot = {
          place: "Park",
          look,
          actor: role,
          who: role,
          action: "Wave",
          light: "Day",
          mood: "Happy",
          crowd: "Off",
          lens: "Wide",
          start: 0,
          end: 2,
          focus: "Performance",
          words: [],
          text: "",
        };
        const draw = await out.load(shot, cast, true);
        draw(0.45, 0.25);
        draw(0.8, 0.45);
        result.add(cv.toDataURL());
        if (i < 6) ctx.drawImage(cv, j * 216, i * 384, 216, 384);
      }
      rows.push([actor.name, result.size]);
      console.log("checked", actor.name, result.size);
      if (i === 5) await saveSheet(sheet.toDataURL().split(",")[1]);
    }
    out.close();
    return { rows, sheet: sheet.toDataURL().split(",")[1] };
  }, !!process.env.ALL_CAST);
  console.log(report.rows);
  if (process.env.LOOK_SHEET)
    fs.writeFileSync(".local/looks.png", Buffer.from(report.sheet, "base64"));
  assert.deepEqual(errors, []);
  for (const [name, count] of report.rows) assert.equal(count, 4, name);
} finally {
  await browser.close();
}
