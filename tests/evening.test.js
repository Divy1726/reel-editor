import test from "node:test";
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
