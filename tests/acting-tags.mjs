import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

try {
  const [, brief, , script] = readFileSync(
    new URL("../REELFORGE-MASTER-PROMPT.md", import.meta.url),
    "utf8",
  )
    .replaceAll("\r\n", "\n")
    .split(/~~~(?:text)?/);
  await page.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await page.getByLabel("Creative brief", { exact: true }).fill(brief);
  const input = page
    .getByLabel("Full script", { exact: true })
    .filter({ visible: true });
  await input.fill(
    script
      .replace("Peak: hand", "Peak: missing")
      .replace("Head: Tilt", "Head: Wild"),
  );
  const warning = page.getByText("Check acting tags (2)", { exact: true });
  await warning.click();
  await page.getByText(/Word missing from the next spoken line/).waitFor();
  await input.fill(script);
  await page.getByText(/Check acting tags/).waitFor({ state: "detached" });
  assert.equal((await input.inputValue()).trim(), script.trim());
  assert.ok(brief.includes("HOOK SHOTS"));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
