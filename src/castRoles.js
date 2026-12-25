import { originals, guestCast } from "./characters.js";

import { stageTwoForRole } from "./stageTwoCast.js";
import { politicalCast } from "./politicalCast.js";
export const castRoles = ["Boy", "Girl"];
export const speakerRoles = [...castRoles, "Narrator"];
export const turbo = { id: "default", name: "Turbo original" };
const builtIns = [...originals, ...guestCast];
const actorRole = {
  boy: "Boy",
  girl: "Girl",
  arlo: "Boy",
  nia: "Girl",
  kian: "Boy",
  mira: "Girl",
};

export const voicesFor = (d, role) => [
  turbo,
  ...d.voices.filter((v) => v.roles.includes(role)),
];
export const charactersFor = (d, role) => [
  ...builtIns.filter((c) => actorRole[c.id] === role),
  ...d.people.filter((c) => c.roles.includes(role)),
  ...stageTwoForRole(role),
  ...(role === "Boy" ? politicalCast : []),
];

// Old drafts did not label imports. Keep deliberate assignments (including
// sharing) and leave unused recordings for the user to sort by ear.
export function withLibraryRoles(d) {
  const people = d.people.map((person) =>
    person.roles
      ? person
      : {
          ...person,
          roles: castRoles.filter((role) => d.cast[role] === person.id),
        },
  );
  const voices = d.voices.map((v) =>
    v.roles
      ? v
      : {
          ...v,
          roles: speakerRoles.filter(
            (role) =>
              d.map[role] === v.id ||
              (role !== "Narrator" &&
                charactersFor({ people }, role).some(
                  (c) => d.linked[c.id] === v.id,
                )),
          ),
        },
  );
  return { ...d, people, voices };
}

export function chooseCharacter(d, role, value) {
  const linked = d.linked[value];
  return {
    ...(stageTwoForRole(role).some((x) => x.id === value) &&
      !["M2D", "Toon"].includes(d.look) ? { look: "M2D" } : {}),
    cast: { ...d.cast, [role]: value },
    ...(linked && voicesFor(d, role).some((v) => v.id === linked)
      ? { map: { ...d.map, [role]: linked } }
      : {}),
  };
}

// Removing an item from a role only resets that role's assignment. A
// recording linked to another character stays linked while they share a role.
export function changeRoles(d, kind, id, roles) {
  const items = roles
    ? d[kind].map((item) => (item.id === id ? { ...item, roles } : item))
    : d[kind].filter((item) => item.id !== id);
  const updated = { ...d, [kind]: items };
  const map = { ...d.map },
    cast = { ...d.cast },
    linked = { ...d.linked };
  const voice = kind === "voices";
  for (const role of voice ? speakerRoles : castRoles) {
    if ((voice ? map : cast)[role] !== id || roles?.includes(role)) continue;
    if (voice) map[role] = turbo.id;
    else cast[role] = role.toLowerCase();
  }
  for (const [actor, sample] of Object.entries(linked)) {
    if ((voice ? sample : actor) !== id) continue;
    if (
      !castRoles.some(
        (role) =>
          charactersFor(updated, role).some((c) => c.id === actor) &&
          voicesFor(updated, role).some((v) => v.id === sample),
      )
    )
      delete linked[actor];
  }
  return { [kind]: items, map, cast, linked };
}
