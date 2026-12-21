import * as T from "three";

// Build once per cut. Keep the silhouettes and illuminated windows fixed
// across lenses without spending thousands of draw calls on tiny windows.
function cityLights(k, scene, spire) {
  const sheet = document.createElement("canvas");
  sheet.width = 2048;
  sheet.height = 1024;
  const ctx = sheet.getContext("2d");
  let seed = 401;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0, 0, 0, 780);
  for (const [at, tone] of [
    [0, "#050829"],
    [0.34, "#142364"],
    [0.61, "#563991"],
    [0.78, "#e77e99"],
    [1, "#edb08b"],
  ])
    sky.addColorStop(at, tone);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 840; i++) {
    ctx.fillStyle = "rgba(255,236,208," + random() * 0.76 + ")";
    ctx.fillRect(random() * 2048, random() * 570, 1.45, 1.45);
  }
  function tower(x, y, w, depth) {
    ctx.fillStyle = ["#744576", "#382b5c", "#161835", "#1a2446"][depth];
    ctx.fillRect(x, y, w, 1024 - y);
    ctx.fillStyle = "#ffc27a";
    ctx.fillRect(x, y, w, 0.94);
    const cool = random() > 0.48;
    for (let i = 3; i < w - 2; i += 4)
      for (let j = 4; j < 837 - y; j += 5) {
        if (random() > 0.56) continue;
        ctx.fillStyle = cool ? "#95c8fc" : "#ffdb92";
        ctx.globalAlpha = (0.3 + random() * 0.7) * (0.46 + depth * 0.18);
        ctx.fillRect(x + i, y + j, 2.25, 2);
      }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(12,16,42,.51)";
    ctx.fillRect(x + 0.72 * w, y, 0.28 * w, 1024 - y);
    ctx.fillStyle = cool ? "#69d9ff" : "#fab37b";
    if (depth > 1) ctx.fillRect(x + 1, y, 1.4, 820 - y);
  }
  for (let d = 0; d < 3; d++) {
    for (let x = 0; x < 2048;) {
      const w = 12 + random() * 19 + d * 12;
      const y = 610 + 46 * d - random() * (100 + d * 77);
      tower(x, y, w, d);
      x += w + random() * (3 + d * 6);
    }
  }
  if (spire) {
    // Staggered setbacks, observation deck and tapering needle.
    const x = 866;
    ctx.fillStyle = "#ffdfb4";
    ctx.fillRect(x - 1, 232, 2, 279);
    for (let j = 0; j < 10; j++) {
      const y = 318 + j * 37,
        w = 9 + 6 * j;
      tower(x - w / 2 + (j % 2 ? 2 : -1), y, w, 3);
      ctx.fillStyle = "#ffe19f";
      ctx.fillRect(x - w / 2 + 2, y + 1, 1.6, 44);
      ctx.fillRect(x + w / 2 - 2, y + 2, 1, 39);
    }
    ctx.fillStyle = "#fff5d2";
    ctx.fillRect(x - 1, 271, 2, 398);
    ctx.shadowColor = "#ffd380";
    ctx.shadowBlur = 10;
    ctx.fillRect(x - 2, 229, 4, 4);
    ctx.fillRect(x - 22, 459, 44, 3);
    ctx.shadowBlur = 0;
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  k.mesh(
    scene,
    new T.PlaneGeometry(24, 12),
    new T.MeshBasicMaterial({ map, fog: false }),
    0,
    3.1,
    -9,
  );
}

export function terrace(k, scene, shot) {
  const { box, ball, drum, group } = k;
  cityLights(k, scene, shot.spire);
  box(scene, "#292038", 0, -0.077, 0, 30, 0.16, 25);
  for (let i = -10; i <= 10; i++) {
    box(scene, "#523954", i * 0.72, 0.004, 0, 0.008, 0.003, 22);
    box(scene, "#523954", 0, 0.004, i * 0.72, 18, 0.003, 0.009);
  }
  for (const y of [0.07, 0.86])
    box(scene, "!#f5bd76", 0, y, -3.53, 18, 0.022, 0.025);
  for (let x = -8; x <= 8; x++)
    box(scene, "#996849", x, 0.43, -3.53, 0.024, 0.86, 0.02);
  const glow = (x, y, z, r, color) => {
    const light = new T.Sprite(
      new T.SpriteMaterial({
        map: scene.userData.halo,
        color,
        transparent: true,
        opacity: 0.45,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    light.position.set(x, y, z);
    light.scale.setScalar(r);
    scene.add(light);
  };
  for (const q of [-1, 1]) {
    const strand = (x) => 3.34 + 0.068 * (x - 0.6) ** 2 + 0.21 * q;
    for (let j = -20; j < 20; j++) {
      const x = j * 0.34,
        y = strand(x);
      const link = box(
        scene,
        "#3b243c",
        x + 0.17,
        (y + strand(x + 0.34)) / 2,
        -1.7 + q * (x + 0.17) * 0.38,
        0.344,
        0.014,
        0.015,
      );
      link.rotation.z = Math.atan2(strand(x + 0.34) - y, 0.34);
      link.rotation.y = -q * 0.36;
      link.scale.x = 1.07 / Math.cos(link.rotation.z);
      ball(scene, "!#ffe7a6", x, y - 0.046, -1.7 + q * x * 0.38, 0.039);
      glow(x, y - 0.046, -1.7 + q * x * 0.38, 0.32, "#ffb448");
    }
    const pool = new T.PointLight(q > 0 ? 0x7162ff : 0xcf4689, 4, 4);
    pool.position.set(q * 2.2, 1.38, -1.66);
    scene.add(pool);
  }
  const booth = group(scene, 1.16, 0, -2.95);
  box(booth, "#181525", 0, 0.5, 0, 2.32, 1, 0.68, 0.06);
  for (let i = 0; i < 3; i++)
    box(booth, "!#cf91ff", 0, 0.95 - i * 0.4, 0.345, 2.23, 0.018, 0.02);
  for (const x of [-0.48, 0.48]) drum(booth, "#130e22", x, 1.02, 0, 0.24, 0.06);
  if (shot.crowd !== "Off" && shot.action !== "DJ") {
    ball(booth, "#311f4a", 0, 1.28, -0.21, 0.31, 0.41, 0.21);
    ball(booth, "#c47a56", 0, 1.72, -0.21, 0.22, 0.25, 0.22);
    ball(booth, "#131223", 0, 1.845, -0.23, 0.25, 0.17, 0.24);
    for (const q of [-1, 1])
      ball(booth, "!#e1a16c", q * 0.22, 1.72, -0.22, 0.061, 0.124, 0.09);
  }
  for (const q of [-1, 1]) {
    const arm = group(scene, q * 2.62, 0, -0.75);
    box(arm, "#4d2547", 0, 0.22, 0, 1.67, 0.44, 0.76, 0.1);
    box(arm, "#3e2040", 0, 0.6, -0.3, 1.67, 0.57, 0.22, 0.09);
    box(arm, "!#ffad60", 0, 0.065, 0.364, 1.5, 0.022, 0.02);
  }
  booth.rotation.y = 0.08;
}
