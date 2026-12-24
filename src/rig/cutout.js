import { Container } from "pixi.js";
import spec from "./cutout.json";

// Pixi scene graph, driven by absolute samples. No Ticker or second GL context.
// Project each articulated layer onto the shared transparent production card.
export function makeCutout(adult) {
  const family = spec.families[adult ? "adult" : "core"],
    nodes = {};
  for (const [label, parent, x, y] of spec.joints) {
    const part = (nodes[label] = new Container({ label }));
    part.position.set(x, y);
    if (parent) nodes[parent].addChild(part);
  }
  function apply(ctx, node) {
    node.updateLocalTransform();
    const { a, b, c, d, tx, ty } = node.localTransform;
    ctx.transform(a, b, c, d, tx, ty);
  }
  function body(ctx, B, t, emotion) {
    const hip = nodes.hips;
    hip.x = 0.012 * Math.sin(t * 2.3);
    hip.rotation =
      family.elastic *
      (B.body * 0.36 +
        (emotion === "Sad" ? 0.51 : emotion === "Shocked" ? -0.45 : 0) *
          B.energy *
          B.build);
    hip.scale.set(
      1 - B.body * family.elastic * 0.32,
      1 + 0.008 * Math.sin(t * 3.15) + B.body * family.elastic * 0.49,
    );
    apply(ctx, hip);
  }
  function head(ctx, B, t, tilt, nod) {
    const head = nodes.head;
    head.x =
      nodes.neck.x + 0.018 + 0.018 * Math.sin((t - spec.spring.lag) * 2.8);
    head.y = nodes.spine.y + nodes.neck.y + (adult ? -0.19 : -0.491);
    head.y += 0.016 * Math.sin(t * 3.4) + nod;
    head.rotation =
      tilt + 0.016 * Math.cos(t * 3) + B.head * family.elastic * 0.27;
    head.rotation +=
      B.energy *
      0.016 *
      Math.sin(B.delta * 24) *
      Math.exp(-Math.abs(B.delta) / spec.spring.settle);
    const scale = family.head;
    head.scale.set(
      scale * (1 - family.elastic * B.head),
      scale * (1 + family.elastic * B.head),
    );
    apply(ctx, head);
  }
  function elbow(q, x, y, ex, ey) {
    const arm = q < 0 ? nodes.armL : nodes.armR;
    const dx = x - arm.x,
      dy = y - nodes.spine.y,
      d = Math.max(0.01, Math.hypot(dx, dy));
    const { upper, lower, bend } = spec.ik;
    const mid = Math.min(d, (d * d + upper ** 2 - lower ** 2) / (2 * d)),
      rise = Math.sqrt(Math.max(0, upper ** 2 - mid ** 2));
    const side = dy * (ex - arm.x) - dx * (ey - nodes.spine.y) > 0 ? 1 : -1;
    return [
      ex * (1 - bend) + bend * (arm.x + (dx * mid + side * dy * rise) / d),
      ey * (1 - bend) +
        bend * (nodes.spine.y + (dy * mid - side * dx * rise) / d),
    ];
  }
  return { body, head, elbow, family, nodes, visemes: spec.visemes };
}
