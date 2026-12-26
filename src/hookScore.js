// Spoken-line decisions are shared by narration, preview, render and regional edits.
const calendar =
  /^(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day(?: night)?|(?:at )?\d{1,2}:\d\d(?: (?:[ap]\.?m|in the (?:evening|morning|afternoon)))?)[.! ]*$/i;
export function planBeats(story, plan, d) {
  if (d.classicDirection || d.mode === "Upload") return [];
  const brief = d.brief || "",
    silent =
      /\b(?:narrator.{0,35}(?:off[ -]?(?:camera|screen)|voice only)|(?:boy|girl|lead) (?:does not speak|is silent))\b/i.test(
        brief,
      );
  const notes = new Map(
    Array.from(brief.matchAll(/^\s*@(\d+)\s*:\s*(.+)$/gm), (m) => [
      Number(m[1]) - 1,
      m[2],
    ]),
  );
  let last = -4,
    lastProof = -3;
  return story.lines.map((l, i) => {
    if (l.outro || (story.marked && !l.hook)) return null;
    const tag = [
      l.sceneStart ? l.direction : "",
      plan.cues?.[i],
      notes.get(i),
    ].join(" | ");
    const scene = tag + " | " + (l.direction || "");
    const message =
      l.message ||
      notes
        .get(i)
        ?.match(/\bmessage:\s*["“]?([^|"”\n]+)/i)?.[1]
        ?.trim() ||
      l.text.match(
        /\b(?:text(?:ed)?|message|reads?|wrote|replied|says?)\s*[:,]?\s*["“]([^"”]+)["”]/i,
      )?.[1];
    const forced =
      /\b(?:twist|reveal|trap line)\b/i.test(tag) ||
      (plan.contact === "Hidden" && plan.reveal === i);
    const twist =
      forced ||
      (i - last > 2 &&
        ((plan.pivot === i && i > 0) ||
          /\b(?:turn around|your (?:mom|mother) says hi|caught you|tagged? you|right now|one (?:huge |big )?mistake|the truth is|plot twist|except that|it was actually)\b/i.test(
            l.text,
          )));
    if (twist) last = i;
    const proof = message
      ? "Message"
      : /\b(?:tag(?:ged)? you|posted a (?:photo|story)|the photo shows)\b/i.test(
            l.text,
          )
        ? "Story"
        : /\b(?:live location|location pin|on the map|the map shows)\b/i.test(
              l.text,
            )
          ? "Map"
          : /\b(?:robot|simulation|lidar|sensors|webots|gazebo|isaac sim)\b/i.test(
                l.text,
              )
            ? "simulation"
            : null;
    const evidence = message || i - lastProof > 1 ? proof : null;
    if (evidence) lastProof = i;
    return {
      twist,
      evidence,
      message,
      calendar: i === 0 && calendar.test(l.text),
      presenter:
        l.who === "Narrator" &&
        !silent &&
        (!!d.onCameraNarrator ||
          /\bpresenter\b/i.test(scene) ||
          /narrator on[ -]camera/i.test(brief)),
      still: /\b(?:no cuts|single take|continuous take)\b/i.test(
        scene + " " + brief,
      ),
      sip: /\b(?:sip|sips|sipping|drink coffee)\b/i.test(tag + " " + l.text),
      muted: /\bsfx:\s*(none|off)\b/i.test(scene),
    };
  });
}
export function timedLines(lines, beats, gap = 0) {
  return lines.map((l, i) =>
    i &&
    beats?.[l.first ?? i]?.twist &&
    !l.lead &&
    !lines[i - 1].pieces?.at(-1)?.pause &&
    gap < 0.52
      ? { ...l, lead: 0.52 - gap }
      : l,
  );
}
// Find a local stressed syllable around the selected word, without chasing peaks on other words.
function accent(s, pcm) {
  const end = Math.min(s.speechEnd ?? s.end, s.end),
    base = Math.max(
      s.start,
      Math.min(
        end,
        s.directorBeat?.stress ??
          s.words?.at(-1)?.at ??
          s.start + 0.45 * (end - s.start),
      ),
    );
  let best = base,
    max = 0;
  if (pcm)
    for (
      let t = Math.max(s.start, base - 0.15);
      t + 0.025 <= Math.min(end, base + 0.2);
      t += 0.01
    ) {
      let power = 0;
      const k = Math.round(t * 24000);
      for (let j = k; j < k + 600; j += 4) power += (pcm[j] || 0) ** 2;
      if (power > max) {
        max = power;
        best = t + 0.0125;
      }
    }
  return best;
}
const fixed = (s) =>
  s.edited ||
  s.locked ||
  s.regions?.length ||
  s.insert ||
  s.discussion ||
  s.call ||
  s.silentReveal ||
  s.motionWindow ||
  s.scoreCut;
export function scoreShots(list, ir, recording) {
  if (!ir?.beats?.length) return list;
  let screenOwner;
  let last = "",
    run = 0;
  return list.map((raw, i) => {
    const b = ir.beats[raw.line];
    if (!b || fixed(raw)) {
      screenOwner = null;
      return raw;
    }
    const s = { ...raw },
      key = [s.actor, s.place, s.lens, s.action].join("/");
    run = key === last ? run + 1 : 1;
    last = key;
    const stress = accent(s, recording?.pcm);
    const previous = list[i - 1];
    const fragment = previous?.line === s.line;
    if(!fragment && previous?.place===s.place && previous?.text && s.start-previous.end<1.2)
      s.previousText=previous.text;
    const proof =
      fragment || (b.evidence === "simulation" && s.place !== "Lab")
        ? null
        : b.evidence;
    if (
      proof === "Message" &&
      s.focus === "Clock" &&
      !/\bclock\b/i.test(s.direction)
    )
      s.focus = "Performance";
    if (
      screenOwner === s.actor &&
      previous?.place === s.place &&
      !s.reveal &&
      !s.note &&
      !s.context?.callEnded &&
      !s.family &&
      !s.sofa &&
      ["React", "Listen"].includes(s.action) &&
      !/\b(?:put|puts|lower|lowers|pocket|release|drops?|hide|hang up|without phone)\b/i.test(
        [s.text, s.direction, s.cue].join(" "),
      )
    ) {
      s.action = "Check phone";
    }
    if (
      proof === "Message" &&
      !s.note &&
      !s.context?.remote &&
      s.actor !== "Both" &&
      !s.family &&
      !s.sofa &&
      !s.context?.callEnded &&
      (!s.directed || /check phone/i.test(s.direction)) &&
      ["Turn", "Talk", "React", "Listen", "Stand", "Phone"].includes(s.action)
    ) {
      s.action = "Check phone";
      s.gazeTarget = "Phone";
    }
    const presenter =
      b.presenter &&
      ["Girl", "Boy"].includes(s.actor) &&
      (!s.focus || s.focus === "Performance");
    s.score = {
      ...b,
      presenter,
      evidence: proof,
      stress,
      repeat: run % 3 === 0,
      calendar: !fragment && b.calendar,
      twist: (!fragment && b.twist) || !!s.reveal,
    };
    if (s.directorBeat)
      s.directorBeat = {
        ...s.directorBeat,
        stress,
        ...(presenter && { listener: false }),
      };
    if (presenter) s.offscreen = false;
    screenOwner = s.action === "Check phone" ? s.actor : null;
    if (
      previous &&
      previous.actor !== s.actor &&
      previous.place === s.place &&
      !s.context?.remote &&
      !s.hidden &&
      !s.offscreen &&
      s.who === s.actor &&
      !s.direction?.match(/gaze:/i) &&
      (!s.gazeTarget || s.gazeTarget === "Auto") &&
      ["Talk", "Listen", "React"].includes(s.action)
    )
      s.gazeTarget = "Partner";
    if (
      b.sip &&
      ["Stand", "Talk", "Listen", "React"].includes(s.action) &&
      !s.directed &&
      !s.context?.remote &&
      s.directorBeat?.phone !== "ear" &&
      s.end - s.start > 1.4
    )
      s.action = "Drink";
    if (
      ir.beats[s.line + 1]?.twist &&
      list[i + 1]?.line !== s.line &&
      s.end - s.speechEnd >= 0.38
    )
      s.quietFrom = s.speechEnd;
    if (
      s.score.twist &&
      !b.muted &&
      (!s.sound ||
        s.sound === "Auto" ||
        (s.sound === "None" &&
          !s.directed &&
          !s.timing?.block &&
          !s.holdReaction)) &&
      !s.musicDrop &&
      !s.timing?.musicCut &&
      !s.musicCut
    ) {
      s.sound = "Hit";
      s.soundAt = Math.min(
        0.97,
        Math.max(0, (stress - s.start) / (s.end - s.start)),
      );
    }
    return s;
  });
}
export function cutBeat(s) {
  const b = s.score,
    dur = s.end - s.start;
  if (
    !b ||
    s.scoreCut ||
    s.motionWindow ||
    s.edited ||
    s.insert ||
    s.discussion ||
    s.call ||
    s.silentReveal ||
    b.still ||
    s.actor === "Both" ||
    s.family ||
    s.lens === "Reveal" ||
    (s.focus && s.focus !== "Performance")
  )
    return [s];
  const proof = b.evidence,
    reaction = b.twist || b.repeat || b.calendar;
  if (!proof && !reaction && dur < 4.8) return [s];
  const close = {
    lens: s.lens === "Close" ? "Medium" : "Close",
    cameraMove: "Steady",
  };
  const mark = Math.max(s.start, Math.min(s.end, b.stress));
  const cuts = [];
  const add = (start, end, scoreCut, fields = {}) => {
    const part = {
      ...s,
      start,
      end,
      scoreCut,
      beatWindow: { start: s.start, end: s.end },
      motionWindow: { start: s.start, end: s.end },
      ...fields,
    };
    const at = s.start + Math.min(0.999999, s.soundAt ?? 0.24) * dur;
    if (at < start || at >= end) {
      part.sound = "None";
      delete part.soundAt;
    } else part.soundAt = (at - start) / (end - start);
    if (part.quietFrom != null) {
      if (end <= part.quietFrom) delete part.quietFrom;
      else part.quietFrom = Math.max(start, part.quietFrom);
    }
    cuts.push(part);
  };
  if (!proof && dur >= 4.8) {
    let from = s.start;
    for (let n = 1; n < Math.ceil(dur / 3.6); n++) {
      const target = s.start + (n * dur) / Math.ceil(dur / 3.6);
      const beat =
        s.words?.find((w) => Math.abs(w.at - target) < 0.32)?.at ?? target;
      const edge = Math.round(beat * 30) / 30;
      add(from, edge, "coverage", { lens: n % 2 ? s.lens : close.lens });
      from = edge;
    }
    add(from, s.end, "reaction", {
      lens: b.twist
        ? "Close"
        : cuts.at(-1).lens === s.lens
          ? close.lens
          : s.lens,
    });
  } else if (proof && dur >= 1.35) {
    const length = Math.min(
      dur - 0.46,
      Math.max(0.88, (b.message?.length || 0) / 16, Math.min(1.55, dur * 0.45)),
    );
    const from =
      b.calendar || dur < length + 1
        ? s.start
        : Math.round(
            Math.min(
              s.end - length - 0.46,
              Math.max(s.start + 0.46, mark - length * 0.52),
            ) * 30,
          ) / 30;
    const to = Math.round((from + length) * 30) / 30;
    if (from > s.start) add(s.start, from, "setup");
    add(
      from,
      to,
      proof,
      proof === "simulation"
        ? { labBeat: s.labBeat || "motion" }
        : { focus: proof },
    );
    add(to, s.end, "reaction", { ...close, lens: "Close" });
  } else if (dur >= 1.35 && reaction) {
    const edge =
      Math.round(
        Math.max(s.start + 0.52, Math.min(s.end - 0.55, mark - 0.08)) * 30,
      ) / 30;
    add(s.start, edge, "setup", b.calendar ? { lens: "Close" } : {});
    add(edge, s.end, "reaction", b.calendar ? { lens: "Wide" } : close);
  } else if (proof && dur >= 0.78)
    return [
      {
        ...s,
        scoreCut: proof,
        ...(proof === "simulation"
          ? { labBeat: s.labBeat || "motion" }
          : { focus: proof }),
      },
    ];
  else return reaction ? [{ ...s, lens: "Close", scoreCut: "reaction" }] : [s];
  return cuts;
}

// Suggest a reversible script edit, never silently drop a line or reassign a scene.
export function conflictStart(script) {
  const rows = script.split(/\r?\n/),
    remove = [];
  for (const [i, line] of rows.entries()) {
    const t = line.trim();
    if (
      !t ||
      /^\[(hook|narrator\b[^\]]*|boy\b[^\]]*|girl\b[^\]]*|scene:[^\]]+)\]$/i.test(
        t,
      )
    )
      continue;
    if (calendar.test(t)) {
      remove.push(i);
      continue;
    }
    if (remove.length && !t.startsWith("[") && t.length > 5) {
      const script = rows.filter((_, n) => !remove.includes(n)).join("\n");
      if (!/@\d+:/.test(script)) return { script, line: t };
    }
    break;
  }
  return null;
}
// Gain envelopes on the freshly assembled dry timeline, never on the cached takes.
export function shapeDynamics(r, beats) {
  if (!beats?.length) return;
  for (const [i, b] of beats.entries()) {
    if (!b) continue;
    const db = b.twist ? 1.35 : beats[i + 1]?.twist ? -2.4 : 0;
    if (!db) continue;
    const a = Math.max(0, Math.round(r.starts[i] * 24000)),
      z = Math.min(r.pcm.length, Math.round(r.ends[i] * 24000));
    let peak = 1;
    for (let j = a; j < z; j++) peak = Math.max(peak, Math.abs(r.pcm[j]));
    const gain =
      db < 0
        ? 10 ** (db / 20)
        : Math.min(10 ** (db / 20), Math.max(1, 29190 / peak));
    for (let j = a; j < z; j++)
      r.pcm[j] = Math.round(
        r.pcm[j] *
          (1 + (gain - 1) * Math.min(1, (j - a) / 480, (z - 1 - j) / 480)),
      );
  }
}
