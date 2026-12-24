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
  const roster = await page.evaluate(async () => {
    const { politicalCast, tailoring, suitFor } =
      await import("/src/politicalCast.js");
    const { portraitDesign } = await import("/src/portraitDesign.js");
    for (const c of politicalCast) {
      const p = portraitDesign[c.portrait];
      if (
        !p?.body ||
        !p.sections.every(
          (r, i) =>
            r.every(Number.isFinite) && (!i || r[0] > p.sections[i - 1][0]),
        ) ||
        !c.looks.length ||
        new Set(c.looks).size !== c.looks.length ||
        suitFor(c).signature !== c.looks[0]
      )
        throw Error("Invalid portrait " + c.id);
      for (const signature of c.looks)
        if (
          !tailoring[signature] ||
          suitFor(c, { signature }).signature !== signature
        )
          throw Error(signature);
    }
    return politicalCast;
  });
  for (const k of ["id", "name", "portrait"])
    assert.equal(new Set(roster.map((c) => c[k])).size, roster.length);
  assert.equal(roster.length, 17);
  const original = ["rf-putin", "rf-trump"];
  for (const id of original)
    assert.ok(roster.find((c) => c.id === id)?.looks.length >= 6);
  await click("Girl");
  assert.equal(await group.count(), 0);
  for (const role of ["Boy"]) {
    await click(role);
    const toggle = page.locator("summary").filter({ hasText: "Global Political Characters" });
    assert.equal(await page.locator(".sr-portraits").isVisible(), false);
    await toggle.click();
    await group.waitFor();
    const star = group.getByRole("button", { name: "Favorite Vladimir Putin", exact: true });
    await star.click();
    await toggle.click();
    assert.equal(await group.isVisible(), false);
    await toggle.click();
    assert.equal(await star.getAttribute("aria-pressed"), "true");
    await star.click();
    const last = original[1];
    for (const c of [...roster].sort(
      (a, b) => Number(a.id === last) - Number(b.id === last),
    )) {
      await group.getByRole("button", { name: c.name, exact: true }).click();
      const outfit = field(role + " outfit");
      assert.equal(await outfit.locator("option").count(), c.looks.length);
      for (const key of c.looks) await outfit.selectOption(key);
      if (c.id === last)
        await outfit.selectOption("red-cap");
      await page.waitForTimeout(500);
    }
  }
  await group.getByRole("button", {name:"Vladimir Putin",exact:true}).click();
  await page.locator(".sr-bench summary").click();
  await click("Customize a copy");
  await click("Create");
  assert.equal(await field("Girl character").locator('option[value="rf-trump"]').count(),0);
  assert.match(
    await field("Boy character").locator("option:checked").textContent(),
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
    const [Boy, Girl] = ["rf-trump", "rf-putin"].map((id) =>
      politicalCast.find((c) => c.id === id),
    );
    const cast = { Boy, Girl };
    for (const c of politicalCast) {
      const copy = await readCharacter(
        new File([characterFile(c)], "copy.json"),
      );
      if (
        copy.portrait !== c.portrait ||
        JSON.stringify(copy.looks) !== JSON.stringify(c.looks)
      )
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
    const img = screen.toDataURL("image/webp", 0.93).split(",")[1];
    const timings = [];
    for (const action of ["Stand", "Check phone", "Stand", "Check phone"]) {
      const shot = {
        place: "Office",
        light: "Night",
        look: "Clay",
        mood: "Calm",
        action,
        actor: "Both",
        who: "Girl",
        lens: "Wide",
        focus: "Performance",
        start: 0,
        end: 2,
        crowd: "Off",
      };
      const draw = await output.load(
        dressShot(shot, { cast, shots: [shot] }),
        cast,
        true,
      );
      const durations = [];
      for (let i = 0; i < 25; i++) {
        const t = performance.now();
        draw(i / 15, 0.25);
        ctx.drawImage(cv, 0, 0);
        ctx.getImageData(1, 1, 1, 1);
        durations.push(Math.round(performance.now() - t));
      }
      const cold = durations.shift();
      durations.sort((a, b) => a - b);
      timings.push({
        action,
        cold,
        median: durations[12],
        max: durations.at(-1),
      });
    }
    const pairs = [
      ["trump", "putin"],
      ["modi", "shah"],
      ["modi", "yogi"],
      ["modi", "rahul"],
      ["trump", "netanyahu"],
      ["netanyahu", "pezeshkian"],
      ["khamenei", "pezeshkian"],
      ["xi", "kim"],
      ["macron", "zelenskyy"],
      ["erdogan", "mbs"],
      ["modi", "sharif"],
      ["starmer", "macron"],
    ];
    for (const [i, ids] of pairs.entries()) {
      const [Boy, Girl] = ids.map((id) =>
        politicalCast.find((c) => c.id === "rf-" + id),
      );
      if (!Boy || !Girl) throw Error("Unknown cast " + ids);
      const cast = { Boy, Girl },
        shot = {
          place: "Park",
          light: "Day",
          look: "Clay",
          mood: "Calm",
          action: "Stand",
          actor: "Both",
          who: "Boy",
          lens: "Wide",
          focus: "Performance",
          start: 0,
          end: 2,
          crowd: "Off",
        };
      const draw = await output.load(
        dressShot(shot, { cast, shots: [shot] }),
        cast,
        true,
      );
      for (let j = 0; j < 5; j++) draw(j * 0.18, 0.35);
      ctx.drawImage(cv, (i % 6) * 200, Math.floor(i / 6) * 360, 200, 360);
    }
    const combos = ctx.getImageData(0, 0, 1200, 720);
    screen.height = 720;
    ctx.putImageData(combos, 0, 0);
    output.close();
    return {
      rows,
      img,
      timings,
      combos: screen.toDataURL("image/webp", 0.93).split(",")[1],
    };
  });
  console.log(result.rows, result.timings);
  fs.writeFileSync(".local/combos.webp", Buffer.from(result.combos, "base64"));
  fs.writeFileSync(".local/pair.webp", Buffer.from(result.img, "base64"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
