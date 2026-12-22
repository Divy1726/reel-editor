import { dancePose } from "./dance.js";
import * as T from "three";
import { worldInfo } from "./worldCatalog.js";
import { coast } from "./coast.js";
import { festival } from "./venues.js";
import { district, wild, cabin } from "./district.js";
import { interior } from "./interiors.js";
import { addBackdrop } from "./worldAssets.js";

// A crowd shares geometry and material across heads, bodies, hands and feet.
// Paths and gestures are evaluated at absolute reel time, not accumulated frames.
function backgroundCast(k, scene, mode, info) {
  if (mode === "Off") return;
  const dance = mode === "Party",
    count = mode === "Light" ? 3 : mode === "Busy" ? 8 : 12;
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 7),
    new T.MeshStandardMaterial({ roughness: 0.88 }),
    count * (dance ? 21 : 15),
  );
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  scene.add(mesh);
  const transform = new T.Object3D();
  const skins = ["#9e532f", "#f5b679", "#67331f", "#b87754"],
    shirts = ["#ff7e53", "#058b8a", "#684fce", "#efcb76", "#ae4d83", "#2b5569"];
  const group = Array.from({ length: count }, (_, i) => ({
    offset: k.random() * 6.283,
    scale: dance
      ? 0.61 + 0.146 * (0.5 + 0.5 * Math.sin(i * 4.37))
      : 0.65 + k.random() * 0.185,
    skin: skins[i % skins.length],
    shirt: shirts[(i * 5) % shirts.length],
  }));
  let colored = false;
  const color = new T.Color();
  return (t, travel) => {
    let n = 0;
    const part = (x, y, z, w, h, d, angle, c) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.z = angle;
      transform.updateMatrix();
      if (!colored) mesh.setColorAt(n, color.set(c));
      mesh.setMatrixAt(n++, transform.matrix);
    };
    for (const [i, { offset, scale: a, skin, shirt }] of group.entries()) {
      const dir = i % 2 ? 1 : -1,
        beat = t * 2 * Math.PI + offset;
      const crossing =
        !dance && ["city", "classic", "nature"].includes(info?.kind);
      const row = Math.floor(i / 6),
        col = (i >> 1) % 3;
      const x = dance
        ? dir * (1.065 + col * 0.87 + 0.496 * row)
        : crossing
          ? ((((i * 13) / count + t * 0.64) % 13) - 6.5) * dir + travel
          : dir * (0.86 + col * 0.74 + 0.413 * row) + 0.092 * Math.sin(beat);
      const z =
        info?.kind === "shore"
          ? -0.719 - row * 0.733 - 0.077 * col
          : info?.kind === "city"
            ? -3.73
            : -1.06 - row * 0.756 - 0.121 * col;
      if (dance) {
        const { shift, dip, swivel, limbs } = dancePose(i, t);
        const h = 1.19 + dip;
        const hair = ["#381d2b", "#482238", "#8f4026", "#251b31", "#67341b"][
          i % 5
        ];
        const joint = (dx, dy, dz, w, ht, d, ang, c) =>
          part(x + dx * a, dy * a, z + dz * a, w * a, ht * a, d * a, ang, c);
        const bone = (x1, y1, z1, x2, y2, w, c) =>
          joint(
            (x1 + x2) / 2,
            (y1 + y2) / 2,
            z1,
            w,
            Math.hypot(y2 - y1, x2 - x1) * 0.55 + 0.021,
            w,
            Math.atan2(x2 - x1, y1 - y2),
            c,
          );
        const hx = shift * 1.25;
        joint(shift, h, 0, 0.305, 0.47, 0.198, -shift, shirt);
        joint(hx, h + 0.749, 0, 0.346, 0.365, 0.337, swivel, skin);
        joint(hx, h + 0.916, -0.063, 0.374, 0.286, 0.361, swivel, hair);
        joint(
          hx + 0.156 * dir,
          h + 1.091,
          -0.088,
          0.18,
          i % 2 ? 0.17 : 0.098,
          0.181,
          0.17,
          hair,
        );
        joint(
          hx + swivel * 0.31,
          h + 0.645,
          0.319,
          0.079,
          0.037,
          0.021,
          swivel,
          "#66283b",
        );
        for (const { q, lift, step, upper, lower } of limbs) {
          const foot = 0.179 * q + step,
            ankle = 0.092 + 0.119 * lift,
            knee = 0.147 * q + shift * 0.68 + 0.074 * lift;
          bone(foot, ankle, 0, knee, 0.504, 0.109, "#272638");
          bone(knee, 0.504, 0, shift + 0.116 * q, h - 0.313, 0.124, "#302e4b");
          joint(
            foot,
            ankle,
            0.049,
            0.137,
            0.089,
            0.195,
            0.13 * lift,
            "#1d1c31",
          );
          const sx = shift + q * 0.234,
            sy = h + 0.207;
          const ex = sx + Math.sin(upper) * 0.336,
            ey = sy - Math.cos(upper) * 0.336;
          const hand = ex + Math.sin(lower) * 0.306,
            hy = ey - Math.cos(lower) * 0.306;
          bone(sx, sy, 0.078, ex, ey, 0.099, shirt);
          bone(ex, ey, 0.126, hand, hy, 0.081, skin);
          joint(hand, hy, 0.136, 0.101, 0.114, 0.113, lower, skin);
          joint(
            hx + 0.121 * q + swivel * 0.31,
            h + 0.771 + q * 0.1 * swivel,
            0.318,
            0.031,
            0.046,
            0.031,
            swivel,
            "#211627",
          );
          joint(
            hx + 0.287 * q,
            h + 0.754,
            -0.012,
            0.097,
            0.109,
            0.093,
            0,
            skin,
          );
        }
        continue;
      }
      const dip = 0.04 * Math.sin(t * 2 + offset);
      const h = 1.24 + dip;
      const person = (dx, y, dz, w, ht, d, angle, c) =>
        part(x + dx * a, y * a, z + dz * a, w * a, ht * a, d * a, angle, c);
      person(0, h, 0, 0.327, 0.5, 0.21, 0.1 * Math.cos(beat), shirt);
      person(0, h + 0.776, 0, 0.367, 0.392, 0.346, 0, skin);
      person(
        0,
        h + 0.936,
        -0.043,
        0.396,
        0.324,
        0.377,
        0,
        i % 2 ? "#2d1927" : "#49262b",
      );
      for (const q of [-1, 1]) {
        const step = crossing ? Math.sin(beat * 0.78) * q : 0,
          leg = crossing ? 0.092 * step : q * 0.05;
        person(
          0.15 * q + 0.051 * step,
          0.495,
          leg,
          0.121,
          0.471,
          0.112,
          q * 0.111 + 0.132 * step,
          "#25243c",
        );
        person(
          0.204 * q + 0.112 * step,
          0.088 + 0.052 * Math.max(0, step),
          leg + 0.055,
          0.124,
          0.082,
          0.171,
          0,
          "#20202b",
        );
        const angle = 0.24 * q + 0.18 * Math.sin(beat);
        person(
          q * 0.267 + 0.31 * Math.sin(angle),
          h + 0.23 - 0.31 * Math.cos(angle),
          0,
          0.095,
          0.393,
          0.109,
          angle,
          shirt,
        );
        person(
          q * 0.267 + 0.64 * Math.sin(angle),
          h + 0.23 - 0.64 * Math.cos(angle),
          0,
          0.113,
          0.119,
          0.116,
          0,
          skin,
        );
        person(0.122 * q, h + 0.77, 0.316, 0.03, 0.045, 0.045, 0, "#281b31");
      }
      person(0, h + 0.621, 0.336, 0.076, 0.022, 0.019, 0, "#652131");
      person(
        0.19 * (i % 2 ? 1 : -1),
        h + 1.142,
        -0.074,
        i % 3 === 0 ? 0.196 : 0.135,
        i % 3 === 0 ? 0.184 : 0.108,
        0.195,
        0.21,
        i % 2 ? "#2d1927" : "#49262b",
      );
    }
    colored = true;
    mesh.instanceMatrix.needsUpdate = true;
  };
}
function weather(k, scene, kind) {
  if (kind === "Fog") {
    scene.fog = new T.Fog("#acb8cd", 5.8, 17.6);
    return;
  }
  if (kind !== "Snow" && kind !== "Rain") return;
  const snow = kind === "Snow",
    count = snow ? 300 : 570,
    points = new Float32Array(count * (snow ? 3 : 6));
  const seeds = Array.from({ length: count }, () => [
    k.random() * 13 - 6.5,
    k.random() * 6,
    k.random() * 8 - 6,
  ]);
  const geo = new T.BufferGeometry(),
    att = new T.BufferAttribute(points, 3);
  geo.setAttribute("position", att);
  const drops = snow
    ? new T.Points(
        geo,
        new T.PointsMaterial({
          size: 0.046,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        }),
      )
    : new T.LineSegments(
        geo,
        new T.LineBasicMaterial({
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
          color: "#c4d9ff",
        }),
      );
  scene.add(drops);
  drops.frustumCulled = false;
  return (t, travel) => {
    seeds.forEach(([x, y, z], i) => {
      const h = 6 - ((t * (snow ? 0.71 : 6.87) + y) % 6),
        j = snow ? i : i * 2;
      const px =
        x + travel + h * 0.08 + (snow ? 0.23 * Math.sin(t + i * 0.69) : 0);
      att.setXYZ(j, px, h, z);
      if (!snow) att.setXYZ(j + 1, px + 0.013, h + 0.166, z);
    });
    att.needsUpdate = true;
  };
}
export async function buildWorld(k, scene, s) {
  const info = worldInfo(s.place);
  const api = {
    venue: (k, scene, s, info) => festival(k, scene, info, false, s),
    shore: coast,
    city: district,
    overlook: district,
    interior,
    transit: cabin,
    nature: wild,
  };
  const sceneAnimate = s.customWorld
    ? await addBackdrop(scene, s.customWorld)
    : await api[info?.kind]?.(k, scene, s, info);
  const mode = s.crowd && s.crowd !== "Auto" ? s.crowd : info?.crowd || "Off";
  const weatherType =
    s.weather && s.weather !== "Auto"
      ? s.weather
      : info?.prop === "snow"
        ? "Snow"
        : "Clear";
  const weatherTick = weather(k, scene, weatherType);
  const actors = backgroundCast(k, scene, mode, info);
  if (!sceneAnimate && !actors && !weatherTick) return;
  return (time, x) => {
    const t = time + (s.start || 0);
    sceneAnimate?.(t, x);
    actors?.(t, x);
    weatherTick?.(t, x);
  };
}
