import React, { useState, useMemo, useEffect, useRef } from "react";
import { audio } from "./media.js";
import { expandShots } from "./productionPlan.js";
import { resolveShot } from "./shotRecipe.js";
import { direction } from "./direction.js";

// Match the exported cut using the audio clock even when a tab was suspended.
export function ShotView({
  shot,
  renderer: Renderer,
  playback,
  seek,
  draft,
  rules,
  ...props
}) {
  const [index, set] = useState(0);
  const cuts = useMemo(
    () =>
      draft && (shot.score || shot.regions?.length || shot.place === "Lab")
        ? expandShots([shot]).map((s) => resolveShot(s, draft, rules))
        : [{ ...shot, ...direction(shot) }],
    [shot, draft, rules],
  );
  useEffect(() => {
    if (cuts.length === 1) {
      set(0);
      return;
    }
    const start = performance.now();
    let raf,
      last = -1;
    function step(now) {
      const time =
        shot.start +
        (playback
          ? audio.currentTime - playback
          : (seek ?? ((now - start) / 1000) % (shot.end - shot.start)));
      const i = cuts.findIndex((s) => s.end > time);
      const next = i < 0 ? cuts.length - 1 : i;
      if (last !== next) {
        set(next);
        last = next;
      }
      raf = requestAnimationFrame(step);
    }
    step(start);
    return () => cancelAnimationFrame(raf);
  }, [cuts, shot, playback, seek]);
  const cut = cuts[index] || cuts[0],
    offset = cut.start - shot.start;
  const timing = {
    playback: playback ? playback + offset : 0,
    seek: seek == null ? null : Math.max(0, seek - offset),
  };
  return cut.insert && !props.inspect ? (
    <ClipView shot={cut} {...props} {...timing} />
  ) : (
    <Renderer shot={cut} {...props} {...timing} />
  );
}
function ClipView({ shot, ratio, playback, seek, paused }) {
  const el = useRef();
  const [bad, fail] = useState(false);
  useEffect(() => {
    const v = el.current,
      url = URL.createObjectURL(shot.insert.file);
    fail(false);
    v.src = url;
    return () => {
      v.pause();
      v.removeAttribute("src");
      v.load();
      URL.revokeObjectURL(url);
    };
  }, [shot.insert]);
  useEffect(() => {
    const v = el.current,
      base = performance.now();
    let raf,
      lastSeek = -Infinity;
    function frame(now) {
      const span = shot.end - shot.start;
      const at = playback
        ? audio.currentTime - playback
        : (seek ?? ((now - base) / 1000) % span);
      const target =
        (shot.insertOffset || 0) + Math.max(0, Math.min(span - 0.001, at));
      const play =
        !paused && !document.hidden && (playback || seek == null) && at < span;
      if (
        v.readyState >= 1 &&
        !v.seeking &&
        (!play || now - lastSeek > 180 || target < v.currentTime - 0.2) &&
        Math.abs(v.currentTime - target) > (play ? 0.055 : 0.001)
      ) {
        // Let slow decoders present a frame before correcting drift again.
        lastSeek = now;
        v.currentTime = target;
      }
      if (play && v.paused && !v.seeking && v.readyState >= 2)
        v.play().catch(() => {});
      if (!play && !v.paused) v.pause();
      raf = requestAnimationFrame(frame);
    }
    frame(base);
    return () => cancelAnimationFrame(raf);
  }, [shot, seek, playback, paused]);
  return (
    <div className="sr-frame" style={{ aspectRatio: ratio.replace(":", "/") }}>
      <video
        ref={el}
        muted
        playsInline
        onError={() => fail(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {bad && <p role="alert">Unable to preview this clip.</p>}
    </div>
  );
}
