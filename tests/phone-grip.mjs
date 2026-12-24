import { page, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  await page.goto("http://127.0.0.1:5173/");
  const count = await page.evaluate(async () => {
    const { catalog, acquire } = await import("/src/catalog.js");
    const { puppet } = await import("/src/puppet.js");
    const { workshop } = await import("/src/workshop.js");
    const { fingerBindings } = await import("/src/rig/fingers.js");
    const k = workshop("Clay");
    const files = await catalog();
    let count = 0;
    for (const [name, role] of [
      ["AvatarSDK", "Boy"],
      ["Avaturn", "Girl"],
    ]) {
      const c = await acquire(files.find((x) => x.name === name));
      for (const action of ["Call", "Check phone"]) {
        const root = k.group({ add() {} });
        const paint = await puppet(k, root, c, {
          start: 0,
          end: 3,
          actor: role,
          side: role,
          action,
          mood: "Calm",
          who: "Narrator",
          text: "",
          words: [],
        });
        const fingers = fingerBindings(root).filter(
          (f) => f.q === -1 && f.index < 12 && f.index % 3 === 2,
        );
        if (fingers.length !== 4) throw Error("Missing finger chains");
        const { object: phone } = root.userData.grips[0];
        let initial;
        for (const t of [0.4, 1.1, 2.2, 0.4]) {
          paint(t, t / 3, 0);
          const tips = fingers.map(({ bone }) =>
            phone
              .worldToLocal(bone.getWorldPosition(root.position.clone()))
              .multiplyScalar(phone.scale.x),
          );
          if (
            tips.some(
              (p) =>
                !Number.isFinite(p.z) ||
                p.z < 0.008 ||
                p.z > 0.055 ||
                Math.abs(p.x) > 0.088 ||
                Math.abs(p.y) > 0.14,
            )
          )
            throw Error(name + " " + action + " " + JSON.stringify(tips));
          if (
            initial &&
            t === 0.4 &&
            tips.some((p, i) => p.distanceTo(initial[i]) > 0.0001)
          )
            throw Error("Seek drift");
          initial ??= tips;
          count++;
        }
      }
    }
    return count;
  });
  assert.equal(count, 16);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
