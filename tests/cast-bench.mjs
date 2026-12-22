import { page, browser, click, errors } from "./browser.mjs";
import assert from "node:assert/strict";
const label = (name) =>
  page.locator(".sr-shell").getByLabel(name, { exact: true });
try {
  page.setDefaultTimeout(25000);
  await page.goto("http://127.0.0.1:5173/");
  await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    await store("script-draft-v1", {
      shots: [
        {
          action: "Talk",
          actor: "Boy",
          who: "Boy",
          text: "Hey",
          place: "Home",
          light: "Warm",
          mood: "Happy",
          lens: "Medium",
          start: 0,
          end: 2,
          focus: "Performance",
        },
      ],
    });
  });
  await click("Script to Reel");
  await click("Characters");
  await page.locator(".sr-bench summary").click();
  await click("Customize a copy");
  await label("Hairstyle").selectOption("swept");
  await label("Jaw width").fill("76");
  await label("Jacket color").fill("#0d7a98");
  assert.ok(await label("Preview original colors").isChecked());
  await label("Maturity").fill("42");
  await label("Preview emotion").selectOption("Sarcastic");
  await label("Free hand").selectOption("Two");
  assert.equal(await label("Preview action").inputValue(), "Talk");
  assert.equal(await label("Free hand").locator("option").count(), 65);
  await page.waitForFunction(() =>
    document.querySelector(".sr-shell")?.innerText.includes("Saved locally"),
  );
  await click("Scenes");
  await label("Free hand").selectOption("Point");
  await label("Acting cue").selectOption("tilt");
  await page.waitForFunction(async () => {
    const { store } = await import("/src/media.js");
    const d = await store("script-draft-v1");
    return d.shots[0]?.gesture === "Point" && d.shots[0].actingCue === "tilt";
  });
  const saved = await page.evaluate(async () => {
    const { store } = await import("/src/media.js");
    const d = await store("script-draft-v1");
    const { characterFile, readCharacter, originals } =
      await import("/src/characters.js");
    const c = await readCharacter(
      new File([characterFile(d.people[0])], "character.json"),
    );
    return [
      c.style,
      c.design.jaw,
      c.design.age,
      d.cast.Boy === d.people[0].id,
      originals[0].style,
      d.shots[0].mood,
    ];
  });
  assert.deepEqual(saved, ["swept", 76, 42, true, "curly", "Happy"]);
  await page.reload();
  await click("Script to Reel");
  await click("Characters");
  assert.equal(await label("Hairstyle").inputValue(), "swept");
  assert.equal(await label("Jaw width").inputValue(), "76");
  assert.equal(await label("Preview action").inputValue(), "Stand");
  await page.waitForFunction(
    () => document.querySelector(".sr-shell canvas")?.width > 0,
  );
  await label("Preview action").selectOption("Wave");
  await label("Hairstyle").scrollIntoViewIfNeeded();
  if (process.env.CAST_SCREENSHOT) await page.waitForTimeout(600);
  if (process.env.CAST_SCREENSHOT)
    await page.screenshot({ path: ".local/bench.jpg" });
  const actual = await page.evaluate(async () => {
    const T = await import("/node_modules/three/build/three.module.js");
    const { GLTFExporter } =
      await import("/node_modules/three/examples/jsm/exporters/GLTFExporter.js");
    const { characterFile, readCharacter } = await import("/src/characters.js");
    const { stage } = await import("/src/clayStage.js");
    const hips = new T.Bone(),
      head = new T.Bone();
    hips.name = "mixamorigHips";
    head.name = "mixamorigHead";
    head.position.y = 1;
    hips.add(head);
    const g = new T.BoxGeometry(0.5, 1, 0.4);
    const n = g.attributes.position.count;
    const indices = new Uint16Array(n * 4),
      weights = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) weights[4 * i] = 1;
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
    g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
    const mesh = new T.SkinnedMesh(g, new T.MeshBasicMaterial());
    mesh.add(hips);
    mesh.bind(new T.Skeleton([hips, head]));
    const clip = new T.AnimationClip("Rig|Waving", 1, [
      new T.QuaternionKeyframeTrack(
        "mixamorigHead.quaternion",
        [0, 1],
        [0, 0, 0, 1, 0, 0.6, 0, 0.8],
      ),
    ]);
    const buffer = await new GLTFExporter().parseAsync(mesh, {
      binary: true,
      animations: [clip],
    });
    const c = await readCharacter(new File([buffer], "Rig.glb"));
    const copy = await readCharacter(new File([characterFile(c)], "Rig.zip"));
    const view = stage(document.createElement("canvas"), 216, 384, false);
    try {
      const draw = await view.load(
        {
          action: "Wave",
          actor: "Boy",
          who: "Boy",
          lens: "Medium",
          mood: "Happy",
          place: "Home",
          light: "Warm",
          start: 0,
          end: 2,
        },
        { Boy: copy },
      );
      draw(1.8, 0.1);
      draw(0.2, 0.3);
      return [
        copy.name,
        copy.bones.head,
        copy.bones.hips,
        copy.animations.Wave,
        draw.metrics.frames,
      ];
    } finally {
      view.close();
    }
  });
  assert.deepEqual(actual, [
    "Rig",
    "mixamorigHead",
    "mixamorigHips",
    "Rig|Waving",
    2,
  ]);
  assert.deepEqual(errors, []);
  console.log(
    "Character copy, persistence, rehearsal, shot override and embedded GLB round-trip passed",
  );
} finally {
  await browser.close();
}
