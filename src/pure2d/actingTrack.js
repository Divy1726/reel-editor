import { pure2dFrame } from "./index.js";
import { PRESETS, PRESET_NAMES, samplePresetAt } from "./presets.js";
const clamp = (v, n) => Math.max(-n, Math.min(n, v));
export function actingTrack(s, c, adult) {
  const tag = s.direction?.match(/(?:^|\|)\s*motion\s*:\s*([a-z0-9]+)/i)?.[1];
  const name = PRESET_NAMES.find((n) => n.toLowerCase() === tag?.toLowerCase());
  const preset = PRESETS[name],
    duration = Math.max(0.01, s.end - s.start || 3);
  const stress =
    (s.directorBeat?.stress ?? s.score?.stress ?? (s.start || 0) + 0.35) -
    (s.start || 0);
  const dur = preset && Math.min(preset.dur, duration);
  const at =
    preset?.category === "exit"
      ? duration - dur
      : preset?.category === "reaction"
        ? Math.min(duration - dur, Math.max(0, stress - dur * 0.22))
        : 0;
  const character = adult ? { ...c, portrait: true } : c;
  const listening =
    s.offscreen ||
    s.who === "Narrator" ||
    s.action === "Listen" ||
    s.passive || (s.who && s.who !== (s.side || s.actor));
  return (t, level, p, f) => {
    const amp = listening ? 0 : Math.max(0, Math.min(1, level || 0));
    const {
      face,
      cloth,
      voice,
      locomotion: l,
      emotion,
      contact,
    } = pure2dFrame(s, t, {
      character,
      envelope: !listening && s.take?.frames?.length ? s.take.frames : [{ at: (s.start || 0) + t, amp, pitch: 0 }],
    });
    const a = (p.motion = preset
      ? samplePresetAt(name, t, { at, dur, who: character })
      : null);
    const sway = Object.values(cloth.items)[0]?.sway || 0;
    const amount = adult ? 0.32 : 1;
    const tilt = (a?.headTilt || 0) + voice.headTilt * 0.45;
    p.headTilt += clamp(tilt, 0.36 * amount);
    p.open += (a?.eyePop || 0) * 0.26 - face.eyelidWeight.left * 0.15;
    p.pupil += face.pupilDilation * 0.12;
    p.lean += clamp(l.lean * 0.2 + (contact?.a?.lean || 0) * 0.23, 0.09);
    p.squash += clamp(l.stretch - l.squash, 0.05);
    for (const [hand, swing] of [
      [p.handL, l.arms.left],
      [p.handR, l.arms.right],
    ]) {
      hand.x += swing * 0.1;
      hand.y -= (a?.armRaise || 0) * 0.95 + amp * voice.gestureSize * 0.14;
    }
    if (name === "facepalm" && a) p.preset = name;
    p.frame = {
      ...f,
      hair: f.hair + sway * 0.08,
      cloth: f.cloth + sway * 0.12,
      bob: f.bob - voice.headBob * 0.32 - l.bob * 0.12,
      corner: f.corner + face.lipAsym * 0.022 + face.cheekRaise.left * 0.012,
      chest: f.chest + emotion.tension * 0.014 * amount,
      brow:
        f.brow + ((a?.brow || 0) + voice.browRaise + face.browInner) * 0.007,
    };
  };
}
