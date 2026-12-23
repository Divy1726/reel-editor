import { charactersFor } from "./castRoles.js";
export const alternateRig = (x) =>
  /^brunette-t\.glb$/i.test(x.file || "") && x.pack !== "Imported";
export function starred(options, ids = [], chosen) {
  const pinned = new Set(ids);
  return options
    .filter((x) => !alternateRig(x) || x.id === chosen || pinned.has(x.id))
    .sort((a, b) => Number(pinned.has(b.id)) - Number(pinned.has(a.id)))
    .map((x) => (pinned.has(x.id) ? { ...x, name: "★ " + x.name } : x));
}

export function groupFor(d, x) {
  const override = d.castGroups?.[x.id];
  if (["Boy", "Girl", "Undefined"].includes(override)) return override;
  if (x.pack === "Imported" || x.pack === "Local") return "Undefined";
  if (
    /^(avaturn|brunette(-t)?|vroid|Vuena-blocky_19_princess)\.glb$/i.test(
      x.file,
    )
  )
    return "Girl";
  if (
    /^(avatarsdk|KayKit-(Barbarian|Knight|Mage|Rogue(_Hooded)?)|Vuena-blocky_\d+_(hero|knight|wizard|pirate))\.glb$/i.test(
      x.file,
    )
  )
    return "Boy";
  return "Undefined";
}
export function castOptions(d, installed, role) {
  const list = charactersFor(d, role).filter((c) => !c.installed);
  for (const item of installed)
    if (
      !item.error &&
      groupFor(d, item) === role &&
      !list.some((c) => c.id === item.id)
    )
      list.push(item);
  return list;
}
