const reliable = (g) =>
  !!g &&
  [g.free, g.temp, g.load].every(Number.isFinite) &&
  g.free >= 0 &&
  g.temp > 0 &&
  g.load >= 0 &&
  g.load <= 100;
export const modes = ["auto", "cpu", "gpu", "max"];
export function plan(hw, mode, task, threads, bench) {
  const heavy = task === "director" || task === "visual";
  const { gpu: g, ac, available } = hw;
  const low = ac === false || available < 4096;
  const hot = g?.temp >= 82;
  const budget = Math.min(
    threads,
    Math.max(1, hw.cores - 1),
    low || hot ? 2 : mode === "max" ? 8 : 4,
  );
  const cpu = (reason) => ({ layers: 0, threads: budget, reason });
  if (mode === "cpu") return cpu("CPU Only");
  if (!heavy) return cpu("CPU analysis");
  if (!hw.installed || hw.index == null || !g)
    return cpu("GPU runtime or compatible adapter unavailable");
  if (low) return cpu(ac === false ? "On battery" : "Low system memory");
  if (!reliable(g)) return cpu("GPU telemetry unavailable");
  if (hot) return cpu("GPU cooling down");
  if (mode === "auto" && g.load >= 85) return cpu("GPU busy");
  if (
    mode === "auto" &&
    task === "director" &&
    bench?.key === hw.key &&
    !bench.useGPU
  )
    return cpu("CPU won calibration");
  // Leave space for display, decoder, KV cache, and compute buffers.
  const reserve = mode === "max" ? 1050 : 1250;
  const layers = Math.min(
    task === "visual" ? 28 : 36,
    Math.floor((g.free - reserve) / (task === "director" ? 70 : 57)),
  );
  if (layers < 10) return cpu("Low free VRAM");
  return {
    layers,
    threads: Math.min(budget, mode === "max" ? 4 : 3),
    reason: layers < 36 ? "Partial GPU offload" : "GPU offload",
  };
}
export const canOverlap = (hw, mode) =>
  mode !== "cpu" &&
  hw.ac === true &&
  hw.available > 6000 &&
  hw.cores >= 4 &&
  reliable(hw.gpu) &&
  Number.isFinite(hw.cpu) &&
  hw.gpu.free >= 1200 &&
  hw.gpu.load < 85 &&
  hw.gpu.temp < 80 &&
  (mode === "max" || hw.cpu < 92);
export const shouldStop = (hw) =>
  hw.gpu?.temp >= 86 ||
  hw.gpu?.free < 160 ||
  hw.available < 1800 ||
  hw.ac === false;
