import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronRight,
  CirclePlay,
  Clapperboard,
  Cpu,
  Download,
  Film,
  FolderPlus,
  History,
  Layers3,
  LoaderCircle,
  LockKeyhole,
  Plus,
  Settings2,
  Trash2,
  Undo2,
  Upload,
  WandSparkles,
  X,
} from "lucide-react";
import {
  activeProfile,
  hasReference,
  resolveReference,
  saveReference,
  unlinkReference,
  original,
  nextStyle,
  reelRules,
  corrections,
  dataset,
  learn,
  modes,
  profile,
  readBackup,
  review,
  traits,
} from "./learning";
import { ProfileSelect } from "./ProfileSelect";
import { draw } from "./render";
import { dimensions } from "./model";
import { layout } from "./typography";
import { localRequest } from "./director";
import "./ai-studio.css";

// The optional English copy belongs to the local reference library.
// Match only the original note so personal edits always display verbatim.
const translations = import.meta.glob("./referenceNotes.local.json", {
  eager: true,
  import: "default",
})["./referenceNotes.local.json"];
function displayNote(reference) {
  const entry = translations?.[reference.id];
  return entry && reference.note === entry.original
    ? entry.english
    : reference.note || "";
}

import { Performance } from "./Performance.jsx";
import { ReviewSettings } from "./ReviewStudio";
const pages = [
  ["Director", WandSparkles],
  ["Reference library", Film],
  ["Style profiles", Layers3],
  ["Learning history", History],
  ["Cut review", Clapperboard],
  ["Settings", Settings2],
  ["Review studio", BrainCircuit],
];
const pct = (v) => Math.round(v * 100) + "%";
const scopes = ["This reel only", "Remember in profile", "New profile"];
const count = (o) => Object.keys(o || {}).length;
function save(name, data) {
  const el = document.createElement("a");
  el.href = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 5000);
}
import { scenes } from "./motion.js";
function Toggle({ value, change, children }) {
  return (
    <button
      type="button"
      className="rs-toggle"
      role="switch"
      aria-checked={value}
      onClick={() => change(!value)}
    >
      {children}
      <i />
    </button>
  );
}
function Options({ value, items, change }) {
  return (
    <div className="rs-row">
      {items.map((x) => (
        <button key={x} aria-pressed={x === value} onClick={() => change(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
function poster(r) {
  return (
    r.scenes.find((x) => x.kind === "footage" || x.kind === "reaction") ||
    r.scenes[1] ||
    r.scenes[0]
  );
}
function without(o, k) {
  const next = { ...o };
  delete next[k];
  return next;
}
function Stat({ label, value }) {
  return (
    <div>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

function CutPreview({ p, cut }) {
  const canvas = useRef();
  const clips = cut.clips.filter(
    (x) => x.track === "text" && !x.hookText && !x.slate && !x.soloLogo,
  );
  const [w, h] = dimensions(p.ratio, 220);
  const picks =
    clips.length <= 4
      ? clips
      : [0, 0.33, 0.66, 1].map(
          (x) => clips[Math.round(x * (clips.length - 1))],
        );
  useEffect(() => {
    const host = canvas.current;
    if (!host) return;
    const preview = {
      ...p,
      mute: { ...p.mute, text: false },
      transition: cut.transition,
      clips: cut.clips.filter((c) => c.track !== "visual"),
    };
    for (const [i, el] of Array.from(host.children).entries()) {
      const c = picks[i];
      draw(el, preview, c.end - Math.min(0.05, (c.end - c.start) * 0.1));
    }
  }, [cut, p]);
  return picks.length ? (
    <div className="rs-lineup" ref={canvas} aria-label="Caption samples">
      {picks.map((c) => (
        <canvas key={c.id} title={c.text} width={w} height={h} />
      ))}
    </div>
  ) : null;
}

export function AIStudio({
  launchReview,
  startCreating = false,
  s,
  set,
  p,
  update,
  close,
  choose,
  inspect,
  ai,
  toggle,
  error,
}) {
  const a = activeProfile(s),
    locked = a === original,
    one = reelRules(p, a, s.library),
    library = s.library;
  const [showAll, browseAll] = useState(false);
  const [draftNote, noteDraft] = useState("");
  const [creating, setCreating] = useState(startCreating),
    [newName, setNewName] = useState("");
  const [page, go] = useState(0),
    [ref, open] = useState(null),
    [frame, show] = useState(0),
    [query, search] = useState("");
  const [scope, setScope] = useState(a.remember ? scopes[1] : scopes[0]),
    [parts, pick] = useState(traits);
  const [runtime, setRuntime] = useState(null);
  const [status, models] = useState({}),
    [message, tell] = useState(""),
    [task, start] = useState(""),
    [name, rename] = useState("");
  const cancel = useRef(),
    file = useRef(),
    backup = useRef(),
    area = useRef(),
    back = useRef();
  const profiles = [original, ...s.profiles];
  const typ = s.profiles.find((x) => x.id === "typ") || s.profiles[0];
  const writeReel = (target, value) =>
    update({ studioDirections: { ...p.studioDirections, [target.id]: value } });
  // One event creates and activates the copy. Later keystrokes edit that same style.
  function change(fields, forReel = false) {
    const target = locked ? nextStyle(s) : a;
    if (locked) {
      const fresh = forReel ? target : { ...target, ...fields };
      set((prev) => ({
        ...prev,
        profiles: [...prev.profiles, fresh],
        active: fresh.id,
      }));
      tell("Created " + fresh.name + ". Default stays unchanged.");
    } else if (!forReel) {
      set((prev) => ({
        ...prev,
        profiles: prev.profiles.map((x) =>
          x.id === a.id ? { ...x, ...fields } : x,
        ),
      }));
    }
    if (forReel) writeReel(target, { ...one, ...fields });
    return target;
  }
  const patch = (fields) => change(fields, true);
  const r = resolveReference(library, ref);
  const mine = library.filter((x) => hasReference(a, one, x.id));
  const visible = locked || showAll ? library : mine;
  const linked = r && hasReference(a, one, r.id);
  const orphan =
    r &&
    !r.starter &&
    !s.profiles.some((x) => hasReference(x, reelRules(p, x, library), r.id));
  const personalNote = (x, profile) =>
    profile.notes?.[x.id] ?? (profile.id === "typ" ? x.personalNote : "") ?? "";

  const once = scope === scopes[0];
  const rules = once ? one : a;
  const mode = one.mode || a.mode;
  const setRules = once ? patch : change;
  const inUse = library.filter((x) => one.refs?.[x.id]);
  const examples = inUse.length ? inUse : library.filter((x) => a.refs[x.id]);
  const navigate = (n) => {
    search("");
    setCreating(false);
    go(n);
    open(null);
    tell("");
    rename("");
    setScope(a.remember ? scopes[1] : scopes[0]);
    area.current?.scrollTo(0, 0);
  };
  const exit = () => {
    if (!task || confirm("Cancel analysis and leave Studio?")) {
      cancel.current?.abort();
      close();
    }
  };
  useEffect(() => {
    if (!startCreating) back.current.focus();
    localRequest("status")
      .then(models)
      .catch(() => models({ offline: true, voice: false }));
  }, []);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") {
        if (creating) setCreating(false);
        else if (r) navigate(1);
        else exit();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function view(x) {
    navigate(1);
    open(x.id);
    noteDraft(personalNote(x, a));
    show(0);
    pick(one.refs?.[x.id] || a.refs[x.id] || traits);
    setScope(scopes[0]);
  }
  async function study(list) {
    if (!list.length || task) return;
    const control = new AbortController();
    cancel.current = control;
    const bad = [];
    const known = [...library];
    let existing = 0;
    let last;
    for (const [i, f] of list.entries()) {
      start("Analysing " + (i + 1) + " / " + list.length + " · " + f.name);
      try {
        if (f.size > 536870912 || !f.size)
          throw Error("Use up to 512 MB per file.");
        const result = await localRequest(
          "study",
          f,
          control.signal,
          s.settings,
        );
        if (result.error) throw Error(result.error);
        if (control.signal.aborted) break;
        const prior = resolveReference(known, result.id);
        const item = prior || {
          ...result,
          name: f.name,
          title: f.name.replace(/\.[^.]+$/, "").replaceAll("_", " "),
          note: "",
        };
        if (prior) existing++;
        else known.push(item);
        last = item;
        set((prev) => saveReference(prev, a.id, item));
      } catch (e) {
        if (control.signal.aborted) break;
        bad.push(f.name + " · " + e.message);
      }
    }
    start("");
    if (control.signal.aborted)
      return tell(
        "Analysis cancelled. Completed references are in the library.",
      );
    if (last && list.length === 1) view(last);
    if (!bad.length && existing)
      return tell(
        "Already in the library. Reused " +
          existing +
          " matching " +
          (existing === 1 ? "reference." : "references.") +
          " Choose Apply style to use it.",
      );
    tell(
      bad.length
        ? bad.join(" • ")
        : list.length === 1
          ? "Analysis ready. Choose what to apply."
          : "Analysis complete. Open a reference to apply its style.",
    );
  }
  function activate(x) {
    set((prev) => ({ ...prev, active: x.id }));
    setCreating(false);
    tell("");
    setScope(x.remember ? scopes[1] : scopes[0]);
    browseAll(false);
    search("");
    if (r) {
      pick(reelRules(p, x, library).refs?.[r.id] || x.refs[r.id] || traits);
      noteDraft(personalNote(r, x));
    }
  }
  function create(refs = {}, fromMenu = false) {
    const label = (fromMenu ? newName : name).trim();
    if (
      !label ||
      profiles.some((x) => x.name.toLowerCase() === label.toLowerCase())
    )
      return tell("Use a unique profile name.");
    const fresh = { ...profile(label), newStyle: true, refs };
    if (!fromMenu && r && draftNote) fresh.notes = { [r.id]: draftNote };
    if (fromMenu) noteDraft("");
    browseAll(false);
    set((prev) => ({
      ...prev,
      profiles: [...prev.profiles, fresh],
      active: fresh.id,
    }));
    setCreating(false);
    rename("");
    if (!fromMenu) navigate(0);
    setScope(scopes[0]);
    tell(fresh.name + " is active.");
  }
  function apply() {
    if (scope === scopes[2]) return create({ [r.id]: parts });
    const target = setRules({ refs: { ...rules.refs, [r.id]: parts } });
    if (locked && draftNote)
      set((prev) => ({
        ...prev,
        profiles: prev.profiles.map((x) =>
          x.id === target.id ? { ...x, notes: { [r.id]: draftNote } } : x,
        ),
      }));
    navigate(0);
    tell(
      "Applied " +
        r.title +
        " to " +
        (once ? "this reel" : target.name) +
        (locked && once ? " using " + target.name : "") +
        ". Generate to see changes.",
    );
  }
  function remove() {
    if (!r || locked || !linked) return;
    if (
      !confirm(
        "Remove this reference from " +
          a.name +
          " and its settings for this reel? Other profiles and the original video will stay unchanged.",
      )
    )
      return;
    set((prev) => unlinkReference(prev, a.id, r.id));
    if (one.refs?.[r.id])
      writeReel(a, { ...one, refs: without(one.refs, r.id) });
    browseAll(false);
    navigate(1);
    tell("Removed from " + a.name + ". Find it again under All references.");
  }
  function discardUnused() {
    if (
      !orphan ||
      !confirm(
        "Delete this unassigned analysis from the shared library? Your video file stays on disk.",
      )
    )
      return;
    set((prev) => ({
      ...prev,
      library: prev.library.filter((x) => x.id !== r.id),
    }));
    navigate(1);
  }
  const addButton = (
    <button
      className="rs-main"
      disabled={!!task}
      onClick={() => file.current.click()}
    >
      <Upload size={16} />
      Add reference
    </button>
  );
  const nameField = (
    <input
      placeholder="Profile name"
      aria-label="Profile name"
      maxLength={54}
      value={name}
      onChange={(e) => rename(e.target.value)}
    />
  );
  const ready = status.voice && status.director && status.vision;
  const title = pages[page][0];
  const changes = corrections(p);
  const run = p.run;
  const now = page === 4 && review(p, layout);
  const filtered = visible.filter((x) =>
    [x.title, x.name, personalNote(x, a), x.transcript, x.format]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Studio"
      className="rf-studio"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (page === 1 && !task) study([...e.dataTransfer.files]);
      }}
    >
      <div className="rs-head">
        <button ref={back} onClick={exit} aria-label="Back to ReelForge">
          <ArrowLeft size={18} />
        </button>
        <WandSparkles size={20} />
        <strong>AI Studio</strong>
        <small>{p.name}</small>
        <span className="grow" />
        <small className={ready ? "rs-live" : ""}>
          {ready
            ? "Local AI ready"
            : status.voice == null
              ? "Checking models"
              : "Check settings"}
        </small>
        <button className="rs-main" onClick={exit}>
          Done
          <Check size={16} />
        </button>
      </div>
      <div className="rs-side">
        <small>WORKSPACE</small>
        {pages.map(([label, Icon], i) => (
          <button
            key={label}
            aria-current={page === i ? "page" : undefined}
            onClick={() => navigate(i)}
          >
            <Icon size={16} />
            {label}
            {i === 1 && <small>{locked ? library.length : mine.length}</small>}
          </button>
        ))}
        <div className="grow" />
        <div className="rs-private">
          <Cpu size={18} />
          <b>On this device</b>
          <p>
            Profiles and learning stay in this browser. Back up before clearing
            site data.
          </p>
        </div>
      </div>
      <div className="rs-scroll" ref={area}>
        <div className="rs-wrap">
          <input
            hidden
            ref={file}
            type="file"
            multiple
            accept="video/mp4,video/webm,video/quicktime"
            onChange={(e) => {
              study([...e.target.files]);
              e.target.value = "";
            }}
          />
          <div className="rs-line">
            <h1>
              {r ? (
                <button onClick={() => navigate(1)}>
                  <ArrowLeft size={17} />
                  Library
                </button>
              ) : (
                title
              )}
            </h1>
            <ProfileSelect
              studio={s}
              label="Active profile"
              onSelect={activate}
              onNew={() => {
                setCreating(true);
                setNewName("");
                tell("");
              }}
            />
          </div>
          {creating && (
            <form
              className="rs-line rs-new"
              onSubmit={(e) => {
                e.preventDefault();
                create({}, true);
              }}
            >
              <input
                autoFocus
                maxLength={54}
                placeholder="New profile name"
                aria-label="New profile name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <button
                type="submit"
                className="rs-main"
                disabled={!newName.trim()}
              >
                Create and use
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  tell("");
                }}
              >
                Cancel
              </button>
            </form>
          )}
          {!ai && (
            <div className="rs-note">
              AI Powered is off. Generate uses pause sync.
              <button onClick={toggle}>Enable AI</button>
            </div>
          )}
          {task && (
            <div className="rs-note" role="status">
              <LoaderCircle className="rs-spin" size={17} />
              {task}
              <button onClick={() => cancel.current?.abort()}>Cancel</button>
            </div>
          )}
          {(message || error) && (
            <div role="status" className="rs-note">
              {error || message}
              {!error && (
                <button aria-label="Dismiss" onClick={() => tell("")}>
                  <X size={15} />
                </button>
              )}
            </div>
          )}
          {page === 0 && (
            <>
              <div className="rs-hero">
                <div>
                  <small>
                    {locked ? (
                      <>
                        <LockKeyhole size={12} /> PROTECTED PROFILE
                      </>
                    ) : (
                      "ACTIVE PROFILE"
                    )}
                  </small>
                  <h2>{a.name}</h2>
                  <p>
                    {locked ? (
                      "Original ReelForge AI · One cut · No style learning"
                    ) : (
                      <>
                        {count(a.refs)} references · {a.history.length} learned
                        edits · {mode}
                      </>
                    )}
                  </p>
                  <div className="rs-row">
                    <button onClick={() => navigate(1)}>
                      Browse references
                      <ArrowRight size={15} />
                    </button>
                    {run && (
                      <button onClick={() => navigate(4)}>
                        Review {run.choices.length}{" "}
                        {run.choices.length === 1 ? "cut" : "cuts"}
                      </button>
                    )}
                    {locked ? (
                      <button onClick={() => activate(typ)}>
                        Use {typ.name}
                      </button>
                    ) : (
                      !examples.length && addButton
                    )}
                  </div>
                </div>
                <div className="rs-fan">
                  {locked && (
                    <LockKeyhole
                      className="rs-lock"
                      size={76}
                      strokeWidth={1.15}
                    />
                  )}
                  {examples.slice(0, 3).map((x) => (
                    <button
                      key={x.id}
                      onClick={() => view(x)}
                      aria-label={x.title}
                    >
                      <img src={poster(x)?.image} alt="" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="rs-card">
                <div className="rs-line">
                  <h2>Creative direction</h2>
                  <Options
                    value={scope}
                    items={scopes.slice(0, 2)}
                    change={setScope}
                  />
                </div>
                <p>
                  {locked && (
                    <strong>
                      Changing a style creates a new profile automatically.{" "}
                    </strong>
                  )}
                  {once
                    ? "Only this project uses these instructions. A new project starts without them."
                    : "Save these instructions for every reel using " +
                      (locked ? "the new profile" : a.name) +
                      "."}
                </p>
                <textarea
                  maxLength={425}
                  value={rules.brief || ""}
                  aria-label="Creative brief"
                  placeholder="Try “Build slowly, use less red, and make the punchline bigger. Keep the ending clean.”"
                  onChange={(e) => setRules({ brief: e.target.value })}
                />
                {once && a.brief && <p>Profile · {a.brief}</p>}
                <h4>Creative mode</h4>
                <Options
                  items={modes}
                  value={locked ? null : rules.mode || a.mode}
                  change={(mode) => setRules({ mode })}
                />
                <p>
                  {[
                    "Prioritise your saved references and corrections.",
                    "Keep your look with small variations.",
                    "Try bolder emphasis and motion.",
                    "Let the script guide the visual treatment.",
                    "Follow the closest reference or your chosen mix.",
                  ][locked ? -1 : modes.indexOf(rules.mode || a.mode)] ??
                    "Default uses the original voice and script workflow. Choose a mode to customise it."}
                </p>
                <div className="rs-line">
                  <b>Creative freedom</b>
                  <small>
                    {locked ? "Original" : (rules.freedom ?? a.freedom) + "%"}
                  </small>
                </div>
                <input
                  aria-label="Creative freedom"
                  type="range"
                  min="0"
                  max="100"
                  value={locked ? 0 : (rules.freedom ?? a.freedom)}
                  onChange={(e) => setRules({ freedom: +e.target.value })}
                />
                <Toggle
                  value={!!(rules.maximum ?? a.maximum)}
                  change={(v) => setRules({ maximum: v })}
                >
                  Maximum Quality
                </Toggle>
                <p>
                  Build five motion cuts and let Qwen review each scene. Takes
                  longer. Script and timing stay fixed.
                </p>
                {!once && one.maximum != null && (
                  <p>
                    This reel overrides quality · {one.maximum ? "On" : "Off"}
                  </p>
                )}
              </div>
              {locked ? (
                <div className="rs-line">
                  <p>
                    Generate in Create to use Default. Your current timeline
                    stays intact.
                  </p>
                  <button className="rs-main" disabled={!!task} onClick={close}>
                    Return to reel <ArrowRight size={15} />
                  </button>
                </div>
              ) : (
                <div className="rs-card">
                  <div className="rs-line">
                    <h2>Reel overrides</h2>
                    <button onClick={() => navigate(1)}>
                      <Plus size={15} />
                      Use a reference
                    </button>
                  </div>
                  <p>
                    {one.mode || a.mode} · {one.freedom ?? a.freedom}% freedom ·{" "}
                    {inUse.length
                      ? "Mixed with profile defaults"
                      : "Using profile references"}
                    {one.brief ? " · " + one.brief : ""}
                  </p>
                  {inUse.map((x) => (
                    <div className="rs-line" key={x.id}>
                      <button onClick={() => view(x)}>{x.title}</button>
                      <small>{one.refs[x.id].join(", ")}</small>
                      <button
                        aria-label={"Clear " + x.title}
                        onClick={() => patch({ refs: without(one.refs, x.id) })}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                  <div className="rs-line">
                    <button
                      disabled={!count(one)}
                      onClick={() => writeReel(a, {})}
                    >
                      Clear overrides
                    </button>
                    <button
                      className="rs-main"
                      disabled={!!task}
                      onClick={close}
                    >
                      Return to reel <ArrowRight size={15} />
                    </button>
                  </div>
                  <p>
                    Saved automatically. Generate or regenerate in Create to
                    apply.
                  </p>
                </div>
              )}
            </>
          )}

          {page === 1 && !r && (
            <>
              <p>
                Add a video to study its style. Your script supplies the words
                and your voiceover sets the timing. MP4, MOV or WebM · up to 5
                minutes and 512 MB each.
              </p>
              <div className="rs-line">
                {!locked && (
                  <Options
                    items={["This profile", "All references"]}
                    value={showAll ? "All references" : "This profile"}
                    change={(v) => {
                      browseAll(v === "All references");
                      search("");
                    }}
                  />
                )}
                {addButton}
              </div>
              <div className="rs-line">
                <input
                  type="search"
                  placeholder="Search titles or on-screen text"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                <small>
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "reference" : "references"}
                </small>
              </div>
              <div className="rs-grid">
                {filtered.map((x) => (
                  <button
                    className="rs-reel"
                    key={x.id}
                    onClick={() => view(x)}
                  >
                    <div>
                      <img src={poster(x)?.image} alt="" />
                      <small>{x.duration.toFixed(1)}s</small>
                    </div>
                    <b>{x.title}</b>
                    <small>
                      {one.refs?.[x.id]
                        ? "This reel"
                        : a.refs[x.id]
                          ? "In profile"
                          : a.uploads?.includes(x.id)
                            ? "Saved only"
                            : x.format || "Analysed"}{" "}
                      · {x.cuts.length} cuts
                    </small>
                  </button>
                ))}
              </div>
              {!filtered.length && (
                <div className="rs-card">
                  {!visible.length && !locked && !showAll
                    ? "No references in this profile. Add a video or choose one from All references."
                    : library.length
                      ? "No references match your search."
                      : "Add your first reel to start building a style profile."}
                </div>
              )}
            </>
          )}
          {r && (
            <>
              <div className="rs-line">
                <h2>{r.title}</h2>
                {!locked && linked ? (
                  <button onClick={remove}>
                    <Trash2 size={15} />
                    Remove from {a.name}
                  </button>
                ) : orphan ? (
                  <button onClick={discardUnused}>
                    <Trash2 size={15} />
                    Delete unused analysis
                  </button>
                ) : (
                  <small>
                    {r.starter ? "TYP reference" : "Shared reference"}
                  </small>
                )}
              </div>
              <p>
                {r.name} · {r.duration.toFixed(1)}s ·{" "}
                {r.frames.toLocaleString()} frames checked · {r.vision} AI
                samples
              </p>
              <div className="rs-detail">
                <div className="rs-screen">
                  {r.scenes[frame] && (
                    <img alt="Reference frame" src={r.scenes[frame].image} />
                  )}
                </div>
                <div>
                  <div className="rs-row">
                    {r.scenes.map((x, i) => (
                      <button
                        key={i}
                        aria-label={"Frame at " + x.at}
                        aria-pressed={i === frame}
                        onClick={() => show(i)}
                      >
                        <img src={x.image} alt="" />
                      </button>
                    ))}
                  </div>
                  <p>
                    {r.scenes[frame]?.at}s · {r.scenes[frame]?.kind} ·{" "}
                    {r.scenes[frame]?.text || "No legible text"}
                  </p>
                  <div className="rs-stats">
                    <Stat label="Detected cuts" value={r.cuts.length} />
                    <Stat
                      label="Median hold"
                      value={r.metrics.hold.toFixed(2) + "s"}
                    />
                    <Stat label="Type size" value={r.metrics.size + " px"} />
                    <Stat label="Accent share" value={pct(r.metrics.accent)} />
                    <Stat label="Motion" value={pct(r.metrics.motion)} />
                    <Stat
                      label="Tempo"
                      value={r.audio.bpm ? r.audio.bpm + " BPM" : "—"}
                    />
                  </div>
                  <p>Detected scenes · {Object.keys(r.labels).join(", ")}</p>
                  <details>
                    <summary>Detection details</summary>
                    <p>
                      Estimates from scene samples and the audio mix. OCR can
                      miss or merge words.
                    </p>
                    <p>
                      {r.metrics.align} · {r.metrics.color || "neutral"} ·{" "}
                      {pct(r.metrics.underline)} underline · {r.metrics.flashes}{" "}
                      flashes · hook captions at {r.metrics.hookY}% ·{" "}
                      {r.metrics.camera || "Still"} · {pct(r.metrics.zoom || 0)}{" "}
                      zoom · first type at {r.metrics.opening ?? "—"}s
                    </p>
                    <p>
                      {r.audio.present
                        ? r.audio.pauseCount +
                          " pauses · " +
                          pct(r.audio.beatMatch) +
                          " cuts near audio accents"
                        : "No audio"}
                    </p>
                    <p>{r.transcript}</p>
                    {displayNote(r) && <p>Source notes · {displayNote(r)}</p>}
                  </details>
                </div>
              </div>
              <div className="rs-card">
                <h2>Use this style</h2>
                <p>
                  Only the selected visual and audio traits influence your edit.
                  Reference dialogue, numbers and story details stay out of your
                  script.
                </p>
                <div className="rs-row">
                  <button
                    aria-pressed={parts.length === traits.length}
                    onClick={() =>
                      pick(parts.length === traits.length ? [] : traits)
                    }
                  >
                    Complete style
                  </button>
                  {traits.map((t) => (
                    <button
                      key={t}
                      aria-pressed={parts.includes(t)}
                      onClick={() =>
                        pick(
                          parts.includes(t)
                            ? parts.filter((x) => x !== t)
                            : [...parts, t],
                        )
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <h4>Personal note</h4>
                <textarea
                  aria-label="Reference notes"
                  maxLength={180}
                  placeholder="Optional reminder for this reference. This stays out of the creative brief."
                  value={draftNote}
                  onChange={(e) => {
                    const value = e.target.value;
                    noteDraft(value);
                    if (!locked)
                      change({ notes: { ...a.notes, [r.id]: value } });
                  }}
                />
                <h4>Apply to</h4>
                {locked && (
                  <p>
                    Applying a reference creates a separate style. Default stays
                    unchanged.
                  </p>
                )}
                <Options
                  items={scopes}
                  value={scope}
                  change={(next) => {
                    setScope(next);
                    const saved =
                      next === scopes[0]
                        ? one.refs?.[r.id]
                        : next === scopes[1]
                          ? a.refs[r.id]
                          : null;
                    if (saved) pick(saved);
                  }}
                />
                {scope === scopes[2] && nameField}
                <div className="rs-line">
                  {scope !== scopes[2] && rules.refs?.[r.id] && (
                    <button
                      onClick={() => {
                        setRules({ refs: without(rules.refs, r.id) });
                        tell("Removed from " + (once ? "this reel" : a.name));
                      }}
                    >
                      Stop using for {once ? "this reel" : "this profile"}
                    </button>
                  )}
                  <span className="grow" />
                  <button
                    className="rs-main"
                    disabled={!parts.length}
                    onClick={apply}
                  >
                    Apply style <Check size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
          {page === 2 && (
            <>
              <p>
                Switch looks without changing the current timeline. Each profile
                has its own references, instructions and learning history.
              </p>
              <div className="rs-card">
                <div className="rs-line">
                  {nameField}
                  <button onClick={() => create()}>
                    <FolderPlus size={16} />
                    Create profile
                  </button>
                </div>
              </div>
              {profiles.map((x) => (
                <div key={x.id} className="rs-card">
                  <div className="rs-line">
                    <h2>{x.name}</h2>
                    <span className="grow" />
                    <button aria-pressed={x === a} onClick={() => activate(x)}>
                      {x === a ? "Active" : "Activate"}
                    </button>
                    {x !== original &&
                      x.id !== "typ" &&
                      s.profiles.length > 1 && (
                        <button
                          aria-label={"Delete " + x.name}
                          onClick={() => {
                            if (
                              confirm("Delete profile and its edit history?")
                            ) {
                              const profiles = s.profiles.filter(
                                (y) => y !== x,
                              );
                              set({
                                ...s,
                                profiles,
                                active: x === a ? profiles[0].id : a.id,
                              });
                            }
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                  </div>
                  <p>
                    {x === original ? (
                      "Protected · Original ReelForge AI · Single cut"
                    ) : (
                      <>
                        {x.mode} · {count(x.refs)} references ·{" "}
                        {x.history.length} accepted projects
                      </>
                    )}
                  </p>
                  {x.brief && <p>{x.brief}</p>}
                  {x === a && !locked && (
                    <div className="rs-row">
                      {x.id !== "typ" && (
                        <button
                          onClick={() => {
                            const label = prompt(
                              "Profile name",
                              x.name,
                            )?.trim();
                            if (label == null || label === x.name) return;
                            if (
                              !label ||
                              label.length > 54 ||
                              profiles.some(
                                (y) =>
                                  y !== x &&
                                  y.name.toLowerCase() === label.toLowerCase(),
                              )
                            ) {
                              tell("Use a unique name of up to 54 characters.");
                              area.current?.scrollTo(0, 0);
                              return;
                            }
                            change({ name: label });
                            tell("");
                          }}
                        >
                          Rename
                        </button>
                      )}
                      <button
                        onClick={() => {
                          navigate(0);
                          setScope(scopes[1]);
                        }}
                      >
                        Edit direction
                      </button>
                      <button onClick={() => navigate(1)}>
                        Manage references
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
          {page === 3 && locked && (
            <div className="rs-card">
              <h2>Default stays unchanged</h2>
              <p>
                Use a custom profile to learn from saved edits and exports.
                Select it above to review its history.
              </p>
            </div>
          )}
          {page === 3 && !locked && (
            <>
              <p>
                Learn from the final changes you keep. Saving another copy of
                the same generation replaces its previous example. Undo removes
                it from future generations.
              </p>
              <div className="rs-card">
                <h2>
                  {changes.length} {changes.length === 1 ? "change" : "changes"}{" "}
                  in this reel
                </h2>
                <p>
                  {run
                    ? run.profileId === a.id
                      ? "Compare the timeline with the selected AI cut."
                      : "Switch to the generating profile to learn these edits."
                    : "Generate with AI Powered to start collecting edits."}
                </p>
                <div className="rs-row">
                  <button
                    className="rs-main"
                    disabled={!changes.length || !ai || a.id !== run?.profileId}
                    onClick={() => {
                      set(learn(s, p, "manual"));
                      tell("Current edits saved in " + a.name);
                    }}
                  >
                    <BrainCircuit size={16} />
                    Learn current edits
                  </button>
                  <button
                    disabled={!a.history.length}
                    onClick={() => {
                      if (
                        confirm(
                          "Clear all learned corrections for this profile?",
                        )
                      )
                        change({ history: [] });
                    }}
                  >
                    Clear history
                  </button>
                </div>
              </div>
              {a.history.map((h) => (
                <div className="rs-card" key={h.run}>
                  <div className="rs-line">
                    <h2>{h.name}</h2>
                    <button
                      onClick={() =>
                        change({ history: a.history.filter((x) => x !== h) })
                      }
                    >
                      <Undo2 size={14} />
                      Undo learning
                    </button>
                  </div>
                  <p>
                    {new Date(h.time).toLocaleString()} · {h.via} ·{" "}
                    {h.changes.length}{" "}
                    {h.changes.length === 1 ? "change" : "changes"}
                  </p>
                  {h.changes.map((x, i) => (
                    <p key={i}>
                      <b>{x.role}</b> {x.text}
                      <br />
                      {Object.entries(x.after)
                        .map(
                          ([k, v]) =>
                            k + " " + (x.before[k] ?? "auto") + " → " + v,
                        )
                        .join(" · ")}
                    </p>
                  ))}
                </div>
              ))}
            </>
          )}
          {page === 4 && (
            <>
              {!run ? (
                <div className="rs-card">
                  {locked
                    ? "Default generates one cut. Choose a custom profile and regenerate to compare alternatives."
                    : "Generate an AI reel to compare alternate cuts."}
                </div>
              ) : (
                <>
                  <p>
                    {run.profileName} · {run.mode} ·{" "}
                    {run.refs.map((x) => x.title).join(", ") ||
                      "No reference used"}
                  </p>
                  <div className="rs-card">
                    <h2>Current timeline</h2>
                    <p>
                      Checks include voice confidence, caption overlap, text
                      fit, reading speed, hook coverage, logo and animation
                      variety.
                    </p>
                    {now.issues.map((x) => (
                      <button
                        key={x.label}
                        disabled={!!task}
                        onClick={() => inspect(x)}
                      >
                        {x.label} · {x.count}
                        <ChevronRight size={15} />
                      </button>
                    ))}
                    {!now.issues.length && <b>No warnings detected</b>}
                  </div>
                  <p>
                    Caption previews show typography without video. Scores
                    combine automated checks and creative direction. Switching
                    cuts restores the generated timeline. Undo in the editor to
                    revert.
                  </p>
                  {run.quality && (
                    <p className="rs-note">
                      Maximum Quality · Qwen reviewed {run.quality.reviewed}{" "}
                      scenes across five cuts · {run.quality.changed} revised
                    </p>
                  )}
                  {run.choices.map((x, i) => (
                    <div className="rs-card" key={x.name}>
                      <div className="rs-line">
                        <h2>
                          {x.name} {i === 0 ? " · Recommended" : ""}
                        </h2>
                        <b>{x.score} / 100</b>
                      </div>
                      <p>
                        {x.transition} ·{" "}
                        {[
                          ...new Set(
                            x.clips
                              .map((c) => scenes[c.scene] || c.anim)
                              .filter(Boolean),
                          ),
                        ].join(", ")}{" "}
                        · {x.issues.length} checks flagged
                      </p>
                      <CutPreview p={p} cut={x} />
                      <button
                        aria-pressed={run.selected === i}
                        disabled={!!task || run.selected === i}
                        onClick={() => {
                          if (
                            !changes.length ||
                            confirm("Replace timeline edits with this cut?")
                          )
                            choose(i);
                        }}
                      >
                        <CirclePlay size={15} />
                        {run.selected === i ? "In timeline" : "Use this cut"}
                      </button>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
          {page === 6 && (
            <ReviewSettings
              studio={s}
              setStudio={set}
              ai={ai}
              ready={status.visualReasoning}
              available={!!p.clips.length && !task}
              launch={launchReview}
            />
          )}
          {page === 5 && (
            <>
              <Performance onReport={setRuntime} />
              <div className="rs-card">
                <h2>Learning · {a.name}</h2>
                {locked && (
                  <p>
                    Default uses one cut and skips learning. Changing these
                    switches creates a new profile.
                  </p>
                )}
                {Object.entries({
                  learnEdits: "Learn edits on Save a copy",
                  learnExports: "Learn edits after a successful export",
                  remember: "Default new instructions to profile",
                  experiments: "Explore three cuts when Maximum Quality is off",
                }).map(([key, label]) => (
                  <Toggle
                    key={key}
                    value={a[key]}
                    change={(v) => change({ [key]: v })}
                  >
                    {label}
                  </Toggle>
                ))}
                <p>
                  Stores style corrections for the last 100 edited generations
                  per profile. This adjusts future decisions locally without
                  retraining model weights.
                </p>
                <button
                  disabled={locked}
                  onClick={() => {
                    if (
                      confirm(
                        "Reset this profile’s instructions, references, history and settings? Your library stays intact.",
                      )
                    )
                      change({
                        ...profile(a.name, a.id),
                        newStyle: a.newStyle,
                      });
                  }}
                >
                  Reset profile
                </button>
              </div>
              <div className="rs-card">
                <h2>Local models</h2>
                <p>Installed checks local files. Last use shows the latest completed task since ReelForge started. Optional tools run only when needed.</p>
                {[
                  ["voice", "Whisper small", "Voice timing and alignment", ["voice","align"]],
                  ["director", "Qwen3 4B", "Story and direction", ["director"]],
                  ["speech", "Chatterbox Turbo", "Script to Reel narration", ["speech"]],
                  ["mouth", "Rhubarb", "Lip sync", ["mouth"]],
                  ["vision", "CLIP + RapidOCR", "Reference and frame analysis", ["study","audit"]],
                  ["visualReasoning", "Qwen Vision", "Detailed frame review", ["visual"]],
                ].map(([k,label,purpose,tasks]) => {
                  const last=tasks.map(task=>runtime?.latest?.[task]).filter(Boolean).sort((a,b)=>b.at-a.at)[0];
                  const running=runtime?.active?.find(x=>tasks.includes(x.task));
                  const state=status[k] == null ? (status.offline?"Disconnected":"Not reported") : status[k]?"Installed":"Unavailable";
                  return <div className="rs-line rf-model" key={k}>
                    <div><strong>{label}</strong><small>{purpose}</small></div>
                    <div>
                      <span className={running || (status[k] && !last?.failed)?"rs-live":""}>{running ? running.name+" · "+running.device : state}</span>
                      <small>{last ? (last.failed?"Failed":"Last use")+" · "+new Date(last.at).toLocaleTimeString()+" · "+last.device : runtime && status[k] ? "No completed task yet" : ""}</small>
                    </div>
                  </div>
                })}
                {!ready && status.voice != null && !status.offline && (
                  <p>Run Install Local AI.cmd, then restart ReelForge.</p>
                )}
                {status.offline && <p>Local server unavailable. Restart ReelForge.</p>}
                {(status.speech === false || status.mouth === false) && <p>Run Install Script to Reel.cmd to set up narration and lip sync.</p>}
                {status.visualReasoning === false && <p>Optional model · Run Install Review Vision.cmd for detailed frame review.</p>}
                {Object.entries({
                  threads: "CPU threads",
                  beam: "Whisper beam size",
                }).map(([k, label]) => (
                  <label key={k} className="rs-line">
                    {label}
                    <select
                      disabled={locked}
                      value={locked ? 4 : s.settings[k]}
                      onChange={(e) =>
                        set({
                          ...s,
                          settings: { ...s.settings, [k]: +e.target.value },
                        })
                      }
                    >
                      {Array.from(
                        { length: k === "threads" ? 8 : 6 },
                        (_, i) => (
                          <option key={i}>{i + 1}</option>
                        ),
                      )}
                    </select>
                  </label>
                ))}
                <p>
                  Default requests four threads and a beam size of four.
                  Performance settings can limit thread usage. Custom profiles
                  use the settings above. Higher beam sizes can improve
                  recognition but take longer. Changing the beam size runs a
                  fresh voice match.
                </p>
              </div>
              <div className="rs-card">
                <h2>Data & privacy</h2>
                <p>
                  Backups include all profiles, preferences, sampled images,
                  detected text and edit history. The training dataset contains
                  edited line examples only. Keep these files private.
                </p>
                <div className="rs-row">
                  <button
                    onClick={() => save("Studio.json", JSON.stringify(s))}
                  >
                    <Download size={15} />
                    Export memory
                  </button>
                  <button
                    disabled={!!task}
                    onClick={() => backup.current.click()}
                  >
                    Import memory
                  </button>
                  <button
                    disabled={!s.profiles.some((a) => a.history.length)}
                    onClick={() => save("ReelForge-edits.jsonl", dataset(s))}
                  >
                    Export dataset
                  </button>
                </div>
                <input
                  type="file"
                  hidden
                  ref={backup}
                  accept=".json"
                  onChange={async (e) => {
                    const f = e.target.files[0];
                    e.target.value = "";
                    if (!f) return;
                    try {
                      const data = readBackup(await f.text());
                      if (
                        confirm(
                          "Replace local AI Studio memory with this backup?",
                        )
                      ) {
                        set(data);
                        browseAll(false);
                        tell("Memory restored");
                      }
                    } catch {
                      tell("Invalid Studio backup. Your data is unchanged.");
                    }
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
