import test from "node:test";
import { stageTwoForRole } from "../src/stageTwoCast.js";
import assert from "node:assert/strict";
import {
  withLibraryRoles,
  voicesFor,
  charactersFor,
  changeRoles,
  chooseCharacter,
} from "../src/castRoles.js";

import {repairCast} from "../src/castChoices.js";
import {politicalCast} from "../src/politicalCast.js";
function legacy() {
  return {
    voices: [{ id: "A" }, { id: "B" }, { id: "C" }, { id: "D" }],
    people: [{ id: "custom" }, { id: "unknown" }],
    map: { Boy: "A", Girl: "B", Narrator: "A" },
    cast: { Boy: "custom", Girl: "mira" },
    linked: { nia: "C", custom: "A" },
  };
}
test("Repair only the stale portrait assignment in the Girl slot", () => {
  const cast = { Boy: "avatarsdk", Girl: politicalCast[0].id };
  const result = repairCast({ cast, people: [] }, []);
  assert.deepEqual(result.cast, { Boy: "avatarsdk", Girl: "girl" });
});
const ids = (list) => list.map((item) => item.id);
test("legacy library preserves saved roles and leaves unlabelled samples unassigned", () => {
  const old = legacy();
  const d = withLibraryRoles(old);
  assert.deepEqual(d.map, old.map);
  assert.deepEqual(d.cast, old.cast);
  assert.equal(old.voices[0].roles, undefined);
  assert.deepEqual(ids(voicesFor(d, "Boy")), ["default", "A"]);
  assert.deepEqual(ids(voicesFor(d, "Girl")), ["default", "B", "C"]);
  assert.deepEqual(ids(voicesFor(d, "Narrator")), ["default", "A"]);
  assert.deepEqual(ids(charactersFor(d, "Girl")), ["girl", "nia", "mira", ...ids(stageTwoForRole("Girl"))]);
  assert.deepEqual(ids(charactersFor(d, "Boy")), [
    "boy",
    "arlo",
    "kian",
    "custom", ...ids(stageTwoForRole("Boy")), ...ids(politicalCast),
  ]);
  assert.deepEqual(d.voices.at(-1).roles, []);
  assert.deepEqual(d.people.at(-1).roles, []);
  assert.deepEqual(withLibraryRoles(d), d);
});
test("changing roles clears only incompatible assignments and links", () => {
  const d = withLibraryRoles(legacy());
  const updated = { ...d, ...changeRoles(d, "voices", "A", ["Narrator"]) };
  assert.deepEqual(updated.map, { Boy: "default", Girl: "B", Narrator: "A" });
  assert.deepEqual(updated.linked, { nia: "C" });
  assert.equal(chooseCharacter(updated, "Girl", "nia").map.Girl, "C");
  assert.deepEqual(ids(voicesFor(updated, "Boy")), ["default"]);
  const moved = changeRoles(d, "people", "custom", ["Girl"]);
  assert.deepEqual(moved.cast, { Boy: "boy", Girl: "mira" });
  assert.deepEqual(moved.linked, { nia: "C" });
  assert.deepEqual(moved.map, d.map);
});
test("a linked sample cannot leak into a different role through a shared character", () => {
  const d = withLibraryRoles(legacy());
  const shared = {
    ...d,
    ...changeRoles(d, "people", "custom", ["Boy", "Girl"]),
  };
  assert.equal(chooseCharacter(shared, "Boy", "custom").map.Boy, "A");
  assert.equal(chooseCharacter(shared, "Girl", "custom").map, undefined);
});
