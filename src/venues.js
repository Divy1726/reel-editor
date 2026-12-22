import { terrace } from "./terrace.js";
import * as T from "three";
import { panel, skyDome } from "./worldAssets.js";

// Adapted from THREEx.VolumetricSpotLightMaterial (Jerome Etienne, MIT).
// Distance and view-angle falloff with local Y as the distance to the emitter.
function shaft(k, parent, x, y, z, color) {
  const beam = k.group(parent, x, y, z);
  const cone = new T.CylinderGeometry(0.045, 0.68, 4.7, 24, 1, true);
  const material = new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec3 n; varying float reach;
   void main(){n=normalize(normalMatrix*normal);reach=uv.y;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n;varying float reach;uniform vec3 tint;
   void main(){float falloff=pow(abs(normalize(n).z),1.18)*reach;
   gl_FragColor=vec4(tint,falloff*.48);
   #include <colorspace_fragment>
   }`,
  });
  k.mesh(beam, cone, material, 0, -2.35, 0);
  k.drum(beam, "#191724", 0, 0.11, 0, 0.148, 0.22);
  k.drum(beam, "!" + color, 0, -0.03, 0, 0.131, 0.055);
  return beam;
}
function equalizer(k, scene, x, z) {
  const led = k.group(scene, x, 0, z);
  k.box(led, "#141024", 0, 1.9, 0, 1.03, 3, 0.1);
  const bars = [];
  for (let i = 0; i < 8; i++)
    bars.push(
      k.box(
        led,
        i % 2 ? "!#69f4f9" : "!#ff3794",
        (i - 3.5) * 0.116,
        1,
        0.08,
        0.081,
        1,
        0.057,
      ),
    );
  return (t) =>
    bars.forEach((bar, i) => {
      bar.scale.y = 0.53 + 0.45 * Math.sin(t * 6.28 + i * 0.69);
      bar.position.y = 0.6 + 0.88 * bar.scale.y;
    });
}
const navy = "#17112b",
  pink = "!#ff248c",
  aqua = "!#39f3ff";
export function festival(k, scene, info, open = false, shot = {}) {
  const { box, ball, drum, ring } = k;
  const p = info.prop,
    romantic = p === "wedding",
    light = p === "house" || romantic,
    bar = ["bar", "pub", "lounge"].includes(p);
  if (p === "roof" && !open && shot.light !== "Day")
    return terrace(k, scene, shot);
  const left = light ? "#ffac52" : p === "stage" ? "#bb4aff" : "#f80c76",
    right = light ? "#ffdade" : "#14caff";
  const c = "!" + left,
    b = "!" + right;
  if (!open && p !== "roof")
    box(scene, bar ? "#281827" : "#110e2c", 0, 2.6, -4.4, 36, 6, 0.2);
  if (p === "roof") {
    skyDome(k, scene, shot.light || "Night");
    for (let j = -9; j <= 9; j++) {
      const h = k.random() * 5 + 0.8;
      box(scene, navy, j * 1.68, h / 2, -8, 1.57, h, 2);
      for (let l = 0; l < 5; l++)
        box(
          scene,
          l % 2 ? aqua : pink,
          j * 1.68,
          h - 0.6 * l,
          -6.96,
          1.23,
          0.044,
          0.1,
        );
    }
  }
  if (!open)
    box(scene, light ? "#774735" : "#201638", 0, -0.056, 0, 40, 0.12, 40);
  if (!open && !bar && !romantic && p !== "house") {
    const floor = new T.PlaneGeometry(24, 13).rotateX(-Math.PI / 2);
    const mat = new T.ShaderMaterial({
      uniforms: { clock: { value: 0 } },
      vertexShader: `
  varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v; uniform float clock;
  void main(){
  vec2 unit=v*1.76;vec2 edge=abs(fract(unit)-.5);
  float pulse=.5+.5*cos(length(floor(unit)+.5)-clock*6.283185);
  vec3 hue=mix(vec3(.8,.02,.33),vec3(.035,.48,.9),pulse);
  float grid=smoothstep(.455,.499,max(edge.x,edge.y));
  gl_FragColor=vec4(hue*(.08+grid*.72+.12*pulse)+vec3(.014,.009,.04),1.);
  #include <colorspace_fragment>
  }`,
    });
    const tile = k.mesh(scene, floor, mat, 0, 0.008, 0);
    tile.userData.floorClock = mat.uniforms.clock;
    tile.castShadow = tile.receiveShadow = false;
  }
  const booth = k.group(scene, open ? -1.74 : 0, 0, open ? -2.94 : -3.15);
  if (open) {
    booth.scale.setScalar(0.579);
    booth.position.set(-1.716, 0, -1.542);
    booth.rotation.y = 0.259;
    for (let i = -11; i < 11; i++) {
      const h = (x) => 2.996 + 0.007 * x * x;
      const link = box(
        scene,
        "#473237",
        (i + 0.5) * 0.32,
        (h(i) + h(i + 1)) / 2,
        -1.15,
        0.335,
        0.016,
        0.017,
      );
      link.rotation.z = Math.atan2(h(i + 1) - h(i), 0.32);
      ball(
        scene,
        i % 3 === 0 ? "!#ff8b5e" : "!#ffe489",
        i * 0.32,
        h(i) - 0.039,
        -1.15,
        0.045,
      );
    }
  }
  const lights = [];
  const visual = [];
  if (p === "house") {
    for (const q of [-1, 1]) {
      box(scene, "#bc5157", q * 2.13, 0.356, -1.88, 1.56, 0.629, 0.82, 0.144);
      box(scene, "#d9584e", q * 2.13, 0.821, -2.24, 1.61, 0.683, 0.219, 0.17);
      for (let j = 0; j < 3; j++) {
        const balloon = k.group(
          scene,
          q * (1.351 + j * 0.39),
          2.54 + 0.486 * k.random(),
          -1.89,
        );
        ball(
          balloon,
          ["#d73970", "#ffbc30", "#58cfdd"][j],
          0,
          0,
          0,
          0.187,
          0.239,
          0.176,
        );
        drum(balloon, "#fedeb3", 0, -0.519, 0, 0.006, 0.649);
        visual.push((t) => (balloon.rotation.z = 0.15 * Math.sin(j + t)));
      }
    }
  }
  if (p === "concert") {
    for (let i = -6; i <= 6; i++) {
      const bar = box(
        booth,
        i % 2 ? "!#f2372d" : "!#ffb31f",
        i * 0.313,
        2.186,
        0.06,
        0.124,
        0.93,
        0.044,
      );
      visual.push(
        (t) =>
          (bar.scale.y =
            0.212 + 0.761 * Math.abs(Math.sin(t * 6.28 + i * 0.812))),
      );
    }
  }
  if (p === "stage")
    for (let i = 0; i < 3; i++) {
      const arch = ring(
        booth,
        i % 2 ? aqua : pink,
        0,
        1.762,
        -0.03,
        1.201 + 0.238 * i,
        0.035,
      );
      visual.push((t) =>
        arch.scale.setScalar(0.93 + 0.065 * Math.cos(t * 6.283 - i * 0.841)),
      );
    }
  if (p === "karaoke")
    for (const q of [-1, 1]) {
      const mic = k.group(scene, q * 1.177, 0, -0.27);
      drum(mic, "#181525", 0, 0.827, 0, 0.021, 1.653);
      ball(mic, "#d0e1fc", 0, 1.718, 0, 0.083, 0.136, 0.087);
      drum(mic, "#382844", 0, 0.043, 0, 0.216, 0.06);
    }

  for (const side of [-1, 1]) {
    const x = side * 1.77;
    k.add(
      scene,
      new T.PointLight(side > 0 ? right : left, bar ? 3 : 6, 5),
      side * 1.48,
      1.87,
      -0.54,
    );
    if (!bar && !romantic) {
      box(booth, navy, x, 1, 0, 0.78, 2, 0.7, 0.07);
      for (let j = 0; j < 2; j++) {
        ball(booth, "#090918", x, 0.54 + j * 0.95, 0.35, 0.34, 0.34, 0.067);
        ring(booth, side > 0 ? b : c, x, 0.54 + j * 0.95, 0.426, 0.27, 0.014);
      }
      if (!open) visual.push(equalizer(k, scene, x * 1.4, -3.45));
    }
    if (!bar) {
      drum(booth, navy, side * 2.67, 1.95, 0, 0.061, 3.9);
      lights.push(
        shaft(k, booth, x, 3.65, 0.67, side > 0 ? right : left),
        shaft(k, booth, side * 0.87, 3.78, 0.9, side < 0 ? right : left),
      );
    }
  }
  box(booth, navy, 0, 3.91, 0.16, 5.51, 0.127, 0.33);
  if (bar) {
    for (let i = 0; i < 3; i++) {
      box(booth, "#703324", 0, 0.91 + i * 0.9, 0.1, 8, 0.08, 0.47);
      box(
        booth,
        p === "pub" ? "!#ffc674" : b,
        0,
        0.88 + i * 0.9,
        0.34,
        8,
        0.03,
        0.02,
      );
      for (let j = 0; j < 17; j++) {
        const h = 0.26 + 0.18 * k.random(),
          x = (j - 8) * 0.39;
        const col = ["#05897a", "#e06b28", "#ac3448", "#5782be"][j % 4];
        drum(booth, col, x, 1 + i * 0.9 + h * 0.5, 0.23, 0.087, h);
        drum(booth, col, x, 1 + i * 0.9 + h, 0.23, 0.046, 0.28);
      }
    }
    box(booth, "#512c2b", 0, 0.62, 1.13, 7.6, 1.24, 0.53, 0.058);
    box(booth, "#bd7450", 0, 1.24, 1.13, 7.9, 0.125, 0.85, 0.031);
    for (let j = -4; j <= 4; j++) {
      drum(booth, "#171729", j * 0.91, 0.398, 1.66, 0.04, 0.796);
      drum(
        booth,
        p === "lounge" ? "#84214b" : "#be4826",
        j * 0.91,
        0.83,
        1.66,
        0.23,
        0.11,
      );
    }
    panel(
      k,
      booth,
      p === "pub" ? "THE LOCAL" : p === "bar" ? "MIDNIGHT" : "VELVET",
      0,
      3.36,
      0.56,
      3.7,
      0.81,
      navy,
      p === "pub" ? "#ffd066" : "#ff67a5",
    );
  } else if (romantic) {
    ring(booth, "#ffa678", 0, 1.39, 0.23, 1.94, 0.09);
    for (let i = 0; i < 42; i++) {
      const angle = i * 2.4;
      ball(
        booth,
        i % 3 ? "#ffcdcd" : "#fff5c9",
        1.93 * Math.sin(angle),
        1.39 + 1.93 * Math.cos(angle),
        0.34,
        0.177,
      );
    }
    for (let j = -7; j <= 7; j++)
      box(
        booth,
        j % 2 ? "#fff8ee" : "#ffe1b8",
        j * 0.424,
        1.95,
        -0.36,
        0.48,
        4,
        0.24,
        0.11,
      );
    box(scene, "#c7474f", 0, 0.005, 0, 1.89, 0.013, 8);
  } else {
    box(booth, navy, 0, 0.7, 0.36, 2.71, 1.4, 0.82, 0.05);
    for (let j = 0; j < 3; j++)
      box(booth, j % 2 ? b : c, 0, 0.34 + j * 0.25, 0.792, 2.616, 0.057, 0.05);
    for (const q of [-1, 1])
      drum(booth, "#15142b", q * 0.75, 1.453, 0.46, 0.275, 0.06);
    if (p === "karaoke" || p === "concert") {
      drum(booth, "#656579", 0, 1.03, 1.04, 0.022, 2.07);
      ball(booth, navy, 0, 2.11, 1.04, 0.12, 0.19, 0.119);
      if (p === "concert")
        for (const q of [-1, 1])
          k.drum(booth, "#a7133c", q * 0.91, 1.69, 0.34, 0.342, 0.4);
    } else if (shot.crowd !== "Off" && shot.action !== "DJ" && p !== "house") {
      const dj = k.group(booth, 0, 0, -0.16);
      ball(dj, "#212035", 0, 1.56, 0, 0.403, 0.462, 0.25);
      ball(dj, "#b96a43", 0, 2, 0, 0.276, 0.34, 0.27);
      ball(dj, navy, 0, 2.165, -0.01, 0.3, 0.218, 0.28);
      ring(dj, navy, 0, 2, 0, 0.33, 0.04);
      for (const q of [-1, 1]) {
        box(dj, aqua, q * 0.111, 2.01, 0.262, 0.189, 0.07, 0.054);
        ball(dj, c, q * 0.298, 2, 0.014, 0.079, 0.14, 0.13);
      }
      visual.push((t) => (dj.position.y = Math.sin(t * 12.566) * 0.049));
    }
    if (p === "disco") {
      const ball = k.mesh(
        booth,
        new T.IcosahedronGeometry(0.421, 2),
        new T.MeshStandardMaterial({
          color: "#c2e9fa",
          roughness: 0.19,
          flatShading: true,
        }),
        0,
        3.27,
        1.47,
      );
      visual.push((t) => (ball.rotation.y = t * 0.93));
    } else
      panel(
        k,
        booth,
        {
          stage: "DJ  /  LIVE",
          concert: "ON AIR",
          karaoke: "SING",
          roof: "SKYLINE",
          house: "HOUSE",
          party: "DJ  /  LIVE",
          "pool party": "POOL CLUB",
        }[p] || "LIVE",
        0,
        3.087,
        0.29,
        2.84,
        0.61,
        navy,
        "#ffe58e",
      );
    if (light && !open)
      for (let j = -9; j <= 9; j++)
        ball(
          scene,
          j % 2 ? "!#ffc849" : "!#ff6d78",
          j * 0.46,
          3.14 + 0.32 * Math.sin(j * 0.71),
          -1.4,
          0.079,
        );
  }
  const clocks = scene.children
    .map((o) => o.userData.floorClock)
    .filter(Boolean);
  return (t) => {
    for (const clock of clocks) clock.value = t;
    for (const fn of visual) fn(t);
    lights.forEach((lamp, i) => {
      lamp.rotation.z =
        (i < 2 ? 0.22 : -0.22) + Math.sin(0.99 * t + i * 1.8) * 0.58;
      lamp.rotation.x = -0.23 - 0.18 * Math.cos(t * 1.32 + i);
    });
  };
}
