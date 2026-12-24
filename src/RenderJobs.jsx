import React, { useState, useEffect } from "react";
import { Layers, X } from "lucide-react";
import { jobRequest } from "./renderClient.js";
import { download } from "./media.js";
import "./queue.css";
export function RenderJobs({ notify }) {
  const modal = React.useRef(null);
  const previous = React.useRef(new Map());
  const poll = React.useRef(0);
  const [connectionError, report] = useState("");
  const [view, show] = useState(false),
    [info, set] = useState({ jobs: [] }),
    [error, warn] = useState(""),
    [hook, enable] = useState(localStorage.getItem("foregroundHook") !== "yes");
  useEffect(() => {
    if (!view) return;
    const dialog = modal.current;
    dialog.showModal();
    return () => dialog.close();
  }, [view]);
  const current = info.jobs.filter((j) =>
    ["running", "queued"].includes(j.state),
  );
  async function refresh() {
    const request = ++poll.current;
    try {
      const data = await jobRequest();
      if (request !== poll.current || !Array.isArray(data.jobs)) return;
      report("");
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
      if (request === poll.current) report(e.message);
    }
  }
  useEffect(() => {
    const open = () => show(true);
    window.addEventListener("open-queue", open);
    let disposed = false,
      timer;
    async function update() {
      await refresh();
      if (!disposed)
        timer = setTimeout(update, view || current.length ? 1600 : 12000);
    }
    update();
    return () => {
      disposed = true;
      clearTimeout(timer);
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
        <dialog
          ref={modal}
          aria-label="Background renders"
          onCancel={() => show(false)}
          onKeyDown={(event) => event.stopPropagation()}
          className="job-shade"
          onClick={(e) => {
            if (e.target === e.currentTarget) show(false);
          }}
        >
          <section className="job-card">
            <div className="job-title">
              <strong>Render queue</strong>
              <button onClick={() => show(false)} aria-label="Close queue">
                <X size={16} />
              </button>
            </div>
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
              Keep the server running for background exports. Leave Script to
              Reel open until the timeline is ready.
            </p>
            <p>
              Windows alerts are automatic. Remove finished renders to free disk
              space.
            </p>
            {current.length > 0 && (
              <p>
                {info.awake
                  ? "Automatic sleep blocked during render"
                  : "Sleep protection not confirmed"}{" "}
                · One job at a time
              </p>
            )}
            {connectionError && <p role="alert">{connectionError}</p>}
            {error && <p role="alert">{error}</p>}
            {!info.jobs.length && <p>No background renders yet.</p>}
            {info.jobs.map((j) => (
              <article key={j.id} data-state={j.state}>
                <div className="job-meta">
                  <b>{j.name}</b>
                  <small>
                    {j.type === "hook" ? "Silent opening" : "Final MP4"} ·{" "}
                    {j.percent}%
                  </small>
                </div>
                <progress aria-label={j.name} value={j.percent} max="100" />
                <p>
                  {j.note} {j.policy && " · " + j.policy}
                </p>
                {j.renderer && (
                  <small title={j.renderer}>
                    {j.renderer.match(
                      /^ANGLE \([^,]+, (.+?)(?: \(0x| Direct3D|, |\)$)/i,
                    )?.[1] || j.renderer}
                  </small>
                )}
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
                    <button
                      className="job-download"
                      onClick={() => action(j, "output")}
                    >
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
        </dialog>
      )}
    </>
  );
}
