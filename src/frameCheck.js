import { Vector3 } from "three";

// Measure actual projected positions, including imported head bones. Keep all
// camera corrections deterministic so preview seeks and exports agree.
export function frameGuard() {
  const footHistory = new WeakMap();
  let last = -1,
    prevSpeed = null,
    prevEye = null;
  const measurements = { frames: 0, reframed: 0, slip: 0, spike: 0, grip: 0 };
  function check(camera, actors, t, inspection) {
    if (inspection || !actors.length) return;
    camera.updateMatrixWorld();
    let scale = 1;
    for (const { root } of actors) {
      root.updateMatrixWorld(true);
      const head = root.userData.faceAnchor;
      if (head) {
        const p = head.getWorldPosition(new Vector3()).project(camera);
        if (![p.x, p.y, p.z].every(Number.isFinite))
          throw Error("Invalid pose. Check character size and bones.");
        scale = Math.max(scale, Math.abs(p.x) / 0.64, Math.abs(p.y) / 0.69);
      }
      for (const { object, hand, maxDistance } of root.userData.grips || []) {
        const gap =
          hand
            .getWorldPosition(new Vector3())
            .distanceTo(object.getWorldPosition(new Vector3())) - maxDistance;
        measurements.grip = Math.max(measurements.grip, gap);
      }
      for (const foot of root.userData.feet || []) {
        const pos = foot.getWorldPosition(new Vector3());
        const prev = footHistory.get(foot);
        if (foot.userData.planted && prev && t > last && t - last < 0.05)
          measurements.slip = Math.max(measurements.slip, prev.distanceTo(pos));
        footHistory.set(foot, foot.userData.planted ? pos : null);
      }
    }
    if (scale > 1) {
      camera.zoom /= scale;
      camera.updateProjectionMatrix();
      measurements.reframed++;
    }
    const dt = t - last;
    if (prevEye && dt > 0.01 && dt < 0.05) {
      const speed = camera.position.distanceTo(prevEye) / dt;
      if (prevSpeed != null)
        measurements.spike = Math.max(
          measurements.spike,
          Math.abs(speed - prevSpeed),
        );
      prevSpeed = speed;
    } else prevSpeed = null;
    prevEye = camera.position.clone();
    last = t;
    measurements.frames++;
  }
  return { check, measurements };
}
