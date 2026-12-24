import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { monitor } from "./hardware.mjs";
import { modes, plan, canOverlap, shouldStop } from "./policy.mjs";
import { worker } from "./worker.mjs";

const names = {
  speech: "Chatterbox Turbo",
  mouth: "Rhubarb lip sync",
  director: "Qwen Director",
  visual: "Qwen Vision",
  voice: "Whisper",
  align: "Word alignment",
  study: "Reference analysis",
  audit: "Frame analysis",
  benchmark: "Calibration",
};
const describe = (task, config) => ({
  task,
  name: names[task],
  device: config.layers ? "GPU + CPU" : "CPU",
  ...config,
});

export function createEngine(root, sample = monitor(root), start = worker) {
  const file = join(root, "performance.json");
  let released = false,
    tried = false,
    benchmark = null,
    warm,
    cooldown = 0,
    timer,
    picking = false,
    stopped = false;
  try {
    benchmark = JSON.parse(readFileSync(file, "utf8"));
  } catch {}
  const waiting = [],
    active = new Set(),
    history = [];
  const latest = {};
  function record(info) {
    history.unshift({ ...info, at: Date.now() });
    history.length = Math.min(history.length, 6);
  }
  function dropWarm() {
    if (!warm) return;
    clearTimeout(warm.timer);
    warm.job.kill();
    released = true;
    warm = null;
  }
  function guard() {
    if (timer) return;
    timer = setInterval(async () => {
      if (!active.size && !warm) {
        clearInterval(timer);
        timer = null;
        return;
      }
      const running = [...active].map((e) => e.job);
      const current = warm;
      const hw = await sample().catch(() => null);
      if (!hw || !shouldStop(hw)) return;
      if (current === warm) dropWarm();
      for (const entry of active)
        if (entry.job?.layers && running.includes(entry.job))
          entry.job.kill("Resource guard");
    }, 3000);
    timer.unref();
  }
  let rendering = false;
  function reserveRender(enabled) {
    rendering = enabled;
    if (enabled) dropWarm();
  }
  function policy(hw, mode, task, threads) {
    if (rendering && hw.gpu) {
      if (hw.gpu.load >= 75 || hw.gpu.temp >= 78 || hw.gpu.free < 1750)
        return {
          layers: 0,
          threads: Math.min(threads, 3),
          reason: "GPU reserved for rendering",
        };
      hw = { ...hw, gpu: { ...hw.gpu, free: Math.max(0, hw.gpu.free - 750) } };
    }
    const choice = plan(hw, mode, task, threads, benchmark);
    return choice.layers && cooldown > Date.now()
      ? {
          layers: 0,
          threads: Math.min(4, threads),
          reason: "GPU retry cooldown",
        }
      : choice;
  }
  async function report(mode = "auto") {
    const hw = await sample();
    return {
      ...hw,
      benchmark: benchmark?.key === hw.key ? benchmark : null,
      active: [...active]
        .map((e) => ({ ...e.info, layers: e.job?.layers ?? e.info.layers }))
        .concat(
          warm
            ? [
                {
                  ...warm.info,
                  name: warm.job.ready ? "Director ready" : "Loading Director",
                  layers: warm.job.layers,
                },
              ]
            : [],
        ),
      history,
      latest: { ...latest },
      queued: waiting.length,
      next: ["director", "visual"].map((k) =>
        describe(k, policy(hw, mode, k, 4)),
      ),
    };
  }
  function prepare(entry, hw) {
    const config = policy(hw, entry.mode, "director", entry.threads);
    if (
      rendering ||
      !config.layers ||
      !canOverlap(hw, entry.mode) ||
      active.size > 1 ||
      waiting.length ||
      warm ||
      !entry.prepare
    )
      return;
    const job = start(root, "director", config, hw);
    warm = {
      job,
      info: describe("director", config),
      mode: entry.mode,
      owner: entry,
      timer: setTimeout(dropWarm, 120000),
    };
    job.result.catch(() => {
      if (warm?.job === job) dropWarm();
    });
    guard();
  }
  async function run(entry, hw, config) {
    const { task, body, beam, mode } = entry;
    const calibration = task === "benchmark";
    const since = Date.now();
    let job;
    if (
      !calibration &&
      task === "director" &&
      warm &&
      warm.mode === mode &&
      !warm.job.done &&
      !shouldStop(hw)
    ) {
      clearTimeout(warm.timer);
      job = warm.job;
      config = warm.info;
      warm = null;
      job.feed(body);
    } else {
      if (
        task === "director" ||
        task === "visual" ||
        calibration ||
        mode === "cpu"
      )
        dropWarm();
      job = start(root, task, config, hw, body, beam);
    }
    entry.job = job;
    entry.info = describe(task, config);
    if (config.layers) guard();
    try {
      const result = await job.result;
      record({
        ...entry.info,
        layers: job.layers,
        ms: Date.now() - since,
        reason: entry.fallback || config.reason,
      });
      return result;
    } finally {
      if (config.layers) released = true;
      entry.job = null;
    }
  }
  async function calibrate(entry, hw) {
    if (!canOverlap({ ...hw, cpu: 0 }, "auto") || hw.gpu?.load >= 70)
      throw Error("Plug in and wait until GPU load and temperature drop.");
    const config = plan(hw, "gpu", "director", 4);
    if (!config.layers) throw Error(config.reason);
    const cpu = await run(entry, hw, {
      layers: 0,
      threads: 4,
      reason: "CPU baseline",
    });
    const next = await sample(true);
    if (stopped || entry.signal.aborted) throw Error("Cancelled");
    if (
      shouldStop(next) ||
      next.gpu?.load >= 75 ||
      !plan(next, "gpu", "director", 4).layers
    )
      throw Error("Resources changed during calibration. Retry when idle.");
    let gpu;
    try {
      gpu = await run(entry, next, {
        ...plan(next, "gpu", "director", 4),
        threads: 4,
      });
    } catch (e) {
      if (entry.signal.aborted) throw e;
      cooldown = Date.now() + 60000;
      throw Error("GPU test failed. Using CPU for now.");
    }
    benchmark = {
      key: hw.key,
      at: Date.now(),
      cpu: cpu.ms,
      gpu: gpu.ms,
      layers: gpu.layers,
      useGPU: gpu.ms < cpu.ms,
    };
    cooldown = 0;
    writeFileSync(file, JSON.stringify(benchmark));
    return benchmark;
  }
  async function execute(entry, hw, config) {
    let retry = false;
    try {
      if (entry.task === "voice") {
        try {
          prepare(entry, hw);
        } catch {
          dropWarm();
        }
      }
      const result =
        entry.task === "benchmark"
          ? await calibrate(entry, hw)
          : await run(entry, hw, config);
      if (entry.task !== "benchmark") latest[entry.task] = { device: entry.info.device, at: Date.now() };
      entry.resolve(result);
    } catch (e) {
      if (warm?.owner === entry) dropWarm();
      if (
        !stopped &&
        !entry.signal.aborted &&
        entry.task !== "benchmark" &&
        (entry.info.layers || config.layers) &&
        !entry.fallback
      ) {
        cooldown = Date.now() + 60000;
        entry.fallback =
          "CPU retry after " +
          (e.message === "Resource guard"
            ? "power or memory change"
            : "GPU error");
        retry = true;
      } else {
        if (!stopped && !entry.signal.aborted && entry.task !== "benchmark")
          latest[entry.task] = { device: entry.info.device, at: Date.now(), failed: true };
        entry.reject(e);
      }
    } finally {
      active.delete(entry);
      if (retry) waiting.unshift(entry);
      pump();
    }
  }
  async function pump() {
    if (picking || stopped || !waiting.length || active.size >= 2) return;
    picking = true;
    try {
      const fresh = released;
      released = false;
      const hw = await sample(fresh);
      if (stopped) return;
      for (const e of [...waiting]) {
        if (e.signal.aborted) continue;
        let config = policy(hw, e.mode, e.task, e.threads);
        if (e.fallback)
          config = {
            threads: Math.min(config.threads, 4),
            layers: 0,
            reason: e.fallback,
          };
        if (
          warm &&
          e.task === "director" &&
          !rendering &&
          warm.mode === e.mode &&
          !shouldStop(hw)
        )
          config = warm.info;
        const other = [...active][0];
        if (
          !other &&
          !warm &&
          !rendering &&
          !tried &&
          e.mode === "auto" &&
          (e.prepare || e.task === "director") &&
          hw.installed &&
          benchmark?.key !== hw.key &&
          canOverlap(hw, e.mode) &&
          hw.gpu.load < 65 &&
          plan(hw, "gpu", "director", 4).layers
        ) {
          tried = true;
          // Run once with a fixed prompt and no project data. The first request stays queued.
          const entry = {
            task: "benchmark",
            body: Buffer.alloc(0),
            signal: e.signal,
            mode: e.mode,
            info: describe("benchmark", { layers: 0 }),
            resolve: () => {},
            reject: () => {},
          };
          e.signal.addEventListener("abort", () => entry.job?.kill(), {
            once: true,
          });
          active.add(entry);
          void execute(entry, hw, entry.info);
          break;
        }
        if (
          other &&
          ((["director", "visual"].includes(other.task) &&
            ["director", "visual"].includes(e.task)) ||
            other.task === "benchmark" ||
            e.task === "benchmark" ||
            !canOverlap(hw, e.mode) ||
            other.mode === "cpu" ||
            !!other.info.layers === !!config.layers)
        )
          continue;
        if (other && !config.layers)
          config.threads = Math.min(
            config.threads,
            Math.max(1, hw.cores - other.info.threads - 1),
          );
        waiting.splice(waiting.indexOf(e), 1);
        e.info = describe(e.task, config);
        active.add(e);
        void execute(e, hw, config);
        if (active.size === 2) break;
      }
    } catch (err) {
      for (const e of waiting.splice(0)) e.reject(err);
    } finally {
      picking = false;
    }
  }
  function queue(task, body, options) {
    return new Promise((resolve, reject) => {
      const { signal, mode } = options;
      if (stopped || signal.aborted) return reject(Error("Cancelled"));
      if (waiting.length >= 8)
        return reject(Error("Local queue full. Retry shortly."));
      const e = {
        ...options,
        mode: modes.includes(mode) ? mode : "auto",
        task,
        body,
        resolve,
        reject,
      };
      signal.addEventListener(
        "abort",
        () => {
          if (e === warm?.owner) dropWarm();
          const index = waiting.indexOf(e);
          if (index >= 0) waiting.splice(index, 1);
          e.job?.kill();
          reject(Error("Cancelled"));
          pump();
        },
        { once: true },
      );
      waiting.push(e);
      pump();
    });
  }
  let closing;
  function close() {
    if (closing) return closing;
    stopped = true;
    const jobs = [...active].map((e) => e.job);
    if (warm) jobs.push(warm.job);
    closing = Promise.allSettled(jobs.filter(Boolean).map((job) => job.result));
    clearInterval(timer);
    dropWarm();
    for (const e of active) e.job?.kill();
    for (const e of waiting.splice(0)) e.reject(Error("Server closing"));
    return closing;
  }
  return { queue, report, close, reserveRender };
}
