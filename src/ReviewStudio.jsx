import { ActiveTasks } from "./Performance.jsx";
import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  ArrowLeft,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  PenLine,
  SquareDashedMousePointer,
  Scan,
  Type,
  Crop,
  Trash2,
  Check,
  Sparkles,
  Plus,
  Undo2,
  LoaderCircle,
  ScanEye,
  Send,
  ArrowRight,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { captionReading, noteRange, wantsShot } from "./directorIntent.js";
import { storeReviewFiles, disposeRenders } from "./media.js";
const DirectorPanel = React.lazy(() => import("./DirectorPanel.jsx"));
import { audioIntent } from "./reviewVoice.js";
import { audio, videoAt, schedule, pauseVideo, store } from "./media.js";
import { active, clamp, duration, dimensions, id } from "./model.js";
import { layout } from "./typography.js";
import { draw } from "./render.js";
import { analyzeReel, interpret } from "./audit.js";
import {
  modes,
  scopes,
  roleOf,
  applyProposals,
  reusable,
} from "./reviewEdits.js";
import { actions } from "./reviewActions.js";
import { activeProfile, original } from "./learning.js";
import "./review.css";

const tools = [
  ["Frame", Scan],
  ["Box", SquareDashedMousePointer],
  ["Pen", PenLine],
  ["Crop", Crop],
  ["Text", Type],
];
const ts = (t) => {
  const cs = Math.round(t * 100);
  return String(Math.floor(cs / 6000)).padStart(2, "0") +
    ":" + ((cs % 6000) / 100).toFixed(2).padStart(5, "0");
};
const mid = (c) => c.start + 0.78 * (c.end - c.start);
function capture(canvas, box) {
  const b = box || { x: 0, y: 0, w: 1, h: 1 };
  const w = canvas.width * b.w,
    h = canvas.height * b.h;
  const s = Math.min(1, 480 / Math.max(w, h));
  const crop = document.createElement("canvas");
  crop.width = Math.max(1, Math.round(w * s));
  crop.height = Math.max(1, Math.round(h * s));
  crop
    .getContext("2d")
    .drawImage(
      canvas,
      b.x * canvas.width,
      b.y * canvas.height,
      w,
      h,
      0,
      0,
      crop.width,
      crop.height,
    );
  return crop.toDataURL("image/jpeg", 0.88);
}
function extent(path) {
  const xs = path.map((p) => p[0]),
    ys = path.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
export function ReviewSettings({
  studio,
  setStudio,
  ai,
  launch,
  available,
  ready,
}) {
  const mode = studio.settings.reviewMode || "Off";
  const profile = activeProfile(studio);
  return (
    <div className="rs-card">
      <h2>Review after generation</h2>
      <p>
        Scan a rendered 720p preview at 30 fps. Proposed edits wait for
        approval. Run a review any time from Ask AI.
      </p>
      {modes.map((m, i) => (
        <button
          key={m}
          className="rv-mode"
          aria-pressed={mode === m}
          onClick={() =>
            setStudio((s) => ({
              ...s,
              settings: { ...s.settings, reviewMode: m },
            }))
          }
        >
          <b>{m}</b>
          <span>
            {
              [
                "Open Ask AI manually.",
                "Check every frame, caption layout, audio and timing.",
                "Add sampled vision, text recognition and creative suggestions.",
                "Render proposed repairs once more and recheck the result.",
              ][i]
            }
          </span>
          {mode === m && <Check size={17} />}
        </button>
      ))}
      <p>
        {!ai
          ? "AI Powered is off. Automatic reviews use Quick."
          : ready
            ? "Qwen2.5-VL · CLIP · OCR · Qwen3 available locally."
            : "Local CLIP and OCR are used when available. Run Install Review Vision.cmd for optional Qwen2.5-VL."}
      </p>
      <button className="rs-main" disabled={!available} onClick={launch}>
        <ScanEye size={16} />
        Open review studio
      </button>
      {profile !== original && (
        <>
          <h4>Remembered edits · {profile.name}</h4>
          {!profile.reviewRules?.length && (
            <p>
              Accept an edit with Remember in profile to reuse it for similar
              scenes.
            </p>
          )}
          {profile.reviewRules?.map((r, i) => (
            <div className="rs-line" key={i}>
              <span>
                {r.role} · {r.ops.map((k) => actions[k]).join(", ")}
              </span>
              <button
                aria-label="Forget edit"
                onClick={() =>
                  setStudio((s) => ({
                    ...s,
                    profiles: s.profiles.map((x) =>
                      x.id !== profile.id
                        ? x
                        : {
                            ...x,
                            reviewRules: x.reviewRules.filter(
                              (_, j) => j !== i,
                            ),
                          },
                    ),
                  }))
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
export function ReviewStudio({
  p,
  start,
  studio,
  ai,
  close,
  commit,
  auto,
  initialTab,
}) {
  const [when, time] = useState(start),
    [playing, play] = useState(false),
    [quiet, mute] = useState(false);
  const [tool, choose] = useState("Frame"),
    [points, mark] = useState([]),
    [word, pick] = useState(null),
    [target, select] = useState("");
  const [request, write] = useState(""),
    [scope, scopeTo] = useState(scopes[0]),
    [end, until] = useState(""),
    [notes, queue] = useState([]);
  const [tab, open] = useState(auto ? "Review" : initialTab || "Ask AI"),
    [report, show] = useState(null);
  const [mode, setMode] = useState(
    auto ||
      (["Deep", "Maximum"].includes(studio.settings.reviewMode) && ai
        ? studio.settings.reviewMode
        : "Quick"),
  );
  const [items, propose] = useState([]),
    [enabled, enable] = useState([]),
    [after, compare] = useState(false),
    [stage, busy] = useState(""),
    [error, tell] = useState(""),
    [vision, describe] = useState("");
  const canvas = useRef(),
    task = useRef(),
    path = useRef(),
    clock = useRef(start),
    started = useRef(false);
  const [w, h] = dimensions(p.ratio),
    total = duration(p);
  const profile = activeProfile(studio);
  const selected = useMemo(
    () => items.filter((x) => enabled.includes(x.id)),
    [items, enabled],
  );
  const [reading, readAs] = useState(""),
    [voiceChoice, chooseVoice] = useState(""),
    [syncMouth, setSyncMouth] = useState(false),
    [profiles, setProfiles] = useState([]);
  const [panel, direct] = useState(false),
    [fields, setFields] = useState({}),
    [suggest, setSuggest] = useState(false),
    [match, setMatch] = useState(false);
  const renders = useRef([]);
  const directing = panel || wantsShot(request);
  const typedRange = noteRange(request);
  const intent = !directing && !captionReading(request) && audioIntent(request);
  function resetDirector() {
    direct(false);
    setFields({});
    setSuggest(false);
    setMatch(false);
  }
  const canQueue =
    !!request.trim() || (panel && Object.keys(fields).length > 0);
  const needsTake = intent === "retake";
  useEffect(() => {
    if (!needsTake) return;
    let alive = true;
    store("script-draft-v1")
      .then((d) => {
        if (alive)
          setProfiles((d?.voices || []).map(({ id, name }) => ({ id, name })));
      })
      .catch((e) => tell(e.message));
    return () => {
      alive = false;
    };
  }, [needsTake]);
  const [prepared, setPrepared] = useState(null);
  const hasVoice = selected.some((n) => n.patches?.length);
  const ready = hasVoice && prepared?.selection === selected ? prepared : null;
  useEffect(() => {
    if (!hasVoice) {
      setPrepared(null);
      return;
    }
    let disposed = false,
      job;
    play(false);
    (async () => {
      const { voicePreview, adoptVoice } = await import("./voiceRepair.js");
      if (disposed) return;
      job = await voicePreview(p, selected);
      if (disposed) {
        job.dispose();
        return;
      }
      setPrepared({ selection: selected, job, project: adoptVoice(p, job) });
    })().catch((e) => {
      if (!disposed) tell(e.message);
    });
    return () => {
      disposed = true;
      if (job && !job.kept) job.dispose();
    };
  }, [p, selected, hasVoice]);
  const preview = useMemo(
    () => (after ? applyProposals(ready?.project || p, selected) : p),
    [p, after, selected, ready],
  );
  const pendingVoice = hasVoice && !ready;
  const playUntil = useRef();
  const returnFrame = useRef();
  const [auditionId, replay] = useState(0);
  function audition(take, useAfter) {
    audio.resume();
    mute(false);
    if (playUntil.current == null) returnFrame.current = when;
    seek(take.at);
    compare(useAfter);
    playUntil.current = take.until;
    replay((x) => x + 1);
    play(true);
  }
  const [frameInput, editFrame] = useState(null);
  const current = Math.min(when, total - 0.0001);
  const clip =
    p.clips.find((c) => c.id === target) ||
    active(p, "text", current) ||
    active(p, "visual", current) ||
    (intent &&
      (active(p, "voice", current) ||
        active(p, "music", current) ||
        p.clips.find((c) => c.track === "voice")));
  const box = points.length >= 2 ? extent(points) : null;
  const toolsDisabled = !!stage || !!items.length;
  const reset = () => {
    mark([]);
    pick(null);
    select("");
    path.current = null;
  };
  function seek(t) {
    playUntil.current = undefined;
    play(false);
    reset();
    const pos = clamp(t, 0, total - 0.0001);
    clock.current = pos;
    time(pos);
  }
  function toggle() {
    if (pendingVoice) return;
    playUntil.current = undefined;
    if (playing) {
      play(false);
      return;
    }
    reset();
    audio.resume();
    if (clock.current >= total - 0.04) seek(0);
    play(true);
  }
  useEffect(() => {
    if (stage) return;
    let disposed = false,
      raf,
      stop;
    const paint = () => {
      if (!disposed && canvas.current)
        draw(canvas.current, preview, clock.current);
    };
    if (!playing) {
      videoAt(preview, clock.current, false, true)
        .then(paint)
        .catch((e) => { if (!disposed) tell(e.message); });
    } else {
      const start = clock.current;
      let origin;
      const tick = () => {
        if (disposed) return;
        clock.current = Math.min(
          total - 0.0001,
          start + audio.currentTime - origin,
        );
        if (playUntil.current != null &&
            clock.current >= Math.min(total - 0.001, playUntil.current)) {
          seek(returnFrame.current);
          return;
        }
        time(clock.current);
        videoAt(preview, clock.current, true);
        paint();
        if (clock.current >= total - 0.001) play(false);
        else raf = requestAnimationFrame(tick);
      };
      videoAt(preview, start, true, true)
        .then(() => {
          if (disposed) return;
          origin = audio.currentTime;
          if (!quiet) stop = schedule(preview, audio, start);
          tick();
        })
        .catch((e) => {
          if (disposed) return;
          play(false);
          tell(e.message);
        });
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      stop?.();
      pauseVideo();
    };
  }, [preview, playing, quiet, !!stage, playing ? 0 : when, auditionId]);
  useEffect(
    () => () => {
      task.current?.abort();
      disposeRenders(renders.current);
    },
    [],
  );
  function leave() {
    if (stage) {
      task.current?.abort();
      return;
    }
    if (
      (notes.length || items.length || request.trim()) &&
      !confirm("Discard unaccepted review edits and close?")
    )
      return;
    close(when);
  }
  useEffect(() => {
    const key = (e) => {
      if (stage || e.target.closest("textarea,input,select,button")) return;
      if (e.key === "Escape") leave();
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        seek(when + (e.key === "ArrowLeft" ? -1 : 1) / 30);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function pos(e) {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      clamp((e.clientX - r.left) / r.width, 0, 1),
      clamp((e.clientY - r.top) / r.height, 0, 1),
    ];
  }
  function down(e) {
    if (toolsDisabled) return;
    play(false);
    open("Ask AI");
    tell("");
    reset();
    const pt = pos(e);
    if (tool === "Frame") return;
    if (tool === "Text") {
      const text = active(p, "text", current);
      if (!text) return tell("No active text here. Move to a caption first.");
      if (!text.scene && !text.slate && !text.soloLogo) {
        const b = layout(
          canvas.current.getContext("2d"),
          p,
          text,
          w,
          h,
          current,
        );
        for (const [key, r] of b?.boxes || []) {
          if (
            pt[0] * w >= r.x &&
            pt[0] * w <= r.x + r.bw &&
            pt[1] * h >= r.y &&
            pt[1] * h <= r.y + r.bh
          ) {
            select(key);
            mark([
              [r.x / w, r.y / h],
              [(r.x + r.bw) / w, (r.y + r.bh) / h],
            ]);
            return;
          }
        }
      }
      select(text.id);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    path.current = [pt];
    mark([pt]);
  }
  function drag(e) {
    if (!path.current || !e.currentTarget.hasPointerCapture(e.pointerId))
      return;
    const list =
      tool === "Pen" ? [...path.current, pos(e)] : [path.current[0], pos(e)];
    path.current = list;
    mark(list);
  }
  function up(e) {
    drag(e);
    if (path.current) {
      const r = extent(path.current);
      if (r.w < 0.012 || r.h < 0.009) mark([]);
    }
    path.current = null;
  }
  async function add() {
    const anchor = typedRange
      ? active(p, "text", typedRange.at) ||
        active(p, "visual", typedRange.at) ||
        active(p, "voice", typedRange.at) ||
        active(p, "music", typedRange.at)
      : clip;
    if (!anchor) return tell("Select a caption or visual on the timeline.");
    if (!canQueue) return tell("Describe a change first.");
    const at = typedRange?.at ?? when;
    const to = typedRange?.end ?? (end !== "" ? +end : null);
    if (
      typedRange &&
      end !== "" &&
      (Math.abs(+end - to) > 0.001 || Math.abs(at - when) > 0.001)
    )
      return tell(
        "Use the same range in the note and time fields, or remove one.",
      );
    if (to != null && (to <= at || to > total + 0.00001))
      return tell("Choose an end time after this frame within the reel.");
    if (
      !directing &&
      captionReading(request) &&
      (anchor.track !== "text" ||
        anchor.slate ||
        anchor.soloLogo ||
        scope !== scopes[0] ||
        to > anchor.end)
    ) {
      return tell(
        "Choose a single editable caption. Keep the range inside that line.",
      );
    }
    if (notes.length >= 12)
      return tell("Apply this batch of 12 before adding more.");
    if (
      !directing &&
      ["Box", "Crop", "Pen"].includes(tool) &&
      (!box || box.w < 0.01 || box.h < 0.008)
    )
      return tell("Mark an area on the preview first.");
    play(false);
    if (!intent && !directing) {
      await videoAt(p, at, false, true);
      if (!canvas.current) return;
      draw(canvas.current, p, at);
    }
    const m = {
      id: id(),
      at,
      target: anchor.id,
      scope: to != null ? scopes[0] : scope,
      tool: directing ? "Director" : intent ? "Audio" : tool,
      ...(directing
        ? { director: true, fields, suggest, match: match && ai }
        : {}),
      word,
      box,
      points,
      request: request.trim(),
      ...(needsTake
        ? {
            reading: reading.trim(),
            voiceChoice,
            syncMouth: syncMouth && !!p.sceneAsset,
          }
        : {}),
      end: to,
      crop: intent || directing ? undefined : capture(canvas.current, box),
      image: intent || directing ? undefined : capture(canvas.current),
    };
    queue((prev) => [...prev, m]);
    write("");
    resetDirector();
    readAs("");
    chooseVoice("");
    setSyncMouth(false);
    until("");
    reset();
    choose("Frame");
    tell("");
  }
  function focus(n) {
    seek(n.at);
    select(n.target || "");
    mark(n.points || []);
    choose(n.tool === "Audio" || n.director ? "Frame" : n.tool || "Frame");
    pick(n.word ?? null);
  }
  async function run(which, retry = false) {
    if (task.current) return;
    play(false);
    tell("");
    describe("");
    const abort = new AbortController();
    task.current = abort;
    busy("Preparing local review");
    try {
      await new Promise((r) => setTimeout(r, 60));
      abort.signal.throwIfAborted();
      if (which === "Review") {
        const data = await analyzeReel(
          p,
          mode,
          ai,
          studio.settings,
          abort.signal,
          busy,
        );
        show(data);
        tell(data.warning);
      } else {
        const data = await interpret(
          p,
          notes,
          ai,
          studio.settings,
          abort.signal,
          busy,
          retry,
        );
        tell(data.warning);
        describe(data.vision);
        present(data.changes);
      }
    } catch (e) {
      if (!abort.signal.aborted) tell(e.message);
    } finally {
      task.current = null;
      busy("");
    }
  }
  useEffect(() => {
    if (auto && !started.current) {
      started.current = true;
      run("Review");
    }
  }, []);
  function present(list) {
    disposeRenders(renders.current);
    renders.current = list.filter((n) => n.render);
    propose(list);
    enable(
      list.filter((n) => n.ops.length && n.verified !== false).map((n) => n.id),
    );
    compare(true);
    const n = list.find((x) => x.ops.length);
    if (n?.patches || n?.render) seek(n.at);
    else if (n)
      seek(
        Math.min(
          n.end != null ? (n.end + n.at) / 2 : n.at + 0.24,
          (p.clips.find((c) => c.id === n.target)?.end ?? total) - 0.04,
        ),
      );
  }
  async function accept() {
    if (pendingVoice || task.current) return;
    const rules = selected
      .filter((n) => n.scope === scopes[3])
      .map((n) => ({ role: n.role, ops: n.ops.filter(reusable) }))
      .filter((x) => x.ops.length);
    const files = new Map();
    for (const item of selected.filter((n) => n.render)) {
      if (item.file) files.set(item.render.id, item.file);
      if (item.recovery) files.set(item.recovery.key, item.recovery.source);
    }
    if (ready) files.set(ready.job.next.id, ready.job.file);
    const next = applyProposals(ready?.project || p, selected);
    if (!files.size) return commit(next, rules, when);
    const controller = new AbortController();
    task.current = controller;
    play(false);
    busy("Saving selected changes");
    try {
      await storeReviewFiles(files, controller.signal);
      if (ready) ready.job.kept = true;
      for (const item of selected) if (item.render) item.kept = true;
      commit(next, rules, when);
    } catch (e) {
      tell(e.message);
    } finally {
      busy("");
      task.current = null;
    }
  }
  function discard() {
    disposeRenders(renders.current);
    renders.current = [];
    compare(false);
    propose([]);
    enable([]);
    reset();
    tell("");
  }
  const tabs = ["Ask AI", "Review"];
  return (
    <section
      className="rv"
      role="dialog"
      aria-modal="true"
      aria-label="AI Review Studio"
    >
      <header>
        <button className="rv-icon" aria-label="Close review" onClick={leave}>
          <ArrowLeft size={18} />
        </button>
        <h2>Review studio</h2>
        <span className="rv-name">{p.name}</span>
        <span className="grow" />
        <small>{ai ? "Local AI" : "Local tools"}</small>
        <button onClick={leave}>{stage ? "Cancel" : "Done"}</button>
      </header>
      <div className="rv-main">
        <div className="rv-stage">
          <div className="rv-tools">
            {items.length
              ? ["Before", "After"].map((k, i) => (
                  <button
                    key={k}
                    aria-pressed={after === !!i}
                    disabled={pendingVoice}
                    onClick={() => {
                      if (ready && !selected.some((n) => n.render)) seek(when);
                      compare(!!i);
                    }}
                  >
                    {k}
                  </button>
                ))
              : tools.map(([name, Icon]) => (
                  <button
                    key={name}
                    disabled={!!stage}
                    title={name}
                    aria-label={name}
                    aria-pressed={tool === name}
                    onClick={() => {
                      play(false);
                      open("Ask AI");
                      reset();
                      resetDirector();
                      choose(name);
                    }}
                  >
                    <Icon size={15} />
                    <span>{name}</span>
                  </button>
                ))}
          </div>
          <div className="rv-canvas">
            <div
              className="rv-sheet"
              style={{
                aspectRatio: w / h,
                width: "min(100cqw, " + (100 * w) / h + "cqh)",
              }}
            >
              <canvas
                ref={canvas}
                width={w}
                height={h}
                aria-label="Review preview"
              />
              <svg
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
                onPointerDown={down}
                onPointerMove={drag}
                onPointerUp={up}
                onPointerCancel={reset}
                aria-label="Mark preview"
                style={{ cursor: tool === "Frame" ? "default" : "crosshair" }}
              >
                {box &&
                  !playing &&
                  !items.length &&
                  (tool === "Pen" ? (
                    <polyline
                      points={points
                        .map((a) => a.map((x) => x * 1000).join(","))
                        .join(" ")}
                      stroke="#ff7296"
                      strokeWidth={3}
                      vectorEffect="non-scaling-stroke"
                      fill="none"
                    />
                  ) : (
                    <rect
                      x={box.x * 1000}
                      y={box.y * 1000}
                      width={box.w * 1000}
                      height={box.h * 1000}
                      stroke="#ff779d"
                      strokeDasharray={tool === "Crop" ? "6 3" : undefined}
                      fill="#ff52791c"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
              </svg>
            </div>
          </div>
          <footer>
            <input
              type="range"
              aria-label="Review timeline"
              value={when}
              min={0}
              max={total}
              step={0.001}
              disabled={!!stage}
              onChange={(e) => seek(+e.target.value)}
            />
            <div className="rv-line">
              <b>
                {ts(when)} <small>/ {ts(total)}</small>
              </b>
              <button
                aria-label="Previous frame"
                disabled={!!stage}
                onClick={() => seek(when - 1 / 30)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                aria-label={playing ? "Pause review" : "Play review"}
                disabled={!!stage || pendingVoice}
                className="rv-play"
                onClick={toggle}
              >
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button
                aria-label="Next frame"
                disabled={!!stage}
                onClick={() => seek(when + 1 / 30)}
              >
                <ChevronRight size={17} />
              </button>
              <span>
                <button
                  aria-label="Toggle review audio"
                  onClick={() => mute(!quiet)}
                >
                  {quiet ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </span>
            </div>
          </footer>
        </div>
        <aside>
          {!items.length && (
            <nav>
              {tabs.map((k, i) => (
                <button
                  key={k}
                  disabled={
                    !!stage || (i === 1 && !!(notes.length || request.trim()))
                  }
                  title={
                    i === 1 && (notes.length || request.trim())
                      ? "Finish your chat edits before reviewing"
                      : undefined
                  }
                  aria-pressed={tab === k}
                  onClick={() => {
                    open(k);
                    tell("");
                  }}
                >
                  {i ? <ScanEye size={15} /> : <Sparkles size={15} />}
                  {k}
                </button>
              ))}
            </nav>
          )}
          <div className="rv-scroll">
            {error && (
              <p className="rv-error" role="alert">
                {error}
              </p>
            )}
            {stage ? (
              <div className="rv-load" role="status">
                <LoaderCircle size={26} />
                <b>{stage}</b>
                <ActiveTasks />
                <p>Your original timeline stays unchanged.</p>
                <button onClick={() => task.current?.abort()}>
                  Cancel review
                </button>
              </div>
            ) : items.length ? (
              <>
                <h2>Proposed changes</h2>
                <p>
                  Check each edit and switch between Before and After. Only
                  checked edits will be applied.
                </p>
                {items.map((n) => (
                  <div key={n.id} className="rv-card">
                    <div className="rv-row">
                      <input
                        type="checkbox"
                        aria-label={"Include " + n.request}
                        disabled={!n.ops.length}
                        checked={enabled.includes(n.id)}
                        onChange={(e) =>
                          enable(
                            e.target.checked
                              ? [...enabled, n.id]
                              : enabled.filter((k) => k !== n.id),
                          )
                        }
                      />
                      <button
                        className="rv-link"
                        onClick={() =>
                          seek(
                            n.patches || n.render
                              ? n.at
                              : n.end != null
                                ? (n.end + n.at) / 2
                                : n.at + 0.18,
                          )
                        }
                      >
                        {ts(n.at)} · {n.source}
                      </button>
                      <button
                        className="rv-icon"
                        aria-label="Reject change"
                        onClick={() => {
                          if (items.length === 1) discard();
                          else {
                            disposeRenders([n]);
                            propose(items.filter((x) => x.id !== n.id));
                            enable(enabled.filter((k) => k !== n.id));
                          }
                        }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <b>{n.request}</b>
                    {n.render && (
                      <div className="rv-result">
                        <small>{n.description}</small>
                        <small>
                          {n.at.toFixed(3)}–{n.end.toFixed(3)}s ·{" "}
                          {n.render.last - n.render.first} frames{" "}
                          {n.render.restore ? "restored" : "rendered"}
                          {n.recovery ? " · Recovered draft" : ""}
                        </small>
                        <div className="rv-row">
                          <button
                            onClick={() =>
                              audition({ ...n, until: n.end }, false)
                            }
                          >
                            <Play size={13} />
                            Play original
                          </button>
                          <button
                            disabled={!enabled.includes(n.id) || pendingVoice}
                            onClick={() =>
                              audition({ ...n, until: n.end }, true)
                            }
                          >
                            <Play size={13} />
                            Play edit
                          </button>
                        </div>
                      </div>
                    )}
                    <p>
                      {n.reason ||
                        (n.render
                          ? n.patches?.length
                            ? "Scene and voice retake"
                            : "Scene direction"
                          : null) ||
                        n.ops.map((k) => actions[k]).join(" · ") ||
                        "No matching edit. Rephrase or select another caption."}
                    </p>
                    <small>
                      {n.targets.length}{" "}
                      {n.render
                        ? n.targets.length === 1
                          ? "shot"
                          : "shots"
                        : n.patches
                          ? n.targets.length === 1
                            ? "take"
                            : "takes"
                          : n.targets.length === 1
                            ? "clip"
                            : "clips"}{" "}
                      {n.verified === true
                        ? "· Rechecked"
                        : n.verified === false
                          ? "· Check manually"
                          : ""}
                    </small>
                    {n.patches?.map(({ take, name, matchedAt }) => (
                      <div key={take.index} className="rv-take">
                        <small>
                          Voice · {ts(take.at)}–{ts(take.until)} · {take.who} · {name}
                        </small>
                        <p>{take.text}</p>
                        {matchedAt != null && (
                          <small>Matched from {ts(matchedAt)} · Try again for a new recording</small>
                        )}
                        <small>
                          Reading · {take.parts.map((x) => x.text).join(" ")}
                        </small>
                        <div className="rv-row">
                          <button onClick={() => audition(take, false)}>
                            <Play size={13} />
                            Hear original
                          </button>
                          <button
                            disabled={!ready || !enabled.includes(n.id)}
                            onClick={() => audition(take, true)}
                          >
                            <Play size={13} />
                            Hear retake
                          </button>
                        </div>
                      </div>
                    ))}
                    {n.adjustments && (
                      <small>
                        {n.adjustments
                          .filter((x) => x.voiceAt != null)
                          .map((x) => ts(x.start))
                          .join(" · ")}
                      </small>
                    )}
                    {n.observation && (
                      <small>Read in crop · {n.observation}</small>
                    )}
                  </div>
                ))}
                {vision && (
                  <details>
                    <summary>Vision notes</summary>
                    <p>{vision}</p>
                  </details>
                )}
                <div className="rv-row">
                  <button onClick={discard}>
                    <Undo2 size={14} />
                    Back
                  </button>
                  {tab === "Ask AI" && (
                    <button onClick={() => run(tab, true)}>Try again</button>
                  )}
                  <button
                    onClick={() => {
                      discard();
                      if (tab === "Ask AI") queue([]);
                    }}
                  >
                    Reject all
                  </button>
                </div>
                <button
                  className="rv-primary"
                  disabled={!selected.length || pendingVoice}
                  onClick={accept}
                >
                  <Check size={16} />
                  {selected.length === items.length
                    ? "Accept all"
                    : "Accept selected"}{" "}
                  · {selected.length}
                </button>
              </>
            ) : tab === "Ask AI" ? (
              <>
                <div className="rv-row">
                  <h3>Mark a change</h3>
                  <b className="rv-time">{ts(when)}</b>
                </div>
                <p>
                  {tool === "Text"
                    ? "Click a caption, then choose a word or the full line."
                    : tool === "Frame"
                      ? "Pause on a frame or mark an area with the tools above."
                      : "Draw over the part you want to change. Your note includes the selected crop."}
                </p>
                <div className="rv-card">
                  <div className="rv-row">
                    <span className="rv-trunc">
                      {clip?.text || clip?.track || "No clip here"}
                    </span>
                    {box && (
                      <button
                        className="rv-icon"
                        aria-label="Clear mark"
                        onClick={reset}
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                  {tool === "Text" && clip?.text && (
                    <div className="rv-words">
                      {clip.text.split(/\s+/).map((x, i) => (
                        <button
                          key={i}
                          aria-pressed={word === i}
                          onClick={() => pick(i === word ? null : i)}
                        >
                          {x}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="rv-row">
                    <label>
                      At (s)
                      <input
                        type="number"
                        aria-label="Frame time"
                        min={0}
                        max={total}
                        step={0.01}
                        value={frameInput ?? Number(when.toFixed(3))}
                        onChange={(e) => {
                          const value = e.target.value;
                          editFrame(value);
                          if (value !== "") seek(Number(value));
                        }}
                        onBlur={() => editFrame(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                      />
                    </label>
                    <label>
                      Until (optional)
                      <input
                        type="number"
                        aria-label="Range end"
                        min={when}
                        max={total}
                        step={0.01}
                        placeholder="Scene end"
                        value={end}
                        onChange={(e) => {
                          until(e.target.value);
                          if (e.target.value) scopeTo(scopes[0]);
                        }}
                      />
                    </label>
                  </div>
                  <button
                    className="rv-direct-btn"
                    aria-label="Full Reel Director"
                    aria-expanded={panel}
                    onClick={() => {
                      if (panel) {
                        resetDirector();
                        return;
                      }
                      play(false);
                      reset();
                      choose("Frame");
                      direct(true);
                      if (scope === scopes[3]) scopeTo(scopes[0]);
                    }}
                  >
                    <span>
                      <Sparkles size={14} /> Full Reel Director
                    </span>
                    <span>{panel ? "−" : "+"}</span>
                  </button>
                  {panel && (
                    <React.Suspense
                      fallback={<small>Opening scene tools…</small>}
                    >
                      <DirectorPanel
                        p={p}
                        at={typedRange?.at ?? when}
                        end={typedRange?.end ?? end}
                        request={request}
                        fields={fields}
                        setFields={setFields}
                        scope={scope}
                        ai={ai}
                        suggest={suggest}
                        setSuggest={setSuggest}
                        match={match}
                        setMatch={setMatch}
                      />
                    </React.Suspense>
                  )}
                  {!request && !panel && p.voice && (
                    <button
                      className="rv-link"
                      onClick={() => {
                        play(false);
                        write("Retake this voice line");
                        scopeTo(scopes[0]);
                        choose("Frame");
                        reset();
                      }}
                    >
                      <Volume2 size={15} /> Retake voice
                    </button>
                  )}
                  <textarea
                    aria-label="Edit request"
                    maxLength={400}
                    placeholder={
                      panel
                        ? "Boy looks nervous, phone at ear, slowly zoom in…"
                        : "Direct the scene, fix pronunciation, lower music or change a caption…"
                    }
                    value={request}
                    onFocus={() => play(false)}
                    onChange={(e) => write(e.target.value)}
                  />
                  {!panel && directing && (
                    <small>
                      Director ·{" "}
                      {typedRange
                        ? typedRange.at + "–" + typedRange.end + "s"
                        : end !== ""
                          ? "Selected range"
                          : scope === scopes[0]
                            ? "Current shot"
                            : scope}
                      . Open controls to fine-tune.
                    </small>
                  )}
                  {needsTake ? (
                    <div className="rv-take">
                      <small>
                        Voice retake · Re-record the spoken line with local
                        Turbo. Captions stay in place.
                      </small>
                      {p.sceneAsset && (
                        <label>
                          <input
                            type="checkbox"
                            checked={syncMouth}
                            onChange={(e) => setSyncMouth(e.target.checked)}
                          />{" "}
                          Refresh mouth movement in the generated opening
                        </label>
                      )}
                      <small>
                        {syncMouth
                          ? "Renders the spoken range only. Apply other Director edits separately."
                          : "Audio only. Existing mouth animation stays unchanged."}
                      </small>
                      <input
                        type="text"
                        aria-label="Spoken line override"
                        maxLength={300}
                        value={reading}
                        onChange={(e) => readAs(e.target.value)}
                        placeholder="Optional · full line as it should sound"
                      />
                      <select
                        aria-label="Retake voice"
                        value={voiceChoice}
                        onChange={(e) => chooseVoice(e.target.value)}
                      >
                        <option value="">
                          Use original voice when available
                        </option>
                        <option value="default">Turbo original</option>
                        {profiles.map((v) => (
                          <option value={v.id} key={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                      <small>
                        Older reels use the current matching script’s cast.
                        Select a profile if it has changed.
                      </small>
                    </div>
                  ) : intent ? (
                    <small>
                      Choose a caption or time range for a local level change.
                      Choose This reel only for the whole track.
                    </small>
                  ) : null}
                  <select
                    aria-label="Change scope"
                    value={end || typedRange ? scopes[0] : scope}
                    disabled={!!end || !!typedRange}
                    onChange={(e) => scopeTo(e.target.value)}
                  >
                    {scopes.map((x, i) => (
                      <option
                        disabled={
                          i === 3 &&
                          (!ai || profile === original || !!intent || directing)
                        }
                        key={x}
                      >
                        {x}
                      </option>
                    ))}
                  </select>
                  {(end || typedRange) && !directing && (
                    <small>
                      Visual styles and levels stay inside this range. Timing,
                      sound effects and retakes use whole cues.
                    </small>
                  )}
                  {scope === scopes[3] && (
                    <small>
                      Reusable style edits apply to future {roleOf(clip || {})}{" "}
                      scenes in {profile.name}. Stamps and timing stay local.
                    </small>
                  )}
                  <button
                    className="rv-add"
                    disabled={!canQueue || !clip}
                    onClick={() => add().catch((e) => tell(e.message))}
                  >
                    <Plus size={15} />
                    Add to chat
                  </button>
                </div>
                <div className="rv-row">
                  <h3>Queued edits</h3>
                  <small>{notes.length} / 12</small>
                </div>
                {!notes.length && (
                  <p>
                    Collect multiple moments before previewing the batch. Your
                    media stays on this PC.
                  </p>
                )}
                {notes.map((n) => (
                  <div className="rv-note" key={n.id}>
                    <button onClick={() => focus(n)}>
                      {n.director ? (
                        <Sparkles size={17} />
                      ) : n.crop ? (
                        <img src={n.crop} alt={n.tool + " selection"} />
                      ) : (
                        <Volume2 size={18} />
                      )}
                      <div>
                        <small>
                          {ts(n.at)} {n.end ? "– " + ts(n.end) : ""} · {n.tool}
                        </small>
                        {n.request || Object.values(n.fields || {}).join(" · ")}
                      </div>
                    </button>
                    <button
                      className="rv-icon"
                      aria-label="Edit note"
                      onClick={() => {
                        focus(n);
                        write(n.request);
                        direct(!!n.director);
                        setFields(n.fields || {});
                        setSuggest(!!n.suggest);
                        setMatch(!!n.match);
                        readAs(n.reading || "");
                        chooseVoice(n.voiceChoice || "");
                        setSyncMouth(!!n.syncMouth);
                        scopeTo(n.scope);
                        until(n.end ?? "");
                        queue(notes.filter((x) => x.id !== n.id));
                      }}
                    >
                      <PenLine size={13} />
                    </button>
                    <button
                      className="rv-icon"
                      aria-label="Remove note"
                      onClick={() => queue(notes.filter((x) => x.id !== n.id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button
                  className="rv-primary"
                  disabled={!notes.length}
                  onClick={() => run(tab)}
                >
                  <Send size={15} />
                  Apply all changes{notes.length ? " · " + notes.length : ""}
                </button>
              </>
            ) : (
              <>
                <h3>Rendered review</h3>
                <p>
                  Render a local preview, check every frame and inspect the
                  audio mix. Deep adds visual samples. Maximum rechecks proposed
                  repairs.
                </p>
                <div className="rv-tools">
                  {modes.slice(1).map((m, i) => (
                    <button
                      disabled={!ai && i > 0}
                      key={m}
                      aria-pressed={mode === m}
                      onClick={() => setMode(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button className="rv-primary" onClick={() => run(tab)}>
                  <ScanEye size={16} />
                  Run review
                </button>
                {report && (
                  <>
                    <div className="rv-card">
                      <b>
                        {report.frames} frames · {report.passes} pass
                        {report.passes > 1 ? "es" : ""}
                      </b>
                      <p>
                        {report.audio
                          ? report.audio.toFixed(2) +
                            "s audio · Peak " +
                            (
                              20 * Math.log10(Math.max(report.peak, 0.00001))
                            ).toFixed(1) +
                            " dBFS"
                          : "No audio stream"}{" "}
                        · {report.read} OCR samples
                        {report.matched != null &&
                          " · " + report.matched + " voice matches"}
                      </p>
                      {report.rechecked && (
                        <p>
                          Recheck · {report.rechecked.frames} frames ·{" "}
                          {report.rechecked.before} → {report.rechecked.after}{" "}
                          technical flags
                        </p>
                      )}
                      <div className="rv-strip">
                        {report.samples.map((s) => (
                          <button
                            key={s.at}
                            title={s.text || ts(s.at)}
                            onClick={() => seek(s.at)}
                          >
                            <img src={s.image} alt={"Frame at " + ts(s.at)} />
                          </button>
                        ))}
                      </div>
                      {report.vision && (
                        <details>
                          <summary>Qwen2.5-VL notes</summary>
                          <p>{report.vision}</p>
                        </details>
                      )}
                    </div>
                    <h3>
                      {report.findings.length
                        ? report.findings.length + " review notes"
                        : "No issues detected"}
                    </h3>
                    {report.findings.map((n) => (
                      <button
                        className="rv-finding"
                        key={n.id}
                        onClick={() => {
                          seek(n.at);
                          if (!n.ops.length) open("Ask AI");
                        }}
                      >
                        <small>
                          {ts(n.at)} · {n.source}
                        </small>
                        {n.label}
                        <small>
                          {n.ops.map((k) => actions[k]).join(", ") ||
                            "Mark manually"}{" "}
                          →
                        </small>
                      </button>
                    ))}
                    <button
                      className="rv-primary"
                      disabled={!report.findings.some((n) => n.ops.length)}
                      onClick={() =>
                        present(report.findings.filter((n) => n.ops.length))
                      }
                    >
                      Preview suggestions <ArrowRight size={16} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
