import { politicalCast } from "./politicalCast.js";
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
  if (x.stageTwo) return x.role;
  const override = d.castGroups?.[x.id];
  const name = x.name?.trim() || "";
  if (/^(Brunette( T)?|Avaturn|VRoid|Princess · Blocky)$/i.test(name))
    return "Girl";
  if (/^AvatarSDK$/i.test(name)) return "Boy";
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
// Migrate stale cross-role selections without touching the generated shots or assets.
export function repairCast(d, installed) {
  const cast = { ...d.cast },
    speakers = { ...d.speakers };
  const mismatched = (role, person) => {
    if (!person) return false;
    if (politicalCast.some((x) => x.id === person.id)) return role !== "Boy";
    const item = installed.find((x) => x.id === person.id);
    if (!item && !person.installed && !person.model) return false;
    const group = groupFor(d, item || person);
    return group !== "Undefined" && group !== role;
  };
  let changed = false;
  for (const role of ["Boy", "Girl"]) {
    if (
      mismatched(
        role,
        d.people.find((x) => x.id === cast[role]) || politicalCast.find((x) => x.id === cast[role]),
      )
    ) {
      cast[role] = role.toLowerCase();
      changed = true;
    }
  }
  for (const [key, binding] of Object.entries(speakers)) {
    const role = key.split(":")[0];
    if (["Boy", "Girl"].includes(role) && mismatched(role, binding.person)) {
      speakers[key] = { ...binding, person: undefined };
      changed = true;
    }
  }
  return changed ? { cast, speakers } : null;
}

export function castOptions(d, installed, role) {
  const list = charactersFor(d, role).filter(
    (c) =>
      !c.installed &&
      (!c.model || ["Undefined", role].includes(groupFor(d, c))),
  );
  for (const item of installed)
    if (
      !item.error &&
      groupFor(d, item) === role &&
      !list.some((c) => c.id === item.id)
    )
      list.push(item);
  return list;
}
