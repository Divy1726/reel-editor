import { scenes, motionAllowed } from "./motion.js";
import React, { useState, useRef } from "react";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  CloudUpload,
  Image as ImageIcon,
  Clapperboard,
  AudioLines,
  Check,
  ChevronDown,
  AlignLeft,
  AlignRight,
  AlignCenter,
  Trash2,
  Play,
  Timer,
  ArrowRight,
  FolderOpen,
  X,
  Video,
} from "lucide-react";
import { Kit, Decor, Progress, EndControls } from "./Studio";
import { cache, prepare } from "./media";
import {
  fonts,
  animations,
  clock,
  scriptCues,
  hookGap,
  hookLength,
  tagCount,
  round,
  base,
} from "./model";
export function Button({
  icon: Icon,
  label,
  onClick,
  active = false,
  disabled = false,
}) {
  return (
    <button
      className={"icon " + (active ? "on" : "")}
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
    >
      <Icon size={17} />
    </button>
  );
}
export function Select({ value, options, change, label }) {
  return (
    <div className="dropdown">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((v) =>
          Array.isArray(v) ? (
            <option value={v[0]} key={v[0]}>
              {v[1]}
            </option>
          ) : (
            <option key={v}>{v}</option>
          ),
        )}
      </select>
      <ChevronDown size={14} />
    </div>
  );
}
export function Range({ label, v, min, max, step = 1, change, unit = "" }) {
  return (
    <label className="range">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => change(+e.target.value)}
      />
      <output>
        {round(v)}
        {unit}
      </output>
    </label>
  );
}
export function Toggle({ name, value, change }) {
  return (
    <button
      role="switch"
      aria-checked={value}
      className="switch"
      onClick={() => change(!value)}
    >
      {name}
      <i />
    </button>
  );
}
function NumberBox({
  label,
  value,
  change,
  min = 0,
  max = 36000,
  step = 0.01,
}) {
  const [draft, setDraft] = useState(null);
  return (
    <label className="numbox">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={draft ?? round(value)}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          if (
            e.target.value !== "" &&
            e.target.validity.rangeOverflow === false &&
            e.target.validity.rangeUnderflow === false
          )
            change(+e.target.value);
        }}
      />
    </label>
  );
}
export function Media({ p, upload, place, details }) {
  const [filter, setFilter] = useState("All"),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(false),
    [list, setList] = useState(false);
  const items = p.assets.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All" ||
        (filter === "Images"
          ? ["image", "gif"].includes(a.type)
          : a.type === filter.toLowerCase())),
  );
  return (
    <>
      <div className="paneltitle">
        <h2>Media</h2>
        <div className="grow" />
        <Button
          label="Search library"
          icon={Search}
          active={search}
          onClick={() => {
            setSearch(!search);
            setQuery("");
          }}
        />
        <Button
          label={list ? "Grid view" : "List view"}
          icon={list ? LayoutGrid : List}
          onClick={() => setList(!list)}
        />
      </div>
      {search ? (
        <input
          className="search"
          autoFocus
          placeholder="Search media"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      ) : (
        <button className="upload" onClick={() => upload("media")}>
          <CloudUpload size={24} />
          <strong>Import media</strong>
          <small>Drop files here or click to browse</small>
        </button>
      )}
      <div className="filters">
        {["All", "Video", "Images", "Audio"].map((v) => (
          <button
            key={v}
            className={filter === v ? "active" : ""}
            onClick={() => setFilter(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className={"assets scroll " + (list ? "list" : "")}>
        {items.map((a) => {
          const url = cache.get(a.id)?.url,
            Icon =
              a.type === "audio"
                ? AudioLines
                : a.type === "video"
                  ? Video
                  : ImageIcon;
          return (
            <div
              className="asset"
              key={a.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("asset", a.id)}
            >
              <button
                className="thumb"
                title={a.name + " • Choose role"}
                onClick={() => details(a)}
              >
                {a.type === "audio" ? (
                  <AudioLines size={32} />
                ) : a.type === "video" ? (
                  <video src={url + "#t=0.1"} muted />
                ) : (
                  <img src={url} alt="" />
                )}
                <span>
                  <Icon size={12} />
                  {a.duration
                    ? clock(a.duration)
                    : a.type === "gif"
                      ? "GIF"
                      : ""}
                </span>
              </button>
              <button
                className="addasset"
                title="Add at playhead"
                onClick={() => place(a.id)}
              >
                <Plus size={15} />
              </button>
              <button className="filename" onClick={() => details(a)}>
                {a.name}
              </button>
            </div>
          );
        })}
        {!items.length && (
          <p>
            {p.assets.length
              ? "No matching media."
              : "Import a hook, images or memes to start."}
          </p>
        )}
      </div>
    </>
  );
}
function ScriptSwitch({ name, value, change, children }) {
  return (
    <div className="tag-control">
      <button
        className="switch"
        role="switch"
        aria-label={name}
        aria-checked={value}
        onClick={() => change(!value)}
      >
        <strong>{name}</strong>
        <span>{value ? "ON" : "OFF"}</span>
        <i />
      </button>
      {children}
    </div>
  );
}
export function VoiceMode({ project, change }) {
  return (
    <div className="voice-modes" role="group" aria-label="Auto Sync mode">
      <button
        aria-pressed={!project.pauseOnly}
        onClick={() => change({ pauseOnly: false })}
      >
        Smart timing
      </button>
      <button
        aria-pressed={!!project.pauseOnly}
        onClick={() => change({ pauseOnly: true })}
      >
        Pause only
      </button>
    </div>
  );
}
export function Script({
  p,
  update,
  upload,
  generate,
  tap,
  autoSync,
  time,
  notify,
  seek,
  select,
  playing,
}) {
  const ref = useRef();
  let cues = [],
    error = "";
  try {
    cues = scriptCues(p);
  } catch (e) {
    error = e.message;
  }
  const separate = !!p.hook && p.scriptRange === "after",
    gap = hookGap(p);
  const afterHook = p.hookCaptions === false,
    black = !!p.blackBackground;
  const tags = p.tags !== false,
    count = tagCount(p.script);
  const setScript = (script) => update({ script, tagSync: undefined });
  let visuals = p.assets.filter((a) => a.type !== "audio"),
    sounds = p.assets.filter(
      (a) => a.type === "audio" || cache.get(a.id)?.buffer,
    );
  const field = (key, label, assets) => (
    <>
      <h4>
        {label}
        <Button
          icon={Plus}
          label={"Import " + label}
          onClick={() => upload(key)}
        />
      </h4>
      <Select
        label={label}
        value={p[key]}
        options={[["", "None"], ...assets.map((a) => [a.id, a.name])]}
        change={(v) =>
          update({
            [key]: v,
            ...(key === "voice" ? { ignoredResumes: [] } : {}),
            ...(key === "hook"
              ? {
                  hookEnd: undefined,
                  gapAsset: "",
                  scriptRange:
                    p.scriptRange ?? (p.script.trim() ? "full" : "after"),
                }
              : {}),
          })
        }
      />
    </>
  );
  return (
    <>
      <div className="paneltitle">
        <h2>Manual script & sync</h2>
      </div>
      <div className="scroll pad">
        <Kit {...{ p, update, upload, notify }} />
        {field("voice", "Voiceover", sounds)}
        {field("hook", "Opening hook", visuals)}
        {p.hook && (
          <>
            <NumberBox
              key={p.hook}
              label="Hook voiceover ends (s)"
              min={0.05}
              step={0.001}
              value={hookLength(p)}
              change={(hookEnd) => update({ hookEnd })}
            />
            {gap && (
              <div className="tag-control gap-hint">
                <strong>{round(gap.end - gap.start)}s between clips</strong>
                <small>
                  Hook video ends at {round(gap.start)}s. Add an image or meme
                  until {round(gap.end)}s.
                </small>
                <Select
                  label="Fill hook gap"
                  value={p.gapAsset || ""}
                  options={[
                    ["", "Choose on build"],
                    ...visuals.map((a) => [a.id, a.name]),
                  ]}
                  change={(gapAsset) => update({ gapAsset })}
                />
              </div>
            )}
            <h4>Script coverage</h4>
            <Select
              label="Script coverage"
              value={p.scriptRange ?? "full"}
              options={[
                ["after", "Separate hook & main text"],
                ["full", "Full voiceover script"],
              ]}
              change={(scriptRange) => update({ scriptRange })}
            />
          </>
        )}
        <ScriptSwitch
          name="Text after hook"
          value={afterHook}
          change={(on) => update({ hookCaptions: !on })}
        >
          <small>
            {afterHook
              ? "Keep the hook free of captions."
              : "Show captions during the hook."}
          </small>
        </ScriptSwitch>
        {separate && (
          <>
            <h4>Hook voiceover text</h4>
            <textarea
              className="hook-script"
              aria-label="Hook voiceover text"
              placeholder="Optional · narration during the hook"
              value={p.hookScript || ""}
              onChange={(e) => update({ hookScript: e.target.value })}
            />
            <small>
              {afterHook
                ? "Used for timing review only."
                : "Each line stays within the hook."}
            </small>
          </>
        )}
        <ScriptSwitch
          name="Black background"
          value={black}
          change={(blackBackground) => update({ blackBackground })}
        >
          {black ? (
            <small>
              Text on black after the hook. Inserts without text stay visible.
            </small>
          ) : (
            <>
              <div className="backdrop-choice">
                <Select
                  label="Background image"
                  value={p.background || ""}
                  options={[
                    ["", "Timeline media"],
                    ...visuals
                      .filter((a) => a.type === "image")
                      .map((a) => [a.id, a.name]),
                  ]}
                  change={(background) => update({ background })}
                />
                <Button
                  icon={Plus}
                  label="Import background image"
                  onClick={() => upload("background")}
                />
              </div>
              <small>Overlay text on media. Choose an image for gaps.</small>
            </>
          )}
        </ScriptSwitch>
        <h4>
          {separate ? "After-hook text" : "Voiceover text"}{" "}
          <Button
            icon={FolderOpen}
            label="Import TXT / SRT / VTT"
            onClick={() => ref.current.click()}
          />
        </h4>
        <input
          hidden
          type="file"
          accept=".txt,.srt,.vtt"
          ref={ref}
          onChange={async (e) => {
            const f = e.target.files[0];
            if (f) setScript(await f.text());
            e.target.value = "";
          }}
        />
        <textarea
          className="scriptbox"
          aria-label={separate ? "After-hook text" : "Voiceover text"}
          placeholder={
            "Paste your script, one scene per line.\nOr add [00:05.25] before a line."
          }
          value={p.script}
          onChange={(e) => setScript(e.target.value)}
        />
        {separate && (
          <small>
            Main audio starts at {round(hookLength(p))}s. Timestamps and tap
            marks are relative to this point.
          </small>
        )}
        <ScriptSwitch
          name="Process tags"
          value={tags}
          change={(tags) => update({ tags })}
        >
          <small>
            {tags
              ? "Hide [directions] and use pauses for pacing."
              : "Show [directions] as caption text."}
          </small>
          {cues.length > 0 && (
            <details>
              <summary>
                Caption preview · {cues.length}{" "}
                {cues.length === 1 ? "line" : "lines"}
                {count > 0 && " · " + count + (count === 1 ? " tag" : " tags")}
              </summary>
              <div>
                {cues.length
                  ? cues.map((cue, i) => (
                      <div
                        key={i}
                        className={
                          p.clips.some(
                            (c) =>
                              c.scriptIndex === i &&
                              time >= c.start &&
                              time < c.end,
                          )
                            ? "live-line"
                            : ""
                        }
                        onClick={() => {
                          const c = p.clips.find((x) => x.scriptIndex === i);
                          if (c) {
                            seek(c.start);
                            select(c.id);
                          } else notify("Build the reel to jump to this line.");
                        }}
                      >
                        <span>{i + 1}</span>
                        {cue.text}
                      </div>
                    ))
                  : "No spoken lines"}
              </div>
            </details>
          )}
        </ScriptSwitch>
        <p>
          {error ||
            (p.tagSync?.tags === tags && p.tagSync.marks.length === cues.length
              ? "Tap timings saved · Build reel to apply."
              : "One spoken line = one caption. Press Enter to start a new caption.")}
        </p>
        <div className="tag-control voice-controls">
          <strong>
            <AudioLines size={14} /> Auto voice sync
          </strong>
          <VoiceMode project={p} change={update} />
          <Toggle
            name="Voice activity detection"
            value={!!p.enhanced}
            change={(enhanced) => update({ enhanced })}
          />
          <small>
            {p.pauseOnly
              ? "Hold each line through silence. Advance when the voice resumes."
              : "Follow pauses and estimate missing cuts from line length."}
          </small>
          {cues[0]?.start != null ? (
            <small className="time-fixed">
              First line uses its saved timestamp.
            </small>
          ) : (
            <>
              <label className="numbox">
                {separate ? "Main text starts at (s)" : "Text starts at (s)"}
                <input
                  key={p.hook || "start"}
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="Auto · first speech"
                  value={p.textStart ?? ""}
                  onChange={(e) =>
                    update({
                      textStart:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </label>
              <div className="start-actions">
                <button onClick={() => update({ textStart: round(time) })}>
                  Use playhead · {round(time)}s
                </button>
                {p.textStart != null && (
                  <button onClick={() => update({ textStart: null })}>
                    Reset
                  </button>
                )}
              </div>
            </>
          )}
          <div className="sync-options">
            <button
              className="secondary"
              disabled={!p.voice || !cues.length}
              onClick={autoSync}
            >
              <AudioLines size={16} /> Auto Sync
            </button>
            <button
              className="secondary"
              disabled={!p.voice || !cues.length}
              onClick={tap}
            >
              <Timer size={15} /> Tap to sync
            </button>
          </div>
        </div>
        <h4>Text layout</h4>
        <Select
          value={p.mode}
          label="Text layout"
          options={["Titles", "Captions"]}
          change={(mode) => update({ mode })}
        />
        <h4>
          Memes & images{" "}
          <Button
            label="Upload inserts"
            icon={Plus}
            onClick={() => upload("insert")}
          />
        </h4>
        <Select
          label="Add insert"
          value=""
          options={[
            ["", "+ Choose media"],
            ...visuals.map((a) => [a.id, a.name]),
          ]}
          change={(id) =>
            id &&
            update({ inserts: [...p.inserts, { id, line: "", clean: false }] })
          }
        />
        {p.inserts.map((s, i) => {
          const set = (part) =>
            update({
              inserts: p.inserts.map((x, j) =>
                i === j ? { ...x, ...part } : x,
              ),
            });
          return (
            <div className="insert" key={i}>
              <h4>
                <span className="truncate">
                  {visuals.find((a) => a.id === s.id)?.name}
                </span>
                <Button
                  icon={X}
                  label="Remove insert"
                  onClick={() =>
                    update({ inserts: p.inserts.filter((_, j) => i !== j) })
                  }
                />
              </h4>
              <Select
                label="Insert at"
                value={s.line}
                options={[
                  ["", "Immediately after hook"],
                  ...(s.line === "auto"
                    ? [["auto", "Auto · spread in manual build"]]
                    : []),
                  ["spread", "Spread across narration"],
                  ...cues.map((c, i) => [i + 1, i + 1 + " · " + c.text]),
                ]}
                change={(line) => set({ line })}
              />
              {p.blackBackground && !s.clean && (
                <small className="sync-warning">
                  Black background hides this insert.{" "}
                  <button onClick={() => update({ blackBackground: false })}>
                    Show media behind text
                  </button>
                </small>
              )}
              {!s.line && (
                <small>
                  {p.inserts.slice(0, i).some((x) => !x.line)
                    ? "Next available line"
                    : "Starts at " + round(hookLength(p)) + "s"}
                </small>
              )}
              <Toggle
                name="Hide text on insert"
                value={s.clean}
                change={(clean) => set({ clean })}
              />
            </div>
          );
        })}
        {field("music", "Backing music", sounds)}
        <p>
          Build replaces the timeline. Your media stays in the library. Undo
          restores the previous cut.
        </p>
      </div>
      <div className="foot">
        <button className="primary wide" onClick={generate}>
          <Clapperboard size={16} /> Build reel
        </button>
      </div>
    </>
  );
}
export function AudioPanel({ p, update, upload, place }) {
  return (
    <>
      <div className="paneltitle">
        <h2>Audio</h2>
      </div>
      <div className="scroll pad">
        <h4>Mix</h4>
        <Toggle
          name="Normalize to −15 LUFS"
          value={!!p.master}
          change={(master) => update({ master })}
        />
        <small>Peak limiting on export. Voice volume remains adjustable.</small>
        <Toggle
          name="Duck music under speech"
          value={!!p.duck}
          change={(duck) => update({ duck })}
        />
        {p.duck && (
          <Range
            label="Duck amount"
            min={3}
            max={16}
            unit="dB"
            v={p.duckDb || 8}
            change={(duckDb) => update({ duckDb })}
          />
        )}
        <Toggle
          name="Notification ding"
          value={!!p.ding}
          change={(ding) => update({ ding })}
        />
        <Toggle
          name="Text, transition & logo sounds"
          value={!!p.sfx}
          change={(sfx) => update({ sfx, effectsEnabled: sfx, autoSfx: true })}
        />
        {(p.sfx || p.ding) && (
          <Range
            label="Effects volume"
            min={0}
            max={100}
            unit="%"
            v={p.sfxVolume ?? (p.textOnly ? 100 : 55)}
            change={(sfxVolume) => update({ sfxVolume })}
          />
        )}
        <button
          className="secondary wide"
          onClick={async () => {
            const song = {
              id: "drift",
              name: "Drift.wav",
              builtin: true,
              duration: 30,
              type: "audio",
            };
            await prepare(song);
            place(
              song.id,
              0,
              "music",
              p.assets.some((a) => a.id === song.id)
                ? p
                : { ...p, assets: [song, ...p.assets] },
            );
          }}
        >
          Use bundled music
        </button>
        {["voice", "music"].map((k, i) => (
          <div key={k}>
            <h4>{i ? "Background music" : "Voiceover"}</h4>
            <button className="secondary wide" onClick={() => upload(k)}>
              <CloudUpload size={16} /> Import {i ? "music" : "voiceover"}
            </button>
            <p>
              {i
                ? "Loops to fill the project."
                : "Use Script to time your text and media."}
            </p>
            {p.assets
              .filter((a) => cache.get(a.id)?.buffer)
              .map((a) => (
                <button
                  className="sound"
                  key={a.id}
                  onClick={() => place(a.id, 0, k)}
                >
                  <AudioLines size={18} />
                  <span className="truncate">{a.name}</span>
                  {p[k] === a.id ? <Check size={15} /> : <Plus size={15} />}
                </button>
              ))}
          </div>
        ))}
      </div>
    </>
  );
}
export const looks = [
  ["Signature", {}],
  [
    "Bold cut",
    {
      font: "Anton",
      anim: "Impact",
      size: 155,
      align: "center",
      accent: "#ffd250",
    },
  ],
  [
    "Subtitles",
    {
      font: "Inter Variable",
      size: 68,
      y: 75,
      align: "center",
      shadow: true,
      upper: false,
      anim: "Word pop",
      highlight: false,
    },
  ],
  [
    "Editorial",
    {
      font: "Georgia",
      size: 130,
      anim: "Fade",
      upper: false,
      accent: "#ebc48e",
    },
  ],
  ["Mono", { font: "Courier New", size: 100, anim: "Wipe", accent: "#7cf1d7" }],
  ["Glitch", { font: "Oswald", size: 165, anim: "Glitch", accent: "#c5a4ff" }],
];
export function Styles({ p, add, apply, styles }) {
  return (
    <>
      <div className="paneltitle">
        <h2>{styles ? "Styles" : "Text"}</h2>
      </div>
      <div className="scroll pad">
        {!styles && (
          <button className="primary wide" onClick={() => add(base)}>
            <Plus size={16} /> Add text
          </button>
        )}
        <h4>{styles ? "Apply to all titles" : "Add a preset"}</h4>
        {looks.map(([name, v]) => (
          <button
            key={name}
            className="look"
            onClick={() =>
              styles ? apply({ ...base, ...v }) : add({ ...base, ...v })
            }
          >
            <span
              style={{
                fontFamily: v.font || base.font,
                color: v.accent || base.accent,
              }}
            >
              {name}
            </span>
            <ArrowRight size={15} />
          </button>
        ))}
      </div>
    </>
  );
}
export function Inspector({
  clip,
  patch,
  p,
  apply,
  update,
  lock,
  preview,
  remove,
  moving,
  move,
}) {
  const [tab, choose] = useState(0);
  const c = clip,
    isText = c?.track === "text",
    visual = c?.track === "visual",
    asset = p.assets.find((a) => a.id === c?.asset);
  if (!c)
    return (
      <>
        <div className="paneltitle">
          <h2>Project</h2>
        </div>
        <div className="pad">
          <p>Select a timeline clip to edit it.</p>
          <Progress p={p} update={update} />
        </div>
      </>
    );
  const set = (k) => (v) => patch({ [k]: v });
  const time = (
    <>
      <h4>Timing</h4>
      <div className="pair">
        <NumberBox
          label="Start (s)"
          value={c.start}
          max={c.end - 0.03}
          change={set("start")}
        />
        <NumberBox
          label="End (s)"
          value={c.end}
          min={c.start + 0.03}
          change={set("end")}
        />
      </div>
      {!isText && asset?.duration && (
        <NumberBox
          label="Source offset (s)"
          value={c.offset}
          max={asset.duration - 0.01}
          change={set("offset")}
        />
      )}
    </>
  );
  return (
    <>
      <div className="paneltitle">
        <h2>
          {isText
            ? "Text"
            : visual
              ? "Media"
              : c.track === "voice"
                ? "Voiceover"
                : "Music"}
        </h2>
        <span className="grow" />
        <Button
          icon={Trash2}
          label="Delete clip"
          onClick={remove}
          disabled={lock}
        />
      </div>
      {lock ? (
        <p className="pad">Unlock this track in the timeline to edit it.</p>
      ) : (
        <>
          {isText && (
            <div className="tabs">
              {["Style", "Animation", "Timing"].map((name, i) =>
                i === 1 && (c.slate || c.soloLogo) ? null : (
                  <button
                    className={i === tab ? "active" : ""}
                    key={name}
                    onClick={() => choose(i)}
                  >
                    {name}
                  </button>
                ),
              )}
            </div>
          )}
          <div className="scroll pad inspector" key={c.id + ":" + tab}>
            {isText ? (
              (c.slate || c.soloLogo) && tab !== 2 ? (
                <EndControls {...{ p, c, patch, moving, move, update }} />
              ) : tab === 0 ? (
                <>
                  <textarea
                    aria-label="Text content"
                    className="content"
                    value={c.text}
                    onChange={(e) => patch({ text: e.target.value })}
                  />
                  <Decor {...{ p, c, patch, update, moving, move }} />
                  <h4>Typography</h4>
                  <div className="fontline">
                    <Select
                      label="Font"
                      options={fonts}
                      value={c.font}
                      change={set("font")}
                    />
                    <input
                      type="number"
                      aria-label="Font size"
                      min="12"
                      max="480"
                      value={c.size}
                      onChange={(e) =>
                        patch({
                          size: Math.min(
                            480,
                            Math.max(1, Number(e.target.value)),
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="format">
                    <div>
                      {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => (
                        <Button
                          key={i}
                          icon={Icon}
                          label={["Left", "Center", "Right"][i]}
                          active={["left", "center", "right"][i] === c.align}
                          onClick={() =>
                            patch({ align: ["left", "center", "right"][i] })
                          }
                        />
                      ))}
                    </div>
                    <button
                      className={c.upper ? "on" : ""}
                      onClick={() => patch({ upper: !c.upper })}
                      title="Uppercase"
                    >
                      AA
                    </button>
                    <button
                      className={c.shadow ? "on" : ""}
                      onClick={() => patch({ shadow: !c.shadow })}
                      title="Text shadow"
                    >
                      <span className="shadowT">T</span>
                    </button>
                  </div>
                  <hr />
                  <h4>Colors</h4>
                  {["color", "accent"].map((k, i) => (
                    <label key={k} className="color">
                      {i ? "Highlight" : "Text"}
                      <span>
                        <input
                          aria-label={k}
                          type="color"
                          value={c[k]}
                          onChange={(e) => patch({ [k]: e.target.value })}
                        />
                        {c[k].toUpperCase()}
                      </span>
                    </label>
                  ))}
                  <Toggle
                    name="Highlight last line"
                    value={c.highlight}
                    change={(highlight) =>
                      patch({ highlight, punch: false, redWords: undefined })
                    }
                  />
                  <hr />
                  <h4>Layout</h4>
                  <Range
                    label="Position Y"
                    v={c.y}
                    min={4}
                    max={96}
                    unit="%"
                    change={set("y")}
                  />
                  <Range
                    label="Margin"
                    v={c.x}
                    min={0}
                    max={40}
                    unit="%"
                    change={set("x")}
                  />
                  <Range
                    label="Spacing"
                    v={c.spacing}
                    min={0.75}
                    max={1.8}
                    step={0.01}
                    change={set("spacing")}
                  />
                  <button
                    className="secondary wide"
                    onClick={() =>
                      patch(
                        c.singleMove
                          ? { lineX: 0, lineY: 0 }
                          : { dx: 0, dy: 0, lineX: 0, lineY: 0 },
                      )
                    }
                  >
                    Reset drag position
                  </button>
                  <button
                    className="secondary wide"
                    onClick={() =>
                      apply(
                        Object.fromEntries(
                          Object.keys(base).map((k) => [k, c[k]]),
                        ),
                      )
                    }
                  >
                    Apply style to all
                  </button>
                </>
              ) : tab === 1 ? (
                <>
                  {motionAllowed(c) && (
                    <>
                      <h4>Motion scene</h4>
                      <select
                        className="wide"
                        aria-label="Motion scene"
                        value={c.scene || ""}
                        onChange={(e) => {
                          patch({
                            scene: e.target.value || undefined,
                            group: undefined,
                          });
                          preview();
                        }}
                      >
                        <option value="">Standard text</option>
                        {Object.entries(scenes).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                      {c.scene && (
                        <p>
                          Full-screen scene. Choose Standard text for custom
                          positioning, type and entrance.
                        </p>
                      )}
                    </>
                  )}
                  {!c.scene && (
                    <>
                      <h4>
                        Entrance{" "}
                        <Button
                          icon={Play}
                          label="Preview clip"
                          onClick={preview}
                        />
                      </h4>
                      <div className="anims">
                        {animations.map((v, i) => (
                          <button
                            className={c.anim === v ? "chosen" : ""}
                            key={v}
                            onClick={() => {
                              patch({ anim: v });
                              preview();
                            }}
                          >
                            <b style={{ color: c.accent }}>Aa</b>
                            {v}
                          </button>
                        ))}
                      </div>
                      <Range
                        label="Speed"
                        v={c.speed}
                        min={0.5}
                        max={3}
                        step={0.1}
                        unit="×"
                        change={set("speed")}
                      />
                      <button
                        className="secondary wide"
                        onClick={() => apply({ anim: c.anim, speed: c.speed })}
                      >
                        Apply animation to all
                      </button>
                    </>
                  )}
                </>
              ) : (
                time
              )
            ) : (
              <>
                <h4 className="truncate">{asset?.name}</h4>
                {visual && (
                  <>
                    <h4>Fit</h4>
                    <Select
                      label="Fit"
                      value={c.fit}
                      options={["Cover", "Contain"]}
                      change={set("fit")}
                    />
                    <h4>Motion</h4>
                    <Select
                      label="Motion"
                      value={c.motion}
                      options={["Still", "Zoom in", "Zoom out", "Pan"]}
                      change={set("motion")}
                    />
                    <h4>Transition</h4>
                    <Select
                      label="Transition"
                      value={c.transition}
                      options={["Cut", "Fade", "Slide", "Flash"]}
                      change={set("transition")}
                    />
                    <Range
                      label="Darken"
                      v={c.dark}
                      min={0}
                      max={95}
                      unit="%"
                      change={set("dark")}
                    />
                    <Range
                      label="Scale"
                      v={c.scale}
                      min={0.2}
                      max={4}
                      step={0.05}
                      change={set("scale")}
                    />
                    {["panX", "panY"].map((k) => (
                      <Range
                        key={k}
                        label={k.slice(-1) + " focus"}
                        v={c[k]}
                        min={0}
                        max={100}
                        change={set(k)}
                      />
                    ))}
                  </>
                )}
                {cache.get(c.asset)?.buffer && (
                  <Range
                    label="Volume"
                    v={Math.round(c.volume * 100)}
                    min={0}
                    max={150}
                    unit="%"
                    change={(v) => patch({ volume: v / 100 })}
                  />
                )}
                {time}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
