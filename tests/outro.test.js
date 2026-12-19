import test from "node:test";
import assert from "node:assert/strict";
import { empty, plan, repairOutro } from "../src/model.js";

const outro =
  "[outro]\nT. Y. P.\nDISCOVER\nWHAT YOU MISS.\nAvailable on\niOS and Android.";
const project = {
  ...empty(),
  preset: "TYP Signature",
  logo: "typ-brand",
  ending: true,
  script: outro,
};
test("multiline outro has a standalone logo and one final store card", () => {
  const { clips } = plan(project);
  assert.deepEqual(
    clips.map((c) => c.text),
    outro.split("\n").slice(1),
  );
  assert.equal(clips[0].soloLogo, true);
  assert.deepEqual(
    clips.filter((c) => c.slate),
    [clips.at(-1)],
  );
  assert.equal(clips.at(-1).text, "iOS and Android.");
  assert.ok(!plan({ ...project, ending: false }).clips.some((c) => c.slate));
});
test("a final logo never takes over the optional store card", () => {
  for (const name of ["TYP", "T. Y. P.", "T.Y.P."]) {
    const { clips } = plan({ ...project, script: "[outro]\n" + name });
    assert.equal(clips.length, 2);
    assert.ok(clips[0].soloLogo && !clips[0].slate);
    assert.ok(clips[1].synthetic && clips[1].slate && !clips[1].soloLogo);
    assert.equal(clips[0].end, clips[1].start);
  }
});
test("repair legacy logo/slate collision without changing timing or custom edits", () => {
  const original = plan(project);
  const old = structuredClone(original);
  old.clips[0].slate = true;
  old.clips[0].positions = { logo: { dx: 3, dy: 4 } };
  const fixed = repairOutro(old);
  assert.equal(old.clips[0].slate, true);
  assert.deepEqual(fixed.clips[0], { ...old.clips[0], slate: false });
  assert.deepEqual(fixed.clips.slice(1), original.clips.slice(1));
  assert.equal(repairOutro(fixed), fixed);
});
