import { test } from "node:test";
import assert from "node:assert/strict";
import {
  empty,
  plan,
  scriptCues,
  analyzeTiming,
  subtitleFile,
  duration,
} from "../src/model.js";
import { activity, loudness, masterMix, truePeak } from "../src/audioTools.js";
import { scanVoice } from "../src/sync.js";

const make = (fields) => ({ ...empty(), preset: "TYP Signature", ...fields });
test("TYP keeps the spoken lines, screen breaks and stage directions separate", () => {
  const p = make({
    script:
      "But relationship\nLANDMINES\n\n[phone notification — 11:47 PM]\n[boy, casual] Hey you.\n[girl] Hi!\n[logo] Our feature\n[underline] This line\n[outro] Available on iOS and Android.",
    ending: true,
  });
  const built = plan(p);
  const [a, b, c, d, e, f, g] = built.clips;
  assert.equal(a.group, b.group);
  assert.notEqual(b.group, c.group);
  assert.notEqual(c.group, d.group);
  assert.equal(c.stamp, "11:47 PM");
  assert(c.ding && e.logoReveal && f.underlineAll && g.slate);
  assert.equal(scriptCues(p).length, 7);
  assert.doesNotMatch(subtitleFile(built), /\[logo\]/);
  assert.equal(built.clips.filter((c) => c.slate).length, 1);
});
test("ending extends the music but never stretches the narration", () => {
  const p = make({
    script: "One\nTwo",
    voice: "v",
    music: "m",
    assets: [
      { id: "v", duration: 6 },
      { id: "m", duration: 1 },
    ],
    ending: true,
    slateDuration: 4,
    tagline: "Discover\nWhat you miss.",
  });
  const built = plan(p);
  assert.equal(built.clips.find((c) => c.track === "voice").end, 6);
  assert.equal(built.clips.find((c) => c.track === "music").end, 11.7);
  assert.equal(built.clips.find((c) => c.slate).start, 7.7);
  assert.equal(duration(built), 11.7);
});
test("manual fixes stay inside two anchors and respect the hook time origin", () => {
  const p = make({
    hook: "h",
    scriptRange: "after",
    assets: [
      { id: "h", duration: 2 },
      { id: "v", duration: 18 },
    ],
    voice: "v",
    script: "[0] One\nTwo\n[4] Three\nFour\n[10] Five\nSix",
  });
  const a = analyzeTiming(p).timed,
    b = analyzeTiming({ ...p, anchors: { 3: 7.6 } }).timed;
  assert.equal(b[3].start, 9.6);
  assert.deepEqual(b.slice(0, 2), a.slice(0, 2));
  assert.deepEqual(b.slice(4), a.slice(4));
});
test("spectral detector rejects high frequency events between phrases", () => {
  const samples = Float32Array.from({ length: 48000 * 3 }, (_, i) => {
    const t = i / 48000;
    return t < 1 || t > 2
      ? 0.18 * Math.sin(2 * Math.PI * 490 * t)
      : 0.036 * Math.sin(2 * Math.PI * 8500 * t);
  });
  const media = {
    buffer: {
      numberOfChannels: 1,
      sampleRate: 48000,
      getChannelData: () => samples,
    },
  };
  const scan = scanVoice(activity(media), 3, 180);
  assert.equal(scan.pauses.length, 1);
  assert(Math.abs(scan.pauses[0].to - 2) < 0.06);
});
test("48 kHz export mastering targets gated loudness and checks intersample peaks", () => {
  const s = Float32Array.from(
    { length: 48000 },
    (_, i) => 0.056 * Math.sin((2 * Math.PI * 1000 * i) / 48000),
  );
  const channels = [s, s.slice()];
  masterMix(channels);
  assert(Math.abs(loudness(channels) + 15) < 0.1);
  s[12345] = 2;
  masterMix(channels);
  assert(truePeak(channels) < 10 ** (-1 / 20));
});
