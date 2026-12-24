import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const vec = (...n) => new T.Vector3(...n);
export function workshop(look) {
  const facets = look === "Facet";
  let seed = 417;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // A seeded fine stipple, shared by the cast. Linear filtering avoids
  // sparkles when the camera is in motion and the weave is sub-pixel.
  const surface = document.createElement("canvas");
  surface.width = surface.height = 256;
  const ctx = surface.getContext("2d"),
    pix = ctx.createImageData(256, 256);
  for (let i = 0; i < pix.data.length; i += 4) {
    const v = 182 + 73 * random();
    pix.data.set([v, v, v, 255], i);
  }
  ctx.putImageData(pix, 0, 0);
  const grain = new T.CanvasTexture(surface);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(2, 1);
  const colors = new Map();
  const material = (color) => {
    if (typeof color !== "string") return color;
    if (!colors.has(color))
      colors.set(
        color,
        color.startsWith("!")
          ? new T.MeshBasicMaterial({ color: color.slice(1) })
          : facets
            ? new T.MeshStandardMaterial({
                color,
                roughness: 0.98,
                flatShading: true,
              })
            : new T.MeshStandardMaterial({
                color,
                roughness: 0.78,
                map: grain,
                bumpMap: grain,
                bumpScale: 0.0045,
              }),
      );
    return colors.get(color);
  };
  function add(parent, o, x = 0, y = 0, z = 0) {
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const group = (parent, ...p) => add(parent, new T.Group(), ...p);
  const mesh = (p, g, c, ...xyz) => {
    const o = add(p, new T.Mesh(g, material(c)), ...xyz);
    o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial;
    return o;
  };
  const orb = new T.SphereGeometry(1, facets ? 10 : 28, facets ? 8 : 20),
    cube = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(1, 1, 1, facets ? 9 : 24);
  const ball = (p, c, x, y, z, a, b = a, d = a) => {
    const o = mesh(p, orb, c, x, y, z);
    o.scale.set(a, b, d);
    return o;
  };
  const box = (p, c, x, y, z, a, b, d, r = 0) => {
    const o = mesh(
      p,
      r ? new RoundedBoxGeometry(a, b, d, 2, r) : cube,
      c,
      x,
      y,
      z,
    );
    if (!r) o.scale.set(a, b, d);
    return o;
  };
  const drum = (p, c, x, y, z, r, h) => {
    const o = mesh(p, cyl, c, x, y, z);
    o.scale.set(r, h, r);
    return o;
  };
  const ring = (p, c, x, y, z, r, t) =>
    mesh(p, new T.TorusGeometry(r, t, 8, 24), c, x, y, z);
  const curve = (p, c, r, ...points) =>
    mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((v) => vec(...v))),
        18,
        r,
        10,
      ),
      c,
    );
  const axis = vec(0, 1, 0);
  function bone(o, a, b, r) {
    const delta = b.clone().sub(a);
    o.position.copy(a).lerp(b, 0.5);
    o.scale.set(r, delta.length() * 0.5 + r * 0.56, r);
    o.quaternion.setFromUnitVectors(axis, delta.normalize());
  }
  function cup(p, x, y, z) {
    const o = group(p, x, y, z);
    drum(o, "#f18330", 0, 0, 0, 0.108, 0.172);
    drum(o, "#462211", 0, 0.087, 0, 0.093, 0.003);
    ring(o, "#ffae58", 0, 0.087, 0, 0.101, 0.01).rotation.x = 1.57;
    ring(o, "#ed722b", 0.118, 0.005, 0, 0.055, 0.016);
    return o;
  }
  function phone(p) {
    const h = group(p);
    box(h, "#171823", 0, 0, 0, 0.243, 0.45, 0.052, 0.023);
    box(h, "#454552", 0, 0, 0, 0.246, 0.445, 0.034, 0.014);
    box(h, "!#e7effb", 0, 0, -0.027, 0.215, 0.399, 0.006);
    for (const [x,y,w] of [[.026,.097,.125],[-.019,.032,.14],[.036,-.033,.102],[0,-.155,.176]])
      box(h, x>0?"!#6599de":"!#b9cce5", x,y,-.031,w,.038,.004,.002);
    box(h, "#292939", 0.059, 0.157, 0.03, 0.095, 0.105, 0.018, 0.009);
    for (const s of [-1, 1]) {
      ball(h, "#080913", 0.059, 0.16 + s * 0.023, 0.045, 0.021, 0.021, 0.009);
      ball(h, "!#7c94ae", 0.064, 0.167 + s * 0.023, 0.053, 0.005);
    }
    return h;
  }
  return {
    group,
    mesh,
    add,
    ball,
    box,
    drum,
    ring,
    curve,
    bone,
    cup,
    phone,
    random,
  };
}
