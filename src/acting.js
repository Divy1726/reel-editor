import { actingGain } from "./performance/strength.js";
import { express } from "./performanceCurves.js";
import { performanceDirection } from "./direction.js";
import { nuance } from "./rig/nuance.js";
import { beatPose } from "./shotPerformance.js";
import { ease, strideTime, gait } from "./gait.js";
import { universalPerformance } from "./performance/score.js";

// Continuous poses at absolute voice time. A, X are closed. F, E are rounded.
// The word-clock estimate remains available on systems without Rhubarb.
const shapes = {
  A: [0, 0],
  B: [0.19, 0],
  C: [0.59, 0],
  D: [1, 0],
  E: [0.58, 0.8],
  F: [0.23, 1],
  G: [0.12, 0],
  H: [0.42, 0.09],
  X: [0, 0],
};
export function speechPose(s,t,level=0){
  const result=articulate(s,t,level);
  s.observeSpeech?.(result,level,(s.start||0)+t);
  return result;
}
function articulate(s, t, level) {
  const at = (s.start || 0) + t;
  const retake = s.retakeWindows?.some(([a, b]) => at >= a && at < b);
  if (
    s.offscreen || s.passive || s.action === "Listen" ||
    level <= 0 ||
    !Number.isFinite(level) ||
    (!retake && at < (s.words?.[0]?.at ?? -Infinity) - 0.028) ||
    s.who === "Narrator" ||
    (s.side && s.who && s.side !== s.who) ||
    (!retake && at >= (s.speechEnd ?? Infinity))
  )
    return { volume: 0, round: 0, accent: 0, shape: "X" };
  if (retake) return { volume: level, accent: level * 0.42, round: 0 };
  const words = s.words || [],
    i = words.findLastIndex((w) => w.at <= at + 0.028),
    word = words[i];
  const span = (words[i + 1]?.at ?? s.speechEnd ?? s.end) - word?.at;
  const phase = word
    ? Math.min(1, Math.max(0, (at - word.at) / Math.max(0.06, span)))
    : 0;
  const accent = word
    ? Math.exp(-(((at - word.at - 0.096) / 0.115) ** 2)) *
      ((word.word || "").length > 4 ? 1 : 0.46)
    : level * 0.42;
  const cartoon = s.look === "Toon" || s.look === "M2D";
  const look = at + (cartoon ? Math.min(.06,Math.max(.03,s.lipLead ?? .045)) : s.score ? .026 : 0);
  const cues = s.mouthCues || [],
    j = cues.findIndex(([a, b]) => look >= a && look < b);
  // Recover a recognizer dropout only on a sustained X over loud speech.
  // A consonant closure or a short X must never turn into a vowel.
  const dropout=j>=0 && cues[j][2]==="X" && level>.14 &&
    cues[j][1]-cues[j][0]>.32 && (!s.take || s.take.frames?.some(f=>Math.abs(f.at-at)<.025 && f.amp>.25))
  if ((s.score || cartoon) && word && (j<0 || !shapes[cues[j][2]] || dropout)) {
    const token=word.word||"", vowels=token.match(/ee|oo|ou|ai|[aeiouy]/gi)||["a"];
    const vowel=vowels[Math.min(vowels.length-1, Math.floor(phase*vowels.length))];
    const shape=phase<.13&&/^[pbm]/i.test(token)?"A":/oo|u/i.test(vowel)?"F":/o/i.test(vowel)?"E":/a/i.test(vowel)?"D":"C";
    return {accent,shape,round:shapes[shape][1]*ease(level/.14),volume:shapes[shape][0]*Math.sqrt(level)*(.8+.2*Math.sin(phase*Math.PI*vowels.length))};
  }
  if (j < 0 || !shapes[cues[j][2]])
    return {
      accent,
      round: word && /o|u|wh/i.test(word.word) ? Math.sin(phase * Math.PI) : 0,
      volume: level * (word && /^[pbm]/i.test(word.word) ? ease(phase * 6) : 1),
    };
  const [start, , shape] = cues[j],
    target = shapes[shape],
    from = shapes[cues[j - 1]?.[2]] || target;
  const duration = cartoon && target[0] > from[0] ? Math.min(.072, cues[j][1]-start) : .036;
  const f = ease((look - start + 0.009) / Math.max(.001,duration));
  const [open, round] = target.map((v, i) => from[i] + (v - from[i]) * f);
  return {
    shape,
    accent,
    volume:
      open * (0.48 + Math.sqrt(Math.min(1, level)) * 0.52) * ease(level / 0.09),
    round: round * ease(level / 0.12),
  };
}

// Replaced takes no longer match the old Rhubarb track or word clock.
// Use the new PCM envelope only in the edited take, retaining all other cues.
export function refreshPerformance(cut, windows) {
  const start = cut.firstFrame / 30,
    end = cut.lastFrame / 30;
  const overlap = windows.filter(([a, b]) => a < end && b > start);
  if (!overlap.length) return;
  cut.retakeWindows = overlap;
  delete cut.take;
}
export function turnClock(s) {
  const span = s.end - s.start;
  // Reserve the pause after the last spoken word, up to the next cut.
  const stop = Math.min((s.speechEnd ?? s.end) - s.start + 0.18, span * 0.63);
  const travel = Math.min(span * 0.36, s.pace === "Quick" ? 0.36 : 0.62);
  return { stop, travel };
}
export function performancePose(s, t, u) {
  const side = s.side === "Girl" ? -1 : 1;
  const time = (s.start || 0) + t;
  const { stop, travel } = turnClock(s);
  const progress = (offset) =>
    s.action === "Turn"
      ? ease((t - stop - offset * travel) / Math.max(0.04, travel * 0.68))
      : 0;
  const glance = progress(-0.1),
    head = progress(0.02),
    torso = progress(0.27);
  const stunned = ["Shocked", "Confused", "Nervous", "Embarrassed"].includes(
    s.mood,
  );
  const listen =
    s.offscreen || s.who === "Narrator" || (s.who && s.side !== s.who);
  const trigger = Math.max(0, (s.words?.at(-1)?.at ?? s.start) - s.start);
  const linePeak = s.directorBeat?.linePeak;
  const reaction = listen && Number.isFinite(linePeak)
    ? Math.max(0, linePeak - s.start - 0.13)
    : null;
  const surprise = ease((t - (reaction ?? Math.min(trigger, 0.4)) + 0.045) / 0.19);
  const dart =
    (ease((u - 0.21) * 18) - ease((u - 0.52) * 12)) * (stunned ? 0.32 : 0.11);
  const emotion = s.pace === "Quick" ? 1.22 : s.pace === "Slow" ? 0.77 : 1;
  const glanceBack = s.holdReaction
    ? ease((u - 0.22) * 5) - 1.63 * ease((u - 0.66) * 5.2)
    : 0;
  const drift = 0.033 * Math.sin(time * 4.17) + 0.026 * Math.sin(time * 1.831);
  // Delay a listener's response until the stressed word. Vocal delivery
  // belongs to the speaker, while the reaction belongs to the person in shot.
  const style =
    s.expression === "Sarcastic" && s.mood === "Smirk" ? "Sarcastic" : s.mood;
  const emphasis = listen
    ? reaction ?? Math.min(trigger, Math.max(0.05, (s.end - s.start) * 0.46))
    : 0.02;
  const react = ease((t - emphasis + 0.055) * 4.1);
  const release = 1 - 0.33 * ease((u - 0.81) * 5.2);
  const lift = react * release;
  const ironic = style === "Sarcastic";
  const raised =
    ironic ||
    style === "Confused" ||
    style === "Suspicious" ||
    style === "Smirk";
  const dry = style === "Deadpan";
  const embarrassed = style === "Embarrassed";
  const anxious = style === "Nervous";
  const laugh = style === "Laughing";
  const narrow = dry
    ? 0.33
    : ironic
      ? 0.29
      : style === "Angry"
        ? 0.16
        : style === "Smirk"
          ? 0.15
          : laugh
            ? 0.43
            : 0;
  const bob = laugh ? 0.052 * Math.sin(17 * time) : 0;
  const squint = narrow * (0.62 + 0.38 * react);
  const oneBrow = raised ? 0.021 + lift * 0.042 : 0;
  const smileShift = s.holdReaction
    ? 0.057 - 0.086 * ease((u - 0.04) * 2.41)
    : ironic
      ? 0.022 * lift - 0.013
      : dry
        ? -0.012
        : anxious
          ? -0.027 * react
          : embarrassed
            ? -0.012 * react
            : style === "Happy"
              ? 0.011 * lift
              : 0;
  const tilt = ironic
    ? -0.098 * lift
    : raised
      ? 0.074 * lift
      : style === "Sad"
        ? 0.058
        : 0;
  const performance = s.performance;
  const motion = performance && beatPose(performance, u);
  const held = performance?.held;
  const cue = nuance(s, t, listen, trigger);
  const delta=(s.start||0)+t-(s.score?.stress??Infinity);
  const twistFace=s.score?.twist&&!s.edited&&!s.locked ? ease((delta+.12)/.27)*(1-ease((delta-.46)/.64)) : 0;
  const pose = express(s, performanceDirection(
    s,
    {
      gestureCue: motion,
      squint: Math.min(0.78, squint + (cue?.squint || 0)),
      oneBrow: oneBrow + (cue?.single || 0),
      brow: cue?.brow || 0,
      wink: cue?.wink || 0,
      wide: (cue?.wide || 0)+.22*twistFace,
      smileShift:
        smileShift +
        (cue?.smile || 0) - .062*twistFace +
        (motion?.drop || 0) -
        (held && !s.holdReaction && style === "Shocked" ? 0.036 : 0),
      tilt: tilt + (cue?.roll || 0) + (motion?.tilt || 0),
      torso: side * torso * 0.87,
      head:
        (cue?.yaw || 0) +
        (motion?.head || 0) * 0.26 +
        side * head * 0.93 +
        glanceBack * 0.47 +
        (ironic ? 0.147 * lift : anxious ? 0.053 * Math.sin(9 * time) : 0),
      gaze:
        (cue?.gaze || 0) + (s.gazeTarget && s.gazeTarget!=="Auto"?0:side*.18*twistFace) +
        (motion?.eye || 0) * 0.57 +
        side * (glance * 0.46 - (held ? 0 : dart) + drift) +
        glanceBack * 0.53 +
        (ironic ? -0.21 * lift : anxious ? 0.149 * Math.sin(10 * time) : 0),
      lower:
        (cue?.lower || 0) +
        (embarrassed ? 0.175 * lift : 0) +
        (s.action === "Freeze"
          ? 0.24 * (1 - ease((u - 0.56) * 9))
          : stunned
            ? 0.11 * dart
            : 0),
      nod:
        (cue?.pitch || 0) +
        (motion?.recoil || 0) * 0.072 +
        bob +
        (ironic ? -0.052 * lift : 0) +
        (listen && !stunned
          ? 0.056 * Math.sin(Math.PI * ease((t - 0.13) * emotion * 2.8))
          : 0),
      hit: stunned ? surprise * (1 - ease((u - 0.74) * 4)) : 0,
      blink: Math.max(
        s.blinkAt != null
          ? Math.exp(-((((s.start || 0) + t - s.blinkAt) / 0.052) ** 2))
          : 0,
        motion?.blink || 0,
        ironic || dry ? Math.exp(-(((u - 0.68) / 0.054) ** 2)) : 0,
        Math.exp(-(((t - stop - 0.17) / 0.042) ** 2)) *
          (s.action === "Turn" ? 1 : 0),
      ),
      // Universal Performance Layer: same score for Toon/M2D/Clay/Facet/
      // Ink/imported; adapters translate per renderer. Additive delta.
      universal: (s.performanceLayer ?? (s.look === 'M2D')) ? universalPerformance(s, t) : null,
      gesture:
        motion?.gesture ??
        0.5 - 0.5 * Math.cos(Math.PI * 2 * ease((u - 0.045) * 1.17)),
    },
    side,
  ), t);
  const gain = actingGain(s);
  if (gain === 1) return pose;
  // Preserve intentional turns, gaze targets, blink and mouth timing.
  return { ...pose, nod: pose.nod * gain, tilt: pose.tilt * gain,
    head: s.action === "Turn" ? pose.head : pose.head * gain };
}

// Small production checks, in shot time. A single manual lock wins over edits.
export function checkSequence(shots) {
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i],
      previous = shots[i - 1],
      issues = [];
    if (!(s.end > s.start) || Math.abs((previous?.end || 0) - s.start) > 0.0001)
      throw Error("Timing gap at shot " + (i + 1) + ". Rebuild the opening.");
    const fix = (condition, fields, msg) => {
      if (!condition) return;
      issues.push(
        (s.locked || s.edited || s.directed ? "Check " : "Adjusted ") + msg,
      );
      if (!s.locked && !s.edited && !s.directed) Object.assign(s, fields);
    };
    fix(
      s.actor === "Both" && s.context?.remote && !s.reveal,
      { actor: s.context?.actor || s.context?.lead || "Boy" },
      "remote cast",
    );
    fix(
      s.hidden && s.context?.lead && s.actor !== s.context.lead,
      { actor: s.context?.lead, lens: "Reaction" },
      "early reveal",
    );
    fix(
      s.lens === "Reveal" && s.end - s.start < 0.55,
      { lens: "Close" },
      "short reveal",
    );
    fix(
      ["Take seat", "Get up", "Walk", "Run"].includes(s.action) &&
        !["Wide", "Track"].includes(s.lens),
      { lens: "Track" },
      "body framing",
    );
    fix(
      s.lens === "Pan" && s.end - s.start < 0.85,
      { lens: "Medium" },
      "fast pan",
    );
    if (s.end - s.start < 0.23) issues.push("Very short shot");
    if (s.revealPending)
      issues.push(
        "Move the hook end past the reveal to show the other character.",
      );
    s.offscreen =
      s.who !== "Narrator" && s.actor !== s.who && s.actor !== "Both";
    if (["Walk", "Run", "Sprint"].includes(s.action)) {
      const continues =
        previous &&
        previous.actor === s.actor &&
        previous.action === s.action &&
        previous.place === s.place &&
        Math.abs(previous.end - s.start) < 0.001;
      s.strideOffset = continues
        ? strideTime(previous, previous.end - previous.start)
        : 0;
    }
    delete s.travelCenter;
    s.checks = issues;
  }
  // Center the complete walking pass once, not on every camera cut.
  for (let i = 0; i < shots.length;) {
    const start = i++;
    if (!["Walk", "Run", "Sprint"].includes(shots[start].action)) continue;
    while (
      i < shots.length &&
      shots[i].action === shots[start].action &&
      shots[i].strideOffset > 0
    )
      i++;
    if (i - start < 2) continue;
    const last = shots[i - 1],
      travel = gait(
        last.action,
        strideTime(last, last.end - last.start),
      ).travel;
    if (travel > 12) {
      last.checks.push("Long travel · check set boundaries");
      continue;
    }
    for (let j = start; j < i; j++) shots[j].travelCenter = travel / 2;
  }
  return shots;
}
