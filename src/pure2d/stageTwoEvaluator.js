// Canonical actor evaluator v6 (second half).
// One motion authority per MD: intent channels in, final pose out, no double transform.
// Mirrors src/rig/m2d/ik.js solveTwoBone semantics; wire into inkActor cardPose path
// replacing early-return + procedural fallback for certified rigs only.
export function solveTwoBone(root, target, l1, l2, bend = 1) {
  const dx = target.x - root.x, dy = target.y - root.y;
  const dist = Math.max(1e-6, Math.hypot(dx, dy));
  const reach = Math.min(dist, (l1 + l2) * 0.999);
  const ux = dx / dist, uy = dy / dist;
  const end = { x: root.x + ux * reach, y: root.y + uy * reach };
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach)));
  const ang = Math.atan2(end.y - root.y, end.x - root.x) + bend * Math.acos(cosA);
  return { elbow: { x: root.x + l1 * Math.cos(ang), y: root.y + l1 * Math.sin(ang) }, end,
           contactError: Math.hypot(end.x - target.x, end.y - target.y) };
}
// Pose-to-pose comedy envelope: anticipation -> snap -> overshoot -> hold -> settle.
export function beatEnvelope(t, apex = 0.18, hold = 0.55) {
  if (t < apex * 0.6) return -0.35 * (t / (apex * 0.6));            // anticipation dip
  if (t < apex) return -0.35 + 1.6 * ((t - apex * 0.6) / (apex * 0.4)); // snap past 1
  if (t < apex + 0.12) return 1.25 - 0.25 * ((t - apex) / 0.12);     // overshoot settle
  if (t < apex + hold) return 1 + 0.02 * Math.sin(t * 40);           // held tremble
  return Math.max(0, 1 - (t - apex - hold) / 0.3);                   // recover
}
export const CLIPS = { // normalized intents, channel masks, contact windows
  idle:{dur:2.4,mask:['face','head','root']}, shock:{dur:1.1,mask:['face','head','armL','armR','root']},
  angry:{dur:1.4,mask:['face','head','armR']}, laugh:{dur:1.6,mask:['face','head','root']},
  walk:{dur:0.8,mask:['legL','legR','armL','armR','root'],footContact:[0,0.5]},
  run:{dur:0.45,mask:['legL','legR','armL','armR','root'],footContact:[0,0.4]},
  sit:{dur:1.0,mask:['legL','legR','root'],seatContact:true},
  phone:{dur:2.0,mask:['armR','face'],propTarget:'ear'}, drink:{dur:1.6,mask:['armR','face'],propTarget:'mouth'},
  hug:{dur:1.8,mask:['armL','armR','root'],pairContact:'partnerBack'},
  turn:{dur:0.9,mask:['root','head'],views:['front','threequarter','side','back']}, deadpan:{dur:1.2,mask:['face','head']},
  sad:{dur:1.6,mask:['face','head','root']}, happy:{dur:1.2,mask:['face','head','root']},
};
export function evaluateActor(rig, intent, t) {
  const clip = CLIPS[intent.clip] || CLIPS.idle;
  const e = beatEnvelope(Math.min(t, clip.dur));
  const a = rig.anchors, H = rig.height, W = rig.width;
  const pose = { clip: intent.clip, envelope: e, expression: intent.expression || 'neutral',
    viseme: intent.viseme || 'X', gaze: intent.gaze || 0, squash: 1 - 0.06 * e, lean: 0.05 * e };
  const shoulderR = { x: a.shoulder_r[0] * W, y: a.shoulder_r[1] * H };
  const shoulderL = { x: a.shoulder_l[0] * W, y: a.shoulder_l[1] * H };
  if (clip.propTarget === 'ear') pose.armR = solveTwoBone(shoulderR,
    { x: a.ear[0] * W, y: a.ear[1] * H + H * 0.045 }, H * 0.17, H * 0.17, 1);
  if (clip.propTarget === 'mouth') pose.armR = solveTwoBone(shoulderR,
    { x: a.mouth[0] * W + W * 0.085, y: a.mouth[1] * H + H * 0.057 }, H * 0.17, H * 0.17, 1);
  if (intent.clip === 'walk' || intent.clip === 'run') {
    const ph = (t / clip.dur) * Math.PI * 2, hipY = a.hip * H, mx = a.mouth[0] * W;
    pose.legs = [0, Math.PI].map((off, k) => {
      const stride = W * (intent.clip === 'run' ? 0.20 : 0.15);
      const foot = { x: mx + Math.sin(ph + off) * stride,
                     y: H * 0.985 - Math.max(0, Math.cos(ph + off)) * H * 0.05 };
      return solveTwoBone({ x: mx + (k ? W * 0.07 : -W * 0.07), y: hipY }, foot,
        (H - hipY) * 0.52, (H - hipY) * 0.52, -1);
    });
  }
  if (intent.clip === 'hug' && intent.partnerBack) {
    // near arm over partner back (visible hand), far arm occluded behind partner
    pose.armR = solveTwoBone(shoulderR, intent.partnerBack, H * 0.24, H * 0.24, -1);
    pose.armL = solveTwoBone(shoulderL, intent.partnerBack, H * 0.24, H * 0.24, 1);
    pose.occlusion = { armL: 'behindPartner', armR: 'overPartnerBack' };
  }
  if (intent.clip === 'turn') pose.view = intent.view || 'side';
  if (intent.clip === 'sit') pose.seatY = H * 0.80;
  return pose;
}
// Certification gate per MD acceptance: refuse uncertified rigs, never generic fallback.
export function certifyRig(rig) {
  const need = ['head','torso','arm_l','arm_r','leg_l','leg_r','pelvis'];
  const missing = need.filter(p => !rig.layers?.includes(p));
  return { certified: missing.length === 0 && !!rig.sourceHash, missing,
           note: missing.length ? 'unsupported until authored parts exist' : 'ok' };
}
