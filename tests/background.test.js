import test from "node:test";
import assert from "node:assert/strict";
import { renderPolicy } from "../ai/renderQueue.mjs";
import { pack, unpack } from "../src/jobPacket.js";
import { createEngine } from "../ai/engine.mjs";
test("render snapshots keep binary attachments and PCM slices intact", async () => {
  const pcm = Int16Array.from([-1, 200, 2, -300, 15]).subarray(1, 4);
  const video = new File(["content"], "a.mp4", { type: "video/mp4" });
  const clone = await unpack(
    pack({
      pcm,
      video,
      list: [video],
      source: new Uint8Array([255, 1]).buffer,
    }),
  );
  assert.deepEqual(clone.pcm, pcm);
  assert.equal(clone.list[0], clone.video);
  assert.equal(await clone.video.text(), "content");
  assert.equal(clone.video.name, "a.mp4");
  assert.equal(clone.video.type, "video/mp4");
  assert.deepEqual([...new Uint8Array(clone.source)], [255, 1]);
});
test("GPU budget is shared with active renders and restored when idle", async () => {
  const hw = {
    key: "test",
    ac: true,
    cores: 8,
    available: 16000,
    index: "1",
    installed: true,
    gpu: { free: 3900, temp: 48, load: 10 },
  };
  assert.equal(renderPolicy(hw, "auto"), "Accelerated");
  assert.equal(renderPolicy(hw, "cpu"), "CPU");
  assert.equal(renderPolicy({ ...hw, ac: false }, "auto"), "Conservative");
  assert.equal(
    renderPolicy({ ...hw, gpu: { ...hw.gpu, temp: 84 } }, "max"),
    "Conservative",
  );
  const engine = createEngine(".local/no-models", async () => hw);
  try {
    const idle = await engine.report();
    engine.reserveRender(true);
    hw.gpu.load = 81;
    const busy = await engine.report();
    assert.ok(idle.next[0].layers > 0);
    assert.equal(busy.next[0].layers, 0);
    engine.reserveRender(false);
    assert.equal((await engine.report()).next[0].layers, idle.next[0].layers);
  } finally {
    await engine.close();
  }
});
