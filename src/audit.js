import { active, dimensions, duration, id } from "./model.js";
import { review } from "./learning.js";
import { layout, partBox } from "./typography.js";
import { renderMP4 } from "./render.js";
import { audio, disposeRenders } from "./media.js";
import { matchWords } from "./alignVoice.js";
import { mono, localRequest } from "./director.js";
import { visualEnabled, scenes, sceneCues } from "./motion.js";
import { actions } from "./reviewActions.js";
import {
  parseNote,
  speechRepairs,
  makeProposal,
  applicable,
  applyProposals,
} from "./reviewEdits.js";

function packet(header, parts) {
  const bytes = new TextEncoder().encode(JSON.stringify(header));
  const size = new DataView(new ArrayBuffer(4));
  size.setUint32(0, bytes.length, true);
  return new Blob([size, bytes, ...parts]);
}
async function sheet(images, signal, settings) {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  const cols = Math.min(images.length, 3);
  canvas.width = cols * 230;
  canvas.height = Math.ceil(images.length / cols) * 366;
  ctx.fillStyle = "#17171b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const [i, url] of images.entries()) {
    const img = new Image();
    img.src = url;
    await img.decode();
    const s = Math.min(222 / img.width, 330 / img.height);
    const x = (i % cols) * 230,
      y = Math.floor(i / cols) * 366;
    ctx.drawImage(
      img,
      x + (230 - s * img.width) / 2,
      y + 29,
      s * img.width,
      s * img.height,
    );
    ctx.fillStyle = "white";
    ctx.font = "bold 17px monospace";
    ctx.fillText(String(i + 1), x + 10, y + 21);
  }
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.91),
  );
  return (await localRequest("visual", blob, signal, settings)).note;
}
function sample(rows, n) {
  if (rows.length <= n) return rows;
  return Array.from(
    { length: n },
    (_, i) => rows[Math.round((i * (rows.length - 1)) / (n - 1))],
  );
}
const frameTime = (c) => +(c.start + (c.end - c.start) * 0.85).toFixed(3);
function suggestions(p, a, rows) {
  const findings = [];
  const warn = (label, c, ops = [], at = c?.start ?? 0, kind = "Check") => {
    if (findings.some((x) => x.label === label && x.target === c?.id)) return;
    const item = makeProposal(
      p,
      { target: c?.id, at, label, request: label },
      ops,
      kind,
    );
    if (!c || !applicable(p, item)) item.ops = [];
    findings.push(item);
  };
  for (const issue of review(p, layout).issues) {
    const c = p.clips.find((c) => c.id === issue.id);
    const op = {
      "Repeated animation": "simple",
      "Fast reading": "simple",
      "Small type": "reset",
    }[issue.label];
    warn(issue.label, c, op ? [op] : []);
  }
  const [w, h] = dimensions(p.ratio),
    ctx = document.createElement("canvas").getContext("2d");
  for (const [i, c] of rows.entries()) {
    const d = c.end - c.start;
    if (c.voiceAt != null && Math.abs(c.start - c.voiceAt) > 0.14)
      warn("Caption shifted from the matched voice", c, ["sync"]);
    if (d < 0.34 && !c.slate && c.anim !== "Fade")
      warn("Short animation window", c, ["simple"]);
    if (
      c.scene &&
      i >= 2 &&
      c.scene === rows[i - 1].scene &&
      c.scene === rows[i - 2].scene &&
      !c.sceneLock
    )
      warn("Three similar reveals", c, ["simple"]);
    if (c.slate || c.soloLogo) {
      const keys = c.soloLogo
        ? ["logo"]
        : ["heading", "ios", "android", "stores", "logo"];
      const boxes = keys.map((k) => partBox(c, w, h, k));
      if (overlap(boxes)) warn("Overlapping end card elements", c, ["reset"]);
    } else if (!c.scene) {
      const b = layout(ctx, p, c, w, h, c.end - 0.001);
      if (b?.boxes && overlap([...b.boxes.values()]))
        warn("Overlapping text blocks", c, ["reset"]);
      if (b && b.fit < 0.64) warn("Type squeezed to fit", c, ["smaller"]);
    }
    const image = a.samples.find((s) => s.at === frameTime(c));
    if (image && image.contrast < 9 && !c.slate)
      warn("Very low frame contrast", c, ["simple"], image.at);
    if (
      image?.text &&
      !c.scene &&
      !c.slate &&
      !c.logoReveal &&
      !c.hookText &&
      c.text.length >= 9
    ) {
      const seen = image.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
      const words = c.text.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || [];
      if (words.length >= 2 && !words.some((w) => seen.includes(w)))
        warn("OCR could not confirm the caption", c, [], image.at);
    }
    if (a.audio) {
      const db = a.audio.db.slice(
        Math.floor(c.start * 50),
        Math.ceil(c.end * 50),
      );
      if (p.voice && !p.textOnly && db.length > 12 && db.every((v) => v < -56))
        warn("No audible speech under this line", c);
      if (!c.fxMuted && p.sfx && p.sfxVolume !== 0) {
        const hits = sceneCues(p, c);
        if (
          hits.some((e) =>
            a.audio.db
              .slice(Math.floor(e.at * 50), Math.floor(e.at * 50) + 6)
              .every((v) => v < -65),
          )
        )
          warn("Check missing sound cue", c);
        if ((c.fxLevel ?? 1) > 1.3 && db.filter((v) => v > -8).length > 2)
          warn("Loud mix around an effect", c, ["soft"]);
      }
    }
  }
  for (const [x, y] of a.flat) {
    const t = (x + y) / 2,
      c = active(p, "text", t);
    if (y - x > 0.23 && c && t > c.start + 0.1 && !c.slate)
      warn("Empty frame during a caption", c, ["simple"], t);
    else if (!c && y - x > 0.48 && y < duration(p) - 0.05)
      warn("Check blank gap", null, [], t);
  }
  for (let i = 1; i < a.flashes.length; i++)
    if (a.flashes[i] - a.flashes[i - 1] < 0.14) {
      const t = a.flashes[i - 1];
      warn(
        "Rapid background change",
        active(p, "text", t + 0.01),
        ["simple"],
        t,
      );
    }
  if (!a.audio && p.voice && !p.textOnly) warn("Missing narration track", null);
  if (a.audio?.peak > 0.99) warn("Mix approaches clipping", null);
  if (a.audio && Math.abs(a.audio.seconds - a.seconds) > 0.12)
    warn("Audio and video lengths differ", null);
  return findings;
}
function overlap(boxes) {
  return boxes.some((b, i) =>
    boxes
      .slice(0, i)
      .some(
        (a) =>
          Math.min(a.x + a.bw, b.x + b.bw) - Math.max(a.x, b.x) >
            0.1 * Math.min(a.bw, b.bw) &&
          Math.min(a.y + a.bh, b.y + b.bh) - Math.max(a.y, b.y) >
            0.15 * Math.min(a.bh, b.bh),
      ),
  );
}
async function checkSpeech(blob, rows, signal, stage, settings) {
  stage("Whisper · checking caption starts against the rendered mix");
  const decoded = await audio.decodeAudioData(await blob.arrayBuffer());
  const { words } = await localRequest(
    "voice",
    await mono(decoded),
    signal,
    settings,
  );
  const lines = rows.filter((c) => c.text && !c.slate && !c.soloLogo);
  const tokens = lines.map((c) => c.text.trim().split(/\s+/));
  const hits = matchWords(tokens.flat(), words);
  const spoken = new Map();
  let offset = 0;
  for (const [i, c] of lines.entries()) {
    const line = hits.slice(offset, (offset += tokens[i].length));
    const first = line[0];
    if (
      first?.confidence >= 0.68 &&
      line.filter(Boolean).length >= line.length * 0.5
    )
      spoken.set(c.id, first.start);
  }
  return spoken;
}
async function scan(p, deep, signal, stage, settings, voice, onFrames) {
  const rows = p.mute.text
    ? []
    : p.clips
        .filter((c) => c.track === "text")
        .sort((a, b) => a.start - b.start);
  if (duration(p) > 610)
    throw Error("Review works on reels up to ten minutes.");
  const blob = await renderMP4(
    p,
    720,
    30,
    (v) => stage("Rendering preview · " + Math.round(100 * v) + "%"),
    signal,
  );
  stage("Checking every decoded frame and the audio mix");
  const times = sample(rows, 80).map(frameTime);
  if (!times.length) times.push(duration(p) / 2);
  const a = await localRequest(
    "audit",
    packet({ times, deep }, [blob]),
    signal,
    settings,
  );
  const findings = suggestions(p, a, rows);
  onFrames?.(sample(a.samples, 6));
  if (
    deep &&
    a.audio &&
    p.voice &&
    !p.textOnly &&
    rows.length &&
    !p.mute.voice
  ) {
    try {
      if (!voice) throw Error();
      const spoken = await checkSpeech(blob, rows, signal, stage, settings);
      a.matched = spoken.size;
      const repairs = speechRepairs(p, rows, spoken);
      findings.push(...repairs);
      for (const c of rows) {
        const start = spoken.get(c.id);
        if (
          start == null ||
          repairs.some((r) =>
            r.adjustments.some((x) => x.id === c.id && x.voiceAt != null),
          ) ||
          Math.abs(start - c.start) < 0.32 ||
          findings.some((x) => x.target === c.id && x.ops.includes("sync"))
        )
          continue;
        const item = makeProposal(
          p,
          {
            target: c.id,
            at: c.start,
            label: "Check speech onset near " + start.toFixed(2) + "s",
            request: "Check rendered voice timing",
          },
          [],
        );
        item.source = "Check";
        findings.push(item);
      }
    } catch {
      signal.throwIfAborted();
      a.warning =
        "Rendered speech matching unavailable. Check timing manually. ";
    }
  }
  return { a, rows, findings };
}
export async function analyzeReel(p, mode, ai, settings, signal, stage) {
  const status = await localRequest("status", null, signal);
  if (!status.vision)
    throw Error("Run Install Local AI.cmd to set up the local video checker.");
  const deep = ai && mode !== "Quick";
  let vision = "",
    visionTask,
    visionWarning = "";
  // The decoded frames are ready. Whisper and visual analysis have no dependency on each other.
  const startVision = (frames) => {
    if (deep && status.visualReasoning && frames.length) {
      stage("Qwen2.5-VL · inspecting selected frames");
      visionTask = sheet(
        frames.map((x) => x.image),
        signal,
        settings,
      ).then(
        (note) => {
          vision = note;
        },
        () => {
          visionWarning = "Vision sheet unavailable. Used CLIP and OCR.";
        },
      );
    }
  };
  const original = await scan(
    p,
    deep,
    signal,
    stage,
    settings,
    status.voice,
    startVision,
  );
  const { a, rows } = original;
  if (visionTask && !vision) stage("Qwen2.5-VL · inspecting selected frames");
  await visionTask;
  signal.throwIfAborted();
  let findings = original.findings,
    passes = 1,
    warning = (a.warning || "") + visionWarning,
    rechecked;
  const selected = sample(a.samples, 6);
  if (deep && status.director && rows.length) {
    stage("Creative critic · reviewing pace, type and visual evidence");
    const subset = sample(
      rows.filter((c) => !c.slate && !c.soloLogo && !c.sceneLock),
      16,
    );
    if (subset.length)
      try {
        const lines = subset.map((c) => {
          const img = a.samples.find((x) => x.at === frameTime(c));
          return {
            caption: c.text.slice(0, 100),
            seconds: +(c.end - c.start).toFixed(2),
            motion: c.scene || c.anim,
            ocr: img?.text,
            kind: img?.kind,
            framePanel: selected.includes(img)
              ? selected.indexOf(img) + 1
              : undefined,
          };
        });
        const { picks } = await localRequest(
          "director",
          JSON.stringify({ task: "critic", vision, lines }),
          signal,
          settings,
        );
        for (const [i, c] of subset.entries()) {
          const k = picks[i]?.find(
            (x) =>
              x !== "keep" &&
              (!Object.hasOwn(scenes, x) || visualEnabled(p, x)),
          );
          if (!k || findings.some((f) => f.target === c.id)) continue;
          const item = makeProposal(
            p,
            {
              target: c.id,
              at: c.start,
              label: actions[k],
              request: actions[k],
            },
            [k],
            "Creative critic",
          );
          if (applicable(p, item)) findings.push(item);
        }
      } catch (e) {
        signal.throwIfAborted();
        warning += " Creative critic unavailable. Technical checks finished.";
      }
  }
  if (mode === "Maximum" && ai) {
    const fixes = findings.filter((x) => x.ops.length && x.source === "Check");
    if (fixes.length) {
      stage("Checking proposed repairs");
      const checked = await scan(
        applyProposals(p, fixes),
        true,
        signal,
        stage,
        settings,
        status.voice,
      );
      passes++;
      const unresolved = checked.findings;
      rechecked = {
        before: original.findings.filter((x) => x.source === "Check").length,
        after: unresolved.length,
        frames: checked.a.frames,
      };
      findings = findings.map((x) =>
        fixes.includes(x)
          ? {
              ...x,
              verified:
                unresolved.length < rechecked.before &&
                !unresolved.some((z) =>
                  x.adjustments
                    ? (z.adjustments ||
                        z.label.startsWith("Check speech onset")) &&
                      z.targets.some((t) => x.targets.includes(t))
                    : z.label === x.label && z.target === x.target,
                ),
            }
          : x,
      );
    }
  }
  return {
    matched: a.matched,
    frames: a.frames,
    seconds: a.seconds,
    audio: a.audio?.seconds,
    peak: a.audio?.peak,
    vision,
    warning,
    samples: selected,
    passes,
    read: deep ? a.samples.length : 0,
    findings,
    rechecked,
  };
}

export async function interpret(
  p,
  notes,
  ai,
  settings,
  signal,
  stage,
  retry = false,
) {
  let predictions = [],
    warning = "",
    vision = "",
    observed = [];
  const directions = notes.filter((n) => n.director);
  if (directions.length) {
    const { directRanges } = await import("./directorRender.js");
    const rest = notes.filter((n) => !n.director);
    if (rest.some((n) => n.syncMouth))
      throw Error(
        "Apply voice lip sync and other Director edits in separate batches.",
      );
    const rendered = await directRanges(
      p,
      directions,
      ai,
      settings,
      signal,
      stage,
      retry,
    );
    try {
      const other = rest.length
        ? await interpret(p, rest, ai, settings, signal, stage, retry)
        : { changes: [], warning: "", vision: "" };
      const linked = new Set(
        rendered.flatMap((n) => n.patches?.map((x) => x.take.index) || []),
      );
      for (const proposal of other.changes) {
        if (proposal.patches?.some((x) => linked.has(x.take.index))) {
          delete proposal.patches;
          proposal.ops = [];
          proposal.reason =
            "Already retaken with the matching performance. Choose one voice edit for this line.";
        }
      }
      return { ...other, changes: [...rendered, ...other.changes] };
    } catch (e) {
      disposeRenders(rendered);
      throw e;
    }
  }
  // Keep voice recordings out of the OCR and visual edit classifier.
  const recordings = notes.filter((n) => parseNote(n.request)[0] === "retake");
  if (recordings.length) {
    const rest = notes.filter((n) => !recordings.includes(n));
    const result = rest.length
      ? await interpret(p, rest, ai, settings, signal, stage, retry)
      : { changes: [], warning: "", vision: "" };
    const takes = ai
      ? await (
          await import("./voiceRepair.js")
        ).recordChanges(p, recordings, settings, signal, stage, retry)
      : recordings.map((n) => ({
          ...n,
          source: "Voice",
          ops: [],
          targets: [],
          reason: "Enable AI Powered to re-record narration with local Turbo.",
        }));
    if (ai && p.sceneAsset && recordings.some((n) => n.syncMouth)) {
      const { directRanges } = await import("./directorRender.js");
      const staged = [];
      try {
        for (const [i, requests] of takes.entries()) {
          if (!recordings[i].syncMouth) continue;
          for (const item of requests) {
            const take = item.patches?.[0]?.take;
            if (!take) continue;
            const visual = p.clips.findLast(
              (c) =>
                c.track === "visual" && c.start <= take.at && take.at < c.end,
            );
            if (!visual?.isHook || visual.asset !== p.sceneAsset) continue;
            const [change] = await directRanges(
              p,
              [
                {
                  ...item,
                  at: take.at,
                  end: take.until,
                  fields: {},
                  voicePatches: item.patches,
                },
              ],
              ai,
              settings,
              signal,
              stage,
              retry,
            );
            if (!change?.render) {
              delete item.patches;
              item.ops = [];
              item.reason =
                change?.reason ||
                "Could not sync this shot. Retry with audio only.";
              continue;
            }
            staged.push(change);
            Object.assign(item, change, { ops: ["direct", "retake"] });
          }
        }
      } catch (e) {
        disposeRenders(staged);
        throw e;
      }
    }
    return {
      ...result,
      changes: notes.flatMap((n) =>
        recordings.includes(n)
          ? takes[recordings.indexOf(n)]
          : result.changes[rest.indexOf(n)],
      ),
    };
  }
  const local = notes.map((n) => parseNote(n.request));
  if (ai && !local.every((ops) => /^(voice|music|rewrite)/.test(ops[0]))) {
    try {
      const status = await localRequest("status", null, signal);
      const images = notes.map((n) => n.crop);
      if (status.vision && images.every(Boolean)) {
        stage("Inspecting marked regions");
        const bytes = await Promise.all(
          images.map(async (url) => (await fetch(url)).blob()),
        );
        observed = (
          await localRequest(
            "audit",
            packet({ images: bytes.map((x) => x.size) }, bytes),
            signal,
            settings,
          )
        ).images;
      }
      if (status.visualReasoning && notes.some((n) => n.box)) {
        stage("Reading the marked areas with Qwen2.5-VL");
        try {
          vision = await sheet(images.slice(0, 6), signal, settings);
        } catch (e) {
          signal.throwIfAborted();
          warning = "Used OCR for marked regions.";
        }
      }
      if (status.director && (retry || local.some((x) => !x.length))) {
        stage("Interpreting the edit queue");
        const lines = notes.map((n, i) => ({
          request: n.request,
          caption: p.clips.find((c) => c.id === n.target)?.text?.slice(0, 125),
          crop: observed[i],
          region: n.box,
          word: n.word,
        }));
        predictions = (
          await localRequest(
            "director",
            JSON.stringify({
              task: "feedback",
              lines,
              vision,
              temperature: retry ? 0.42 : 0,
            }),
            signal,
            settings,
          )
        ).picks;
      }
    } catch (e) {
      signal.throwIfAborted();
      warning += " Local AI unavailable. Using supported commands.";
    }
  }
  const changes = notes.map((n, i) => {
    const ops =
      local[i].length && (!retry || /^(voice|music|rewrite)/.test(local[i][0]))
        ? local[i]
        : predictions[i] || local[i];
    const item = makeProposal(p, { ...n, observation: observed[i]?.text }, ops);
    if (applicable(p, item)) return item;
    const track = ops[0]?.match(/^(music|voice)/)?.[0];
    return {
      ...item,
      ops: [],
      reason: track
        ? item.targets.length
          ? "This track is already at that setting."
          : "No " +
            track +
            " clip here. Choose a different time or This reel only."
        : undefined,
    };
  });
  return { changes, warning, vision };
}
