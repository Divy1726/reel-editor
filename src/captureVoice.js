import { rate } from "./voiceSample.js";
export function recordingError(e, tab) {
  if (e.name === "NotAllowedError" || e.name === "AbortError")
    return tab
      ? "Sharing cancelled or blocked. Choose a Chrome tab and enable Share tab audio."
      : "Microphone access was cancelled or blocked. Check site permissions.";
  if (e.name === "NotFoundError")
    return "No available input. Check your microphone or choose another tab.";
  if (e.name === "NotReadableError")
    return "Could not read the device. Close other apps using it and retry.";
  return e.message || "Recording failed. Please try again.";
}
export function captureVoice(tab, { onStart, onMeter, onDone, onError }) {
  let stream,
    ctx,
    worklet,
    source,
    timer,
    closed = false,
    stopping = false,
    count = 0;
  const pcm = new Float32Array(60 * rate);
  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    window.removeEventListener("pagehide", close);
    stream?.getTracks().forEach((t) => t.stop());
    source?.disconnect();
    worklet?.disconnect();
    worklet?.port.close();
    ctx?.close().catch(() => {});
  }
  function complete() {
    if (closed) return;
    close();
    onDone(pcm.slice(0, count));
  }
  function stop() {
    if (closed || stopping) return;
    if (!worklet) {
      close();
      onError("Recording ended before the input was ready.");
      return;
    }
    stopping = true;
    stream.getTracks().forEach((t) => t.stop());
    worklet.port.postMessage("stop");
    clearTimeout(timer);
    timer = setTimeout(complete, 500);
  }
  function fail(e) {
    if (closed) return;
    close();
    onError(recordingError(e, tab));
  }
  async function open() {
    const devices = navigator.mediaDevices;
    if (!devices?.[tab ? "getDisplayMedia" : "getUserMedia"])
      throw Error("Use desktop Chrome on localhost or HTTPS to record.");
    stream = await (tab
      ? devices.getDisplayMedia({
          video: { displaySurface: "browser" },
          audio: { suppressLocalAudioPlayback: false },
          selfBrowserSurface: "exclude",
          systemAudio: "exclude",
          surfaceSwitching: "exclude",
        })
      : devices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false,
          },
          video: false,
        }));
    if (closed) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const track = stream.getAudioTracks()[0];
    if (
      tab &&
      stream.getVideoTracks()[0]?.getSettings().displaySurface !== "browser"
    )
      throw Error("Choose a Chrome tab instead of a window or screen.");
    if (!track || track.readyState === "ended")
      throw Error(
        tab
          ? "No tab audio. Share again with Share tab audio enabled."
          : "No microphone audio available.",
      );
    for (const t of stream.getTracks())
      t.addEventListener("ended", stop, { once: true });
    ctx = new AudioContext({ sampleRate: rate });
    await Promise.all([
      ctx.resume(),
      ctx.audioWorklet.addModule(
        new URL("./voiceCapture.worklet.js", import.meta.url),
      ),
    ]);
    if (closed) return;
    source = ctx.createMediaStreamSource(new MediaStream([track]));
    worklet = new AudioWorkletNode(ctx, "voice-capture", {
      channelCount: 1,
      channelCountMode: "explicit",
      outputChannelCount: [1],
    });
    worklet.onprocessorerror = () =>
      fail(Error("Audio capture interrupted. Please try again."));
    worklet.port.onmessage = ({ data }) => {
      if (closed) return;
      if (data === null) {
        complete();
        return;
      }
      pcm.set(data, count);
      count += data.length;
      let level = 0;
      for (const x of data) level = Math.max(level, Math.abs(x));
      onMeter(count / rate, level);
    };
    source.connect(worklet).connect(ctx.destination);
    onStart();
    // The worklet enforces the 60-second PCM limit. Wall time may run
    // slightly ahead of the audio device clock. Only guard a stalled device.
    timer = setTimeout(stop, 65000);
  }
  window.addEventListener("pagehide", close);
  open().catch(fail);
  return { stop, close };
}
