import * as T from "three";
import { inspectSet, groundMap } from "./terrain.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { modelData, dispose } from "./characters.js";

// Cache compressed files, never a mutable mesh or GPU object shared by two stages.
const files = new Map();
let fileBytes = 0;
const templates = new Map();
let geometryBytes = 0;
const pending = new Map();
async function propSource(name) {
  let item = templates.get(name);
  if (item) {
    templates.delete(name);
    templates.set(name, item);
  } else {
    if (!pending.has(name))
      pending.set(
        name,
        bake(name)
          .then((result) => {
            const bytes = Object.values(result.geo.attributes).reduce(
              (n, a) => n + a.array.byteLength,
              0,
            );
            if (bytes <= 24 * 1024 ** 2) {
              while (geometryBytes + bytes > 24 * 1024 ** 2) {
                const oldest = templates.keys().next().value;
                geometryBytes -= templates.get(oldest).bytes;
                templates.delete(oldest);
              }
              geometryBytes += bytes;
              templates.set(name, { ...result, bytes });
            }
            return result;
          })
          .finally(() => pending.delete(name)),
      );
    item = await pending.get(name);
  }
  return { geo: item.geo.clone(), size: item.size };
}
async function bake(name) {
  if (!/^[a-z_]+$/.test(name)) throw Error("Unknown world prop");
  let bytes = files.get(name);
  if (bytes) files.delete(name);
  else {
    // propSource already coalesces requests for each name.
    const response = await fetch("/worlds/" + name + ".glb");
    if (!response.ok) throw Error("Missing world prop: " + name);
    bytes = await response.arrayBuffer();
    fileBytes += bytes.byteLength;
  }
  files.set(name, bytes);
  while (fileBytes > 32 * 1024 ** 2) {
    const oldest = files.keys().next().value;
    fileBytes -= files.get(oldest).byteLength;
    files.delete(oldest);
  }
  const { scene } = await modelData(bytes.slice(0));
  scene.updateMatrixWorld(true);
  const parts = [];
  // The city kit uses a flat palette. Bake solid colours to vertex attributes
  // once on load so a whole building can be drawn with one material.
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const g = node.geometry.index
      ? node.geometry.toNonIndexed()
      : node.geometry.clone();
    g.applyMatrix4(node.matrixWorld);
    for (const key of Object.keys(g.attributes))
      if (!["position", "normal"].includes(key)) g.deleteAttribute(key);
    if (!g.attributes.normal) g.computeVertexNormals();
    const color = node.material.color;
    const rgba = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgba.length; i += 3) color.toArray(rgba, i);
    g.setAttribute("color", new T.BufferAttribute(rgba, 3));
    parts.push(g);
  });
  const geo = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  dispose(scene);
  geo.computeBoundingBox();
  const b = geo.boundingBox,
    mid = b.getCenter(new T.Vector3()),
    size = b.getSize(new T.Vector3());
  geo.translate(-mid.x, -b.min.y, -mid.z);
  return { geo, size };
}
export async function modelBank(names) {
  const models = new Map(
    await Promise.all(
      [...new Set(names.filter(Boolean))].map(async (name) => [
        name,
        await propSource(name),
      ]),
    ),
  );
  const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    side: T.DoubleSide,
  });
  const draw = (parent, name, x, y, z, width, yaw = 0, limit = 99) => {
    const { geo, size } = models.get(name);
    const o = new T.Mesh(geo, paint);
    o.scale.setScalar(
      Math.min(
        width / Math.max(size.x, size.z, 0.01),
        limit / Math.max(size.y, 0.01),
      ),
    );
    o.position.set(x, y, z);
    o.rotation.y = yaw;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  // Batch only explicitly static props. Vehicles and animated boats keep individual transforms.
  draw.batch = (parent, name, transforms) => {
    const { geo, size } = models.get(name),
      mesh = new T.InstancedMesh(geo, paint, transforms.length);
    const pose = new T.Object3D();
    transforms.forEach(([x, y, z, w, yaw, limit], i) => {
      pose.position.set(x, y, z);
      pose.rotation.y = yaw;
      pose.scale.setScalar(
        Math.min(
          w / Math.max(size.x, size.z, 0.01),
          limit / Math.max(size.y, 0.01),
        ),
      );
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.receiveShadow = true;
    parent.add(mesh);
  };
  return draw;
}
export async function readWorld(file) {
  if (
    !file.name.toLowerCase().endsWith(".glb") ||
    file.size < 24 ||
    file.size > 32 * 1024 * 1024
  )
    throw Error("Choose one self-contained GLB under 32 MB.");
  const bytes = await file.arrayBuffer();
  const { scene } = await modelData(bytes);
  try {
    let vertices = 0;
    scene.traverse((node) => {
      if (node.isMesh)
        vertices += node.geometry.attributes.position?.count || 0;
    });
    if (!vertices || vertices > 600000)
      throw Error("Choose a static set with 1–600,000 vertices.");
    const size = new T.Box3().setFromObject(scene).getSize(new T.Vector3());
    if (!Number.isFinite(size.length()) || size.length() < 0.001)
      throw Error("Invalid scene dimensions.");
    return {
      bytes,
      walkable: !!inspectSet(scene),
      name: file.name.slice(0, -4).trim().slice(0, 56) || "Custom set",
      scale: 1,
      turn: 0,
    };
  } finally {
    dispose(scene);
  }
}
export async function addBackdrop(scene, item) {
  const obj = (await modelData(item.bytes.slice(0))).scene;
  const rig = new T.Group();
  rig.add(obj);
  rig.rotation.y = (item.turn * Math.PI) / 180;
  rig.scale.setScalar(1);
  const size = new T.Box3().setFromObject(rig).getSize(new T.Vector3());
  rig.scale.setScalar((9 / Math.max(size.x, size.z, 0.01)) * item.scale);
  const b = new T.Box3().setFromObject(rig);
  const terrain = item.walkable && !item.backdropOnly && inspectSet(obj);
  if (terrain) {
    const floor = new T.Box3();
    for (const node of terrain.floors) floor.expandByObject(node);
    const center = floor.getCenter(new T.Vector3());
    rig.position.set(-center.x, -floor.min.y, -center.z);
    rig.updateMatrixWorld(true);
    scene.userData.ground = groundMap(terrain);
  } else rig.position.set(-(b.max.x + b.min.x) / 2, -b.min.y, -b.max.z - 1.25);
  rig.traverse((o) => {
    if (o.isLight) o.visible = false;
    if (o.isMesh && o.visible && o.geometry.attributes.position.count < 30000)
      o.userData.frameBlocker = true;
  });
  scene.add(rig);
}
export function panel(
  k,
  parent,
  text,
  x,
  y,
  z,
  w,
  h,
  back = "#2a2338",
  front = "#ffdaa1",
) {
  const cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = Math.max(64, Math.min(450, Math.round((768 * h) / w)));
  const c = cv.getContext("2d");
  c.fillStyle = back;
  c.fillRect(0, 0, cv.width, cv.height);
  c.strokeStyle = front;
  c.lineWidth = 5;
  c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  c.fillStyle = front;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "800 " + Math.round(cv.height * 0.62) + "px Arial";
  c.fillText(text, 384, cv.height * 0.528, 680);
  const map = new T.CanvasTexture(cv);
  map.colorSpace = T.SRGBColorSpace;
  return k.mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
    x,
    y,
    z,
  );
}
export function skyDome(k, scene, light, coast = false) {
  const day = light === "Day",
    warm = light === "Warm";
  const colors = day
    ? ["#289ae5", "#8fdef9", "#f9edcb"]
    : warm
      ? ["#593686", "#f47063", "#ffce78"]
      : ["#121438", "#41428e", "#f47f9c"];
  scene.fog = new T.FogExp2(colors[1], day ? 0.021 : 0.028);
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new T.Color(colors[0]) },
      mid: { value: new T.Color(colors[1]) },
      low: { value: new T.Color(colors[2]) },
    },
    vertexShader:
      "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 dir;uniform vec3 top,mid,low;void main(){
    vec3 d=normalize(dir);
    vec3 c=mix(low,mid,smoothstep(-.01,.18,d.y));
    c=mix(c,top,smoothstep(.13,.43,d.y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
  });
  const dome = k.mesh(scene, new T.SphereGeometry(34, 36, 20), sky, 0, 0, 0);
  dome.castShadow = dome.receiveShadow = false;
  const x = coast ? -2.65 : 2.5;
  k.ball(
    scene,
    day ? "!#fffce1" : warm ? "!#ffeb93" : "!#f9f4ff",
    x,
    day ? 5.25 : warm ? 3.28 : 4.7,
    -14,
    0.87,
  );
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: scene.userData.halo,
      color: day ? "#fff5e9" : warm ? "#ff9b29" : "#949dea",
      opacity: 0.74,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sprite.position.set(x, day ? 5.25 : warm ? 3.28 : 4.7, -13.95);
  sprite.scale.setScalar(7);
  scene.add(sprite);
  if (!day && !warm) {
    const pts = new T.BufferGeometry();
    const p = [];
    for (let j = 0; j < 300; j++)
      p.push(k.random() * 39 - 19, k.random() * 10 + 2, -19);
    pts.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    scene.add(
      new T.Points(
        pts,
        new T.PointsMaterial({ size: 0.046, color: "#ffedbf" }),
      ),
    );
  }
  return dome;
}
