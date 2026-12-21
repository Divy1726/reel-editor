import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.routeWebSocket(/.*/, () => {});
const click = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto("http://127.0.0.1:5173/");
  const input = p.locator("#full-script");
  await input.waitFor();
  await input.fill("Fresh edits.");
  await p.reload();
  assert.equal(await input.inputValue(), "Fresh edits.");
  await click("Script to Reel");
  const brief = p.getByLabel("Creative brief", { exact: true });
  await brief.waitFor();
  await p.locator(".sr-top button").first().waitFor();
  await p.waitForFunction(
    () => document.querySelector(".sr-top button")?.disabled === false,
  );
  await brief.fill("Save this brief.");
  await p.reload();
  await click("Script to Reel");
  await p.waitForFunction(
    () => document.querySelector(".sr-top button")?.disabled === false,
  );
  assert.equal(await brief.inputValue(), "Save this brief.");
  const media = await p.evaluate(async () => {
    const url = performance
      .getEntriesByType("resource")
      .find((r) => new URL(r.name).pathname === "/src/media.js").name;
    const { prepare, importFile, store } = await import(url);
    const { wav } = await import("/src/narration.js");
    let made = 0,
      removed = 0;
    const make = URL.createObjectURL.bind(URL),
      revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (b) => {
      made++;
      return make(b);
    };
    URL.revokeObjectURL = (u) => {
      removed++;
      return revoke(u);
    };
    const asset = { type: "audio", name: "test.wav", id: "repeat" };
    const file = wav(new Int16Array(24000));
    const failed = await prepare(asset, new Blob(["broken"])).then(
      () => false,
      () => true,
    );
    await store(asset.id, file);
    const results = await Promise.all(
      Array.from({ length: 24 }, () => prepare(asset)),
    );
    const count = new Set(results).size;
    const before = made - removed;
    const bad = await Promise.allSettled(
      Array.from({ length: 20 }, (_, i) =>
        importFile(
          i % 2
            ? new File(["broken"], "bad.wav", { type: "audio/wav" })
            : new File(["broken"], "bad.png", { type: "image/png" }),
        ),
      ),
    );
    return {
      failed,
      count,
      before,
      invalid: bad.filter((r) => r.status === "rejected").length,
      leak: made - removed - before,
    };
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(media, {
    failed: true,
    count: 1,
    before: 0,
    invalid: 20,
    leak: 0,
  });
  console.log(
    "Immediate reload, retry, 24 concurrent reads and 20 invalid uploads passed.",
  );
} finally {
  await b.close();
}
