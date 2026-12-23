// Named dialogue uses two physical stage positions. Keep identities separate
// from staging so phone listeners and hidden reveals do not change speakers.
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
  const roster = {};
  let lineIndex = -1;
  for (const shot of shots) {
    while (lineIndex < shot.line && lineIndex + 1 < lines.length) {
      const line = lines[++lineIndex];
      if (line.who === "Narrator") continue;
      roster[line.who] = d.speakers?.[speakerKey(line)]?.person;
    }
    const line = lines[shot.line];
    if (line?.speakerName) shot.speakerName = line.speakerName;
    if (shot.locked) continue;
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
