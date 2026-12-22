import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

// One isolated job for a hook, submitted through the normal cancellable CPU queue.
// Only mono 24 kHz int16 is accepted. Construct the WAV header here.
export function mouthJob(root, body, threads) {
  const separator = body.indexOf(10);
  const samples = body.subarray(separator + 1);
  if (
    separator < 1 ||
    separator > 48000 ||
    samples.length < 960 ||
    samples.length % 2 ||
    samples.length > 28800000
  )
    throw Error("Invalid speech buffer");
  const text = JSON.parse(body.subarray(0, separator).toString("utf8"));
  if (typeof text !== "string" || text.length > 12000)
    throw Error("Invalid transcript");
  const dir = mkdtempSync(join(tmpdir(), "forge-lips-"));
  const clean = () =>
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  const source = join(dir, "voice.wav"),
    script = join(dir, "words.txt");
  try {
    const header = Buffer.alloc(44);
    header.write("RIFF");
    header.writeUInt32LE(samples.length + 36, 4);
    header.write("WAVEfmt ", 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(24000, 24);
    header.writeUInt32LE(48000, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write("data", 36);
    header.writeUInt32LE(samples.length, 40);
    writeFileSync(source, Buffer.concat([header, samples]));
    writeFileSync(script, text);
    return {
      command: join(root, "rhubarb", "rhubarb.exe"),
      args: [
        "-o",
        join(dir, "mouth.json"),
        "--threads",
        String(Math.min(4, threads)),
        "--dialogFile",
        script,
        "-f",
        "json",
        source,
      ],
      clean,
      parse() {
        const cues = JSON.parse(
          readFileSync(join(dir, "mouth.json"), "utf8"),
        ).mouthCues;
        if (!Array.isArray(cues) || !cues.length)
          throw Error("Missing mouth data");
        return {
          cues: cues.map(({ start, end, value }) => [start, end, value]),
        };
      },
    };
  } catch (e) {
    clean();
    throw e;
  }
}
