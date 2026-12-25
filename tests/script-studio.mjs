import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const max = process.argv.includes("--max");
const live = max || process.argv.includes("--live");

const click = (name) => p.getByRole("button", { name, exact: true }).click();
const panel = p.locator(".sr-shell");
const label = (name) => panel.getByLabel(name, { exact: true });
const unexpected = [];
p.on("pageerror", (e) => {
  console.log(e);
  unexpected.push(e);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 230));
});
p.on("response", (res) => {
  if (res.url().includes("/__forge/"))
    console.log(res.url().split("/").pop(), res.status());
});
const batches = [],
  briefReads = [],
  stages = [];
const silentBrief =
  "A quiet mystery. Setting: Office. Midnight. A paper crane is a secret visual clue.";
let shotCount = 0,
  transcriptions = 0;
const boyId = process.env.STAGE_TWO && !max ? "joey" : "arlo";
const girlId = process.env.STAGE_TWO && !max ? "rachel" : "nia";
const script = max
  ? "[hook]\n[boy: Max, nervous] I checked my phone.\n[girl: Maya, suspicious] Where are you?\n[/hook]\n[narrator] The map knows."
  : "[hook]\n[scene: Boy | Reaction | Wide" + (process.env.M2D ? " | Set: tea-stall | Motion: doubleTake" : "") + "]\n[boy, nervous] I checked my phone.\n[/hook]\n[girl] Where are you?\n[narrator] The map knows.";
try {
  if (!live)
    await p.route("**/__forge/**", async (route) => {
      const name = route.request().url().split("/").pop();
      stages.push(name);
      const send = (json) => route.fulfill({ json });
      if (name === "jobs") return send({ jobs: [] });
      if (name === "references") return send([]);
      if (name === "status")
        return send({ speech: true, voice: true, director: true });
      if (name === "speech") {
        const { lines } = JSON.parse(route.request().postData());
        batches.push(lines.map((l) => l.text));
        return send({
          lines: lines.map((_, k) => {
            const bytes = Buffer.alloc(48000);
            for (let i = 0; i < 21000; i++)
              bytes.writeInt16LE(Math.round(2200 * Math.sin(i * 0.1)), i * 2);
            return bytes.toString("base64");
          }),
        });
      }
      if (name === "voice") transcriptions++;
      if (name === "voice")
        return send({
          language: "en",
          words: [
            "I checked my phone.",
            "Where are you?",
            "The map knows.",
          ].flatMap((line, i) =>
            line.split(" ").map((text, j) => ({
              text,
              start: i * 1.13 + j * 0.206,
              end: i * 1.13 + j * 0.206 + 0.19,
              confidence: 0.98,
            })),
          ),
        });
      if (name === "director") {
        const data = JSON.parse(route.request().postData());
        if (data.task === "brief") {
          briefReads.push(data.brief);
          assert.equal(data.lines.length, 3);
          assert.ok(!JSON.stringify(data.lines).includes("paper crane"));
          return send({
            plan: {
              lead: "Boy",
              contact: "Phone",
              location: "Office",
              tone: "Tense",
              pace: "Slow",
              light: "Night",
            },
          });
        }
        if (data.task === "shots") {
          assert.ok(data.brief.includes("paper crane"));
          assert.equal(data.plan.location, "Office");
          shotCount++;
          return send({
            shots: data.lines.map(() => ({
              place: "Cafe",
              actor: "Boy",
              mood: "Nervous",
              action: "Phone",
              lens: "Medium",
              light: "Night",
            })),
          });
        }
        return send({
          format: "Story",
          cues: data.lines.map((_, i) => ({
            focus: 0,
            role: i === 2 ? "punch" : "setup",
          })),
          placements: [],
        });
      }
      if (name === "align") return send({ words: [] });
      return send({});
    });
  // Exercise foreground generation with the fixture models. production.mjs exercises real render jobs.
  if (!live)
    await p.addInitScript(() => localStorage.setItem("foregroundHook", "yes"));
  await p.routeWebSocket(/.*/, () => {});
  await p.goto("http://127.0.0.1:5173/");
  await click("Script to Reel");
  await label("Full script").fill(script);
  if (max) {
    await label("Max Think").check();
    await label("Max · Boy character").selectOption("arlo");
    await label("Maya · Girl character").selectOption("nia");
    await label("Creative brief").fill(
      "At dusk in a park. A nervous boy checks his phone. A girl calls him from a cafe. She is amused by his excuse. Cut to her face for her question.",
    );
  }
  if (!live) {
    await label("Creative brief").fill(silentBrief);
    await label("Visual style").selectOption(process.env.M2D ? "M2D" : process.env.CARTOON ? "Toon" : "Ink");
    if (process.env.M2D) {
      const strength = label("Acting strength");
      assert.equal(await strength.inputValue(), "100");
      await strength.fill("0");
      await label("Expressive acting").uncheck();
      assert.equal(await strength.count(), 0);
      await label("Expressive acting").check();
      assert.equal(await strength.inputValue(), "0");
      await strength.fill("200");
      await strength.fill("62");
      assert.equal(await label("Lip lead").inputValue(), "45");
    }
    await label("Boy character").selectOption(boyId);
    await label("Girl character").selectOption(girlId);
    await label("Comic reactions").uncheck();
  }
  await click("Settings");
  if (max) await panel.getByText(/Max Think renders [23]D hooks at 1080p/).waitFor();
  else await label((process.env.M2D || process.env.CARTOON) ? "2D hook resolution" : "3D hook resolution").selectOption("720");
  await click("Create");
  const wait = async () => {
    await panel
      .getByRole("status")
      .waitFor({ state: "hidden", timeout: live ? 1800000 : 90000 });
    if (await panel.locator("[role=alert]").count())
      throw Error(await panel.locator("[role=alert]").first().innerText());
  };
  if (!live) {
    const sample = await p.evaluate(async () => {
      const { wav } = await import("/src/narration.js");
      const pcm = Int16Array.from(
        { length: 24000 * 4 },
        (_, i) => 2100 * Math.sin(i * 0.125),
      );
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.readAsDataURL(wav(pcm));
      });
    });
    assert.equal(await panel.getByText(/One line per caption/).count(), 0);
    assert.equal(await label("Use existing narration").count(), 0);
    await click("Settings");
    await panel
      .locator('input[aria-label="Use existing narration"]')
      .setInputFiles({
        name: "recording.wav",
        mimeType: "audio/wav",
        buffer: Buffer.from(sample, "base64"),
      });
    await wait();
    const mixed = panel.getByLabel(/Already mixed/);
    await mixed.check();
    await click("Done");
    await click("Script to Reel");
    await click("Manage recording");
    assert(await mixed.isChecked());
    await click("Create");
    assert.equal(await label("Creative brief").inputValue(), silentBrief);
    assert.equal(await label("Visual style").inputValue(), process.env.M2D ? "M2D" : process.env.CARTOON ? "Toon" : "Ink");
    assert.equal(await label("Girl character").inputValue(), girlId);
    assert.equal(await label("Boy character").inputValue(), boyId);
    assert(!(await label("Comic reactions").isChecked()));
    await click("Preview scenes");
    await wait();
    assert.equal(batches.length, 0);
    assert.equal(transcriptions, 1);
    assert.deepEqual(briefReads, [silentBrief]);
    assert.ok(stages.indexOf("director") < stages.indexOf("voice"));
    assert.equal(await label("Location").inputValue(), "Office");
    assert.equal(await label("Camera").inputValue(), "Wide");
    assert.equal(await label("Action").inputValue(), "Phone");
    assert(await label("Regenerate line 1").isDisabled());
    await label("Cutaway").selectOption("Guitar");
    assert.equal(await label("Sound effect").inputValue(), "Strum");
    await label("Action").selectOption("Call");
    assert.equal(await label("Cutaway").inputValue(), "Performance");
    await click("Create");
    await click("Manage recording");
    await click("Use Turbo voices");
    await click("Create");
  }
  if (!max) {
    await click("Preview scenes");
    await wait();
    await label("Camera").selectOption("Push");
    await click("Lock");
    assert(await label("Camera").isDisabled());
  }
  if (!live) {
    await panel.locator("summary").filter({ hasText: "Dialogue" }).click();
    await click("Regenerate line 2");
    await wait();
    assert.deepEqual(
      batches.map((v) => v.length),
      [3, 1],
    );
    assert.equal(shotCount, 1);
    assert.equal(await label("Camera").inputValue(), "Push");
    assert.deepEqual(briefReads, [silentBrief]);
    assert.ok(!JSON.stringify(batches).includes("paper crane"));
    await click("Create");
    const longBrief =
      silentBrief +
      " " +
      "Keep the props consistent. ".repeat(710) +
      "\nMake it playful. End on a distant skyline.";
    assert.equal(await label("Creative brief").getAttribute("maxlength"), null);
    await label("Creative brief").fill(longBrief);
    assert.equal(await label("Creative brief").inputValue(), longBrief);
    await click("Preview scenes");
    await wait();
    assert.equal(batches.length, 2);
    assert.ok(briefReads.length > 4);
    assert.equal(briefReads.slice(1, -1).join(""), longBrief);
    assert.ok(briefReads.at(-1).includes("distant skyline"));
    assert.ok(!JSON.stringify(batches).includes("distant skyline"));
    assert.equal(shotCount, 1);
    assert.equal(await label("Camera").inputValue(), "Push");
  }
  if (max) {
    await label("Max Think").waitFor();
    assert.ok(await label("Max Think").isChecked());
  }
  await click("Generate complete reel");
  const production = p.getByRole("dialog", { name: "Reel production" });
  await production
    .getByRole("button", { name: "Approve & generate" })
    .click({ timeout: live ? 1800000 : 90000 });
  if (max)
    await Promise.race([
      production.waitFor({ state: "hidden", timeout: 1800000 }),
      production
        .locator("[role=alert]")
        .first()
        .waitFor({ timeout: 1800000 })
        .then(async () => {
          throw Error((await production.innerText()).slice(-600));
        }),
    ]);
  await production.waitFor({
    state: "hidden",
    timeout: live ? 1800000 : 90000,
  });
  if (!live) {
    assert.equal(batches.length, 2);
    assert.equal(transcriptions, 2);
  }
  await p.waitForTimeout(1000);
  const snapshot = await p.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const items = await new Promise((resolve) => {
      const req = indexedDB.open("reelforge-studio");
      req.onsuccess = () => {
        const list = req.result
          .transaction("studio")
          .objectStore("studio")
          .getAllKeys();
        list.onsuccess = () => resolve(list.result);
      };
    });
    for (const k of items) {
      const project = await store(k);
      if (project?.clips?.length)
        return {
          anchors: project.anchors,
          hookEnd: project.hookEnd,
          clips: project.clips.map((c) => [c.track, c.start, c.end, c.text]),
        };
    }
  });
  if (max) {
    const summary = await p.evaluate(async () => {
      const { store } = await import("/src/media.js");
      const d = await store("script-draft-v1");
      return [
        d.maxReport,
        d.analysis.maxThink,
        d.shots.map((s) => [
          s.speakerName,
          s.actor,
          s.roleCast?.[s.actor]?.id,
          s.metrics?.frames,
        ]),
        d.voiceChecks,
      ];
    });
    console.log("Max report", summary);
    assert.match(summary[0], /test frames/);
    assert.equal(summary[1], true);
    assert.ok(summary[2].every((s) => s[3] > 0));
  }
  console.log(JSON.stringify(snapshot));
  assert(snapshot?.clips.some((c) => c[0] === "voice"));
  assert.equal(
    snapshot?.clips.find((c) => c[0] === "visual")?.[2],
    snapshot.hookEnd,
  );
  assert.deepEqual(
    snapshot.clips
      .filter((c) => c[0] === "text")
      .map((c) => c[3])
      .slice(0, 3),
    ["I checked my phone.", "Where are you?", "The map knows."],
  );
  await click("Export");
  const [dl] = await Promise.all([
    p.waitForEvent("download", { timeout: 180000 }),
    click("Export MP4"),
  ]);
  const file = await dl.path();
  const media = await p.evaluate(async (str) => {
    const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
    const audio = await new AudioContext().decodeAudioData(
      bytes.slice().buffer,
    );
    const video = document.createElement("video");
    video.src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = reject;
    });
    return [
      video.videoWidth,
      video.videoHeight,
      video.duration,
      audio.duration,
      audio.getChannelData(0).some((x) => Math.abs(x) > 0.05),
    ];
  }, fs.readFileSync(file).toString("base64"));
  console.log("Export", media);
  if (process.env.M2D && !max && !live) {
    const image = await p.evaluate(async bytes => {
      const video = document.createElement("video");
      video.src = "data:video/mp4;base64," + bytes;
      await new Promise((resolve,reject)=>{
        video.onloadedmetadata = () => { video.currentTime = .41 };
        video.onseeked = resolve;
        video.onerror = reject;
      });
      const frame = document.createElement("canvas");
      frame.width = 270;
      frame.height = 480;
      frame.getContext("2d").drawImage(video,0,0,270,480);
      return frame.toDataURL().split(",")[1];
    }, fs.readFileSync(file).toString("base64"));
    fs.mkdirSync(".local", {recursive:true});
    fs.writeFileSync(".local/m2d-export.png", Buffer.from(image,"base64"));
    await dl.saveAs(".local/m2d-test-export.mp4");
  }
  assert(media[4] && Math.abs(media[2] - media[3]) < 0.15);
  if (live)
    await dl.saveAs(
      max ? ".local/Max-Think.mp4" : ".local/Script-to-Reel-test.mp4",
    );
  assert.deepEqual(unexpected, []);
} catch (e) {
  console.log(await panel.innerText({ timeout: 1000 }).catch(() => "no panel"));
  await p.screenshot({ path: ".local/failure.jpg" });
  throw e;
} finally {
  await b.close();
}
