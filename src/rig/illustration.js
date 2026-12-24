import * as T from "three";

// Shade only the actor. Use camera-space key light to keep the palette
// readable through cuts, even in a dark set. Keep printed fabric pigments.
const cel = `
  vec3 rfN = normalize(normal);
  float rfKey = dot(rfN, vec3(-0.415, 0.52, 0.745));
  float rfLight = smoothstep(0.19, 0.225, rfKey);
  float rfGlow = smoothstep(0.83, 0.87, rfKey);
  vec3 rfContour = vec3(0.019,0.011,0.034);
  vec3 rfBase = diffuseColor.rgb;
  rfBase = max(vec3(0.), mix(vec3(dot(rfBase,vec3(.299,.587,.114))), rfBase, 1.13));
  vec3 rfPaint = rfBase * mix(vec3(.56,.48,.63), vec3(1.06,1.02,1.),rfLight);
  rfPaint += rfGlow * (.09 * rfBase + vec3(.014,.012,.009));
  float rfEdge = smoothstep(.11,.21,abs(dot(rfN,normalize(vViewPosition))));
  outgoingLight = mix(rfContour,rfPaint + rfContour*.4,rfEdge);
  #include <opaque_fragment>
`;

function outlineMaterial(scale) {
  const mat = new T.MeshNormalMaterial({
    side: T.BackSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
    toneMapped: false,
  });
  // BackSide reverses the normal. Expand after morphs and skinning.
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
       vec2 rfLine = transformedNormal.xy;
       gl_Position.xy -= vec2(projectionMatrix[0][0],projectionMatrix[1][1])
          * rfLine / max(length(rfLine),0.18) * min(${0.009 * scale}, gl_Position.w*.0028);`,
    );
    shader.fragmentShader = `void main(){
      gl_FragColor=vec4(.019,.011,.034,1.);
      #include <colorspace_fragment>
    }`;
  };
  return mat;
}

export function illustrateRig(root, look, scale = 1) {
  if (look !== "Ink" && look !== "Facet") return;
  const palette = new Map(),
    edges = [],
    originals = [],
    shells = [];
  function paint(source) {
    if (palette.has(source)) return palette.get(source);
    if (!source || source.isShaderMaterial) return source;
    const m =
      source.isMeshBasicMaterial && source.map
        ? new T.MeshStandardMaterial({
            map: source.map,
            color: source.color,
            alphaTest: source.alphaTest,
            transparent: source.transparent,
            opacity: source.opacity,
            side: source.side,
            vertexColors: source.vertexColors,
            alphaMap: source.alphaMap,
            depthWrite: source.depthWrite,
          })
        : source.clone();
    if (source.rfInk) m.rfInk = source.rfInk;
    palette.set(source, m);
    // Preserve the custom print/depth shader, which Material.clone omits.
    const key = source.customProgramCacheKey();
    m.customProgramCacheKey = () => "rf-character-" + look + "-" + key;
    m.onBeforeCompile = (shader, renderer) => {
      source.onBeforeCompile.call(m, shader, renderer);
      if (
        look === "Facet" &&
        shader.fragmentShader.includes("#include <normal_fragment_begin>")
      )
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          "normal = normalize(floor(normal * 5.0 + 0.5));",
        );
      if (
        look === "Ink" &&
        shader.fragmentShader.includes("#include <normal_fragment_begin>")
      )
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          cel,
        );
    };
    if ("flatShading" in m) m.flatShading = look === "Facet";
    if (look === "Ink") {
      m.toneMapped = false;
      m.normalMap = null;
      m.bumpMap = null;
    }
    return m;
  }
  root.traverse((o) => {
    if (!o.isMesh) return;
    originals.push([o, o.material]);
    o.material = Array.isArray(o.material)
      ? o.material.map(paint)
      : paint(o.material);
    if (
      look !== "Ink" ||
      o.isInstancedMesh ||
      !o.geometry.attributes.normal ||
      []
        .concat(o.material)
        .some(
          (m) =>
            m.transparent ||
            m.alphaTest ||
            m.isMeshBasicMaterial ||
            m.isShaderMaterial,
        )
    )
      return;
    edges.push(o);
  });
  const ink = edges.length ? outlineMaterial(scale) : null;
  for (const o of edges) {
    const shell = o.isSkinnedMesh
      ? new T.SkinnedMesh(o.geometry, ink)
      : new T.Mesh(o.geometry, ink);
    if (o.isSkinnedMesh) {
      shell.bindMode = o.bindMode;
      shell.bind(o.skeleton, o.bindMatrix);
    }
    shell.morphTargetInfluences = o.morphTargetInfluences;
    shell.frustumCulled = false;
    shell.raycast = () => {};
    o.add(shell);
    shells.push(shell);
  }
  // The card renderer draws all looks from one decoded asset.
  return () => {
    for (const shell of shells) shell.removeFromParent();
    for (const [mesh, material] of originals) mesh.material = material;
    ink?.dispose();
    for (const m of palette.values()) m.dispose();
  };
}
