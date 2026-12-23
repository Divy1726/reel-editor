import { StreamTarget, Muxer } from "mp4-muxer";
// The muxer seeks back to patch MP4 headers. Retain immutable browser blobs,
// so a long recording never needs a contiguous JS buffer at finalization.
export function movieWriter(options) {
  let bytes = new Blob();
  const target = new StreamTarget({
    chunked: true,
    chunkSize: 2 ** 20,
    onData(data, position) {
      if (position > bytes.size)
        throw Error("Unexpected gap while writing MP4.");
      bytes = new Blob(
        [
          bytes.slice(0, position),
          data,
          bytes.slice(position + data.byteLength),
        ],
        { type: "video/mp4" },
      );
    },
  });
  const mux = new Muxer({ ...options, target, fastStart: false });
  return {
    mux,
    finish() {
      mux.finalize();
      return bytes;
    },
  };
}
export async function videoSettings(
  { width, height, framerate, bitrate },
  preference,
) {
  const settings = {
    codec:
      framerate > 30 || Math.max(width, height) > 1920
        ? "avc1.4d4033"
        : "avc1.4d4028",
    width,
    height,
    framerate,
    bitrate,
  };
  const codec = globalThis.VideoEncoder;
  if (!codec) throw Error("Video encoding needs desktop Chrome or Edge.");
  for (const hardwareAcceleration of new Set([
    preference,
    "no-preference",
    "prefer-software",
  ])) {
    const config =
      hardwareAcceleration && hardwareAcceleration !== "no-preference"
        ? { ...settings, hardwareAcceleration }
        : settings;
    try {
      if ((await codec.isConfigSupported(config)).supported) return config;
    } catch {}
  }
  throw Error("H.264 is unavailable at this resolution. Try 720p at 30 fps.");
}
export async function soundSettings() {
  const settings = { numberOfChannels: 2, sampleRate: 48000, bitrate: 160000 };
  for (const codec of ["mp4a.40.2", "opus"]) {
    const config = { ...settings, codec };
    try {
      if ((await globalThis.AudioEncoder.isConfigSupported(config)).supported)
        return config;
    } catch {}
  }
  throw Error(
    "No compatible audio encoder. Use desktop Chrome or Edge with AAC audio support.",
  );
}
