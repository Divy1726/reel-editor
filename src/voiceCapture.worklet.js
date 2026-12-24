// Mono PCM only. No microphone monitoring or screen frames. The sample cap
// runs on the audio thread even if the tab's UI timers are throttled.
class VoiceCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.remaining = sampleRate * 60;
    this.chunk = new Float32Array(Math.round(sampleRate / 20));
    this.n = 0;
    this.port.onmessage = () => this.finish();
  }
  flush() {
    if (!this.n) return;
    const pcm = this.chunk.slice(0, this.n);
    this.port.postMessage(pcm, [pcm.buffer]);
    this.n = 0;
  }
  finish() {
    if (this.done) return;
    this.done = true;
    this.flush();
    this.port.postMessage(null);
  }
  process(inputs) {
    if (this.done) return false;
    const input = inputs[0][0];
    if (!input) return true;
    let i = 0;
    while (i < input.length && this.remaining) {
      const size = Math.min(
        this.chunk.length - this.n,
        input.length - i,
        this.remaining,
      );
      this.chunk.set(input.subarray(i, i + size), this.n);
      this.n += size;
      this.remaining -= size;
      i += size;
      if (this.n === this.chunk.length) this.flush();
    }
    if (!this.remaining) this.finish();
    return !this.done;
  }
}
registerProcessor("voice-capture", VoiceCapture);
