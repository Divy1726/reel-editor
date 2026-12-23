import { CanvasTexture, SRGBColorSpace, Matrix4 } from "three";
export function printText(g, p, x, y, width) {
  const word = p?.text?.trim().slice(0, 24);
  if (!word) return;
  g.save();
  g.translate(x, y);
  g.scale(width / 512, width / 512);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.font = "900 160px Arial, sans-serif";
  const fit = Math.min(1, 488 / Math.max(1, g.measureText(word).width));
  g.scale(fit, fit);
  g.lineWidth = 14;
  g.strokeStyle = p.color === "#111111" ? "#ffffff" : "#15121e";
  g.strokeText(word, 0, 0);
  g.fillStyle = p.color || "#ffffff";
  g.fillText(word, 0, 0);
  g.restore();
}
// Project once in garment rest space. The shirt skin, including spine twists,
// carries the coordinates. Shared skin/hair textures never receive lettering.
export function applyPrint(mesh, m, root, p, center = 1.93, width = 0.31) {
  if (!p?.text?.trim()) return;
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 200;
  printText(cv.getContext("2d"), p, 256, 100, 512);
  m.map = new CanvasTexture(cv);
  m.map.colorSpace = SRGBColorSpace;
  mesh.updateWorldMatrix(true, false);
  const matrix = new Matrix4()
    .copy(root.matrixWorld)
    .invert()
    .multiply(mesh.matrixWorld);
  m.customProgramCacheKey = () => "rf-print-1";
  m.onBeforeCompile = (shader) => {
    shader.uniforms.rfMatrix = { value: matrix };
    shader.uniforms.rfSide = {
      value: p.side === "Back" ? -1 : p.side === "Both" ? 0 : 1,
    };
    shader.uniforms.rfCenter = { value: center };
    shader.uniforms.rfWidth = { value: width };
    shader.vertexShader =
      "uniform mat4 rfMatrix; varying vec3 rfRest;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nrfRest=(rfMatrix*vec4(position,1.0)).xyz;",
      );
    shader.fragmentShader =
      "uniform float rfCenter,rfWidth,rfSide; varying vec3 rfRest;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
    float faceSide=sign(rfRest.z);
    vec2 printUV=vec2(rfRest.x*faceSide/rfWidth,(rfRest.y-rfCenter)*2.56/rfWidth)+0.5;
    if(rfSide*faceSide>=0.0&&all(greaterThanEqual(printUV,vec2(0.0)))&&all(lessThanEqual(printUV,vec2(1.0)))){
      vec4 inkSample=texture2D(map,printUV);
      diffuseColor.rgb=mix(diffuseColor.rgb,inkSample.rgb,inkSample.a);
    }`,
      );
  };
  m.needsUpdate = true;
}
