import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const group = process.argv[2] || "core";
page.on("console", (m) => {
  if (m.type() === "error") {
    console.log(m.text().slice(0, 1200));
    errors.push(m.text());
  }
});
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async ({group,m2d,toonOnly,action}) => {
    const { originals, guestCast } = await import("/src/characters.js");
    const { politicalCast, suitFor } = await import("/src/politicalCast.js");
    const { stage } = await import("/src/clayStage.js");
    const cast =
      group === "core"
        ? originals
        : group === "guest"
          ? guestCast
          : group === "stage-two" ? (await import("/src/stageTwoCast.js")).stageTwoCast : politicalCast;
    const cv = document.createElement("canvas"),
      out = stage(cv, 360, 640, false, true);
    const sheet = document.createElement("canvas"),
      ctx = sheet.getContext("2d");
    const cols = Math.min(cast.length, 5);
    sheet.width = cols * 254;
    sheet.height = Math.ceil(cast.length / cols) * 380;
    const cards = {};
    for (const [i, c] of cast.entries()) {
      const role = c.role || (["girl", "mira", "nia"].includes(c.id) ? "Girl" : "Boy");
      const card = document.createElement("canvas");
      card.width = 288;
      card.height = c.portrait ? 360 : 250;
      const base = {
        place: c.previewPlace || (c.portrait ? "Office" : "Cafe"),
        actor: role,
        who: c.stageTwo && action === "Stand" ? "Narrator" : role,
        action: c.stageTwo ? action : c.portrait ? "Stand" : role === "Boy" ? "Point" : "Talk",
        light: "Day",
        mood: c.stageTwo ? "Happy" : c.portrait ? "Calm" : role === "Boy" ? "Happy" : "Smirk",
        crowd: "Off",
        lens: "Wide",
        start: 0,
        end: 2,
        focus: "Performance",
        words: [],
        text: "",
        gesture: !c.stageTwo && role === "Girl" ? "Crossed" : "Auto",
        mouthCues: [[0, 2, "D"]],
      };
      for (const look of (m2d ? ["M2D"] : toonOnly ? ["Toon"] : ["Toon", "Facet"])) {
        const draw = await out.load(
          { ...base, look },
          { Boy: c, Girl: c },
          true,
        );
        draw(0.51, c.stageTwo ? (action === "Stand" ? 0 : .63) : c.portrait || role === "Girl" ? 0 : 0.92);
        if (m2d || look === "Toon")
          ctx.drawImage(
            cv,
            0,
            60,
            360,
            538,
            (i % cols) * 254,
            Math.floor(i / cols) * 380,
            254,
            380,
          );
        const tile = card.getContext("2d");
        if (c.portrait) tile.drawImage(cv, 0, 68, 360, 450, 0, 0, 288, 360);
        else tile.drawImage(cv, 22, 92, 316, 274, 0, 0, 288, 250);
        cards[look + "/" + c.id] = card
          .toDataURL("image/webp", 0.93)
          .split(",")[1];
      }
    }
    out.close();
    return { cards, sheet: sheet.toDataURL().split(",")[1] };
  }, {group,action:process.env.ACTION || "Stand",m2d:!!process.env.M2D,toonOnly:!!process.env.TOON_ONLY});
  fs.writeFileSync(
    ".local/" + (process.env.M2D?"m2d-":"") + group + (process.env.ACTION || "") + ".png",
    Buffer.from(result.sheet, "base64"),
  );
  assert.deepEqual(errors, []);
  if (process.env.WRITE_CARDS)
    for (const [id, data] of Object.entries(result.cards)) {
      fs.mkdirSync("public/cast/" + id.split("/")[0], { recursive: true });
      fs.writeFileSync(
        "public/cast/" + id + ".webp",
        Buffer.from(data, "base64"),
      );
    }
} finally {
  await browser.close();
}
