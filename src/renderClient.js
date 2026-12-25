import { pack } from "./jobPacket.js";
import { playbackAssets, store } from "./media.js";
import { performanceMode } from "./performance.js";

export async function jobRequest(path = "", body, signal, headers = {}) {
  const r = await fetch("/__forge/jobs" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "X-ReelForge": "local",
      "X-Forge-Mode": performanceMode(),
      ...headers,
    },
    body,
    signal,
  });
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).error ||
        "Background worker unavailable. Restart ReelForge.",
    );
  if (path.endsWith("/output")) return r.blob();
  return r.json();
}
export async function enqueueExport(p, res, fps, signal) {
  const assets = Object.create(null);
  for (const a of playbackAssets(p)) {
    if (a.builtin) continue;
    const file = await store(a.id);
    if (!file) throw Error("Missing media: " + a.name);
    assets[a.id] = file;
  }
  return jobRequest("/export", pack({ p, res, fps, assets }), signal, {
    "X-Render-Name": encodeURIComponent(p.name || "Reel"),
  });
}
export async function backgroundHook(shots, cast, pcm, d, signal, stage) {
  const { quality, ratio, look, marks, wardrobe, brief, environments } = d;
  stage("Saving opening for background rendering");
  const packet = pack({
    rendererVersion: ["M2D", "Ink", "Toon"].includes(look) ? 21 : d.performanceLayer ? 18 : 16,
    shots,
    cast,
    pcm,
    d: {
      quality,
      prints: d.prints,
      fits: d.fits,
      cast: d.cast,
      ratio,
      look,
      lipLeadMs: d.lipLeadMs,
      drawnSet: d.drawnSet,
      performanceLayer: d.performanceLayer,
      actingStrength: d.actingStrength,
      marks,
      wardrobe,
      script: d.script,
      brief,
      environments,
      shots: d.shots,
      analysis: { plan: d.analysis?.plan },
    },
  });
  const key = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await packet.arrayBuffer()),
    ),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  const list = await jobRequest("", null, signal);
  let j = list.jobs.find(
    (x) => x.key === key && ["running", "queued", "complete"].includes(x.state),
  );
  if (!j)
    j = await jobRequest("/hook", packet, signal, {
      "X-Render-Key": key,
      "X-Render-Name": encodeURIComponent(
        shots[0].text?.slice(0, 50) || "Opening",
      ),
    });
  const path = "/" + j.id;
  const cancel = () => jobRequest(path + "/cancel", "1").catch(() => {});
  signal.addEventListener("abort", cancel, { once: true });
  try {
    while (["running", "queued"].includes(j.state)) {
      signal.throwIfAborted();
      stage(j.state === "queued" ? "Background render queued" : j.note);
      await new Promise((r) => setTimeout(r, 700));
      j = await jobRequest(path, null, signal);
    }
    if (j.state !== "complete") throw Error(j.note);
    const file = new File(
      [await jobRequest(path + "/output", null, signal)],
      look === "Toon" || look === "M2D" ? "Cartoon opening.mp4" : "Clay opening.mp4",
      { type: "video/mp4" },
    );
    file.shotReports = await jobRequest(path + "/reports", null, signal);
    return file;
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}
