import React, { useState, useEffect } from "react";
import {
  Mic,
  Film,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ImagePlus,
  X,
  SlidersHorizontal,
  Check,
  LoaderCircle,
  AudioLines,
  TriangleAlert,
} from "lucide-react";
import { localRequest, sourceNames } from "./director";
import { activeProfile, reelRules } from "./learning.js";
import { ProfileSelect } from "./ProfileSelect";
import { cache } from "./media";
import { parseScript, round } from "./model";
import "./create.css";
import { scenes, visualEnabled } from "./motion.js";

function VisualOptions({ p, update }) {
  const [open, setOpen] = useState(false);
  const active = p.autoVisuals !== false;
  const options = {
    red: "Red background",
    paper: "White background",
    strike: "Red strike",
    stamp: "Wrong stamp",
    rate: "Percentage countdown",
    glitch: "Glitch",
  };
  const keys = [...new Set([...Object.keys(options), ...Object.keys(scenes)])];
  const count = keys.filter((key) => visualEnabled(p, key)).length;
  return (
    <div className="visual-settings">
      <div className="visual-heading">
        <label className="build-option">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => update({ autoVisuals: e.target.checked })}
          />
          Automatic visual effects
        </label>
        {active && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls="visual-list"
            onClick={() => setOpen(!open)}
          >
            Customize · {count}/{keys.length}
            <ChevronDown size={13} />
          </button>
        )}
      </div>
      <small>
        {active && count
          ? "Only full-screen scenes and their script tags are affected. Standard caption effects stay enabled."
          : "Full-screen scenes are off. Standard caption animations and game answer boxes stay enabled."}
        {p.generated ? " Regenerate to apply." : ""}
      </small>
      {active && open && (
        <div id="visual-list">
          <div className="visual-grid">
            {keys.map((key) => (
              <label key={key} className="build-option">
                <input
                  type="checkbox"
                  checked={visualEnabled(p, key)}
                  onChange={(e) =>
                    update({
                      visualEffects: {
                        ...p.visualEffects,
                        [key]: e.target.checked,
                      },
                    })
                  }
                />
                {options[key] || scenes[key]}
              </label>
            ))}
          </div>
          <div className="visual-actions">
            <button
              type="button"
              disabled={count === keys.length}
              onClick={() => update({ visualEffects: {} })}
            >
              Enable all
            </button>
            <button
              type="button"
              disabled={!count}
              onClick={() =>
                update({
                  visualEffects: Object.fromEntries(
                    keys.map((k) => [k, false]),
                  ),
                })
              }
            >
              Disable all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Create({
  p,
  update,
  upload,
  ingest,
  ai,
  studio,
  onProfile,
  onNewProfile,
  run,
  waiting,
  error,
  review,
  editor,
  busy,
}) {
  const active = ai && studio && activeProfile(studio);
  const maximum =
    active && (reelRules(p, active, studio.library).maximum ?? active.maximum);
  const [ready, status] = useState(null);
  useEffect(() => {
    if (!ai) return;
    let live = true;
    const check = () =>
      localRequest("status")
        .then((x) => {
          if (live) status(x.director && (p.textOnly || x.voice));
        })
        .catch(() => {
          if (live) status(false);
        });
    check();
    const timer = setInterval(check, 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [ai, p.textOnly]);
  const asset = (id) => p.assets.find((a) => a.id === id);
  let lines = 0;
  try {
    lines = parseScript(p.script, p.tags).length;
  } catch {}
  const generatedProfile =
    p.run?.profileName ||
    (p.generated?.endsWith("· Local AI") ? "Default" : null);
  const reviewLines = p.clips.filter((c) => c.review);
  const tile = (role, label, Icon, hint) => {
    const item = asset(p[role]);
    return (
      <button
        className={"source-tile " + (item ? "loaded" : "")}
        aria-label={"Choose " + label}
        disabled={busy}
        onClick={() => upload(role)}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          ingest(Array.from(e.dataTransfer.files).slice(0, 1), role);
        }}
      >
        <span className="source-icon">
          <Icon size={19} />
        </span>
        <span className="source-info">
          <strong>{label}</strong>
          <small title={item?.name} className="truncate">
            {item?.name || hint}
          </small>
        </span>
        {item && (
          <small>
            {item.duration ? (
              (role === "hook" && p.hookEnd
                ? round(p.hookEnd)
                : round(item.duration)) + "s"
            ) : (
              <Check size={15} />
            )}
          </small>
        )}
      </button>
    );
  };
  const check = (label, field, def = true) => (
    <label className="build-option">
      <input
        type="checkbox"
        checked={p[field] ?? def}
        onChange={(e) => update({ [field]: e.target.checked })}
      />
      {label}
    </label>
  );
  return (
    <section className="creator">
      <div className="create-inner">
        <div className="create-heading">
          <h1>Create reel</h1>
          {ai ? (
            <label className="reel-profile">
              <span>Profile</span>
              <ProfileSelect
                studio={studio}
                label="AI profile"
                onSelect={onProfile}
                onNew={onNewProfile}
                disabled={busy || waiting}
              />
              <ChevronDown size={14} aria-hidden="true" />
            </label>
          ) : (
            <span className="engine-status">
              <i />
              Pause sync
            </span>
          )}
        </div>
        {ai ? (
          <p className="create-status">
            <span
              className={"engine-status " + (ready === false ? "warn" : "")}
            >
              <i />
              {ready === false
                ? "Setup needed"
                : ready
                  ? "Local AI ready"
                  : "Checking AI…"}
            </span>
            <span>
              {maximum
                ? "Maximum Quality · 5 cuts"
                : p.generated
                  ? "Regenerate to apply profile changes."
                  : "Profile applies when you generate."}
            </span>
          </p>
        ) : (
          <p>
            {p.textOnly
              ? "Script timing and offline sound effects."
              : "Build with local pause detection and the TYP preset."}
          </p>
        )}
        <div className="sound-mode" role="group" aria-label="Timing source">
          <button
            aria-pressed={!p.textOnly}
            disabled={busy || !!waiting}
            onClick={() => update({ textOnly: false })}
          >
            <Mic size={14} />
            Voiceover
          </button>
          <button
            aria-pressed={!!p.textOnly}
            disabled={busy || !!waiting}
            onClick={() => update({ textOnly: true })}
          >
            <AudioLines size={14} />
            Text + SFX
          </button>
        </div>
        <div className="sources">
          {p.textOnly ? (
            <div className="silent-help">
              <strong>No narration needed</strong>
              <small>
                Text starts after the muted hook. Music is optional.
              </small>
              {!p.script.trim() && (
                <button
                  className="sample-action"
                  onClick={() =>
                    update({
                      script:
                        "[file] I'm fine.\nYou checked twice.\nMatch rate 63%\nDid you believe it?\nYes.\nWrong!\nScanning...\n[glitch] Found it.\nRed flag or green flag?\nGreen.\n[red] You both knew.\n[paper] Did you?\n[type] Ask again.",
                      scriptRange: "full",
                      tags: true,
                      tagSync: null,
                      anchors: {},
                    })
                  }
                >
                  Try a sample script <ArrowRight size={13} />
                </button>
              )}
            </div>
          ) : (
            tile("voice", "Voiceover", Mic, "Drop audio or browse")
          )}
          {tile("hook", "Opening hook", Film, "Drop video or image")}
        </div>
        <label className="script-label" htmlFor="full-script">
          Full script{" "}
          <small>
            {lines
              ? lines + (lines === 1 ? " caption" : " captions")
              : p.textOnly
                ? "One line per beat"
                : "Include the hook"}
          </small>
        </label>
        <textarea
          id="full-script"
          value={p.script}
          onChange={(e) =>
            update({
              script: e.target.value,
              scriptRange: "full",
              tagSync: null,
            })
          }
          placeholder={
            p.textOnly
              ? "One line per beat. Try a question, then Yes. and Wrong! on separate lines.\n\nUse [strike], [glitch] or [red] to direct any line."
              : "Paste the words from your voiceover here.\nOne line becomes one caption.\n\n[short pause] and speaker tags stay hidden."
          }
        />
        <div className="quick-extras">
          <button className="add-visuals" onClick={() => upload("insert")}>
            <ImagePlus size={16} /> Add memes or images
          </button>
          <details>
            <summary>
              <SlidersHorizontal size={15} /> Options <ChevronDown size={13} />
            </summary>
            <div className="options-body">
              {ai && (
                <label>
                  Editing style
                  <select
                    aria-label="Editing style"
                    value={p.directorFormat || "Auto"}
                    onChange={(e) => update({ directorFormat: e.target.value })}
                  >
                    {sourceNames.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              )}
              {p.hook && (
                <label>
                  Hook ends at (s)
                  <input
                    type="number"
                    step=".01"
                    min=".05"
                    max={asset(p.hook)?.duration}
                    value={p.hookEnd ?? ""}
                    placeholder={String(round(asset(p.hook)?.duration || 3))}
                    onChange={(e) =>
                      update({
                        hookEnd: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </label>
              )}
              <VisualOptions p={p} update={update} />
              {check("Show captions on hook", "hookCaptions")}
              {p.textOnly
                ? check("Background music", "textMusic", false)
                : check("Background music", "bed")}
              <label className="build-option">
                <input
                  type="checkbox"
                  checked={p.effectsEnabled ?? true}
                  onChange={(e) =>
                    update({
                      effectsEnabled: e.target.checked,
                      sfx: e.target.checked,
                      ding: e.target.checked,
                      autoSfx: true,
                    })
                  }
                />
                Sound effects
              </label>
              {(p.effectsEnabled ?? true) && (
                <label>
                  Effects volume
                  <input
                    aria-label="Effects volume"
                    type="range"
                    min={0}
                    max={100}
                    value={p.sfxVolume ?? (p.textOnly ? 100 : 55)}
                    onChange={(e) => update({ sfxVolume: +e.target.value })}
                  />
                  <span>{p.sfxVolume ?? (p.textOnly ? 100 : 55)}%</span>
                </label>
              )}
              {check("iOS + Android ending", "ending")}
              {check("Process tags", "tags")}
              <button className="add-visuals" onClick={() => upload("logo")}>
                Replace logo
              </button>
              {p.hook && (
                <button
                  className="add-visuals"
                  onClick={() => update({ hook: "", hookEnd: undefined })}
                >
                  Remove opening hook
                </button>
              )}
            </div>
          </details>
        </div>
        {p.inserts.map((s, i) => (
          <div key={i} className="quick-insert">
            <span className="truncate">{asset(s.id)?.name}</span>
            <select
              aria-label={"Insert " + (i + 1) + " placement"}
              value={s.line}
              onChange={(e) =>
                update({
                  inserts: p.inserts.map((x, j) =>
                    j === i ? { ...x, line: e.target.value } : x,
                  ),
                })
              }
            >
              <option value="auto">{ai ? "AI placement" : "Spread"}</option>
              <option value="">After hook</option>
              {s.line && !["auto"].includes(s.line) && (
                <option value={s.line}>
                  {s.line === "spread" ? "Spread" : "Line " + s.line}
                </option>
              )}
            </select>
            <button
              aria-label={"Remove insert " + (i + 1)}
              onClick={() =>
                update({ inserts: p.inserts.filter((_, j) => j !== i) })
              }
            >
              <X size={15} />
            </button>
          </div>
        ))}
        <div className="quick-slate">
          <img src={cache.get(p.logo)?.url || "/typ-logo.png"} alt="" />
          <div>
            <strong>
              {p.ending === false ? "Ending off" : "iOS + Android"}
            </strong>
            <small>
              {[
                (p.textOnly ? p.textMusic : p.bed !== false) && "Music",
                !p.textOnly && "Voice",
                (p.effectsEnabled ?? true) && p.sfxVolume !== 0 && "Auto SFX",
              ]
                .filter(Boolean)
                .join(" + ") || (p.textOnly ? "Silent" : "Voice only")}{" "}
              · {p.ratio}
            </small>
          </div>
          {p.generated && (
            <button onClick={editor}>
              Edit timeline <ArrowRight size={14} />
            </button>
          )}
        </div>
        {ai && ready === false && (
          <p className="build-warning">
            Run Install Local AI.cmd and reopen ReelForge, or turn AI Powered
            off for pause sync.
          </p>
        )}
        {error && (
          <p role="alert" className="build-warning">
            {error}
          </p>
        )}
        <button
          disabled={
            busy ||
            waiting ||
            (!p.voice && !p.textOnly) ||
            !p.script.trim() ||
            (ai && ready === false)
          }
          className="primary generate"
          onClick={run}
        >
          {waiting ? (
            <LoaderCircle size={18} />
          ) : ai ? (
            <Sparkles size={17} />
          ) : (
            <AudioLines size={18} />
          )}{" "}
          {waiting
            ? "Building…"
            : p.generated
              ? "Regenerate reel"
              : "Generate reel"}
        </button>
        {p.generated && (
          <div className="quick-result">
            <Check size={15} />
            <span
              className="truncate"
              title={
                generatedProfile
                  ? "Generated with " + generatedProfile
                  : undefined
              }
            >
              {p.generated}
            </span>
            {generatedProfile && (
              <span
                className="result-profile truncate"
                title={"Generated with " + generatedProfile}
              >
                Used {generatedProfile}
              </span>
            )}
            {reviewLines.length > 0 && (
              <button onClick={() => review(reviewLines[0])}>
                <TriangleAlert size={13} />
                {reviewLines.length} to review
              </button>
            )}
          </div>
        )}
        <small className="local-hint">
          {p.scriptRange === "after"
            ? "For separate hook and main text, use Script in the editor."
            : p.generated
              ? "Regenerating replaces the timeline. Undo restores it."
              : "Your media stays on this PC."}
        </small>
      </div>
    </section>
  );
}
