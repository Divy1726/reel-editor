import {hairContact,hairLag} from "./rig/hairMotion.js";
import {hairSocket,rachelHair} from "./rig/rachelHair.js";
import { planDialogue, sampleDialogue } from "./performance/dialoguePose.js";
import { gestureTarget, drawGesture } from "./rig/dialogueHands.js";
import { limbSkin, fillStrip } from "./rig/m2d/limbSkin.js";
import {planBeat,lineBeat,shapeDiction} from "./performance/lineBeat.js";
import {cardStep,cardSwing} from "./rig/cardStride.js";
import { fitCard, fittedTorso, boot, phoneFingers } from "./rig/cardFit.js";
import {bindMotion,motionAt} from "./pure2d/stageTwoRig.js";
import { loadPlate,plateOffset } from "./rig/plate.js";
import { cartoonBeat, toonMouth, toonParts } from "./rig/cartoon.js";

import { canvasAdapter } from "./performance/adapters.js";
import { drawToonFace } from "./rig/toonFace.js";
import { suitFor } from "./politicalCast.js";
import { profile, shapeFor } from "./bodyShape.js";
import { printText } from "./shirtPrint.js";
import { fabric, drawInkTop } from "./fabric.js";
import { carPose } from "./vehicle.js";
import { phonePose, phoneTarget, handPose, leanFor } from "./worldActions.js";
import { speechPose, performancePose } from "./acting.js";
import * as T from "three";
import {
  ease,
  gait,
  strideTime,
  leg,
  seated,
  seatedReach,
  sampleMotion,
} from "./gait.js";

// Original vector puppets. Every limb, face, accessory and expression is drawn
// from the pose, not a warped sprite. World depth occludes the cards normally.
const dark = "#221b2d",
  paper = "#fff6dc",
  gold = "#ffc239";
const { PI, sin, cos } = Math;
import { designFor, hairMotion, expressionAt } from "./rig/design.js";
import { inkHand, handPlan, handFrame } from "./rig/hands.js";
import { stageTwoFrame } from "./pure2d/stageTwoPerformance.js";
import { actingGain } from "./performance/strength.js";
import { signatureTrack } from "./stageTwoCast.js";
import { rearDetails, signaturePlan, carryPose, accessory } from "./rig/sitcom.js";
import { stageProp } from "./rig/stageArt.js";
import { paintArm } from "./rig/inkArm.js";
import { bodyFor, postureFor, applyPosture, projectedArm, traceTorso } from "./pure2d/body.js";
import { headAnchors, solvePropContact, qaPropContact } from "./pure2d/propContact.js";
import { bindStageRig, stagePose, contactPole } from "./pure2d/stageTwoEvaluator.js";
import { loadStageSheet, drawSheetActor, drawSheetHead, drawStageLeg, drawTailoring } from "./rig/stageSvg.js";
export async function inkActor(k, root, c, s, chairPose) {
  const sheet = c.stageTwo && ["M2D","Toon","Ink"].includes(s.look) ? await loadStageSheet(c) : null;
  const plate = sheet && s.stageTwoPlate !== false ? await loadPlate(c.id) : null;
  const signatureLook = (!c.outfit || c.outfit === "original") && !c.fabricOverride;
  const previewCard = !!s.cardPreview && signatureLook && !c.print?.text?.trim();
  const art = plate && s.stageTwoRig !== false && !previewCard
    ? fitCard(sheet, plate, signatureLook) : sheet;
  const stageRig = art && !previewCard && s.stageTwoEvaluator !== false &&
    s.pure2d !== false && s.performanceLayer !== false ? bindStageRig(art) : null;
  const m2d = s.look === "M2D";
  const toon = s.look === "Toon" || m2d || !!art || (s.look === "Ink" && !!c.portrait);
  const adult = toon && !!c.portrait;
  const cue = !previewCard && (toon || s.look==="Ink") ?
    (s.passive ? s.reaction && {...s.reaction,strength:s.reaction.strength*(adult?.56:1)} : planBeat(s,c)) : null;
  const dialogue = !previewCard && toon ? planDialogue(s,c,cue) : null;
  if (cue?.explicit) {
    const listener = s.offscreen || s.who === "Narrator" || (s.who && s.side !== s.who);
    s = { ...s, directorBeat: { listener, ...s.directorBeat, stress: cue.peak, linePeak: cue.peak } };
  }
  const track = m2d ? k.motion.performanceTrack(c,s,adult) : null;
  if (adult && !c.cut) c = suitFor(c);
  const instruction = [s.gesture, s.direction, s.note, s.timing?.notes]
    .filter(Boolean)
    .join(" ");
  const business = art?.sheet && !previewCard && c.stageTwo ? signaturePlan(c.id,s,instruction) : null;
  const crossed = /crossed|cross(?:es)? (?:his |her )?arms/i.test(instruction);
  const handsUp = /hands on head|hands on (?:his|her) head/i.test(instruction);
  const rig = toon ? k.makeCutout(adult) : null;
  const dark = toon ? "#171219" : "#221b2d";
  const cv = document.createElement("canvas");
  // Preserve world units per pixel. Broad forearms and an extended finger can
  // cross the normal card boundary even after the wrist target is constrained.
  const bleed = s.action === "Point" && (art?.sheet || adult || m2d) ? 128 : 0;
  const density=k.textureScale??1
  cv.width = (704 + 2 * bleed)*density;
  cv.height = 1088*density;
  let ctx = cv.getContext("2d");
  const paperPattern = toon ? grainPattern(ctx) : null;
  const tex = new T.CanvasTexture(cv);
  if (toon) {
    tex.generateMipmaps = false;
    const wobble = { value: 0 };
    root.userData.wobble = wobble;
  }
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = k.mesh(
    root,
    new T.PlaneGeometry(cv.width / (320*density), 3.4, 1, 34),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: T.DoubleSide,
      toneMapped: false,
      depthWrite: false,
    }),
    0,
    1.56,
    0,
  );
  if (toon && !plate) {
    plane.material.onBeforeCompile = (shader) => {
      shader.uniforms.boil = root.userData.wobble;
      shader.fragmentShader =
        "uniform float boil;\n" +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
      vec2 uvInk=vMapUv + vec2(sin(vMapUv.y*159.+boil)+.8*sin(vMapUv.y*329.-boil),sin(vMapUv.x*186.+boil))*.00084;
      diffuseColor*=texture2D(map,uvInk);`,
        );
    };
  }
  plane.renderOrder = 1;
  // For a paired embrace, sort arms across both actor planes instead of
  // baking both hands in front of their own torso. Share plane transforms.
  const hugLayers = stageRig && s.action==="Hug" && s.actor==="Both" && !s.hidden && !s.context?.remote
    ? [0,2].map(order=>{
      const surface=document.createElement("canvas");
      surface.width=cv.width;
      surface.height=cv.height;
      const map=new T.CanvasTexture(surface);
      map.colorSpace=tex.colorSpace;
      map.generateMipmaps=false;
      map.minFilter=T.LinearFilter;
      const mat=plane.material.clone();
      mat.map=map;
      mat.onBeforeCompile=plane.material.onBeforeCompile;
      const layer=k.mesh(plane,new T.PlaneGeometry(2.2,3.4),mat,0,0,0);
      layer.renderOrder=order;
      return {mat,map,ctx:surface.getContext("2d")};
    }) : null;
  // Keep foreground occlusion (e.g. desks) but bring the drawn knees and
  // shoes forward into the same physical space as the 3D leg rig.
  const positions = plane.geometry.attributes.position;
  let lastSeat = 0;
  function legDepth(seat) {
    if (!chairPose || lastSeat === seat) return;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i) + plane.position.y;
      const reach = ease((0.77 - y) / 0.23);
      positions.setZ(i, seat * seatedReach * reach);
    }
    positions.needsUpdate = true;
    lastSeat = seat;
  }
  const stroke = (fill, width = 0.017) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (width) {
      ctx.strokeStyle = dark;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };
  function oval(x, y, w, h, color, width, rot = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rot, 0, 2 * PI);
    stroke(color, width);
  }
  function rect(x, y, w, h, r, color, width) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    stroke(color, width);
  }
  function line(color, width, ...p) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let j = 2; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  const limb = (color, size, ...ps) => {
    const rings = limbSkin(...ps, size*.5, size*.465, size*.036);
    fillStrip(ctx,rings,dark,.0185);
    fillStrip(ctx,rings,color);
    if (toon) fillStrip(ctx,rings,"#3a19312d",-size*.345,.032);
  };
  const parts = toon ? toonParts(c, ctx, oval, rect, line, stroke) : null;
  const design = designFor(c),
    hands = [handPlan(s, -1, true), handPlan(s, 1, true)];
  const { hair, shirt, jacket, style } = c;
  const skin = plate?.color || c.skin;
  const shape = shapeFor(c);
  const body = bodyFor(c, { adult, shape });
  const limbRig=art && s.stageTwoRig!==false && bindMotion(art,body);
  const fitted=!!art?.sheet || adult;
  const bones=limbRig||body;
  const portraitLegs=adult && {scale:1,stance:Math.max(.215,body.hipHalf*.74),legWidth:.192,shoulder:body.shoulderHalf};
  const outline =
    !art && !adult && c.cut && c.cut !== "original" &&
    Object.values(shape).some(Boolean) &&
    !["long", "coat", "dress"].includes(c.cut);
  const top =
    !art && !adult && c.cut && c.cut !== "original"
      ? fabric({ ...c, inkFront: true })
      : null;
  const originalArt = art && signatureLook;
  const short = originalArt ? !["joey","monica","lois","mitzi","olive"].includes(c.id) :
    (toon && !adult && !top && !(art && ["joey","monica","dekisugi"].includes(c.id))) ||
    ["tee", "polo", "tank", "dress"].includes(c.cut);
  const sleeve = art?.sleeve || (c.pattern === "varsity" ? shirt : jacket);
  const girl = s.side === "Girl",
    longHair = ["bob", "bun", "braid", "ponytail"].includes(style),
    cap = style === "cap",
    bob = style === "bob";
  const a = s.action,
    m = s.mood;
  const shock = ["Shocked", "Confused"].includes(m),
    suspicious = ["Suspicious", "Angry"].includes(m),
    tense = ["Nervous", "Embarrassed"].includes(m);
  const direction = s.side === "Girl" ? -1 : 1;
  const driving = a === "Drive" || a === "Idle car" || a === "Parked car";
  const call =
      a === "Call" ||
      (s.hidden && !s.context?.callEnded && (a === "Freeze" || a === "Turn")),
    look = phonePose(a) || a === "Read" || a === "Type";
  const checking = fitted && (a === "Check phone" || a === "Phone");
  const phone = (x, y, theta, scale=1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(theta);
    ctx.scale(scale, scale);
    rect(-0.112, -0.183, 0.224, 0.366, 0.039, "#34384d");
    // The screen faces the ear during a call. Keep the display for message inserts.
    if (fitted && (call || checking)) {
      rect(-.087,-.158,.087,.129,.022,"#202435",0);
      for (const cy of [-.126,-.066]) {
        oval(-.045,cy,.024,.024,"#090c18",0);
        oval(-.052,cy-.007,.008,.008,"#93b6d2",0);
      }
      ctx.restore();
      return;
    }
    rect(-0.082, -0.157, 0.164, 0.282, 0.019, "#86e4ef", 0);
    if (toon) {
      rect(-0.071, -0.136, 0.14, 0.069, 0.012, paper, 0);
      rect(-0.031, -0.047, 0.098, 0.048, 0.014, "#257785", 0);
      if (s.score?.message) {
        ctx.save();
        ctx.fillStyle = dark;
        ctx.font = "bold .022px Arial";
        ctx.textAlign = "center";
        ctx.fillText(s.score.message, 0, -0.092, 0.129);
        ctx.restore();
      }
    }
    oval(0, 0.148, 0.013, 0.013, paper, 0);
    ctx.restore();
  };
  // Offset involuntary blinks by identity. Keep the script clock for intentional cues.
  const blinkPhase = dialogue ? Array.from(String(c.id)).reduce((n,ch)=>(n*31+ch.charCodeAt(0))%101,0)*.061 : 0;
  function eyePose(u,beat,acting,B) {
    const blink = Math.max(
      acting.blink,
      Math.pow(
        Math.max(0, cos(beat * 2.23 + blinkPhase + 2.7 + 0.54 * sin(beat * 1.17))),
        62,
      ),
    );
    let gaze =
      s.gazeTarget && s.gazeTarget !== "Auto"
        ? acting.gaze * 0.094
        : s.holdReaction
          ? acting.gaze * 0.103
          : a === "Turn"
            ? 0.066 * ease(u * 3)
            : look
              ? -0.042
              : 0.026 + 0.011 * sin(beat * 3) + acting.gaze * 0.061;
    if (toon) {
      if (s.gazeTarget === "Partner" || (s.actor === "Both" && !s.gazeTarget))
        gaze = 0.051;
      if (s.gazeTarget === "Camera") gaze = 0;
      if (s.gazeTarget === "Away" || s.gazeTarget === "Phone" || look)
        gaze = -0.048;
      if (s.gazeTarget === "Evidence") gaze = 0.054;
      if (s.gazeTarget === "Auto" && s.directorBeat?.lie)
        gaze = -0.055 * B.build;
      const motion=B.m2d;
      if(motion){
        if(!look && (!s.gazeTarget||s.gazeTarget==="Auto")) gaze+=motion.gaze;
        acting={...acting,brow:acting.brow+motion.frame.brow+(motion.channels.browRaise||0)*.002,
          squint:acting.squint+motion.frame.squint*.4,lower:acting.lower+(motion.channels.gazeY||0)*.12};
      }
      if(!look && (!s.gazeTarget || s.gazeTarget==="Auto")) gaze+=acting.eyeShift||0;
      B.gaze = gaze;
    }
    return {blink,gaze,acting};
  }
  function head(t, u, vol, beat, accent, acting, rounding, B, speech) {
    const sway = hairMotion(s, t, acting, design);
    const face = expressionAt(s, t, u, acting, design);
    if (style === "ponytail") {
      ctx.save();
      ctx.translate(-0.28, -0.3);
      ctx.rotate(sway);
      oval(-0.206, 0.211, 0.154, 0.426, hair, 0.023, 0.21);
      oval(-0.057, 0.013, 0.075, 0.105, jacket, 0.019, 0.33);
      ctx.restore();
    }
    const eyes=eyePose(u,beat,acting,B);
    const {blink,gaze}=eyes;
    acting=eyes.acting;
    if (toon) {
      const motion=B.m2d;
      ctx.save();
      if (c.stageTwo) {
        const ratio = parseFloat(c.deepDetail.body.head_body.split(":")[1]) || 3.4;
        const size = Math.max(.84, Math.min(1.04, 1 - (ratio - 2.6)*.106));
        ctx.translate(0, (1-size)*.44);
        ctx.scale(c.id === "olive" ? size*.88 : size, size);
      }
      drawToonFace({
        ctx,
        c,
        s,
        oval,
        line,
        rect,
        stroke,
        beat: B,
        blink:motion?Math.max(blink,motion.frame.blink):blink,
        gaze,
        sway:motion?sway+motion.frame.hair*.48:sway,
        acting,
        face,
        t,
        girl,
        parts,
        rig,
      });
      const smile =
        (m === "Happy" || m === "Laughing" || m === "Smirk"
          ? 0.061
          : m === "Sad" || tense
            ? -0.036
            : 0) *
        face.gain *
        B.build;
      ctx.save();
      if (adult) {
        ctx.translate(0.013, 0.107);
        ctx.scale(0.78, 0.56);
      }
      if (c.stageTwo && (c.adult || c.id === "brian")) {
        ctx.translate(.018,.068);
        ctx.scale(.78,.74);
      }
      if(motion){
        const scale=1+Math.max(-.1,Math.min(.13,(motion.channels.mouthWidth||0)*.17));
        ctx.scale(scale,1);
      }
      toonMouth(ctx,s,speech,smile+(motion?.frame.corner||0),B,oval,line);
      ctx.restore();
      ctx.restore();
      if (m2d && s.marks !== false && !s.subtle) k.motion.drawM2DOverlays(ctx,s,B.build*B.energy,adult);
      return;
    }
    if (longHair) oval(-0.026, 0.055, 0.532, bob ? 0.64 : 0.532, hair);
    if (style === "braid")
      for (let j = 0; j < 8; j++)
        oval(
          -0.455 - sway * j * 0.1 + 0.04 * sin(j * 2.81),
          -0.146 + j * 0.114,
          0.113,
          0.115,
          hair,
        );
    if (style === "fade")
      for (let i = -3; i <= 3; i++)
        oval(i * 0.119, -0.485 + 0.019 * i * i, 0.12, 0.123, hair);
    if (style === "bun") {
      oval(-0.189 + sway * 0.28, -0.487, 0.239, 0.219, hair);
      line(gold, 0.067, -0.298, -0.421, -0.083, -0.456);
    }
    oval(0, -0.089, 0.493, 0.478, hair);
    oval(
      0.04,
      0.036,
      0.457 + design.jaw * 0.00026 + design.cheeks * 0.0002,
      0.484,
      skin,
      0.024,
    );
    if (style === "swept")
      oval(-0.036, -0.344, 0.456, 0.18, hair, 0.016, -0.27 + sway * 0.4);
    oval(-0.402, 0.109, 0.11, 0.124, skin);
    line("#984728", 0.025, -0.439, 0.119, -0.414, 0.084, -0.367, 0.108);
    if (girl) oval(-0.419, 0.226, 0.058, 0.069, gold);
    if (style === "curly")
      for (let i = -3; i < 4; i++) {
        const x = 0.127 * i,
          y = -0.402 + i * i * 0.019 + sway * i * 0.09;
        oval(x, y, 0.145, 0.147, hair, 0);
        if (i < 1)
          line(
            "#644349",
            0.024,
            x - 0.056,
            y - 0.072,
            x - 0.023,
            y - 0.103,
            x + 0.008,
            y - 0.108,
          );
      }
    if (cap) {
      rect(-0.506, -0.593, 1, 0.362, 0.172, jacket);
      rect(-0.245, -0.304, 0.93, 0.088, 0.044, gold);
      oval(0.102, -0.449, 0.071, 0.073, paper);
      line(dark, 0.022, 0.073, -0.45, 0.1, -0.42, 0.14, -0.48);
    } else if (longHair) {
      oval(-0.192, -0.326, 0.306, 0.155, hair, 0, -0.45);
      oval(0.278, -0.351, 0.239, 0.113, hair, 0, 0.51);
      oval(-0.348, -0.116, 0.081, 0.225, hair, 0, 0.24);
      if (bob) {
        line(gold, 0.052, -0.411, -0.245, -0.304, -0.339);
        line(paper, 0.031, -0.38, -0.196, -0.279, -0.285);
      }
    }
    if (s.sunglasses) {
      ctx.save();
      ctx.translate(0.04, -0.378);
      ctx.rotate(0.089);
      line(gold, 0.031, -0.39, -0.036, 0.386, -0.036);
      for (const q of [-1, 1]) {
        rect(q * 0.186 - 0.157, -0.105, 0.314, 0.206, 0.086, "#122039", 0.021);
        line(
          "#88e1db",
          0.026,
          q * 0.186 - 0.075,
          -0.031,
          q * 0.186 - 0.012,
          -0.068,
        );
        line(
          "#3281a4",
          0.014,
          q * 0.186 - 0.026,
          0.013,
          q * 0.186 + 0.059,
          -0.04,
        );
      }
      ctx.restore();
    }
    const eyelid = Math.max(
      0.04,
      (1 + face.wide) *
        (1 - blink) *
        (1 - acting.squint) *
        (suspicious ? 0.76 : 1),
    );
    for (const q of [-1, 1]) {
      const lid = eyelid * (1-Math.max(q>0 ? acting.wink||0:0, acting.lids?.[q>0?1:0]||0));
      const x = 0.093 + q * 0.173;
      const y = -0.015;
      ctx.save();
      ctx.translate(x, y);
      const size = 1 + design.eyes * 0.0014 - design.age * 0.0012;
      ctx.scale(size, size);
      ctx.translate(-x, -y);
      if (lid < 0.31) line(dark, 0.018, x - 0.094, y, x + 0.088, y);
      else oval(x, y, 0.11, 0.136 * lid, paper, 0.016);
      if (lid >= 0.31) {
        oval(
          x + gaze,
          y + (look ? 0.052 : 0.018 + acting.lower * 0.18) * lid,
          0.051,
          0.078 * lid,
          dark,
          0,
        );
        oval(
          x + gaze + 0.013,
          y + (look ? 0.031 : -0.009 + acting.lower * 0.18) * lid,
          0.014,
          0.018 * lid,
          "white",
          0,
        );
        if (girl)
          line(
            dark,
            0.016,
            x + 0.089 * q,
            -0.09 * lid,
            x + 0.124 * q,
            -0.121 * lid,
          );
      }
      ctx.restore();
      const slope =
        tense || m === "Sad"
          ? -0.052
          : m === "Angry"
            ? 0.076
            : suspicious
              ? 0.035
              : m === "Deadpan"
                ? 0
                : m === "Confused"
                  ? -0.024
                  : 0.009;
      const by =
        -0.19 -
        acting.brow - (acting.brows?.[q>0?1:0]||0)*.045 -
        0.036 * accent +
        0.058 * acting.squint -
        (q > 0 ? acting.oneBrow : 0) -
        (shock ? 0.042 : 0) +
        0.012 * acting.lower;
      line(
        hair,
        0.033,
        x - 0.083 * q,
        by + slope * face.gain,
        x + 0.023 * q,
        by - 0.012,
        x + 0.074 * q,
        by - slope * face.gain,
      );
      if (cap) oval(x, y, 0.152, 0.16, null, 0.021);
      oval(x + 0.052 * q, 0.148, 0.066, 0.031, "#dd7656", 0);
    }
    if (cap) line(dark, 0.023, 0.074, -0.03, 0.115, -0.03);
    line("#9e4c31", 0.022, 0.106, 0.066, 0.133, 0.113, 0.095, 0.121);
    const width = (shock ? 0.099 : 0.135) * (1 - 0.34 * rounding);
    const smile =
      face.gain *
      (acting.smileShift +
        (s.holdReaction
          ? 0
          : tense || suspicious || m === "Sad"
            ? -0.034
            : m === "Happy" || m === "Smirk"
              ? 0.058
              : m === "Laughing"
                ? 0.075
                : m === "Deadpan"
                  ? 0
                  : 0.018));
    if (
      vol > 0.057 ||
      (shock && !s.holdReaction && !s.offscreen && s.who !== "Narrator")
    ) {
      const f = (shock ? 0.057 : 0.02) + vol * 0.089;
      ctx.save();
      ctx.translate(0.103, 0.254);
      ctx.rotate(m === "Smirk" ? -0.17 : 0);
      ctx.translate(-0.103, -0.254);
      oval(0.103, 0.254, width, f, dark, 0.012);
      oval(0.102, 0.254 + f * 0.54, width * 0.56, f * 0.313, "#f57685", 0);
      if (vol > 0.33)
        oval(0.102, 0.254 - f * 0.589, width * 0.62, f * 0.19, paper, 0);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(-0.014, 0.24 - smile);
      ctx.quadraticCurveTo(
        0.127,
        0.24 + smile,
        0.241,
        0.24 - smile - face.asymmetry * 1.45,
      );
      stroke(null, 0.021);
    }
    if (c.stubble)
      for (let i = -4; i <= 4; i++)
        line(
          "#713930",
          0.014,
          0.068 + i * 0.05,
          0.428 - i * i * 0.004,
          0.073 + i * 0.05,
          0.405 - i * i * 0.004,
        );
  }
  let rendered
  return (t, u, volume) => {
    if(rendered && !s.observeInk && !s.observeSpeech && rendered.t===t && rendered.u===u && rendered.volume===volume)return
    if (toon)
      root.userData.wobble.value = Math.floor(((s.start || 0) + t) * 8) * 2.1;
    const B = toon
      ? m2d
        ? track.sample(t, cartoonBeat(s,t),volume)
        : cartoonBeat(s, t)
      : null;
    const signature = toon && c.stageTwo && ["Talk","Stand","React","Listen","Dance"].includes(a)
      && !s.drink && !crossed && !handsUp && !call && !s.subtle
      ? signatureTrack(c, t) : null;
    const seat = seated(s, u),
      g = gait(a, strideTime(s, t), seat, u),
      beat = t + (s.start || 0) + 0.32,
      run = g.run,
      walk = g.moving;
    legDepth(seat);
    if (m2d) {
      const v=B.m2d.motion;
      plane.material.opacity=v?.opacity??1;
      plane.rotation.z=-(v?.rot||0);
      plane.scale.set(v?.scaleX??1,v?.scaleY??1,1);
      plane.position.x=(v?.x||0)*2.2+(v?.shake||0)*Math.sin(t*87)*.044;
      plane.position.y=1.56*plane.scale.y-(v?.y||0)*2+(v?.hop||0);
    }
    const react = ease((u - 0.12) * 5) * (1 - ease((u - 0.81) * 6));
    const word = s.words?.findLast((w) => w.at <= t + s.start);
    const accent = toon
      ? B.hand
      : word && !s.offscreen && s.who !== "Narrator"
        ? Math.exp(-(((s.start + t - word.at - 0.08) / 0.114) ** 2))
        : 0;
    const acting = performancePose(s, t, u);
    const detail=cue && lineBeat(cue,(s.start||0)+t,actingGain(s)*(s.intensity??1));
    if(detail){
      acting.tilt+=detail.tilt;
      acting.nod+=detail.nod;
      acting.brow+=detail.brow;
      acting.wide+=detail.wide;
      acting.squint=Math.min(1,acting.squint+detail.narrow);
      acting.blink=Math.max(acting.blink,detail.blink);
      acting.eyeShift=detail.gaze;
      acting.eyeLift=detail.wide;
      acting.lids=[detail.winkLeft,detail.winkRight]
      acting.brows=[detail.browLeft,detail.browRight]
    }
    const side = walk || (art && s.actor !== "Both" && !s.discussion) ? 1 : direction;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(320 * side*density, 0, 0, 320*density, cv.width / 2, 1043*density);
    ctx.lineCap = ctx.lineJoin = "round";
    const posture = applyPosture(body,
      postureFor(s, { seat, walk }), { t: beat });
    oval(posture.hipShift, 0, 0.468, 0.044, "#240d363d", 0);
    const rawSpeech = speechPose(s,t,volume);
    let speech = track ? track.speak(t,volume,rawSpeech) : rawSpeech;
    const drop = B?.m2d?.motion?.jawDrop;
    if(drop && !speech.volume && !speech.shape) speech={...speech,volume:drop*.55,round:.65};
    speech=shapeDiction(speech,cue);
    const uni = canvasAdapter(acting.universal, s.look);
    function applyBodyMotion() {
      if (!uni) return;
      ctx.translate(uni.translateX, uni.translateY);
      ctx.rotate(uni.rotate*(art ? .45:1) + uni.spin);
      ctx.scale(uni.scaleX, uni.scaleY);
      if (uni.tremble) ctx.translate(uni.tremble, 0);
    }
    const eyes = art && eyePose(u,beat,acting,B);
    const intensity=actingGain(s)*(s.intensity ?? 1)*(s.subtle ? .42:1)*(s.passive ? .6:1);
    const intent = sampleDialogue(dialogue,(s.start||0)+t,intensity);
    if(intent && (checking || call || s.gazeTarget && s.gazeTarget!=="Auto")){
      intent.gaze=0;intent.down=0;
    }
    const naturalHip=art ? (art.floor-art.hip)*art.scale : .941;
    const seatedHeight=Math.min(.81,Math.max(.55,naturalHip*.72));
    const legHeight=art ? naturalHip*(g.height/.941)+seat*(seatedHeight-naturalHip*.641/.941) : g.height;
    const pose=stageRig && stagePose(stageRig,s,t,{
      action:a,walk,run,seat,call,seatY:stageRig.height-legHeight/art.scale,phase:g.phase,mood:m,legAt:q=>leg(g,q),
      gain:Math.max(0,Math.min(1.5,intensity)),speech,gaze:eyes.gaze,
    });
    const headTilt = acting.head * .26 + acting.tilt + (B?.m2d?.headTilt || 0) + (B?.m2d?.frame.boil || 0);
    const performance = art && s.pure2d !== false && !previewCard && s.performanceLayer !== false
      ? stageTwoFrame(c,s,t,{intensity,leanDir:direction})
      : null;
    // Replace the sheet's root accent instead of applying a second transform.
    if (pose && performance && pose.clip !== "idle") {
      performance.sheet.lean = pose.lean*direction;
      performance.sheet.scaleY = pose.squash + .008*sin(t*2.1);
      performance.sheet.scaleX = 2-pose.squash;
      performance.sheet.translateY = 0;
      performance.face.brow += (pose.clip==="angry" ? -.5 : .25)*pose.envelope;
    }
    const frame = art && { intent, plate, originalArt, performance, speech, lookDown: checking ? ease((t+.07)/.32) : 0, preview:!!previewCard, yaw:pose?.yaw||0, hair, skin,
      acting:previewCard ? null : eyes.acting,
      expression:previewCard ? null : expressionAt(s,t,u,eyes.acting,design),
      gaze:previewCard ? 0 : eyes.gaze,
      overlay:m2d && s.marks!==false && !s.subtle && !previewCard
        ? ()=>k.motion.drawM2DOverlays(ctx,s,B.build*B.energy,adult) : null,
      print:c.print, side, sunglasses:s.sunglasses, blink: dialogue ? eyes.blink : Math.max(eyes.blink || 0, B?.m2d?.frame.blink || 0),
      speaking: a !== "Listen" && !previewCard && !s.offscreen && !s.passive && (s.who === s.side || s.presenter) &&
        !!(s.words?.length || s.text?.trim() || s.mouthCues?.length || volume > 0),
      tilt: previewCard ? .012*sin(beat*2) : headTilt, beat:previewCard ? {...B,m2d:null,energy:0,hand:0}:B, t, signature, mood:intent?.mood||m };
    // Keep the complete illustrated silhouette when the script permits the authored pose.
    // For articulated actions the same separated head follows the IK skeleton below.
    const foldPose = !intent?.requested && B?.m2d?.preset === "unimpressed-hold" && !s.drink && ["Talk","Stand","Listen","React"].includes(a);
    const live=limbRig && !previewCard && motionAt(c.id,a,pose,frame,beat,performance?intensity:0);
    let gripErrorPx=null, reachErrorPx=null
    const joints=s.observeInk && live ? [] : null;
    const cardPose = previewCard || (!live &&
      !foldPose && B?.m2d?.preset !== "facepalm" && !seat && !walk && !driving && !call && !s.drink && !crossed && !handsUp &&
      ["Stand","Talk","Listen","React","Laugh","Cry","Argue"].includes(a) &&
      (!s.gesture || ["Auto","Easy","None"].includes(s.gesture)));
    if (art && cardPose) {
      if(!previewCard) applyBodyMotion();
      drawSheetActor(ctx,art,frame);
      s.observeInk?.({t,mood:m,angle:headTilt+(performance?.head.tilt||0),hand:B.hand,delta:B.delta,gaze:B.gaze,mouth:frame.speaking ? speech.volume : 0,stageTwo:performance,stagePose:pose});
      tex.needsUpdate=true;
      return;
    }
    if (toon && seat > 0.02) {
      ctx.save();
      ctx.globalAlpha = seat;
      if(art) {
        const chairHeight=Math.max(.16,seatedHeight-art.legWidth*art.scale*.48);
        ctx.scale(Math.max(1,art.shoulder*art.scale*2.34),chairHeight/.552);
      }
      rect(-0.38, -1.195, 0.76, 0.769, 0.055, "#765140");
      for (const q of [-1, 1])
        line(dark, 0.057, q * 0.306, -0.48, q * 0.31, -0.038);
      rect(-0.398, -0.552, 0.811, 0.114, 0.049, "#bb6044");
      ctx.restore();
    }
    const dance = a === "Dance" && sampleMotion("Dance", beat % 1);
    const tailored = !!art;
    const fixedLegs = tailored && !art.sheet && !(live && ["joey","rachel","monica","mean-man"].includes(c.id)) && !walk && !seat && !dance && !driving && !chairPose;
    const hip = fixedLegs ? (art.hip-art.floor)*art.scale :
      pose?.seatY!=null ? (pose.seatY-stageRig.height)*art.scale : -legHeight;
    const profileTurn=Math.sin((pose?.yaw||0)*PI);
    if(profileTurn) ctx.scale(1-.32*profileTurn,1);
    if (fixedLegs) drawTailoring(ctx,art,true);
    else for (const q of [-1, 1]) {
      const activeLeg=pose?.legs?.[q<0?0:1] ?? leg(g,q);
      if(art){
        const step=art.sheet && walk ? cardStep(art,q,activeLeg,hip) : null;
        drawStageLeg(ctx,art,c,q,g,activeLeg,hip,seat,dance,boot,step);
        continue;
      }
      const { ankle, knee, angle } = activeLeg;
      const proj = (p) => (walk ? p.z : p.x + p.z * 0.27);
      // Keep shoes apart and planted throughout a sit/stand transition.
      // Draw both knees slightly forward in the actor's facing direction.
      const step = adult && walk ? cardStep(portraitLegs,q,activeLeg,hip) : null;
      const x = step ? step.x : chairPose ? q * 0.194 + 0.047 : proj(ankle);
      const kneeX = step ? step.kx : chairPose ? q * 0.177 + 0.054 + seat * 0.101 : proj(knee);
      if(!step || step.lift<.04) oval(x, .012-(step?.depth||0), 0.19, 0.032, "#240d3630", 0);
      limb(
        c.pants || (q < 0 ? "#343453" : "#434665"),
        0.192,
        step ? step.sx : walk ? 0 : (q < 0 ? posture.left.hip[0] : posture.right.hip[0]),
        hip + (q < 0 ? posture.left.hip[1] : posture.right.hip[1]),
        kneeX,
        step ? step.ky : -knee.y,
        x,
        step ? step.sole-.093 : -ankle.y,
      );
      ctx.save();
      ctx.translate(x, step ? step.sole-.093 : -ankle.y);
      ctx.rotate(step?.angle??angle);
      if(adult) ctx.scale(q*.86,1);
      if (chairPose) ctx.scale(0.86, 1);
      rect(-0.133, -0.082, 0.364, 0.165, 0.073, c.stageTwo ? c.shoes : dark);
      rect(-0.136, 0.034, 0.384, 0.056, 0.022, paper);
      line(c.trim || jacket, 0.023, 0.017, -0.055, 0.054, -0.03, 0.106, -0.064);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0, hip);
    if(detail && !walk && !driving) ctx.rotate(detail.lean*(intent?.45:1));
    if(intent && !walk && !driving && intent.arms && !hugLayers){
      const stretch=Math.max(.87,Math.min(1.13,intent.stretch));
      ctx.translate(intent.shift,0);
      ctx.transform(1/Math.sqrt(stretch),intent.lean*.26,-intent.lean*.74,stretch,0,0);
    }
    if(fitted && walk) ctx.translate(g.shift*.65,0);
    if(live){
      if(art.sheet && (a==="Stand" || a==="Listen") && !seat){
        // A slow transfer of weight with a delayed counter-tilt in the head.
        const amplitude=Math.min(1,Math.max(0,intensity));
        ctx.rotate(.023*amplitude*sin(beat*1.51));
      }
      ctx.scale(1-live.breath*.45,1+live.breath);
      ctx.rotate(live.lean);
    }
    if (toon && !art) rig.body(ctx, B, beat, m);
    if (adult) ctx.scale(1, rig.family.torso);
    ctx.rotate(0.5 * leanFor(a, t, u));
    if (signature) {
      const gain = Math.min(1, B.build * B.energy);
      ctx.rotate(gain * (.42 * signature.lean + .03 * signature.shake * sin(t * 39)));
      const flex = gain * (signature.stretch - signature.squash) * .55;
      ctx.scale(1 - flex * .45, 1 + flex);
    }
    if (m2d && B?.m2d) {
      const f=B.m2d.frame;
      ctx.translate(f.shift, f.bob);
      ctx.rotate(B.m2d.lean*(art ? .29 : .56));
      ctx.scale(f.chest+B.m2d.puff*.035,1);
      const squash = Math.max(-0.18, Math.min(0.18, B.m2d.squash));
      ctx.scale(1 - squash * 0.5, 1 + squash * 0.5);
    }
    // Universal Performance Layer (all canvas looks, adult-damped upstream)
    applyBodyMotion();
    ctx.rotate(
      (walk ? (fitted ? .037+g.twist*.135 : run ? 0.196 : 0.077) : 0.013 * sin(beat * 3)) +
        0.21 * seat * (1 - seat) * 4,
    );
    if (!walk) {
      ctx.translate(posture.hipShift * 0.5, 0);
      ctx.rotate(posture.torsoLean);
      ctx.scale(1, posture.squashY);
    }
    // Read the live cutout transform, including spring motion and nod.
    if (toon) {
      ctx.save();
      rig.head(ctx, B, beat, headTilt+(pose?.lean||0), acting.nod);
      ctx.restore();
    }
    const h = rig?.nodes.head;
    if (art) {
      h.rotation=Math.max(-.28,Math.min(.28,h.rotation*(intent?.42:.7)+(intent?.tilt||0)+(live?.head||0) - (live && art.sheet && (a==="Stand" || a==="Listen") ? .018*sin(beat*1.51-.26)*Math.min(1,intensity) : 0)));
      if(checking) h.rotation-=.073*frame.lookDown;
      const size = tailored ? art.scale : Math.min(.88/art.width, .85/(art.neck-art.eye));
      const neck = tailored ? (art.neck-art.hip)*size : -.69;
      const offset = (art.eye-art.neck)*size;
      h.x -= sin(h.rotation)*offset;
      h.y = neck + offset*cos(h.rotation) + .027*frame.lookDown + acting.nod*.55 + .01*sin(beat*3);
      h.scale.set(size*art.width/.92);
    }
    const anchors = headAnchors(c, { adult, style: s.look, head: h ? {
      x:h.x, y:h.y, rot:h.rotation, scaleX:h.scale.x, scaleY:h.scale.y,
    } : {
      x:.018 + acting.head*.16, y:-1.168+.017*sin(beat*3)+.037*accent+acting.nod,
      rot:.032*sin(beat*3)+(look ? .179 : call ? -.116 : 0)+acting.head*.26+acting.tilt,
    }});
    if (art) {
      const toHead = (x,y) => {
        const dx=(x-300)*.92/art.width*h.scale.x, dy=(y-art.eye)*.92/art.width*h.scale.y;
        return [h.x+cos(h.rotation)*dx-sin(h.rotation)*dy,h.y+sin(h.rotation)*dx+cos(h.rotation)*dy];
      };
      const [x,y,w]=art.mouth;
      anchors.mouth=toHead(x,y);
      anchors.mouthCorner=toHead(x-w,y);
      anchors.ear=toHead(300-art.width*.50,art.eye+art.width*.105);
      if(plate?.cut && frame.yaw<=.55 && !frame.sunglasses){
        const ratio=art.width/plate.width;
        const py=plateOffset(plate,art);
        const at=(x,y)=>toHead(300+(x-plate.cx)*ratio,art.eye+(y+py)*ratio);
        anchors.mouth=at(plate.x,plate.y);
        anchors.mouthCorner=at(plate.x-plate.r,plate.y);
        anchors.ear=art.ear ? at(...art.ear) : at(plate.cx-plate.width*.48,plate.eye+plate.width*.12);
        anchors.propScale=Math.max(.65,Math.min(.96,art.width*art.scale*1.42));
      }
    }
    const propSol = call ? solvePropContact("phone",anchors,art ? {tilt:-.24} : {}) :
      ["Drink","Toast","Freeze"].includes(a) ? solvePropContact("mug",anchors,{
        phase:a==="Drink"?react:a==="Toast"?react*.55:.25,
      }) : null;
    const routine = !crossed && !handsUp && !foldPose && !call && !driving &&
      B?.m2d?.preset !== "facepalm" ? business : null;
    const locks = c.id==="rachel" && plate && art && frame.yaw<=.55 && !frame.sunglasses;
    const touch = locks && !hands[1].grip && (routine?.hair?.explicit || hands[1].at == null) && !s.gestureWindow && routine?.hair ?
      hairContact(routine.hair,(s.start||0)+t) : null;
    const tuck=touch?.approach||0;
    const lockMatrix=touch&&hairSocket(h,plate,plateOffset(plate,art),frame.yaw);
    if(locks){
      frame.hairContact=touch;
      frame.hairLag=hairLag(h.rotation,walk,beat,intent,delay=>sampleDialogue(dialogue,(s.start||0)+t-delay,intensity));
    }else if (art?.sheet && frame.yaw<.55) rearDetails(ctx,c.id,h,beat,0,walk,m);
    const arm = (q) => {
      const swing = g.foot(q).arm;
      let x = q * 0.422,
        y = -0.002,
        ex = q * 0.46,
        ey = -0.265;
      if (walk) {
        ex = swing * 0.251 - 0.093;
        ey = -0.239;
        x = ex + (run ? 0.32 : 0.212) + 0.164 * swing;
        y = run ? -0.331 - 0.144 * swing : -0.032 - 0.143 * Math.abs(swing);
      } else if (dance) {
        const j = q < 0 ? 3 : 6;
        x = dance[j] * 1.4;
        y = -dance[j + 1] * 1.45;
        ex = q * 0.5;
      } else if (q < 0 && (call || phonePose(a))) {
        x = call ? -0.497 : -0.379;
        y = call ? -1.01 : -0.567;
        ey = -0.437;
        ex = -0.601;
      } else if (q < 0 && ["Drink", "Toast", "Freeze"].includes(a)) {
        x = -0.261 + 0.3 * react;
        y = -0.408 - 0.396 * react;
      } else if (q > 0 && a === "Wave") {
        x = s.family
          ? 0.695 + 0.055 * sin(t * 11)
          : 0.678 + 0.067 * sin(t * 13);
        y = -1.168;
        ex = 0.603;
        ey = -0.736;
      } else if (q > 0 && a === "Point") {
        x = 0.648 + 0.072 * Math.sin(Math.PI * u);
        y = -0.49;
        ex = 0.592;
        ey = -0.444;
      } else if (driving) {
        const steering = carPose(a, t + (s.start || 0)).steering;
        x = q * 0.257 * Math.cos(steering);
        y = -0.41 - q * 0.257 * Math.sin(steering);
      } else if (a === "Ride" || a === "Type") {
        x = q * 0.239;
        y = -0.41 + 0.019 * sin(t * 13 + q);
      } else if (
        acting.gestureCue &&
        q > 0 &&
        ["Talk", "Call", "React", "Listen", "Stand"].includes(a)
      ) {
        const raise = acting.gesture;
        const adjust = s.performance?.lapel;
        x = 0.36 + (adjust ? -0.23 : 0.23) * raise;
        y = -0.02 - (adjust ? 0.59 : 0.48) * raise - 0.055 * accent;
        ex = 0.49 + 0.035 * raise;
        ey = -0.23 + 0.13 * raise;
      } else if (["Talk", "React", "Call"].includes(a) && q > 0) {
        x = 0.447 + 0.101 * react;
        y = -0.216 - 0.506 * react - 0.061 * accent;
      } else if (seat) {
        x = 0.239 * q;
        y = -0.12;
      }
      const goal = (q < 0 && phoneTarget(a, t, u)) || handPose(a, q, t, u, 1);
      if (goal) {
        x = goal[0];
        y = 0.86 - goal[1];
        if (a === "Reach" || a === "Pick up") x -= 0.325;
        ex = q * 0.44 + 0.26 * x;
        ey = y * 0.58 - 0.154;
      }
      if (q > 0 && s.sofa && call) {
        x = 0.248;
        y = -0.035 + 0.012 * sin(beat);
        ex = 0.51;
        ey = -0.15;
      }
      if (q > 0 && s.drink && call) {
        x = 0.464;
        y = -0.318 + 0.018 * sin(beat * 2.45);
        ex = 0.429;
        ey = -0.119;
        line(
          paper,
          0.026,
          x - 0.009,
          y - 0.139,
          x + 0.046,
          y - 0.421,
          x + 0.117,
          y - 0.439,
        );
        rect(x - 0.081, y - 0.273, 0.204, 0.326, 0.036, "#fc7453", 0.016);
        rect(x - 0.094, y - 0.282, 0.23, 0.055, 0.014, "#ffd795", 0.012);
        oval(x - 0.08, y - 0.266, 0.068, 0.068, "#cbeb69", 0.012);
      }
      if (
        q > 0 &&
        hands[1].signal &&
        !s.performance?.lapel &&
        !["Wave", "Point", "Selfie"].includes(a)
      ) {
        const { lift } = handFrame(hands[1], s, q, t, u);
        const raise = ["Wave", "Halt", "Two", "Quotation", "Approve"].includes(
          hands[1].name,
        );
        x += ((raise ? 0.61 : 0.5) - x) * lift;
        y += ((raise ? -0.75 : -0.44) - y) * lift;
      }
      if (signature && (!art || !s.gesture || s.gesture === "Auto") && q < 0 && !hands[0].grip && !goal) {
        y -= (signature.armRaise * .32 + signature.propLift * .19) * B.build;
      }
      if (toon && !walk && !dance && !driving) {
        if(m2d && !s.drink && !crossed && !handsUp && !phonePose(a) && !call &&
          ["Talk","Stand","Point","Listen","React"].includes(a)){
          const p=B.m2d, h=q<0?p.handL:p.handR;
          const limit=(n,max)=>Math.max(-max,Math.min(max,n));
          x+=limit(h.x*.36,.32);
          y+=limit(h.y*.44,.53);
          ex+=limit(h.bend*.16,.14);
          ey+=p.frame.cloth*.11;
          if(p.preset==="facepalm" && q>0){
            const lift=Math.min(1,Math.abs(h.y)*1.35);
            x+=(.13-x)*lift;
            y+=((adult?-1.13:-1.39)-y)*lift;
          }
        }
        if (
          q > 0 &&
          ["Talk", "Point", "Listen", "React", "Call"].includes(a) &&
          !s.drink
        ) {
          B.lift = B.hand;
          x += B.hand * 0.092;
          y -= B.hand * (adult ? 0.073 : 0.147);
          if (B.smear && !adult) {
            line("#25162066", 0.043, x - 0.15, y + 0.16, x - 0.05, y + 0.04);
            line(dark, 0.012, x - 0.081, y + 0.184, x + 0.015, y + 0.074);
          }
        }
        if (!call && !phonePose(a) && (crossed || ["Arms crossed","Fold arms"].includes(a) || foldPose)) {
          x = -q * 0.25;
          y = -0.401 + q * 0.069;
          ex = q * 0.375;
          ey = -0.24;
        }
        if (!call && !phonePose(a) && handsUp) {
          x = q * 0.477;
          y = -1.49;
          ex = q * 0.754;
          ey = -0.874;
        }
        if (a === "Read") {
          x = 0.331 * q;
          y = -0.295 + 0.012 * sin(t * 3);
        }
      }
      if (uni && q>0 && !s.drink && !driving && !hands[1].grip && !crossed && !goal) {
        x+=uni.handMicro.x;
        y+=uni.handMicro.y;
      }
      // Point in an arc from a bent elbow. Arm leads and wrist settles
      // one beat later. Sample by shot time, independent of playback order.
      if (q > 0 && a === "Point" && !call && !s.drink && !crossed && !handsUp) {
        const phase = t / Math.max(.16,Math.min(.52,(s.end-s.start)*.42 || .52));
        const extend = ease(phase) + .095*Math.sin(Math.PI*ease((phase-.76)*1.9));
        const lift = Math.sin(Math.PI*ease(phase*.9));
        x = .39 + (.36 + .04*sin(PI*u))*extend + .024*accent;
        y = -.49 - .165*extend - .085*lift - .03*accent;
        ex = .36 + .12*ease(phase*1.35);
        ey = -.18 - .12*ease(phase*1.12);
      }
      // The drawn adult head is narrower than the core head. Keep the receiver
      // at the ear, and keep a hands-on-head pose near the temples.
      if (q < 0 && propSol) {
        [x, y] = propSol.handTarget;
        [ex, ey] = propSol.elbowHint;
      } else if (adult && handsUp && !call && !phonePose(a)) {
        x = q * 0.215; y = -1.066;
        ex = q * 0.55; ey = -0.71;
      }
      // Single body table: socket inside shoulder cap at torso edge,
      // cap+seam+clavicle drawn over the joint (reference construction).
      const socket = stageRig?.anchors[q<0 ? "shoulder_l" : "shoulder_r"];
      let [sx, sy] = socket ? [(socket[0]-.5)*stageRig.width*art.scale,(socket[1]-stageRig.anchors.hip)*stageRig.height*art.scale]
        : tailored ? [q*art.shoulder*art.scale,(art.shoulderY-art.hip)*art.scale]
        : (q < 0 ? posture.left : posture.right).socket;
      if(checking && q<0){
        // Keep the top edge below the chin on short and tall bodies.
        const raise=ease(t/.42);
        x=sx*.47-.075-.04*(1-raise);
        y=sy+Math.max(.23,-sy*.42)+.145*(1-raise)+.012*sin(beat*3.4);
        ex=sx-.10;
        ey=sy+bones.upperArm*.97;
      }
      if(fitted && q<0 && propSol){
        // Keep a bent elbow low and outside the ribs during a call/sip.
        ex=sx-bones.upperArm*.65;
        ey=sy+bones.upperArm*.94;
      }
      if(fitted && q>0 && (call || checking) && !s.gestureCue && (!s.gesture || s.gesture==="Auto")){
        // Rest the free hand alongside the jacket, not at the chin.
        x=sx+.12+.045*sin(beat*2.2);
        y=sy+Math.min(.79,Math.max(.49,-sy+.03))-.10*accent;
        ex=sx+.18;
        ey=(sy+y)*.5;
      }
      if(live && !s.drink && !crossed && !handsUp && !goal && !hands[q<0?0:1].grip &&
        ["Talk","Listen","Stand","React","Laugh","Argue","Cry"].includes(a)){
        const [dx,dy]=live.lift(q);
        const rest=sx+q*.075;
        x+=rest-q*.422+dx;
        y+=dy+.03*Math.sin(beat*2.7+q);
        ex=sx+.13*q+dx*.45;
        ey=sy+bones.upperArm*.83;
      }
      if(fitted && a==="Sit" && !call && !s.drink && !crossed && !handsUp){
        // Ease onto the thighs, then drift with breathing. No hand skating
        // through the seat when the chair is already present at shot start.
        const settle=ease((t+.06)/.48);
        x=sx*(1-.30*settle)+q*(.10*(1-settle)+.024+.013*sin(beat*2.1+q));
        y=-.065-.095*(1-settle)-.013*sin(beat*2.1);
        ex=sx+.11*q;
        ey=sy+bones.upperArm*.86;
      }
      if(live && ["Turn","Back"].includes(a)){
        const trail=Math.sin(PI*ease((t-(q>0?.07:0))/.83));
        x=sx+.09*q-.18*trail+.024*sin(beat*2+q);
        y=sy+bones.reach*(.92-.14*trail);
        ex=sx+q*.14-.09*trail;
        ey=sy+bones.upperArm*.9;
      }
      if(fitted && q>0 && a==="Point"){
        const extend=ease(t/.33);
        y=sy+.24*(1-extend)-.05*extend-.04*accent;
        // Reserve room for the extended index finger after torso lean and mirroring.
        // Constrain the wrist target before IK so the elbow follows the shorter reach.
        const matrix = ctx.getTransform();
        const edge = matrix.a < 0 ? bleed*density : cv.width - bleed*density;
        const limit = Math.abs(matrix.a) > 1
          ? (edge - matrix.e - matrix.c*y)/matrix.a - (adult ? .21 : .26)
          : .84;
        const reach = Math.min(bones.reach*.96, Math.max(.18,limit-sx));
        x=sx+reach*(.56+.44*extend);
        ex=sx+bones.upperArm*.65;ey=sy+.17;
      }
      if(fitted && q>0 && a==="Wave"){
        x=sx+.27+.116*sin(t*10);y=sy-bones.reach*.56;
        ex=sx+.33;ey=sy-.12;
      }
      if(fitted && (a==="Stand" || a==="Listen") &&
         !s.drink && !crossed && !handsUp && !goal && !hands[q<0?0:1].grip &&
         !s.gestureCue && (!s.gesture || ["Auto","None"].includes(s.gesture))){
        const breath=sin(beat*2.15+.45*q);
        sy+=.012*breath;
        const drift=sin(beat*1.12+q);
        const length=bones.reach;
        x=sx+q*(.056+.023*drift+.016*breath);
        y=sy+length*(.93+.018*breath-.018*q);
        ex=sx+q*(.085+.021*drift);
        ey=sy+length*.48;
      }
      if(fitted && walk){
        const swingPose=cardSwing(g,q,bones.reach,Math.abs(sx));
        sy+=swingPose.rise;
        ex=sx+swingPose.ex;
        ey=sy+swingPose.ey;
        x=sx+swingPose.x;
        y=sy+swingPose.y;
      } else if(art && walk){
        // Swing about this shoulder rather than the centre of a generic torso.
        const length=Math.min(.92,Math.max(.46,-sy+.09));
        const reach=(run ? .44:.26)*swing;
        ex=sx+reach*.47;
        ey=sy+length*.46;
        x=sx+reach+q*.085+(run ? .16:0);
        y=sy+length*(run ? .53:.96)-.14*Math.abs(swing);
      }
      if(hugLayers){
        const close=ease(u*3.12);
        sx*=.88;
        sy+=.035;
        const gap=2*(.731-(s.hugInset??.304)*close);
        const target=q>0 ? gap+.092 : gap-.025;
        x=x*(1-close)+target*close;
        y=y*(1-close)+(sy+.18+(girl ? .09 : 0))*close;
        ex=(sx+x)*.5;
        ey=sy+.24;
      }
      if(detail && q>0 && !hands[1].grip && !crossed && !handsUp && !goal &&
         !s.drink && !driving && !hands[1].signal && ["Talk","React","Listen","Stand","Call"].includes(a)){
        const lift=detail.palm*(cue.fingers && cue.fingers!=="Auto"?.145:.052);
        x+=.46*lift;
        y-=lift;
        ex+=.31*lift;
      }
      const held = q < 0 && !hands[0].grip && !goal && routine?.item;
      let angle=0;
      if (held) {
        [x,y,angle]=carryPose(routine,sx,sy,beat,accent,walk);
        ex=sx-.17;ey=sy+bones.upperArm*.91;
      }
      const brushing = q>0 && tuck>0 && !goal;
      const staged = !held && !hands[q<0?0:1].grip && !goal &&
        !crossed && !foldPose && !handsUp && !driving && !hugLayers && !s.gestureWindow &&
        gestureTarget(intent,q,sx,sy,bones.reach,h);
      if(staged){
        sy+=intent.shoulder;
        ({x,y,ex,ey}=staged);
      }
      const wristAngle=brushing ? (staged?.angle??1.43)*(1-tuck)-2.15*tuck+.18*touch.sweep*tuck+h.rotation*tuck : 0;
      if (brushing) {
        const anchor=lockMatrix.transformPoint({x:Math.max(113,touch.x+4)+frame.hairLag.middle,y:touch.y});
        x+=(anchor.x-.17*cos(wristAngle)-x)*tuck+.12*sin(PI*tuck);
        y+=(anchor.y-.17*sin(wristAngle)-y)*tuck;
        ex+=(sx+.26-ex)*tuck;
        ey+=(sy+.095-ey)*tuck;
      }
      let depth = 0;
      if (!driving) {
        if(pose && ((q<0 && propSol) || (a==="Hug" && goal)))
          [ex,ey]=contactPole(pose,sx,sy,x,y,ex,ey,limbRig||body);
        // A prop may be locked to the head beyond the wrist reach. Let
        // the clavicle travel inside the sleeve cap before extending the arm.
        if (q < 0 && propSol) {
          const distance = Math.hypot(x-sx,y-sy);
          const travel = Math.min(.043,Math.max(0,distance-bones.reach*1.18));
          if (travel > 0) {
            sx += (x-sx)*travel/distance;
            sy += (y-sy)*travel/distance;
          }
        }
        const solved = projectedArm(limbRig||body,[sx,sy],[x,y],[ex,ey]);
        if(fitted && q<0 && propSol){
          // A tucked wrist projects towards the viewer. Stay on the same
          // elbow branch even when wrist and shoulder cross on screen.
          const tuck=Math.max(0,1-Math.hypot(x-sx,y-sy)/bones.reach);
          solved.elbow[0]+=(sx-.18-solved.elbow[0])*tuck;
          solved.elbow[1]+=(sy+bones.upperArm*.8-solved.elbow[1])*tuck;
        }
        if (s.observeInk && q<0 && propSol) {
          const m=ctx.getTransform();
          const dx=solved.hand[0]-x,dy=solved.hand[1]-y;
          reachErrorPx=Math.hypot(m.a*dx+m.c*dy,m.b*dx+m.d*dy);
        }
        [ex, ey] = solved.elbow;
        if (!(q < 0 && propSol)) [x, y] = solved.hand;
        depth = solved.depth;
      }
      if(q<0 && propSol && s.observeInk){
        const m=ctx.getTransform()
        const dx=x-propSol.handTarget[0], dy=y-propSol.handTarget[1]
        gripErrorPx=Math.hypot(m.a*dx+m.c*dy,m.b*dx+m.d*dy)
      }
      joints?.push({q,sx,sy,ex,ey,x,y});
      const tank = c.cut === "tank" || (originalArt && ["brian","mitzi"].includes(c.id));
      const armPaint = {sx,sy,ex,ey,x,y,depth,width:(art ? art.armWidth*art.scale : body.armWidth)*(hugLayers ? .83 : 1),
        forearmBulge: art && c.id === "popeye" ? .082 : art && ["johnny-bravo","mean-man"].includes(c.id) ? .036 : 0,
        skin,sleeve,dark,short,tank,dress:c.cut==="dress",adult};
      paintArm(ctx,armPaint);
      // Bridge the upper seam to the chest, leaving the underarm contour
      // visible. A raised sleeve should not look like a separate disk.
      if (!tailored && !tank && !walk && !top && !adult) {
        ctx.beginPath();
        ctx.moveTo(sx - q * .098, sy - .035);
        ctx.quadraticCurveTo(sx, sy - .081, sx + q * .038, sy - .036);
        ctx.lineTo(sx + q * .022, sy + .041);
        ctx.lineTo(sx - q * .077, sy + .064);
        ctx.closePath();
        ctx.fillStyle = sleeve;
        ctx.fill();
      }
      // The face occludes the upper arm. Return a foreground pass for grips,
      // raised forearms and props that must overlap the cheek or steering wheel.
      return () => {
        if (driving || y < -.57 || (q < 0 && (call || phonePose(a)))) {
          paintArm(ctx,armPaint,true);
        }
        if (top && !short && c.trim) {
          // Cuff follows the forearm tangent, including foreshortened poses.
          const len = Math.hypot(ex-x, ey-y);
          if (len > .12) {
            ctx.save();
            ctx.translate(x,y);
            ctx.rotate(Math.atan2(ey-y, ex-x));
            const r = body.armWidth * .41;
            rect(.068,-r,Math.min(.065,len*.22),r*2,.012,c.trim,.012);
            ctx.restore();
          }
        }
        if(held) return accessory(ctx,held,x,y,angle,skin,accent);
        if(brushing){
          const curl=touch.touch*(touch.type==="nervous"?.37:.18);
          const curls=[curl,curl+.04,curl+.13,curl+.26].map((v,i)=>v*tuck+(staged?.curls[i]??.46)*(1-tuck));
          drawGesture(ctx,{angle:wristAngle,phase:tuck,thumb:.27+.41*touch.touch,curls},q,x,y,skin,dark);
          if(touch.touch && touch.type!=="sweep"){
            ctx.save();
            ctx.transform(lockMatrix.a,lockMatrix.b,lockMatrix.c,lockMatrix.d,lockMatrix.e,lockMatrix.f);
            ctx.globalAlpha*=touch.touch;
            rachelHair(ctx,frame,"strand");
            ctx.restore();
          }
          return;
        }
        if (!business && signature && (!art || !s.gesture || s.gesture === "Auto") && q < 0 && !hands[0].grip && !goal)
          { if(!live || s.signatureProp) stageProp(ctx, c.id, x, y, oval, rect, line); }
        if (toon && a === "Read" && q < 0) {
          ctx.save();
          ctx.translate(0, y);
          for (const sign of [-1, 1]) {
            ctx.save();
            ctx.scale(sign, 1);
            ctx.rotate(-0.116);
            rect(-0.003, -0.221, 0.344, 0.393, 0.02, "#97502c", 0.021);
            rect(0.013, -0.242, 0.313, 0.372, 0.012, paper, 0.009);
            rect(0, -0.207, 0.341, 0.383, 0.019, "#185755", 0.016);
            line(gold, 0.011, 0.05, -0.13, 0.301, -0.13);
            line(gold, 0.011, 0.05, 0.094, 0.301, 0.094);
            ctx.restore();
          }
          ctx.restore();
        }
        if (q < 0 && call && propSol) {
          phone(propSol.center[0], propSol.center[1], propSol.rotation,
            propSol.propScale);
          if (fitted) {
            phoneFingers(ctx,propSol,skin);
            return;
          }
        } else if (q < 0 && checking) {
          const rotation=-.13+.025*sin(beat*2.7);
          const propScale=anchors.propScale;
          const center=[
            x-propScale*(.01*cos(rotation)-.07*sin(rotation)),
            y-propScale*(.01*sin(rotation)+.07*cos(rotation)),
          ];
          phone(...center,rotation,propScale);
          phoneFingers(ctx,{center,rotation,propScale},skin);
          return;
        } else if (q < 0 && phonePose(a)) phone(x, y - 0.126, -0.12);
        if (q < 0 && !call && ["Drink", "Toast", "Freeze"].includes(a) &&
            propSol) {
          // Mug drawn in solved space: rim point on the mouth, sip
          // tilt in propSol.rotation, handle under the grip hand.
          ctx.save();
          ctx.translate(propSol.center[0], propSol.center[1]);
          ctx.rotate(propSol.rotation);
          ctx.scale(propSol.propScale, propSol.propScale);
          if (toon) oval(propSol.gripLocal[0], propSol.gripLocal[1], 0.07, 0.075, null, 0.031);
          rect(-0.097, -0.102, 0.193, 0.203, 0.041, gold);
          if (toon) {
            oval(0, -0.098, 0.091, 0.022, "#61392d", 0.011);
            if (propSol.phase < 0.7)
              line("#fff7d595", 0.012, -0.02, -0.14,
                -0.034 + 0.021 * sin(beat * 6), -0.2, -0.012, -0.244);
          }
          ctx.restore();
        }
        if (q < 0 && a === "Pick up" && u >= 0.51) {
          oval(x, y + 0.109, 0.062, 0.062, gold);
          rect(x - 0.018, y + 0.141, 0.036, 0.119, 0.01, gold);
        }
        if (adult || art) {
          ctx.save();
          ctx.translate(x, y);
          const resting = fitted && !hands[q<0?0:1].grip &&
            !s.gestureCue && (!s.gesture || ["Auto","None"].includes(s.gesture)) &&
            !crossed && !handsUp && !goal && (walk || a==="Stand" || a==="Listen" || ((call || checking) && q>0));
          if(resting){
            // The hand bank points across the chest. Align the palm to the
            // projected forearm on downswings, with a little wrist lag.
            ctx.rotate(Math.atan2(y-ey,x-ex) - (q>0 ? PI : 0) - q*.28);
            ctx.scale(run ? .73 : .9,run ? .82 : .78);
          }
          const handSize = art ? Math.min(1.08,Math.max(.69,art.armWidth/57)) : 1;
          ctx.scale(art ? handSize : body.handScale, art ? handSize : .66);
          ctx.translate(-x, -y);
        }
        if (staged) drawGesture(ctx,staged,q,x,y,skin,dark);
        else inkHand(
          ctx,
          oval,
          line,
          skin,
          dark,
          hands[q < 0 ? 0 : 1],
          s,
          q,
          t,
          u,
          x,
          y,
          q>0 && !s.drink && !driving ? acting.universal?.hands : null,
          q>0 && !s.drink && !driving && !hands[1].grip && !hands[1].signal ? detail?.curl : 0,
        );
        if (adult || art) ctx.restore();
        if (short && !hands[q < 0 ? 0 : 1].grip) {
          // Carry skin into the base of the palm without a black wrist ring.
          const dx=ex-x,dy=ey-y;
          const f=Math.min(.62,.14/(Math.hypot(dx,dy)||1));
          line(skin,.085,x,y,x+dx*f,y+dy*f);
        }
      };
    };
    if (hugLayers) {
      const base=ctx;
      for (const q of [-1,1]) {
        const layer=hugLayers[pose.occlusion[q<0?"armL":"armR"]==="behindPartner"?0:1];
        ctx=layer.ctx;
        ctx.resetTransform();
        ctx.clearRect(0,0,cv.width,cv.height);
        ctx.save();
        try {
          ctx.setTransform(base.getTransform());
          ctx.lineCap=ctx.lineJoin="round";
          arm(q)();
          layer.mat.opacity=plane.material.opacity;
          layer.map.needsUpdate=true;
        } finally {ctx.restore();ctx=base;}
      }
    } else if (walk && !fitted) arm(-1)();
    ctx.save();
    const outlinePath = new Path2D();
    if (outline) {
      const half = (y) => 0.316 * profile(0.88 - y, shape, true).width;
      outlinePath.moveTo(0, -0.72);
      outlinePath.quadraticCurveTo(half(-0.63), -0.74, half(-0.6), -0.57);
      for (let i = 0; i <= 26; i++) {
        const y = -0.57 + i * 0.02;
        outlinePath.lineTo(half(y), y);
      }
      outlinePath.quadraticCurveTo(half(0), 0.025, 0, 0.025);
      outlinePath.quadraticCurveTo(-half(0), 0.025, -half(-0.05), -0.05);
      for (let i = 26; i >= 0; i--) {
        const y = -0.57 + i * 0.02;
        outlinePath.lineTo(-half(y), y);
      }
      outlinePath.quadraticCurveTo(-half(-0.63), -0.74, 0, -0.72);
      outlinePath.closePath();
      ctx.clip(outlinePath);
      ctx.fillStyle = jacket;
      ctx.fillRect(-0.46, -0.77, 0.92, 0.87);
      ctx.scale(1.29, 1.1);
    }
    if (tailored) {
      fittedTorso(ctx,art,frame.yaw,jacket,fixedLegs?0:-hip);
    } else {
      // Neck trapezoid: head sits on body, width per character.
      ctx.beginPath();
      ctx.moveTo(posture.neck[0] - body.neckHalf, body.torsoTop + 0.06);
      ctx.lineTo(posture.neck[0] - body.neckHalf * 0.82, body.torsoTop - 0.13);
      ctx.lineTo(posture.neck[0] + body.neckHalf * 0.82, body.torsoTop - 0.13);
      ctx.lineTo(posture.neck[0] + body.neckHalf, body.torsoTop + 0.06);
      ctx.closePath(); stroke(skin, 0.018);
      if (adult) parts.coat(body);
      else if (toon && !top) {
        // Shaped torso silhouette: cap/chest/waist/belly/hip stations,
        // clothing follows body shape (no rectangle torso).
        traceTorso(ctx, body);
        stroke(jacket, 0.024);
        line("#34132545", 0.052, -0.269, -0.52, -0.261, -0.122, -0.204, -0.023);
        line("#27151971", 0.012, -0.263, -0.036, 0.232, -0.036);
        oval(0.012, -0.677, 0.138, 0.069, skin, 0.022);
        if (c.stageTwo && (!c.outfit || c.outfit === "original")) {
          if (c.id === "brian") {
            rect(-.224,-.635,.448,.078,.03,"#da2320",.013);
            oval(.04,-.535,.049,.054,gold,.012);
          } else if (c.id === "joey") {
            rect(-.118,-.595,.236,.52,.022,shirt,.013);
            for (const q of [-1,1]) line(dark,.018,q*.214,-.56,q*.134,-.45,q*.175,-.39,q*.114,-.21);
          } else if (c.id === "monica") {
            rect(-.14,-.482,.28,.42,.02,"#eee2ce",.014);
            for (const q of [-1,1]) line("#eee2ce",.032,q*.11,-.48,q*.16,-.632);
          } else if (["peter","popeye","mean-man"].includes(c.id)) {
            rect(-body.hipHalf,-.099,body.hipHalf*2,.071,.02,dark,.012);
            rect(-.052,-.108,.104,.086,.015,gold,.015);
            for (let j=0;j<3;j++) oval(.012,-.46+j*.12,.018,.018,c.id==="peter"?paper:gold,.009);
          }
        }
      } else if (top) drawInkTop(ctx, top, c, seat);
      else {
        traceTorso(ctx, body);
        stroke(jacket, 0.026);
        rect(-0.137, -0.708, 0.293, 0.702, 0.048, shirt);
        line(paper, 0.026, -0.161, -0.624, -0.151, -0.421);
        line(paper, 0.026, 0.179, -0.611, 0.172, -0.419);
        if (s.vacation)
          for (const q of [-1, 1])
            for (let i = 0; i < 3; i++) {
              const x = 0.213 * q,
                y = -0.453 + i * 0.159;
              oval(x, y, 0.03, 0.054, "#85ddc7", 0, q * 0.74);
              oval(
                x + 0.029 * q,
                y + 0.023,
                0.019,
                0.029,
                "#ffe087",
                0,
                -q * 0.86,
              );
            }
        if (bob) rect(-0.307, -0.771, 0.601, 0.162, 0.071, gold);
      }
    }
    ctx.restore();
    if (outline) {
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.025;
      ctx.stroke(outlinePath);
    }
    ctx.save();
    if (c.print?.area === "Lower") {
      ctx.save();
      if (!["coat", "long", "dress"].includes(c.cut))
        rect(-0.21, 0, 0.42, 0.12, 0.04, c.pants || "#343453");
      ctx.scale(side, 1);
      printText(ctx, c.print, 0, 0.058, 0.27);
      ctx.restore();
    } else if (!top && !(frame?.yaw>.55)) printText(ctx, c.print, 0.01, -0.36, 0.46);
    const leftGrip = (walk && !fitted) || hugLayers ? null : arm(-1);
    const folded = !call && !phonePose(a) && (crossed || foldPose || ["Arms crossed","Fold arms"].includes(a));
    if (folded) leftGrip?.();
    const rightGrip = hugLayers ? null : arm(1);
    if (art) {
      ctx.translate(h.x,h.y);
      ctx.rotate(h.rotation);
      ctx.scale(h.scale.x,h.scale.y);
    } else if (toon) rig.head(ctx, B, beat, headTilt, acting.nod);
    else {
      ctx.translate(0.018, -1.168 + 0.017 * sin(beat * 3) + 0.037 * accent);
      ctx.rotate(
        0.032 * sin(beat * 3) +
          (look ? 0.179 : call ? -0.116 : 0) +
          (suspicious ? -0.134 : tense ? 0.081 : 0) * react,
      );
      ctx.translate(
        acting.head * 0.16,
        acting.nod + (acting.gestureCue?.lean || 0) * 0.63,
      );
      ctx.rotate(acting.head * 0.26 + acting.tilt);
    }
    if (art) drawSheetHead(ctx,art,frame);
    else head(t, u, speech.volume, beat, accent, acting, speech.round, B, speech);
    ctx.restore();
    if (driving) {
      ctx.save();
      ctx.translate(0, -0.41);
      ctx.rotate(-carPose(a, t + (s.start || 0)).steering);
      oval(0, 0, 0.259, 0.234, null, 0.064);
      oval(0, 0, 0.255, 0.232, null, 0.045);
      line("#6e7d91", 0.022, -0.17, -0.163, 0, -0.224, 0.17, -0.163);
      line(dark, 0.052, -0.254, 0, 0.254, 0);
      line(dark, 0.054, 0, 0, 0, 0.219);
      oval(0, 0, 0.084, 0.087, "#535369", 0.021);
      ctx.restore();
    }
    if (!folded) leftGrip?.();
    rightGrip?.();
    if (toon && a === "Type") {
      rect(-0.419, -0.46, 0.838, 0.425, 0.035, "#5f717e", 0.023);
      oval(0, -0.25, 0.051, 0.051, paper, 0.009);
      rect(-0.47, -0.044, 0.94, 0.054, 0.013, "#bcc7c2");
    }
    if (toon)
      s.observeInk?.({
        t,
        mood: m,
        angle: rig.nodes.head.rotation,
        ...(business ? { hairTuck:tuck,signatureItem:routine?.item } : {}),stagePose:pose,joints,clip:live?.name,stageTwo:performance,viseme:speech.shape,
        intent, gripErrorPx, reachErrorPx, lids:acting.lids, brows:acting.brows, peak:cue?.peak,
        propContact: propSol ? qaPropContact(propSol, anchors) : null,
        hand: B.lift,
        delta: B.delta,
        gaze: B.gaze,
        mouth: frame && !frame.speaking ? 0 : speech.volume,
      });
    if (s.marks && !(m2d && shock) && !s.subtle && react > 0.1 && (shock || suspicious || tense)) {
      ctx.save();
      ctx.translate(0.499, -1.61);
      ctx.scale(react * side, react);
      ctx.rotate(0.179 * side);
      ctx.font = "900 .328px Arial";
      ctx.lineWidth = 0.056;
      ctx.strokeStyle = dark;
      ctx.fillStyle = gold;
      const symbol = suspicious ? "?" : "!";
      ctx.strokeText(symbol, 0, 0);
      ctx.fillText(symbol, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    if (toon) {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = paperPattern;
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();
    }
    tex.needsUpdate = true;
    rendered={t,u,volume};
  };
}

function grainPattern(ctx) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 128;
  const g = tile.getContext("2d");
  let seed = 123;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4600; i++) {
    g.fillStyle = rand() < 0.5 ? "#240d1130" : "#ffebc331";
    g.fillRect(rand() * 128, rand() * 128, rand() * 2, 1);
  }
  return ctx.createPattern(tile, "repeat");
}
