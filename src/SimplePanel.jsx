import React from "react";
import { AudioLines, ImagePlus, Clapperboard, X } from "lucide-react";
import { cache } from "./media";
import { clock, scriptCues } from "./model";

export default function SimplePanel({ p, change, upload, build, preview }) {
  const voice = p.assets.find((a) => a.id === p.voice);
  const visuals = p.inserts.map((insert) =>
    p.assets.find((a) => a.id === insert.id),
  );
  let count = 0,
    error = "";
  try {
    count = scriptCues(p).length;
  } catch (e) {
    error = e.message;
  }
  if (count && visuals.length > count)
    error = "Use up to one image or meme per spoken line.";
  const ready = p.clips.length > 0;
  return (
    <aside className="quick">
      <div className="scroll">
        <h2>Create a reel</h2>
        <p>
          Start with the part you want to show. Each line becomes one caption.
        </p>
        <div className="quick-label">
          Voiceover <small>Optional</small>
        </div>
        <div className="quick-audio">
          <button
            className="quick-upload"
            aria-label={voice ? "Replace voiceover" : "Add voiceover"}
            onClick={() => upload("voice")}
          >
            <AudioLines size={19} />
            <span className="truncate">{voice?.name || "Add voiceover"}</span>
            {voice && <small>{clock(voice.duration)}</small>}
          </button>
          {voice && (
            <button
              aria-label="Remove voiceover"
              onClick={() => change({ voice: "" })}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <label className="quick-label" htmlFor="simple-script">
          Script{" "}
          <small>
            {count} {count === 1 ? "line" : "lines"}
          </small>
        </label>
        <textarea
          id="simple-script"
          className="scriptbox"
          placeholder="Paste your text here, one line at a time."
          value={p.script}
          onChange={(e) => change({ script: e.target.value })}
        />
        <div className="quick-label">
          Images & memes <small>Optional</small>
        </div>
        <button className="quick-upload" onClick={() => upload("insert")}>
          <ImagePlus size={18} />
          Add images or memes
        </button>
        {visuals.length > 0 && (
          <div className="quick-images">
            {visuals.map((asset, i) => (
              <button
                key={asset.id}
                title={"Remove " + asset.name}
                aria-label={"Remove " + asset.name}
                onClick={() =>
                  change({
                    inserts: p.inserts.filter((_, index) => index !== i),
                  })
                }
              >
                {asset.type === "video" ? (
                  <video muted playsInline src={cache.get(asset.id)?.url} />
                ) : (
                  <img alt="" src={cache.get(asset.id)?.url} />
                )}
                <X size={14} />
              </button>
            ))}
          </div>
        )}
        {error && (
          <p className="quick-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="quick-bottom">
        <small>
          {voice
            ? "Auto-sync follows the voiceover."
            : "Text timing is automatic."}
        </small>
        <button
          className="primary wide"
          disabled={!count || !!error}
          onClick={build}
        >
          <Clapperboard size={17} />
          Build reel
        </button>
        {ready && (
          <button className="secondary wide quick-edit" onClick={preview}>
            Preview reel
          </button>
        )}
      </div>
    </aside>
  );
}
