import metadata from "./backgrounds/index.json";
import { m2dSetPlate } from "./style.js";

// Emit independent URLs, including in the production worker build.
const files = import.meta.glob(["./backgrounds/variants/*.svg","./backgrounds/*.svg"], {
  eager: true,
  query: "?url",
  import: "default",
});
export async function loadPlate(s, w, h) {
  const selected = m2dSetPlate(
    s.place,
    s.place === "Sunset Beach" || s.light === "Warm" ? "Evening" : s.light,
  );
  if (!selected) return null;
  const image = new Image();
  const variant = files["./backgrounds/variants/" + selected.set + "-" + selected.variant + ".svg"];
  const base = files["./backgrounds/" + selected.set + ".svg"];
  if (!variant && !base) return null;
  image.src = variant || base;
  try {
    await image.decode();
  } catch (error) {
    if (!variant || !base || variant === base) throw error;
    image.src = base;
    await image.decode();
  }
  const canvas = document.createElement("canvas");
  canvas.height = Math.min(1920, Math.max(720, h));
  canvas.width = Math.round((canvas.height * w) / h);
  const scale = Math.max(
    canvas.width / image.width,
    canvas.height / image.height,
  );
  const width = image.width * scale,
    height = image.height * scale;
  // Preserve the floor at the actors' feet in landscape and square projects.
  const anchor =
    metadata.sets.find((x) => x.name === selected.set)
      ?.character_floor_line_y ?? 1536;
  const top = Math.min(
    0,
    Math.max(
      canvas.height - height,
      canvas.height * 0.79 - (height * anchor) / metadata.canvas.height,
    ),
  );
  canvas
    .getContext("2d")
    .drawImage(image, (canvas.width - width) / 2, top, width, height);
  return canvas;
}
