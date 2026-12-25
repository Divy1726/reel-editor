import test from "node:test";
import assert from "node:assert/strict";
import { readScript } from "../../src/productionPlan.js";
import { resolveShot } from "../../src/shotRecipe.js";
import { wardrobePlan } from "../../src/wardrobe.js";
import { directBeat, makePlan, planShots } from "../../src/scenePlan.js";
import { shotsFor } from "../../src/story.js";
import {
  beatWarnings,
  readBeat,
  planBeat,
  lineBeat,
  shapeDiction,
} from "../../src/performance/lineBeat.js";
test("scene controls override timed brief and stay silent", () => {
  const brief =
    '0-2s | Boy | Home | Talk | Head: Shake | Eyes: Dart\nBoy: "The secret is here."';
  const story = readScript({
    mode: "Auto",
    brief,
    script:
      "[hook]\n[scene: Boy | Home | Talk | Head: Nod | Beat: Recoil | Peak: secret]\n[boy, calm]\nThe secret is here.\n[/hook]\n[narrator]\nThe end.",
  });
  const p = makePlan(story, brief);
  const a = planShots(
    shotsFor(story, { duration: 3, starts: [0, 2], ends: [2, 3] }, 2, p),
    p,
  )[0];
  const draft = { brief, shots: [a], analysis: { plan: p } };
  const final = resolveShot(
    directBeat(a, {}, undefined, p),
    draft,
    wardrobePlan(draft),
  );
  assert.equal(final.action, "Talk");
  assert.equal(final.actor, "Boy");
  assert.deepEqual(readBeat(final), {
    head: "Nod",
    eyes: "Dart",
    beat: "Recoil",
    peak: "secret",
  });
  assert.equal(a.words.map((w) => w.word).join(" "), "The secret is here.");
  assert.equal(planBeat(a, {}).peak, 0.5);
});
test("absolute peak, anticipation, follow-through and deterministic seeks", () => {
  const s = {
    start: 10,
    end: 15,
    direction: "Beat: Double take | Peak: 40% | Fingers: Curl",
  };
  const p = planBeat(s, {});
  assert.equal(p.peak, 12);
  const hit = lineBeat(p, 12);
  assert.ok(hit.curl > 0 && hit.tilt > 0 && lineBeat(p, 12.26).tilt < 0);
  assert.ok(lineBeat(p, 11.9).gaze > 0);
  assert.ok(lineBeat(planBeat(s, { portrait: true }), 12).tilt < hit.tilt);
  assert.deepEqual(lineBeat(p, 12), hit);
  assert.equal(planBeat({ ...s, direction: "Beat: Off" }, {}), null);
  assert.equal(planBeat({ ...s, passive: true }, {}), null);
  assert.deepEqual(readBeat({ text: "Eyes: Dart" }), {});
});
test("visual diction respects lips at rest and closures", () => {
  for (const shape of ["A", "X", "D"]) {
    const v = { volume: 0.6, shape };
    const out = shapeDiction(v, { diction: "Clear" });
    if (shape === "D") assert.ok(out.volume > v.volume);
    else assert.equal(out, v);
  }
});
test("acting review flags bad fields without scanning dialogue", () => {
  assert.deepEqual(
    beatWarnings(
      "[scene: Boy | Peak: wait | Head: Tilt]\n[boy]\nWait!\nEyes: Closed",
    ),
    [],
  );
  assert.equal(
    beatWarnings(
      "[scene: Girl | Peak: later | Eyes: Large | Head: Tilt | Head: Nod]\nNow.",
      "0-2s | Girl | Peak: 120%",
    ).length,
    4,
  );
});

import { performancePose } from "../../src/acting.js";
test("manual stress without a director score keeps the head and brow finite", () => {
  for (const who of ["Boy", "Narrator"]) {
    const pose = performancePose(
      {
        side: "Boy",
        who,
        action: "Stand",
        mood: "Calm",
        start: 0,
        end: 2,
        directorBeat: { stress: 0.56, linePeak: 0.56 },
      },
      0.56,
      0.28,
    );
    for (const field of ["nod", "brow", "gesture", "tilt"])
      assert.ok(Number.isFinite(pose[field]), field);
  }
});
