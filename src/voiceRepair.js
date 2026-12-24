import { store, cache, prepare } from "./media.js";
import { id } from "./model.js";
import { alignRetake, retimeCaption } from "./retakeCues.js";
import { localRequest } from "./director.js";
import { speak, timeStory } from "./narration.js";
import { hasTYP } from "./typSpeech.js";
import { typReference, matchSpelling } from "./typReference.js";
import { shapeSpeech } from "./delivery.js";
import {
  rate,
  projectTakes,
  voiceTargets,
  readingFor,
  slotPCM,
} from "./reviewVoice.js";

// One review batch can contain several independent takes. Never write a
// replacement to IndexedDB until the user accepts the selected edits.
export async function recordChanges(p, notes, settings, signal, stage, retry) {
  const asset = p.assets.find((a) => a.id === p.voice);
  const takes = projectTakes(p, asset);
  const draft = (await store("script-draft-v1")) || {};
  const voices = draft.voices || [];
  const matchingDraft = draft.script?.trim() === p.script?.trim();
  const brandTakes = new Map();
  const claimed = new Set(),
    changes = [];
  for (const n of notes) {
    const item = { ...n, id: id(), source: "Voice", ops: [], targets: [] };
    const proposals = [];
    changes.push(proposals);
    try {
      if (
        asset?.mixed ||
        (asset?.name === "Imported narration.wav" &&
          matchingDraft &&
          draft.mixed)
      )
        throw Error(
          "This recording includes a full mix. Use an isolated narration track to keep the music and effects.",
        );
      if (!takes.length)
        throw Error(
          "No timed Turbo narration found. For a recording, replace the source in Create or use Script to Reel with a voice profile.",
        );
      if (n.scope === "Remember in profile")
        throw Error(
          "Choose a scene or reel for a voice retake. Save future spellings under Settings → Pronunciation rules.",
        );
      const targets = voiceTargets(p, n, takes);
      if (!targets.length)
        throw Error("Select a time with a complete spoken line.");
      if (
        targets.length > 1 &&
        (n.reading?.trim() ||
          /(?:say|speak|read)(?: instead)?\s*:/i.test(n.request))
      )
        throw Error(
          "A custom reading replaces a single line. Choose This scene only.",
        );
      for (const [index, t] of targets.entries()) {
        // The note points to the user's frame. The patch owns the audio bounds.
        const proposal = {
          ...item,
          id: id(),
          at: targets.length === 1 ? n.at : t.at,
        };
        proposals.push(proposal);
        try {
          if (claimed.has(t.index))
            throw Error(
              "This line is already in the batch. Combine the notes for this take.",
            );
          if (n.end != null && (t.at < n.at - 0.001 || t.until > n.end + 0.001))
            throw Error(
              "This take crosses the marked range. Select the complete line to change its delivery.",
            );
          const delivery = n.voiceMood
            ? { ...t.delivery, style: n.voiceMood }
            : t.delivery;
          const current =
            matchingDraft &&
            !draft.track &&
            asset.name === "Turbo narration.wav";
          const profile =
            n.voiceChoice ||
            t.voice ||
            (current &&
              (draft.readings?.[t.first]?.voice || draft.map?.[t.who]));
          const reference = voices.find((v) => v.id === profile);
          const source =
            targets.length === 1 &&
            /\b(?:reuse|copy|match) (?:the )?(?:previous|earlier|first)\b/i.test(
              n.request,
            ) &&
            typReference(takes, t, n, retry);
          let matched;
          if (source && !asset.mixed) {
            stage("Matching T Y P to the earlier narration");
            try {
              matched = await matchSpelling(
                await store(asset.id),
                source,
                t,
                signal,
                settings,
                localRequest,
              );
            } catch (e) {
              signal.throwIfAborted();
              console.warn(
                "Could not isolate the previous spelling",
                e.message,
              );
            }
          }
          if (
            !matched &&
            (!profile ||
              (profile !== "default" &&
                (!reference?.pcm?.length ||
                  (!n.voiceChoice &&
                    t.version != null &&
                    reference.version !== t.version))))
          )
            throw Error(
              "The original voice profile cannot be confirmed. Edit this note and choose a retake voice.",
            );
          const parts = matched
            ? [{ text: "T Y P", original: t.text, pause: 0 }]
            : readingFor(t, n, matchingDraft ? draft : {}, retry);
          if (parts.some((x) => !x.text.trim() || x.text.length > 300))
            throw Error("Use a spoken reading of 1–300 characters per phrase.");
          signal.throwIfAborted();
          stage(
            "Re-recording " +
              t.who +
              " · line " +
              (t.first + 1) +
              " · " +
              (index + 1) +
              " of " +
              targets.length,
          );
          const originalSpeed = t.speed || (current && draft.speed) || 1;
          const speed = /too slow|speed up|faster/i.test(n.request)
            ? Math.min(1.25, originalSpeed * 1.1)
            : /too fast|slow down|slower/i.test(n.request)
              ? Math.max(0.75, originalSpeed * 0.9)
              : originalSpeed;
          const request = parts.map((part) => ({
            text: part.text,
            delivery,
            voice: profile,
            speed,
            retry,
          }));
          const pcm = matched
            ? [matched]
            : await speak(request, voices, signal, settings, brandTakes);
          signal.throwIfAborted();
          const next = {
            ...t,
            delivery,
            parts,
            voice: profile,
            version: matched ? t.version : reference?.version,
            legacy: false,
            typTempo: undefined,
            typFlow:
              !matched && parts.some((part) => hasTYP(part.text))
                ? 1
                : undefined,
            speed,
          };
          const samples = slotPCM(
            next,
            matched
              ? pcm
              : pcm.map((data, i) =>
                  hasTYP(parts[i].text) ? data : shapeSpeech(data, delivery),
                ),
          );
          const linked = p.clips.filter(
            (c) => c.start < next.until && c.end > next.at,
          );
          const lips =
            next.who !== "Narrator" && linked.some((c) => c.track === "visual");
          const caption = linked.some(
            (c) =>
              c.track === "text" &&
              !c.synthetic &&
              !c.locked &&
              c.scriptIndex === next.first &&
              next.first === next.last,
          );
          // Plain audio edits have no mouth or word-clock consumers.
          next.alignment =
            lips || caption
              ? await alignRetake(
                  next,
                  samples,
                  signal,
                  settings,
                  stage,
                  timeStory,
                  lips ? localRequest : null,
                )
              : null;
          claimed.add(t.index);
          Object.assign(proposal, {
            ops: ["retake"],
            targets: [t.index],
            patches: [
              {
                take: next,
                samples,
                name:
                  reference?.name ||
                  (matched ? "Original narrator" : "Turbo original"),
                matchedAt: matched ? source.start + t.at - t.start : undefined,
              },
            ],
          });
        } catch (e) {
          signal.throwIfAborted();
          proposal.reason = e.message;
        }
      }
    } catch (e) {
      signal.throwIfAborted();
      proposals.push({ ...item, reason: e.message });
    }
  }
  return changes;
}

// Use exact PCM byte ranges of the app's own 24 kHz mono WAV. Do not
// resample the untargeted speech, change the reel length, or touch the video.
export async function voicePreview(p, edits) {
  const asset = p.assets.find((a) => a.id === p.voice);
  const original = await store(asset.id);
  const takes = projectTakes(p, asset);
  const header =
    original && new DataView(await original.slice(0, 44).arrayBuffer());
  if (
    !header ||
    header.byteLength !== 44 ||
    header.getUint32(0) !== 0x52494646 ||
    header.getUint16(20, true) !== 1 ||
    header.getUint16(22, true) !== 1 ||
    header.getUint32(24, true) !== rate ||
    header.getUint16(34, true) !== 16 ||
    header.getUint32(36) !== 0x64617461 ||
    header.getUint32(40, true) + 44 !== original.size
  )
    throw Error(
      "The original narration WAV is unavailable or has a different format.",
    );
  let cursor = 0;
  const chunks = [],
    updated = [...takes];
  const patches = edits
    .flatMap((e) => e.patches || [])
    .sort((a, b) => a.take.start - b.take.start);
  for (const { take, samples } of patches) {
    const { index, at, until, ...meta } = take;
    const start = 44 + 2 * Math.round(take.start * rate);
    const end = start + samples.byteLength;
    if (start < cursor || end > original.size)
      throw Error(
        "Overlapping or out-of-bounds voice edits. Check the selected lines.",
      );
    chunks.push(original.slice(cursor, start), samples);
    cursor = end;
    updated[index] = { ...meta, retaken: true };
  }
  chunks.push(original.slice(cursor));
  const file = new File(chunks, asset.name, { type: "audio/wav" });
  const next = { ...asset, id: id(), takes: updated, retaken: true };
  await prepare(next, file);
  return {
    next,
    changes: patches.map(({ take }) => take),
    file,
    dispose() {
      cache.delete(next.id);
    },
  };
}

export function adoptVoice(p, prepared) {
  if (!prepared) return p;
  const { next } = prepared;
  const clips = p.clips.map((c) =>
    c.track === "voice" && c.asset === p.voice
      ? { ...c, asset: next.id }
      : retimeCaption(c, prepared.changes),
  );
  const assets = p.assets.filter(
    (a) => a.id !== p.voice || clips.some((c) => c.asset === a.id),
  );
  return { ...p, voice: next.id, assets: [...assets, next], clips };
}
