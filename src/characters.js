import { validateLayout } from "./rig/layout.js";
import { checkAvatarBudget } from "./rig/avatarBudget.js";
import { designFor, hairstyles } from "./rig/design.js";
import { fingerBindings } from "./rig/fingers.js";
import { discoverRig } from "./rig/facial.js";
import { unzipSync, zipSync, strFromU8, strToU8 } from "fflate";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { LoadingManager } from "three";
import {portraitFor} from "./politicalCast.js";
export const originals = [
  {
    id: "boy",
    name: "Clay Boy",
    style: "curly",
    skin: "#bf7042",
    hair: "#201416",
    jacket: "#c32922",
    shirt: "#241f24",
    stubble: true,
  },
  {
    id: "girl",
    name: "Clay Girl",
    style: "bun",
    skin: "#cb8159",
    hair: "#341b19",
    jacket: "#0e8179",
    shirt: "#ffe6ba",
    stubble: false,
  },
];
export const guestCast = [
  {
    id: "arlo",
    name: "Arlo",
    style: "cap",
    skin: "#995332",
    hair: "#221516",
    jacket: "#3151ac",
    shirt: "#fff0ca",
    stubble: false,
  },
  {
    id: "nia",
    name: "Nia",
    style: "bob",
    skin: "#e49b6c",
    hair: "#421f35",
    jacket: "#ac254c",
    shirt: "#ffd478",
    stubble: false,
  },
  {
    id: "kian",
    name: "Kian",
    style: "fade",
    skin: "#ad6440",
    hair: "#1d151d",
    jacket: "#15525d",
    shirt: "#ffcd75",
    stubble: true,
  },
  {
    id: "mira",
    name: "Mira",
    style: "braid",
    skin: "#cc8155",
    hair: "#211420",
    jacket: "#832a3a",
    shirt: "#f4ceac",
    stubble: false,
  },
];
export function characterFile(c) {
  const {
    model,
    name,
    style,
    skin,
    hair,
    jacket,
    shirt,
    stubble,
    bones,
    expressions,
    animations,
  } = c;
  const manifest = JSON.stringify(
    {
      format: "ReelForge/1",
      ...(c.portrait?{portrait:c.portrait}:{}),
      ...(c.design ? { design: designFor(c) } : {}),
      name,
      style,
      skin,
      hair,
      jacket,
      shirt,
      stubble,
      bones,
      expressions,
      animations,
    },
    null,
    2,
  );
  return model
    ? new Blob([
        zipSync({
          "character.json": strToU8(manifest),
          "model.glb": new Uint8Array(model),
        }),
      ])
    : new Blob([manifest], { type: "application/json" });
}
export async function modelData(buffer) {
  if (buffer.byteLength < 20) throw Error("Use a complete GLB 2.0 model.");
  const view = new DataView(buffer);
  if (
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2 ||
    view.getUint32(8, true) !== buffer.byteLength ||
    view.getUint32(16, true) !== 0x4e4f534a
  )
    throw Error("Use a GLB 2.0 model.");
  const json = JSON.parse(
    strFromU8(new Uint8Array(buffer, 20, view.getUint32(12, true))),
  );
  if (json.extensions?.VRM)
    throw Error("Convert this VRM 0.x model to VRM 1.0 before importing.");
  if (
    json.buffers?.length !== 1 ||
    json.buffers[0].uri != null ||
    json.images?.some(
      (i) => i.uri != null || !["image/jpeg", "image/png"].includes(i.mimeType),
    ) ||
    json.extensionsRequired?.some(
      (e) => !["VRMC_vrm", "KHR_materials_unlit"].includes(e),
    ) ||
    json.nodes?.length > 500 ||
    json.accessors?.some((a) => a.count > 500000 || a.sparse)
  )
    throw Error(
      "Use one embedded buffer, PNG or JPEG textures and an uncompressed rig.",
    );
  checkAvatarBudget(json, view);
  validateLayout(json, view);
  let vertices = 0;
  for (const node of json.nodes || [])
    for (const prim of json.meshes?.[node.mesh]?.primitives || []) {
      vertices += json.accessors?.[prim.attributes?.POSITION]?.count || 0;
      if (vertices > 600000)
        throw Error("Simplify this model to 600,000 vertices or fewer.");
    }
  const manager = new LoadingManager();
  manager.setURLModifier((u) => {
    if (!u.startsWith("blob:" + location.origin + "/"))
      throw Error("External assets are not allowed.");
    return u;
  });
  const loader = new GLTFLoader(manager);
  const vrm = json.extensions?.VRMC_vrm;
  if (vrm) {
    if (vrm.specVersion !== "1.0" || !json.extensionsUsed?.includes("VRMC_vrm"))
      throw Error("Use a VRM 1.0 humanoid.");

    const { VRMCoreLoaderPlugin } = await import("@pixiv/three-vrm-core");
    loader.register((parser) => new VRMCoreLoaderPlugin(parser));
  }
  const result = await loader.parseAsync(buffer, "");
  if (vrm && !result.userData.vrmCore) {
    dispose(result.scene);
    throw Error("The VRM 1.0 humanoid could not be loaded.");
  }
  // Keep all render paths (including existing imported copies) on the same
  // unbranded apparel. Never drop a texture from a shared skin/body atlas.
  result.scene.traverse((node) => {
    if (!node.isMesh) return;
    if (
      !node.isSkinnedMesh &&
      /^(?:[12]H_|Knife|Throwable|Mug$|Barbarian_Round_Shield|Badge_Shield|Rectangle_Shield|Round_Shield|Spike_Shield|Skeleton_(?:Axe|Arrow|Blade|Crossbow|Staff|Shield|Quiver)|Spellbook|Wand|Dagger|Quiver|Bow$|Staff$)/i.test(
        node.name,
      )
    )
      node.visible = false;
    for (const m of [].concat(node.material || [])) {
      if (
        !/^(?:.*[_ .-])?(?:outfit[_ .-]?(?:top|bottom|shoes|footwear)|t_?shirt|shirt|hoodie|jersey|sweater|jacket|avaturn_look_0_material)(?:[._ ]\d+)?$/i.test(
          m.name,
        )
      )
        continue;
      for (const key of [
        "map",
        "emissiveMap",
        "normalMap",
        "bumpMap",
        "roughnessMap",
        "metalnessMap",
        "aoMap",
      ]) {
        m[key]?.dispose();
        m[key] = null;
      }
      m.userData.cleanPants = /bottom/i.test(m.name);
      m.userData.cleanTop = !/bottom|shoes|footwear/i.test(m.name);
      if (m.userData.cleanTop) result.userData.plainShirt = true;
      m.color.set(
        /bottom|shoes|footwear/i.test(m.name)
          ? 0x28304a
          : /wolf3d/i.test(m.name)
            ? 0xb14b62
            : /avaturn/i.test(m.name)
              ? 0x345381
              : 0x20716b,
      );
      m.vertexColors = false;
      m.emissive?.set(0);
      m.metalness = 0;
      m.roughness = 0.86;
      m.needsUpdate = true;
    }
  });
  return result;
}
export async function readCharacter(file) {
  if (file.size > 32 * 1024 * 1024) throw Error("Use a character under 32 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let spec, model;
  const raw = /\.(?:glb|vrm)$/i.test(file.name);
  if (raw) {
    spec = { format: "ReelForge/1", name: file.name.slice(0, -4) };
    model = bytes.buffer;
  } else if (/\.zip$/i.test(file.name)) {
    const names = new Set();
    const data = unzipSync(bytes, {
      filter: (e) => {
        if (
          !["character.json", "model.glb"].includes(e.name) ||
          names.has(e.name) ||
          e.originalSize > (e.name === "character.json" ? 262144 : 33554432)
        )
          throw Error("Include only character.json and model.glb.");
        names.add(e.name);
        return true;
      },
    });
    if (!data["character.json"] || !data["model.glb"])
      throw Error("Missing manifest or GLB.");
    spec = JSON.parse(strFromU8(data["character.json"]));
    model = data["model.glb"].slice().buffer;
  } else spec = JSON.parse(strFromU8(bytes));
  if (
    spec.format !== "ReelForge/1" ||
    typeof spec.name !== "string" ||
    !spec.name.trim()
  )
    throw Error("Use the exported ReelForge/1 format.");
  const name = spec.name.trim().slice(0, 42);
  if (model) {
    const obj = await modelData(model);
    const bones = {},
      expressions = {},
      animations = {};
    try {
      const vrm = obj.userData.vrmCore;
      if (vrm) {
        const human = vrm.humanoid;
        const bones = {};
        for (const key of ["head", "hips"]) {
          const node = human.getRawBoneNode(key);
          if (!node) throw Error("Missing VRM bone " + key);
          bones[key] = node.name || key;
        }
        return {
          name,
          model,
          bones,
          formatVRM: 1,
          animations: {},
          expressions: {},
          hasFingerRig: ["left", "right"].some(
            (side) => !!human.getNormalizedBoneNode(side + "IndexProximal"),
          ),
        };
      }
      if (/\.vrm$/i.test(file.name))
        throw Error("Use a VRM 1.0 avatar or import a rigged .glb file.");
      if (raw) Object.assign(spec, discoverRig(obj));
      for (const [key, bone] of Object.entries(spec.bones || {})) {
        if (
          typeof bone !== "string" ||
          !obj.scene.getObjectByName(bone)?.isBone
        )
          throw Error("Missing rig bone " + key);
        bones[key] = bone;
      }
      if (!bones.head || !bones.hips)
        throw Error("Map bones.head and bones.hips in character.json.");
      for (const [key, clip] of Object.entries(spec.animations || {})) {
        if (!obj.animations.some((a) => a.name === clip))
          throw Error("Missing action " + key);
        animations[key] = clip;
      }
      for (const [key, shape] of Object.entries(spec.expressions || {})) {
        let found = false;
        obj.scene.traverse((n) => {
          if (
            typeof shape === "string" &&
            Object.hasOwn(n.morphTargetDictionary || {}, shape)
          )
            found = true;
        });
        if (!found) throw Error("Missing expression " + key);
        expressions[key] = shape;
      }
      return {
        name,
        bones,
        animations,
        expressions,
        model,
        plainShirt: !!obj.userData.plainShirt,
        hasFingerRig: fingerBindings(obj.scene).length > 0,
      };
    } finally {
      dispose(obj.scene);
    }
  }
  const c = { name, style: spec.style, stubble: !!spec.stubble };
  if(spec.portrait){
    const preset=portraitFor(spec.portrait);
    if(!preset)throw Error("Unknown portrait preset.");
    c.portrait=preset.portrait;
    c.looks=preset.looks;
  }
  if (spec.design) c.design = designFor(spec);
  if (!hairstyles.includes(c.style))
    throw Error("Choose a supported hairstyle.");
  for (const field of ["skin", "hair", "jacket", "shirt"]) {
    if (!/^#[\da-f]{6}$/i.test(spec[field]))
      throw Error("Invalid color for " + field);
    c[field] = spec[field];
  }
  return c;
}
export function dispose(scene) {
  const used = new Set(),
    geometries = new Set();
  scene.traverse((n) => {
    if (n.geometry && !geometries.has(n.geometry)) {
      n.geometry.dispose();
      geometries.add(n.geometry);
    }
    n.skeleton?.dispose();
    for (const m of [].concat(n.material || []))
      if (!used.has(m)) {
        for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
        m.dispose();
        used.add(m);
      }
  });
}
