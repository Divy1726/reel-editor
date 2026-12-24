import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  await page.goto("http://127.0.0.1:5173/");
  const results = await page.evaluate(async () => {
    const { catalog, indexCards, cardKey } = await import("/src/catalog.js");
    const items = await catalog(),
      out = [];
    await indexCards(
      items,
      (item, card) => out.push({ ...item, ...card }),
      () => false,
      true,
    );
    const cards = Object.fromEntries(
      out.filter((o) => o.thumbnail).map((o) => [cardKey(o), o]),
    );
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 190 * Math.ceil(items.length / 6);
    const ctx = canvas.getContext("2d");
    for (const [i, o] of out.entries()) {
      if (!o.thumbnail) continue;
      const img = new Image();
      img.src = o.thumbnail;
      await img.decode();
      const x = (i % 6) * 160,
        y = Math.floor(i / 6) * 190;
      ctx.drawImage(img, x, y, 160, 160);
      ctx.fillStyle = "white";
      ctx.font = "13px Arial";
      ctx.fillText(o.name, x + 6, y + 177);
      // Keep card thumbnails in the private cache only.
    }
    return {
      cards,
      out: out.map(({ thumbnail, previews, ...record }) => record),
      preview: canvas.toDataURL().split(",")[1],
    };
  });
  fs.writeFileSync(
    ".local/catalog.png",
    Buffer.from(results.preview, "base64"),
  );
  fs.writeFileSync(".local/portraits.json", JSON.stringify(results.cards));
  fs.writeFileSync(".local/catalog.json", JSON.stringify(results.out, null, 2));
  console.log(
    results.out.map((x) => [x.name, x.error || x.clips.length, x.full]),
  );
  assert.ok(results.out.every((x) => !x.error && x.triangles > 0));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
