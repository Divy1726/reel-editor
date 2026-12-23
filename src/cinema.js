// Analytic camera paths: the same frame is reproducible without a warm-up pass.
export const lighting = [
  "Auto",
  "Soft studio",
  "Golden hour",
  "Moonlight",
  "Neon split",
  "Noir",
];
export function lightingFor(s) {
  if (lighting.includes(s.grade) && s.grade !== "Auto") return s.grade;
  const note = [s.direction, s.note, s.timing?.notes]
    .filter(Boolean)
    .join(" | ");
  return (
    lighting
      .slice(1)
      .find((name) =>
        note
          .split(/[|,.;]/)
          .some(
            (part) =>
              !/\b(no|never|avoid|not|without)\b/i.test(part) &&
              part.toLowerCase().includes(name.toLowerCase()),
          ),
      ) || "Auto"
  );
}
const palette = {
  "Soft studio": [0xfff1e4, 0xe9f1ff, 0xfff9f3, 0.83, 1.37],
  "Golden hour": [0xffbc74, 0xff8061, 0xffdcc4, 1.06, 0.91],
  Moonlight: [0xa2caff, 0x7f94ff, 0x93acff, 0.76, 0.68],
  "Neon split": [0xff75aa, 0x54e6ff, 0xbdb3ff, 1.03, 0.75],
  Noir: [0xe2eafe, 0xffd7ad, 0xb4c7e4, 1.16, 0.36],
};
export function relight(scene, s) {
  const colors = palette[lightingFor(s)];
  if (!colors) return;
  const [key, rim, sky, power, fill] = colors;
  let direct = 0;
  scene.traverse((o) => {
    if (o.isDirectionalLight) {
      o.color.set(direct++ ? rim : key);
      o.intensity *= power;
    } else if (o.isHemisphereLight || o.isAmbientLight) {
      o.color.set(sky);
      o.intensity *= fill;
    } else if (o.isPointLight && !o.castShadow) {
      o.intensity *= Math.min(fill, 1);
    }
  });
}
export function cinemaMove(mode, t) {
  if (mode === "Dolly zoom")
    return { yaw: 0, scale: 1, dolly: 1.16 - 0.36 * t };
  if (mode === "Orbit reveal")
    return { yaw: 0.85 * (1 - t) ** 2, scale: 1.24 - 0.26 * t };
  if (mode === "Follow") return { yaw: -0.105, scale: 1.04, lead: 0.18 };
  if (mode === "Crane down")
    return { yaw: 0.12 * (1 - t), scale: 1.1 - 0.1 * t, rise: 1.12 * (1 - t) };
}
export function cameraCompensation(camera, focus, factor) {
  camera.position.sub(focus).multiplyScalar(factor).add(focus);
  camera.zoom *= factor;
  camera.updateProjectionMatrix();
}
