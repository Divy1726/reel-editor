import test from "node:test";
import assert from "node:assert/strict";
import { starter, autoBuild } from "../src/director.js";
import { empty, scriptCues, hookLength } from "../src/model.js";
import { drafts, freshStudio, direction, review } from "../src/learning.js";
import {
  silentTiming,
  soundEvents,
  naturalScene,
  previousLines,
  percent,
} from "../src/motion.js";
import { critiqueInput, finishReview } from "../src/storyboards.js";

const project = (script) =>
  starter(
    { ...empty(), script, textOnly: true, ending: false },
    { preset: "TYP Signature" },
  );
const build = (p) => autoBuild(p, null, undefined, false, () => {});
test("Text + SFX preserves lines, hides tags, respects anchors and mutes hook and stale voice", async () => {
  const p = project(
    "I'm fine.\n[00:06.00] [strike] You weren't.\nMatch rate 60%\nYes.\nWrong!",
  );
  p.assets.push(
    { id: "v", type: "audio", duration: 16 },
    { id: "h", type: "video", duration: 4 },
  );
  p.voice = "v";
  p.hook = "h";
  const cut = await build(p);
  const caps = cut.clips.filter((x) => x.track === "text");
  assert.deepEqual(
    caps.map((c) => c.text),
    scriptCues(p).map((c) => c.text),
  );
  assert.equal(caps[0].start, hookLength(p));
  assert.equal(caps[1].start, 6);
  assert.deepEqual(
    caps.map((c) => c.scene),
    ["build", "strike", "rate", "impact", "stamp"],
  );
  assert.equal(cut.clips.find((c) => c.isHook).volume, 0);
  assert.equal(cut.voice, "v");
  assert.ok(!cut.clips.some((c) => ["voice", "music"].includes(c.track)));
  assert.ok(cut.sfx);
  caps[0].text = "Edited";
  assert.equal(previousLines(cut, caps[1])[0].text, "Edited");
  assert.throws(() => silentTiming([{ text: "hello", start: 2 }], 3));
  assert.throws(() =>
    silentTiming([
      { text: "hello", start: 3 },
      { text: "two", start: 2 },
    ]),
  );
});
test("Motion cues land inside the trimmed line and scale with edits", () => {
  for (const scene of [
    "strike",
    "stamp",
    "quiz",
    "rate",
    "scan",
    "glitch",
    "type",
    "choice",
    "verdict",
    "wipe",
    "file",
  ]) {
    const clip = { scene, track: "text", start: 2, end: 4, text: "60%" };
    const cues = soundEvents(clip);
    assert.ok(cues.length && cues.every((c) => c.at >= 2 && c.at < 4));
    assert.deepEqual(soundEvents({ ...clip, hookText: true }), []);
    if (scene === "rate") assert.equal(cues.at(-1).at, 3.52);
    if (scene === "stamp") assert.ok(Math.abs(cues[0].at - 2.28) < 1e-9);
  }
  assert.equal(
    naturalScene({ text: "They changed the password." }, null, {
      text: "Green.",
    }),
    "quiz",
  );
  assert.equal(naturalScene({ text: "Dono!" }), "split");
  assert.equal(percent("110%"), null);
  assert.equal(percent("6.5%")[0], "6.5%");
  assert.equal(naturalScene({ text: "90% sure." }), undefined);
});
test("Maximum Quality is scoped, reviewed and never reorders captions or changes voice timing", async () => {
  const s = freshStudio(),
    p = project(
      "Today.\nWhat happened?\nI left.\n[paper] Just once.\n[rate] Match 73%",
    );
  assert.equal(direction(s, p), null);
  s.active = "typ";
  assert.equal(direction(s, p).maximum, false);
  p.studioDirections = { typ: { maximum: true } };
  const context = direction(s, p);
  assert.equal(context.maximum, true);
  assert.equal(s.profiles[0].maximum, false);
  const cut = await build(p);
  const cues = scriptCues(p);
  const decisions = {
    cues: cues.map(() => ({ role: "setup", scene: "type" })),
  };
  const draft = drafts(cut, context, decisions, null, cues);
  const request = critiqueInput(draft, context);
  assert.equal(request.boards.length, 5);
  assert.equal(request.lines.length, 5);
  assert.ok(new Set(request.lines[0].looks).size >= 3);
  const refined = finishReview(
    draft,
    { best: 1, picks: [0, 0, 0, 0, 0] },
    review,
  );
  assert.equal(refined.run.quality.reviewed, 5);
  assert.ok(refined.run.quality.changed > 0);
  for (const choice of refined.run.choices) {
    assert.deepEqual(
      choice.clips.map((x) => [x.start, x.end, x.text]),
      cut.clips.map((x) => [x.start, x.end, x.text]),
    );
    assert.equal(choice.clips[3].scene, "paper");
    assert.equal(choice.clips[4].scene, "rate");
  }
});

test("Auto SFX supports plain voice captions without music or AI and follows edited emphasis", async () => {
  const { captionEvents, sfxGain } = await import("../src/motion.js");
  const p = starter(
    {
      ...empty(),
      script: "Just listen.\nTwo words.",
      bed: false,
      voice: "take",
      assets: [{ id: "take", name: "take.wav", type: "audio", duration: 4 }],
      ending: false,
    },
    { preset: "TYP Signature" },
  );
  const result = await autoBuild(p, { duration: 4 }, [], false, () => {});
  assert.ok(result.sfx && result.autoSfx);
  assert.equal(result.music, "");
  assert.equal(sfxGain(result), 0.55);
  const caps = result.clips.filter((c) => c.track === "text");
  assert.ok(caps.every((c) => captionEvents(c).length));
  const beat = {
    ...caps[0],
    start: 3,
    end: 5,
    soundHit: true,
    hitWord: 1,
    wordStarts: [0, 0.6],
  };
  assert.equal(captionEvents(beat).find((e) => e.kind === "bass").at, 4.2);
  assert.equal(captionEvents({ ...beat, hookText: true })[0].kind, "tap");
  assert.deepEqual(captionEvents({ ...beat, slate: true }), []);
  assert.equal(sfxGain({ ...result, sfxVolume: 0 }), 0);
  assert.equal(sfxGain({ ...result, sfxVolume: 100 }), 1);
});

test("Project switches suppress tagged and inferred full-screen scenes without disabling SFX", async () => {
  const p = project(
    "[red] Hello.\n[paper] Me.\nYes.\nWrong!\nMatch 60%\n[glitch] Again.",
  );
  p.visualEffects = { red: false, stamp: false, rate: false, glitch: false };
  const cut = await build(p);
  assert.deepEqual(
    cut.clips.map((c) => c.scene),
    [undefined, "paper", "impact", undefined, undefined, undefined],
  );
  const plain = await build({ ...p, autoVisuals: false });
  assert.ok(plain.clips.every((c) => !c.scene));
  assert.equal(plain.sfx, true);
  assert.deepEqual(
    plain.clips.map((c) => c.text),
    cut.clips.map((c) => c.text),
  );
});
test("Master and individual scene switches preserve original caption styles and hook entrances", async () => {
  const { limitVisuals } = await import("../src/motion.js");
  const styles = ["Glitch", "Impact", "Typewriter", "Wipe", "Voice build"];
  const scenes = ["glitch", "impact", "type", "wipe", "stamp"];
  const originals = styles.map((anim, i) => ({
    track: "text",
    anim,
    stampBox: i === 4,
    group: "beat-1",
    underline: true,
    beforeCut: { anim },
  }));
  for (const options of [
    { autoVisuals: false },
    { visualEffects: Object.fromEntries(scenes.map((key) => [key, false])) },
  ]) {
    const clips = structuredClone(originals).map((c, i) => ({
      ...c,
      scene: scenes[i],
      framing: 2,
      sceneLock: true,
    }));
    limitVisuals(options, clips);
    assert.deepEqual(clips, originals);
  }
});
test("All five cuts respect exclusions even after the reviewer swaps scenes", async () => {
  const p = project("[red] Hello\nIs it real?\nTest it.\nTry again.\nWrong!");
  const studio = freshStudio();
  studio.active = "typ";
  const context = { ...direction(studio, p), maximum: true };
  const cues = scriptCues(p);
  const decisions = {
    cues: cues.map(() => ({ role: "setup", scene: "glitch" })),
  };
  const blocked = [
    "red",
    "paper",
    "stamp",
    "strike",
    "glitch",
    "file",
    "impact",
    "rate",
  ];
  for (const autoVisuals of [true, false]) {
    const result = await build({
      ...p,
      autoVisuals,
      visualEffects: Object.fromEntries(blocked.map((k) => [k, false])),
    });
    const draft = drafts(result, context, decisions, null, cues);
    const req = critiqueInput(draft, context);
    assert.equal(req.lines.length, 5);
    assert.ok(
      req.lines.every(
        (row) =>
          row.looks.length === 5 &&
          row.looks.every((x) => !blocked.includes(x)),
      ),
    );
    const refined = finishReview(
      draft,
      { best: 4, picks: [3, 2, 1, 0, 3] },
      review,
    );
    for (const choice of refined.run.choices) {
      assert.ok(
        choice.clips.every(
          (c) => !c.scene || (autoVisuals && !blocked.includes(c.scene)),
        ),
      );
      assert.deepEqual(
        choice.clips.map((c) => c.text),
        cues.map((c) => c.text),
      );
    }
  }
});
