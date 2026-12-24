import { Vector3, Raycaster } from "three";

// Measure actual projected positions, including imported head bones. Keep all
// camera corrections deterministic so preview seeks and exports agree.
export function frameGuard({ blockers = [], wide = false } = {}) {
  const ray = new Raycaster();
  const footHistory = new WeakMap();
  let last = -1,
    prevSpeed = null,
    prevEye = null;
  const measurements = { frames: 0, reframed: 0, slip: 0, spike: 0, grip: 0 };
  function check(camera, actors, t, inspection) {
    if (inspection || !actors.length) return;
    camera.updateMatrixWorld();
    const heads = actors
      .map(({ root }) =>
        root.userData.faceAnchor?.getWorldPosition(new Vector3()),
      )
      .filter(Boolean);
    let scale = 1;
    if (
      heads.some((point) => {
        const depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z;
        return depth <= camera.near || depth >= camera.far;
      })
    ) {
      const center = heads
        .reduce((sum, v) => sum.add(v), new Vector3())
        .divideScalar(heads.length);
      const radius = Math.max(...heads.map((p) => p.distanceTo(center)));
      const distance = Math.max(camera.near + radius + 0.5, 2.8 + radius);
      camera.position
        .copy(center)
        .addScaledVector(camera.getWorldDirection(new Vector3()), -distance);
      camera.far = Math.max(camera.far, distance + radius + 1);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      measurements.reframed++;
    }
    for (const { root } of actors) {
      root.updateMatrixWorld(true);
      const head = root.userData.faceAnchor;
      if (head) {
        const p = head.getWorldPosition(new Vector3()).project(camera);
        if (![p.x, p.y, p.z].every(Number.isFinite))
          throw Error("Invalid pose. Check character size and bones.");
        scale = Math.max(scale, Math.abs(p.x) / 0.64, Math.abs(p.y) / 0.69);
        if (blockers.length && measurements.frames % 6 === 0) {
          const origin = camera.getWorldPosition(new Vector3());
          const delta = head.getWorldPosition(new Vector3()).sub(origin);
          ray.far = delta.length() - 0.06;
          ray.near = camera.near;
          ray.set(origin, delta.normalize());
          for (const b of blockers) b.updateWorldMatrix(true, false);
          if (ray.intersectObjects(blockers, false).length)
            measurements.occluded = (measurements.occluded || 0) + 1;
        }
        if (wide) {
          for (const obj of [
            ...(root.userData.feet || []),
            ...(root.userData.grips || []).map((g) => g.object),
          ]) {
            const q = obj.getWorldPosition(new Vector3()).project(camera);
            if (q.z >= -1 && q.z <= 1)
              scale = Math.max(
                scale,
                Math.abs(q.x) / 0.94,
                Math.abs(q.y) / 0.94,
              );
          }
        }
      }
      const contact = root.userData.phoneContact;
      if (contact?.phone.visible && contact.phone.parent) {
        const { phone, pads, thumb, call } = contact;
        // Both supported imported rig adapters use the same normalized ear offset.
        if (call && root.userData.faceAnchor) {
          const ear = root.worldToLocal(
            root.userData.faceAnchor.getWorldPosition(new Vector3()),
          );
          const center = root.worldToLocal(
            phone.getWorldPosition(new Vector3()),
          );
          const distance = ear.distanceTo(center);
          measurements.grip = Math.max(
            measurements.grip,
            distance - 0.215,
            0.1 - distance,
          );
        }
        const gaps = pads
          .map((pad) => {
            const p = phone.worldToLocal(pad.getWorldPosition(new Vector3()));
            return Math.hypot(
              Math.max(0, Math.abs(p.x) - 0.123),
              Math.max(0, Math.abs(p.y) - 0.225),
              Math.max(0, Math.abs(p.z) - 0.026),
            );
          })
          .sort((a, b) => a - b);
        // At least two fingers should stay near the housing. Allow fingertip length.
        measurements.grip = Math.max(measurements.grip, gaps[1] - 0.075);
        if (thumb) {
          const tip = phone.worldToLocal(thumb.getWorldPosition(new Vector3()));
          // The screen faces -Z. Avoid treating a thumb on the outer edge as a failed grip.
          if (Math.abs(tip.x) < 0.095 && Math.abs(tip.y) < 0.21)
            measurements.grip = Math.max(measurements.grip, tip.z - 0.06);
        }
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
