import React, { useEffect, useRef, useState } from "react";
import { Play, Square, Clapperboard } from "lucide-react";
import { audio, cache } from "./media";
import { clock, analyzeTiming } from "./model";
import { audioLevels } from "./audioTools";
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
  const ignoreKey = project.pauseOnly ? "ignoredResumes" : "smartIgnored";
  const excluded = project[ignoreKey] ?? [];
  function hear(time) {
    sound.current?.stop();
    setPlaying(null);
    audio.resume();
    const s = audio.createBufferSource();
    s.buffer = buffer;
    s.connect(audio.destination);
    sound.current = s;
    s.onended = () => s.disconnect();
    s.start(0, Math.max(0, time - 0.23), 1.1);
  }
  function fitPauses() {
    const input = audioLevels(cache.get(project.voice), project);
    let best = Infinity,
      choice = 180;
    for (let ms = 80; ms <= 1000; ms += 20) {
      const result = analyzeTiming({ ...project, pauseMs: ms }, input);
      const lines = [
        ...(project.hookCaptions === false ? [] : result.hookTimed),
        ...result.timed,
      ];
      const rests = result.scan.pauses.filter((g) => !g.ignored).length;
      const used = lines.filter((c) => c.source === "Pause").length;
      const estimates = lines.filter((c) => c.source === "Estimate").length;
      const cost =
        result.missing * 10 +
        estimates * 3 +
        Math.max(0, rests - used) +
        Math.abs(ms - 180) / 2000;
      if (cost < best) {
        best = cost;
        choice = ms;
      }
    }
    change({ pauseMs: choice });
  }
  const fixed = timed.filter((c) => c.source === "Fixed").length;
  return (
    <>
      <VoiceMode project={project} change={change} />
      <label className="voice-gate">
        <input
          type="checkbox"
          checked={!!project.enhanced}
          onChange={(e) => change({ enhanced: e.target.checked })}
        />
        Voice activity detection
      </label>
      {project.enhanced && (
        <label className="pause-duration">
          Noise margin
          <input
            type="range"
            aria-label="Noise margin"
            min={4}
            max={24}
            value={project.noiseDb ?? 12}
            onChange={(e) => change({ noiseDb: Number(e.target.value) })}
          />
          <output>{project.noiseDb ?? 12} dB</output>
        </label>
      )}
      {scan.masked && (
        <small className="sync-warning">
          Very little silence. A music bed or background noise may be masking
          speech. Try a clean voice track.
        </small>
      )}
      {(project.pauseOnly || project.enhanced) && (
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
      {(project.enhanced || project.pauseOnly) && (
        <div className="start-actions">
          <button onClick={fitPauses}>Auto-tune pauses</button>
          <small>
            {timed.filter((c) => c.source === "Pause").length} restart matches ·{" "}
            {timed.filter((c) => c.source === "Estimate").length} estimated
          </small>
        </div>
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
      {scan.pauses.length > 0 && (
        <details className="pause-picker">
          <summary>
            Review restarts · {scan.pauses.filter((g) => !g.ignored).length}{" "}
            enabled
          </summary>
          <small>Click a time to skip a breath or restore a restart.</small>
          <div>
            {scan.pauses.map((g) => (
              <span className="restart" key={g.key}>
                <button
                  aria-pressed={!g.ignored}
                  onClick={() =>
                    change({
                      [ignoreKey]: g.ignored
                        ? excluded.filter((key) => key !== g.key)
                        : [...excluded, g.key],
                    })
                  }
                >
                  {stamp(g.to)}
                </button>
                <button
                  aria-label={"Listen at " + stamp(g.to)}
                  onClick={() => hear(g.to)}
                >
                  <Play size={11} />
                </button>
              </span>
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
