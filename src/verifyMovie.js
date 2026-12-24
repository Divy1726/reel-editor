// Compare the muxed audio against the mastered mix, including intentional pauses.
export function peaks(buffer, result = [], start = 0) {
  const rate = buffer.sampleRate;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const samples = buffer.getChannelData(ch);
    for (let i = 0; i < samples.length; i += 4) {
      const k = Math.floor((start + i / rate) * 4);
      if (k < 0) continue;
      result[k] = Math.max(result[k] || 0, Math.abs(samples[i]));
    }
  }
  return result;
}
export function verifyPeaks(expected, actual) {
  let lost = 0;
  for (let k = 0; k < expected.length; k++) {
    const peak = Math.max(
      actual[k - 1] || 0,
      actual[k] || 0,
      actual[k + 1] || 0,
    );
    if (expected[k] > 0.003 && peak < 0.0001) lost++;
    else lost = 0;
    if (lost >= 2)
      throw Error(
        "Audio dropped out near " +
          ((k - 1) / 4).toFixed(2) +
          "s. Retry export.",
      );
  }
  if (expected.some((v) => v > 0.001) && !actual.some((v) => v > 0.0001))
    throw Error("The encoded soundtrack is silent. Retry export.");
}
export function expectedSpeech(voices, cache) {
  return voices.some((c) => {
    const b = cache.get(c.asset).buffer;
    for (let ch = 0; ch < b.numberOfChannels; ch++) {
      const f = b.getChannelData(ch),
        start = Math.round((c.offset || 0) * b.sampleRate);
      for (
        let i = start;
        i < Math.min(f.length, start + (c.end - c.start) * b.sampleRate);
        i += 32
      ) {
        if (Math.abs(f[i]) * c.volume < 0.003) continue;
        const t = (i - start) / b.sampleRate;
        if (
          (c.reviewLevels?.findLast((r) => r.from <= t && t < r.to)?.factor ??
            1) > 0.01
        )
          return true;
      }
    }
    return false;
  });
}
export async function verifyMovie(
  blob,
  width,
  height,
  seconds,
  fps,
  expected,
  signal,
) {
  const { Input, BlobSource, MP4, CanvasSink, AudioBufferSink } =
    await import("mediabunny");
  signal.throwIfAborted();
  const input = new Input({ formats: [MP4], source: new BlobSource(blob) });
  try {
    const video = await input.getPrimaryVideoTrack();
    const duration = video && (await video.computeDuration());
    if (
      !video ||
      !Number.isFinite(duration) ||
      (await video.getDisplayWidth()) !== width ||
      (await video.getDisplayHeight()) !== height ||
      Math.abs(duration - seconds) > 2 / fps
    )
      throw Error("Missing or incomplete video. Retry export.");
    const sink = new CanvasSink(video, { width: 96 });
    for (const t of [0, seconds * 0.5, Math.max(0, seconds - 1 / fps)]) {
      signal.throwIfAborted();
      if (!(await sink.getCanvas(t)))
        throw Error("Could not decode video near " + t.toFixed(2) + "s.");
    }
    if (expected) {
      const audio = await input.getPrimaryAudioTrack();
      const length = audio && (await audio.computeDuration());
      if (
        !audio ||
        !Number.isFinite(length) ||
        Math.abs(length - seconds) > 0.18
      )
        throw Error("Missing or incomplete soundtrack. Retry export.");
      const actual = [];
      for await (const item of new AudioBufferSink(audio).buffers()) {
        signal.throwIfAborted();
        peaks(item.buffer, actual, item.timestamp);
      }
      if (!actual.length) throw Error("No decodable audio samples.");
      verifyPeaks(expected, actual);
    }
    return blob;
  } finally {
    input.dispose();
  }
}
