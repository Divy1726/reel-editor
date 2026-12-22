import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { combineRanges, editRanges, buildCuts } from "../src/directorPlan.js";
import { wantsShot, noteRange } from "../src/directorIntent.js";
import { parseFields, controls, labels } from "../src/directorCommands.js";
import { objects } from "../src/directorObjects.js";
import {
  patchProject,
  videoSource,
  styledProject,
} from "../src/patchFrames.js";
import { applyProposals, parseNote } from "../src/reviewEdits.js";
test("literal caption replacement only changes the selected time", () => {
  const request = '3.25–3.75s Set caption to "The voice is wrong"';
  const ops = parseNote(request);
  assert.deepEqual(ops, ["rewrite"]);
  const p = applyProposals(
    { clips: [{ id: "a", track: "text", start: 3, end: 4, text: "Original" }] },
    [{ request, ops, at: 3.25, end: 3.75, targets: ["a"] }],
  );
  assert.deepEqual(
    [3, 3.3, 3.75].map((t) => styledProject(p, t).clips[0].text),
    ["Original", "The voice is wrong", "Original"],
  );
});
test("typed Director controls round-trip every menu value without extra changes", () => {
  for (const [key, values] of Object.entries(controls)) {
    for (const value of values) {
      const command = labels[key] + ": " + value;
      assert.ok(wantsShot(command), command);
      assert.deepEqual(parseFields(command, true), { [key]: value }, command);
    }
  }
  assert.deepEqual(
    parseFields(
      "3–5s Location: Beach Party, Action: Call, Acting: Off, Weather: Clear",
      true,
    ),
    {
      place: "Beach Party",
      action: "Call",
      actingCue: "Off",
      weather: "Clear",
    },
  );
  assert.throws(
    () => parseFields("Weather: Unknown, Action: Call", true),
    /Check Weather/,
  );
  assert.equal(wantsShot("Set caption to: action"), false);
});
const clip = { id: "hook", asset: "a", start: 4, end: 6, offset: 1 };
const base = {
  start: 0,
  end: 2,
  actor: "Boy",
  who: "Boy",
  place: "Home",
  action: "Stand",
  mood: "Calm",
};
const source = {
  duration: 3,
  cast: { Boy: {}, Girl: {} },
  shots: [base, { ...base, start: 2, end: 3, who: "Girl" }],
};
const range = (first, last, fields, order = 0) => ({
  first,
  last,
  fields,
  order,
});
test("Director recognises local commands, keeps caption / sound intents separate", () => {
  assert.deepEqual(noteRange("12.1 se 15 sec boy ko phone kaan par do"), {
    at: 12.1,
    end: 15,
  });
  assert.equal(wantsShot("12.1 se 15 sec boy ko phone kaan par do"), true);
  assert.equal(wantsShot("make the boy caption red"), false);
  assert.equal(wantsShot("fix iOS pronunciation"), false);
  assert.deepEqual(parseFields("12–15 sec phone call nervous camera zoom in"), {
    action: "Call",
    cameraMove: "Push in",
    mood: "Nervous",
  });
  assert.deepEqual(parseFields("boy ka outfit red hoodie"), {
    wardrobeRole: "Boy",
    outfit: "hoodie",
    color: "red",
  });
  assert.deepEqual(parseFields("Remove the crowd"), { crowd: "Off" });
  assert.deepEqual(parseFields("add a palm tree on the left and wink"), {
    prop: "Palm tree",
    propSide: "Left",
    actingCue: "wink",
  });
  for (const [key] of Object.values(objects))
    assert.ok(
      existsSync(new URL("../public/worlds/" + key + ".glb", import.meta.url)),
      key,
    );
});
test("timings respect source trim, clip origin, exact end, and selected duration", () => {
  const fields = { mood: "Nervous" };
  assert.deepEqual(editRanges(source, clip, { at: 4.5, fields }), [
    { first: 30, last: 60, fields },
  ]);
  assert.deepEqual(editRanges(source, clip, { at: 4.52, end: 5.2, fields }), [
    { first: 46, last: 66, fields },
  ]);
  assert.throws(
    () => editRanges(source, clip, { at: 5.5, end: 6.1, fields }),
    /inside/,
  );
  assert.throws(
    () => editRanges(source, clip, { at: 4.01, end: 4.02, fields }),
    /one frame/,
  );
  assert.throws(() => editRanges(source, clip, { at: 6, fields }), /playhead/);
});
test("overlapping notes are rendered once in queue order, adjacent edits are independent", () => {
  const a = range(41, 55, { mood: "Sad" }, 0),
    b = range(35, 49, { mood: "Happy" }, 1),
    c = range(55, 61, { mood: "Smirk" }, 2);
  const groups = combineRanges([a, b, c]);
  assert.deepEqual(groups, [
    { first: 35, last: 55, changes: [a, b] },
    { first: 55, last: 61, changes: [c] },
  ]);
  const result = buildCuts(source, clip, groups[0], []);
  assert.deepEqual(
    result.map((s) => s.mood),
    ["Happy", "Happy", "Sad"],
  );
  assert.equal(buildCuts(source, clip, groups[1], [])[1].offscreen, true);
  assert.equal(base.mood, "Calm");
});
test("subsequent edits preserve prior styling and restore reads the original source", () => {
  const render = {
    ...combineRanges([range(40, 62, { outfit: "hoodie" })])[0],
    id: "v1",
  };
  const restore = {
    ...combineRanges([range(50, 52, { restore: "Original" })])[0],
    restore: true,
  };
  const updated = patchProject(
    { clips: [clip] },
    [render, restore].map((render) => ({ render, target: "hook" })),
  ).clips[0];
  assert.equal(videoSource(updated, 4 + 10 / 30).id, "v1");
  assert.equal(videoSource(updated, 4 + 20 / 30).id, "a");
  assert.equal(videoSource(updated, 4 + 22 / 30).id, "v1");
  assert.equal(videoSource(updated, 4 + 32 / 30).id, "a");
  const cuts = buildCuts(
    source,
    updated,
    combineRanges([range(44, 59, { action: "Call" })])[0],
    [],
  );
  assert.deepEqual(
    cuts.map((s) => s.costumes.Boy?.style),
    ["hoodie", undefined, "hoodie"],
  );
  assert.ok(cuts.every((s) => s.action === "Call"));
  assert.equal(clip.renders, undefined);
});
test("locked shots, inserts, unsupported choices and offscreen wardrobe changes fail closed", () => {
  const plan = (fields) => combineRanges([range(30, 42, fields)])[0];
  for (const key of ["locked", "insert"])
    assert.throws(() =>
      buildCuts(
        { ...source, shots: [{ ...base, [key]: true }] },
        clip,
        plan({ blink: "On" }),
        [],
      ),
    );
  assert.throws(
    () => buildCuts(source, clip, plan({ action: "Unknown" }), []),
    /Unsupported/,
  );
  assert.throws(
    () =>
      buildCuts(source, clip, plan({ wardrobeRole: "Girl", color: "red" }), []),
    /off screen/,
  );
});
test("caption range edits stack without restarting motion or changing the rest of a clip", () => {
  const c = { track: "text", id: "t", text: "Hi", start: 3, end: 6, size: 100 };
  const p = applyProposals({ clips: [c] }, [
    { targets: ["t"], at: 3.5, end: 5, ops: ["bigger"] },
    { targets: ["t"], at: 4, end: 5.2, ops: ["bigger"] },
  ]);
  const sizes = [3, 3.5, 4, 5, 5.2].map(
    (t) => styledProject(p, t).clips[0].size,
  );
  assert.deepEqual(sizes, [100, 118, 139, 118, 100]);
  assert.equal(styledProject(p, 4).clips[0].start, 3);
  assert.equal(styledProject(p, 5.5), p);
  assert.equal(c.reviewStyles, undefined);
});
