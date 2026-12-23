import { page, browser, errors, click } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  page.setDefaultTimeout(12000);
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 700));
  });
  await page.goto("http://127.0.0.1:5173/");
  const label = (name) => page.getByLabel(name, { exact: true });
  await click("Script to Reel");
  await click("Characters");
  await click("Favorite Brunette");
  await click("Create");
  const girl = label("Girl character");
  for (const role of ["Boy", "Girl"]) {
    const names = await label(role + " character")
      .locator("option")
      .allTextContents();
    assert.deepEqual(
      names.filter((n) => n.includes("Brunette")),
      role === "Girl" ? ["★ Brunette"] : [],
    );
    assert.equal(names.includes("AvatarSDK"), role === "Boy");
    assert.equal(names.includes("Robot · Blocky"), false);
  }
  for (const [role, name] of [
    ["Boy", "AvatarSDK"],
    ["Girl", "VRoid"],
  ]) {
    await label(role + " character").selectOption({ label: name });
    await click("Edit " + role + " clothing print");
    await label("Shirt text").fill("MOTION");
    await label("Print size").fill("94");
    await label("Print height").fill("10");
    await label("Ink relief").fill("80");
    await click("Done editing");
  }
  const unknown = label("Undefined character");
  await unknown.selectOption({ label: "Robot · Blocky" });
  await click("Assign to Boy");
  assert.equal(
    await label("Boy character").locator("option:checked").innerText(),
    "Robot · Blocky",
  );
  await girl.selectOption({ label: "★ Brunette" });
  await click("Edit Girl clothing print");
  await label("Shirt text").fill("NOVA");
  assert.equal(await label("Print area").inputValue(), "Shirt");
  await label("Print area").selectOption("Lower");
  assert.equal(await label("Lower text").inputValue(), "NOVA");
  await label("Print placement").selectOption("Both");
  await label("Print size").fill("200");
  await label("Print color").selectOption({ label: "Cyan" });
  assert.equal(await label("Custom print color").inputValue(), "#31daf5");
  await label("Custom print color").fill("#9a46ef");
  assert.equal(await label("Print color").inputValue(), "#9a46ef");
  await page.waitForTimeout(1300);
  await page
    .locator(".sr-view canvas")
    .screenshot({ path: ".local/shirt-ui.png" });
  await page.locator(".sr-print summary").click();
  await label("Hip width").fill("66");
  await click("Done editing");
  await click("Done");
  await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const d = await store("script-draft-v1");
    const person = d.people.find((x) => x.id === d.cast.Girl);
    if (person?.name !== "Brunette") throw Error("Missing saved character");
    await store("script-draft-v1", {
      ...d,
      cast: { ...d.cast, Boy: person.id },
      speakers: { "Boy:max": { person } },
    });
  });
  await page.reload();
  await click("Script to Reel");
  await click("Edit Girl clothing print");
  assert.equal(await label("Boy character").inputValue(), "boy");
  assert.equal(
    await label("Boy character")
      .locator("option")
      .filter({ hasText: "Brunette" })
      .count(),
    0,
  );
  assert.equal(await label("Print area").inputValue(), "Lower");
  assert.equal(await label("Lower text").inputValue(), "NOVA");
  assert.equal(await label("Print size").inputValue(), "200");
  assert.equal(await label("Custom print color").inputValue(), "#9a46ef");
  await label("Print area").selectOption("Shirt");
  assert.equal(await label("Print placement").inputValue(), "Both");
  await page.locator(".sr-print summary").click();
  assert.equal(await label("Hip width").inputValue(), "66");
  for (const area of ["Lower", "Shirt"]) {
    const preview = await page.evaluate(async (area) => {
      const { stage } = await import("/src/clayStage.js"),
        { originals } = await import("/src/characters.js"),
        { catalog, acquire } = await import("/src/catalog.js"),
        { dressShot } = await import("/src/wardrobe.js");
      const files = await catalog();
      const canvas = document.createElement("canvas"),
        screen = document.createElement("canvas");
      screen.width = 1540;
      screen.height = 710;
      const ctx = screen.getContext("2d"),
        view = stage(canvas, 450, 800, false, true);
      const samples = [
        originals[0],
        originals[1],
        ...(await Promise.all(
          ["AvatarSDK", "Brunette", "Avaturn", "VRoid", "Robot · Blocky"].map(
            (name) => acquire(files.find((i) => i.name === name)),
          ),
        )),
      ];
      for (const [i, person] of samples.entries()) {
        const role = i % 2 ? "Girl" : "Boy",
          cast = { Boy: person, Girl: person };
        const shot = {
          actor: role,
          who: role,
          place: "Park",
          light: "Day",
          crowd: "Off",
          start: 0,
          end: 2,
          action: "Stand",
          mood: "Happy",
          look: "Clay",
          lens: "Wide",
          focus: "Performance",
          wardrobe: { [role]: { style: i === 1 ? "tropical" : "original" } },
        };
        const d = {
          shots: [shot],
          cast,
          prints: {
            [role + ":" + person.id]: {
              area,
              text: "NOVA",
              side: "Both",
              color: "#ffffff",
            },
          },
        };
        const draw = await view.load(dressShot(shot, d), cast, true);
        for (const back of [0, 1]) {
          draw(0.3, 0, Math.PI * back);
          ctx.drawImage(
            canvas,
            115,
            174,
            220,
            355,
            220 * i,
            355 * back,
            220,
            355,
          );
        }
      }
      view.close();
      return screen.toDataURL().split(",")[1];
    }, area);
    fs.writeFileSync(
      area === "Lower" ? ".local/lower-check.png" : ".local/shirt-check.png",
      Buffer.from(preview, "base64"),
    );
  }
  assert.deepEqual(errors, []);
  console.log("Favorite, alternate rig, print placement and reload passed");
} finally {
  await browser.close();
}
