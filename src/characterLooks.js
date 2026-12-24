export const characterLooks = [
  { id: "Toon", label: "2D", name: "Pure 2D · Cartoon" },
  { id: "M2D", label: "M2D", name: "M2D · Absurd cartoon" },
  { id: "Clay", label: "3D", name: "Clay 3D" },
  { id: "Facet", label: "Low 3D", name: "Low poly 3D" },
];

export const createLooks = [
  ...characterLooks,
  { id: "Ink", name: "Ink · 2D cast in 3D" },
];

// Only the hand-drawn rig is a front-facing card. Other Ink actors retain
// their native skeleton and project into illustrated cels at draw time.
export function flatCast(look, person) {
  return (
    !person?.model &&
    (look === "Toon" || look === "M2D" || (look === "Ink" && !person?.portrait))
  );
}
