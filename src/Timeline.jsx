import { trimReview } from "./patchFrames.js";
import React, { useState, useEffect, useRef } from "react";
import {
  Scissors,
  Trash2,
  CopyPlus,
  ZoomIn,
  ZoomOut,
  Scan,
  Video,
  Type,
  AudioLines,
  Music2,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Lock,
  LockOpen,
  Plus,
  Magnet,
} from "lucide-react";
import { duration, clamp, round, clock } from "./model";
import { cache } from "./media";
function Wave({ clip, asset }) {
  const canvas = useRef();
  useEffect(() => {
    const el = canvas.current,
      data = cache.get(asset)?.levels;
    if (!data) return;
    function paint() {
      const w = (el.width = Math.min(8000, Math.max(1, el.clientWidth * 2))),
        h = (el.height = 76),
        ctx = el.getContext("2d");
      const peak = data.reduce((a, b) => Math.max(a, b), 0) || 1;
      ctx.fillStyle = "#56dbc0";
      for (let x = 0; x < w; x += 5) {
        let i = Math.floor(
          (clip.offset + (x / w) * (clip.end - clip.start)) * 50,
        );
        let amp = 0;
        for (
          let j = 0;
          j < Math.max(1, Math.ceil(((clip.end - clip.start) * 50 * 5) / w));
          j++
        ) {
          amp = Math.max(
            amp,
            data[clip.track === "music" ? (i + j) % data.length : i + j] || 0,
          );
        }
        const bh = Math.max(3, Math.sqrt(amp / peak) * h * 0.9);
        ctx.fillRect(x, (h - bh) / 2, 3, bh);
      }
    }
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clip, asset]);
  return <canvas ref={canvas} className="wave" />;
}
const tracks = {
  visual: ["Media", Video],
  text: ["Text", Type],
  voice: ["Voiceover", AudioLines],
  music: ["Music", Music2],
};
export default function Timeline({
  p,
  edit,
  time,
  seek,
  selected,
  select,
  remove,
  duplicate,
  split,
  place,
  open,
  locked,
  setLocked,
  gap,
  openGap,
}) {
  const [zoom, setZoom] = useState(1),
    [snap, setSnap] = useState(true),
    [width, setWidth] = useState(0);
  const scroller = useRef(),
    drag = useRef();
  useEffect(() => {
    const el = scroller.current,
      ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const total = Math.max(duration(p), p.clips.length ? 1 : 15),
    w = Math.max(1, (width - 28) * zoom),
    px = w / total;
  const keys = Object.keys(tracks)
    .filter((k) => k !== "music" || p.clips.some((c) => c.track === k))
    .filter(
      (k) =>
        k !== "voice" ||
        p.clips.some((c) => c.track === k) ||
        !p.clips.some((c) => c.track === "music"),
    );
  const interval =
    [0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 15, 20, 30, 60, 120, 300, 600].find(
      (x) => x * px >= 60,
    ) || Math.ceil(total / 10);
  function at(e) {
    let el = scroller.current;
    return clamp(
      (e.clientX - el.getBoundingClientRect().left + el.scrollLeft - 10) / px,
      0,
      total,
    );
  }
  useEffect(() => {
    const el = scroller.current;
    if (!drag.current && px * time > el.scrollLeft + width - 10)
      el.scrollLeft = Math.max(0, px * time - width * 0.26);
    if (!drag.current && px * time < el.scrollLeft)
      el.scrollLeft = Math.max(0, px * time - 30);
  }, [time, width, px]);
  function down(e, c, side) {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    if (c) {
      select(c.id);
      seek(clamp(at(e), c.start, c.end - 0.001));
    } else {
      const t = at(e);
      seek(t);
      const cue = p.clips.findLast(
        (c) => c.track === "text" && t >= c.start && t < c.end,
      );
      if (cue) select(cue.id);
    }
    drag.current = { c, side, x: e.clientX, px, origin: p, first: true };
  }
  function move(e) {
    let d = drag.current;
    if (!d) return;
    if (!d.c) {
      seek(at(e));
      return;
    }
    const c = d.c;
    if (locked[c.track] || (Math.abs(e.clientX - d.x) < 3 && d.first)) return;
    const delta = (e.clientX - d.x) / d.px;
    const marks = [
      0,
      ...d.origin.clips
        .filter((v) => v.id !== c.id)
        .flatMap((v) => [v.start, v.end]),
    ];
    const near = (t) =>
      snap ? (marks.find((m) => Math.abs(m - t) * d.px < 6) ?? t) : t;
    let start = c.start,
      end = c.end,
      offset = c.offset || 0;
    if (d.side === "start") {
      start = clamp(
        near(start + delta),
        c.asset &&
          cache.get(c.asset)?.duration &&
          p.assets.find((a) => a.id === c.asset)?.type !== "gif"
          ? Math.max(0, start - offset)
          : 0,
        end - 0.06,
      );
      offset = Math.max(0, offset + start - c.start);
    } else if (d.side === "end") {
      end = Math.max(start + 0.06, near(end + delta));
    } else {
      start = Math.max(0, near(start + delta));
      end = start + c.end - c.start;
    }
    edit(
      {
        ...d.origin,
        clips: d.origin.clips.map((v) =>
          v.id === c.id
            ? {
                ...(d.side === "start" || d.side === "end"
                  ? trimReview(c, round(start), round(end))
                  : c),
                start: round(start),
                end: round(end),
                offset: round(offset),
              }
            : v,
        ),
      },
      d.first ? "drag" : false,
    );
    d.first = false;
  }
  function release() {
    drag.current = null;
  }
  const action = (Icon, title, fn, disabled = false, cls = "") => (
    <button
      className={"icon " + cls}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={fn}
    >
      <Icon size={16} />
    </button>
  );
  return (
    <div className="timeline">
      <div className="timelinebar">
        <strong>Timeline</strong>
        <i />
        {action(
          Scissors,
          "Split at playhead (S)",
          split,
          !selected ||
            time <= selected.start ||
            time >= selected.end ||
            locked[selected.track],
        )}
        {action(
          CopyPlus,
          "Duplicate (Ctrl+D)",
          duplicate,
          !selected || locked[selected.track],
        )}
        {action(
          Trash2,
          "Delete (Del)",
          remove,
          !selected || locked[selected.track],
        )}
        <span className="grow" />
        {action(
          Magnet,
          "Snap to clip edges",
          () => setSnap(!snap),
          false,
          snap ? "on" : "",
        )}
        <i />
        {action(
          ZoomOut,
          "Zoom out",
          () => setZoom(Math.max(1, zoom - 0.5)),
          zoom === 1,
        )}
        <input
          aria-label="Timeline zoom"
          type="range"
          min="1"
          max="8"
          step=".1"
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
        />
        {action(
          ZoomIn,
          "Zoom in",
          () => setZoom(Math.min(8, zoom + 0.5)),
          zoom === 8,
        )}
        {action(Scan, "Fit timeline", () => {
          setZoom(1);
          scroller.current.scrollLeft = 0;
        })}
      </div>
      <div className="rows">
        <div className="rowheads">
          <div className="ruler" />
          {keys.map((k) => {
            let [label, Icon] = tracks[k],
              isAudio = k === "music" || k === "voice";
            return (
              <div className={"trackhead " + k} key={k}>
                <Icon size={15} />
                <span>{label}</span>
                <div className="grow" />
                {action(
                  locked[k] ? Lock : LockOpen,
                  locked[k] ? "Unlock" : "Lock",
                  () => setLocked({ ...locked, [k]: !locked[k] }),
                  false,
                  locked[k] ? "on" : "",
                )}
                {action(
                  isAudio
                    ? p.mute[k]
                      ? VolumeX
                      : Volume2
                    : p.mute[k]
                      ? EyeOff
                      : Eye,
                  p.mute[k] ? "Enable track" : "Disable track",
                  () => edit({ ...p, mute: { ...p.mute, [k]: !p.mute[k] } }),
                )}
              </div>
            );
          })}
        </div>
        <div
          className="scrolltime"
          ref={scroller}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            place(e.dataTransfer.getData("asset"), at(e));
          }}
        >
          <div
            className="strips"
            style={{ width: w + 28 }}
            onPointerDown={(e) => down(e)}
          >
            <div className="ruler">
              {Array.from(
                {
                  length: Math.max(1, Math.ceil((total - 23 / px) / interval)),
                },
                (_, i) => (
                  <span
                    key={i}
                    style={{
                      left: i * interval * px + 10,
                      width: interval * px,
                    }}
                  >
                    {interval < 1
                      ? (i * interval).toFixed(2)
                      : clock(i * interval)}
                  </span>
                ),
              )}
            </div>
            {keys.map((k) => (
              <div
                key={k}
                className={"lane " + k + (p.mute[k] ? " muted" : "")}
              >
                {k === "visual" && gap && (
                  <button
                    className="hook-gap"
                    style={{
                      left: gap.start * px + 10,
                      width: Math.max(3, (gap.end - gap.start) * px - 2),
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={openGap}
                    title={"Fill " + round(gap.end - gap.start) + "s gap"}
                    aria-label="Fill hook gap"
                    disabled={locked.visual}
                  >
                    <Plus size={13} />
                    {(gap.end - gap.start) * px > 75 ? " Add media" : ""}
                  </button>
                )}
                {p.clips
                  .filter((c) => c.track === k)
                  .map((c) => {
                    let a = p.assets.find((a) => a.id === c.asset),
                      url = cache.get(c.asset)?.url;
                    return (
                      <div
                        key={c.id}
                        className={
                          "clip " + (selected?.id === c.id ? "selected" : "")
                        }
                        title={
                          (c.text || a?.name) +
                          " • " +
                          round(c.start) +
                          " – " +
                          round(c.end) +
                          " s"
                        }
                        style={{
                          left: c.start * px + 10,
                          width: Math.max(3, (c.end - c.start) * px - 2),
                        }}
                        onPointerDown={(e) =>
                          down(e, c, e.target.getAttribute("data-trim"))
                        }
                      >
                        {k === "text" ? (
                          <>
                            <Type size={14} />
                            <span>{c.text.replaceAll("\n", " ")}</span>
                          </>
                        ) : k !== "visual" ? (
                          <Wave asset={c.asset} clip={c} />
                        ) : a?.type === "video" ? (
                          <div className="film">
                            {Array.from(
                              {
                                length: Math.min(
                                  20,
                                  Math.ceil(((c.end - c.start) * px) / 72),
                                ),
                              },
                              (_, i) => (
                                <video
                                  key={i}
                                  src={url + "#t=" + (c.offset + (i * 72) / px)}
                                  preload="metadata"
                                  muted
                                />
                              ),
                            )}
                          </div>
                        ) : (
                          <div
                            className="film"
                            style={{ backgroundImage: 'url("' + url + '")' }}
                          />
                        )}
                        <b data-trim="start" />
                        <b data-trim="end" />
                      </div>
                    );
                  })}
                {!p.clips.some((c) => c.track === k) && (
                  <button
                    className="emptylane"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => open(k)}
                  >
                    <Plus size={13} /> Add {tracks[k][0].toLowerCase()}
                  </button>
                )}
              </div>
            ))}
            <div className="playhead" style={{ left: time * px + 10 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
