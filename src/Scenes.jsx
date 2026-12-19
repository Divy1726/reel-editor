import React, { useState, useRef, useEffect } from "react";
import { ArrowUp, ArrowDown, Pin } from "lucide-react";
import {
  scriptCues,
  round,
  scriptOffset,
  dimensions,
  duration,
  active,
} from "./model";
import { cache } from "./media";
import { layout } from "./typography";
import { Button } from "./Panels";
export function Scenes({
  p,
  edit,
  select,
  seek,
  time,
  locked,
  notify,
  playing,
}) {
  const [fix, set] = useState("");
  const now = useRef(null);
  const captions = p.clips
    .filter((c) => c.track === "text")
    .sort((a, b) => a.start - b.start);
  const scenes = p.clips
    .filter((c) => ["text", "visual"].includes(c.track))
    .sort((a, b) => a.start - b.start);
  const current = active(p, "text", time) || active(p, "visual", time);
  useEffect(() => {
    if (playing) now.current?.scrollIntoView({ block: "nearest" });
  }, [current?.id, playing]);
  function swap(c, v) {
    if (!v || locked.text) return;
    const into = (src, dest) => ({
      ...src,
      start: dest.start,
      end: dest.end,
      group: dest.group,
      scriptIndex: undefined,
    });
    edit({
      ...p,
      clips: p.clips.map((x) =>
        x === c ? into(c, v) : x === v ? into(v, c) : x,
      ),
    });
    seek(v.start);
    select(c.id);
  }
  function pin(c, at) {
    const prev = captions[captions.indexOf(c) - 1];
    if (
      !Number.isFinite(at) ||
      at < (prev ? prev.start + 0.04 : 0) ||
      at > c.end - 0.04 ||
      (!c.hookText &&
        at < (p.clips.find((x) => x.hookBoundary)?.hookBoundary || 0))
    )
      return notify("Choose a time within this line or the preceding line.");
    const anchors = { ...p.anchors };
    if (c.scriptIndex < 0) anchors[c.scriptIndex] = round(at);
    if (c.scriptIndex >= 0)
      anchors[c.scriptIndex] = round(at - scriptOffset(p));
    edit({
      ...p,
      anchors,
      clips: p.clips.map((x) =>
        x === c
          ? { ...x, start: at, review: false }
          : x === prev &&
              !!x.hookText === !!c.hookText &&
              (Math.abs(x.end - c.start) < 0.002 || x.end > at)
            ? { ...x, end: at }
            : x,
      ),
    });
    seek(at);
    set("");
  }
  return (
    <>
      <div className="paneltitle">
        <h2>Scenes</h2>
      </div>
      <div className="scroll pad scenes">
        <p>
          {scenes.length
            ? "Select a line to edit it. Arrows swap captions in their time slots."
            : "Build a reel in Script to review its scenes."}
        </p>
        {scenes.map((c) => {
          const i = captions.indexOf(c);
          const selected = c === current;
          return (
            <div
              key={c.id}
              className={selected ? "scene live" : "scene"}
              ref={selected ? now : null}
            >
              <div className="scene-line">
                <button
                  onClick={() => {
                    seek(c.start);
                    select(c.id);
                    set("");
                  }}
                >
                  <small>
                    {round(c.start)} – {round(c.end)}s ·{" "}
                    {c.review && (
                      <b style={{ color: "var(--red)" }}>Review · </b>
                    )}{" "}
                    {c.slate ? "Ending" : c.isHook ? "Hook" : c.role || c.track}
                  </small>
                  {c.text || p.assets.find((a) => a.id === c.asset)?.name}
                </button>
                {i >= 0 &&
                  !locked.text &&
                  [-1, 1].map((d) => (
                    <Button
                      key={d}
                      icon={d > 0 ? ArrowDown : ArrowUp}
                      label={"Move line " + (d > 0 ? "down" : "up")}
                      disabled={
                        !captions[i + d] ||
                        !!c.hookText !== !!captions[i + d]?.hookText ||
                        c.slate ||
                        captions[i + d]?.slate
                      }
                      onClick={() => swap(c, captions[i + d])}
                    />
                  ))}
              </div>
              {selected && i >= 0 && !locked.text && !c.slate && (
                <div className="fix">
                  <input
                    type="number"
                    step=".01"
                    aria-label="Fix start seconds"
                    placeholder={String(round(time))}
                    value={fix}
                    onChange={(e) => set(e.target.value)}
                  />
                  <button
                    onClick={() =>
                      pin(c, fix === "" ? round(time) : Number(fix))
                    }
                  >
                    <Pin size={13} />
                    Fix this line
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
// Conservative peak sum. Sources may peak at different moments.
function clippingRisk(clips) {
  const events = [];
  for (const c of clips) {
    const media = cache.get(c.asset);
    if (!media?.buffer || !c.volume) continue;
    if (media.peak == null) {
      let peak = 0;
      for (let j = 0; j < media.buffer.numberOfChannels; j++) {
        const channel = media.buffer.getChannelData(j);
        for (let i = 0; i < channel.length; i++)
          peak = Math.max(peak, Math.abs(channel[i]));
      }
      media.peak = peak;
    }
    events.push(
      [c.start, c.volume * media.peak],
      [c.end, -c.volume * media.peak],
    );
  }
  let sum = 0;
  return events
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .some(([, change]) => (sum += change) > 1);
}
export function Checks({ p }) {
  const issues = new Set();
  const [w, h] = dimensions(p.ratio);
  const ctx = document.createElement("canvas").getContext("2d");
  const captions = p.clips
    .filter((c) => c.track === "text")
    .sort((a, b) => a.start - b.start);
  if (captions.some((c) => c.review))
    issues.add("Review uncertain voice matches in Editor → Scenes.");
  let end = 0,
    filled = 0;
  for (const c of captions) {
    if (c.start < end - 0.002) issues.add("Some captions overlap.");
    if (c.end - c.start < 0.24) issues.add("A caption lasts less than 0.24s.");
    if (c.slate && c.end - c.start < 2)
      issues.add("Give the ending at least two seconds.");
    if ((c.slate || c.logoReveal || c.soloLogo) && !p.logo)
      issues.add("No logo selected. Branding will be omitted.");
    end = Math.max(c.end, end);
    if (!c.slate) {
      const b = layout(ctx, p, c, w, h, c.end - 0.02);
      if (
        b &&
        (b.fit * c.size < 35 ||
          b.x < 0.02 * w ||
          b.x + b.bw > 0.98 * w ||
          b.y + b.bh > 0.98 * h)
      )
        issues.add("Check small text or text near an edge.");
    }
  }
  const all = p.clips
    .filter((c) => !p.mute[c.track])
    .sort((a, b) => a.start - b.start);
  for (const c of all) {
    if (c.asset && !cache.has(c.asset))
      issues.add("A media file is unavailable.");
    if (c.track === "text" || c.track === "visual") {
      if (c.start - filled > 0.35)
        issues.add("Blank video near " + round(filled) + "s.");
      filled = Math.max(filled, c.end);
    }
  }
  if (duration(p) - filled > 0.35)
    issues.add("The video ends on a blank screen.");
  if (!p.master && clippingRisk(all))
    issues.add(
      "Possible clipping when tracks overlap. Check the mix or enable loudness control in Audio.",
    );
  try {
    if (p.script && scriptCues(p).length > captions.length)
      issues.add(
        "Some script lines are hidden or missing. Check the hook and inserts.",
      );
  } catch {
    issues.add("Check script timestamps.");
  }
  return (
    <details className="studio" open={issues.size > 0}>
      <summary>
        Export checks · {issues.size ? issues.size + " to review" : "Ready"}
      </summary>
      {Array.from(issues).map((v) => (
        <p key={v}>{v}</p>
      ))}
    </details>
  );
}
