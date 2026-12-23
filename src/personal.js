import { audio, store } from "./media.js";
import { wav } from "./narration.js";

let list;
export function personalFiles() {
  return (list ??= fetch("/personal-library/")
    .then((r) => r.json())
    .then((x) => (Array.isArray(x) ? x : []))
    .catch(() => []));
}
export async function localFile(name) {
  const response = await fetch("/personal-library/" + encodeURIComponent(name));
  if (!response.ok) throw Error("Missing personal file: " + name);
  const blob = await response.blob();
  return new File([blob], name, { type: blob.type });
}
export const defaults = {
  Confirm: "interface-sounds--confirmation_001.ogg",
  Error: "interface-sounds--error_001.ogg",
  Switch: "interface-sounds--switch_001.ogg",
  Impact: "impact-sounds--impactPunch_heavy_001.ogg",
  Hit: "impact-sounds--impactPunch_medium_001.ogg",
  Snap: "interface-sounds--click_001.ogg",
  Cup: "impact-sounds--impactPlate_light_001.ogg",
  Ice: "impact-sounds--impactGlass_light_001.ogg",
  Paper: "casino-audio--card-slide-1.ogg",
  Whip: "rpg-audio--knifeSlice.ogg",
  "Keys jingle": "rpg-audio--handleCoins.ogg",
  Servo: "sci-fi-sounds--computerNoise_001.ogg",
  Chime: "digital-audio--threeTone1.ogg",
};
const key = "personal-cues-v1";
export const preferences = async () =>
  (await store(key)) ?? { enabled: true, picks: {} };
export const savePreferences = (p) => store(key, p);
export async function normalizeSample(file) {
  if (!file.size || file.size > 4 * 1024 * 1024)
    throw Error("Choose an audio effect up to 4 MB.");
  const buffer = await audio.decodeAudioData(await file.arrayBuffer());
  if (buffer.duration > 12) throw Error("Choose an effect up to 12 seconds.");
  const ctx = new OfflineAudioContext(
    1,
    Math.ceil(buffer.duration * 24000),
    24000,
  );
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  const data = (await ctx.startRendering()).getChannelData(0);
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  if (!(peak > 0.0001)) throw Error("This sample is silent.");
  const pcm = Int16Array.from(
    data,
    (v, i) =>
      ((v * 6500) / peak) * Math.min(1, i / 24, (data.length - i - 1) / 144),
  );
  return new File([wav(pcm)], file.name.replace(/\.[^.]+$/, "") + ".wav", {
    type: "audio/wav",
  });
}
// Freeze just the requested cues into normal project assets at generation.
// No lookup of mutable library settings when opening or exporting an old reel.
export async function loadCues(shots, signal) {
  const pref = await preferences();
  const result = new Map();
  if (!pref.enabled) return result;
  const files = await personalFiles();
  for (const sound of new Set(shots.map((s) => s.sound))) {
    signal?.throwIfAborted();
    if (!sound || sound === "None") continue;
    const pick = pref.picks[sound] ?? defaults[sound];
    if (!pick) continue;
    if (pick instanceof File) result.set(sound, pick);
    else if (files.includes(pick))
      result.set(sound, await normalizeSample(await localFile(pick)));
    else if (pref.picks[sound])
      throw Error(
        "Missing " + sound + " sample. Choose a replacement in Settings.",
      );
  }
  return result;
}
export async function previewCues(shots) {
  const buffers = new Map();
  for (const [cue, file] of await loadCues(shots))
    buffers.set(cue, await audio.decodeAudioData(await file.arrayBuffer()));
  return buffers;
}
