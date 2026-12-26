import {bindSkin} from "./skin.js"
import {computeWorldTransforms} from "./rig.js"
// PixiJS v8 adapter — the ONLY file that knows about Pixi. The core engine
// stays renderer-agnostic/headless; this maps rig state onto a Pixi scene
// graph: one Container per part (nested by rig hierarchy), Sprite if a
// texture is supplied for the part/variant, else a flat-color Graphics
// placeholder with thick outline + cel shadow so the rig is visible before
// final art lands. PIXI is injected (no import) so Node tests can load this.
//
// Usage (ReelForge preview):
//   import * as PIXI from 'pixi.js';
//   const view = createPixiCharacter(PIXI, engine.spec, { textures });
//   stage.addChild(view.container);
//   ticker.add(() => view.applyState(engine.step(dt)));
import { hexToNumber } from './color.js';

const PART_COLOR_KEYS = {
  head: 'skin', earL: 'skin', earR: 'skin', nose: 'skin', cheekL: 'accent', cheekR: 'accent',
  hair: 'hair', hairBack: 'hair', browL: 'hair', browR: 'hair',
  torso: 'top', upperArmL: 'top', upperArmR: 'top', foreArmL: 'skin', foreArmR: 'skin',
  handL: 'skin', handR: 'skin', hips: 'bottom', thighL: 'bottom', thighR: 'bottom',
  shinL: 'skin', shinR: 'skin', shoeL: 'shoes', shoeR: 'shoes',
  eyeL: '#ffffff', eyeR: '#ffffff', mouth: '#7a2e2e', prop: 'accent', overlayFx: 'accent',
};

export function createPixiCharacter(PIXI, spec, { textures = {}, outlineWidth = 7 } = {}) {
  if (!PIXI?.Container || !PIXI?.Graphics) throw new Error('createPixiCharacter: pass the PixiJS v8 namespace');
  const rig = spec.rig;
  const root = new PIXI.Container();
  root.label = `character:${spec.id}`;
  const nodes = new Map();
  const bind=rig.parts.some(p=>p.mesh)?computeWorldTransforms(rig):null
  const skins=[]

  const makeArt = (part) => {
    const holder = new PIXI.Container();
    const variants = {};
    const variantNames = part.id === 'mouth' ? rig.variantSets?.mouth ?? []
      : part.id.startsWith('eye') ? rig.variantSets?.eyes ?? []
      : part.id.startsWith('brow') ? rig.variantSets?.brows ?? []
      : part.id.startsWith('hand') ? rig.variantSets?.hands ?? [] : [];
    const buildOne = (variant) => {
      const tex = textures[`${part.id}:${variant}`] ?? textures[part.id];
      if(part.mesh){
        if(!tex || !PIXI.MeshSimple)throw Error("Missing mesh texture or Pixi MeshSimple for "+part.id)
        const deform=bindSkin(part.mesh,bind,part.id)
        const mesh=new PIXI.MeshSimple({texture:tex,vertices:deform(bind).slice(),
          uvs:new Float32Array(part.mesh.uv),indices:new Uint32Array(part.mesh.triangles),topology:"triangle-list"})
        mesh.autoUpdate=false
        skins.push({deform,mesh})
        return mesh
      }
      if (tex && PIXI.Sprite) {
        const sprite = new PIXI.Sprite(tex);
        // Anchor at the rig pivot so rotation happens around the joint.
        sprite.anchor.set((part.pivot?.x??0) / part.size.w, (part.pivot?.y??0) / part.size.h);
        sprite.width = part.size.w; sprite.height = part.size.h;
        return sprite;
      }
      const g = new PIXI.Graphics();
      const colorKey = PART_COLOR_KEYS[part.id] ?? 'accent';
      const fill = hexToNumber(colorKey.startsWith('#') ? colorKey : spec.palette[colorKey] ?? '#cccccc');
      const outline = hexToNumber(spec.palette.outline);
      const { w, h } = part.size??{w:0,h:0};
      if(!w||!h)return g;
      const x = -(part.pivot?.x??0), y = -(part.pivot?.y??0);
      // Flat fill + hard-edge cel shadow (offset clipped copy) + thick outline.
      g.roundRect(x, y, w, h, Math.min(w, h) * 0.32).fill(fill);
      g.roundRect(x + w * 0.45, y + h * 0.18, w * 0.55, h * 0.82, Math.min(w, h) * 0.3)
        .fill({ color: 0x000000, alpha: 0.16 });
      g.roundRect(x, y, w, h, Math.min(w, h) * 0.32).stroke({ width: outlineWidth, color: outline });
      return g;
    };
    if (variantNames.length) {
      for (const v of variantNames) { variants[v] = buildOne(v); variants[v].visible = false; holder.addChild(variants[v]); }
    } else {
      holder.addChild(buildOne(null));
    }
    return { holder, variants };
  };

  // Parents first (rig parts are authored parent-before-child; sort to be safe).
  const ordered = [...rig.parts].sort((a, b) => depth(rig, a) - depth(rig, b));
  for (const part of ordered) {
    const node = new PIXI.Container();
    if(bind)node.pivot.set(part.pivot?.x??0,part.pivot?.y??0)
    node.label = part.id;
    node.position.set(part.offset?.x ?? 0, part.offset?.y ?? 0);
    node.zIndex = part.z ?? 0;
    const { holder, variants } = makeArt(part);
    if(bind&&!part.mesh)holder.position.set(part.pivot?.x??0,part.pivot?.y??0)
    node.addChild(holder);
    nodes.set(part.id, { node, part, variants, holder });
    const parentNode = part.parent ? nodes.get(part.parent).node : root;
    parentNode.addChild(node);
  }
  root.sortableChildren = true;
  for (const { node } of nodes.values()) node.sortableChildren = true;

  return {
    container: root,
    nodes,
    /** Apply one engine state snapshot (local transforms; hierarchy does the rest). */
    applyState(state) {
      for (const [id, { node, part, variants, holder }] of nodes) {
        const p = state.parts[id];
        if (!p) continue;
        const local = p.local ?? {};
        node.position.set((part.offset?.x ?? 0) + (local.x ?? 0), (part.offset?.y ?? 0) + (local.y ?? 0));
        node.rotation = (part.rotation ?? 0) + (local.rotation ?? 0);
        node.scale.set((part.scaleX ?? 1) * (local.scaleX ?? 1), (part.scaleY ?? 1) * (local.scaleY ?? 1));
        node.visible = id !== 'prop' || Boolean(p.variant);
        if (Object.keys(variants).length && p.variant) {
          for (const [name, art] of Object.entries(variants)) art.visible = name === p.variant;
        }
        // Boiling line: jitter the ART holder (outline redraw), never the
        // hierarchy node, so pivots/identity stay exact. Smear: stretch
        // the art along motion for that one drawing.
        const boil = state.render?.boil?.parts?.[id];
        if (holder) {
          holder.position.set((boil?.x ?? 0)+(bind&&!part.mesh?part.pivot?.x??0:0), (boil?.y ?? 0)+(bind&&!part.mesh?part.pivot?.y??0:0));
          holder.rotation = boil?.rotation ?? 0;
          const smear = state.smear?.[id];
          if (smear?.active) holder.scale.set(smear.stretch, 1 / Math.sqrt(smear.stretch));
          else holder.scale.set(1, 1);
        }
      }
      if(skins.length){
        const pose=Object.fromEntries(Object.entries(state.parts).map(([id,p])=>[id,p.local??{}]))
        const world=computeWorldTransforms(rig,pose)
        for(const {deform,mesh} of skins){
          const verts=deform(world,state.morphs)
          if(mesh.vertices.some((v,i)=>v!==verts[i])){
            mesh.vertices.set(verts)
            mesh.geometry.getBuffer("aPosition").update()
          }
        }
      }
      return root;
    },
    destroy() { root.destroy({ children: true }); },
  };
}

/**
 * Optional paper-grain overlay: a tiled noise Graphics layer to place
 * ABOVE characters/backgrounds (blend overlay, low alpha). Static paper:
 * generate once per size; only the line boils. `grain` is the spec from
 * render.js paperGrainPass()/state.render.grain.
 */
export function createPaperGrainOverlay(PIXI, { width = 1080, height = 1920, grain = {}, cell = 6 } = {}) {
  if (!PIXI?.Graphics) throw new Error('createPaperGrainOverlay: pass the PixiJS v8 namespace');
  const g = new PIXI.Graphics();
  g.label = 'paper-grain';
  const contrast = grain.contrast ?? 0.16;
  // Deterministic pseudo-random cells (same hash family as render.js).
  let h = (grain.seed ?? 23) >>> 0 || 1;
  const rand = () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) / 4294967296); };
  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      const v = rand() * 2 - 1;
      if (Math.abs(v) < 0.25) continue;
      const shade = v > 0 ? 0xffffff : 0x000000;
      g.roundRect(x, y, cell, cell, 1).fill({ color: shade, alpha: Math.abs(v) * contrast * 0.55 });
    }
  }
  if ('blendMode' in g) g.blendMode = grain.blend ?? 'overlay';
  return g;
}

function depth(rig, part) {
  let d = 0, cur = part;
  const byId = new Map(rig.parts.map((p) => [p.id, p]));
  while (cur?.parent) { d++; cur = byId.get(cur.parent); }
  return d;
}
