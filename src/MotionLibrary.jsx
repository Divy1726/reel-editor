import React, { useEffect, useState } from "react";
import { menu, UploadFile } from "./ScriptFields.jsx";
import { localFile } from "./personal.js";
import { modelData, dispose } from "./characters.js";
import { store } from "./media.js";
import { bakeMotion } from "./rig/transfer.js";
import { cardKey } from "./catalog.js";
const blocked = [
  "Call",
  "Phone",
  "Check phone",
  "Hide phone",
  "Drive",
  "Ride",
  "Type",
  "Pick up",
  "Drink",
  "Hug",
  "Hold hands",
  "Enter car",
  "Exit car",
];
export function MotionLibrary({ shot, cast, installed, run, change }) {
  const [bank, set] = useState([]),
    [pick, select] = useState("");
  const role =
    shot.actor === "Both" ? (shot.who === "Girl" ? "Girl" : "Boy") : shot.actor;
  const actor = shot.roleCast?.[role] || cast[role];
  const clip = shot.motionByRole?.[role];
  useEffect(() => {
    let dead = false;
    Promise.all([
      fetch("/personal-library/@portraits")
        .then((r) => r.json())
        .catch(() => ({})),
      Promise.all(installed.map((x) => store(cardKey(x)).catch(() => null))),
    ]).then(([cards, local]) => {
      if (dead) return;
      set(
        installed.flatMap((item, i) => {
          const c = cards[cardKey(item)] || local[i];
          return c?.clips?.length && c.full
            ? [{ ...item, clips: c.clips }]
            : [];
        }),
      );
    });
    return () => {
      dead = true;
    };
  }, [installed]);
  const [captures,setCaptures] = useState([]);
  useEffect(() => {
    let active = true;
    store("motion-captures-v1").then((items) => {
      if (active && Array.isArray(items)) setCaptures(items);
    }).catch(() => { if(active) setCaptures([]); });
    return () => { active = false; };
  }, []);
  if (!actor?.model || blocked.includes(shot.action) || shot.insert)
    return null;
  const source = bank.find((x) => x.id === pick) || bank[0];
  const apply = (value) =>
    change({ motionByRole: { ...shot.motionByRole, [role]: value } });
  const attach = (data) =>
    apply({
      ...data,
      source: "BVH",
      action: shot.action,
      weight: 1,
      loop: false,
      upperOnly: [
        "Walk",
        "Run",
        "Sprint",
        "Sit",
        "Take seat",
        "Get up",
      ].includes(shot.action),
    });
  const useClip = (name) =>
    run("Adapting motion", async (signal) => {
      const key = "motion-v1:" + source.hash + ":" + name;
      let data = await store(key);
      if (!data) {
        const file =
          source.pack === "Imported"
            ? await store("actor:" + source.hash)
            : await localFile(source.file);
        const asset = await modelData(await file.arrayBuffer());
        try {
          data = bakeMotion(asset, name, signal);
        } finally {
          dispose(asset.scene);
        }
        await store(key, data);
      }
      signal.throwIfAborted();
      apply({
        ...data,
        source: source.name,
        action: shot.action,
        weight: 1,
        loop: !/jump|wave|death|attack|hit|throw/i.test(name),
        upperOnly: [
          "Walk",
          "Sprint",
          "Run",
          "Sit",
          "Get up",
          "Take seat",
        ].includes(shot.action),
      });
    });
  return (
    <details className="sr-library-tools">
      <summary>
        {role} motion · {clip?.action === shot.action ? clip.name : "Automatic"}
      </summary>
      <p>
        Transfer a performance from an installed rig. The scene controls travel
        and speech. Keep the legs on automatic for walking and seated shots.
      </p>
      <UploadFile
        title="Import BVH motion"
        accept=".bvh"
        onFile={(file) =>
          run("Reading motion capture", async (signal) => {
            const { captureMotion } = await import("./rig/capture.js");
            const data = await captureMotion(file, signal);
            signal.throwIfAborted();
            const items = [
              data,
              ...captures.filter((c) => c.name !== data.name),
            ];
            if (items.length > 64)
              throw Error("Remove an unused capture before adding more.");
            await store("motion-captures-v1", items);
            signal.throwIfAborted();
            setCaptures(items);
            attach(data);
          })
        }
      />
      <small>
        Y-up humanoid · up to 20 seconds · 8 MiB. Imports limb motion only.
      </small>
      {captures.length > 0 && (
        <details>
          <summary>Saved captures · {captures.length}</summary>
          {captures.map((c) => (
            <div key={c.name} className="sr-row">
              <button onClick={() => attach(c)}>{c.name}</button>
              <button
                aria-label={"Remove capture " + c.name}
                onClick={() =>
                  run("Removing capture", async () => {
                    const next = captures.filter((x) => x !== c);
                    await store("motion-captures-v1", next);
                    setCaptures(next);
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
        </details>
      )}
      {source ? (
        <div className="sr-fields">
          {menu("Motion source", source.id, bank, select)}
          {menu(
            "Use animation",
            "auto",
            [{ id: "auto", name: "Choose a clip" }, ...source.clips],
            (v) => {
              if (v !== "auto") useClip(v);
            },
          )}
        </div>
      ) : (
        <small>Open Characters to index an animated humanoid.</small>
      )}
      {clip && (
        <>
          <p>
            {clip.source} · {clip.name} · {clip.duration.toFixed(2)}s{" "}
            {clip.action !== shot.action ? "· Inactive for this action" : ""}
          </p>
          <label>
            Motion strength · {Math.round(clip.weight * 100)}%
            <input
              type="range"
              min="0"
              max="100"
              value={clip.weight * 100}
              onChange={(e) =>
                apply({ ...clip, weight: Number(e.target.value) / 100 })
              }
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={clip.upperOnly}
              onChange={(e) => apply({ ...clip, upperOnly: e.target.checked })}
            />{" "}
            Upper body only
          </label>
          <label>
            <input
              type="checkbox"
              checked={clip.loop}
              onChange={(e) => apply({ ...clip, loop: e.target.checked })}
            />{" "}
            Loop motion
          </label>
          <button onClick={() => apply(undefined)}>
            Restore automatic motion
          </button>
        </>
      )}
    </details>
  );
}
