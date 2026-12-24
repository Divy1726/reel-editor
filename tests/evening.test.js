import test from "node:test";
import * as T from "three";
import { refineTop, brunetteFit } from "../src/rig/brunetteFit.js";
test("Brunette fits follow the chest setting and preserve lower positions", () => {
  for (const name of ["Brunette", "Brunette T"]) {
    const person = { name, installed: true, model: true };
    for (const item of eveningLooks)
      for (const bottom of lengths(item)) {
        const look = { style: item.id, bottom };
        assert.equal(wear(person, look, "Girl").bottom, bottom);
        assert.equal(wear(person, look, "Boy"), person);
      }
  }
  assert.ok(
    brunetteFit(0.06, 1.34, 0.15, 90, false)[2] >
      brunetteFit(0.06, 1.34, 0.15, 0, false)[2],
  );
  assert.deepEqual(
    brunetteFit(0.13, 0.84, 0.1, 80, true).slice(0, 3),
    [0.13, 0.84, 0.1],
  );
});
test("Refining interleaved meshes preserves the original bone indices and normalized weights", () => {
  const g = new T.BufferGeometry();
  const packed = new T.InterleavedBuffer(
    new Float32Array([0, 0, 0, 999, 1, 0, 0, 999, 0, 1, 0, 999]),
    4,
  );
  g.setAttribute("position", new T.InterleavedBufferAttribute(packed, 3, 0));
  g.setAttribute(
    "skinIndex",
    new T.Uint16BufferAttribute([3, 0, 0, 0, 5, 0, 0, 0, 7, 0, 0, 0], 4),
  );
  g.setAttribute(
    "skinWeight",
    new T.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4),
  );
  g.setIndex([0, 1, 2]);
  const r = refineTop(g);
  assert.equal(r.index.count, 12);
  assert.equal(r.attributes.position.count, 6);
  assert.equal(r.attributes.position.getX(3), 0.5);
  assert.equal(r.attributes.skinIndex.getY(3), 5);
  assert.equal(r.attributes.skinWeight.getX(3), 0.5);
  assert.equal(r.attributes.skinWeight.getY(3), 0.5);
});
import { fittedDepth } from "../src/rig/eveningTexture.js";
test("Evening fit preserves limbs, back and neck and follows chest presets", () => {
  for (const x of [0.21, 0.33, -0.24])
    assert.equal(fittedDepth(x, 1.35, 0.14, 56), 0.14);
  assert.equal(fittedDepth(0, 1.35, -0.11, 56), -0.11);
  assert.equal(fittedDepth(0, 1.53, 0.11, 56), 0.11);
  for (const chest of [-100, 0, 56, 100]) {
    const side = fittedDepth(0.068, 1.36, 0.17, chest);
    assert.equal(side, fittedDepth(-0.068, 1.36, 0.17, chest));
    assert.ok(side > fittedDepth(0, 1.36, 0.15, chest));
    for (let i = 1; i < 200; i++) {
      const y = 1 + i / 340;
      assert.ok(
        Math.abs(
          fittedDepth(0.07, y, 0.16, chest) -
            fittedDepth(0.07, y - 0.003, 0.16, chest),
        ) < 0.014,
      );
    }
  }
  assert.ok(
    fittedDepth(0.068, 1.36, 0.17, 90) > fittedDepth(0.068, 1.36, 0.17, 10),
  );
});
import assert from "node:assert/strict";
import { eveningLooks, lengths } from "../src/eveningLooks.js";
import { resolveOutfit, wear } from "../src/wardrobe.js";
const actor = { name: "Avaturn", installed: true, model: true };
test("Fitted wardrobe stays opt-in and scoped to the supported adult rig", () => {
  for (const item of eveningLooks) {
    assert.ok(item.name.endsWith("🌶️"));
    const look = { style: item.id };
    for (const a of [
      { ...actor, installed: false },
      { ...actor, name: "Another" },
      { id: "girl" },
    ])
      assert.equal(wear(a, look, "Girl"), a);
    assert.equal(wear(actor, look, "Boy"), actor);
    const s = { place: "Beach", text: "", who: "Girl" };
    assert.notEqual(resolveOutfit(s, "Girl", {}, []).style, item.id);
    for (const bottom of lengths(item)) {
      const d = { wardrobe: { Girl: { ...look, bottom, color: "#aabbee" } } };
      const outfit = resolveOutfit(s, "Girl", d, []);
      const costume = wear(actor, outfit, "Girl");
      assert.equal(costume.bottom, bottom);
      assert.equal(costume.shirtTint, "#aabbee");
      assert.equal(costume.cut, bottom.endsWith("skirt") ? "dress" : "tank");
    }
  }
});
test("Changing a bottom for one shot does not change the reel setting", () => {
  const d = { wardrobe: { Girl: { style: "coast-lagoon", bottom: "Shorts" } } };
  const override = {
    place: "Beach",
    wardrobe: { Girl: { style: "coast-lagoon", bottom: "¾ leggings" } },
  };
  assert.equal(resolveOutfit(override, "Girl", d, []).bottom, "¾ leggings");
  assert.equal(
    resolveOutfit({ place: "Beach" }, "Girl", d, []).bottom,
    "Shorts",
  );
});
