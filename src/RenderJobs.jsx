import React, { useState, useEffect } from "react";
import { Layers, X } from "lucide-react";
import { jobRequest } from "./renderClient.js";
import { download } from "./media.js";
import "./queue.css";
export function RenderJobs({ notify }) {
  const previous = React.useRef(new Map());
  const [view, show] = useState(false),
    [info, set] = useState({ jobs: [] }),
    [error, warn] = useState(""),
    [hook, enable] = useState(localStorage.getItem("foregroundHook") !== "yes");
  const current = info.jobs.filter((j) =>
    ["running", "queued"].includes(j.state),
  );
  async function refresh() {
    try {
      const data = await jobRequest();
      if (!Array.isArray(data.jobs)) return;
      for (const j of data.jobs) {
        const before = previous.current.get(j.id);
        if (
          ["running", "queued"].includes(before) &&
          ["failed", "complete"].includes(j.state)
        )
          notify(
            j.state === "failed"
              ? "Render failed · Check Queue"
              : j.type === "hook"
                ? "Opening rendered"
                : "MP4 ready · Download from Queue",
          );
        previous.current.set(j.id, j.state);
      }
      set(data);
    } catch (e) {
      if (view) warn(e.message);
    }
  }
  useEffect(() => {
    const open = () => {
      show(true);
      refresh();
    };
    window.addEventListener("open-queue", open);
    refresh();
    const timer = setInterval(refresh, view || current.length ? 1600 : 12000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("open-queue", open);
    };
  }, [view, !!current.length]);
  async function action(j, op) {
    if (
      op === "remove" &&
      !confirm("Remove this local render and its saved files?")
    )
      return;
    try {
      warn("");
      const file = await jobRequest(
        "/" + j.id + "/" + op,
        op === "output" ? null : "1",
      );
      if (op === "output")
        download(
          file,
          j.name + (j.type === "hook" ? " - silent opening" : "") + ".mp4",
        );
      await refresh();
    } catch (e) {
      warn(e.message);
    }
  }
  return (
    <>
      <button
        className="rv-open"
        aria-label="Render queue"
        onClick={() => show(true)}
      >
        <Layers size={14} />
        Queue {current.length || ""}
      </button>
      {view && (
        <div
          className="job-shade"
          onClick={(e) => {
            if (e.target === e.currentTarget) show(false);
          }}
        >
          <section
            role="dialog"
            aria-label="Background renders"
            className="job-card"
          >
            <header>
              <strong>Render queue</strong>
              <button onClick={() => show(false)} aria-label="Close queue">
                <X size={16} />
              </button>
            </header>
            <label>
              <input
                type="checkbox"
                checked={hook}
                onChange={(e) => {
                  enable(e.target.checked);
                  localStorage.setItem(
                    "foregroundHook",
                    e.target.checked ? "no" : "yes",
                  );
                }}
              />{" "}
              Render Script to Reel openings in the background
            </label>
            <p>
              Keep the ReelForge server running. Queued MP4 exports continue
              when the editor closes. Keep Script to Reel open for timeline
              assembly.
            </p>
            <p>
              Windows alerts are automatic. Remove completed jobs to free local
              disk space.
            </p>
            {current.length > 0 && (
              <p>
                {info.awake
                  ? "Automatic sleep blocked during render"
                  : "Sleep protection not confirmed"}{" "}
                · One job at a time
              </p>
            )}
            {error && <p role="alert">{error}</p>}
            {!info.jobs.length && <p>No background renders yet.</p>}
            {info.jobs.map((j) => (
              <article key={j.id}>
                <header>
                  <b>{j.name}</b>
                  <small>
                    {j.type === "hook" ? "Silent opening" : "Final MP4"} ·{" "}
                    {j.percent}%
                  </small>
                </header>
                <progress value={j.percent} max="100" />
                <p>
                  {j.note} {j.policy && " · " + j.policy}
                </p>
                {j.renderer && <small>{j.renderer}</small>}
                {j.resumed > 0 && <p>Resumed from saved progress</p>}
                {j.notification === "unavailable" && (
                  <p role="alert">
                    Windows notification unavailable. Check this queue for
                    updates.
                  </p>
                )}
                {j.type === "hook" && (
                  <p>
                    Video only. For narration and captions, open the timeline
                    and choose Export.
                  </p>
                )}
                <footer>
                  {j.state === "complete" && (
                    <button onClick={() => action(j, "output")}>
                      {j.type === "hook"
                        ? "Download silent opening"
                        : "Download MP4"}
                    </button>
                  )}
                  {j.state === "failed" && (
                    <button onClick={() => action(j, "retry")}>Retry</button>
                  )}
                  {current.includes(j) ? (
                    <button onClick={() => action(j, "cancel")}>Cancel</button>
                  ) : (
                    <button onClick={() => action(j, "remove")}>Remove</button>
                  )}
                </footer>
              </article>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
