import { page, browser, errors } from "./browser.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync(".local/refine", { recursive: true });
try {
  await page.goto("http://127.0.0.1:5173/package.json");
  const frames = await page.evaluate(async () => {
    const { stageTwoCast } = await import("/src/stageTwoCast.js"),
      { inkActor } = await import("/src/inkActor.js"),
      { workshop } = await import("/src/workshop.js"),
      { makeCutout } = await import("/src/rig/cutout.js"),
      motion = await import("/src/rig/m2d/performance.js");
    const k = Object.assign(workshop("M2D"), { motion, makeCutout });
    const sheet = document.createElement("canvas");
    sheet.width = 1800;
    sheet.height = 6 * 365;
    const g = sheet.getContext("2d");
    g.fillStyle = "#81a6ad";
    g.fillRect(0, 0, sheet.width, sheet.height);
    const results = [];
    for (const [i, type] of [
      "brush",
      "tuck",
      "nervous",
      "shoulder",
      "sweep",
      "off",
    ].entries()) {
      const id = i === 5 ? "brian" : "rachel",
        side = i === 5 ? "Boy" : "Girl",
        root = k.group({ add() {} });
      let sample;
      const shot = {
        side,
        who: side,
        actor: side,
        action: "Talk",
        start: 0,
        end: 2,
        mood: i === 2 ? "Nervous" : "Calm",
        text: "Why?",
        words: [{ word: "why", at: 0.72 }],
        look: "M2D",
        direction: "Hair set: " + type + " | Signature prop: Off",
        marks: false,
        observeInk: (s) => (sample = s),
        mouthCues: [..."XABCDEFHGX"].map((v, n) => [n * 0.2, n * 0.2 + 0.2, v]),
      };
      const draw = await inkActor(
        k,
        root,
        stageTwoCast.find((c) => c.id === id),
        shot,
        false,
      );
      for (const [j, t] of [0.12, 0.57, 0.79, 1.06, 1.33, 1.79].entries()) {
        draw(t, t / 2, 0.68);
        const img = root.children[0].material.map.image;
        g.drawImage(
          img,
          img.width * (i === 5 ? 0.25 : 0.28),
          img.height * (i === 5 ? 0.13 : 0.086),
          img.width * (i === 5 ? 0.56 : 0.5),
          img.height * (i === 5 ? 0.47 : 0.42),
          j * 300,
          i * 365,
          300,
          365,
        );
        results.push([
          type,
          t,
          sample?.hairTuck,
          sample?.viseme,
          sample?.stagePose?.yaw,
        ]);
      }
    }
    const {drawSheetHead,loadStageSheet}=await import("/src/rig/stageSvg.js");
    const {loadPlate}=await import("/src/rig/plate.js");
    const turns=document.createElement("canvas");
    turns.width=1800;turns.height=800;
    const ctx=turns.getContext("2d");
    ctx.fillStyle="#81a6ad";ctx.fillRect(0,0,1800,800);
    for(const [row,id] of ["rachel","brian"].entries()){
      const plate=await loadPlate(id),art=await loadStageSheet(stageTwoCast.find(c=>c.id===id));
      for(const [i,yaw] of [0,.1,.2,.35,.45,.55].entries()){
        ctx.save();ctx.translate(i*300+150,row*400+172);
        ctx.rotate((i-2)*.052);ctx.scale(207,207);
        drawSheetHead(ctx,art,{plate,yaw,blink:0,acting:{lids:[0,0]},gaze:0,t:i/30,
          speaking:true,mood:"Calm",speech:{volume:.88,shape:"AXDCEB"[i]},expression:{gain:1}});
        ctx.restore();
      }
    }
    return [sheet.toDataURL(),results,turns.toDataURL()];
  });
  writeFileSync(
    ".local/refine/phases.png",
    Buffer.from(frames[0].split(",")[1], "base64"),
  );
  writeFileSync(".local/refine/turns.png",Buffer.from(frames[2].split(",")[1],"base64"));
  for (const row of frames[1].filter((x) => x[1] === 0.79 && x[0] !== "off"))
    assert.equal(row[2], 1);
  console.log(frames[1].filter((x) => x[1] === 0.79));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
