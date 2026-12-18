import React, { useEffect, useRef, useState } from "react";
import { Play, Square, Clapperboard } from "lucide-react";
import { audio, cache } from "./media";
import { clock } from "./model";
import { VoiceMode } from "./Panels";

function stamp(t) {
  const hundredths = Math.round(t * 100);
  return (
    clock(Math.floor(hundredths / 100)) +
    "." +
    String(hundredths % 100).padStart(2, "0")
  );
}

export default function SyncPreview({ project, analysis, build, adjust }) {
  const { scan, until, offset, length, hookTimed } = analysis;
  const timed = React.useMemo(
    () => [...analysis.hookTimed, ...analysis.timed],
    [analysis],
  );
  const [playing, setPlaying] = useState(null);
  const sound = useRef(null);
  const { buffer, levels } = cache.get(project.voice);
  const waveform = useRef();
  useEffect(
    () => () => {
      sound.current?.stop();
      sound.current = null;
    },
    [],
  );
  useEffect(() => {
    const el = waveform.current,
      ctx = el.getContext("2d");
    const { width: w, height: h } = el;
    ctx.clearRect(0, 0, w, h);
    const peak = levels.reduce((a, v) => Math.max(a, v), 0) || 1;
    for (let x = 0; x < w; x += 4) {
      const from = Math.floor((x / w) * levels.length),
        to = Math.ceil(((x + 4) / w) * levels.length);
      let v = 0;
      for (let i = from; i < Math.min(to, levels.length); i++)
        v = Math.max(v, levels[i]);
      const size = Math.max(2, Math.sqrt(v / peak) * (h - 14));
      ctx.fillStyle = (x / w) * length < offset ? "#585861" : "#55c6b0";
      ctx.fillRect(x, (h - size) / 2, 2.5, size);
    }
    for (const gap of scan.pauses) {
      ctx.fillStyle = gap.ignored ? "#00000044" : "#9debf12b";
      ctx.fillRect(
        (gap.from / length) * w,
        0,
        ((gap.to - gap.from) / length) * w,
        h,
      );
    }
    if (playing != null && timed[playing]?.start != null) {
      const line = timed[playing];
      ctx.fillStyle = "#ffffff20";
      ctx.fillRect(
        (line.start / length) * w,
        0,
        ((line.end - line.start) / length) * w,
        h,
      );
    }
    for (const line of timed) {
      if (line.start == null) continue;
      ctx.fillStyle = line.source === "Fixed" ? "#f0f0f1" : "#ff695a";
      ctx.fillRect((line.start / length) * w, 0, 2, h);
    }
  }, [analysis, playing, levels, timed, length, offset]);
  function listen(i) {
    sound.current?.stop();
    sound.current = null;
    if (playing === i) {
      setPlaying(null);
      return;
    }
    audio.resume();
    const cue = timed[i];
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    sound.current = source;
    source.onended = () => {
      source.disconnect();
      if (sound.current === source) {
        sound.current = null;
        setPlaying(null);
      }
    };
    source.start(0, cue.start, cue.end - cue.start);
    setPlaying(i);
  }
  function change(fields) {
    sound.current?.stop();
    sound.current = null;
    setPlaying(null);
    adjust(fields);
  }
  const excluded = project.ignoredResumes ?? [];
  const fixed = timed.filter((c) => c.source === "Fixed").length;
  return (
    <>
      <VoiceMode project={project} change={change} />
      {project.pauseOnly && (
        <label className="pause-duration">
          Minimum pause
          <input
            aria-label="Minimum pause"
            type="range"
            min={80}
            max={1000}
            step={20}
            value={project.pauseMs ?? 180}
            onChange={(e) => change({ pauseMs: Number(e.target.value) })}
          />
          <output>{project.pauseMs ?? 180} ms</output>
        </label>
      )}
      <div className="sync-stats">
        <span>
          {stamp(length)} · {timed.length} cues
        </span>
        <span>{scan.pauses.length} pauses detected</span>
      </div>
      <canvas
        className="sync-wave"
        aria-label="Voiceover and cue starts"
        ref={waveform}
        width="900"
        height="96"
      />
      {project.pauseOnly && scan.pauses.length > 0 && (
        <details className="pause-picker">
          <summary>
            Review restarts · {scan.pauses.filter((g) => !g.ignored).length}{" "}
            enabled
          </summary>
          <small>Click a time to skip a breath or restore a restart.</small>
          <div>
            {scan.pauses.map((g) => (
              <button
                key={g.key}
                aria-pressed={!g.ignored}
                onClick={() =>
                  change({
                    ignoredResumes: g.ignored
                      ? excluded.filter((key) => key !== g.key)
                      : [...excluded, g.key],
                  })
                }
              >
                {stamp(g.to)}
              </button>
            ))}
          </div>
        </details>
      )}
      <p className={analysis.missing ? "sync-warning" : ""} aria-live="polite">
        {analysis.missing
          ? analysis.missing +
            (analysis.missing === 1 ? " line needs" : " lines need") +
            " timing. Lower the minimum pause, add timestamps or use Smart timing."
          : fixed === timed.length
            ? "All lines already have timestamps. Their timing is preserved."
            : project.pauseOnly
              ? "Each new line follows a voice restart. Manual timestamps take priority."
              : scan.silent
                ? "No clear audio detected. Untimed lines use text length."
                : !scan.pauses.length
                  ? "No clear pauses detected. Check estimated timings below."
                  : "Timing is estimated from pauses and line length. Listen to each cue to check the match."}{" "}
        {hookTimed.length > 0 && "Hook ends at " + stamp(until) + "."}
        {!hookTimed.length &&
          offset > 0 &&
          "Analysis starts after the hook at " + stamp(offset) + "."}
      </p>
      <div className="sync-list">
        {timed.map((cue, i) => {
          const hidden =
            cue.end != null &&
            project.hookCaptions === false &&
            cue.end <= until;
          const Icon = playing === i ? Square : Play;
          return (
            <button
              key={i}
              disabled={cue.start == null}
              aria-label={(playing === i ? "Stop" : "Play") + " cue " + (i + 1)}
              aria-pressed={playing === i}
              onClick={() => listen(i)}
            >
              <Icon size={13} fill="currentColor" />
              <span>
                <small>
                  {cue.start == null
                    ? "Needs timing"
                    : stamp(cue.start) + " – " + stamp(cue.end)}
                </small>
                {cue.text}
              </span>
              <small>
                {hidden
                  ? "Hidden intro"
                  : i < hookTimed.length
                    ? "Hook"
                    : cue.source}
              </small>
            </button>
          );
        })}
      </div>
      <p>Building replaces the current timeline. Undo restores it.</p>
      <button
        className="primary wide"
        disabled={!!analysis.missing}
        onClick={build}
      >
        <Clapperboard size={16} />
        Build synced reel
      </button>
    </>
  );
}
