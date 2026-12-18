import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource/anton/latin-400.css";
import "@fontsource/oswald/latin-600.css";
import "./style.css";
import {
  Undo2,
  Redo2,
  ChevronDown,
  Download,
  Images,
  FileText,
  Type,
  Music2,
  Palette,
  HelpCircle,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat2,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  X,
  RectangleVertical,
  CloudCheck,
  Folder,
  Clapperboard,
  Plus,
  SlidersHorizontal,
  RefreshCw,
  Save,
  FilePlus,
} from "lucide-react";
import {
  round,
  clamp,
  clock,
  ratios,
  dimensions,
  active,
  base,
  id,
  empty,
  demo,
  mediaClip,
  textClip,
  plan,
  analyzeTiming,
  timelineGap,
  fillHookGap,
  scriptCues,
  scriptOffset,
  tagCount,
  subtitleFile,
  duration,
} from "./model";
import {
  cache,
  store,
  prepare,
  importFile,
  audio,
  schedule,
  videoAt,
  pauseVideo,
  download,
} from "./media";
import { draw, renderMP4 } from "./render";
import SyncPreview from "./SyncPreview";
import SimplePanel from "./SimplePanel";
import Timeline from "./Timeline";
import {
  Button,
  Select,
  Media,
  Script,
  Inspector,
  AudioPanel,
  Styles,
} from "./Panels";
const tools = [
  ["Media", Images],
  ["Script", FileText],
  ["Text", Type],
  ["Audio", Music2],
  ["Styles", Palette],
];
const demoTime = 11.74;
const getInitial = (p) =>
  p.name === "The Long Way Home" ? Math.min(demoTime, duration(p)) : 0;
const cueAt = (p, t) =>
  active(p, "text", t) || active(p, "visual", t) || p.clips[0];
const projectKey = (simple) => (simple ? "simpleProject" : "project");
const versionsKey = (simple) => (simple ? "simpleVersions" : "versions");
function App({ initial, problem, initialSimple }) {
  const [simple, setSimple] = useState(initialSimple);
  const drafts = useRef({});
  const [showPreview, setShowPreview] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [saved, setSaved] = useState([]);
  useEffect(() => {
    let currentMode = true;
    setSaved([]);
    store(versionsKey(simple))
      .then((items) => {
        if (currentMode) setSaved(items || []);
      })
      .catch(() => {});
    return () => {
      currentMode = false;
    };
  }, [simple]);
  const [p, setP] = useState(initial),
    [time, setTime] = useState(getInitial(initial)),
    [selection, select] = useState(cueAt(initial, time)?.id);
  const [tab, setTab] = useState("Media"),
    [dialog, show] = useState(""),
    [playing, play] = useState(false),
    [loop, setLoop] = useState(false),
    [quiet, setQuiet] = useState(false),
    [locked, setLocked] = useState({}),
    [full, setFull] = useState(false),
    [status, setStatus] = useState("Saved locally"),
    [message, tell] = useState(problem),
    [mobile, setMobile] = useState(""),
    [busy, setBusy] = useState(false),
    [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(null),
    [res, setRes] = useState(1080),
    [fps, setFps] = useState(30),
    [marks, setMarks] = useState([]),
    [size, setSize] = useState([240, 426]);
  const canvas = useRef(),
    space = useRef(),
    file = useRef(),
    kind = useRef(),
    timer = useRef(),
    history = useRef({ back: [], next: [] }),
    cancel = useRef(),
    last = useRef(),
    tick = useRef(time),
    player = useRef(),
    tapStart = useRef(),
    current = useRef(p);
  const c = p.clips.find((c) => c.id === selection),
    total = duration(p),
    [w, h] = dimensions(p.ratio),
    exporting = progress !== null;
  current.current = p;
  tick.current = time;
  function notify(text) {
    tell(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => tell(""), 4200);
  }
  function stop() {
    play(false);
    player.current?.();
    player.current = null;
    pauseVideo();
  }
  function seek(t) {
    stop();
    tick.current = clamp(t, 0, total);
    setTime(tick.current);
  }
  function start(t = tick.current) {
    stop();
    audio.resume();
    if (t >= duration(current.current) - 0.001) t = 0;
    tick.current = t;
    setTime(t);
    play(true);
  }
  function edit(next, group = true) {
    stop();
    if (group !== false) {
      const h = history.current;
      if (
        typeof group !== "string" ||
        group === "drag" ||
        last.current?.group !== group ||
        Date.now() - last.current.ms > 550
      ) {
        h.back.push(current.current);
        if (h.back.length > 80) h.back.shift();
      }
      h.next = [];
      last.current = { group, ms: Date.now() };
    }
    current.current = next;
    setP(next);
    setTime((t) => Math.min(t, duration(next)));
  }
  function update(fields) {
    edit({ ...p, ...fields }, Object.keys(fields).join());
  }
  function undo(redo = false) {
    const h = history.current,
      from = redo ? h.next : h.back,
      to = redo ? h.back : h.next;
    if (!from.length) return;
    to.push(p);
    last.current = null;
    const previous = from.pop();
    edit(previous, false);
    if (!previous.clips.some((a) => a.id === selection))
      select(cueAt(previous, time)?.id);
  }
  function patch(v) {
    if (c && !locked[c.track])
      edit(
        {
          ...p,
          clips: p.clips.map((a) =>
            a === c
              ? {
                  ...a,
                  ...v,
                  ...("text" in v ? { wordStarts: undefined } : {}),
                }
              : a,
          ),
        },
        c.id + Object.keys(v).join(),
      );
  }
  function remove() {
    if (c && !locked[c.track]) {
      edit({
        ...p,
        ...(c.isGapFill ? { gapAsset: "" } : {}),
        clips: p.clips.filter((a) => a !== c),
      });
      select(null);
    }
  }
  function duplicate() {
    if (!c || locked[c.track]) return;
    const len = c.end - c.start,
      next = { ...c, id: id(), start: c.end, end: round(c.end + len) };
    const clips = p.clips.map((x) =>
      x.track === c.track && x.start >= c.end
        ? { ...x, start: x.start + len, end: x.end + len }
        : x,
    );
    edit({ ...p, clips: [...clips, next] });
    select(next.id);
    setTime(next.start);
  }
  function split() {
    if (
      !c ||
      locked[c.track] ||
      time <= c.start + 0.025 ||
      time >= c.end - 0.025
    )
      return;
    const next = {
      ...c,
      id: id(),
      start: time,
      offset: (c.offset || 0) + time - c.start,
    };
    edit({
      ...p,
      clips: [...p.clips.map((a) => (a === c ? { ...c, end: time } : a)), next],
    });
    select(next.id);
  }
  function open(t) {
    setTab(t);
    setMobile("left");
  }
  function inspect(key) {
    select(key);
    if (window.innerWidth < 1040) setMobile("right");
  }
  function modal(v) {
    stop();
    show(v);
  }

  async function switchMode() {
    stop();
    setBusy(true);
    try {
      const target = !simple;
      drafts.current[simple] = {
        project: p,
        history: history.current,
        time,
        selection,
        locked,
        tab,
      };
      // Flush pending edits before switching autosave slots.
      await store(projectKey(simple), p);
      const prior = drafts.current[target];
      const project =
        prior?.project ??
        (await store(projectKey(target))) ??
        (target ? empty() : demo());
      await Promise.all(project.assets.map((a) => prepare(a)));
      await store("simpleMode", target);
      const pos = prior?.time ?? getInitial(project);
      history.current = prior?.history ?? { back: [], next: [] };
      last.current = null;
      setSimple(target);
      setP(project);
      setLocked(prior?.locked ?? {});
      setTab(prior?.tab ?? "Media");
      select(prior?.selection ?? cueAt(project, pos)?.id);
      setTime(pos);
      setMobile("");
      setShowPreview(false);
      tell("");
    } catch (error) {
      notify("Could not switch modes. " + error.message);
    } finally {
      setBusy(false);
    }
  }
  function simpleEdit(fields) {
    // Exports always correspond to the last completed build.
    const next = { ...current.current, ...fields, clips: [] };
    next.assets = next.assets.filter(
      (a) => a.id === next.voice || next.inserts.some((row) => row.id === a.id),
    );
    edit(next, Object.keys(fields).join());
    setTime(0);
    select(null);
    setShowPreview(false);
  }
  async function saveVersion() {
    try {
      const next = [{ key: id(), date: Date.now(), project: p }, ...saved];
      await store(versionsKey(simple), next);
      setSaved(next);
      notify("Saved a local copy");
    } catch (e) {
      notify(e.message);
    }
  }
  async function reset(project) {
    setBusy(true);
    try {
      await Promise.all(project.assets.map((a) => prepare(a)));
    } catch (e) {
      notify(e.message);
      return;
    } finally {
      setBusy(false);
    }

    edit(project);
    setShowPreview(false);
    setLocked({});
    setMobile("");
    setTab("Media");
    const pos = getInitial(project);
    select(cueAt(project, pos)?.id);
    setTime(pos);
    show("");
  }
  function add(style) {
    if (locked.text) return notify("Unlock the text track first.");
    const start = time >= total - 0.05 ? (total < 0.2 ? 0 : total) : time;
    const next = textClip("YOUR TEXT\nHERE", start, start + 3, style);
    edit({ ...p, clips: [...p.clips, next] });
    setTime(start + 1.5);
    inspect(next.id);
  }
  function apply(style) {
    if (locked.text) return notify("Unlock the text track first.");
    edit({
      ...p,
      style: { ...p.style, ...style },
      clips: p.clips.map((x) => (x.track === "text" ? { ...x, ...style } : x)),
    });
    notify("Applied to all text scenes");
  }
  function place(key, at = time, track, project = current.current) {
    const a = project.assets.find((a) => a.id === key);
    if (!a) return;
    track ??= a.type === "audio" ? "voice" : "visual";
    if (locked[track]) {
      if (project !== current.current) edit(project);
      return notify("Unlock the track first.");
    }
    if (track === "music" || track === "voice") at = 0;
    const end =
      track === "music" && project.clips.some((c) => c.track !== "music")
        ? Math.max(
            ...project.clips
              .filter((c) => c.track !== "music")
              .map((c) => c.end),
          )
        : at + (a.duration || 3);
    const clip = mediaClip(a, at, end, track);
    const others = project.clips.filter(
      (c) => track === "visual" || c.track !== track,
    );
    if (track === "visual" && a.type === "video" && !project.voice)
      clip.volume = 1;
    edit({
      ...project,
      ...(track === "visual" ? {} : { [track]: a.id }),
      ...(track === "voice" ? { ignoredResumes: [] } : {}),
      clips: [...others, clip],
    });
    select(clip.id);
    setTime(at);
    show("");
  }
  function hookSettings(asset) {
    return {
      hook: asset.id,
      hookEnd: undefined,
      gapAsset: "",
      scriptRange: p.scriptRange ?? (p.script.trim() ? "full" : "after"),
    };
  }
  function fillGap(id, project = p) {
    if (locked.visual) return notify("Unlock the visual track to add media.");
    const available = timelineGap(project),
      next = fillHookGap(project, id);
    if (next === project) return notify("Choose an image, GIF or video.");
    edit(next);
    select(next.clips.at(-1).id);
    setTime((available.start + available.end) / 2);
    show("");
    notify("Gap filled • Voiceover timing unchanged");
  }
  function role(a, role) {
    if (role === "hook") update(hookSettings(a));
    if (role === "insert")
      update({ inserts: [...p.inserts, { id: a.id, line: "", clean: false }] });
    if (role === "voice" || role === "music") place(a.id, 0, role);
    show("");
    open("Script");
  }
  function upload(role) {
    kind.current = role;
    file.current.multiple = !(simple && role === "voice");
    file.current.accept =
      role === "background"
        ? "image/png,image/jpeg,image/webp"
        : role === "voice" || role === "music"
          ? "audio/*,video/*"
          : role === "insert" || role === "hook" || role === "gap"
            ? "video/*,image/*"
            : "image/*,video/*,audio/*";
    file.current.click();
  }
  async function ingest(files, role) {
    if (!files.length || busy) return;
    stop();
    setBusy(true);
    const items = [],
      errors = [];
    try {
      for (const f of files) {
        try {
          if (
            role === "background" &&
            !["image/jpeg", "image/png", "image/webp"].includes(f.type)
          )
            throw Error("Choose a JPG, PNG or WebP background.");
          let a = await importFile(f);
          if (["voice", "music"].includes(role) && !cache.get(a.id)?.buffer)
            throw Error("No supported audio track.");
          items.push(a);
        } catch (e) {
          errors.push(e.message);
        }
      }
      if (items.length) {
        // Keep script edits made while the browser was decoding the file.
        const latest = current.current;
        const next = { ...latest, assets: [...items, ...latest.assets] };
        if (simple) {
          const voice =
            role === "voice" ? items[0] : items.find((a) => a.type === "audio");
          const visuals =
            role === "voice" ? [] : items.filter((a) => a.type !== "audio");
          simpleEdit({
            assets: next.assets,
            voice: voice?.id ?? latest.voice,
            inserts: [
              ...latest.inserts,
              ...visuals.map((a) => ({ id: a.id, line: "", clean: false })),
            ],
          });
          if (errors.length) notify(errors[0]);
          return;
        }
        if (role === "gap") return fillGap(items[0].id, next);
        if (role === "background") next.background = items[0].id;
        if (role === "hook") {
          Object.assign(next, hookSettings(items[0]));
        }
        if (role === "insert")
          next.inserts = [
            ...latest.inserts,
            ...items.map((a) => ({ id: a.id, line: "", clean: false })),
          ];
        if (role === "voice" || role === "music")
          place(items[0].id, 0, role, next);
        else edit(next);
        if (role === "media") {
          open("Media");
          notify(
            "Imported • Click a thumbnail to assign a role, or drag it to the timeline.",
          );
        }
      }
      if (errors.length) notify(errors[0]);
    } finally {
      setBusy(false);
    }
  }
  function reviewSync(draft) {
    const timing = analyzeTiming(draft, cache.get(draft.voice)?.levels);
    setAnalysis({ ...timing, draft });
    modal("sync");
  }
  function autoSync() {
    const media = cache.get(p.voice);
    if (!media?.levels?.length)
      return notify("Import a voiceover before syncing.");
    try {
      reviewSync(p);
    } catch (e) {
      notify(e.message);
    }
  }
  function generate() {
    try {
      if (simple && p.inserts.length > scriptCues(p).length)
        return notify("Use up to one image or meme per spoken line.");
      const levels = cache.get(p.voice)?.levels;
      const timing = dialog === "sync" ? analysis : analyzeTiming(p, levels);
      if (timing.missing) return reviewSync(p);
      const next = plan(timing.draft ?? p, levels, timing);
      const missing = timelineGap(next);
      show(missing ? "gap" : "");
      edit(next);
      setLocked({});
      setTime(0);
      select(cueAt(next, 0)?.id);
      setMobile("");
      if (simple) {
        setShowPreview(true);
        return;
      }
      if (missing) return;
      notify(
        "Reel built • " +
          next.clips.filter((c) => c.track === "text").length +
          " text scenes",
      );
    } catch (e) {
      notify(e.message);
    }
  }
  function startTap() {
    if (!cache.get(p.voice)?.buffer)
      return notify("Choose a voiceover with audio first.");
    if (scriptOffset(p) >= cache.get(p.voice).duration)
      return notify("Shorten the hook to leave room for text.");
    setMarks([]);
    modal("tap");
  }
  function mark() {
    const cues = scriptCues(p);
    if (marks.length === cues.length) return;
    if (!marks.length) {
      audio.resume();
      tapStart.current = audio.currentTime;
      player.current = schedule(
        {
          clips: [
            mediaClip(
              p.assets.find((a) => a.id === p.voice),
              0,
              cache.get(p.voice).duration,
              "voice",
            ),
          ],
          mute: {},
        },
        audio,
        scriptOffset(p),
      );
      setMarks([0]);
    } else {
      const t = round(audio.currentTime - tapStart.current);
      if (t + scriptOffset(p) >= cache.get(p.voice).duration)
        return notify("Reached the end. Restart to try again.");
      if (t > marks.at(-1) + 0.05) setMarks([...marks, t]);
    }
  }
  function doneTap() {
    if (tagCount(p.script)) {
      update({ tagSync: { tags: p.tags !== false, marks } });
    } else {
      const script = scriptCues(p)
        .map((c, i) => "[" + marks[i] + "] " + c.text.replaceAll("\n", " "))
        .join("\n");
      update({ script });
    }
    modal("");
    notify("Timestamps added. Build reel to use them.");
  }
  async function exportNow() {
    stop();
    setProgress(0);
    cancel.current = new AbortController();
    try {
      const blob = await renderMP4(
        p,
        res,
        fps,
        setProgress,
        cancel.current.signal,
      );
      download(blob, (p.name || "Reel") + ".mp4");
      show("");
      notify("MP4 exported");
    } catch (e) {
      if (e.name !== "AbortError") notify(e.message);
    } finally {
      setProgress(null);
    }
  }
  useEffect(() => {
    setStatus("Saving…");
    const save = setTimeout(
      () =>
        store(projectKey(simple), p)
          .then(() => setStatus("Saved locally"))
          .catch(() => setStatus("Save failed")),
      240,
    );
    return () => clearTimeout(save);
  }, [p, simple]);
  useLayoutEffect(() => {
    const el = space.current;
    const ro = new ResizeObserver(() => {
      let f = Math.min((el.clientWidth - 24) / w, (el.clientHeight - 16) / h);
      setSize([Math.floor(w * f), Math.floor(h * f)]);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);
  useEffect(() => {
    if (exporting) return;
    if (!playing) {
      let stale = false;
      const repaint = () => {
        if (!stale && canvas.current) draw(canvas.current, p, time);
      };
      repaint();
      videoAt(p, Math.min(time, total - 0.0001), false, true)
        .then(repaint)
        .catch((e) => notify(e.message));
      document.fonts.ready.then(repaint);
      return () => {
        stale = true;
      };
    }
    let raf,
      origin = audio.currentTime,
      offset = tick.current;
    player.current = quiet ? () => {} : schedule(p, audio, offset);
    function advance() {
      let t = offset + audio.currentTime - origin;
      if (t >= total) {
        if (!loop) {
          setTime(total);
          stop();
          return;
        }
        player.current?.();
        origin = audio.currentTime;
        offset = 0;
        t = 0;
        player.current = quiet ? () => {} : schedule(p, audio);
      }
      videoAt(p, t, true);
      draw(canvas.current, p, t);
      setTime(t);
      raf = requestAnimationFrame(advance);
    }
    advance();
    return () => {
      cancelAnimationFrame(raf);
      player.current?.();
      player.current = null;
      pauseVideo();
    };
  }, [p, playing, quiet, loop, exporting, playing ? 0 : time]);
  useEffect(() => {
    const key = (e) => {
      if (exporting || busy) return;
      if (e.key === "Escape") {
        modal("");
        setMobile("");
        setFull(false);
        return;
      }
      if (e.target.closest("input,textarea,select,[contenteditable]")) return;
      if (dialog) {
        if (dialog === "tap" && e.code === "Space") {
          e.preventDefault();
          if (!e.repeat) mark();
        }
        return;
      }
      const ctrl = e.ctrlKey || e.metaKey;
      if (e.code === "Space") {
        e.preventDefault();
        playing ? stop() : start();
      }
      if (ctrl && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if (ctrl && e.key.toLowerCase() === "y") {
        e.preventDefault();
        undo(true);
      }
      if (!simple) {
        if (ctrl && e.key.toLowerCase() === "d") {
          e.preventDefault();
          duplicate();
        }
        if (!ctrl && e.key === "s") split();
        if (e.key === "Delete" || e.key === "Backspace") remove();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        seek(
          time + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 1 : 1 / 30),
        );
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const jump = (dir) => {
    const starts = [...new Set(p.clips.map((x) => x.start))].sort(
      (a, b) => a - b,
    );
    const t =
      dir > 0
        ? (starts.find((x) => x > time + 0.03) ?? total)
        : (starts.findLast((x) => x < time - 0.03) ?? 0);
    seek(t);
    select(cueAt(p, t)?.id);
  };
  const gap = timelineGap(p);
  const details = dialog?.id ? dialog : null;
  const tapCues = dialog === "tap" ? scriptCues(p) : [];
  return (
    <main
      className={
        "app " +
        (simple ? "simple " + (showPreview ? "see-preview " : "") : "") +
        (full ? "focus " : "") +
        (mobile ? "show-" + mobile : "")
      }
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer.types.includes("Files") && !dialog) setDrag(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (!dialog) ingest(Array.from(e.dataTransfer.files), "media");
      }}
    >
      <input
        type="file"
        hidden
        multiple
        ref={file}
        onChange={(e) => {
          ingest(Array.from(e.target.files), kind.current);
          e.target.value = "";
        }}
      />
      <header>
        <button className="brand" onClick={() => modal("projects")}>
          <img src="/mark.svg" alt="" />
          ReelForge
        </button>
        <i className="divider" />
        <button
          className="project"
          title="Project menu"
          onClick={() => modal("projects")}
        >
          <span className="truncate">{p.name || "Untitled reel"}</span>
          <ChevronDown size={14} />
        </button>
        <div className="save">
          <CloudCheck size={16} />
          {status}
        </div>
        <button
          className="mode-toggle"
          role="switch"
          aria-label="Simple mode"
          aria-checked={simple}
          title="Switch between two separately saved drafts"
          disabled={busy}
          onClick={switchMode}
        >
          <i />
          Simple mode
        </button>
        <span className="grow" />
        <Button
          icon={Undo2}
          label="Undo (Ctrl+Z)"
          disabled={!history.current.back.length}
          onClick={() => undo()}
        />
        <Button
          icon={Redo2}
          label="Redo (Ctrl+Shift+Z)"
          disabled={!history.current.next.length}
          onClick={() => undo(true)}
        />
        <i className="divider" />
        <button className="aspect secondary" onClick={() => modal("ratio")}>
          <RectangleVertical size={16} />
          {p.ratio}
          <ChevronDown size={13} />
        </button>
        <button
          className="primary export"
          disabled={!p.clips.length}
          onClick={() => modal("export")}
        >
          <Download size={16} /> Export
        </button>
      </header>
      <div className="workspace">
        {simple ? (
          <SimplePanel
            p={p}
            change={simpleEdit}
            upload={upload}
            build={generate}
            preview={() => setShowPreview(true)}
          />
        ) : (
          <>
            <nav>
              {tools.map(([name, Icon]) => (
                <button
                  key={name}
                  className={tab === name ? "current" : ""}
                  onClick={() => open(name)}
                >
                  <Icon size={21} strokeWidth={1.7} />
                  {name}
                </button>
              ))}
              <div className="grow" />
              <Button
                icon={HelpCircle}
                label="Help & shortcuts"
                onClick={() => modal("help")}
              />
            </nav>
            {mobile && (
              <button
                className="panelback"
                aria-label="Close panel"
                onClick={() => setMobile("")}
              />
            )}
            <aside className="left">
              {tab === "Media" ? (
                <Media p={p} upload={upload} place={place} details={modal} />
              ) : tab === "Script" ? (
                <Script
                  p={p}
                  update={update}
                  upload={upload}
                  generate={generate}
                  tap={startTap}
                  time={time}
                  autoSync={autoSync}
                  notify={notify}
                />
              ) : tab === "Audio" ? (
                <AudioPanel
                  p={p}
                  update={update}
                  upload={upload}
                  place={place}
                />
              ) : (
                <Styles
                  styles={tab === "Styles"}
                  p={p}
                  add={add}
                  apply={apply}
                />
              )}
            </aside>
          </>
        )}
        <section className="player">
          <div className="playerbar">
            <span>Preview</span>
            <span className="grow" />
            {simple ? (
              <button
                className="quick-edit"
                onClick={() => setShowPreview(false)}
              >
                <FileText size={14} />
                Edit script
              </button>
            ) : (
              <button className="editmobile" onClick={() => setMobile("right")}>
                <SlidersHorizontal size={14} /> Inspector
              </button>
            )}
            <button
              className="fit"
              title="Preview size"
              onClick={() => setFull(!full)}
            >
              {full ? "Exit" : "Fit"}
              <Maximize size={13} />
            </button>
          </div>
          <div className="space" ref={space}>
            <div
              className="canvasframe"
              style={{ width: size[0], height: size[1] }}
            >
              <canvas
                width={w}
                height={h}
                ref={canvas}
                onClick={() => (playing ? stop() : start())}
                aria-label="Reel preview"
              />
              {simple && !p.clips.length && (
                <div className="begin quick-empty">
                  <Clapperboard size={28} />
                  Your reel will appear here
                </div>
              )}
              {!simple && !p.clips.length && (
                <button className="begin" onClick={() => open("Script")}>
                  <Clapperboard size={28} />
                  Build from script
                </button>
              )}
            </div>
          </div>
          <div className="transport">
            <div className="time">
              <strong>
                {clock(time)}.
                {String(Math.floor(time * 100) % 100).padStart(2, "0")}
              </strong>
              <span>/</span>
              {clock(total)}
            </div>
            <div className="playbuttons">
              <Button
                label="Previous cue"
                icon={SkipBack}
                onClick={() => jump(-1)}
              />
              <button
                className="play"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => (playing ? stop() : start())}
              >
                {playing ? (
                  <Pause fill="currentColor" size={16} />
                ) : (
                  <Play fill="currentColor" size={16} />
                )}
              </button>
              <Button
                label="Next cue"
                icon={SkipForward}
                onClick={() => jump(1)}
              />
            </div>
            <div className="rightbuttons">
              <Button
                label="Loop"
                active={loop}
                icon={Repeat2}
                onClick={() => setLoop(!loop)}
              />
              <Button
                label="Mute preview"
                icon={quiet ? VolumeX : Volume2}
                onClick={() => setQuiet(!quiet)}
              />
              <Button
                label="Expand preview"
                icon={full ? Minimize : Maximize}
                onClick={() => setFull(!full)}
              />
            </div>
          </div>
          {(full || simple) && (
            <input
              aria-label="Seek preview"
              className="fullseek"
              type="range"
              min={0}
              max={total}
              step={0.01}
              value={time}
              onChange={(e) => seek(+e.target.value)}
            />
          )}
        </section>
        {!simple && (
          <aside className="right">
            <Inspector
              p={p}
              clip={c}
              lock={locked[c?.track]}
              patch={patch}
              apply={apply}
              update={update}
              remove={remove}
              preview={() => start(c.start)}
            />
          </aside>
        )}
      </div>
      {!simple && (
        <Timeline
          gap={gap}
          openGap={() => modal("gap")}
          {...{
            p,
            edit,
            time,
            seek,
            select,
            remove,
            duplicate,
            split,
            place,
            locked,
            setLocked,
          }}
          selected={c}
          open={(k) =>
            k === "text" ? add(base) : open(k === "visual" ? "Media" : "Audio")
          }
        />
      )}
      {dialog && (
        <div
          className="veil"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !exporting) modal("");
          }}
        >
          <div
            className={dialog === "sync" ? "dialog sync-dialog" : "dialog"}
            role="dialog"
            aria-modal="true"
          >
            <div className="modalhead">
              <h2>
                {{
                  projects: "Project",
                  help: "Editor guide",
                  export: "Export video",
                  ratio: "Aspect ratio",
                  gap: "Fill hook gap",
                  sync: "Auto Sync",
                  tap: "Tap to sync",
                }[dialog] || "Media details"}
              </h2>
              <span className="grow" />
              {!exporting && (
                <Button icon={X} label="Close" onClick={() => modal("")} />
              )}
            </div>
            {dialog === "gap" && gap && (
              <>
                <p>
                  Hook footage ends at {round(gap.start)}s. Add media for the
                  next {round(gap.end - gap.start)}s, up to {round(gap.end)}s.
                  Audio and captions stay in place.
                </p>
                <button className="primary wide" onClick={() => upload("gap")}>
                  Add image or meme
                </button>
                <Select
                  label="Choose gap media"
                  value=""
                  options={[
                    ["", "Choose from library"],
                    ...p.assets
                      .filter((a) => a.type !== "audio")
                      .map((a) => [a.id, a.name]),
                  ]}
                  change={(id) => id && fillGap(id)}
                />
                <button className="secondary wide" onClick={() => modal("")}>
                  Keep gap empty
                </button>
              </>
            )}
            {dialog === "projects" && (
              <>
                <h4>Project name</h4>
                <input
                  className="search"
                  value={p.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
                <p>
                  Autosaved in this browser. Save a copy before starting another
                  cut.
                </p>
                <button className="secondary wide" onClick={saveVersion}>
                  <Save size={16} /> Save a copy
                </button>
                <button className="primary wide" onClick={() => reset(empty())}>
                  <FilePlus size={16} /> New project
                </button>
                {!simple && (
                  <>
                    <button
                      className="secondary wide"
                      onClick={() => reset(demo())}
                    >
                      <RefreshCw size={16} /> Load demo
                    </button>
                    <button
                      className="secondary wide"
                      onClick={() => modal("help")}
                    >
                      <HelpCircle size={16} /> Editor guide
                    </button>
                  </>
                )}
                {saved.length > 0 && <h4>Saved projects</h4>}
                {saved.map((item) => (
                  <button
                    className="sound"
                    key={item.key}
                    onClick={() => reset(item.project)}
                  >
                    <Folder size={15} />
                    <span className="truncate">
                      {item.project.name || "Untitled reel"}
                    </span>
                    <small>{new Date(item.date).toLocaleString()}</small>
                  </button>
                ))}
              </>
            )}
            {dialog === "ratio" && (
              <div className="ratioGrid">
                {Object.entries(ratios).map(([ratio, name]) => {
                  const [a, b] = dimensions(ratio);
                  return (
                    <button
                      key={ratio}
                      className={p.ratio === ratio ? "chosen" : ""}
                      onClick={() => {
                        update({ ratio });
                        show("");
                      }}
                    >
                      <div
                        style={{
                          width: (a / Math.max(a, b)) * 30,
                          height: (b / Math.max(a, b)) * 30,
                        }}
                      />
                      {ratio}
                      <small>{name}</small>
                    </button>
                  );
                })}
              </div>
            )}
            {dialog === "export" && (
              <>
                <h4 className="truncate">{p.name}.mp4</h4>
                <p>
                  {dimensions(p.ratio, res).join(" × ")} px · {clock(total)} ·{" "}
                  {p.ratio}
                </p>
                {exporting ? (
                  <>
                    <progress value={progress} max={1} />
                    <p>Rendering locally · {Math.floor(100 * progress)}%</p>
                    <button
                      className="secondary wide"
                      onClick={() => cancel.current.abort()}
                    >
                      Cancel export
                    </button>
                  </>
                ) : (
                  <>
                    <h4>Resolution</h4>
                    <Select
                      label="Resolution"
                      value={res}
                      change={(v) => setRes(+v)}
                      options={[
                        [1080, "1080p · Full HD"],
                        [720, "720p · HD"],
                      ]}
                    />
                    <h4>Frame rate</h4>
                    <Select
                      label="Frame rate"
                      value={fps}
                      change={(v) => setFps(+v)}
                      options={[
                        [30, "30 fps"],
                        [60, "60 fps"],
                      ]}
                    />
                    <p>Keep this tab open while your video renders.</p>
                    <button className="primary wide" onClick={exportNow}>
                      <Download size={16} /> Export MP4
                    </button>
                    {p.clips.some((c) => c.track === "text") && (
                      <button
                        className="secondary wide"
                        onClick={() =>
                          download(
                            new Blob([subtitleFile(p)], {
                              type: "text/plain;charset=utf-8",
                            }),
                            (p.name || "Reel") + ".srt",
                          )
                        }
                      >
                        <FileText size={16} /> Download subtitles
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            {dialog === "sync" && analysis && (
              <SyncPreview
                project={analysis.draft}
                analysis={analysis}
                build={generate}
                adjust={(fields) => {
                  try {
                    reviewSync({ ...analysis.draft, ...fields });
                  } catch (error) {
                    notify(error.message);
                  }
                }}
              />
            )}
            {dialog === "tap" && (
              <>
                <p>
                  {scriptOffset(p) > 0
                    ? "Playback starts after the hook. "
                    : "Start on the first line. "}
                  Press Space or tap as each next line begins. The last cue runs
                  to the end of the voiceover.
                </p>
                <h4>
                  {marks.length} of {tapCues.length} cues
                </h4>
                <div className="tapline">
                  {tapCues[marks.length]?.text || "All lines marked"}
                </div>
                <button
                  className="primary wide"
                  onClick={marks.length === tapCues.length ? doneTap : mark}
                >
                  {!marks.length
                    ? "Start voiceover"
                    : marks.length === tapCues.length
                      ? "Use timestamps"
                      : "Mark line • Space"}
                </button>
                <button className="secondary wide" onClick={startTap}>
                  Restart
                </button>
              </>
            )}
            {dialog === "help" && (
              <>
                <p>
                  Start a new project from the project name. Open Script, import
                  a voiceover and hook, then paste text or load TXT, SRT or VTT.
                </p>
                <p>
                  Each spoken line becomes one caption. Auto Sync analyzes the
                  voiceover locally. Listen to the preview or use Build reel to
                  apply automatic timing directly. Add [00:04.25] before a line
                  or tap along for precise timing. Choose a line for each insert
                  and click Build reel.
                </p>
                <p>
                  Drag a thumbnail to the timeline. Move clips or drag their
                  edges to trim. Later-added clips cover earlier ones on the
                  same track.
                </p>
                {[
                  "Space · Play / pause",
                  "S · Split clip",
                  "Delete · Remove clip",
                  "Ctrl+D · Duplicate",
                  "Ctrl+Z / Ctrl+Shift+Z · Undo / redo",
                  "← / → · Step one frame",
                ].map((v) => (
                  <h4 key={v}>{v}</h4>
                ))}
              </>
            )}
            {details && (
              <>
                <h4 className="truncate">{details.name}</h4>
                <p>
                  {details.type}{" "}
                  {details.duration ? round(details.duration) + " s" : ""}
                </p>
                <button
                  className="primary wide"
                  onClick={() => place(details.id)}
                >
                  <Plus size={16} />{" "}
                  {details.type === "audio"
                    ? "Set as voiceover"
                    : "Add at playhead"}
                </button>
                {details.type !== "audio" && (
                  <>
                    <button
                      className="secondary wide"
                      onClick={() => role(details, "hook")}
                    >
                      Use as hook
                    </button>
                    <button
                      className="secondary wide"
                      onClick={() => role(details, "insert")}
                    >
                      Add as meme / insert
                    </button>
                  </>
                )}
                {cache.get(details.id)?.buffer && (
                  <>
                    <button
                      className="secondary wide"
                      onClick={() => role(details, "music")}
                    >
                      Use as music
                    </button>
                    {details.type === "video" && (
                      <button
                        className="secondary wide"
                        onClick={() => role(details, "voice")}
                      >
                        Use as voiceover
                      </button>
                    )}
                  </>
                )}
                <button
                  className="secondary wide"
                  onClick={() => {
                    edit({
                      ...p,
                      assets: p.assets.filter((a) => a !== details),
                      clips: p.clips.filter((c) => c.asset !== details.id),
                      inserts: p.inserts.filter((s) => s.id !== details.id),
                      ...Object.fromEntries(
                        ["music", "voice", "hook", "background", "gapAsset"]
                          .filter((k) => p[k] === details.id)
                          .map((k) => [k, ""]),
                      ),
                    });
                    show("");
                  }}
                >
                  Remove from project
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {busy && (
        <div className="veil">
          <div className="loading">Reading local media…</div>
        </div>
      )}
      {drag && (
        <div className="dropveil" onDragLeave={() => setDrag(false)}>
          Drop media to import
        </div>
      )}
      {message && (
        <button role="status" onClick={() => tell("")} className="toast">
          {message}
          <X size={13} />
        </button>
      )}
    </main>
  );
}
const root = createRoot(document.querySelector("#root"));
async function boot() {
  let initial,
    initialSimple = false,
    problem = "";
  try {
    initialSimple = !!(await store("simpleMode"));
    initial = await store(projectKey(initialSimple));
  } catch {
    problem = "Browser storage unavailable";
  }
  initial ??= initialSimple ? empty() : demo();
  await Promise.all(
    initial.assets.map((a) =>
      prepare(a).catch((e) => {
        problem = e.message;
      }),
    ),
  );
  await Promise.all(
    [
      '400 80px "Bebas Neue"',
      "400 80px Anton",
      "600 80px Oswald",
      '800 80px "Inter Variable"',
    ].map((f) => document.fonts.load(f).catch(() => {})),
  );
  root.render(
    <App initial={initial} problem={problem} initialSimple={initialSimple} />,
  );
}
boot();
