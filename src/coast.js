import * as T from "three";
import { modelBank, skyDome, panel } from "./worldAssets.js";
import { festival } from "./venues.js";

// Wave octave basis adapted from MalikAhed/water-studio (MIT, public/worlds/WATER-MIT.txt).
// Surface, surf and reflections all sample the same shot clock, including seeks.
const waves = `
uniform float clock;
float wave(vec2 p){
 float h=0.,amplitude=.28,frequency=.6;
 for(int i=0;i<4;i++){
   float layer=float(i);
   vec2 direction=vec2(sin(layer*2.399+1.1),cos(layer*2.399+1.1));
   float phase=dot(p,direction)*frequency+clock*(.72+layer*.18);
   h+=(exp(sin(phase)-1.)-.46)*amplitude;
   p+=direction*cos(phase)*amplitude*.65;
   frequency*=1.85;amplitude*=.52;
 }
 return h;
}
`;
export function water(
  k,
  scene,
  light,
  { width = 48, depth = 23, edge = -1.65, pool = false } = {},
) {
  const day = light === "Day",
    gold = light === "Warm";
  const uniforms = {
    clock: { value: 0 },
    shore: { value: edge },
    pool: { value: pool },
    nearC: {
      value: new T.Color(day ? "#23e3cb" : gold ? "#bc839b" : "#509ab6"),
    },
    farC: {
      value: new T.Color(day ? "#1065a1" : gold ? "#494e8d" : "#182e60"),
    },
    reflected: { value: new T.Color(gold ? "#ffe489" : "#e8ffff") },
  };
  const geometry = new T.PlaneGeometry(width, depth, 128, 64).rotateX(
    -Math.PI / 2,
  );
  geometry.translate(0, 0.043, edge - depth / 2);
  const mat = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      waves +
      `varying vec3 point;uniform bool pool;uniform float shore;
 void main(){
   vec3 v=position;
   float h=wave(v.xz*2.);
   float d=shore-v.z;
   v.y+=h*(pool?.042:.29)*smoothstep(0.,1.1,d);
   if(!pool) v.z+=(.3*sin(v.x*1.6+clock*.65)+.23*sin(clock*1.9)+.1*h)*(1.-smoothstep(0.,2.,d));
   point=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 }`,
    fragmentShader:
      waves +
      `varying vec3 point;uniform vec3 nearC,farC,reflected;uniform float shore;uniform bool pool;
 void main(){
  float d=shore-point.z;
  float h=wave(point.xz*vec2(6.,14.)), chop=wave(point.xz*vec2(2.1,6.));
  float rim=abs(d+.3*sin(point.x*1.6+clock*.65)+.23*sin(clock*1.9));
  vec3 c=mix(nearC,farC,smoothstep(0.,pool?6.:14.,d+chop));
  float foam=1.-smoothstep(.02,.22+.12*h,rim);
  float line=smoothstep(.38,.51,h+.6*chop);
  float sun=exp(-pow(abs(point.x+1.0+d*.118+chop*2.)*.82,2.));
  c+=reflected*(.14+.85*smoothstep(.04,.34,h))*sun;
  c=mix(c,vec3(.93,1.,1.),min(.92,(pool?0.:foam*.97)+line*.54+.09*smoothstep(.12,.32,chop)));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,
  });
  const o = k.mesh(scene, geometry, mat);
  o.castShadow = o.receiveShadow = false;
  return (t) => (uniforms.clock.value = t);
}
function palm(k, parent, x, z, h, sign) {
  const base = k.group(parent, x, 0, z);
  const tilt = 0.38 * sign;
  k.curve(
    base,
    "#a35734",
    0.086,
    [0, 0, 0],
    [tilt * 0.16, h * 0.4, 0.02],
    [tilt, h, 0],
  );
  const crown = k.group(base, tilt, h, 0);
  for (let i = 0; i < 11; i++) {
    const angle = 2.4 * i,
      length = 1.5 + 0.3 * Math.cos(i);
    const leaf = k.group(crown);
    leaf.rotation.y = angle;
    const pts = [];
    for (let j = 0; j < 10; j++) {
      const u = j / 9;
      const y = Math.sin(Math.PI * u) * 0.32 - (i % 3) * u * 0.31 + 0.13 * u;
      for (const side of [-1, 1])
        pts.push(length * u, y, side * 0.18 * Math.sin(Math.PI * u));
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    const idx = [];
    for (let i = 0; i < 18; i += 2)
      idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    g.setIndex(idx);
    g.computeVertexNormals();
    const frond = k.mesh(leaf, g, i % 3 ? "#13805a" : "#79b225");
    frond.material.side = T.DoubleSide;
    leaf.rotation.z = 0.24 * Math.sin(i);
  }
  for (const side of [-1, 1])
    k.ball(crown, "#91512a", side * 0.093, -0.125, 0.08, 0.129);
  return crown;
}
function shade(k, parent, x, z, color) {
  k.drum(parent, "#fff0bd", x, 1.08, z, 0.035, 2.16);
  for (let i = 0; i < 10; i++)
    k.mesh(
      parent,
      new T.ConeGeometry(
        1.12,
        0.48,
        3,
        1,
        true,
        (i * Math.PI) / 5,
        Math.PI / 5,
      ),
      i % 2 ? "#ffefcb" : color,
      x,
      2.05,
      z,
    ).material.side = T.DoubleSide;
  for (const q of [-1, 1]) {
    const lounger = k.group(parent, x + q * 0.39, 0, z + 0.55);
    lounger.rotation.y = q * 0.14;
    k.box(lounger, "#fff5d2", 0, 0.238, 0, 0.599, 0.115, 1.12, 0.04);
    k.box(
      lounger,
      color,
      0,
      0.543,
      -0.529,
      0.597,
      0.761,
      0.112,
      0.042,
    ).rotation.x = -0.45;
    for (const sign of [-1, 1])
      k.box(lounger, "#8b5d4d", 0, 0.115, 0.43 * sign, 0.49, 0.23, 0.05);
  }
}
export async function coast(k, scene, s, info) {
  const p = info.prop,
    party = p.includes("party"),
    pool = p.startsWith("pool");
  const night = s.light === "Night" || s.light === "Dramatic";
  skyDome(k, scene, s.light, true);
  const rig = k.group(scene);
  const deck = ["pier", "deck", "marina"].includes(p);
  const animate = water(k, scene, s.light, {
    edge: deck ? -1.43 : pool ? -1.03 : -1.78,
    pool,
    depth: pool ? 5.3 : 23,
  });
  const ground = deck
    ? "#a06038"
    : pool
      ? "#f2ded4"
      : party
        ? "#e6a966"
        : night
          ? "#9f675d"
          : "#fcd692";
  if (deck) {
    for (let i = -13; i <= 13; i++)
      k.box(
        rig,
        p === "deck" ? "#ffefdf" : i % 2 ? ground : "#bf875b",
        i * 0.5,
        -0.064,
        1,
        0.49,
        0.14,
        5.57,
      );
    for (let i = -5; i <= 5; i++)
      k.drum(
        rig,
        p === "deck" ? "#abc6cc" : "#73453b",
        i * 1.24,
        0.45,
        -1.53,
        0.055,
        1,
      );
    for (const y of [0.51, 0.944])
      k.box(rig, "#ffdfbe", 0, y, -1.53, 13, 0.044, 0.05);
    if (p === "deck") {
      k.box(rig, "#eae9f0", -1.95, 0.404, -0.71, 1.43, 0.799, 1, 0.17);
      k.drum(rig, "#fffaf1", 1.97, 2.22, -1.3, 0.065, 4.44);
    }
  } else {
    k.box(scene, ground, 0, -0.061, -0.25, 48, 0.12, 38);
    if (pool) {
      for (let i = -11; i <= 11; i++)
        k.box(rig, "#edfffe", i * 0.64, 0.043, -1, 0.63, 0.092, 0.25);
      for (const z of [-1.16, -1.53])
        k.ring(rig, "#ccdff2", 1.07, 0.326, z, 0.201, 0.031).rotation.y = 1.57;
    } else if (!party) {
      for (let i = 0; i < 36; i++)
        k.ball(
          rig,
          i % 2 ? "#bf7350" : "#fff2d2",
          (k.random() - 0.5) * 8,
          0,
          k.random() * 3.5 - 1.63,
          0.025 + k.random() * 0.03,
          0.017,
          0.041,
        );
      const star = k.group(rig, 0.81, 0.035, 0.33);
      for (let i = 0; i < 5; i++) {
        const arm = k.group(star);
        arm.rotation.y = i * 1.257;
        k.ball(arm, "#ff713a", 0, 0, 0.068, 0.043, 0.03, 0.115);
      }
    }
  }
  const palms = [];
  if (!deck) {
    for (const q of [-1, 1])
      for (let j = 0; j < 3; j++)
        palms.push(
          palm(
            k,
            rig,
            q * ((party ? 1.43 : 1.92) + j * 3.47),
            -1.54 + j * 0.32,
            3.2 + 0.39 * Math.sin(j + q),
            -q,
          ),
        );
    if (!party && !["island", "shack"].includes(p))
      shade(k, rig, 1.86, -1.24, "#f45141");
  }
  const models = await modelBank([
    "barco_pesca",
    "pedras",
    ...(p === "island" ? ["buriti"] : []),
    ...(p === "marina" ? ["canoa", "trapiche"] : []),
    ...(p === "shack" ? ["quiosque"] : []),
    ...(p === "resort" || pool ? ["hotel"] : []),
  ]);
  const boat = models(scene, "barco_pesca", 1.65, 0.04, -5.6, 1.75, 0.38);
  if (p === "marina") {
    models(scene, "trapiche", 2.43, 0.06, -4.76, 3.1);
    models(scene, "canoa", -1.32, 0.1, -3, 1.6);
  }
  if (pool || p === "resort")
    models(scene, "hotel", -2.6, 0, -7.26, 6.9, 0.16, 5.5);
  if (p === "island")
    for (const q of [-1, 1]) {
      models(scene, "pedras", q * 2.34, 0.043, -2.55, 2.5);
      models(scene, "buriti", q * 1.85, 0.16, -2.95, 2.32, 0.17, 4.15);
    }
  if (p === "shack") {
    models(scene, "quiosque", 1.48, 0.01, -2.08, 2.96, 0.04);
    panel(k, rig, "COCO", 1.44, 2.45, -1.48, 1.54, 0.42, "#074343", "#ffe695");
  }
  const stage = party ? festival(k, scene, info, true, s) : null;
  if (s.action === "Swim") {
    const splash = water(k, scene, s.light, { edge: 4.15, pool, depth: 7 });
    return (t) => {
      animate(t);
      stage?.(t);
      splash(t);
    };
  }

  return (t) => {
    animate(t);
    stage?.(t);
    boat.position.y = 0.06 + 0.035 * Math.sin(t * 1.52);
    boat.rotation.z = 0.044 * Math.sin(1.35 * t);
    boat.position.x = 1.65 + 0.54 * Math.sin(t * 0.2);
    for (const [j, c] of palms.entries())
      c.rotation.z = 0.052 * Math.sin(t * 1.42 + j * 0.72);
  };
}
