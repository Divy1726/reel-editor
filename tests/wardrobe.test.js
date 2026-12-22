import test from "node:test";
import assert from "node:assert/strict";
import {
  dressShot,
  wear,
  outfits,
  resolveOutfit,
  wardrobePlan,
} from "../src/wardrobe.js";
import { originals } from "../src/characters.js";

test("Each outfit keeps facial identity and has two valid fabric palettes", () => {
  assert.ok(outfits.length >= 31);
  assert.equal(new Set(outfits.map((o) => o.id)).size, outfits.length);
  for (const [i, role] of ["Boy", "Girl"].entries()) {
    const c = originals[i],
      snapshot = structuredClone(c);
    for (const item of outfits) {
      const dressed = wear(c, { style: item.id }, role);
      for (const field of ["skin", "hair", "id", "name", "style"])
        assert.equal(dressed[field], c[field]);
      for (const field of item.id === "original"
        ? ["jacket", "shirt"]
        : ["jacket", "shirt", "trim", "pants"])
        assert.match(dressed[field], /^#[a-f0-9]{6}$/);
    }
    assert.deepEqual(c, snapshot);
  }
  const glb = { model: {} };
  assert.equal(wear(glb, { style: "formal" }, "Boy"), glb);
});
test("A beach call uses the on-camera boy's clothes and keeps sunglasses off the hidden girl's reveal", () => {
  const d = {
    brief:
      "0-5s: Beach party at night. Boy center, holiday shirt, sunglasses on head, drink in hand, phone to ear. Girl voice only.\n57-62s: Girl at home with family, no party lights.",
    analysis: { plan: { lead: "Boy" } },
  };
  const rules = wardrobePlan(d);
  for (const t of [0, 1, 7, 34]) {
    const shot = {
      place: "Beach Party",
      start: t,
      actor: "Boy",
      who: "Girl",
      action: "Call",
      sunglasses: true,
      hidden: true,
      drink: true,
    };
    const rendered = dressShot(shot, d, rules);
    assert.equal(rendered.costumes.Boy.style, "tropical");
    assert.equal(rendered.costumes.Boy.sunglasses, true);
    assert.equal(rendered.costumes.Girl.sunglasses, false);
    assert.equal(rendered.action, "Call");
    assert.equal(rendered.drink, true);
    assert.equal(shot.costumes, undefined);
  }
  const reveal = dressShot(
    { actor: "Girl", place: "Home", start: 57, action: "Sit", family: true },
    d,
    rules,
  );
  assert.equal(reveal.costumes.Girl.style, "lounge");
  assert.equal(reveal.costumes.Girl.sunglasses, false);
});
test("Brief clothes, colors, negation and timing remain independent per actor", () => {
  const shot = { place: "Cafe", actor: "Both", start: 1 };
  const d = {
    brief:
      "Boy in a navy suit and girl in a red dress, no sunglasses.\n7-12s: Girl wears a blue hoodie. Boy in a white polo shirt.",
  };
  const { Boy, Girl } = dressShot(shot, d).costumes;
  assert.equal(Boy.style, "formal");
  assert.equal(Boy.color, "#1e304e");
  assert.equal(Girl.style, "dress");
  assert.equal(Girl.color, "#d43740");
  assert.equal(Girl.sunglasses, false);
  const later = dressShot({ ...shot, start: 8 }, d).costumes;
  assert.equal(later.Girl.style, "hoodie");
  assert.equal(later.Girl.color, "#2e5cb7");
  assert.equal(later.Boy.style, "polo");
  assert.equal(later.Boy.color, "#fff8ee");
  assert.equal(resolveOutfit({ ...shot, start: 12 }, "Girl", d).style, "dress");
});
test("Wardrobe decisions use the real location, carry scene directions on that set and avoid spoken claims", () => {
  const inOffice = {
    actor: "Girl",
    place: "Office",
    start: 0,
    direction: "Girl | Office | Stand | Red blazer",
  };
  const onPhone = {
    actor: "Girl",
    place: "Office",
    start: 3,
    who: "Girl",
    text: "I'm wearing a hoodie on the beach.",
  };
  const dinner = { actor: "Girl", place: "Candlelight Dinner", start: 6 };
  const d = { shots: [inOffice, onPhone, dinner] };
  assert.equal(resolveOutfit(onPhone, "Girl", d).style, "blazer");
  assert.equal(resolveOutfit(onPhone, "Girl", d).color, "#d43740");
  assert.equal(resolveOutfit(dinner, "Girl", d).style, "dress");
  assert.equal(resolveOutfit(dinner, "Boy", d).style, "tux");
  assert.equal(resolveOutfit({ place: "Gym" }, "Girl").style, "gym");
  assert.equal(
    resolveOutfit({ place: "Mountain", weather: "Snow" }, "Boy").style,
    "snow",
  );
  assert.equal(
    resolveOutfit({ place: "Home", note: "Change into blue pajamas" }, "Girl")
      .style,
    "sleep",
  );
  assert.equal(resolveOutfit({ place: "Wedding" }, "Boy").style, "festive");
});
test("A shot can override or inherit the global style and locked outfits survive reel edits", () => {
  const wardrobe = {
    Boy: { style: "hoodie", color: "#f1013b", glasses: "Off" },
  };
  const s = {
    actor: "Boy",
    place: "Beach Party",
    direction: "Boy | tropical shirt | sunglasses",
  };
  const d = { wardrobe };
  const base = resolveOutfit(s, "Boy", d);
  assert.equal(base.style, "hoodie");
  assert.equal(base.color, "#f1013b");
  assert.equal(base.sunglasses, false);
  const custom = {
    ...s,
    wardrobe: { Boy: { style: "lab", glasses: "On", accent: "#652718" } },
  };
  const local = resolveOutfit(custom, "Boy", d);
  assert.equal(local.style, "lab");
  assert.equal(local.accent, "#652718");
  assert.equal(local.sunglasses, true);
  assert.equal(
    resolveOutfit({ ...s, wardrobe: { Boy: { style: "Auto" } } }, "Boy", d)
      .style,
    "tropical",
  );
  assert.deepEqual(
    resolveOutfit({ ...s, wardrobe: { Boy: { style: "Inherit" } } }, "Boy", d),
    base,
  );
  assert.deepEqual(
    resolveOutfit(
      { ...s, locked: true, lockedOutfits: { Boy: local } },
      "Boy",
      { wardrobe: { Boy: { style: "denim" } } },
    ),
    local,
  );
  assert.equal(
    resolveOutfit({ actor: "Boy", place: "Cafe", locked: true }, "Boy", d)
      .style,
    "original",
  );
});
test("Matched dialogue anchors beat rough seconds when the voice track is shorter", () => {
  const d = {
    brief:
      "0-8s: At the beach. Boy in a green holiday shirt, sunglasses on head.\n30-45s: Boy in a red hoodie. Narrator: He said he was wearing a tuxedo.",
    analysis: {
      plan: {
        lead: "Boy",
        timed: [
          { start: 0, end: 8, first: 0, last: 2, fields: { actor: "Boy" } },
          { start: 30, end: 45, first: 4, last: 5, fields: { actor: "Boy" } },
        ],
      },
    },
    shots: [{ actor: "Boy", place: "Beach Party", start: 0, line: 0 }],
  };
  const s = { ...d.shots[0], line: 3, start: 11 };
  const opening = resolveOutfit(s, "Boy", d);
  assert.equal(opening.style, "tropical");
  assert.equal(opening.color, "#268453");
  assert.equal(opening.sunglasses, true);
  const later = resolveOutfit({ ...s, line: 4, start: 16 }, "Boy", d);
  assert.equal(later.style, "hoodie");
  assert.equal(later.color, "#d43740");
  const other = resolveOutfit(
    { ...s, place: "Office", line: 6, start: 34, sunglasses: true },
    "Boy",
    d,
  );
  assert.equal(other.style, "formal");
  assert.equal(other.sunglasses, false);
});
