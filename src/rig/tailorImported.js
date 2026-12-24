import * as T from "three";
import { refineTop, brunetteFit } from "./brunetteFit.js";
import { shapeFor, volumeFit } from "../bodyShape.js";
import { fittedDepth, eveningTexture, eveningUV } from "./eveningTexture.js";

// The two bundled human rigs are authored in metres, Y up, facing +Z.
// Project once in their rest pose so seams follow skinning and body edits.
function fabric(c, onePiece) {
  const { cut, pattern, inner, trim, shirtTint: base, pantsTint: pants } = c;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const g = canvas.getContext("2d");
  const rect = (color, x, y, w, h) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const path = (color, points, width = 0) => {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    } else {
      g.closePath();
      g.fillStyle = color;
      g.fill();
    }
  };
  const dot = (x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  rect(base, 0, 0, 512, 512);
  // Work in a centered front panel. Side and back panels wrap continuously.
  g.translate(256, 0);
  g.save();
  g.globalAlpha = 0.38;
  if (pattern === "check" || pattern === "stripes" || pattern === "knit") {
    for (let i = -260; i < 512; i += pattern === "knit" ? 7 : 36) {
      rect(inner, -256, i, 512, pattern === "knit" ? 2 : 11);
      if (pattern === "check") rect(trim, i, 0, 13, 512);
    }
  } else if (pattern === "palm") {
    for (let i = -240; i < 250; i += 54)
      for (let j = 40; j < 365; j += 61) {
        g.save();
        g.translate(i, j + 14 * Math.sin(i));
        g.rotate(i + j);
        for (let k = 0; k < 7; k++) {
          g.rotate(0.63);
          path(trim, [
            [0, 0],
            [7, -8],
            [19, -12],
            [9, -3],
          ]);
        }
        g.restore();
      }
  } else if (["sparkle", "gold", "hearts", "moon"].includes(pattern)) {
    for (let i = 0; i < 110; i++)
      dot(
        246 * Math.sin(i * 37),
        26 + ((i * 67) % 345),
        pattern === "sparkle" ? 1.6 : 3,
        trim,
      );
  } else if (pattern === "quilt") {
    for (let y = 65; y < 380; y += 36) {
      rect("#111222", -256, y, 512, 4);
      rect("#ffffff", -256, y + 4, 512, 2);
    }
  }
  g.restore();
  if (pattern === "sport" || pattern === "varsity" || pattern === "neon") {
    for (const q of [-1, 1])
      path(
        trim,
        [
          [q * 44, 42],
          [q * 97, 112],
          [q * 82, 330],
        ],
        10,
      );
  }
  if (cut === "suit" || cut === "open") {
    const suit = cut === "suit",
      end = suit ? 279 : 364;
    path(inner, [
      [-59, 26],
      [59, 26],
      [suit ? 0 : 41, end],
      [-(suit ? 0 : 41), end],
    ]);
    if (pattern === "tie")
      path(trim, [
        [-13, 84],
        [13, 84],
        [6, 104],
        [12, 218],
        [0, 235],
        [-12, 218],
        [-6, 104],
      ]);
    for (const q of [-1, 1]) {
      g.save();
      g.scale(q, 1);
      if (pattern === "bow")
        path(trim, [
          [0, 101],
          [25, 88],
          [25, 114],
        ]);
      path("#0004", [
        [51, 49],
        [94, 91],
        [73, 103],
        [89, 119],
        [suit ? 0 : 36, end],
      ]);
      path(base, [
        [47, 45],
        [90, 89],
        [68, 100],
        [83, 116],
        [suit ? 0 : 38, end],
      ]);
      path("#ffffff38", [
        [47, 45],
        [90, 89],
        [68, 100],
        [83, 116],
        [suit ? 0 : 38, end],
      ]);
      path(
        "#0006",
        [
          [48, 48],
          [suit ? 0 : 38, end],
        ],
        2,
      );
      g.restore();
    }
    if (suit) {
      dot(0, 289, 5, trim);
      rect(trim, 45, 163, 36, 6);
    }
  }
  if (cut === "polo" || cut === "long") {
    rect("#0003", -7, 68, 14, 280);
    for (let y = 100; y < 350; y += 44) dot(0, y, 3.8, trim);
    for (const q of [-1, 1])
      path(inner, [
        [0, 93],
        [q * 48, 38],
        [q * 68, 113],
        [q * 17, 93],
        [q * 25, 120],
      ]);
  }
  if (cut === "coat" || pattern === "zip") {
    rect("#13151e", -6, 0, 12, 372);
    rect(trim, -2, 0, 4, 372);
    rect(trim, 2, 105, 9, 25);
  }
  if (cut === "hood") {
    path("#0003", [
      [-58, 253],
      [58, 253],
      [91, 327],
      [-91, 327],
    ]);
    for (const q of [-1, 1]) {
      dot(q * 29, 84, 7, "#171722");
      path(
        inner,
        [
          [q * 29, 84],
          [q * 26, 132],
          [q * 35, 181 + q * 9],
        ],
        5,
      );
      rect(trim, q * 35 - 3, 178 + q * 9, 6, 14);
    }
  }
  if (
    pattern === "badge" ||
    (pattern === "pocket" && cut !== "hood") ||
    pattern === "cargo" ||
    pattern === "denim"
  ) {
    rect("#0004", 38, 149, 41, 45);
    rect(trim, 38, 149, 41, 5);
    if (pattern === "badge") {
      rect(inner, 41, 157, 35, 22);
      rect("#288bad", 45, 160, 9, 15);
    }
  }
  if (pattern === "apron") {
    rect(trim, -77, 135, 154, 228);
    for (const q of [-1, 1]) rect(trim, q * 56 - 6, 0, 12, 146);
  }
  if (onePiece) {
    rect(pants, -256, 358, 512, 155);
    rect("#10111a", -256, 352, 512, 13);
    rect(trim, -13, 352, 26, 13);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Extend the one-piece base with a flared, skinned outer panel.
// Share the source skeleton so walking and seated poses deform the hem.
function addHem(o, c, top) {
  const dress = c.cut === "dress";
  const bones = o.skeleton.bones;
  const joints = ["hips", "leftUpperLeg", "rightUpperLeg"].map((k) =>
    bones.findIndex((b) => b.name === c.bones?.[k]),
  );
  if (joints.includes(-1)) return;
  const waist = top - 0.51;
  const depth =
    c.bottom === "Short skirt"
      ? 0.35
      : c.bottom === "¾ skirt"
        ? 0.72
        : dress
          ? 0.49
          : c.cut === "long"
            ? 0.39
            : 0.31;
  const attr = o.geometry.attributes.position;
  let width = 0.165,
    radius = 0.127;
  for (let i = 0; i < attr.count; i++) {
    const x = Math.abs(attr.getX(i)),
      y = attr.getY(i);
    if (x > 0.235 || y > waist + 0.015 || y < waist - 0.24) continue;
    width = Math.max(width, x + 0.012);
    radius = Math.max(radius, Math.abs(attr.getZ(i) + 0.01) + 0.017);
  }
  // Brunette's waist is much narrower than her hips. Fit each ring to the
  // lower garment rather than using the widest hip radius at the belt.
  const profile = c.bottom && /^Brunette( T)?$/.test(c.name) ? [] : null;
  if (profile) {
    for (let row = 0; row <= 36; row++) {
      const y = waist - Math.min(0.206, (depth * row) / 36);
      let extent = 0,
        front = -Infinity,
        back = Infinity;
      for (let i = 0; i < attr.count; i++) {
        if (Math.abs(attr.getY(i) - y) > 0.017) continue;
        extent = Math.max(extent, Math.abs(attr.getX(i)));
        front = Math.max(front, attr.getZ(i));
        back = Math.min(back, attr.getZ(i));
      }
      const pad = row === 0 ? 0.001 : 0.007;
      profile.push(
        extent
          ? [extent + pad, (front - back) * 0.5 + pad, (front + back) * 0.5]
          : profile.at(-1),
      );
    }
  }
  if (profile) {
    // Smooth the radius sampling across the rest-pose trouser seams.
    const raw = profile.slice();
    for (let i = 1; i < 36; i++)
      profile[i] = raw[i].map(
        (v, j) => (raw[i - 1][j] + 2 * v + raw[i + 1][j]) / 4,
      );
  }
  const geo = new T.CylinderGeometry(1, 1, 1, 64, c.bottom ? 36 : 12, true);
  const pos = geo.attributes.position,
    indices = [],
    weights = [],
    colors = [];
  const cloth = new T.Color(c.shirtTint),
    edge = new T.Color(c.trim);
  for (let i = 0; i < pos.count; i++) {
    const t = 0.5 - pos.getY(i),
      x = pos.getX(i),
      z = pos.getZ(i);
    const side = T.MathUtils.smoothstep(x, -0.56, 0.56);
    const legs = T.MathUtils.smoothstep(t, 0.08, 0.95);
    const drape =
      1 +
      (dress ? 0.34 : 0.09) * t * t +
      (dress ? 0.026 : 0.008) * Math.sin(Math.atan2(x, z) * 14) * t;
    const fit = 0.89 + 0.13 * T.MathUtils.smoothstep(t, 0, 0.29);
    const ring = profile?.[Math.round(t * 36)];
    const contour = (v) => (ring ? Math.sign(v) * Math.abs(v) ** 0.79 : v);
    pos.setXYZ(
      i,
      contour(x) * (ring?.[0] ?? width * fit) * drape,
      waist - t * depth,
      contour(z) * (ring?.[1] ?? radius * fit) * drape + (ring?.[2] ?? -0.01),
    );
    indices.push(...joints, 0);
    weights.push(1 - legs, legs * side, legs * (1 - side), 0);
    const color = t > 0.99 || t < 0.01 ? edge : cloth;
    colors.push(color.r, color.g, color.b);
  }
  if (profile) {
    // Tuck the concealed layer inside the skirt. Never affect exposed legs.
    for (let i = 0; i < attr.count; i++) {
      const drop = waist - attr.getY(i);
      const inset =
        T.MathUtils.smoothstep(drop, 0, 0.065) *
        (1 -
          T.MathUtils.smoothstep(
            drop,
            Math.min(0.27, depth - 0.08),
            Math.min(0.34, depth),
          ));
      attr.setX(i, attr.getX(i) * (1 - 0.125 * inset));
      attr.setZ(i, 0.025 + (attr.getZ(i) - 0.025) * (1 - 0.24 * inset));
    }
    attr.needsUpdate = true;
    o.geometry.computeBoundingBox();
    o.geometry.computeBoundingSphere();
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geo.computeVertexNormals();
  const hem = new T.SkinnedMesh(
    geo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.8,
    }),
  );
  hem.name = "Tailored hem";
  hem.bind(o.skeleton, o.bindMatrix);
  hem.frustumCulled = false;
  o.add(hem);
}

export function tailorImported(model, c) {
  if (!c.cut || c.cut === "original") return;
  const parts = [];
  const brunette = c.bottom && /^Brunette( T)?$/.test(c.name);
  let clothMaps;
  model.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (brunette && /^Wolf3D_Outfit_(Top|Bottom)$/i.test(o.material?.name)) {
      parts.push({ o, lower: /Bottom$/i.test(o.material.name) });
      return;
    }
    if (!o.material?.userData.cleanTop) return;
    const onePiece = /^avaturn_look_0_material$/i.test(o.material.name);
    if (
      !onePiece &&
      !(/^avatarsdk$/i.test(c.name) && o.material.name === "outfit_top")
    )
      return;
    parts.push({ o, onePiece });
  });
  for (const { o, onePiece, lower } of parts) {
    if (brunette && !lower) o.geometry = refineTop(o.geometry);
    const g = o.geometry,
      p = g.attributes.position;
    const uv = new T.Float32BufferAttribute(new Float32Array(p.count * 2), 2);
    const shape = shapeFor(c);
    const chest = shape.chest;
    const top = onePiece ? 1.62 : 1.54;
    const bulk =
      {
        coat: 0.035,
        hood: 0.023,
        open: 0.014,
        suit: 0.018,
        crew: 0.012,
        long: 0.017,
      }[c.cut] || 0.005;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const v = (top - y) / 0.8;
      const arm = Math.abs(x) > 0.205;
      const a = Math.atan2(x, z + 0.018);
      const u = arm ? (x > 0 ? 0.84 : 0.16) : 0.5 + a / (2 * Math.PI);
      if (brunette) {
        const [nx, ny, nz, u, v] = brunetteFit(x, y, z, chest, lower);
        p.setXYZ(i, ...volumeFit(nx, ny, nz, shape, true));
        uv.setXY(i, u, v);
        continue;
      }
      if (c.bottom && onePiece) {
        uv.setXY(i, ...eveningUV(x, y, z));
        p.setXYZ(
          i,
          ...volumeFit(x, y, fittedDepth(x, y, z, chest), shape, false),
        );
        continue;
      }
      uv.setXY(i, u, 1 - v);
      const weight = Math.min(
        1,
        Math.max(0, (0.72 - v) * 15),
        Math.max(0, (0.7 - Math.abs(x)) * 12),
      );
      if (!weight) continue;
      const depth = weight * bulk;
      const radius = Math.hypot(arm ? y - (top - 0.14) : x, z + 0.018) || 1;
      const lapel = c.cut === "suit" && z > 0 && Math.abs(x) < 0.1 && v < 0.55;
      p.setXYZ(
        i,
        arm ? x : x + (depth * x) / radius,
        arm ? y + (depth * (y - top + 0.14)) / radius : y,
        z + (depth * (z + 0.018)) / radius + (lapel ? 0.008 : 0),
      );
    }
    p.needsUpdate = true;
    g.setAttribute("uv", uv);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    g.computeBoundingBox();
    // Triangles across the spine need a shared rear UV, otherwise the front panel
    // appears as a stripe on the back. Preserve the skin weights on each corner.
    if (c.bottom && (onePiece || brunette)) {
      const surface = g.index ? g.toNonIndexed() : g;
      const panel = surface.attributes.uv;
      for (let j = 0; j < panel.count; j += 3) {
        const a = panel.getX(j),
          b = panel.getX(j + 1),
          d = panel.getX(j + 2);
        if (Math.max(a, b, d) - Math.min(a, b, d) > 0.56)
          for (let n = j; n < j + 3; n++) panel.setX(n, 0.93);
      }
      o.geometry = surface;
      if (surface !== g) g.dispose();
    }
    if (c.bottom && (onePiece || brunette)) {
      clothMaps ??= eveningTexture(c);
      Object.assign(o.material, clothMaps, {
        bumpScale: brunette ? 0.0022 : 0.0028,
      });
    } else o.material.map = fabric(c, onePiece);
    o.material.color.set(0xffffff);
    o.material.roughness = c.bottom ? 0.57 : c.pattern === "zip" ? 0.45 : 0.84;
    o.material.needsUpdate = true;
    if (["dress", "long", "coat"].includes(c.cut) && (!brunette || lower))
      addHem(o, c, brunette ? 1.64 : top);
    if (["hood", "coat", "crew"].includes(c.cut)) {
      const neck = model.getObjectByName(c.bones?.neck);
      if (!neck) continue;
      const hood = c.cut === "hood";
      const collar = new T.Mesh(
        new T.TorusGeometry(
          0.101,
          hood ? 0.048 : c.cut === "coat" ? 0.034 : 0.016,
          12,
          40,
        ),
        new T.MeshStandardMaterial({ color: c.shirtTint, roughness: 0.87 }),
      );
      collar.position.set(0, top - 0.085, hood ? -0.075 : -0.026);
      collar.rotation.x = Math.PI / 2 + 0.35;
      collar.scale.set(hood ? 1.44 : 1.18, hood ? 1.12 : 0.91, 1);
      o.add(collar);
      neck.attach(collar);
    }
  }
}
