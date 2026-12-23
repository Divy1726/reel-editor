import { instructions } from "./story.js";
import { charactersFor } from "./castRoles.js";

const clean = (name) => name.trim().toLowerCase();
// Explicit bindings take precedence. Never guess between duplicate names.
export function matchingPerson(d, line) {
  if (!line.speakerName || line.who === "Narrator") return;
  const pool = charactersFor(
    { ...d, people: (d.people || []).filter((p) => p.roles) },
    line.who,
  );
  const name = clean(line.speakerName);
  const exact = pool.filter((p) => clean(p.name) === name);
  const matches = exact.length
    ? exact
    : pool.filter(
        (p) => p.portrait && clean(p.name).split(" ").at(-1) === name,
      );
  if (matches.length === 1) return matches[0];
}
function personFor(d, line) {
  const binding = d.speakers?.[speakerKey(line)];
  return (
    binding?.person || (binding?.inherit ? undefined : matchingPerson(d, line))
  );
}
export function discussion(lines, d) {
  const groups = new Map();
  if (!lines.some((l) => l.groupNames)) return groups;
  const names = new Map();
  for (const l of lines) {
    if (!l.speakerName || l.who === "Narrator") continue;
    const id = clean(l.speakerName);
    if (names.has(id) && names.get(id).who !== l.who)
      throw Error(
        "Keep " + l.speakerName + " in one role throughout the script.",
      );
    names.set(id, l);
  }
  lines.forEach((l, i) => {
    if (!l.groupNames) return;
    const err = (message) => {
      throw Error("Group on line " + (i + 1) + ". " + message);
    };
    if (!l.hook && lines.some((x) => x.hook))
      err("Keep group tags inside the animated hook.");
    if (l.groupNames.length < 2 || l.groupNames.length > 5)
      err("Use 2 to 5 names separated by |.");
    const group = l.groupNames.map((name) => {
      const member = names.get(clean(name));
      if (!member)
        err(
          "Add a named speaker tag for " +
            (name || "each person") +
            ", such as [boy: Arlo] or [girl: Nia].",
        );
      const person = personFor(d, member);
      if (!person)
        err("Choose a character for " + name + " under Named speakers.");
      return {
        name: member.speakerName,
        role: member.who,
        person,
        speaking: l.who !== "Narrator" && speakerKey(member) === speakerKey(l),
      };
    });
    if (new Set(group.map((m) => m.person.id)).size !== group.length)
      err("Use a different character for each name.");
    if (l.who !== "Narrator" && !group.some((m) => m.speaking))
      err("Include the named speaker in the group.");
    groups.set(i, group);
  });
  return groups;
}
export const speakerKey = (line) =>
  line.speakerName ? line.who + ":" + line.speakerName.toLowerCase() : null;
export function speakerVoice(d, line) {
  const id = d.speakers?.[speakerKey(line)]?.voice;
  if (
    id === "default" ||
    d.voices?.some((v) => v.id === id && v.roles?.includes(line.who))
  )
    return id;
  return d.map[line.who];
}
export function castDialogue(shots, lines, d) {
  const groups = discussion(lines, d);
  const roster = {};
  let lineIndex = -1;
  for (const shot of shots) {
    while (lineIndex < shot.line && lineIndex + 1 < lines.length) {
      const line = lines[++lineIndex];
      if (line.who === "Narrator") continue;
      roster[line.who] = personFor(d, line);
    }
    const line = lines[shot.line];
    if (line?.speakerName) shot.speakerName = line.speakerName;
    if (shot.locked) continue;
    if (groups.has(shot.line) && !shot.silentReveal) {
      shot.discussion = groups.get(shot.line);
      if (!shot.edited) {
        const tags = instructions(line.direction);
        for (const key of ["place", "action", "mood", "light", "crowd"])
          if (tags[key]) shot[key] = tags[key];
      }
      Object.assign(shot, {
        actor: "Both",
        focus: "Performance",
        lens: "Wide",
        hidden: false,
        offscreen: false,
        sofa: false,
        family: false,
        extra: undefined,
        action: [
          "Sit",
          "Stand",
          "React",
          "Listen",
          "Talk",
          "Point",
          "Wave",
          "Clap",
          "Laugh",
          "Shrug",
        ].includes(shot.action)
          ? shot.action
          : "Talk",
      });
    } else delete shot.discussion;
    const roles = { ...shot.roleCast };
    for (const role of ["Boy", "Girl"]) {
      if (
        shot.autoSpeaker?.[role] &&
        roles[role]?.id === shot.autoSpeaker[role]
      )
        delete roles[role];
    }
    const auto = {};
    for (const [role, person] of Object.entries(roster)) {
      if (shot.autoSpeaker?.[role] === null) {
        auto[role] = null;
        continue;
      }
      if (
        !person ||
        roles[role] ||
        !(shot.actor === role || shot.actor === "Both")
      )
        continue;
      roles[role] = person;
      auto[role] = person.id;
    }
    if (Object.keys(roles).length) shot.roleCast = roles;
    else delete shot.roleCast;
    if (Object.keys(auto).length) shot.autoSpeaker = auto;
    else delete shot.autoSpeaker;
  }
  return shots;
}
