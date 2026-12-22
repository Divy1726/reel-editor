import { pack, unpack } from "./jobPacket.js";
import { prepare, playbackAssets } from "./media.js";
import { renderMP4 } from "./render.js";
import { renderHook } from "./hookMovie.js";
import { choosePerformance } from "./performance.js";

export async function runRender(job) {
  const signal = new AbortController().signal;
  const api = async (path, body) => {
    const response = await fetch("/__forge/jobs/" + job.id + "/" + path, {
      method: body ? "POST" : "GET",
      headers: { "X-ReelForge": "local", "X-Render-Token": job.token },
      body,
    });
    if (!response.ok) throw Error("Worker storage error " + response.status);
    return response;
  };
  const gl = document.createElement("canvas").getContext("webgl2");
  const ext = gl?.getExtension("WEBGL_debug_renderer_info");
  const renderer = ext
    ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    : "Default graphics";
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  await window.reportRender(0, "Preparing media", renderer);
  const snapshot = await unpack(await (await api("input")).blob());
  const checkpoints = {
    software: job.policy !== "Accelerated",
    async read(n) {
      if (job.checkpoint == null || n > job.checkpoint) return;
      const r = await api("chunk-" + n);
      if (r.status === 204) return;
      const item = await unpack(await r.blob());
      item.chunks = item.chunks.map(([init, meta]) => [
        new EncodedVideoChunk(init),
        meta,
      ]);
      return item;
    },
    async write(n, item) {
      const chunks = item.chunks.map(([chunk, meta]) => {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        return [
          {
            type: chunk.type,
            timestamp: chunk.timestamp,
            duration: chunk.duration,
            data,
          },
          meta,
        ];
      });
      await api("chunk-" + n, pack({ ...item, chunks }));
    },
  };
  choosePerformance(job.policy === "Accelerated" ? "auto" : "cpu");
  await Promise.all(
    [
      '400 80px "Bebas Neue"',
      "400 80px Anton",
      "600 80px Oswald",
      '800 80px "Inter Variable"',
    ].map((f) => document.fonts.load(f)),
  );
  let last = -1;
  function update(percent, note) {
    if (percent !== last) {
      last = percent;
      void window.reportRender(percent, note);
    }
  }
  let file;
  if (job.type === "hook") {
    const { shots, cast, pcm, d } = snapshot;
    file = await renderHook(
      shots,
      cast,
      pcm,
      d,
      signal,
      (note) => update(Number(note.match(/(\d+)%/)?.[1] || 0), note),
      null,
      null,
      checkpoints,
    );
    await api("reports", JSON.stringify(file.shotReports));
  } else {
    const { p, assets, res, fps } = snapshot;
    for (const a of playbackAssets(p)) {
      if (a.url && !a.url.startsWith("/"))
        throw Error("External asset unavailable");
      await prepare(a, assets[a.id]);
    }
    file = await renderMP4(
      p,
      res,
      fps,
      (f) => update(Math.floor(f * 100), "Encoding MP4"),
      signal,
      checkpoints,
    );
  }
  await api("output", file);
}
