import test from "node:test";
import assert from "node:assert/strict";
import { speechGroups, restoreCaptions } from "../src/speechGroups.js";
import { parseStory, shotsFor } from "../src/story.js";
import { directBeat, planShots, makePlan } from "../src/scenePlan.js";
import { resolveOutfit } from "../src/wardrobe.js";
import { soundLayers } from "../src/worldAudio.js";
import { speechPose } from "../src/acting.js";
import { applyTitleDirection } from "../src/titleDirection.js";

test("one natural take per sentence, with caption breaks pinned inside the winning audio", () => {
  const { lines } = parseStory(
    "[boy] He was having\na quiet evening\nat home.\n[short pause]\n[girl] Really?",
  );
  const groups = speechGroups(lines);
  assert.deepEqual(
    groups.map((g) => g.text),
    ["He was having a quiet evening at home.", "Really?"],
  );
  assert.equal(groups[0].pieces[0].pause, 0.28);
  const r = restoreCaptions(lines, groups, {
    starts: [0, 3.28],
    ends: [3, 4],
    wordTimes: [[0, 0.16, 0.55, 1.25, 1.42, 1.69, 2.12, 2.44], [3.28]],
    review: [2],
    speechReview: [1],
  });
  assert.deepEqual(r.starts, [0, 1.25, 2.12, 3.28]);
  assert.deepEqual(r.ends, [1.25, 2.12, 3, 4]);
  assert.deepEqual(r.wordTimes[1], [1.25, 1.42, 1.69]);
  assert.deepEqual(r.review, [4]);
  assert.deepEqual(r.speechReview, [1, 2, 3]);
  assert.equal(lines[0].text, "He was having");
  assert.equal(lines[0].pieces[0].pause, 0);
});
test("grouping respects performance tags, cast, pauses and section boundaries", () => {
  const { lines } = parseStory(
    "[hook]\n[boy] Let's [laugh] try\nagain\n[long pause]\nnow\n[boy, nervous] wait\n[girl] listen\n[scene: Auto]\nagain\n[/hook]\n[girl] here\n[outro]\nthere",
  );
  const g = speechGroups(lines);
  assert.equal(
    g[0].pieces[0].text.replace(/\s+/g, " "),
    "Let's [laugh] try again",
  );
  assert.equal(g[0].pieces[0].pause, 0.85);
  assert.deepEqual(
    g.map((x) => x.text),
    ["Let's try again", "now", "wait", "listen", "again", "here", "there"],
  );
});
test("a quoted garment and typography cues cannot change the cast or the set", () => {
  const script = `[hook]
[scene: Boy | Rooftop Party | Phone call | Wide | Party crowd | Night]
[narrator] Saturday.
[boy, happy] Hello.
[girl, soft] Who is in the red dress?
[boy] She's wearing black.
[long pause]
[scene: Girl | Home | Sit | Medium | No crowd | Night]
[girl] I didn't.
[girl, soft] Nice try.
[girl, sarcastic] Goodnight.
[/hook]
[narrator] The end.`;
  const brief = `Boy is at a luxury outdoor rooftop party in Dubai. He starts confident. He holds a drink in one hand. Boy wears a black blazer.
 Girl is actually at Home, sitting on her sofa. Girl wears burgundy pajamas at Home.
 She is voice only on the phone until the reveal. Keep the camera on the boy while she speaks.
 Reveal the girl at Home on the exact line "I didn't."
 When she mentions the red dress, his eyes move sideways.
 Reduce the music after "She's wearing black". Hold silence.
 Emphasize DRESS CODE in red.`;
  const story = parseStory(script),
    plan = makePlan(story, brief, {
      contact: "Hidden",
      lead: "Boy",
      location: "Nightclub",
      other: "Nightclub",
    });
  const starts = story.lines.map((_, i) => i * 2);
  let previous;
  const shots = planShots(
    shotsFor(
      story,
      { starts, ends: starts.map((t) => t + 1) },
      starts.at(-1),
      plan,
    ),
    plan,
  ).map(
    (s) =>
      (previous = directBeat(
        s,
        {
          actor: "Both",
          place: "Nightclub",
          mood: "Angry",
          action: "Dance",
          crowd: "Party",
        },
        previous,
        plan,
      )),
  );
  const d = { script, brief, shots, analysis: { plan } };
  assert.equal(shots.length, 7);
  for (const s of shots.slice(0, 4)) {
    assert.equal(s.actor, "Boy");
    assert.equal(s.place, "Rooftop Party");
    assert.equal(s.action, "Call");
    assert.equal(s.drink, true);
    assert.equal(s.spire, true);
    assert.equal(resolveOutfit(s, "Boy", d).style, "blazer");
  }
  assert.equal(shots[0].mood, "Happy");
  assert.equal(shots[2].mood, "Nervous");
  assert.equal(speechPose(shots[2], 0.4, 1).volume, 0);
  assert.ok(shots[3].holdReaction);
  assert.equal(shots[3].sound, "Bass");
  for (const s of shots.slice(4)) {
    assert.equal(s.actor, "Girl");
    assert.equal(s.place, "Home");
    assert.equal(s.action, "Call");
    assert.ok(s.sofa);
    assert.equal(s.crowd, "Off");
    assert.equal(s.light, "Night");
    assert.equal(resolveOutfit(s, "Girl", d).style, "sleep");
    assert.ok(!soundLayers(s).includes("Club"));
  }
});
test("red words follow a brief without adding new captions or changing the end slate", () => {
  const clips = [
    "The address.",
    "The dress code.",
    "Think again!",
    "T.Y.P.",
  ].map((text) => ({ text, track: "text" }));
  clips[3].slate = true;
  applyTitleDirection({
    sceneAsset: "test",
    storyBrief:
      "Black screen, centered kinetic text only. Emphasize ADDRESS, DRESS CODE, and the final punchline in red.",
    clips,
  });
  assert.deepEqual(
    clips.map((c) => c.redWords),
    [[1], [1, 2], [0, 1], undefined],
  );
  assert.equal(clips[1].align, "center");
});
