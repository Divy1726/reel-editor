import test from "node:test";
import assert from "node:assert/strict";
import { gait, leg } from "../../src/gait.js";
import { cardStep, cardSwing } from "../../src/rig/cardStride.js";
import { fitCard } from "../../src/rig/cardFit.js";
import { stageTwoCast } from "../../src/stageTwoCast.js";
import { stageTwoPlates } from "../../src/pure2d/stageTwoPlates.js";

for (const action of ["Walk", "Run", "Sprint"]) {
  test(
    action +
      " keeps feet and wrists on their side through four seconds at 60 fps",
    () => {
      for (const { id } of stageTwoCast) {
        const plate = stageTwoPlates[id];
        const h = Math.min(300, (200 * plate.h) / plate.w);
        const art = fitCard(
          { id, floor: 850, scale: 2.77 / 850 },
          { id, h },
          true,
        );
        const span = art.shoulder * art.scale;
        const length = Math.max(
          0.48,
          Math.min(0.99, (art.hip - art.shoulderY) * art.scale + 0.16),
        );
        const planted = [0, 0];
        const last = [];
        for (let n = 0; n < 240; n++) {
          const g = gait(action, n / 60);
          for (const q of [-1, 1]) {
            const i = (q + 1) / 2;
            const hip = ((art.hip - art.floor) * art.scale * g.height) / 0.941;
            const p = cardStep(art, q, leg(g, q), hip);
            const a = cardSwing(g, q, length, span);
            const label = id + " side " + q + " frame " + n;
            assert.ok(
              [...Object.values(p), ...Object.values(a)].every(Number.isFinite),
              label,
            );
            assert.ok(p.x * q > 0 && a.x * q + span > 0, label);
            assert.ok(p.y < p.sole && p.sole <= -p.depth, label);
            if (p.lift === 0) {
              assert.equal(p.sole, -p.depth, label);
              assert.equal(p.angle, 0, label);
              planted[i]++;
            }
            if (last[i]) {
              assert.ok(Math.abs(last[i].x - p.x) < 0.08, label);
              assert.ok(Math.abs(last[i].y - p.y) < 0.12, label);
            }
            last[i] = p;
          }
        }
        assert.ok(
          planted.every((n) => n > 40 && n < 180),
          id,
        );
      }
    },
  );
}
