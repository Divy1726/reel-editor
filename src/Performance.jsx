import React, { useState, useEffect, useRef } from "react";
import { Cpu, Activity } from "lucide-react";
import { performanceMode, choosePerformance, profiles } from "./performance.js";
import { localRequest } from "./director.js";
import "./performance.css";

const gb = (n) => (n / 1024).toFixed(1);
const sec = (n) => (n / 1000).toFixed(2) + "s";
const pct = (n) => (n == null ? "—" : n + "%");
function Meter({ label, value, detail }) {
  return (
    <div>
      <span>{label}</span>
      <b>{detail}</b>
      <i>
        <em style={{ width: Math.min(100, Math.max(0, value || 0)) + "%" }} />
      </i>
    </div>
  );
}
export function Performance({ onReport }) {
  const [mode, set] = useState(performanceMode),
    [error, tell] = useState(""),
    [testing, test] = useState(false),
    [revision, refresh] = useState(0);
  const task = useRef();
  useEffect(() => {
    const sync = () => set(performanceMode());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const pc = usePerformance(mode, revision);
  useEffect(() => { onReport?.(pc); }, [pc, onReport]);
  useEffect(() => () => task.current?.abort(), []);
  async function calibrate() {
    if (testing) {
      task.current?.abort();
      return;
    }
    test(true);
    tell("");
    const c = new AbortController();
    task.current = c;
    try {
      await localRequest("benchmark", "run", c.signal);
    } catch (e) {
      if (!c.signal.aborted) tell(e.message);
    } finally {
      test(false);
      refresh((x) => x + 1);
    }
  }
  const gpu = pc?.gpu,
    b = pc?.benchmark;
  const ready = pc?.installed && pc.index != null;
  return (
    <div className="rs-card rf-perf">
      <div className="rf-head">
        <h2>
          <Cpu size={17} /> Performance
        </h2>
        <span>
          {pc?.ac === true
            ? "Plugged in"
            : pc?.ac === false
              ? "On battery"
              : "Power unknown"}
        </span>
      </div>
      <label className="rs-line">
        Processing mode
        <select
          aria-label="Processing mode"
          disabled={testing}
          value={mode}
          onChange={(e) => {
            try {
              choosePerformance(e.target.value);
              set(e.target.value);
              tell("");
            } catch {
              tell("Cannot save this setting in your browser.");
            }
          }}
        >
          {Object.entries(profiles).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <p>
        {
          {
            auto: "Uses the Director benchmark and current GPU headroom. Independent tasks can run together on AC power.",
            cpu: "Runs local models on CPU, one at a time. Prefers software encoding.",
            gpu: "Prefers GPU acceleration for Director and Vision when memory allows.",
            max: "Uses a larger GPU budget and allows more CPU threads on AC power. Thermal and memory limits still apply.",
          }[mode]
        }{" "}
        Applies to new jobs across profiles.
      </p>
      {pc ? (
        <>
          <div className="rf-meters">
            <Meter label="CPU" value={pc.cpu} detail={pct(pc.cpu)} />
            <Meter
              label="RAM"
              value={100 * (1 - pc.available / pc.ram)}
              detail={gb(pc.ram - pc.available) + " / " + gb(pc.ram) + " GB"}
            />
            <Meter label="GPU" value={gpu?.load} detail={pct(gpu?.load)} />
            <Meter
              label="VRAM"
              value={gpu ? 100 * (1 - gpu.free / gpu.total) : 0}
              detail={
                gpu
                  ? gb(gpu.total - gpu.free) + " / " + gb(gpu.total) + " GB"
                  : "—"
              }
            />
          </div>
          <p>
            {gpu?.name || "No NVIDIA adapter reported"}
            {gpu?.temp != null ? " · " + gpu.temp + " °C" : ""}
          </p>
          {!ready && (
            <p>
              {!pc.installed
                ? "Run Install GPU Acceleration.cmd for optional Vulkan support."
                : "Compatible GPU unavailable. CPU fallback is active."}
            </p>
          )}
          <div className="rf-head">
            <strong>
              {pc.active.length ? "Active tasks" : "Next model jobs"}
            </strong>
            <span>
              {pc.queued
                ? pc.queued + " queued"
                : pc.active.length
                  ? "Running"
                  : "Idle"}
            </span>
          </div>
          {(pc.active.length ? pc.active : pc.next).map((x, i) => (
            <div key={i} className="rs-line">
              <div>
                {x.name}
                <small>{x.reason}</small>
              </div>
              <b>
                {x.device}
                {x.layers ? " · " + x.layers + " layers" : ""}
              </b>
            </div>
          ))}
          <div className="rf-bench">
            <div>
              <strong>Director benchmark</strong>
              <small>
                {b
                  ? "CPU " +
                    sec(b.cpu) +
                    " · GPU " +
                    sec(b.gpu) +
                    " · " +
                    (b.useGPU ? "GPU preferred" : "CPU preferred")
                  : "Compares the same short text task on CPU and GPU."}
              </small>
            </div>
            <button
              onClick={calibrate}
              disabled={
                !testing &&
                (!ready ||
                  pc.ac !== true ||
                  !!pc.active.length ||
                  mode === "cpu")
              }
            >
              <Activity size={15} />
              {testing ? "Cancel" : b ? "Retest" : "Benchmark"}
            </button>
          </div>
          {pc.history.length > 0 && (
            <details>
              <summary>Recent tasks</summary>
              {pc.history.map((x, i) => (
                <div key={i} className="rs-line">
                  <div>
                    {x.name}
                    <small>{x.reason}</small>
                  </div>
                  <b>
                    {x.device} · {sec(x.ms)}
                  </b>
                </div>
              ))}
            </details>
          )}
        </>
      ) : (
        <p>Waiting for local hardware counters…</p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function usePerformance(mode, revision) {
  const [pc, update] = useState(null);
  useEffect(() => {
    let timer;
    const c = new AbortController();
    async function poll() {
      if (!document.hidden) {
        try {
          const result = await localRequest("performance", null, c.signal);
          if (!c.signal.aborted) update(result.next ? result : null);
        } catch {
          if (!c.signal.aborted) update(null);
        }
      }
      if (!c.signal.aborted) timer = setTimeout(poll, 3000);
    }
    localRequest("status", null, c.signal)
      .then((x) => {
        if (x.performance && !c.signal.aborted) poll();
      })
      .catch(() => {});
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [mode, revision]);
  return pc;
}
export function ActiveTasks() {
  const pc = usePerformance(performanceMode(), 0);
  if (!pc?.active.length) return null;
  return (
    <div className="rf-running">
      {pc.active.map((x, i) => (
        <small key={i}>
          {x.name} · {x.device}
          {x.layers ? " · " + x.layers + " layers" : ""}
        </small>
      ))}
    </div>
  );
}
