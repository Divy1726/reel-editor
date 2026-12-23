import test from "node:test";
import assert from "node:assert/strict";
import { empty, plan } from "../src/model.js";
import { resolveShot } from "../src/shotRecipe.js";
import { pronounce } from "../src/speechQuality.js";
test("A solo robotics lab keeps its equipment under narrator lines", () => {
  const shot = {
    who: "Narrator",
    actor: "Boy",
    place: "Lab",
    action: "Type",
    text: "Every simulation platform has a purpose.",
    start: 2,
    end: 5,
    lens: "Medium",
    light: "Day",
    mood: "Calm",
  };
  const d = {
    brief: "A robot simulation. Boy wears a white lab coat.",
    shots: [shot],
  };
  for (const [text, beat] of [
    [shot.text, "intro"],
    ["Check LiDAR", "scan"],
    ["Gazebo tests ROS 2", "motion"],
    ["Webots models robots", "model"],
    ["NVIDIA Isaac Sim", "world"],
    ["AI sensors", "sensor"],
    ["Which one?", "question"],
  ]) {
    const s = resolveShot({ ...shot, text }, d);
    assert.equal(s.labBeat, beat);
    assert.equal(s.who, "Narrator");
  }
  assert.equal(
    resolveShot(shot, { ...d, brief: "A chemistry class" }).labBeat,
    undefined,
  );
  assert.equal(resolveShot({ ...shot, place: "Home" }, d).labBeat, undefined);
});
test("An authored CTA overrides the TYP store template", () => {
  const cut = (line) =>
    plan({
      ...empty(),
      preset: "TYP Signature",
      ending: true,
      script: "Test before you build.\n[outro]\n[narrator]\n" + line,
    }).clips;
  const list = cut("Follow My Equation for more.");
  assert.ok(!list.some((c) => c.slate || c.soloLogo || c.synthetic));
  assert.equal(list.at(-1).customEnd, true);
  assert.equal(list.at(-1).text, "Follow My Equation for more.");
  assert.equal(cut("Available on iOS and Android.").at(-1).slate, true);
});
test("Speech hints leave dictionary overrides in control", () => {
  assert.equal(pronounce("ROS 2 and LiDAR"), "Ross two and lie-dar");
  assert.equal(pronounce("ROS 2", "ROS 2 = R O S two"), "R O S two");
});
