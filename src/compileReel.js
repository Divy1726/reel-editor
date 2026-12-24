import { accentSounds } from "./performance/cameraEdit.js";
import { captureSource } from "./directorSource.js";
import { loadCues } from "./personal.js";
import { empty } from "./model.js";
import { cache, prepare, store, importFile } from "./media.js";
import { wav } from "./narration.js";
import { rememberTranscript } from "./director.js";
import { renderHook } from "./hookMovie.js";
import { combineReports } from "./shotRecipe.js";
import { expandShots } from "./productionPlan.js";

// A cancelled render never adopts partially imported media into the editor.
export async function compileReel({
  draft: d,
  result,
  cast,
  studio,
  signal,
  progress,
  build,
  encoded,
  background = false,
}) {
  const { story, recording: r, analysis } = result;
  const shots = d.mode === "Upload" ? [] : accentSounds(expandShots(d.shots), d);
  const duration = result.duration;
  const pending = [];
  async function ingest(file) {
    signal.throwIfAborted();
    const item = await importFile(file);
    pending.push(item);
    return item;
  }
  async function discard() {
    for (const item of pending.splice(0)) {
      const asset = cache.get(item.id);
      if (asset?.url) URL.revokeObjectURL(asset.url);
      cache.delete(item.id);
      if (item.directorKey) await store(item.directorKey, null).catch(() => {});
      await store(item.id, null).catch(() => {});
    }
  }
  try {
    const cues =
      d.sfx && shots.length && !(d.track && d.mixed)
        ? await loadCues(shots, signal)
        : new Map();
    let hook = d.upload,
      reports;
    if (d.mode === "Upload") await prepare(hook);
    else {
      const movie = background
        ? await (
            await import("./renderClient.js")
          ).backgroundHook(shots, cast, r.pcm, d, signal, progress)
        : await renderHook(shots, cast, r.pcm, d, signal, progress, encoded);
      hook = await ingest(movie);
      hook.directorKey = "director:" + hook.id;
      progress("Saving editable scene data");
      await store(hook.directorKey, captureSource(d, cast, shots, r.pcm));
      reports = combineReports(d.shots, shots, movie.shotReports || []);
    }
    signal.throwIfAborted();
    progress("Composing captions and sound");
    const voice = await ingest(
      d.track
        ? new File([wav(r.pcm)], "Imported narration.wav", {
            type: "audio/wav",
          })
        : wav(r.pcm),
    );
    // Persist timing and profile IDs with the WAV, never the voice samples.
    if (!d.track && r.takes) voice.takes = r.takes;
    rememberTranscript(
      cache.get(voice.id).buffer,
      r.transcript,
      studio.settings,
    );
    const mixed = d.track && d.mixed;
    if (mixed) voice.mixed = true;
    signal.throwIfAborted();
    const samples = new Map();
    for (const [name, file] of cues) samples.set(name, await ingest(file));
    const project = {
      ...empty(),
      name: story.lines[0].text.slice(0, 47),
      script: d.script,
      ratio: d.ratio,
      voice: voice.id,
      assets: [hook, voice, ...samples.values()],
      hook: hook.id,
      hookEnd: duration,
      hookCaptions: d.captions,
      bed: !mixed && d.bed,
      effectsEnabled: !mixed && d.sfx,
      ending: d.ending,
      anchors: { ...r.starts },
      sceneAsset: hook.id,
      generatedHookFps: d.mode === "Upload" ? undefined : 30,
      storyBrief: d.brief?.trim() || undefined,
      storyTone: analysis.plan.tone,
      voiceChecks: r.speechReview,
      pinLabels: analysis.plan.staging?.pins,
      sceneSounds: shots.map(
        ({
          start,
          end,
          sound,
          soundLevel,ambienceLevel,soundPan,
          quietFrom,
          soundAt,
          action,
          pace,
          speechEnd,
          place,
          weather,
          party,
          laughter,
          lift,
          holdReaction,
          timing,
          performance,
          crowd,
        }) => ({
          party,
          laughter,
          lift,
          holdReaction,
          musicCut: timing?.musicCut,
          stamp: timing?.stamp,
          soundLevel,ambienceLevel,soundPan,
          quietFrom,
          soundAt: soundAt ?? (performance?.kind === "stop" ? 0.61 : undefined),
          place,
          weather,
          crowd,
          ambience: d.ambience ? "Auto" : "Off",
          pace,
          speechEnd,
          start,
          end,
          sound,
          sampleId: samples.get(sound)?.id,
          action,
        }),
      ),
    };
    const publish = await build(
      project,
      { ...studio, active: d.profile },
      signal,
      progress,
    );
    signal.throwIfAborted();
    return { publish, discard, reports };
  } catch (e) {
    await discard();
    throw e;
  }
}
