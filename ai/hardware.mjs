import { cpus, freemem, totalmem } from "node:os";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const execute = promisify(execFile);
const mib = 1024 * 1024;
const cpuTicks = () =>
  cpus().reduce(
    (sum, { times }) => [
      sum[0] + times.idle,
      sum[1] + Object.values(times).reduce((a, b) => a + b, 0),
    ],
    [0, 0],
  );
export function monitor(root) {
  let previous = cpuTicks(),
    last = null,
    pending,
    adapter;
  const cli = join(root, "vulkan", "llama-mtmd-cli.exe");
  const python = join(root, "runtime", "python.exe");
  const run = async (cmd, args) => {
    try {
      const { stdout, stderr } = await execute(cmd, args, {
        windowsHide: true,
        timeout: 6000,
      });
      return stdout + "\n" + stderr;
    } catch {
      return "";
    }
  };
  async function probe() {
    const [nvidia, power] = await Promise.all([
      run("nvidia-smi", [
        "--query-gpu=name,driver_version,memory.total,memory.free,utilization.gpu,temperature.gpu",
        "--format=csv,noheader,nounits",
        "-i",
        "0",
      ]),
      existsSync(python)
        ? run(python, [
            "-c",
            "import ctypes as c; s=c.create_string_buffer(12); print(s.raw[0] if c.windll.kernel32.GetSystemPowerStatus(s) else 255)",
          ])
        : "",
    ]);
    const [name, driver, total, free, load, temp] = nvidia
      .trim()
      .split(/\r?\n/)[0]
      .split(/,\s*/);
    const ready = existsSync(cli);
    if (ready && name && !adapter) {
      const devices = await run(cli, ["--list-devices"]);
      const found = devices
        .split(/\r?\n/)
        .find((x) => /^\s*Vulkan\d+:/.test(x) && x.includes(name));
      if (found) adapter = { index: found.match(/Vulkan(\d+)/)[1], name };
    }
    const ticks = cpuTicks(),
      delta = ticks[1] - previous[1];
    const cpu =
      delta > 0
        ? Math.round(100 * (1 - (ticks[0] - previous[0]) / delta))
        : null;
    previous = ticks;
    const gpu =
      name && Number(total) > 0
        ? {
            name,
            driver,
            total: +total,
            free: +free || 0,
            load: load?.trim() && Number.isFinite(+load) ? +load : null,
            temp: temp?.trim() && Number.isFinite(+temp) ? +temp : null,
          }
        : null;
    const index = adapter && name === adapter.name ? adapter.index : null;
    return (last = {
      at: Date.now(),
      cpu,
      cores: cpus().length,
      ram: Math.round(totalmem() / mib),
      available: Math.round(freemem() / mib),
      gpu,
      index,
      ac: power.trim() === "1" ? true : power.trim() === "0" ? false : null,
      installed:
        ready &&
        existsSync(
          join(
            root,
            "node_modules/@node-llama-cpp/win-x64-vulkan/package.json",
          ),
        ),
      key: [name, driver, index, "v1"].join(":"),
    });
  }
  return async (force = false) => {
    if (force && pending) await pending;
    if (!force && last && Date.now() - last.at < 1450) return last;
    return (pending ??= probe().finally(() => {
      pending = null;
    }));
  };
}
