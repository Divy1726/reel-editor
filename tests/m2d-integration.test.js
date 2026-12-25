import test from "node:test";
import { stageTwoCast } from "../src/stageTwoCast.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { originals, guestCast } from "../src/characters.js";
import { politicalCast } from "../src/politicalCast.js";
import { CharacterEngine } from "../src/rig/m2d/engine.js";
import { m2dBeat } from "../src/rig/m2d/style.js";
import { PRESET_NAMES } from "../src/rig/m2d/movement/presets.js";
import { parseFields } from "../src/directorCommands.js";
import { reviewNotes } from "../src/productionPlan.js";
import { shotWorld } from "../src/worldCatalog.js";
import { paperSet } from "../src/rig/paperSet.js";
import { accentSounds } from "../src/performance/cameraEdit.js";
const json = (name) =>
  JSON.parse(readFileSync("src/rig/m2d/characters/" + name + ".json", "utf8"));

test("Every built-in character has an M2D card and a working engine profile", () => {
  const roster = json("index");
  assert.equal(roster.length, 40);
  for (const actor of [...originals, ...guestCast, ...stageTwoCast, ...politicalCast]) {
    const spec = json(roster.find((x) => x.id === actor.id).slug);
    assert.equal(spec.id, actor.id);
    assert.equal(spec.family, actor.portrait ? "political-adult" : "core");
    assert.ok(existsSync(actor.stageTwo ? "public/" + actor.card : "public/cast/M2D/" + actor.id + ".webp"));
    if (actor.stageTwo) {
      assert.equal(spec.show, actor.show);
      assert.equal(actor.jacket, spec.palette.top);
      assert.equal(actor.hair, spec.palette.hair);
      assert.deepEqual(actor.peak.character, spec.peak.params);
    }
    const engine = new CharacterEngine(spec);
    assert.ok(Number.isFinite(engine.step(1 / 30).eyes.open));
  }
});
test("M2D can be requested in Ask AI and identified in brief review", () => {
  assert.equal(parseFields("switch to M2D").look, "M2D");
  assert.equal(parseFields("switch to 2D").look, "Toon");
  assert.match(
    reviewNotes({ look: "Clay", brief: "Style: M2D" }, {}).warning,
    /M2D/,
  );
});
test("All M2D named gestures run on the same absolute clock", () => {
  for (const preset of PRESET_NAMES) {
    const s = {
      direction: "Boy | Cafe | Talk | M2D: " + preset,
      start: 5,
      end: 7,
      score: { stress: 5.5 },
    };
    assert.equal(m2dBeat(s, 0.5, {}).m2d.preset, preset);
  }
});
test("Street and Bedroom stay untouched in older styles", () => {
  for (const place of ["Street", "Bedroom"]) {
    for (const look of ["Toon", "Clay", "Facet", "Ink", "M2D"]) {
      const s = shotWorld({ place }, { look });
      assert.equal(paperSet(s), look === "M2D");
      assert.equal(s.performanceLayer, look === "M2D");
      assert.equal(
        shotWorld({ place }, { look, performanceLayer: false })
          .performanceLayer,
        false,
      );
    }
  }
});
test("Performance accents preserve manual cues, disabled SFX and silent lines", () => {
  const d = { look: "M2D", sfx: true };
  const shot = {
    action: "Point",
    start: 0,
    end: 2,
    sound: "None",
    score: { stress: 0.5 },
  };
  assert.equal(accentSounds([shot], d)[0].sound, "Whoosh");
  for (const patch of [
    { direction: "Boy | Talk | SFX: None" },
    { sound: "Cup" },
    { edited: true },
    { quietFrom: 0.1 },
    { locked: true },
  ]) {
    const s = { ...shot, ...patch };
    assert.equal(accentSounds([s], d)[0], s);
  }
  for (const patch of [
    { mixed: true },
    { sfx: false },
    { look: "Toon" },
    { performanceLayer: false },
  ]) {
    assert.equal(accentSounds([shot], { ...d, ...patch })[0], shot);
  }
});
