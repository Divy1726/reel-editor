import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(18000);
  await page.routeWebSocket(/.*/, () => {});
  const button = (name) => page.getByRole("button", { name, exact: true });
  const errors = [],
    requests = [],
    sent = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/__forge/**", async (route) => {
    const name = route.request().url().split("/").pop();
    requests.push(name);
    let json = {};
    if (name === "status") json = { speech: true, director: true, voice: true };
    if (name === "references") json = [];
    if (name === "director") {
      const data = JSON.parse(route.request().postData());
      assert.equal(data.task, "brief");
      assert.match(data.brief, /Dry sarcasm/);
      json = {
        plan: {
          location: "Beach Party",
          lead: "Boy",
          contact: "Hidden",
          other: "Home",
          reveal: 3,
          synopsis: "A hidden caller unmasks the story.",
        },
      };
    }
    await route.fulfill({ json });
  });
  await page.route("https://commons.wikimedia.org/**", (route) => {
    sent.push(new URL(route.request().url()).searchParams.get("gsrsearch"));
    return route.fulfill({
      json: { query: { pages: [] } },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto("http://127.0.0.1:5173/");
  await button("Script to Reel").click();
  await page.getByLabel("Performance vibe").selectOption("Dry sarcasm");
  await page
    .getByLabel("Full script", { exact: true })
    .fill(
      "[hook]\n[boy] I am at home.\n[girl] Really?\n[narrator] She was waiting.\n[/hook]\n[narrator] End.",
    );
  await page
    .getByLabel("Creative brief", { exact: true })
    .fill(
      "Boy always at Beach Party. Private phrase. Girl first appears only at 45s.\n57-62s: REVEAL, first time on screen.",
    );
  assert.equal(sent.length, 0);
  await page.getByText("Visual reference & memory", { exact: true }).click();
  await page.getByRole("button", { name: /Find lighting for/ }).click();
  await page.getByText(/No usable video previews/).waitFor();
  assert.deepEqual(sent, ["filetype:video Beach Party"]);
  await button("Generate complete reel").click();
  await page.getByText(/Conflicting reveal times/).waitFor();
  assert.ok(await button("Approve & generate").isDisabled());
  await page.getByText(/Shot plan · 3 opening lines/).click();
  assert.equal(await page.locator(".rf-blocking svg").count(), 3);
  await page.getByText(/Brief notes \(/).click();
  await button("Show in brief").first().click();
  const selected = await page
    .locator(".pr-story textarea")
    .evaluateAll((fields) =>
      fields.map((f) => f.value.slice(f.selectionStart, f.selectionEnd)),
    );
  assert.ok(selected.includes("Boy always at Beach Party."));
  await page.getByText("Fine-tune the plan", { exact: true }).click();
  await page.getByLabel("First reveal", { exact: true }).selectOption("3");
  await button("Update summary").click();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll("button")).some(
      (b) => b.textContent.includes("Approve & generate") && !b.disabled,
    ),
  );
  assert.ok(!requests.includes("speech"));
  assert.deepEqual(errors, []);
  console.log(
    "Passed private topic selection, approval gate and reveal correction",
  );
} finally {
  await browser.close();
}
