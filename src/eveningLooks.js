// Fitted to the bundled adult Avaturn and Brunette rigs. Keep these out of automatic outfit matching.
export const eveningLooks = [
  ["emerald", "Emerald sweetheart", "00614b", "ffcf77"],
  ["scarlet", "Scarlet satin wrap", "b00b2b", "ffd38c"],
  ["noir", "Midnight lace", "241a2b", "e1bb85"],
  ["pearl", "Ivory halter", "fff2df", "ba8239"],
  ["orchid", "Orchid velvet", "652087", "f9c995"],
  ["lagoon", "Lagoon bikini", "00869a", "ffde95", true],
  ["coral", "Coral bikini", "ee4051", "ffdc9a", true],
  ["onyx", "Onyx bikini", "191723", "edbd67", true],
].map(([id, name, color, trim, swim = false]) => ({
  id: "coast-" + id,
  name: name + " 🌶️",
  color: "#" + color,
  trim: "#" + trim,
  swim,
}));
export const eveningFor = (id) => eveningLooks.find((x) => x.id === id);
export const supportsEvening = (actor, role) =>
  role === "Girl" &&
  !!actor?.installed &&
  !!actor.model &&
  ["Avaturn","Brunette","Brunette T"].includes(actor.name);
export function lengths(item) {
  return item.swim
    ? ["Swim briefs", "Shorts", "¾ leggings"]
    : ["Short skirt", "¾ skirt", "Shorts", "¾ leggings"];
}
export function fittedLook(c, look, role) {
  const item = eveningFor(look?.style);
  if (!item || !supportsEvening(c, role)) return;
  const options = lengths(item);
  const bottom = options.includes(look.bottom) ? look.bottom : options[0];
  return {
    ...c,
    ...(c.print && { print: { ...c.print, area: "Lower" } }),
    shirtTint: look.color || item.color,
    trim: look.accent || item.trim,
    inner: item.color,
    pattern: item.id,
    cut: bottom.endsWith("skirt") ? "dress" : "tank",
    bottom,
    swim: item.swim,
  };
}
