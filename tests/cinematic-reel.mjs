import { page, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const result = await page.evaluate(async () => {
    const { renderHook } = await import("/src/hookMovie.js"),
      { catalog, acquire } = await import("/src/catalog.js");
    const files = await catalog();
    const load = (name) => acquire(files.find((f) => f.name === name));
    const boy = await load("AvatarSDK"),
      girl = await load("Brunette"),
      knight = await load("Knight"),
      robot = await load("Robot · Blocky");
    const { modelData, dispose } = await import("/src/characters.js");
    const { bakeMotion } = await import("/src/rig/transfer.js");
    const { pack, unpack } = await import("/src/jobPacket.js");
    const { stage } = await import("/src/clayStage.js");
    const source = await modelData(robot.model);
    const wave = {
      ...bakeMotion(source, "wave"),
      action: "Stand",
      loop: true,
      weight: 0.96,
      upperOnly: true,
    };
    dispose(source.scene);
    const base = {
      place: "Park",
      who: "Narrator",
      actor: "Boy",
      mood: "Happy",
      light: "Day",
      lens: "Wide",
      action: "Wave",
      cameraMove: "Steady",
      crowd: "Off",
      focus: "Performance",
      text: "",
      words: [],
      mouthCues: [],
    };
    const raw = [
      {
        action: "Stand",
        motionByRole: { Boy: wave },
        grade: "Soft studio",
        cameraMove: "Dolly zoom",
      },
      {
        actor: "Girl",
        action: "Walk",
        motionByRole: { Girl: { ...wave, action: "Walk" } },
        decor: [{ kind: "Bush", x: 0, z: -0.52, scale: 0.6 }],
        grade: "Golden hour",
        cameraMove: "Follow",
      },
      {
        roleCast: { Boy: robot },
        action: "Dance",
        grade: "Neon split",
        cameraMove: "Orbit reveal",
      },
      {
        actor: "Both",
        roleCast: { Boy: knight, Girl: robot },
        action: "Stand",
        extra: { person: girl, action: "Wave", side: "Right", mood: "Happy" },
      },
    ].map((x, i) => ({
      ...base,
      ...x,
      line: i,
      start: i * 1.5,
      end: (i + 1) * 1.5,
    }));
    const shots = await unpack(pack(raw));
    const canvas = document.createElement("canvas"),
      view = stage(canvas, 270, 480, false);
    const grid = document.createElement("canvas");
    grid.width = 1080;
    grid.height = 480;
    const g = grid.getContext("2d");
    for (let i = 0; i < 4; i++) {
      const draw = await view.load(
        { ...shots[i], look: "Clay" },
        { Boy: boy, Girl: girl },
      );
      draw(0.51, 0.2);
      const first = canvas.toDataURL();
      draw(1.18, 0.2);
      draw(0.51, 0.2);
      if (first !== canvas.toDataURL())
        throw Error("Non-deterministic frame " + i);
      g.drawImage(canvas, 270 * i, 0);
    }
    view.close();
    const file = await renderHook(
      shots,
      { Boy: boy, Girl: girl },
      new Int16Array(24000 * 6),
      { quality: 540, ratio: "9:16", look: "Clay", marks: false, shots },
      new AbortController().signal,
      () => {},
    );
    const v = document.createElement("video");
    v.src = URL.createObjectURL(file);
    v.muted = true;
    await new Promise((r, j) => {
      v.onloadeddata = r;
      v.onerror = j;
    });
    const data = await new Promise((r) => {
      const reader = new FileReader();
      reader.onload = () => r(reader.result.split(",")[1]);
      reader.readAsDataURL(file);
    });
    return {
      grid: grid.toDataURL().split(",")[1],
      data,
      duration: v.duration,
      size: [v.videoWidth, v.videoHeight],
    };
  });
  fs.writeFileSync(".local/combined.png", Buffer.from(result.grid, "base64"));
  console.log(result.duration, result.size, errors);
  assert.deepEqual(errors, []);
  assert.ok(Math.abs(result.duration - 6) < 0.05);
  fs.writeFileSync(
    ".local/Cinematic-Preview.mp4",
    Buffer.from(result.data, "base64"),
  );
} finally {
  await browser.close();
}
