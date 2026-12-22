import test from "node:test";
import assert from "node:assert/strict";
import { parseStory, shotsFor } from "../src/story.js";
import { makePlan, planShots, directBeat } from "../src/scenePlan.js";
import { speechPose, performancePose } from "../src/acting.js";
import { reviewNotes } from "../src/productionPlan.js";
import { wardrobePlan, resolveOutfit } from "../src/wardrobe.js";
import { deliveryFor } from "../src/delivery.js";
import { strideTime } from "../src/gait.js";
import { pronounce, assessLine, carefulReading } from "../src/speechQuality.js";
import { cameraBeat } from "../src/shotPerformance.js";

const script = `[NARRATOR]
A quiet evening.
[WIFE]
What was that?
[CAMERON]
I was working.
[WIFE]
Inside a club?
[NARRATOR]
His smile vanished.
The call ended.
[/hook]
The truth got there first.`;
const brief = `Style: 3D clay animation. Dry sarcasm.
- Main character on screen: black leather jacket.
- Wife: VOICE-ONLY for whole hook. Camera stays on the manager.
- Narrator: voice-only, soft storytelling, dry sarcasm.
- Manager voice: confident -> defensive -> panicked.
0–10s | Manager only on screen | Hotel corridor, night, wide to medium
He walks, phone buzzes, he freezes.
Line: "A quiet evening."
10–20s | Manager on screen, Wife voice-only | Close-up, phone to ear
He looks at elevator.
Wife: "What was that?"
20–30s | Manager on screen speaking | Medium close-up
He adjusts his jacket. Fake confidence.
Manager: "I was working."
30–40s | Manager on screen listening | Close-up
His smile slowly dies. Slow push-in. Elevator dings softly.
Wife: "Inside a club?"
40–54s | Manager on screen silent | Night, red accent light
Beat of silence, music cuts. Looks directly at camera, caught.
On-screen time stamp appears small: 3:15 AM
Narrator: "His smile vanished. The call ended."
54-60s | Black screen kinetic text
Two map pins appear: OFFICE / AIRPORT.
Narrator: "The truth got there first."`;
function build() {
  const story = parseStory(script);
  const starts = story.lines.map((_, i) => i * 2);
  const plan = makePlan(story, brief, {
    lead: "Girl",
    location: "Office",
    reveal: 2,
  });
  const raw = planShots(
    shotsFor(story, { starts, ends: starts.map((t) => t + 1.7) }, 12, plan),
    plan,
  );
  let prev;
  const shots = raw.map(
    (s) =>
      (prev = directBeat(
        s,
        { actor: "Both", mood: "Happy", place: "Nightclub", action: "Dance" },
        prev,
        plan,
      )),
  );
  return { story, shots, plan };
}
test("Multiline shot blocks bind to real dialogue despite an incompatible clock, location lie and wrong predictions", () => {
  const { story, shots, plan } = build();
  assert.deepEqual(
    story.lines.map((l) => l.who),
    ["Narrator", "Girl", "Boy", "Girl", "Narrator", "Narrator", "Narrator"],
  );
  assert.equal(plan.timed.length, 5);
  assert.deepEqual(
    shots.map((s) => s.timing?.first),
    [0, 1, 2, 3, 4, 4],
  );
  assert(
    shots.every(
      (s) =>
        s.actor === "Boy" && s.place === "Hallway" && s.focus === "Performance",
    ),
  );
  assert.deepEqual(
    shots.slice(1, 4).map((s) => s.action),
    ["Call", "Call", "Call"],
  );
  assert.equal(shots[3].sound, "Chime");
  assert.equal(shots[4].timing.stamp, "3:15 AM");
  assert(shots[4].timing.musicCut);
  assert.deepEqual(plan.staging.pins, ["OFFICE", "AIRPORT"]);
  const rules = wardrobePlan({ brief, shots, analysis: { plan } });
  assert(
    shots.every((s) => resolveOutfit(s, "Boy", {}, rules).style === "biker"),
  );
  assert.equal(
    deliveryFor({ ...story.lines[0], first: 0 }, plan).style,
    "Sarcastic",
  );
  assert.equal(
    deliveryFor({ ...story.lines[2], first: 2 }, plan).style,
    "Happy",
  );
  const r = reviewNotes({ look: "Ink", brief }, plan);
  assert.equal(r.mismatch, "Clay");
  assert.match(r.coverage, /5 of 5/);
  assert.match(r.cues.get(1), /Boy.*Call/);
  assert.match(
    reviewNotes(
      { look: "Clay", brief },
      { timed: [{ quoted: true, start: 13 }] },
    ).warning,
    /13s/,
  );
});
test("Listeners react on the spoken beat, without speaking, while a walk stops and the last shot holds", () => {
  const { shots } = build();
  const [first, , bluff, trap, , last] = shots;
  assert.equal(first.performance.kind, "stop");
  assert.equal(strideTime(first, 1.95), strideTime(first, 1.85));
  assert.equal(bluff.performance.lapel, true);
  assert.equal(trap.performance.kind, "realize");
  assert.equal(speechPose(trap, 0.4, 1).volume, 0);
  assert(
    performancePose(trap, 0.2, 0.1).smileShift >
      performancePose(trap, 1.9, 0.95).smileShift + 0.06,
  );
  assert(
    cameraBeat(trap.performance, 0.9, 1.8).scale <
      cameraBeat(trap.performance, 0.1, 0.2).scale,
  );
  assert.equal(last.performance.kind, "confront");
  assert.equal(last.performance.close, true);
  assert.equal(last.sound, "None");
});
test("Acronym readings preserve captions and dictionary overrides, catch missing letters and don't spell punch text", () => {
  const caption = "The CEO runs TYP. GPU and AI. HOME.";
  assert.equal(
    pronounce(caption),
    "The C E O runs T Y P. G P U and A I. Home.",
  );
  assert.equal(pronounce("T.Y.P. and C-E-O."), "T Y P. and C E O.");
  assert.equal(pronounce("T. Y. P. at HQ", "TYP=custom"), "custom. at HQ");
  assert.equal(pronounce("The CEO's job"), "The C E O's job");
  assert.equal(carefulReading("The C E O"), "The see, ee, oh");
  for (const [a, b, retry] of [
    ["CEO", "C.E.O.", false],
    ["TYP", "tee why pee", false],
    ["TYP", "T P", true],
    ["CEO", "see oh", true],
  ])
    assert.equal(
      assessLine(
        a,
        pronounce(a),
        b.split(" ").map((text) => ({ text, confidence: 1 })),
        1,
      ).retry,
      retry,
    );
});
