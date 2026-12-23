import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  politicalCast,
  tailoring,
  suitFor,
  portraitFor,
} from "../src/politicalCast.js";
import { portraitDesign } from "../src/portraitDesign.js";
test("Reference portraits have unique silhouettes, shipped thumbnails, and stable keys", () => {
  assert.equal(politicalCast.length, 17);
  for (const id of [
    "putin",
    "trump",
    "modi",
    "shah",
    "yogi",
    "rahul",
    "netanyahu",
    "khamenei",
    "pezeshkian",
    "xi",
    "kim",
    "zelenskyy",
    "macron",
    "starmer",
    "erdogan",
    "mbs",
    "sharif",
  ])
    assert.ok(politicalCast.some((c) => c.id === "rf-" + id));
  assert.equal(
    new Set(
      politicalCast.map((c) =>
        JSON.stringify(portraitDesign[c.portrait].sections),
      ),
    ).size,
    17,
  );
  for (const c of politicalCast) {
    assert.equal(portraitFor(c.portrait), c);
    assert.ok(existsSync("public" + c.thumbnail));
    const d = portraitDesign[c.portrait];
    assert.ok(
      d.sections.every(
        ([y, x, z], i) => x > 0 && z > 0 && (!i || y > d.sections[i - 1][0]),
      ),
    );
    assert.ok(
      d.body.head > 0 &&
        d.body.width > d.body.neck &&
        d.body.sleeve < d.body.shoulder,
    );
  }
});
test("All outfits resolve, respect overrides and keep defaults isolated", () => {
  for (const c of politicalCast) {
    const first = suitFor(c);
    assert.ok(c.looks.length >= 4);
    assert.equal(first.signature, c.looks[0]);
    for (const signature of c.looks) {
      const [label, color, tie, cut = "suit"] = tailoring[signature];
      const o = suitFor(c, { signature });
      assert.ok(label);
      assert.equal(o.jacket, color);
      assert.equal(o.cut, cut);
      assert.equal(o.trim, tie);
      assert.equal(
        suitFor(c, { signature, color: "#123456" }).jacket,
        "#123456",
      );
    }
    assert.deepEqual(suitFor(c, { signature: "unknown" }), first);
  }
});
