import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const details = await page.evaluate(async () => {
    const { readCharacter, characterFile, originals } =
      await import("/src/characters.js");
    const { renderHook } = await import("/src/hookMovie.js");
    const { inspectClip, clipFrames } = await import("/src/clipSource.js");
    const { expandShots, addRange } = await import("/src/productionPlan.js");
    const { shotManifest, combineReports } = await import("/src/shotRecipe.js");
    const { store } = await import("/src/media.js");
    const { puppet } = await import("/src/puppet.js");
    const { workshop } = await import("/src/workshop.js");
    const T = await import("/node_modules/three/build/three.module.js");
    let wristJump = 0;
    for (const gesture of ["Auto", "Wave", "Halt", "Point", "Two", "Fidget"]) {
      const root = new T.Group();
      const pose = await puppet(workshop("Clay"), root, originals[0], {
        action: "Call",
        actor: "Boy",
        side: "Boy",
        who: "Boy",
        mood: "Nervous",
        lens: "Close",
        place: "Hallway",
        start: 0,
        end: 3,
        gesture,
        text: "Okay.",
        focus: "Performance",
      });
      const hands = [];
      root.traverse((n) => {
        if (n.name === "Phalanges") hands.push(n.parent);
      });
      const last = new T.Quaternion();
      for (let i = 0; i <= 90; i++) {
        pose(i / 30, i / 90, 0.3);
        if (i)
          wristJump = Math.max(wristJump, last.angleTo(hands[1].quaternion));
        last.copy(hands[1].quaternion);
      }
    }
    // Small synthetic embedded humanoid. No third party characters or local media.
    const nodes = [],
      humanBones = {};
    function bone(name, parent, x, y, z = 0) {
      const node = nodes.length;
      nodes.push({ name: "joint_" + node, translation: [x, y, z] });
      humanBones[name] = { node };
      if (parent) (nodes[humanBones[parent].node].children ??= []).push(node);
    }
    bone("hips", null, 0, 0.95);
    bone("spine", "hips", 0, 0.15);
    bone("chest", "spine", 0, 0.25);
    bone("neck", "chest", 0, 0.17);
    bone("head", "neck", 0, 0.14);
    for (const q of [-1, 1]) {
      const s = q < 0 ? "right" : "left";
      bone(s + "UpperLeg", "hips", q * 0.12, -0.02);
      bone(s + "LowerLeg", s + "UpperLeg", 0, -0.42);
      bone(s + "Foot", s + "LowerLeg", 0, -0.42);
      bone(s + "UpperArm", "chest", q * 0.22, 0.08);
      bone(s + "LowerArm", s + "UpperArm", q * 0.28, 0);
      bone(s + "Hand", s + "LowerArm", q * 0.25, 0);
      bone(s + "IndexProximal", s + "Hand", q * 0.06, 0, 0.015);
    }
    nodes.push({ mesh: 0 });
    const pos = new Float32Array([-0.4, 0, 0, 0.4, 0, 0, 0, 1.8, 0]);
    const json = {
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: [0, nodes.length - 1] }],
      nodes,
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      buffers: [{ byteLength: pos.byteLength }],
      bufferViews: [{ buffer: 0, byteLength: pos.byteLength }],
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: 3,
          type: "VEC3",
          min: [-0.4, 0, 0],
          max: [0.4, 1.8, 0],
        },
      ],
      extensionsUsed: ["VRMC_vrm"],
      extensions: {
        VRMC_vrm: {
          specVersion: "1.0",
          meta: {
            name: "Fixture",
            authors: ["ReelForge"],
            licenseUrl: "https://vrm.dev/licenses/1.0/",
          },
          humanoid: { humanBones },
        },
      },
    };
    const raw = JSON.stringify(json),
      str = raw.padEnd(Math.ceil(raw.length / 4) * 4);
    const buf = new File(
      [
        new Uint32Array([
          0x46546c67,
          2,
          28 + str.length + pos.byteLength,
          str.length,
          0x4e4f534a,
        ]),
        str,
        new Uint32Array([pos.byteLength, 0x004e4942]),
        pos,
      ],
      "Test.vrm",
    );
    const avatar = await readCharacter(buf);
    const copy = await readCharacter(
      new File([characterFile(avatar)], "Avatar.zip"),
    );
    const d = {
      look: "Clay",
      quality: 360,
      ratio: "9:16",
      environments: [],
      wardrobe: {},
    };
    const base = {
      start: 0,
      end: 0.3,
      actor: "Boy",
      who: "Boy",
      text: "Hello",
      action: "Call",
      mood: "Happy",
      place: "Home",
      light: "Warm",
      lens: "Close",
      focus: "Performance",
      crowd: "Off",
      direction: "Gaze: Camera | Move: Arc left | Energy: Subtle",
    };
    const signal = new AbortController().signal;
    const cast = { Boy: copy, Girl: originals[1] };
    const file = await renderHook([base], cast, null, d, signal, () => {});
    const insert = await inspectClip(file, 0.3, signal);
    let refused = false;
    try {
      await inspectClip(file, 2, signal);
    } catch (e) {
      refused = /longer clip/.test(e.message);
    }
    const edited = addRange(
      addRange({ ...base, end: 0.5 }, 0.1, 0.4, { insert }),
      0.2,
      0.3,
      { sound: "None" },
    );
    await store("testClip", edited);
    const restored = await store("testClip");
    const cuts = expandShots([restored]);
    const cache = new Map();
    const render = () =>
      renderHook(
        cuts,
        { ...cast, Boy: originals[0] },
        null,
        d,
        signal,
        () => {},
        cache,
      );
    const result = await render();
    const cached = await render();
    const metrics = combineReports([restored], cuts, result.shotReports)[0];
    const manifest = shotManifest(d, cast, [restored]);
    const decoded = await clipFrames(
      { insert: { file: cached }, start: 0, end: 0.5 },
      [0, 0.2, 0.42],
      90,
      160,
      signal,
    );
    const pixels = [];
    try {
      for (let i = 0; i < 3; i++) {
        const canvas = await decoded.next();
        const g = canvas.getContext("2d");
        pixels.push(
          g
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.filter((v, j) => j % 4 !== 3)
            .reduce((a, b) => a + b, 0),
        );
      }
    } finally {
      decoded.close();
    }
    const abort = new AbortController();
    abort.abort();
    let aborted = false;
    try {
      await renderHook(cuts, cast, null, d, abort.signal, () => {}, cache);
    } catch (e) {
      aborted = e.name === "AbortError";
    }
    return {
      vrm: copy.formatVRM,
      wristJump,
      frames: metrics.frames,
      external: metrics.external,
      refused,
      aborted,
      cache: cache.size,
      move: manifest.shots[0].cuts[1].camera.move,
      pixels,
    };
  });
  console.log(details);
  assert.equal(details.vrm, 1);
  assert.ok(details.wristJump < 0.26);
  assert.equal(details.external, 9);
  assert.equal(details.frames, 16);
  assert.equal(details.cache, 5);
  assert.ok(details.aborted && details.refused);
  assert.equal(details.move, "Arc left");
  assert.ok(
    details.pixels.every((n) => n > 10000) &&
      details.pixels[1] !== details.pixels[0],
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
