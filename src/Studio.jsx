import React, { useState, useRef, useEffect } from "react";
import { Plus, Move, Save } from "lucide-react";
import { Range, Toggle, Select } from "./Panels";
import { base, clamp, dimensions } from "./model";
import { layout, partBox } from "./typography";
import { cache, store, prepare } from "./media";

const looks = {
  Classic: {},
  "TYP Signature": {
    font: "Anton",
    accent: "#e00000",
    size: 102,
    anim: "Phrase",
    y: 24,
    x: 8,
  },
  "Classic Minimal": {
    font: "Inter Variable",
    highlight: false,
    size: 82,
    align: "center",
    anim: "Fade",
  },
  "Bold Impact": {
    font: "Anton",
    anim: "Impact",
    align: "center",
    size: 155,
    accent: "#ffce34",
  },
  Cinematic: {
    font: "Georgia",
    anim: "Blur",
    size: 100,
    upper: false,
    accent: "#ebc48e",
  },
  Dialogue: {
    font: "Oswald",
    size: 102,
    align: "left",
    anim: "Word pop",
    upper: false,
    y: 34,
  },
  Custom: {},
};
export function presetFields(name) {
  if (name === "Custom") return { preset: name };
  const signature = name === "TYP Signature";
  return {
    preset: name,
    style: { ...base, ...looks[name] },
    hookStyle: signature ? { band: "Frosted", y: 76.5, bandFull: true } : {},
    transition: signature ? "Red sweep" : "Cut",
    mode: "Titles",
    stack: true,
    richTags: signature || name === "Dialogue",
    duck: signature,
    master: signature,
    enhanced: signature,
    ding: signature,
    blackBackground: false,
    hookCaptions: true,
  };
}
function Band({ style: s, change }) {
  return (
    <>
      <h4>Caption background</h4>
      <Select
        label="Caption background"
        value={s.band || "None"}
        options={["None", "Frosted", "Solid", "Gradient", "Accent"]}
        change={(band) => change({ band })}
      />
      {s.band && s.band !== "None" && (
        <>
          <Toggle
            name="Full width"
            value={s.bandFull !== false}
            change={(bandFull) => change({ bandFull })}
          />
          <Range
            label="Band height"
            min={4}
            max={50}
            v={s.bandHeight ?? 9}
            change={(bandHeight) => change({ bandHeight })}
            unit="%"
          />
          <Range
            label="Shade"
            min={0}
            max={100}
            v={s.bandOpacity ?? 75}
            change={(bandOpacity) => change({ bandOpacity })}
            unit="%"
          />
          {s.band === "Frosted" ? (
            <Range
              label="Blur"
              min={0}
              max={60}
              v={s.blur ?? 24}
              change={(blur) => change({ blur })}
            />
          ) : (
            <label className="color">
              Band color
              <input
                type="color"
                value={s.bandColor || "#000000"}
                onChange={(e) => change({ bandColor: e.target.value })}
              />
            </label>
          )}
        </>
      )}
      <Range
        label="Text stroke"
        min={0}
        max={15}
        v={s.outline || 0}
        change={(outline) => change({ outline })}
      />
    </>
  );
}
export function Kit({ p, update, upload, notify }) {
  const [templates, set] = useState([]);
  const [name, setName] = useState("");
  useEffect(() => {
    store("reelTemplates")
      .then((v) => set(v || []))
      .catch(() => {});
  }, []);
  async function save() {
    const fields = [
      "preset",
      "style",
      "brandColor",
      "logo",
      "removeBlack",
      "transition",
      "hookStyle",
      "ending",
      "slateDuration",
      "stack",
      "richTags",
      "enhanced",
      "duck",
      "master",
      "ding",
      "bar",
      "barPosition",
      "mode",
      "blackBackground",
      "duckDb",
      "sfx",
      "noiseDb",
      "tagline",
      "pauseMs",
      "pauseOnly",
      "hookCaptions",
      "slateStyle",
      "ratio",
    ];
    const template = {
      name: name.trim(),
      fields: Object.fromEntries(fields.map((k) => [k, p[k]])),
      logo: p.assets.find((a) => a.id === p.logo),
    };
    try {
      const next = [
        template,
        ...templates.filter((v) => v.name !== template.name),
      ];
      await store("reelTemplates", next);
      set(next);
      setName("");
      notify("Template saved locally");
    } catch (e) {
      notify(e.message);
    }
  }
  const change = (v) => update({ hookStyle: { ...p.hookStyle, ...v } });
  return (
    <div className="kit">
      <h4>Reel style</h4>
      <Select
        label="Reel style"
        options={Object.keys(looks)}
        value={p.preset || "Classic"}
        change={(n) => update(presetFields(n, p))}
      />
      <details className="studio">
        <summary>Brand & ending</summary>
        <label className="color">
          Accent
          <input
            type="color"
            aria-label="Brand accent"
            value={p.brandColor || p.style.accent}
            onChange={(e) =>
              update({
                brandColor: e.target.value,
                style: { ...p.style, accent: e.target.value },
              })
            }
          />
        </label>
        <button className="secondary wide" onClick={() => upload("logo")}>
          <Plus size={15} />
          {p.logo ? "Replace logo" : "Upload logo"}
        </button>
        {p.logo && (
          <>
            <div className="logo-preview">
              <img src={cache.get(p.logo)?.url} />
              <button onClick={() => update({ logo: "" })}>Remove</button>
            </div>
            <Toggle
              name="Black to transparent"
              value={!!p.removeBlack}
              change={(removeBlack) => update({ removeBlack })}
            />
          </>
        )}
        <Toggle
          name="iOS + Android ending"
          value={!!p.ending}
          change={(ending) => update({ ending })}
        />
        {p.ending && (
          <>
            <Range
              label="Slate hold"
              min={2}
              max={8}
              step={0.1}
              unit="s"
              v={p.slateDuration || 3.4}
              change={(slateDuration) => update({ slateDuration })}
            />
            <h4>Tagline before slate</h4>
            <textarea
              aria-label="Ending tagline"
              placeholder={"Discover\nWhat you miss."}
              value={p.tagline || ""}
              onChange={(e) => update({ tagline: e.target.value })}
            />
            <small>Optional. Leave empty if already in the script.</small>
          </>
        )}
        <Toggle
          name="Dialogue & logo tags"
          value={p.richTags ?? p.preset === "TYP Signature"}
          change={(richTags) => update({ richTags })}
        />
        <small>
          [phone notification — 11:47 PM], [boy], [girl], [clear], [logo],
          [underline] and [outro] apply on Build.
        </small>
        {p.preset === "TYP Signature" && (
          <Toggle
            name="Stack lines until a break"
            value={p.stack !== false}
            change={(stack) => update({ stack })}
          />
        )}
        <Progress p={p} update={update} />
      </details>
      <details className="studio">
        <summary>Hook styling</summary>
        <Band style={p.hookStyle || {}} change={change} />
        <Range
          label="Position Y"
          min={0}
          max={100}
          unit="%"
          v={p.hookStyle?.y ?? 74}
          change={(y) => change({ y })}
        />
        <h4>Exit transition</h4>
        <Select
          label="Exit transition"
          value={p.transition || "Cut"}
          options={["Cut", "Red sweep"]}
          change={(transition) => update({ transition })}
        />
        <small>Build to apply. Select a caption to move it in Preview.</small>
      </details>
      <details className="studio">
        <summary>My templates</summary>
        <input
          className="search"
          placeholder="Template name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="secondary wide"
          disabled={!name.trim()}
          onClick={save}
        >
          <Save size={14} /> Save settings
        </button>
        {templates.map((v) => (
          <button
            className="secondary wide"
            key={v.name}
            onClick={async () => {
              try {
                const assets = [...p.assets];
                if (v.logo && !assets.some((a) => a.id === v.logo.id)) {
                  await prepare(v.logo);
                  assets.push(v.logo);
                }
                update({ ...v.fields, assets });
                notify("Template loaded. Build reel to apply.");
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            {v.name}
          </button>
        ))}
      </details>
    </div>
  );
}
export function Progress({ p, update }) {
  return (
    <>
      <h4>Progress bar</h4>
      <Select
        label="Progress bar position"
        value={p.bar ? p.barPosition || "top" : "off"}
        options={[
          ["off", "Off"],
          ["top", "Top"],
          ["bottom", "Bottom"],
        ]}
        change={(v) =>
          update({ bar: v !== "off", barPosition: v === "off" ? "top" : v })
        }
      />
    </>
  );
}
export function Decor({ p, c, patch, update, moving, move }) {
  const words = c.text.trim().split(/\s+/);
  const [action, choose] = useState("redWords");
  const field = c[action] || [];
  const mark = (i) =>
    patch({
      [action]: field.includes(i)
        ? field.filter((j) => j !== i)
        : [...field, i],
      ...(action === "lineWords"
        ? { underline: true, underlineAll: false }
        : {}),
    });
  return (
    <>
      <button
        className={"secondary wide grab " + (moving ? "armed" : "")}
        role="switch"
        aria-checked={moving}
        onClick={move}
      >
        <Move size={16} />
        Move on canvas
      </button>
      {c.group != null &&
        p.clips.some((a) => a.id !== c.id && a.group === c.group) && (
          <Toggle
            name="Move only selected line"
            value={!!c.singleMove}
            change={(singleMove) => patch({ singleMove })}
          />
        )}
      {moving && <small>Drag the pink frame. Hold Alt to ignore guides.</small>}
      <Toggle
        name="Animated underline"
        value={!!c.underline}
        change={(underline) =>
          patch({
            underline,
            ...(underline &&
            !c.lineWords?.length &&
            ((!c.highlight && !c.punch) || c.lineWords != null)
              ? { underlineAll: true, lineWords: undefined }
              : {}),
          })
        }
      />
      <div className="voice-modes">
        <button
          aria-pressed={action === "redWords"}
          onClick={() => choose("redWords")}
        >
          Accent words
        </button>
        <button
          aria-pressed={action === "lineWords"}
          onClick={() => choose("lineWords")}
        >
          Underline words
        </button>
      </div>
      <div className="word-bank">
        {words.map((v, i) => (
          <button
            key={i}
            className={action}
            aria-pressed={field.includes(i)}
            onClick={() => mark(i)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="start-actions">
        <button
          onClick={() => patch({ [action]: undefined, underlineAll: false })}
        >
          Auto
        </button>
        <button
          onClick={() =>
            patch({
              [action]: words.map((_, i) => i),
              ...(action === "lineWords" ? { underline: true } : {}),
            })
          }
        >
          All
        </button>
        <button onClick={() => patch({ [action]: [] })}>None</button>
      </div>
      <details className="studio">
        <summary>Band & stroke</summary>
        <Band style={c} change={patch} />
        {c.hookText && (
          <button
            className="secondary wide"
            onClick={() => {
              const settings = Object.fromEntries(
                [
                  "band",
                  "bandFull",
                  "blur",
                  "outline",
                  "bandColor",
                  "bandOpacity",
                  "bandHeight",
                  "x",
                  "y",
                  "dx",
                  "dy",
                  "align",
                  "size",
                  "font",
                  "anim",
                  "phraseWords",
                ].map((k) => [k, c[k]]),
              );
              update({
                hookStyle: settings,
                clips: p.clips.map((v) =>
                  v.hookText ? { ...v, ...settings } : v,
                ),
              });
            }}
          >
            Apply to hook captions
          </button>
        )}
      </details>
      {c.anim === "Phrases" && (
        <Range
          label="Phrase words"
          min={3}
          max={6}
          v={c.phraseWords || 5}
          change={(phraseWords) => patch({ phraseWords })}
        />
      )}
      {p.logo && (
        <Toggle
          name="Show logo"
          value={!!c.logoReveal}
          change={(logoReveal) => patch({ logoReveal })}
        />
      )}
      <Progress p={p} update={update} />
    </>
  );
}
export function EndControls({ p, c, patch, moving, move, update }) {
  const part = c.part || "android";
  const labels = {
    heading: "N O W   A V A I L A B L E   O N",
    ios: "IOS +",
    android: "ANDROID.",
  };
  return (
    <>
      {c.slate && (
        <>
          <h4>Ending element</h4>
          <Select
            label="Ending element"
            options={[
              ["heading", "Heading"],
              ["ios", "iOS"],
              ["android", "Android"],
              ["stores", "Store boxes"],
              ["logo", "Logo"],
            ]}
            value={part}
            change={(part) => patch({ part })}
          />
          {labels[part] && (
            <input
              className="search"
              aria-label="Ending label"
              value={c.labels?.[part] ?? labels[part]}
              onChange={(e) =>
                patch({ labels: { ...c.labels, [part]: e.target.value } })
              }
            />
          )}
          <h4>Ending font</h4>
          <Select
            label="Ending font"
            value={c.slateFont || "Anton"}
            options={["Anton", "Oswald", "Bebas Neue", "Inter Variable"]}
            change={(slateFont) => patch({ slateFont })}
          />
          <label className="color">
            Accent
            <input
              type="color"
              value={c.slateColor || p.brandColor || "#e00000"}
              onChange={(e) => patch({ slateColor: e.target.value })}
            />
          </label>
          <Toggle
            name="Animated underline"
            value={c.underline !== false}
            change={(underline) => patch({ underline })}
          />
        </>
      )}
      {!p.logo && (
        <small>Upload the original logo in Script → Brand & ending.</small>
      )}
      <button
        className="secondary wide grab"
        role="switch"
        aria-checked={moving}
        onClick={move}
      >
        <Move size={16} />
        Move on canvas
      </button>
      <button
        className="secondary wide"
        onClick={() => patch({ positions: {} })}
      >
        Reset positions
      </button>
      {c.slate && (
        <button
          className="secondary wide"
          onClick={() =>
            update({
              slateStyle: Object.fromEntries(
                [
                  "positions",
                  "labels",
                  "slateFont",
                  "slateColor",
                  "underline",
                ].map((k) => [k, c[k]]),
              ),
              ending: true,
            })
          }
        >
          Use this ending on rebuild
        </button>
      )}
      <Progress p={p} update={update} />
    </>
  );
}
export function DragFrame({ canvas, p, c, time, edit }) {
  const drag = useRef(null),
    [guides, set] = useState([]);
  const [w, h] = dimensions(p.ratio);
  const special = c.slate || c.soloLogo;
  const single = c.group != null && c.singleMove && !special;
  const block = special
    ? partBox(c, w, h)
    : canvas.current &&
      layout(canvas.current.getContext("2d"), p, c, w, h, time);
  const box = single ? block?.boxes?.get(c.id) : block;
  if (!box) return null;
  const pct = (n, total) => (100 * n) / total + "%";
  function begin(e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      box,
      project: p,
      rect: canvas.current.getBoundingClientRect(),
      first: true,
    };
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    const marks = [];
    const snap = (axis, start, size, total, screen) => {
      let distance = (7 * total) / screen,
        delta = 0,
        guide;
      if (!e.altKey)
        for (const f of [0, 0.08, 1 / 3, 0.5, 2 / 3, 0.92, 1]) {
          for (const offset of [size / 2, 0, size]) {
            const shift = f * total - start - offset;
            if (Math.abs(shift) < distance) {
              distance = Math.abs(shift);
              delta = shift;
              guide = f;
            }
          }
        }
      const v = clamp(start + delta, 0, total - size);
      if (guide != null && Math.abs(v - start - delta) < 0.01)
        marks.push({ axis, guide });
      return v;
    };
    const a = d.box;
    const dx =
      ((snap(
        "left",
        a.x + ((e.clientX - d.x) * w) / d.rect.width,
        a.bw,
        w,
        d.rect.width,
      ) -
        a.left) *
        100) /
      w;
    const dy =
      ((snap(
        "top",
        a.y + ((e.clientY - d.y) * h) / d.rect.height,
        a.bh,
        h,
        d.rect.height,
      ) -
        a.top) *
        100) /
      h;
    set(marks);
    edit(
      {
        ...d.project,
        clips: d.project.clips.map((v) =>
          v.id === c.id || (!single && c.group != null && v.group === c.group)
            ? special
              ? {
                  ...v,
                  positions: {
                    ...c.positions,
                    [c.part || "android"]: { dx, dy },
                  },
                }
              : single
                ? { ...v, lineX: dx, lineY: dy }
                : { ...v, dx, dy }
            : v,
        ),
      },
      d.first ? "drag" : false,
    );
    d.first = false;
  }
  function end() {
    drag.current = null;
    set([]);
  }
  return (
    <>
      <div
        className="grab-frame"
        aria-label="Drag caption"
        style={{
          left: pct(box.x, w),
          top: pct(box.y, h),
          width: pct(box.bw, w),
          height: pct(box.bh, h),
        }}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <Move size={16} />
      </div>
      {guides.map((g) => (
        <i
          key={g.axis}
          className={"snap " + g.axis}
          style={{ [g.axis]: g.guide * 100 + "%" }}
        />
      ))}
    </>
  );
}
