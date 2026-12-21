import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// A clean IndexedDB with a legacy bad take and one new all-caps caption.
// No real speech, profile audio or inference server is needed.
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.routeWebSocket(/.*/, () => {});
  const batches = [];
  let grouped = false;
  let transcripts = 0;
  await page.route("**/__forge/**", async (route) => {
    const task = route.request().url().split("/").at(-1);
    const send = (json) => route.fulfill({ json });
    if (task === "references") return send([]);
    if (task === "speech") {
      const { lines } = route.request().postDataJSON();
      batches.push(lines.map((l) => [l.text, l.retry]));
      return send({
        lines: lines.map((l) =>
          Buffer.alloc(l.retry ? 57600 : 48000, 2).toString("base64"),
        ),
      });
    }
    if (task === "voice") {
      const lines = grouped
        ? ["Take the long way home.", "Goodnight."]
        : ++transcripts === 1
          ? [
              "I never mentioned a mentioned a photo",
              "Stay here.",
              "T A L and is not home",
            ]
          : ["I never mentioned music.", "Stay here.", "Thailand is not home."];
      const words = lines.flatMap((line, i) =>
        line.split(" ").map((text, j) => {
          const start =
            (grouped || transcripts === 1 || i === 0 ? 0 : 0.2) +
            i * 1.12 +
            j * 0.12;
          return { text, start, end: start + 0.1, confidence: 0.95 };
        }),
      );
      return send({ words, language: "en" });
    }
    return send({});
  });
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { narration } = await import("/src/narration.js");
    const { planKey } = await import("/src/scenePlan.js");
    const { store } = await import("/src/media.js");
    const script =
      "I never mentioned music.\nStay here.\nTHAILAND IS NOT HOME.";
    const d = {
      script,
      brief: "",
      voices: [],
      map: { Narrator: "default" },
      speed: 1,
      gap: 0.12,
    };
    d.analysis = { key: planKey(d), plan: {} };
    await store(
      "turbo-cache",
      script
        .split("\n")
        .map((text, i) => [
          JSON.stringify([text, "default", null, 1, i, 0, null]),
          new Int16Array(24000).fill(500 + i),
        ]),
    );
    const run = () => narration(d, {}, new AbortController().signal, () => {});
    const { recording: r, story } = await run();
    const second = await run();
    return {
      starts: r.starts,
      second: second.recording.starts,
      review: r.speechReview,
      sample: r.pcm[Math.round(r.starts[1] * 24000)],
      caption: story.lines[2].text,
    };
  });
  assert.deepEqual(batches, [
    [["Thailand is not home.", false]],
    [
      ["I never mentioned music.", true],
      ["Thailand is not home.", true],
    ],
  ]);
  assert.equal(transcripts, 2);
  assert.deepEqual(result, {
    starts: [0, 1.32, 2.44],
    second: [0, 1.32, 2.44],
    review: [],
    sample: 501,
    caption: "THAILAND IS NOT HOME.",
  });
  grouped = true;
  batches.length = 0;
  const flow = await page.evaluate(async () => {
    const { narration } = await import("/src/narration.js");
    const { planKey } = await import("/src/scenePlan.js");
    const d = {
      script: "Take the\nlong way\nhome.\nGoodnight.",
      brief: "",
      voices: [],
      map: { Narrator: "default" },
      speed: 1,
      gap: 0.12,
    };
    d.analysis = { key: planKey(d), plan: {} };
    const run = (redo) =>
      narration(d, {}, new AbortController().signal, () => {}, redo);
    const { recording: r } = await run();
    const { recording: again } = await run(1);
    return {
      starts: r.starts,
      ends: r.ends,
      reviews: r.speechReview,
      second: again.starts,
    };
  });
  assert.deepEqual(batches, [
    [
      ["Take the long way home.", false],
      ["Goodnight.", false],
    ],
    [["Take the long way home.", false]],
  ]);
  assert.deepEqual(flow.starts, [0, 0.24, 0.48, 1.12]);
  assert.deepEqual(flow.ends, [0.24, 0.48, 1, 2.12]);
  assert.deepEqual(flow.reviews, []);
  assert.deepEqual(flow.second, flow.starts);
  console.log(
    "Legacy take repaired, good PCM preserved, resynchronized and reused.",
  );
} finally {
  await browser.close();
}
