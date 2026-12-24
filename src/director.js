import { applyTitleDirection } from "./titleDirection.js";
import { briefContext } from "./briefReader.js";
import {
  activeProfile,
  original,
  direction,
  drafts,
  review,
  placeInserts,
} from "./learning.js";
import { scriptCues, plan, hookLength } from "./model.js";
import { syncWords, alignmentWindows, refine } from "./alignVoice.js";

import {
  limitVisuals,
  silentTiming,
  naturalScene,
  motionAllowed,
} from "./motion.js";
import { critiqueInput, finishReview } from "./storyboards.js";
export const logo = {
  id: "typ-brand",
  name: "TYP.png",
  type: "image",
  url: "/typ-logo.png",
  builtin: true,
};
export const music = {
  id: "drift",
  type: "audio",
  name: "Drift.wav",
  duration: 30,
  builtin: true,
};
export const sourceNames = ["Auto", "Story", "Meme", "Game", "Product"];
export function starter(p, preset) {
  const fromDemo = p.name === "The Long Way Home" && !p.voice && !p.hook;
  const bed = p.textOnly ? !!p.textMusic : p.bed !== false;
  const track = bed ? (fromDemo ? "" : p.music || p.customBed) || music.id : "";
  const useLogo = p.logo ?? logo.id;
  const assets = [...p.assets];
  for (const item of [logo, music]) {
    if (
      [track, useLogo].includes(item.id) &&
      !assets.some((a) => a.id === item.id)
    )
      assets.push(item);
  }
  return {
    ...p,
    ...preset,
    name:
      fromDemo || p.name === "Untitled reel"
        ? p.textOnly
          ? "TYP motion reel"
          : p.assets
              .find((a) => a.id === p.voice)
              ?.name.replace(/\.[^.]+$/, "") || "TYP reel"
        : p.name,
    hookStyle: p.preset === "TYP Signature" ? p.hookStyle : preset.hookStyle,
    hookCaptions: p.hookCaptions !== false,
    assets,
    music: track,
    customBed: p.music || p.customBed,
    logo: useLogo,
    removeBlack: useLogo === logo.id || p.removeBlack,
    ending: p.ending !== false,
    scriptRange: "full",
    pauseOnly: false,
    richTags: true,
    enhanced: true,
    duck: true,
    master: true,
    autoSfx: true,
    sfx: p.effectsEnabled ?? true,
    ding: p.effectsEnabled ?? true,
    transition: p.hook ? "Red sweep" : "Cut",
    stack: false,
    background: "",
    blackBackground: false,
    style: { ...preset.style, speed: 1 },
    brandColor: p.brandColor || "#ed161f",
  };
}
import { performanceMode } from "./performance.js";
export async function localRequest(stage, body, signal, settings = {}) {
  const r = await fetch("/__forge/" + stage, {
    method: body ? "POST" : "GET",
    headers: {
      "X-ReelForge": "local",
      ...(stage === "align" && settings.wordSync ? { "X-Forge-Align": "whisperx" } : {}),
      "X-Forge-Mode": performanceMode(),
      ...(settings?.preload ? { "X-Forge-Prepare": "director" } : {}),
      "X-Forge-Threads": String(settings.threads || 4),
      "X-Forge-Beam": String(settings.beam || 4),
      "Content-Type": "application/octet-stream",
    },
    body,
    signal,
  });
  if (!r.headers.get("Content-Type")?.includes("application/json"))
    throw Error(
      "Restart ReelForge with Start ReelForge.cmd to connect local AI.",
    );
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Open the editor on 127.0.0.1.");
  return result;
}
export async function mono(buffer) {
  const ctx = new OfflineAudioContext(
    1,
    Math.ceil(buffer.duration * 16000),
    16000,
  );
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(ctx.destination);
  src.start();
  const samples = (await ctx.startRendering()).getChannelData(0);
  return Int16Array.from(samples, (s) =>
    Math.round(Math.max(-1, Math.min(1, s)) * 32767),
  );
}
const transcripts = new WeakMap();
export function rememberTranscript(buffer, transcript, settings) {
  if (buffer && transcript)
    transcripts.set(buffer, {
      4: transcript,
      [settings?.beam || 4]: transcript,
    });
}
export async function autoBuild(
  p,
  buffer,
  levels,
  ai,
  stage,
  signal,
  studio,
  layout,
) {
  if (!buffer && !p.textOnly)
    throw Error("Choose a voice recording with sound.");
  if (!p.script.trim()) throw Error("Paste the full voiceover script.");
  if (!p.textOnly && p.hook && hookLength(p) >= buffer.duration)
    throw Error(
      "The hook covers the entire narration. Choose a shorter clip or adjust the end time.",
    );
  if (!ai && !p.textOnly) {
    const built = plan(
      {
        ...p,
        inserts: p.inserts.map((s) =>
          s.line === "auto" ? { ...s, line: "spread" } : s,
        ),
      },
      levels,
    );
    built.inserts = p.inserts;
    const tagged = scriptCues(p);
    if (tagged.some((c) => c.sceneHint) && !p.hookScript?.trim())
      applyScenes(built, tagged);
    limitVisuals(p, built.clips);
    return { ...built, run: undefined, generated: "Pause sync" };
  }
  const cues = scriptCues(p);
  if (
    !cues.length ||
    cues.length > 80 ||
    p.script.length > 10000 ||
    p.inserts.length > 25 ||
    (!p.textOnly && buffer.duration > 600)
  )
    throw Error(
      "Use 1–80 spoken lines, up to 10,000 characters, 25 inserts and 10 minutes of audio.",
    );
  const until = hookLength(p);
  let timed;
  const custom = ai && studio && activeProfile(studio) !== original;
  const settings = custom ? studio.settings : undefined;
  if (p.textOnly) {
    stage("Timing typography and sound cues");
    timed = silentTiming(cues, until, p.textStart, p);
  } else {
    stage("Matching your voice to the script");
    const status = await localRequest("status", null, signal);
    if (!status.voice || !status.director)
      throw Error(
        "Local AI needs both models. Run Install Local AI.cmd or switch AI Powered off.",
      );

    let transcript = transcripts.get(buffer)?.[settings?.beam || 4],
      samples;
    if (!transcript) {
      transcript = await localRequest(
        "voice",
        (samples = await mono(buffer)),
        signal,
        { ...settings, preload: true },
      );
      if (!transcript.words.length)
        throw Error(
          "No speech detected. Check the voiceover or use pause sync.",
        );
      transcripts.set(buffer, {
        ...transcripts.get(buffer),
        [settings?.beam || 4]: transcript,
      });
    }
    if (p.textStart != null && cues[0].start == null)
      cues[0].start = p.textStart;
    timed = syncWords(cues, transcript.words, buffer.duration, levels);
    const windows = alignmentWindows(timed);
    if (windows.length) {
      stage("Checking uncertain words against the recording");
      const header = new TextEncoder().encode(
        JSON.stringify({ language: transcript.language, windows }),
      );
      const length = new DataView(new ArrayBuffer(4));
      length.setUint32(0, header.length, true);
      const packet = new Blob([
        length,
        header,
        samples ?? (await mono(buffer)),
      ]);
      const corrected = await localRequest("align", packet, signal, settings);
      timed = refine(timed, corrected);
    }
  }
  const source = p.textOnly ? { ...p, voice: "" } : p;
  const timing = {
    timed,
    until,
    length: p.textOnly ? timed.at(-1).end : buffer.duration,
  };
  if (!ai) {
    const cut = directedPlan(source, undefined, timing, {
      format: "Story",
      cues: timed.map(() => ({ role: "setup", focus: -1 })),
    });
    applyScenes(cut, timed);
    limitVisuals(p, cut.clips);
    return {
      ...cut,
      voice: p.voice,
      run: undefined,
      generated: "Text + SFX",
    };
  }
  const lines = timed.map((c) => ({ text: c.text, hook: c.start < until }));
  const assets = p.inserts.map(
    (s) => p.assets.find((a) => a.id === s.id)?.name || "",
  );
  stage("Choosing emphasis, pacing and visuals");
  const context = custom ? direction(studio, p) : null;
  if (p.textOnly && !(await localRequest("status", null, signal)).director)
    throw Error("Run Install Local AI.cmd or turn AI Powered off.");
  const decisions = await localRequest(
    "director",
    JSON.stringify({
      lines,
      assets,
      direction:
        [
          briefContext(
            p.storyBrief || "",
            "ending logo title text animation style punch typography map graphic colors music cut rhythm",
            1650,
          ),
          context?.prompt,
        ]
          .filter(Boolean)
          .join("\n") || undefined,
      maximum: context?.maximum && p.autoVisuals !== false,
      temperature: context?.temperature,
      format: p.directorFormat || "Auto",
    }),
    signal,
    settings,
  );
  stage(
    context
      ? "Checking timing, typography and alternate cuts"
      : "Building the timeline",
  );
  const cut = directedPlan(
    source,
    p.textOnly ? undefined : levels,
    timing,
    context ? placeInserts(timing, decisions, context) : decisions,
  );
  if (p.textOnly) {
    cut.voice = p.voice;
    cut.generated = "Text + SFX · Local AI";
  }
  if (!context?.maximum) {
    if (p.textOnly || timed.some((t) => t.sceneHint)) applyScenes(cut, timed);
    if (!context) limitVisuals(p, cut.clips);
    return context ? drafts(cut, context, decisions, layout) : cut;
  }
  stage("Composing five motion cuts");
  const result = drafts(cut, context, decisions, layout, timed);
  const request = critiqueInput(result, context);
  if (!request.lines.length) return result;
  stage("Qwen is comparing five cuts and refining weak scenes");
  const critique = await localRequest(
    "director",
    JSON.stringify(request),
    signal,
    settings,
  );
  return finishReview(result, critique, review, layout);
}
function applyScenes(cut, timed) {
  for (const c of cut.clips) {
    if (!motionAllowed(c)) continue;
    const i = c.scriptIndex,
      s = timed[i];
    const scene =
      s?.sceneHint ||
      (cut.textOnly &&
        (naturalScene(s, timed[i - 1], timed[i + 1]) ||
          (["punch", "pivot", "reaction"].includes(c.role)
            ? "impact"
            : "build")));
    if (scene) c.scene = scene;
  }
  return cut;
}

function scheduleAssets(p, timing, decisions) {
  const { timed, until } = timing;
  const used = new Set(
    p.inserts.filter((s) => Number(s.line) > 0).map((s) => Number(s.line)),
  );
  const candidates = timed
    .map((c, i) => i + 1)
    .filter(
      (n) =>
        timed[n - 1].start >= until &&
        !timed[n - 1].slate &&
        !(
          p.ending &&
          n === timed.length &&
          /\b(ios|android)\b/i.test(timed[n - 1].text)
        ),
    );
  const direct = p.inserts.filter((s) => !s.line).length;
  for (const n of candidates.filter((n) => !used.has(n)).slice(0, direct))
    used.add(n);
  return p.inserts.map((s, i) => {
    if (s.line !== "auto") return s;
    const target = decisions.placements?.[i];
    const choices = candidates.filter((n) => !used.has(n));
    const line = choices.includes(target)
      ? target
      : (choices.find((n) =>
          ["reaction", "punch", "product"].includes(decisions.cues[n - 1].role),
        ) ?? choices[0]);
    if (!line)
      throw Error(
        "More inserts than available after-hook lines. Remove one or adjust the hook.",
      );
    used.add(line);
    return { ...s, line: String(line) };
  });
}
const emphasis = ["punch", "pivot", "verdict", "callback", "product"];
export function directedPlan(p, levels, timing, decisions) {
  const { timed, until } = timing;
  const inserts = scheduleAssets(p, timing, decisions);
  const cut = plan({ ...p, inserts, hookCaptions: true }, levels, timing);
  const cues = cut.clips.filter((c) => c.track === "text" && !c.synthetic);
  for (const c of cues) {
    const i = c.scriptIndex,
      src = timed[i],
      choice = decisions.cues[i];
    c.wordStarts = src.wordStarts.map((f) =>
      Math.min(0.97, (f * (src.end - src.start)) / (c.end - c.start)),
    );
    if (src.sceneHint) c.explicitScene = true;
    c.review = src.review || p.voiceChecks?.includes(i + 1);
    c.voiceAt = p.textOnly ? undefined : c.start;
    c.role = choice.role;
    if (/^discover what you miss/i.test(c.text)) c.role = "close";
    if (c.stamp) c.role = "dialogue";
    if (c.logoReveal) c.role = "product";
    if (c.slate) {
      const terms = c.text.toLowerCase().split(/\s+/);
      c.storeAt = ["ios", "android"].map((term) => {
        const j = terms.findIndex((w) => w.includes(term));
        return j < 0 ? null : c.wordStarts[j];
      });
    }
    if (c.slate || c.soloLogo || c.customEnd) continue;
    const words = c.text.trim().split(/\s+/);
    const bodyIndex =
      c.start < until
        ? src.wordStarts.findIndex(
            (f) => src.start + f * (src.end - src.start) >= until - 0.001,
          )
        : 0;
    if (c.hookText) {
      if (p.sceneAsset) c.paced = true;
      if (bodyIndex < 0 || c.end <= until) {
        const oldEnd = c.end;
        c.end = Math.min(c.end, until);
        c.wordStarts = c.wordStarts.map((f) =>
          Math.min(0.97, (f * (oldEnd - c.start)) / (c.end - c.start)),
        );
        continue;
      }
      // Keep one source line while switching treatments at the video cut.
      c.beforeCut = { ...c };
      c.cutAt = until;
      c.bodyIndex = bodyIndex;
      Object.assign(c, {
        hookText: false,
        band: "None",
        outline: 0,
        font: "Anton",
        x: 8,
        upper: true,
        topAnchor: true,
        align: "left",
        spacing: 1.22,
      });
    }
    const role = c.role,
      strong = emphasis.includes(role);
    const game = decisions.format === "Game",
      meme = decisions.format === "Meme";
    const slogan = /^discover what you miss/i.test(c.text);
    const answer =
      role === "verdict" ||
      (game && /^(yes|no|wrong|correct|red flag|green flag)\b/i.test(c.text));
    const caps = words.flatMap((w, j) =>
      /\p{Lu}{2}/u.test(w) && w === w.toUpperCase() ? [j] : [],
    );
    const focus =
      choice.focus >= bodyIndex && choice.focus < words.length
        ? choice.focus
        : strong
          ? words.length - 1
          : -1;
    const redWords = slogan
      ? [2, 3]
      : answer && words.length < 4
        ? words.map((_, i) => i)
        : [
            ...new Set([
              ...caps,
              ...(focus >= 0 && role !== "setup" ? [focus] : []),
            ]),
          ];
    // Keep a short noun phrase together when the director picked its head.
    if (strong && focus > bodyIndex && redWords.length === 1 && !caps.length) {
      const before = words[focus - 1].toLowerCase(),
        head = words[focus].toLowerCase();
      if (
        /^(an?|the|my|your|our|their|one|two|three)$/.test(before) ||
        /^(live (location|map)|wine glasses|red flag|green flag|last night|best friend|text message|warning signs|iced lattes|follow-up question)\b/.test(
          before + " " + head,
        )
      ) {
        redWords.unshift(focus - 1);
      }
    }
    // A whole uppercase sentence needs contrast. Reserve red for its ending.
    if (
      p.sceneAsset &&
      caps.length === words.length &&
      words.length > 3 &&
      !answer
    )
      redWords.splice(0, redWords.length, words.length - 2, words.length - 1);
    if (role === "product" && p.logo && /^typ\b/i.test(c.text))
      c.logoReveal = true;
    const size =
      role === "dialogue"
        ? 88
        : role === "setup"
          ? 94
          : role === "close"
            ? 116
            : strong
              ? 122
              : 100;
    const center =
      answer ||
      (role === "reaction" && words.length < 5) ||
      (game && role === "question");
    const fast = meme && role === "reaction";
    const product = decisions.format === "Product" && role === "product";
    Object.assign(c, {
      redWords,
      highlight: false,
      punch: false,
      accent:
        answer && /^(green|right|correct|true)\b/i.test(c.text)
          ? "#47dc93"
          : p.brandColor,
      underline:
        !!src.underline ||
        (["pivot", "callback", "punch"].includes(role) && !!redWords.length),
      lineWords: src.underline ? undefined : redWords,
      size:
        words.length <= 3 && (answer || strong)
          ? 174
          : words.length > 18
            ? Math.min(size, 90)
            : size,
      stampBox: game && answer && words.length <= 3,
      soundHit: answer || role === "punch",
      hitWord: focus,
      reveal:
        role === "dialogue" || role === "setup" || role === "question"
          ? "words"
          : "phrases",
      focusBoost:
        (slogan || strong) && !answer && words.length > 1 && words.length <= 18
          ? 1.28
          : 1,
      align: center ? "center" : "left",
      topAnchor: !center,
      y: center ? 46 : role === "dialogue" ? 32 : role === "product" ? 20 : 25,
      anim:
        answer && words.length <= 3
          ? "Impact"
          : fast && words.length === 1
            ? "Glitch"
            : role === "reaction" && words.length === 1
              ? "Bounce"
              : "Voice build",
      spacing: 1.16,
      speed: 1,
      group: undefined,
    });
    const image = cut.clips.find(
      (x) => x.insert && x.start < c.end && x.end > Math.max(c.start, until),
    );
    if (
      p.sceneAsset &&
      !image &&
      motionAllowed(c) &&
      !c.scene &&
      !timed[c.scriptIndex]?.sceneHint &&
      /\b(?:map|locations?|gps|pin drops?)\b/i.test(c.text) &&
      !/\b(?:no|never|without|off|disabled|not)\b/i.test(c.text) &&
      c.end - c.start >= 0.96 &&
      words.length <= 12 &&
      !cues.some((x) => x.scene === "location")
    ) {
      c.scene = "location";
      c.sceneLock = true;
      c.redWords = words.flatMap((w, i) => (i >= words.length - 2 ? [i] : []));
    }
    if (p.sceneAsset && !image && words.length > 9) {
      c.paced = true;
      c.size = Math.max(c.size, 116);
      c.speed = 1;
      c.focusBoost = Math.min(1.18, c.focusBoost || 1);
      c.anim = "Voice build";
    }
    if (image) {
      c.size = Math.min(c.size, 85);
      c.y = product ? 9 : 68;
      c.shadow = true;
      c.focusBoost = 1;
      if (product) {
        image.fit = "Contain";
        image.motion = "Still";
        c.logoReveal = false;
      }
      if (meme) image.transition = "Flash";
      image.dark = Math.max(28, image.dark);
    }
  }
  // Keep the setup visible when the following short line delivers the twist.
  for (let i = 1; i < cues.length; i++) {
    const a = cues[i - 1],
      b = cues[i];
    if (
      a.hookText ||
      b.hookText ||
      a.beforeCut ||
      b.beforeCut ||
      a.group ||
      a.scene ||
      b.scene ||
      a.slate ||
      b.slate ||
      a.logoReveal ||
      b.logoReveal ||
      b.stamp ||
      a.shadow ||
      b.shadow ||
      b.stampBox
    )
      continue;
    if (a.end < b.start - 0.08 || a.text.length + b.text.length > 65) continue;
    if (
      ["setup", "question"].includes(a.role) &&
      ["pivot", "punch", "callback"].includes(b.role) &&
      timed[a.scriptIndex].block === timed[b.scriptIndex].block
    ) {
      a.group = b.group = "beat-" + i;
    }
  }
  cut.clips = cut.clips.filter((c) => !c.hookText || p.hookCaptions !== false);
  applyTitleDirection(cut);
  return {
    ...cut,
    inserts: p.inserts,
    hookCaptions: p.hookCaptions,
    generated: decisions.format + " · Local AI",
  };
}
