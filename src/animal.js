import * as T from "three";
import { modelData } from "./characters.js";

export function foxMotion(clip, sec, duration) {
  if (!["Survey", "Walk", "Run"].includes(clip))
    throw Error("Fox supports Survey, Walk or Run.");
  const t = Math.max(0, Math.min(sec, duration));
  const speed = clip === "Run" ? 1.65 : clip === "Walk" ? 0.68 : 0;
  const distance = Math.min(1.84, duration * speed);
  const phase = duration > 0 ? t / duration : 0;
  return {
    x: speed ? distance * (phase - 0.5) : 0.67,
    time: speed ? (distance * phase) / speed : t,
  };
}
export async function foxActor(scene, s) {
  const clip = s.fox;
  foxMotion(clip, 0, 1);
  const response = await fetch("/personal-library/@fox");
  if (!response.ok)
    throw Error("Fox model missing. Choose None under Animal in Scenes.");
  const asset = await modelData(await response.arrayBuffer());
  const model = asset.scene;
  const bounds = new T.Box3().setFromObject(model);
  const scale = 0.65 / (bounds.max.y - bounds.min.y);
  model.scale.multiplyScalar(scale);
  const mixer = new T.AnimationMixer(model);
  const animation = asset.animations.find((a) => a.name === clip);
  if (!animation) throw Error("Missing fox animation " + clip);
  mixer.clipAction(animation).play();
  model.rotation.y = clip === "Survey" ? -0.52 : Math.PI / 2;
  scene.add(model);
  scene.userData.live = true;
  return (t) => {
    const pos = foxMotion(
      clip,
      t + (s.start - (s.foxStart ?? s.start)),
      (s.foxEnd ?? s.end) - (s.foxStart ?? s.start),
    );
    model.position.set(pos.x, -bounds.min.y * scale, 0.6);
    mixer.setTime(pos.time);
  };
}
