// A local silent cutaway is the boundary to any third-party renderer.
// No remote URLs, prompts, scripts, additional audio tracks or model processes.
async function open(file, signal) {
  if (!(file instanceof Blob) || !file.size || file.size > 64 * 1024 ** 2)
    throw Error("Choose a local MP4 or WebM up to 64 MB.");
  const { Input, BlobSource, MP4, WEBM, CanvasSink } =
    await import("mediabunny");
  signal.throwIfAborted();
  const input = new Input({
    formats: [MP4, WEBM],
    source: new BlobSource(file),
  });
  const close = () => {
    signal.removeEventListener("abort", close);
    input.dispose();
  };
  signal.addEventListener("abort", close, { once: true });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode()))
      throw Error("Choose a video this browser can decode.");
    const [w, h, first, end] = await Promise.all([
      track.getDisplayWidth(),
      track.getDisplayHeight(),
      track.getFirstTimestamp(),
      track.computeDuration(),
    ]);
    if (!(
      w > 0 &&
      h > 0 &&
      Math.max(w, h) <= 1920 &&
      w * h <= 1920 * 1080 &&
      end > first &&
      Number.isFinite(end - first)
    ))
      throw Error("Use a clip up to 1080p with a valid duration.");
    return {
      close,
      first,
      end,
      sink: (width, height) =>
        new CanvasSink(track, { width, height, fit: "cover", poolSize: 2 }),
    };
  } catch (e) {
    close();
    signal.throwIfAborted();
    throw e;
  }
}
export function checkLength(duration, span) {
  if (!(duration + 0.001 >= span))
    throw Error(
      "This range needs " +
        span.toFixed(2) +
        "s. Choose a longer clip or shorten the range.",
    );
}
export async function inspectClip(file, span, signal) {
  const reader = await open(file, signal);
  try {
    const duration = reader.end - reader.first;
    checkLength(duration, span);
    if (!(await reader.sink(120, 120).getCanvas(reader.first)))
      throw Error("Could not decode the first frame.");
    signal.throwIfAborted();
    return { file, duration };
  } finally {
    reader.close();
  }
}
export async function clipFrames(s, times, width, height, signal) {
  const reader = await open(s.insert.file, signal);
  try {
    const offset = s.insertOffset || 0;
    checkLength(reader.end - reader.first, offset + s.end - s.start);
    const pts = times.map((at) =>
      Math.min(
        reader.end - 0.000001,
        reader.first + offset + Math.max(0, at - s.start),
      ),
    );
    const frames = reader.sink(width, height).canvasesAtTimestamps(pts);
    return {
      close: () => {
        frames.return().catch(() => {});
        reader.close();
      },
      async next() {
        signal.throwIfAborted();
        const { value } = await frames.next();
        signal.throwIfAborted();
        if (!value)
          throw Error("Missing clip frame. Check the selected range.");
        return value.canvas;
      },
    };
  } catch (e) {
    reader.close();
    throw e;
  }
}
