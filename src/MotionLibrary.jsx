import React, { useEffect, useState } from "react";
import { menu } from "./ScriptFields.jsx";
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
      Promise.all(installed.map((x) => store(cardKey(x)))),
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
  if (!actor?.model || blocked.includes(shot.action) || shot.insert)
    return null;
  const source = bank.find((x) => x.id === pick) || bank[0];
  const apply = (value) =>
    change({ motionByRole: { ...shot.motionByRole, [role]: value } });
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
