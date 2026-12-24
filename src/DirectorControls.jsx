import { useState, useRef, useEffect, useMemo } from "react";
import { vibes, guideText } from "./directorEngine.js";
import { locationsIn } from "./worldCatalog.js";
import {
  searchPublic,
  moodBoard,
  sampleVisual,
  samplePublic,
  remember,
  tasteFor,
} from "./visualGuide.js";
import "./directorControls.css";

export function profileDirection(profile) {
  const taste = tasteFor(profile);
  return {
    profile,
    taste,
    vibe: taste?.vibe || "Auto",
    visualGuide: taste?.guide || null,
  };
}
export function DirectorControls({ d, update }) {
  const [topic, setTopic] = useState(""),
    [rows, setRows] = useState([]),
    [status, setStatus] = useState("");
  const running = useRef(null);
  useEffect(() => () => running.current?.abort(), []);
  async function run(label, task) {
    running.current?.abort();
    const ctl = new AbortController();
    running.current = ctl;
    setStatus(label);
    try {
      const msg = await task(ctl.signal);
      if (!ctl.signal.aborted) setStatus(msg);
    } catch (e) {
      if (!ctl.signal.aborted) setStatus(e.message);
    }
  }
  const suggestion = useMemo(
    () =>
      locationsIn(d.brief || "")[0] || locationsIn(d.script || "")[0] || "city",
    [d.brief, d.script],
  );
  const search = (auto = false) =>
    run("Searching Commons…", async (signal) => {
      setRows([]);
      const results = await searchPublic(auto ? suggestion : topic, signal);
      setRows(results);
      if (auto && results.length) {
        const visualGuide = await moodBoard(results, signal);
        signal.throwIfAborted();
        update({ visualGuide });
        return (
          "Lighting estimated from " + visualGuide.samples + " public previews."
        );
      }
      return results.length
        ? "Select a video to sample up to six preview frames for lighting and movement."
        : "No usable video previews. Try another topic or a local clip.";
    });
  function sample(src) {
    run("Reading visual reference…", async (signal) => {
      const visualGuide = await (
        typeof src === "string" ? samplePublic : sampleVisual
      )(src, signal);
      signal.throwIfAborted();
      update({ visualGuide });
      return "";
    });
  }
  const saved = tasteFor(d.profile);
  function save(clear) {
    try {
      remember(
        d.profile,
        clear
          ? null
          : { ...saved, vibe: d.vibe || "Auto", guide: d.visualGuide || null },
      );
      update({ taste: tasteFor(d.profile) });
      setStatus(
        clear
          ? "Profile memory cleared. Current reel kept."
          : "Direction saved for this profile.",
      );
    } catch {
      setStatus("Profile storage is unavailable.");
    }
  }
  return (
    <section className="rf-direction">
      {d.classicDirection ? (
        <p>
          Classic performance is on. Vibe, references and memory are paused.
        </p>
      ) : (
        <>
          <label>
            <input type="checkbox" checked={!!d.onCameraNarrator} onChange={e=>update({onCameraNarrator:e.target.checked})}/> On-camera narrator
          </label>
          <label>
            Performance vibe
            <select
              aria-label="Performance vibe"
              value={d.vibe || "Auto"}
              onChange={(e) => update({ vibe: e.target.value })}
            >
              {vibes.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <details>
            <summary>Visual reference & memory</summary>
            <p>
              Sample a local clip for light, movement and approximate pacing.
              Only visual measurements stay in this draft.
            </p>
            <input
              type="file"
              aria-label="Local visual reference"
              accept="video/*"
              onChange={(e) => {
                if (e.target.files[0]) sample(e.target.files[0]);
                e.target.value = "";
              }}
            />
            <p>
              Optional online search sends only this topic to Wikimedia Commons.
              Preview images load from Wikimedia.
            </p>
            <button type="button" onClick={() => search(true)}>
              Find lighting for “{suggestion}”
            </button>
            <div className="rf-query">
              <input
                type="search"
                aria-label="Public reference topic"
                value={topic}
                maxLength={80}
                placeholder="e.g. night street"
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (topic.trim()) search();
                  }
                }}
              />
              <button
                type="button"
                disabled={!topic.trim()}
                onClick={() => search()}
              >
                Search videos
              </button>
            </div>
            <div className="rf-results">
              {rows.map((r) => (
                <div key={r.link}>
                  <button type="button" onClick={() => sample(r.url)}>
                    <img
                      src={r.url}
                      alt={r.title}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                  </button>
                  <a href={r.link} target="_blank" rel="noreferrer">
                    {r.title}
                  </a>
                </div>
              ))}
            </div>
            <p role="status">{status}</p>
            {d.visualGuide && (
              <p>
                {guideText(d.visualGuide)} · {d.visualGuide.samples} frames{" "}
                <button
                  type="button"
                  onClick={() => update({ visualGuide: null })}
                >
                  Clear reference
                </button>
              </p>
            )}
            {d.profile && d.profile !== "default" ? (
              <>
                <p>
                  Save this vibe and reference, and learn lens, movement and
                  energy from manual scene edits for future drafts in this
                  profile. Switch profiles to recall.
                </p>
                <button type="button" onClick={() => save(false)}>
                  {saved ? "Update memory" : "Remember & learn edits"}
                </button>{" "}
                {saved && (
                  <button type="button" onClick={() => save(true)}>
                    Forget preferences
                  </button>
                )}
              </>
            ) : (
              <p>
                Choose a custom AI Studio profile to remember direction. Default
                never learns.
              </p>
            )}
          </details>
        </>
      )}
      <label style={{ display: "flex", alignItems: "center" }}>
        <input
          type="checkbox"
          checked={!!d.classicDirection}
          onChange={(e) => update({ classicDirection: e.target.checked })}
        />
        Classic performance
      </label>
    </section>
  );
}
function Blocking({ turns }) {
  const opening = turns.filter((t) => t.opening);
  if (!opening.length) return null;
  return (
    <details>
      <summary>Shot plan · {opening.length} opening lines</summary>
      <div className="rf-blocking">
        {opening.map((t) => {
          const cast = t.cast?.length
            ? t.cast
            : t.visible === "Both"
              ? ["Boy", "Girl"]
              : [t.visible];
          const size =
            (t.lens === "Close" ? 22 : t.lens === "Wide" ? 10 : 15) *
            Math.min(1, 2 / cast.length);
          return (
            <div key={t.i}>
              <svg viewBox="0 0 132 76" aria-hidden="true">
                <path d="M0 60H132" stroke="#3b3942" />
                {cast.map((actor, j) => {
                  const x = (132 * (j + 0.5)) / cast.length;
                  const speaking = actor === t.identity && !t.listener;
                  return (
                    <g key={j} fill={speaking ? "#ff6856" : "#9395a5"}>
                      <ellipse
                        cx={x}
                        cy={60 - size * 1.6}
                        rx={size * 0.7}
                        ry={size * 0.82}
                      />
                      <path
                        d={`M${x - size * 1.23} 73 Q${x} ${43 - size} ${x + size * 1.23} 73Z`}
                      />
                    </g>
                  );
                })}
                <text x="7" y="14" fill="white" fontSize="10">
                  {t.i + 1}
                </text>
              </svg>
              <b>{cast.join(" + ")}</b>
              <span>
                {t.place} · {t.lens}
              </span>
              <span>
                {t.identity} voice · {t.action}
              </span>
            </div>
          );
        })}
      </div>
      <p>
        Blocking estimate before audio. Coral marks the visible speaker. Grey
        indicates a silent actor. Confirm final framing in Animation.
      </p>
    </details>
  );
}
export function DirectionReport({ ir, locate }) {
  if (!ir) return null;
  return (
    <div className="rf-report">
      {ir.beats?.[0]?.calendar && <p>Calendar opening. Start with the conflict for a stronger hook. The spoken script stays unchanged.</p>}
      <Blocking turns={ir.turns} />
      {ir.warnings.map((w) => (
        <p className="sr-warning" key={w}>
          {w}
        </p>
      ))}
      <details>
        <summary>
          {ir.vibe} · Brief notes ({ir.notes.length}) ·{" "}
          {
            ir.notes.filter((n) => ["Review", "Unsupported"].includes(n.status))
              .length
          }{" "}
          to review
        </summary>
        <p>
          Scoped notes are linked to a time or line. Context informs the model.
          Confirm the proposed shots before export.
        </p>
        {ir.notes.map((n) => (
          <p key={n.id}>
            <b>
              {n.status} {n.hard ? "· Rule " : ""}
              {n.line >= 0 && n.line != null
                ? "· " + (n.anchor || "line") + " " + (n.line + 1)
                : n.range
                  ? "· " + n.range.join("–") + "s"
                  : ""}
            </b>{" "}
            {n.text}{" "}
            {locate && (
              <button
                type="button"
                className="rf-locate"
                onClick={() => locate(n)}
              >
                Show in brief
              </button>
            )}
          </p>
        ))}
      </details>
    </div>
  );
}
