import React, { useEffect, useRef, useState, useMemo } from "react";
import { Mic, Monitor, Square, Check } from "lucide-react";
import { UploadFile } from "./ScriptFields.jsx";
import { readVoiceSample, wav } from "./narration.js";
import {
  rate,
  bounds,
  inspectSample,
  reduceNoise,
  profilePCM,
} from "./voiceSample.js";
import { captureVoice } from "./captureVoice.js";
import "./voiceRecorder.css";

function Wave({ bars, from = 0, to = 1 }) {
  return (
    <svg
      className="vr-wave"
      viewBox="0 0 160 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.map((v, i) => {
        const y = Math.min(19, Math.max(0.45, Math.sqrt(v) * 19));
        return (
          <path
            key={i}
            d={`M${i + 0.5} ${20 - y}v${2 * y}`}
            strokeWidth=".72"
            stroke={i / 160 >= from && i / 160 < to ? "#ff7869" : "#52535e"}
          />
        );
      })}
    </svg>
  );
}
function Take({ take, replace, onSave, discard, stop }) {
  const { data, name } = take;
  const [range, setRange] = useState(() => bounds(data));
  const [noise, setNoise] = useState(false);
  const [a, b] = range;
  const bars = useMemo(
    () =>
      Array.from({ length: 160 }, (_, i) => {
        let max = 0;
        for (
          let j = Math.floor((i * data.length) / 160);
          j < ((i + 1) * data.length) / 160;
          j++
        )
          max = Math.max(max, Math.abs(data[j]));
        return max;
      }),
    [data],
  );
  const sample = useMemo(() => {
    const raw = data.subarray(a, b);
    const q = inspectSample(raw);
    const clean = noise ? reduceNoise(raw) : raw;
    const info = noise ? inspectSample(clean) : q;
    const peak = info.peak;
    const pcm =
      peak > 0.001 ? profilePCM(clean, peak) : new Int16Array(clean.length);
    return {
      ...info,
      error: q.error || info.error,
      pcm,
    };
  }, [data, a, b, noise, name]);
  const preview = useRef();
  useEffect(() => {
    const el = preview.current,
      url = URL.createObjectURL(wav(sample.pcm));
    el.src = url;
    return () => {
      el.pause();
      el.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [sample]);
  return (
    <div className="vr-take">
      <div className="vr-header">
        <strong>{name}</strong>
        <span>{sample.duration.toFixed(2)}s / 60s</span>
      </div>
      <Wave bars={bars} from={a / data.length} to={b / data.length} />
      <div className="vr-trim">
        {["Start", "End"].map((label, i) => (
          <label key={label}>
            {label} <small>{(range[i] / rate).toFixed(2)}s</small>
            <input
              type="range"
              aria-label={"Trim " + label.toLowerCase()}
              min={i ? a + 1 : 0}
              max={i ? data.length : b - 1}
              step="1"
              value={range[i]}
              onChange={(e) =>
                setRange(i ? [a, +e.target.value] : [+e.target.value, b])
              }
            />
          </label>
        ))}
      </div>
      <div className="vr-actions">
        <button onClick={() => setRange(bounds(data))}>Trim silence</button>
        <button onClick={() => setRange([0, data.length])}>Reset trim</button>
        <label className="sr-check">
          <input
            type="checkbox"
            checked={noise}
            onChange={(e) => setNoise(e.target.checked)}
          />
          Reduce noise
        </label>
      </div>
      <audio
        controls
        controlsList="nodownload"
        preload="metadata"
        ref={preview}
        aria-label="Preview voice sample"
        onPlay={stop}
      />
      <div
        className={sample.error ? "vr-bad" : "vr-info"}
        role={sample.error ? "alert" : undefined}
      >
        {sample.error || sample.note || "Level and duration OK."}{" "}
        {sample.peak > 0 &&
          "Peak " + (20 * Math.log10(sample.peak)).toFixed(1) + " dBFS"}
      </div>
      <div className="vr-actions">
        <button
          className="vr-save"
          disabled={!!sample.error}
          onClick={() => {
            preview.current.pause();
            onSave({ name, pcm: sample.pcm, duration: sample.duration });
          }}
        >
          <Check size={16} />
          {replace ? "Save replacement" : "Save voice"}
        </button>
        <button onClick={discard}>Discard</button>
      </div>
    </div>
  );
}
export function RecordingInput({ replace = false, onFile, stop }) {
  const [consent, allow] = useState(false);
  const [take, setTake] = useState(null);
  const [error, fail] = useState("");
  const [phase, setPhase] = useState("");
  const [meter, setMeter] = useState({ time: 0, bars: [] });
  const ref = useRef(),
    host = useRef(),
    epoch = useRef(0);
  function cancel() {
    epoch.current++;
    ref.current?.close();
    ref.current = null;
  }
  function reset() {
    cancel();
    setPhase("");
    setTake(null);
    fail("");
  }
  useEffect(() => {
    const details = host.current.closest("details");
    const collapse = () => {
      if (!details.open) {
        reset();
        allow(false);
      }
    };
    details?.addEventListener("toggle", collapse);
    return () => {
      cancel();
      details?.removeEventListener("toggle", collapse);
    };
  }, []);
  function start(tab) {
    stop();
    reset();
    const current = epoch.current;
    setPhase("Waiting for permission");
    setMeter({ time: 0, bars: Array(160).fill(0) });
    ref.current = captureVoice(tab, {
      onStart() {
        setPhase(tab ? "Recording tab" : "Recording microphone");
      },
      onMeter(time, level) {
        setMeter((m) => ({ time, bars: [...m.bars.slice(1), level] }));
      },
      onDone(data) {
        if (current !== epoch.current) return;
        setPhase("");
        if (data.length < rate * 6) {
          fail("Recording too short. Record at least 6 seconds.");
          return;
        }
        setTake({ data, name: tab ? "Chrome tab.wav" : "Microphone.wav" });
      },
      onError(msg) {
        setPhase("");
        fail(msg);
      },
    });
  }
  async function upload(file) {
    stop();
    reset();
    const current = epoch.current;
    setPhase("Reading sample");
    try {
      const data = await readVoiceSample(file);
      if (epoch.current === current)
        setTake({ name: file.name.replace(/\.[^.]+$/, "") + ".wav", data });
    } catch (e) {
      if (epoch.current === current)
        fail(e.message || "Cannot decode this recording.");
    } finally {
      if (epoch.current === current) setPhase("");
    }
  }
  const live = phase.startsWith("Recording");
  return (
    <div className="vr" ref={host}>
      <label className="sr-check">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            reset();
            allow(e.target.checked);
          }}
        />
        I have permission to use this voice.
      </label>
      {error && (
        <div className="vr-bad" role="alert">
          {error}
        </div>
      )}
      {take ? (
        <Take
          take={take}
          replace={replace}
          stop={stop}
          discard={reset}
          onSave={(file) => {
            onFile(file);
            reset();
            allow(false);
          }}
        />
      ) : phase ? (
        <div aria-live="polite">
          <div className="vr-header">
            <strong>{phase}</strong>
            {live && <span>{meter.time.toFixed(1)}s / 60s</span>}
          </div>
          {live && <Wave bars={meter.bars} />}
          {live &&
            meter.time > 2 &&
            meter.bars.slice(-40).every((x) => x < 0.002) && (
              <p>No sound detected. Check playback or microphone input.</p>
            )}
          <div className="vr-actions">
            {live && (
              <button className="vr-save" onClick={() => ref.current?.stop()}>
                <Square size={13} />
                Stop recording
              </button>
            )}
            <button onClick={reset}>Cancel capture</button>
          </div>
        </div>
      ) : (
        <>
          <div className="vr-actions">
            <UploadFile
              title={replace ? "Replace sample" : "Upload recording"}
              accept="audio/*,video/mp4,video/webm"
              busy={!consent}
              onFile={upload}
            />
            <button disabled={!consent} onClick={() => start(false)}>
              <Mic size={15} />
              Record microphone
            </button>
            <button disabled={!consent} onClick={() => start(true)}>
              <Monitor size={15} />
              Record Chrome tab
            </button>
          </div>
          <p>
            Choose a Chrome tab and enable Share tab audio. Recording starts on
            approval and stops at 60s. Only audio is kept. Quiet edges are
            trimmed automatically.
          </p>
        </>
      )}
    </div>
  );
}
