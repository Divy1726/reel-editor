import {
  CanvasTexture,
  SRGBColorSpace,
  Matrix4,
  Vector3,
  Float32BufferAttribute,
} from "three";

export function printText(g, p, x, y, width, texture = false) {
  const word = p?.text?.trim().slice(0, 24);
  if (!word) return;
  g.save();
  if (!texture) {
    y -= width * (p.height ?? 0) * 0.003;
    width *= (p.size ?? 100) / 100;
  }
  g.translate(x, y);
  g.scale(width / 512, width / 512);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 160px Arial, sans-serif";
  const fit = Math.min(1, 480 / Math.max(1, g.measureText(word).width));
  g.scale(fit, fit);
  // A narrow woven edge keeps light ink readable on light fabric.
  g.lineJoin = "round";
  g.strokeStyle = p.color === "#111111" ? "#fff8" : "#231b2780";
  g.lineWidth = 6;
  g.strokeText(word, 0, 0);
  g.fillStyle = p.color || "#ffffff";
  g.fillText(word, 0, 0);
  g.restore();
}

// Store coordinates on the garment before skinning. Moving folds carry their
// ink with them, independent of the camera and of playback order.
export function bottomPrint(mesh, c, depth = 0) {
  const p = c.print;
  if (!p?.text?.trim()) return;
  const { position, uv } = mesh.geometry.attributes;
  const anchors = new Float32BufferAttribute(
    new Float32Array(position.count * 3),
    3,
  );
  const brief = c.bottom === "Swim briefs";
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = position.getZ(i);
    if (depth) {
      const angle = uv.getX(i) * 2 * Math.PI;
      anchors.setXYZ(
        i,
        0.238 * Math.sign(Math.sin(angle)) * Math.abs(Math.sin(angle)) ** 0.68,
        depth * (uv.getY(i) - 1),
        Math.cos(angle),
      );
    } else {
      anchors.setXYZ(i, x, 1.62 - (1 - uv.getY(i)) * 1.6, z);
    }
  }
  mesh.geometry.setAttribute("rfSurface", anchors);
  const center = depth ? -Math.min(0.16, depth * 0.4) : brief ? 1.023 : 0.99;
  const width = brief ? 0.139 : depth ? 0.249 : 0.223;
  const max = brief ? 0.158 : depth ? 0.367 : 0.307;
  const shift = depth ? 0.062 : brief ? 0.007 : 0.035;
  const adjusted = {
    ...p,
    size: Math.min(p.size ?? 100, (100 * max) / width),
    height: 0,
  };
  shade(
    mesh.material,
    adjusted,
    lettering(adjusted),
    "skin",
    new Matrix4(),
    center + (shift * (p.height ?? 0)) / 100,
    width,
  );
}

function lettering(p) {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 400;
  printText(cv.getContext("2d"), p, 512, 200, 1024, true);
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Keep the garment's original maps. The separate ink sampler is owned by
// the material and released by the stage's existing texture disposal pass.
function shade(m, p, tex, source, mat, center, width) {
  m.rfInk = tex;
  m.customProgramCacheKey = () => "rf-cloth-2-" + source;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      rfInk: { value: tex },
      rfMatrix: { value: mat },
      rfSide: { value: p.side === "Back" ? -1 : p.side === "Both" ? 0 : 1 },
      rfCenter: { value: center + width * (p.height ?? 0) * 0.0038 },
      rfWidth: { value: (width * (p.size ?? 100)) / 100 },
      rfRelief: { value: (p.relief ?? 55) / 100 },
    });
    shader.vertexShader =
      "uniform mat4 rfMatrix; varying vec3 rfRest;\n" +
      (source === "skin" ? "attribute vec3 rfSurface;\n" : "") +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nrfRest=" +
          (source === "skin"
            ? "rfSurface"
            : "(rfMatrix*vec4(position,1.0)).xyz") +
          ";",
      );
    shader.fragmentShader =
      "uniform sampler2D rfInk; uniform float rfCenter,rfWidth,rfSide,rfRelief; varying vec3 rfRest;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
      #include <color_fragment>
      float rfFace=sign(rfRest.z);
      float rfX=rfRest.x/rfWidth;
      // Compress letters towards the side seams and follow the chest contour.
      float rfU=rfX*(1.0+0.44*rfX*rfX);
      float rfV=(rfRest.y-rfCenter)/rfWidth+0.17*rfX*rfX;
      vec2 rfUV=vec2(rfFace*rfU,2.56*rfV)+0.5;
      vec4 rfPaint=texture2D(rfInk,rfUV);
      float rfMask=rfPaint.a*step(0.0,rfSide*rfFace)*step(abs(rfU),0.5)*step(abs(rfV),0.195);
      float rfThread=sin(rfU*410.0)*sin(rfV*610.0)*(1.0-smoothstep(0.002,0.009,fwidth(rfU)+fwidth(rfV)));
      diffuseColor.rgb=mix(diffuseColor.rgb,rfPaint.rgb*(0.93+0.065*rfThread)+0.05*diffuseColor.rgb,rfMask);
    `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
      #include <normal_fragment_maps>
      // A shallow raised ink edge reacts to the same stage lights as the fabric.
      vec3 rfDx=dFdx(-vViewPosition),rfDy=dFdy(-vViewPosition);
      vec3 rfT=cross(rfDy,normal),rfB=cross(normal,rfDx);
      float rfDet=dot(rfDx,rfT);
      float rfH=rfMask*rfRelief*rfWidth*0.006;
      vec3 rfGrad=sign(rfDet)*(dFdx(rfH)*rfT+dFdy(rfH)*rfB);
      normal=normalize(normal-rfGrad/max(abs(rfDet),1e-9));
    `,
        );
  };
  m.needsUpdate = true;
}

export function applyPrint(mesh, m, root, p, center, width) {
  if (!p?.text?.trim()) return;
  mesh.updateWorldMatrix(true, false);
  const mat = root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  shade(m, p, lettering(p), "clay", mat, center, width);
}

// Compute UV anchors once on the fitted rest pose, including quantized
// skins. The GPU interpolates these coordinates as the skeleton animates.
export function printOutfit(model, root, c) {
  const p = c.print;
  if (!p?.text?.trim()) return;
  root.updateWorldMatrix(true, false);
  model.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const anchor = (key) =>
    c.bones?.[key] &&
    model
      .getObjectByName(c.bones[key])
      ?.getWorldPosition(new Vector3())
      .applyMatrix4(inverse);
  const hip = anchor("hips"),
    neck = anchor("neck") || anchor("head");
  const span = hip && neck ? neck.y - hip.y : 0;
  const relative = span > 0.15 && span < 1.65;
  const lower = p.area === "Lower";
  // Clear the shirt hem and the gap between the robot's articulated legs.
  const lowerOffset =
    c.name === "Robot · Blocky"
      ? 0.31
      : c.name === "Avaturn"
        ? -0.084
        : c.name === "AvatarSDK"
          ? -0.07
          : -0.035;
  const mid = relative
    ? hip.clone().lerp(neck, lower ? lowerOffset : 0.69)
    : new Vector3(0, lower ? 1.33 : 1.93, 0);
  const width =
    (relative ? Math.min(0.48, Math.max(0.27, span * 0.39)) : 0.31) *
    (lower ? (c.name === "Avaturn" ? 0.68 : 0.76) : 1);
  const garment = (m) =>
    lower
      ? m.userData.cleanPants ||
        /bottom|pants|trousers|skirt|onepiece|shorts|jeans|dress|avaturn_look/i.test(
          m.name,
        )
      : m.userData.cleanTop ||
        /onepiece|tops?[_ .-]|jacket|shirt|jersey|hoodie|dress|sweater/i.test(
          m.name,
        );
  let dedicated = false,
    tex;
  const materials = new Map();
  const refs = new Map();
  model.traverseVisible((o) => {
    if (!o.isMesh) return;
    refs.set(o.geometry, (refs.get(o.geometry) || 0) + 1);
    for (const m of [].concat(o.material))
      materials.set(m, (materials.get(m) || 0) + 1);
    if ([].concat(o.material).some(garment)) dedicated = true;
  });
  model.traverseVisible((o) => {
    if (!o.isMesh) return;
    const eligible = (m) =>
      dedicated
        ? garment(m)
        : !m.userData.cleanPants &&
          !/hair|eyes?|shoe|teeth|glasses|lash|head|skin\b|weapon|sword/i.test(
            m.name + " " + o.name,
          );
    if (![].concat(o.material).some(eligible)) return;
    const count = o.geometry.attributes.position.count;
    const matrix = new Matrix4().multiplyMatrices(inverse, o.matrixWorld);
    const pos = new Vector3(),
      surface = new Float32BufferAttribute(new Float32Array(count * 3), 3);
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 0; i < count; i++) {
      o.getVertexPosition(i, pos).applyMatrix4(matrix).sub(mid);
      // Keep the open back of this dress clear of ink.
      const narrowBack = !lower && c.name === "VRoid" && pos.z < 0;
      surface.setXYZ(
        i,
        narrowBack ? pos.x * 1.36 : pos.x,
        narrowBack ? (pos.y + width * 0.56) * 1.36 : pos.y,
        pos.z,
      );
      lo = Math.min(lo, pos.y);
      hi = Math.max(hi, pos.y);
    }
    if (lo > width * 0.65 || hi < -width * 0.65) return;
    if (refs.get(o.geometry) > 1) {
      refs.set(o.geometry, refs.get(o.geometry) - 1);
      o.geometry = o.geometry.clone();
    }
    o.geometry.setAttribute("rfSurface", surface);
    tex ??= lettering(p);
    const apply = (m) => {
      if (!eligible(m)) return m;
      const uses = materials.get(m);
      materials.set(m, uses - 1);
      const out = uses > 1 ? m.clone() : m;
      shade(out, p, tex, "skin", null, 0, width);
      return out;
    };
    o.material = Array.isArray(o.material)
      ? o.material.map(apply)
      : apply(o.material);
  });
}
