import { drawnSets } from "./catalog.js";
const byId = new Map(drawnSets.map((row) => [row[0], row]));
const names = new Map(
  drawnSets.flatMap((row) =>
    [row[0], row[1].toLowerCase()].map((name) => [name, row]),
  ),
);
const reserved = new Set([
  "Cafe",
  "Home",
  "Beach",
  "Sunset Beach",
  "Street",
  "Bedroom",
  "Nightclub",
  "Club",
  "Library",
  "Office",
  "Meeting Room",
  "Beach Party",
]);
export function setFor(s, d) {
  if (d.look !== "M2D" || s.customWorld) return;
  const chunks = (s.direction || "")
    .toLowerCase()
    .split("|")
    .map((x) => x.trim());
  const named = chunks.find((x) => x.startsWith("set:"));
  if (named) return names.get(named.slice(4).trim())?.[0];
  const explicit = chunks
    .map((x) => names.get(x))
    .find((row) => row && !reserved.has(row[1]));
  if (explicit) return explicit[0];
  const picked = byId.get(d.drawnSet);
  if (picked && picked[2] === s.place) return picked[0];
  if (!reserved.has(s.place)) return names.get(s.place?.toLowerCase())?.[0];
}
export function currentSet(d) {
  const row = d.look === "M2D" && byId.get(d.drawnSet);
  return row && row[2] === d.world ? row : null;
}
