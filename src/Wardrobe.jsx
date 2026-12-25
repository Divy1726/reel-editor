import React from "react";
import { tailoring } from "./politicalCast.js";
import {
  eveningLooks,
  eveningFor,
  supportsEvening,
  lengths,
} from "./eveningLooks.js";
import { Shirt } from "lucide-react";
import { outfits, resolveOutfit, wear, wardrobeKey } from "./wardrobe.js";

const names = Object.fromEntries(outfits.map(({ id, name }) => [id, name]));
const stageStyles = ["original", "denim", "club", "lounge", "trail", "formal"];
const choices = [...outfits].sort((a, b) => a.name.localeCompare(b.name));

export function Wardrobe({
  d,
  cast,
  roles,
  activeRole,
  update,
  preview,
  rules,
  scene,
  shot,
  expanded = false,
}) {
  const local = !!shot;
  const base = local ? "Inherit" : "Auto";
  const values = (shot || d).wardrobe || {};
  const keyFor = (role) => local ? role : wardrobeKey(role, cast[role]);
  const custom = roles.map(keyFor).some(
    (r) =>
      (values[r]?.style && values[r].style !== base) ||
      values[r]?.color ||
      values[r]?.accent ||
      ["On", "Off"].includes(values[r]?.glasses),
  );
  const content = (
    <>
      <p>
        {local
          ? "Only this shot changes. Choose Reel setting to follow the rest of the reel."
          : "Auto follows the brief, scene tags and location. Choose an outfit to keep it across the reel."}
      </p>
      {activeRole && (
        <div className="sr-roles" role="group" aria-label="Wardrobe role">
          {roles.map((r) => (
            <button
              type="button"
              key={r}
              aria-label={r + " wardrobe"}
              aria-pressed={activeRole === r}
              onClick={() => preview(r)}
            >
              {r}
              <small>{cast[r].name}</small>
            </button>
          ))}
        </div>
      )}
      <div className="sr-wardrobe-list">
        {(activeRole ? [activeRole] : roles).map((role) => {
          const selected = values[keyFor(role)] || {};
          const actorHere = shot?.roleCast?.[role] || cast[role];
          const available = supportsEvening(actorHere, role);
          const current =
            !available && eveningFor(selected.style)
              ? base
              : selected.style || base;
          const special = available && eveningFor(current);
          const label = role + (local ? " shot" : "");
          const focus = () => preview?.(role);
          const change = (fields) => {
            focus();
            update({ wardrobe: { ...values, [keyFor(role)]: fields } });
          };
          const set = (fields) => change({ ...selected, ...fields });
          if (
            available ||
            actorHere.plainShirt ||
            (actorHere.model && /^(AvatarSDK|Avaturn)$/i.test(actorHere.name))
          )
            return (
              <div className="sr-outfit" key={role}>
                <label>
                  {label} outfit <small>{actorHere.name}</small>
                  <select
                    aria-label={label + " outfit"}
                    onFocus={focus}
                    value={current}
                    onChange={(e) =>
                      set({
                        style: e.target.value,
                        color: undefined,
                        bottom: undefined,
                      })
                    }
                  >
                    {local && <option value="Inherit">Reel setting</option>}
                    <option value="Auto">Auto</option>
                    {available && (
                      <optgroup label="Evening & beach">
                        {eveningLooks.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {actorHere?.stageTwo && (
                      <optgroup label={actorHere.show}>
                        {actorHere.looks.map((look, i) => (
                          <option key={look.id} value={stageStyles[i]}>
                            {actorHere.name} - {look.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {choices.filter((item) => !actorHere?.stageTwo || !stageStyles.includes(item.id)).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {label} clothing color
                  <input
                    onFocus={focus}
                    type="color"
                    value={
                      selected.color ||
                      special?.color ||
                      resolveOutfit(local ? shot : scene(role), role, d, rules)
                        .color ||
                      "#20716b"
                    }
                    onChange={(e) => set({ color: e.target.value })}
                  />
                </label>
                {special && (
                  <label>
                    {label} bottom
                    <select
                      aria-label={label + " bottom"}
                      value={
                        lengths(special).includes(selected.bottom)
                          ? selected.bottom
                          : lengths(special)[0]
                      }
                      onFocus={focus}
                      onChange={(e) => set({ bottom: e.target.value })}
                    >
                      {lengths(special).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                )}
                {special && (
                  <small>
                    Fitted to {actorHere.name} · Clothing prints appear on the bottom. Use the character pencil to edit them.
                  </small>
                )}
                <button onClick={() => set({ color: undefined })}>
                  Reset color
                </button>
              </div>
            );
          if (actorHere.model)
            return (
              <p key={role}>{actorHere.name} uses its imported 3D clothing.</p>
            );
          const look = resolveOutfit(
            local ? shot : scene(role),
            role,
            d,
            rules,
          );
          const actor = shot?.roleCast?.[role] || cast[role];
          const colors = wear(actor, look, role);
          if (actor.portrait) {
            return (
              <div key={role} className="sr-outfit">
                <label>
                  {role} outfit <small>{actor.name}</small>
                  <select
                    aria-label={label + " outfit"}
                    onFocus={focus}
                    value={
                      local && !selected.signature
                        ? "Inherit"
                        : actor.looks.includes(selected.signature)
                          ? selected.signature
                          : actor.looks[0]
                    }
                    onChange={(e) =>
                      change(
                        e.target.value === "Inherit"
                          ? {}
                          : { style: "original", signature: e.target.value },
                      )
                    }
                  >
                    {local && <option value="Inherit">Reel setting</option>}
                    {actor.looks.map((id) => (
                      <option key={id} value={id}>
                        {tailoring[id][0]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="sr-fabric-colors">
                  {["color", "accent"].map((key, i) => (
                    <label key={key}>
                      <input
                        type="color"
                        aria-label={label + (i ? " trim color" : " main color")}
                        value={i ? colors.trim : colors.jacket}
                        onFocus={focus}
                        onChange={(e) =>
                          set({
                            style: "original",
                            signature: colors.signature,
                            [key]: e.target.value,
                          })
                        }
                      />
                      {i ? "Trim" : "Main"}
                    </label>
                  ))}
                  {(selected.color || selected.accent) && (
                    <button
                      type="button"
                      onClick={() =>
                        set({ color: undefined, accent: undefined })
                      }
                    >
                      Reset colors
                    </button>
                  )}
                </div>
              </div>
            );
          }
          const inline = current === "Inherit";
          const hasTint = !!(selected.color || selected.accent);
          return (
            <div key={role} className="sr-outfit">
              <label>
                {role} outfit
                <small>
                  {inline || current === "Auto"
                    ? names[look.style]
                    : cast[role].name}
                </small>
                <select
                  aria-label={label + " outfit"}
                  value={current}
                  onFocus={focus}
                  onChange={(e) =>
                    change({
                      style: e.target.value,
                      glasses:
                        e.target.value === "Inherit"
                          ? undefined
                          : selected.glasses,
                    })
                  }
                >
                  {local && <option value="Inherit">Reel setting</option>}
                  <option value="Auto">Auto</option>
                  {choices.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              {!inline && (
                <>
                  <div className="sr-fabric-colors">
                    <label>
                      <input
                        type="color"
                        value={colors.jacket}
                        aria-label={label + " main color"}
                        onFocus={focus}
                        onChange={(e) => set({ color: e.target.value })}
                      />
                      Main
                    </label>
                    {look.style !== "original" && (
                      <label>
                        <input
                          type="color"
                          value={colors.trim}
                          aria-label={label + " trim color"}
                          onFocus={focus}
                          onChange={(e) => set({ accent: e.target.value })}
                        />
                        Trim
                      </label>
                    )}
                    {hasTint && (
                      <button
                        type="button"
                        onClick={() =>
                          set({ color: undefined, accent: undefined })
                        }
                      >
                        Reset colors
                      </button>
                    )}
                  </div>
                  <label className="sr-fabric-shades">
                    Sunglasses
                    <select
                      aria-label={label + " sunglasses"}
                      value={selected.glasses || "Auto"}
                      onFocus={focus}
                      onChange={(e) => set({ glasses: e.target.value })}
                    >
                      <option value="Auto">Auto</option>
                      <option value="On">On head</option>
                      <option value="Off">Off</option>
                    </select>
                  </label>
                </>
              )}
            </div>
          );
        })}
      </div>
      {!local && (
        <p>
          Try “Boy in a navy suit. Girl in a red dress.” Use Scenes to change a
          single shot.
        </p>
      )}
    </>
  );
  const header = (
    <>
      <Shirt size={16} /> Wardrobe{" "}
      <span>
        {custom ? "Custom" : local ? "Reel setting" : "Auto"}
        {!local &&
          " · " +
            (outfits.length -
              1 +
              (roles.some((r) => supportsEvening(cast[r], r))
                ? eveningLooks.length
                : 0)) +
            " outfits"}
      </span>
    </>
  );
  return expanded ? (
    <section className="sr-wardrobe">
      <h3>{header}</h3>
      {content}
    </section>
  ) : (
    <details className="sr-wardrobe">
      <summary>{header}</summary>
      {content}
    </details>
  );
}
