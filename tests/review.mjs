import { page, browser, click, errors } from "../tests/browser.mjs";
import assert from "node:assert/strict";
try {
  // Inspect the actual length-prefixed MP4 payload before Chrome hides Blob bytes
  // from Playwright's network protocol. The test needs no model install.
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = async (url, options) => {
      if (!String(url).endsWith("/__forge/audit"))
        return original(url, options);
      const bytes = await options.body.arrayBuffer();
      const start = 4 + new DataView(bytes).getUint32(0, true);
      window.rendered = new TextDecoder().decode(
        new Uint8Array(bytes, start + 4, 4),
      );
      return Response.json({
        frames: 172,
        seconds: 5.73,
        samples: [],
        flat: [],
        flashes: [],
        audio: { peak: 0.7, seconds: 5.76, db: Array(288).fill(-22) },
      });
    };
  });
  await page.route("**/__forge/status", (route) =>
    route.fulfill({ json: { vision: true, voice: true, director: true } }),
  );
  await page.goto("http://127.0.0.1:5173/");
  await click("AI Studio");
  await page.locator(".rs-side button").nth(6).click();
  await page.locator(".rv-mode").nth(1).click();

  await click("Done");
  await page.getByRole("switch", { name: "AI Powered" }).click();
  await click("Text + SFX");
  await page
    .locator("#full-script")
    .fill("Would you tell them?\nYes.\nI thought so.\nLet's find out.");
  await page.locator(".quick-extras summary").click();
  await page.getByLabel("iOS + Android ending").uncheck();
  await page.locator(".quick-extras summary").click();
  await click("Generate reel");

  await page
    .locator(".rv")
    .getByText(/172 frames/)
    .waitFor({ timeout: 90000 });
  await page
    .locator(".rv")
    .getByRole("button", { name: "Done", exact: true })
    .click();
  await click("Ask AI");
  const rv = page.locator(".rv");
  const button = (name) =>
    rv.getByRole("button", { name, exact: true }).click();
  const jump = async (t) => {
    await page.getByLabel("Frame time").fill(String(t));
    await page.waitForTimeout(140);
  };
  await jump(2.08);
  await button("Box");
  const box = await rv.locator(".rv-sheet").boundingBox();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.46);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.67, {
    steps: 6,
  });
  await page.mouse.up();
  await page.getByLabel("Edit request").fill("Yes ke upar Wrong stamp lagao");
  await button("Add to chat");
  await jump(3.2);
  await button("Text");
  await page.getByLabel("Edit request").fill("Text bigger aur red karo");
  await button("Add to chat");
  await rv.locator(".rv-primary").click();
  await rv.getByText("Proposed changes").waitFor();
  await page.waitForTimeout(500);

  await button("Before");
  await button("After");
  await rv.getByLabel("Reject change").last().click();
  await rv.locator(".rv-primary").click();
  await page.waitForTimeout(600);
  const state = await page.evaluate(async () =>
    (await import("/src/media.js")).store("project"),
  );
  assert.ok(state.clips.some((c) => c.verdict));
  await click("Ask AI");
  await button("Review");
  await button("Run review");
  await rv.getByText(/172 frames/).waitFor({ timeout: 60000 });
  await page.setViewportSize({ width: 390, height: 840 });
  assert.equal(await page.evaluate(() => window.rendered), "ftyp");
  assert.match(await rv.innerText(), /172 frames/);
  await button("Done");
  assert.deepEqual(errors, []);
  console.log(
    "Review selection, batch preview, acceptance and rendered scan passed",
  );
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(-800));
  throw e;
} finally {
  await browser.close();
}
