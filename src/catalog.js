import { illustrateRig } from "./rig/illustration.js";
import { readCharacter, modelData, dispose } from "./characters.js";
import { localFile } from "./personal.js";
import { store } from "./media.js";
import * as T from "three";
import { choices } from "./story.js";
export const version = "looks-6";
const fileList = "character-imports-v1";
const fingerprint = async (file) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await file.arrayBuffer()),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
export async function importPack(files, items, signal, progress) {
  const known = new Set(items.map((x) => x.id)),
    errors = [];
  let added = 0,
    duplicates = 0;
  for (const file of files) {
    signal.throwIfAborted();
    try {
      if (!/\.(glb|vrm)$/i.test(file.name) || file.size > 33554432)
        throw Error("Use GLB or VRM under 32 MB");
      const hash = await fingerprint(file),
        id = "local-" + hash;
      if (known.has(id)) {
        duplicates++;
        continue;
      }
      const actor = await readCharacter(file);
      signal.throwIfAborted();
      const item = {
        id,
        hash,
        name: actor.name,
        pack: "Imported",
        file: file.name,
        bytes: file.size,
      };
      await store("actor:" + hash, file);
      const list = (await store(fileList)) || [];
      await store(fileList, [...list.filter((a) => a.id !== id), item]);
      known.add(id);
      added++;
    } catch (e) {
      signal.throwIfAborted();
      errors.push(file.name + " · " + e.message);
    } finally {
      progress({ added, duplicates, errors: [...errors] });
    }
  }
}
export async function catalog() {
  const res = await fetch("/personal-library/@cast", { cache: "no-store" });
  if (!res.ok) throw Error("Character library is unavailable.");
  const disk = await res.json(),
    ids = new Set(disk.map((x) => x.id));
  return [
    ...disk,
    ...((await store(fileList)) || []).filter((x) => !ids.has(x.id)),
  ];
}
export async function acquire(item) {
  const file =
    item.pack === "Imported"
      ? await store("actor:" + item.hash)
      : await localFile(item.file);
  if (!file)
    throw Error("Re-import " + item.file + " to restore this character.");
  const hash = await fingerprint(file);
  if (hash !== item.hash)
    throw Error("File changed. Refresh the character library.");
  const actor = await readCharacter(file);
  return {
    ...actor,
    id: item.id,
    name: item.name,
    roles: ["Boy", "Girl"],
    installed: true,
  };
}
export const cardKey = (item) => "portrait:" + version + ":" + item.id;
// Only one throwaway thumbnail renderer for a batch. No RAF or permanent GPU cache.
export async function indexCards(items, emit, cancelled, rebuild = false) {
  const prepared = rebuild
    ? {}
    : await fetch("/personal-library/@portraits")
        .then((r) => r.json())
        .catch(() => ({}));
  let renderer;
  try {
    for (const item of items) {
      if (cancelled()) break;
      let asset;
      try {
        const old = prepared[cardKey(item)] || (await store(cardKey(item)));
        if (old) {
          emit(item, old);
          continue;
        }
        const c = await acquire(item);
        if (cancelled()) break;
        asset = await modelData(c.model);
        const model = asset.scene,
          stage = new T.Scene();
        const idle = asset.animations.find((a) => a.name === c.animations.Idle);
        if (idle) {
          const mixer = new T.AnimationMixer(model);
          mixer.clipAction(idle).play();
          mixer.setTime(0.1);
        }
        if (!idle && !c.formatVRM) {
          for (const [side, sign] of [
            ["left", 1],
            ["right", -1],
          ]) {
            const bone = model.getObjectByName(c.bones[side + "UpperArm"]),
              child = model.getObjectByName(c.bones[side + "LowerArm"]);
            if (!bone || !child) continue;
            const a = bone.getWorldPosition(new T.Vector3()),
              b = child.getWorldPosition(new T.Vector3());
            const inv = bone.parent
              .getWorldQuaternion(new T.Quaternion())
              .invert();
            const q = new T.Quaternion().setFromUnitVectors(
              b.sub(a).normalize().applyQuaternion(inv),
              new T.Vector3(0.2 * sign, -1, 0.05)
                .normalize()
                .applyQuaternion(inv),
            );
            bone.quaternion.premultiply(q);
          }
        }
        model.updateMatrixWorld(true);
        const box = new T.Box3(),
          facial = new Set(),
          bones = new Set(),
          textures = new Set();
        let triangles = 0,
          pixels = 0;
        model.traverse((o) => {
          if (o.isBone) bones.add(o.name);
          if (!o.isMesh) return;
          if (o.visible) {
            if (o.isSkinnedMesh) o.computeBoundingBox();
            else o.geometry.computeBoundingBox();
            box.union(
              (o.isSkinnedMesh ? o.boundingBox : o.geometry.boundingBox)
                .clone()
                .applyMatrix4(o.matrixWorld),
            );
          }
          triangles += Math.floor(
            (o.geometry.index || o.geometry.attributes.position).count / 3,
          );
          Object.keys(o.morphTargetDictionary || {}).forEach((x) =>
            facial.add(x),
          );
          for (const mat of [].concat(o.material))
            for (const tx of Object.values(mat))
              if (tx?.isTexture && tx.image && !textures.has(tx.image)) {
                textures.add(tx.image);
                pixels += tx.image.width * tx.image.height;
              }
        });
        const h = box.max.y - box.min.y;
        if (!(h > 0 && Number.isFinite(h))) throw Error("No visible geometry");
        const center = box.getCenter(new T.Vector3());
        const key = new T.DirectionalLight(0xffead6, 2.1);
        key.position.set(3, 5, 4);
        const rim = new T.DirectionalLight(0x9fbaff, 2);
        rim.position.set(-3, 2, -3);
        stage.add(
          model,
          key,
          rim,
          new T.HemisphereLight(0xffffff, 0xe6e2ff, 1.65),
        );
        stage.background = new T.Color(0x343442);
        const camera = new T.PerspectiveCamera(25, 1, h * 0.01, h * 10);
        const close = item.pack === "TalkingHead";
        const target = new T.Vector3(
          center.x,
          box.max.y - h * (close ? 0.195 : 0.445),
          center.z,
        );
        camera.position
          .copy(target)
          .add(new T.Vector3(0.17 * h, 0.04 * h, (close ? 1.07 : 2.33) * h));
        camera.lookAt(target);
        if (!renderer) {
          renderer = new T.WebGLRenderer({ antialias: true });
          renderer.setSize(240, 240);
        }
        renderer.render(stage, camera);
        const thumbnail = renderer.domElement.toDataURL("image/webp", 0.9);
        const previews = {};
        for (const look of ["Ink", "Facet"]) {
          const restore = illustrateRig(model, look, h / 2.65);
          try {
            renderer.render(stage, camera);
            previews[look] = renderer.domElement.toDataURL("image/webp", 0.9);
          } finally {
            restore();
          }
        }
        const full = ["left", "right"].every((side) =>
          [
            "UpperArm",
            "LowerArm",
            "Hand",
            "UpperLeg",
            "LowerLeg",
            "Foot",
          ].every((b) => c.bones[side + b]),
        );
        const native = Object.keys(c.animations);
        const card = {
          version,
          thumbnail,
          previews,
          triangles,
          pixels,
          bones: bones.size,
          facial: [...facial],
          clips: asset.animations.map((a) => a.name),
          native,
          rig: c.formatVRM ? "VRM 1.0" : "GLB",
          full,
          actions: Object.fromEntries(
            choices.action.map((a) => [
              a,
              native.includes(a)
                ? "Native"
                : full || c.formatVRM
                  ? "Procedural estimate"
                  : "Limited",
            ]),
          ),
        };
        if (!cancelled()) {
          await store(cardKey(item), card);
          emit(item, card);
        }
      } catch (err) {
        emit(item, { error: err.message });
      } finally {
        if (asset) dispose(asset.scene);
      }
    }
  } finally {
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
}
