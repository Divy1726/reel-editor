import { trimReview } from "./patchFrames.js";
import { RenderJobs } from "./RenderJobs.jsx";
import { enqueueExport } from "./renderClient.js";
import { ActiveTasks } from "./Performance.jsx";
const ScriptStudio = React.lazy(() => import("./ScriptStudio.jsx"));
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource/anton/latin-400.css";
import "@fontsource/oswald/latin-600.css";
import "./style.css";
// These sheets also style the always-visible studio launchers and preview bar.
import "./ai-studio.css";
import "./review.css";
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
  repairOutro,
  scriptOffset,
  tagCount,
  subtitleFile,
  duration,
} from "./model";
import {
  cache,
  store,
  editVersions,
  flushOnExit,
  prepare,
  playbackAssets,
  releasePastMedia,
  importFile,
  audio,
  schedule,
  videoAt,
  pauseVideo,
  download,
} from "./media";
import { draw, renderMP4 } from "./render";
import { DragFrame } from "./Studio";
import { Scenes, Checks } from "./Scenes";
import { audioLevels } from "./audioTools";
import SyncPreview from "./SyncPreview";
import Timeline from "./Timeline";
import { WandSparkles } from "lucide-react";
import { layout as measureStudioText } from "./typography";
const ReviewStudio = React.lazy(() =>
  import("./ReviewStudio.jsx").then((m) => ({ default: m.ReviewStudio })),
);
import { remembered, modes as reviewModes } from "./reviewEdits.js";
import { activeProfile } from "./learning.js";
const AIStudio = React.lazy(() =>
  import("./AIStudio.jsx").then((m) => ({ default: m.AIStudio })),
);
import { localRequest } from "./director";
import {
  freshStudio,
  upgradeStudio,
  addSeeds,
  catalogVersion,
  learn,
  selectCut,
} from "./learning";
import { Create } from "./Create";
import { starter, autoBuild, logo, music } from "./director";
import { presetFields } from "./Studio";
import {
  Sparkles,
  SlidersHorizontal as EditIcon,
  ArrowLeft,
  Trash2,
  LoaderCircle,
} from "lucide-react";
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
  ["Scenes", Clapperboard],
];
const demoTime = 11.74;
const getInitial = (p) =>
  p.name === "The Long Way Home" ? Math.min(demoTime, duration(p)) : 0;
const cueAt = (p, t) =>
  active(p, "text", t) || active(p, "visual", t) || p.clips[0];
function App({ initial, problem, memory }) {
  const [studio, setStudio] = useState(memory);
  const [reviewWindow, openReview] = useState(null);
  function showReview(tab = "Ask AI") {
    stop();
    openStudio(false);
    move(null);
    openReview({ time: tick.current, tab });
  }
  const [scriptOpen, openScript] = useState(false);
  const [studioOpen, openStudio] = useState(false);
  const [studioError, setStudioError] = useState("");
  useEffect(() => {
    if (studio.seeded !== catalogVersion)
      localRequest("references")
        .then((refs) => setStudio((s) => addSeeds(s, refs)))
        .catch(() => {});
  }, [studio.seeded]);
  useEffect(() => {
    if (memory === studio) return;
    store("studio-v1", studio)
      .then(() => setStudioError(""))
      .catch(() => {
        setStudioError(
          "Memory could not be saved. Export a backup before closing.",
        );
        notify("Could not save AI Studio memory");
      });
  }, [studio]);

  const [quick, setQuick] = useState(() => {
    try {
      return sessionStorage.getItem("forgeView") !== "editor";
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem("forgeView", quick ? "create" : "editor");
    } catch {}
  }, [quick]);
  const [ai, setAI] = useState(() => {
    try {
      return localStorage.getItem("forgeAI") !== "off";
    } catch {
      return false;
    }
  });
  const [stage, setStage] = useState("");
  const [buildError, setBuildError] = useState("");
  const task = useRef();
  function toggleAI() {
    const next = !ai;
    setAI(next);
    setBuildError("");
    try {
      localStorage.setItem("forgeAI", next ? "on" : "off");
    } catch {}
  }
  function showStudio(view = "director") {
    stop();
    modal("");
    openStudio(view);
  }
  function switchView(simple, tab = "Script") {
    stop();
    setQuick(simple);
    setFull(false);
    setMobile("");
    move(null);
    setTab(tab);
  }
  async function buildStory(input, preferences, signal, progress) {
    const project = starter(input, presetFields("TYP Signature"));
    if (project.logo) await prepare(logo);
    if (project.music) await prepare(music);
    const voice = cache.get(project.voice);
    const generated = await autoBuild(
      project,
      voice.buffer,
      audioLevels(voice, project),
      true,
      progress,
      signal,
      preferences,
      measureStudioText,
    );
    signal.throwIfAborted();
    const next = remembered(generated, activeProfile(preferences).reviewRules);
    return () => {
      edit(next);
      if (!ai) toggleAI();
      setStudio((s) => ({ ...s, active: preferences.active }));
      setLocked({});
      move(null);
      setTime(0);
      select(cueAt(next, 0)?.id);
      openScript(false);
      const mode = preferences.settings.reviewMode;
      if (reviewModes.includes(mode) && mode !== "Off")
        openReview({ time: 0, auto: mode });
      const checks = input.voiceChecks?.length;
      notify(
        checks
          ? "Reel ready • Check " +
              checks +
              (checks === 1 ? " voice line" : " voice lines") +
              " in Script to Reel → Scenes"
          : "Reel ready • Your previous timeline is available in Undo",
      );
    };
  }
  async function buildQuick() {
    if (busy || stage) return;
    stop();
    setStage("Preparing your project");
    setBuildError("");
    task.current = new AbortController();
    const signal = task.current.signal;
    try {
      if (p.scriptRange === "after" && p.hookScript?.trim())
        throw Error(
          "This cut has separate scripts. Paste your complete narration here or use the editor.",
        );
      const project = starter(p, presetFields("TYP Signature"));
      const input = cache.get(p.voice);
      const hook = p.assets.find((a) => a.id === p.hook);
      if (
        p.hookEnd != null &&
        (p.hookEnd <= 0 ||
          (hook?.duration && p.hookEnd > hook.duration + 0.001))
      )
        throw Error("Set the cut inside the opening clip.");
      if (project.assets.some((a) => a.id === logo.id)) await prepare(logo);
      if (project.assets.some((a) => a.id === music.id)) await prepare(music);
      const generated = await autoBuild(
        project,
        input?.buffer,
        audioLevels(input, project),
        ai,
        setStage,
        signal,
        studio,
        measureStudioText,
      );
      if (signal.aborted) return;
      const next = ai
        ? remembered(generated, activeProfile(studio).reviewRules)
        : generated;
      edit(next);
      const reviewMode = studio.settings.reviewMode;
      if (reviewModes.includes(reviewMode) && reviewMode !== "Off")
        openReview({ time: 0, auto: ai ? reviewMode : "Quick" });
      setLocked({});
      move(null);
      setTime(0);
      select(cueAt(next, 0)?.id);
      if (innerWidth <= 740)
        requestAnimationFrame(() =>
          space.current?.parentElement.scrollIntoView({ behavior: "smooth" }),
        );
      notify("Reel ready • Play it back or open the timeline");
    } catch (e) {
      if (!signal.aborted) setBuildError(e.message);
    } finally {
      setStage("");
      task.current = null;
    }
  }
  const [moving, move] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [saved, setSaved] = useState([]);
  const [deleting, confirmDelete] = useState(null);
  useEffect(() => {
    store("versions")
      .then((items) => setSaved(items || []))
      .catch(() => {});
  }, []);
  const [p, setP] = useState(initial),
    [time, setTime] = useState(getInitial(initial)),
    [selection, select] = useState(cueAt(initial, time)?.id);
  const [tab, setTab] = useState("Media"),
    [dialog, show] = useState(""),
    [playing, play] = useState(false),
    [playRequest, restart] = useState(0),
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
    restart((n) => n + 1);
    play(true);
  }
  function edit(next, group = true) {
    stop();
    if (group !== false) {
      const h = history.current;
      const retired = h.next.slice();
      if (
        typeof group !== "string" ||
        group === "drag" ||
        last.current?.group !== group ||
        Date.now() - last.current.ms > 550
      ) {
        h.back.push(current.current);
        if (h.back.length > 80) retired.push(h.back.shift());
      }
      h.next = [];
      releasePastMedia(retired, [next, current.current, ...h.back]);
      last.current = { group, ms: Date.now() };
    }
    current.current = next;
    setP(next);
    setTime((t) => Math.min(t, duration(next)));
  }
  function update(fields) {
    if (quick) setBuildError("");
    if (
      [
        "script",
        "hookScript",
        "tags",
        "scriptRange",
        "voice",
        "hook",
        "tagSync",
      ].some((k) => k in fields)
    )
      fields = { ...fields, anchors: {}, ignoredResumes: [], smartIgnored: [] };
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
                  ...("text" in v
                    ? {
                        wordStarts: undefined,
                        beforeCut: undefined,
                        bodyIndex: undefined,
                        focusBoost: undefined,
                        review: false,
                        redWords: undefined,
                        lineWords: undefined,
                      }
                    : {}),
                }
              : c.group != null && a.group === c.group
                ? {
                    ...a,
                    ...Object.fromEntries(
                      Object.entries(v).filter(([key]) =>
                        [
                          "x",
                          "y",
                          "dx",
                          "dy",
                          "band",
                          "bandFull",
                          "blur",
                          "bandHeight",
                          "bandColor",
                          "bandOpacity",
                          "align",
                        ].includes(key),
                      ),
                    ),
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
      ...trimReview(c, time, c.end),
      id: id(),
      offset: (c.offset || 0) + time - c.start,
    };
    edit({
      ...p,
      clips: [
        ...p.clips.map((a) => (a === c ? trimReview(c, c.start, time) : a)),
        next,
      ],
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
  async function deleteVersion(key) {
    try {
      const next = await editVersions((items) =>
        items.filter((item) => item.key !== key),
      );
      setSaved(next);
      confirmDelete(null);
      notify("Saved copy deleted. Current timeline unchanged.");
    } catch (e) {
      notify(e.message);
    }
  }
  function modal(v) {
    confirmDelete(null);
    if (v === "projects")
      store("versions")
        .then((items) => setSaved(items || []))
        .catch((e) => notify(e.message));
    stop();
    show(v);
  }

  async function saveVersion() {
    try {
      const next = await editVersions((items) => [
        { key: id(), date: Date.now(), project: p },
        ...items,
      ]);
      confirmDelete(null);
      setSaved(next);
      if (ai) setStudio((s) => learn(s, p, "save"));
      notify("Saved a local copy");
    } catch (e) {
      notify(e.message);
    }
  }
  async function reset(project) {
    project = repairOutro(project);
    setBusy(true);
    try {
      await Promise.all(playbackAssets(project).map((a) => prepare(a)));
    } catch (e) {
      notify(e.message);
      return;
    } finally {
      setBusy(false);
    }

    edit(project);
    setBuildError("");
    if (project.name === "The Long Way Home") setQuick(false);
    move(null);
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
      (c) => track === "visual" || c.track !== track || c.oneShot,
    );
    if (track === "visual" && a.type === "video" && !project.voice)
      clip.volume = 1;
    edit({
      ...project,
      ...(track === "visual" ? {} : { [track]: a.id }),
      ...(track === "voice"
        ? { ignoredResumes: [], smartIgnored: [], anchors: {} }
        : {}),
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
      scriptRange: quick
        ? "full"
        : (p.scriptRange ?? (p.script.trim() ? "full" : "after")),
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
    file.current.multiple = ![
      "logo",
      "hook",
      "voice",
      "music",
      "background",
      "gap",
    ].includes(role);
    file.current.accept = ["background", "logo"].includes(role)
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
            ["background", "logo"].includes(role) &&
            !["image/jpeg", "image/png", "image/webp"].includes(f.type)
          )
            throw Error("Choose a JPG, PNG or WebP background.");
          if (role === "hook" && !/^(video|image)\//.test(f.type))
            throw Error("Choose a video or image for the hook.");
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
        if (role === "gap") return fillGap(items[0].id, next);
        if (role === "logo") {
          next.logo = items[0].id;
          next.removeBlack = false;
        }
        if (role === "background") next.background = items[0].id;
        if (role === "hook") {
          Object.assign(next, { anchors: {} });
          Object.assign(next, hookSettings(items[0]));
        }
        if (role === "insert")
          next.inserts = [
            ...latest.inserts,
            ...items.map((a) => ({
              id: a.id,
              line: quick ? "auto" : "",
              clean: false,
            })),
          ];
        if (quick && role === "voice") {
          setBuildError("");
          edit({
            ...next,
            voice: items[0].id,
            anchors: {},
            ignoredResumes: [],
            smartIgnored: [],
            tagSync: null,
          });
        } else if (role === "voice" || role === "music")
          place(items[0].id, 0, role, next);
        else edit(next);
        if (role === "media") {
          setQuick(false);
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
    const timing = analyzeTiming(
      draft,
      audioLevels(cache.get(draft.voice), draft),
    );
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
      const levels = audioLevels(
        cache.get(p.voice),
        dialog === "sync" ? analysis.draft : p,
      );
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
  const [sending, setSending] = useState(false);
  async function queueExport() {
    if (sending) return;
    stop();
    setSending(true);
    try {
      await enqueueExport(p, res, fps);
      modal("");
      window.dispatchEvent(new Event("open-queue"));
    } catch (e) {
      notify(e.message);
    } finally {
      setSending(false);
    }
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
      if (ai) setStudio((s) => learn(s, p, "export"));
      notify("MP4 exported");
    } catch (e) {
      if (e.name !== "AbortError") notify(e.message);
    } finally {
      setProgress(null);
    }
  }
  useLayoutEffect(() => {
    setStatus("Saving…");
    let saving,
      stale = false;
    function flush() {
      return (saving ??= store("project", p)
        .then(() => {
          if (!stale) setStatus("Saved locally");
          return true;
        })
        .catch((err) => {
          if (!stale) {
            setStatus("Save failed");
            notify(
              err.message || "Local save failed. Check available disk space.",
            );
          }
          return false;
        }));
    }
    const timer = setTimeout(flush, 240);
    const unsubscribe = flushOnExit(flush);
    async function shutdown() {
      clearTimeout(timer);
      task.current?.abort();
      cancel.current?.abort();
      stop();
      const saved = await flush();
      root.unmount();
      void audio.close().catch(() => {});
      const message = saved
        ? "ReelForge is off."
        : "ReelForge is off. The last project save failed.";
      if (saved && window.history.length === 1) window.close();
      // A normal browser tab can refuse window.close(). Unload the editor
      // and Vite's reconnect loop so an old tab won't wake up on restart.
      if (!window.closed) {
        const page = new Blob(
          [
            '<!doctype html><meta charset="utf-8"><title>ReelForge is off</title>',
            '<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#101012;color:white;font:16px system-ui">',
            "<strong>",
            message,
            '</strong><p style="color:#aaa9b3">You can close this tab.</p>',
          ],
          { type: "text/html" },
        );
        window.location.replace(URL.createObjectURL(page));
      }
    }
    import.meta.hot?.on("reelforge:stop", shutdown);
    return () => {
      stale = true;
      unsubscribe();
      clearTimeout(timer);
      import.meta.hot?.off("reelforge:stop", shutdown);
    };
  }, [p]);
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
    if (exporting || reviewWindow) return;
    if (!playing) {
      let stale = false;
      const repaint = () => {
        if (!stale && canvas.current)
          draw(canvas.current, p, time, c?.id === moving ? moving : null);
      };
      videoAt(p, Math.min(time, total - 0.0001), false, true)
        .then(() => {
          repaint();
          if (document.fonts.status === "loading") document.fonts.ready.then(repaint);
        })
        .catch((e) => { if (!stale) notify(e.message); });
      return () => {
        stale = true;
      };
    }
    let raf,
      origin,
      disposed = false,
      offset = tick.current;
    async function begin() {
      try {
        await videoAt(p, offset, true, true);
        if (disposed) return;
        origin = audio.currentTime;
        player.current = quiet ? () => {} : schedule(p, audio, offset);
        advance();
      } catch (e) {
        if (disposed) return;
        stop();
        notify(e.message);
      }
    }
    function advance() {
      let t = offset + audio.currentTime - origin;
      if (t >= total) {
        if (!loop) {
          setTime(total);
          stop();
          return;
        }
        player.current?.();
        player.current = null;
        offset = 0;
        begin();
        return;
      }
      videoAt(p, t, true);
      draw(canvas.current, p, t);
      setTime(t);
      raf = requestAnimationFrame(advance);
    }
    begin();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      player.current?.();
      player.current = null;
      pauseVideo();
    };
  }, [
    p,
    playing,
    playRequest,
    quiet,
    loop,
    exporting,
    reviewWindow,
    moving,
    selection,
    playing ? 0 : time,
  ]);
  useEffect(() => {
    const key = (e) => {
      if (
        reviewWindow ||
        studioOpen ||
        scriptOpen ||
        exporting ||
        busy ||
        stage
      )
        return;
      if (e.key === "Escape") {
        modal("");
        setMobile("");
        setFull(false);
        move(null);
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
      if (quick) return;
      if (ctrl && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicate();
      }
      if (!ctrl && e.key === "s") split();
      if (e.key === "Delete" || e.key === "Backspace") remove();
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
  const editor = (
    <main
      inert={scriptOpen || !!studioOpen || !!reviewWindow}
      className={
        "app " +
        (quick ? "quick " : "") +
        (full ? "focus " : "") +
        (mobile ? "show-" + mobile : "")
      }
      onDragOver={(e) => {
        e.preventDefault();
        if (
          !stage &&
          !quick &&
          e.dataTransfer.types.includes("Files") &&
          !dialog
        )
          setDrag(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (!dialog && !stage)
          ingest(
            Array.from(e.dataTransfer.files),
            quick
              ? e.dataTransfer.files[0]?.type.startsWith("audio")
                ? "voice"
                : "hook"
              : "media",
          );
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
          className={"ai-power " + (ai ? "enabled" : "")}
          role="switch"
          aria-label="AI Powered"
          aria-checked={ai}
          title={ai ? "Local Whisper + Qwen" : "Use pause detection only"}
          disabled={busy || !!stage}
          onClick={() => {
            toggleAI();
            if (!quick) switchView(true);
          }}
        >
          <Sparkles size={14} /> AI Powered <i />
        </button>
        <button
          className="rf-enter"
          title="AI Studio"
          aria-label="AI Studio"
          disabled={!!busy || !!stage || !!exporting}
          onClick={() => showStudio()}
        >
          <WandSparkles size={15} />
          <span>AI Studio</span>
        </button>
        <button
          className="rf-enter script-enter"
          title="Script to Reel"
          aria-label="Script to Reel"
          disabled={!!busy || !!stage || !!exporting}
          onClick={() => {
            stop();
            openScript(true);
          }}
        >
          <Clapperboard size={15} />
          <span>Script to Reel</span>
        </button>
        <span className="grow" />
        <button
          className="view-mode secondary"
          aria-label={quick ? "Open editor" : "Back to Create"}
          onClick={() => switchView(!quick)}
        >
          {quick ? <EditIcon size={15} /> : <ArrowLeft size={15} />}
          <span>{quick ? "Editor" : "Create"}</span>
        </button>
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
          aria-label="Export"
          disabled={!p.clips.length}
          onClick={() => modal("export")}
        >
          <Download size={16} /> Export
        </button>
      </header>
      <div className="workspace">
        {quick ? (
          <Create
            {...{ p, update, upload, ingest, ai, busy, studio }}
            onProfile={(profile) =>
              setStudio((previous) => ({ ...previous, active: profile.id }))
            }
            onNewProfile={() => showStudio("new")}
            waiting={!!stage}
            run={buildQuick}
            error={buildError}
            editor={() => switchView(false, "Scenes")}
            review={(clip) => {
              switchView(false, "Scenes");
              seek(clip.start);
              select(clip.id);
              setMobile("left");
            }}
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
              ) : tab === "Scenes" ? (
                <Scenes
                  {...{
                    p,
                    edit,
                    select,
                    seek,
                    time,
                    locked,
                    notify,
                    playing,
                  }}
                />
              ) : tab === "Script" ? (
                <Script
                  p={p}
                  update={update}
                  upload={upload}
                  generate={generate}
                  tap={startTap}
                  time={time}
                  autoSync={autoSync}
                  seek={seek}
                  select={select}
                  playing={playing}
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
            <RenderJobs notify={notify} />
            <button
              className="rv-open"
              disabled={!p.clips.length || busy || exporting || !!stage}
              onClick={() => showReview()}
            >
              <Sparkles size={14} />
              Ask AI
            </button>
            <span className="grow" />
            <button className="editmobile" onClick={() => setMobile("right")}>
              <SlidersHorizontal size={14} /> Inspector
            </button>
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
              {moving &&
                c?.id === moving &&
                c.track === "text" &&
                !locked.text &&
                !playing &&
                active(p, "text", time)?.id === c.id && (
                  <DragFrame
                    canvas={canvas}
                    p={p}
                    c={c}
                    time={time}
                    edit={edit}
                  />
                )}
              {!p.clips.length && quick && (
                <div className="first-frame">
                  {p.hook && cache.get(p.hook)?.url ? (
                    p.assets.find((a) => a.id === p.hook)?.type === "video" ? (
                      <video muted playsInline src={cache.get(p.hook).url} />
                    ) : (
                      <img className="poster" src={cache.get(p.hook).url} />
                    )
                  ) : (
                    <>
                      <div className="demo-copy">
                        DISCOVER
                        <br />
                        WHAT YOU
                        <br />
                        <em>MISS.</em>
                      </div>
                      <img src="/typ-logo.png" alt="TYP" />
                    </>
                  )}
                </div>
              )}
              {!p.clips.length && !quick && (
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
                disabled={!p.clips.length}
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
          {(full || (quick && p.clips.length > 0)) && (
            <input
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
        {!quick && (
          <aside className="right">
            <Inspector
              moving={!!c && moving === c.id}
              move={() => {
                if (moving === c.id) return move(null);
                seek(
                  c.hookText
                    ? c.start + (c.end - c.start) * 0.4
                    : Math.max(c.start, c.end - 0.05),
                );
                move(c.id);
                setMobile("");
              }}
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
      {!quick && (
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
      {stage && (
        <div className="veil">
          <div className="dialog building" role="dialog" aria-modal="true">
            <LoaderCircle size={26} />
            <h2>{stage}</h2>
            <ActiveTasks />
            <p>Processing on this PC. You can leave this tab open.</p>
            <button
              className="secondary wide"
              onClick={() => task.current?.abort()}
            >
              Cancel generation
            </button>
          </div>
        </div>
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
                {saved.length > 0 && <h4>Saved projects</h4>}
                {saved.map((item) => (
                  <div className="saved-row" key={item.key}>
                    {deleting === item.key ? (
                      <div className="delete-check">
                        <p>
                          Delete the saved copy of{" "}
                          <strong>
                            {item.project.name || "Untitled reel"}
                          </strong>
                          ? Your open timeline and media will stay on this PC.
                        </p>
                        <button
                          className="secondary"
                          autoFocus
                          onClick={() => confirmDelete(null)}
                        >
                          Cancel
                        </button>
                        <button
                          className="primary"
                          onClick={() => deleteVersion(item.key)}
                        >
                          Delete copy
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          className="sound"
                          onClick={() => reset(item.project)}
                        >
                          <Folder size={15} />
                          <span className="truncate">
                            {item.project.name || "Untitled reel"}
                          </span>
                          <small>{new Date(item.date).toLocaleString()}</small>
                        </button>
                        <button
                          className="delete-saved"
                          title="Delete saved copy"
                          aria-label={
                            "Delete saved copy of " +
                            (item.project.name || "Untitled reel")
                          }
                          onClick={() => confirmDelete(item.key)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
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
                    <Checks p={p} />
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
                    <p>
                      Background exports run locally. Keep this tab open until
                      the job appears in Queue.
                    </p>
                    <button
                      className="primary wide"
                      disabled={sending}
                      onClick={queueExport}
                    >
                      {sending ? "Saving media…" : "Export in background"}
                    </button>
                    <p>For a direct download, keep the tab open.</p>
                    <button
                      className="secondary wide"
                      disabled={sending}
                      onClick={exportNow}
                    >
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
                  Use Create for automatic reels. AI Powered uses local voice
                  and script models. Switch it off for pause sync. For manual
                  control, open Editor → Script, import a voiceover and hook,
                  then paste text or load TXT, SRT or VTT.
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
                    <button
                      className="secondary wide"
                      onClick={() => {
                        if (locked.music)
                          return notify("Unlock the music track first.");
                        const length = cache.get(details.id).buffer.duration;
                        const end =
                          total > time
                            ? Math.min(time + length, total)
                            : time + length;
                        const clip = {
                          ...mediaClip(details, time, end, "music"),
                          oneShot: true,
                          volume: 0.38,
                        };
                        edit({ ...p, clips: [...p.clips, clip] });
                        select(clip.id);
                        show("");
                        notify("Sound effect added at playhead");
                      }}
                    >
                      Add sound effect at playhead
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
                        [
                          "music",
                          "voice",
                          "hook",
                          "background",
                          "gapAsset",
                          "logo",
                        ]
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
  return (
    <>
      {editor}
      {reviewWindow && (
        <React.Suspense
          fallback={<div className="rf-studio">Loading review…</div>}
        >
          <ReviewStudio
            p={p}
            start={reviewWindow.time}
            initialTab={reviewWindow.tab}
            auto={reviewWindow.auto}
            studio={studio}
            ai={ai}
            close={(at) => {
              openReview(null);
              seek(at);
            }}
            commit={(next, rules, at) => {
              edit(next);
              openReview(null);
              seek(at);
              select(cueAt(next, at)?.id);
              if (rules.length)
                setStudio((prev) => ({
                  ...prev,
                  profiles: prev.profiles.map((a) => {
                    if (a.id !== studio.active) return a;
                    const stored = [...(a.reviewRules || [])];
                    for (const r of rules) {
                      const i = stored.findIndex(
                        (s) =>
                          s.role === r.role && s.ops.join() === r.ops.join(),
                      );
                      if (i < 0) stored.push(r);
                    }
                    return { ...a, reviewRules: stored.slice(-32) };
                  }),
                }));
              notify("Review edits applied · Undo to restore the timeline");
            }}
          />
        </React.Suspense>
      )}
      {scriptOpen && (
        <React.Suspense
          fallback={<div className="rf-studio">Loading Script to Reel…</div>}
        >
          <ScriptStudio
            studio={studio}
            ratio={p.ratio}
            close={() => openScript(false)}
            build={buildStory}
          />
        </React.Suspense>
      )}
      {studioOpen && (
        <React.Suspense
          fallback={<div className="rf-studio">Loading AI Studio…</div>}
        >
          <AIStudio
            launchReview={() => showReview("Review")}
            startCreating={studioOpen === "new"}
            s={studio}
            set={setStudio}
            error={studioError}
            p={p}
            update={update}
            ai={ai}
            toggle={toggleAI}
            close={() => openStudio(false)}
            choose={(i) => {
              const next = selectCut(p, i);
              edit(next);
              setTime(0);
              select(cueAt(next, 0)?.id);
              openStudio(false);
            }}
            inspect={(issue) => {
              switchView(false, "Scenes");
              seek(issue.at);
              select(issue.id);
              openStudio(false);
            }}
          />
        </React.Suspense>
      )}
    </>
  );
}
const root = createRoot(document.querySelector("#root"));
async function boot() {
  let initial,
    memory = freshStudio(),
    problem = "";
  try {
    initial = await store("project");
    memory = upgradeStudio(await store("studio-v1"));
  } catch {
    problem = "Browser storage unavailable";
  }
  initial = repairOutro(initial ?? empty());
  await Promise.all(
    playbackAssets(initial).map((a) =>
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
  root.render(<App memory={memory} initial={initial} problem={problem} />);
}
if (location.search === "?render-worker=1")
  import("./renderWorker.js").then((m) => (window.runRender = m.runRender));
else boot();
