import test from "node:test";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { plan, canOverlap, shouldStop } from "../ai/policy.mjs";
import { createEngine } from "../ai/engine.mjs";
const pc = {
  key: "test",
  index: "1",
  gpu: { free: 4000, total: 4096, load: 12, temp: 63 },
  installed: true,
  available: 13000,
  cores: 8,
  cpu: 28,
  ac: true,
};
const options = (mode = "gpu", signal = new AbortController().signal) => ({
  threads: 4,
  mode,
  signal,
});
const task = (engine, k, opts) =>
  engine.queue(k, Buffer.from("media"), opts ?? options());
test("smart policy protects resources and uses the saved benchmark", () => {
  assert.equal(plan(pc, "auto", "director", 4).layers, 36);
  assert.equal(
    plan(pc, "auto", "director", 4, { key: "test", useGPU: false }).layers,
    0,
  );
  assert.equal(
    plan(pc, "auto", "director", 4, { key: "old", useGPU: false }).layers,
    36,
  );
  for (const k of ["study", "voice", "align", "audit"])
    assert.equal(plan(pc, "max", k, 8).layers, 0);
  for (const over of [
    { ac: false },
    { index: null },
    { installed: false },
    { available: 3000 },
    { gpu: { ...pc.gpu, temp: 85 } },
    { gpu: { ...pc.gpu, load: 97 } },
    { gpu: { ...pc.gpu, free: 560 } },
  ])
    assert.equal(plan({ ...pc, ...over }, "auto", "director", 4).layers, 0);
  assert.equal(plan({ ...pc, ac: false }, "max", "voice", 8).threads, 2);
  assert.equal(plan(pc, "cpu", "visual", 4).layers, 0);
  assert.ok(
    plan({ ...pc, gpu: { ...pc.gpu, free: 2450 } }, "gpu", "director", 4)
      .layers < 36,
  );
  assert.equal(canOverlap({ ...pc, ac: false }, "gpu"), false);
  assert.equal(shouldStop({ ...pc, gpu: { ...pc.gpu, free: 30 } }), true);
});
function fixture() {
  const jobs = [];
  const engine = createEngine(
    "none",
    async () => pc,
    (root, kind, c, hw, body) => {
      const { promise, resolve, reject } = Promise.withResolvers();
      const job = {
        kind,
        layers: c.layers,
        body,
        result: promise,
        resolve,
        reject,
        kill() {
          reject(Error("cancel"));
        },
        feed(data) {
          job.body = data;
        },
      };
      jobs.push(job);
      return job;
    },
  );
  return { jobs, engine };
}
test("overlaps Whisper and vision but serializes GPU jobs", async () => {
  const { jobs, engine } = fixture();
  const pending = Promise.all([
    task(engine, "visual"),
    task(engine, "director"),
    task(engine, "voice"),
  ]);
  await wait(5);
  assert.deepEqual(
    jobs.map((x) => x.kind),
    ["visual", "voice"],
  );
  jobs[0].resolve(1);
  await wait(5);
  assert.equal(jobs[2].kind, "director");
  jobs[1].resolve(2);
  jobs[2].resolve(3);
  assert.deepEqual(await pending, [1, 3, 2]);
  engine.close();
});
test("GPU failure replays the same bytes on CPU once, then cooldown", async () => {
  const { jobs, engine } = fixture();
  const p = task(engine, "visual");
  await wait(5);
  jobs[0].reject(Error("Device lost"));
  await wait(5);
  assert.equal(jobs[1].body, jobs[0].body);
  assert.equal(jobs[1].layers, 0);
  jobs[1].resolve("ok");
  assert.equal(await p, "ok");
  assert.match((await engine.report()).history[0].reason, /CPU retry/);
  assert.equal((await engine.report()).latest.visual.device, "CPU");
  assert.equal((await engine.report()).next[0].layers, 0);
  engine.close();
});
test("queued and running cancellations never become retries", async () => {
  const { jobs, engine } = fixture();
  const c = new AbortController();
  const promises = Promise.allSettled([
    task(engine, "director", options("gpu", c.signal)),
    task(engine, "visual", options("gpu", c.signal)),
  ]);
  await wait(5);
  c.abort();
  assert.ok((await promises).every((x) => x.status === "rejected"));
  await wait(5);
  assert.equal(jobs.length, 1);
  assert.equal((await engine.report()).queued, 0);
  assert.deepEqual((await engine.report()).latest, {});
  engine.close();
});
test("preloads one Director while matching speech and reuses it", async () => {
  const { jobs, engine } = fixture();
  const p = task(engine, "voice", { ...options(), prepare: true });
  await wait(5);
  assert.equal(jobs.length, 2);
  const loaded = jobs.find((x) => x.kind === "director");
  assert.equal(loaded.body, undefined);
  jobs.find((x) => x.kind === "voice").resolve("ok");
  await p;
  const plan = task(engine, "director");
  await wait(5);
  assert.equal(jobs.length, 2);
  assert.equal(loaded.body.toString(), "media");
  loaded.resolve("plan");
  assert.equal(await plan, "plan");
  engine.close();
});

// The warm-up prompt should never see queued voice data.
test("first eligible job calibrates once and remembers the faster device", async (t) => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const root = mkdtempSync(join(tmpdir(), "rf-schedule-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const runs = [];
  const engine = createEngine(
    root,
    async () => pc,
    (root, task, c, hw, body) => {
      runs.push([task, c.layers, body.length]);
      return {
        layers: c.layers,
        result: Promise.resolve({ ms: c.layers ? 80 : 50, layers: c.layers }),
      };
    },
  );
  await task(engine, "director", options("auto"));
  await task(engine, "director", options("auto"));
  assert.deepEqual(runs, [
    ["benchmark", 0, 0],
    ["benchmark", 36, 0],
    ["director", 0, 5],
    ["director", 0, 5],
  ]);
  assert.equal((await engine.report()).benchmark.useGPU, false);
  engine.close();
});
test("CPU Only queues two jobs instead of running both at once", async () => {
  const { jobs, engine } = fixture();
  const pending = Promise.all([
    task(engine, "visual", options("cpu")),
    task(engine, "voice", options("cpu")),
  ]);
  await wait(5);
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].layers, 0);
  jobs[0].resolve(1);
  await wait(5);
  jobs[1].resolve(2);
  assert.deepEqual(await pending, [1, 2]);
  engine.close();
});

test("shutdown drains the voice job, preloaded GPU worker and queue without retry", async () => {
  const { jobs, engine } = fixture();
  const voice = task(engine, "voice", { ...options(), prepare: true });
  await wait(5);
  const waiting = task(engine, "voice");
  const results = Promise.allSettled([voice, waiting]);
  assert.equal(jobs.length, 2);
  assert.equal((await engine.report()).queued, 1);
  const stop = engine.close();
  assert.equal(engine.close(), stop);
  const stopped = await stop;
  assert.equal(stopped.length, 2);
  assert.ok(stopped.every((x) => x.status === "rejected"));
  assert.ok((await results).every((x) => x.status === "rejected"));
  assert.equal((await engine.report()).active.length, 0);
  assert.equal((await engine.report()).queued, 0);
  await assert.rejects(task(engine, "director"));
  assert.equal(jobs.length, 2);
});
