// Preserve every original encoded frame and double its presentation duration.
import {
  Input,
  MP4,
  BufferSource,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Output,
  BufferTarget,
  Mp4OutputFormat,
} from "mediabunny";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
for (const actor of ["rachel", "brian"]) {
  const dir = ".local/refine/" + actor + "/";
  const input = new Input({
    formats: [MP4],
    source: new BufferSource(readFileSync(dir + "after.mp4")),
  });
  try {
    const track = await input.getPrimaryVideoTrack(),
      sink = new EncodedPacketSink(track);
    const out = new Output({
      format: new Mp4OutputFormat(),
      target: new BufferTarget(),
    });
    const source = new EncodedVideoPacketSource("avc");
    out.addVideoTrack(source, { frameRate: 15 });
    await out.start();
    let frames = 0;
    const decoderConfig = await track.getDecoderConfig();
    for await (const p of sink.packets()) {
      await source.add(
        p.clone({ timestamp: p.timestamp * 2, duration: p.duration * 2 }),
        frames === 0 ? { decoderConfig } : undefined,
      );
      frames++;
    }
    await out.finalize();
    assert.equal(frames, JSON.parse(readFileSync(dir + "after.json")).tick);
    writeFileSync(dir + "slow.mp4", new Uint8Array(out.target.buffer));
    console.log(actor, frames);
  } finally {
    input.dispose();
  }
}
