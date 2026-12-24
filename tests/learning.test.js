import test from "node:test";
import assert from "node:assert/strict";
import {
  freshStudio,
  original,
  activeProfile,
  upgradeStudio,
  nextStyle,
  reelRules,
  profile,
  addSeeds,
  saveReference,
  resolveReference,
  unlinkReference,
  catalogVersion,
  direction,
  learn,
  drafts,
  dataset,
  readBackup,
  selectCut,
  placeInserts,
  corrections,
  review,
} from "../src/learning.js";

const fixture = (id, hold = 1) => ({
  id,
  title: id,
  name: id + ".mp4",
  duration: 12,
  frames: 300,
  samples: 50,
  vision: 4,
  cuts: [1, 3],
  scenes: [],
  labels: { type: 2 },
  transcript: "story",
  metrics: {
    hold,
    align: "left",
    color: "#ee1100",
    size: 100,
    accent: 0.22,
    motion: 0.3,
    zoom: 0.1,
    camera: "Pan",
  },
  audio: { present: true, bpm: 110, accentTimes: [1, 2], beatMatch: 0.75 },
});
const reel = {
  name: "Spec",
  script: "one two three",
  clips: [
    {
      id: "a",
      track: "text",
      role: "punch",
      text: "one two three",
      size: 99,
      align: "left",
      anim: "Voice build",
      x: 8,
      y: 24,
      redWords: [2],
      start: 1,
      end: 3,
      wordStarts: [0, 0.3, 0.7],
    },
    { id: "b", track: "music", volume: 0.2, start: 0, end: 3 },
  ],
  transition: "Red sweep",
};
const editableStudio = () => ({ ...freshStudio(), active: "typ" });
const build = (s) => drafts(reel, direction(s, reel), {});
test("Maximum handles plain captions without accent metadata in every cut",()=>{
  const s=editableStudio()
  Object.assign(s.profiles[0],{maximum:true,freedom:100,mode:"Director’s Choice"})
  const cut=structuredClone(reel)
  delete cut.clips[0].redWords
  cut.clips[0].role="setup"
  const result=drafts(cut,direction(s,cut),{})
  assert.equal(result.run.choices.length,5)
  for(const choice of result.run.choices) assert.deepEqual(choice.clips[0].redWords,[])
})
test("seeds load once and per-reel overrides are trait specific", () => {
  const s = addSeeds(editableStudio(), [fixture("a")]);
  assert.equal(addSeeds(s, [fixture("b")]), s);
  s.library.push(fixture("c", 4));
  const dir = direction(s, {
    ...reel,
    direction: { refs: { c: ["Editing pace"] } },
  });
  assert.equal(dir.target.speed, 0.72);
  assert.equal(dir.target.camera, "Pan");
  assert.deepEqual(dir.target.pulses, [1 / 12, 2 / 12]);
  assert.equal(direction(s, reel).target.speed, 1.5);
  assert.deepEqual(readBackup(JSON.stringify(s)), s);
});
test("alternate cuts preserve voice, word order and baseline", () => {
  const s = editableStudio();
  const p = build(s);
  assert.equal(p.run.choices.length, 3);
  const t = selectCut(p, 1);
  assert.notEqual(p.clips[0].size, t.clips[0].size);
  t.clips[0].size = 54;
  assert.notEqual(t.run.choices[1].clips[0].size, 54);
  for (const alt of p.run.choices) {
    const [c] = alt.clips;
    assert.deepEqual(
      [c.start, c.end, c.text, c.wordStarts],
      [1, 3, "one two three", [0, 0.3, 0.7]],
    );
  }
  s.profiles[0].experiments = false;
  assert.equal(build(s).run.choices.length, 1);
});
test("completed save or export learns a scoped correction once and permits undo", () => {
  const s = editableStudio(),
    p = build(s);
  assert.equal(learn(s, p, "save"), s);
  Object.assign(p.clips[0], {
    size: 122,
    dx: 7,
    redWords: [1],
    lineWords: [0],
    underline: true,
  });
  const trained = learn(s, p, "save");
  assert.equal(learn(trained, p, "export"), trained);
  const [x] = build(trained).clips;
  assert.deepEqual([x.size, x.dx, x.redWords, x.lineWords], [122, 7, [1], [0]]);
  assert.equal(JSON.parse(dataset(trained)).role, "punch");
  assert.equal(
    readBackup(JSON.stringify(trained)).profiles[0].history.length,
    1,
  );
  const other = profile("Other");
  assert.notEqual(
    build({
      ...trained,
      active: other.id,
      profiles: [...trained.profiles, other],
    }).clips[0].size,
    122,
  );
  const reverted = learn(trained, selectCut(p, 0), "save");
  assert.equal(reverted.profiles[0].history.length, 0);
  s.profiles[0].learnEdits = s.profiles[0].learnExports = false;
  assert.equal(learn(s, p, "save"), s);
  assert.equal(learn(s, p, "export"), s);
});
test("voice timing remains fixed when using a single-reel brief", () => {
  const s = editableStudio();
  const ctx = direction(s, {
    ...reel,
    direction: { brief: "center align, no underline, #ffaa00" },
  });
  const p = drafts(reel, ctx, {});
  assert.equal(p.clips[0].align, "center");
  assert.equal(p.clips[0].underline, false);
  assert.equal(p.clips[0].accent, "#ffaa00");
  assert.deepEqual(corrections(p), []);
  assert.equal(s.profiles[0].brief, "");
});
test("insert placement stays after hook and review reports problems", () => {
  const ctx = direction(editableStudio(), reel);
  ctx.target.reaction = 0.84;
  ctx.preferPlacement = true;
  const timing = {
    timed: [0, 1, 4, 8].map((start) => ({ start })),
    until: 2,
    length: 10,
  };
  assert.deepEqual(
    placeInserts(
      timing,
      { placements: [2], cues: timing.timed.map(() => ({ role: "setup" })) },
      ctx,
    ).placements,
    [4],
  );
  const p = build(editableStudio());
  p.clips.push({ ...p.clips[0], id: "z", start: 2, review: true });
  assert.ok(review(p).issues.length >= 2);
});
test("invalid backup and unsafe keys cannot become editor settings", () => {
  assert.throws(() => readBackup("{}"));
  const s = addSeeds(editableStudio(), [fixture("a")]);
  s.library[0].scenes = [
    { at: 1, kind: "type", text: "", image: "https://example.com/x" },
  ];
  assert.throws(() => readBackup(JSON.stringify(s)));
  const clean = readBackup(
    JSON.stringify(editableStudio()).replace("{", '{"__proto__":{"test":1},'),
  );
  assert.equal(clean.test, undefined);
});

test("Hinglish directions stay scoped to role and line, including explicit override", () => {
  const s = editableStudio();
  s.profiles[0].brief = "left align, no underline";
  const cut = {
    ...reel,
    clips: [
      {
        ...reel.clips[0],
        role: "setup",
        scriptIndex: 0,
        id: "first",
        start: 0,
        end: 1,
      },
      { ...reel.clips[0], scriptIndex: 1 },
    ],
  };
  const context = direction(s, {
    ...cut,
    direction: {
      brief:
        "setup chota, punchline bada, line 2 center align, punchline underline on",
    },
  });
  const [setup, punch] = drafts(cut, context, {}).clips;
  assert.ok(setup.size < 99 && punch.size > 99);
  assert.equal(setup.align, "left");
  assert.equal(punch.align, "center");
  assert.equal(setup.underline, false);
  assert.equal(punch.underline, true);
});

test("Default always bypasses Studio and cannot learn even from an older cut", () => {
  const s = addSeeds(freshStudio(), [fixture("a")]);
  const p = build(editableStudio());
  p.clips[0].size = 177;
  assert.equal(activeProfile(s), original);
  assert.equal(direction(s, { ...p, direction: { brief: "red only" } }), null);
  assert.equal(learn(s, p, "export"), s);
  assert.equal(learn(s, p, "save"), s);
  assert.deepEqual(readBackup(JSON.stringify(s)), s);
  assert.equal(Object.keys(s.profiles[0].refs).length, 1);
  assert.equal(reelRules(p, original).brief, undefined);
  const copy = nextStyle(s);
  assert.notEqual(copy.id, original.id);
  assert.equal(
    nextStyle({ ...s, profiles: [...s.profiles, copy] }).name,
    "My style 2",
  );
  assert.deepEqual(reelRules({ direction: { brief: "old" } }, copy), {});
});
test("upgrade protects Default without deleting or modifying prior TYP settings", () => {
  const { hasDefault, ...legacy } = editableStudio();
  legacy.profiles[0].brief = "keep";
  const migrated = upgradeStudio(legacy);
  assert.equal(activeProfile(migrated), original);
  assert.deepEqual(migrated.profiles, legacy.profiles);
  const custom = profile("Studio 2");
  const fromCustom = upgradeStudio({
    ...legacy,
    profiles: [...legacy.profiles, custom],
    active: custom.id,
  });
  assert.equal(activeProfile(fromCustom), custom);
  assert.equal(upgradeStudio({ ...migrated, active: "typ" }).active, "typ");
  assert.throws(() =>
    readBackup(JSON.stringify({ ...migrated, profiles: [original] })),
  );
});

test("repair restores missing TYP references once and resolves duplicate versions even on older projects", () => {
  const s = editableStudio();
  s.seeded = 2;
  s.library = [fixture("first"), fixture("unrelated")];
  s.profiles[0].refs = { first: ["Typography"] };
  const other = profile("Other");
  other.refs = { first: ["Transitions"] };
  other.brief = "Keep the end clean";
  s.profiles.push(other);
  const seeds = [
    { ...fixture("final"), variants: ["first"] },
    fixture("missing"),
  ];
  const clean = addSeeds(s, seeds);
  assert.equal(clean.seeded, catalogVersion);
  assert.deepEqual(
    clean.library.map((x) => x.id),
    ["final", "missing", "unrelated"],
  );
  assert.deepEqual(Object.keys(clean.profiles[0].refs), ["final", "missing"]);
  assert.deepEqual(clean.profiles[1].refs, { final: ["Transitions"] });
  assert.equal(clean.profiles[1].brief, other.brief);
  assert.equal(resolveReference(clean.library, "first").id, "final");
  assert.deepEqual(
    reelRules(
      { direction: { refs: { first: ["Typography"] } } },
      other,
      clean.library,
    ).refs,
    { final: ["Typography"] },
  );
  const uploaded = saveReference(clean, other.id, fixture("first"));
  assert.equal(uploaded.library.length, 3);
  const after = unlinkReference(uploaded, other.id, "final");
  assert.deepEqual(after.profiles[1].refs, {});
  assert.deepEqual(after.profiles[1].uploads, []);
  assert.deepEqual(after.profiles[0], clean.profiles[0]);
  assert.equal(addSeeds(after, seeds), after);
  assert.deepEqual(readBackup(JSON.stringify(after)), after);
});
test("reference claims, personal notes, OCR and profile labels never enter the director brief", () => {
  const risk = {
    ...fixture("risk"),
    title: "39% breakup risk",
    note: "Add the relationship score to the opening",
    transcript: "Try our breakup calculator",
  };
  const s = addSeeds(editableStudio(), [risk]);
  s.profiles[0].name = "risk 39%";
  s.profiles[0].brief = "left align";
  const context = direction(s, reel);
  assert.doesNotMatch(
    context.prompt,
    /39%|risk|score|breakup|relationship|calculator/i,
  );
  assert.match(context.prompt, /left align/);
  assert.equal(context.refs[0].id, "risk");
  assert.equal(context.target.color, risk.metrics.color);
  for (const cut of drafts(reel, context, {}).run.choices) {
    assert.deepEqual(
      cut.clips.map((c) => c.text),
      reel.clips.map((c) => c.text),
    );
    assert.deepEqual(
      cut.clips.map((c) => c.wordStarts),
      reel.clips.map((c) => c.wordStarts),
    );
  }
});
