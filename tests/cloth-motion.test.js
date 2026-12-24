import test from "node:test";
import assert from "node:assert/strict";
import { clothMotion, rhythm } from "../src/rig/rhythm.js";
import { eveningLooks, lengths } from "../src/eveningLooks.js";
import { dressShot, wear } from "../src/wardrobe.js";
test("Skirt physics is bounded, pinned to belt, periodic across back seam and seek stable", () => {
  for (const depth of [0.35, 0.72]) {
    const step = clothMotion(depth);
    for (const action of [
      "Walk",
      "Run",
      "Sprint",
      "Dance",
      "Take seat",
      "Sit",
      "Jump",
      "Stand",
    ]) {
      const s = { action, start: 0, end: 3 };
      const frame = (t) => {
        const at = step(s, t, action === "Sit" ? 1 : 0);
        const values = [];
        for (let i = 0; i <= 40; i++) {
          assert.equal(at(i, 0), at(i, 64));
          for (let j = 0; j <= 64; j++) {
            const n = at(i, j);
            assert.ok(n >= -0.00501 && n <= 0.04201);
            if (!i) assert.equal(n, 0);
            values.push(n);
          }
        }
        return values;
      };
      const a = frame(0.37);
      assert.notDeepEqual(frame(1.42), a);
      assert.deepEqual(frame(0.37), a);
    }
  }
});
test("Motion shares cadence and stride offset with the walk clock", () => {
  assert.equal(
    rhythm({ action: "Walk", cadence: 1.25, strideOffset: 0.5 }, 0.4).phase,
    rhythm({ action: "Walk" }, 1).phase,
  );
});
test("All fitted looks route ink to bottoms without changing the saved shirt choice", () => {
  for (const name of ["Brunette", "Avaturn"]) {
    const Girl = { id: "actor", name, installed: true, model: true };
    for (const item of eveningLooks)
      for (const bottom of lengths(item)) {
        const print = {
          text: "NOVA",
          area: "Shirt",
          side: "Both",
          size: 132,
          color: "#ffdd55",
        };
        const d = {
          cast: { Girl },
          prints: { "Girl:actor": print },
          wardrobe: { Girl: { style: item.id, bottom } },
        };
        const shot = dressShot(
          { place: "Beach", text: "", actor: "Girl", who: "Girl" },
          d,
          [],
        );
        const result = wear(Girl, shot.costumes.Girl, "Girl");
        assert.deepEqual(result.print, { ...print, area: "Lower" });
        assert.equal(print.area, "Shirt");
        assert.equal(result.bottom, bottom);
      }
  }
});
