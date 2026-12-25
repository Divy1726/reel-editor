import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(
    async ({ actions, look, enabled }) => {
      const { stage } = await import("/src/clayStage.js");
      const { originals, guestCast } = await import("/src/characters.js");
      const { politicalCast } = await import("/src/politicalCast.js");
      const { stageTwoCast } = await import("/src/stageTwoCast.js");
      const cast =
        look !== "M2D"
          ? stageTwoCast
          : [...originals, ...guestCast, ...stageTwoCast, ...politicalCast];
      const out = stage(
        document.createElement("canvas"),
        270,
        480,
        false,
        true,
      );
      const faults = [];
      for (const c of cast) {
        const role =
          c.role || (["girl", "nia", "mira"].includes(c.id) ? "Girl" : "Boy");
        for (const action of actions) {
          const samples = [];
          const draw = await out.load(
            {
              actor: role,
              who: role,
              action,
              look,
              performanceLayer: enabled,
              place: "Home",
              lens: "Wide",
              crowd: "Off",
              start: 0,
              end: 4,
              light: "Day",
              focus: "Performance",
              gesture: "Auto",
              marks: true,
              mood: action === "Listen" ? "Suspicious" : "Shocked",
              gazeTarget: action === "Listen" ? "Partner" : "Away",
              words: [
                { word: "Hello", at: 0 },
                { word: "again", at: 3.1 },
              ],
              mouthCues: [
                [0, 0.4, "D"],
                [0.4, 0.8, "A"],
                [0.8, 4, "F"],
              ],
              observeInk: (sample, side) => samples.push({ ...sample, side }),
            },
            { Boy: c, Girl: c },
            true,
          );
          for (const at of [0.21, 0.5, 3.25]) draw(at, 0.8);
          const valid =
            samples.length === (action === "Hug" ? 6 : 3) &&
            samples.filter((v) => v.side === role).length === 3 &&
            samples.every(
              (v) =>
                [v.angle, v.gaze, v.mouth].every(Number.isFinite) &&
                (!c.stageTwo ||
                  (!enabled
                    ? !v.stagePose
                    : Number.isFinite(v.stagePose?.envelope) &&
                      (!["Walk", "Run", "Sit"].includes(action) ||
                        v.stagePose.legs?.length === 2) &&
                      (!["Call", "Drink", "Hug"].includes(action) ||
                        Number.isFinite(v.stagePose.contact?.contactError)))) &&
                (action === "Listen" ? v.gaze > 0 : v.gaze < 0) &&
                (action === "Listen" || v.side !== role || v.t === 0.5
                  ? v.mouth < 0.05
                  : v.mouth > 0.05),
            );
          if (!valid)
            faults.push([
              c.id,
              action,
              samples.map((v) => [
                v.side,
                v.t,
                v.gaze,
                v.mouth,
                v.angle,
                v.stagePose?.clip,
                v.stagePose?.contact?.contactError,
              ]),
            ]);
        }
      }
      return { count: cast.length, faults };
    },
    {
      look: process.env.CAST_LOOK || "M2D",
      enabled: !process.env.ACTING_OFF,
      actions: process.env.PAIR_ONLY
        ? ["Hug"]
        : process.env.FULL_CAST
          ? [
              "Walk",
              "Run",
              "Sit",
              "Dance",
              "Check phone",
              "React",
              "Call",
              "Drink",
              "Hug",
              "Turn",
            ]
          : ["Talk", "Listen", "Point"],
    },
  );
  console.log(
    result.count,
    "characters,",
    result.faults.length,
    "failed checks",
  );
  assert.equal(
    result.count,
    process.env.CAST_LOOK && process.env.CAST_LOOK !== "M2D" ? 17 : 40,
  );
  assert.deepEqual(result.faults.slice(0, 4), []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
