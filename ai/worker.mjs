import { spawn } from "node:child_process";
import { join } from "node:path";
import { mouthJob } from "./mouth.mjs";
import { vision } from "./visual.mjs";

// One short-lived process per task. Only Director can be started before its prompt arrives.
export function worker(root, task, config, hw, body, beam = 4) {
  const { layers, threads } = config;
  const wordSync = task === "align" && body?.headers?.["x-forge-align"] === "whisperx";
  const director = task === "director" || task === "benchmark";
  const opts =
    task === "mouth"
      ? mouthJob(root, body, threads)
      : task === "visual"
        ? vision(root, body, layers, threads)
        : {
            command: director
              ? process.execPath
              : join(
                  root,
                  task === "speech" || wordSync
                    ? "../py/cpython-3.12-windows-x86_64-none/python.exe"
                    : "runtime/python.exe",
                ),
            args: director
              ? [
                  "ai/director.mjs",
                  ...(task === "benchmark" ? ["--bench"] : []),
                ]
              : wordSync ? ["-I", "ai/word_sync.py"]
              : task === "speech"
                ? ["-I", "ai/speech.py"]
                : task === "align"
                  ? ["ai/voice.py", "--align"]
                  : ["ai/" + task + ".py"],
            parse: (stdout) => JSON.parse(stdout.trim().split("\n").at(-1)),
          };
  const env = {
    ...process.env,
    HF_HUB_OFFLINE: "1",
    HF_HUB_DISABLE_TELEMETRY: "1",
    OMP_NUM_THREADS: String(threads),
    FORGE_THREADS: String(threads),
    FORGE_BEAM: String(beam),
    FORGE_LAYERS: String(layers),
    ...(layers
      ? { GGML_VK_VISIBLE_DEVICES: hw.index, FORGE_ADAPTER: hw.gpu.name }
      : {}),
  };
  let child;
  try {
    child = spawn(opts.command, opts.args, { windowsHide: true, env });
  } catch (e) {
    opts.clean?.();
    throw e;
  }
  let timer,
    stdout = "",
    stderr = "",
    reason,
    done = false;
  const job = {
    layers,
    kill(msg = "Cancelled") {
      reason = msg;
      child.kill();
    },
    get done() {
      return done;
    },
    feed(input) {
      if (input?.pipe) input.pipe(child.stdin);
      else
        child.stdin.end(
          task === "visual" || task === "mouth" ? undefined : input,
        );
    },
  };
  job.result = new Promise((resolve, reject) => {
    timer = setTimeout(
      () => job.kill("Local inference timed out"),
      (task === "speech" ? 120 : task === "visual" ? 8 : 20) * 60000,
    );
    child.stdin.on("error", () => {});
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr = (stderr + chunk).slice(-2000);
      const m = stderr.match(
        /FORGE_READY (\d+)|offloaded (\d+)\/\d+ layers to GPU/,
      );
      if (m) {
        job.layers = Number(m[1] ?? m[2]);
        job.ready = true;
      }
    });
    child.on("error", () => {
      reason = "Local runtime unavailable";
    });
    child.once("close", (code) => {
      clearTimeout(timer);
      done = true;
      try {
        if (reason) throw Error(reason);
        if (code !== 0)
          throw Error(
            /device.?lost/i.test(stderr)
              ? "GPU device lost"
              : /memory|allocation/i.test(stderr)
                ? "Not enough memory"
                : "Local model failed",
          );
        if (task === "visual" && layers && !job.ready)
          throw Error("Vision offload not confirmed");
        resolve(opts.parse(stdout));
      } catch (e) {
        if (!reason && e instanceof Error)
          e.message =
            task +
            " · " +
            e.message +
            " (" +
            (layers ? "GPU " + layers + " layers" : "CPU") +
            ", " +
            threads +
            " threads, exit " +
            code +
            ")";
        reject(e);
      } finally {
        opts.clean?.();
      }
    });
  });
  job.result.catch(() => {}); // Warm-up can fail before the prompt is ready.
  if (body !== undefined) job.feed(body);
  return job;
}
