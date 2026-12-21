// These actions use a car seat or the front edge of the hood, never a chair.
export const carRules = [
  [
    "Sit on hood",
    /\b(?:(?:sit(?:s|ting)?|sat|perched|sitting down) (?:down )?(?:on|atop) (?:top of )?(?:(?:a|his|her|their|the) )?(?:parked )?(?:car|bonnet|hood)|(?:sit on|on the) (?:car )?(?:hood|bonnet))\b/,
  ],
  [
    "Passenger",
    /\b(?:in (?:the )?passenger (?:seat|side)|rides? shotgun|passenger seat|car passenger)\b/,
  ],
  [
    "Idle car",
    /\b(?:idle car|idling car|car (?:is )?(?:idling|idle)|engine (?:is )?(?:on|running|idling|idle)|idles? (?:at|in|outside)|starts? (?:the |his |her )?(?:car|engine)|stopped at (?:the |a )?(?:light|red light))\b/,
  ],
  [
    "Parked car",
    /\b(?:parked car|car (?:is )?parked|parks? (?:his |her |the )?car|engine off|pulls? over|(?:sits?|sitting|sat|waits?|waiting|seated|stays?) (?:inside|in) (?:a |the |his |her |their )?(?:parked )?car)\b/,
  ],
  [
    "Drive",
    /\b(?:drove|driv(?:ing|es?)(?! (?:[a-z]+ )?(?:crazy|nuts|mad|insane|wild|sales|engagement|traffic))|behind the wheel|at the wheel|pulls? away|speeds? off|cruis(?:ing|es?) (?:on|down|along))\b/,
  ],
];
export const inCar = (a) => carRules.some(([name]) => a === name);
export function carPose(action, time) {
  const drive = action === "Drive",
    idle = action === "Idle car";
  const distance = drive ? 6.5 * time + 0.55 * Math.sin(time * 0.72) : 0;
  const steering = drive
    ? 0.118 * Math.sin(time * 1.42) + 0.043 * Math.sin(time * 3.31)
    : 0;
  const bounce = drive
    ? 0.009 * Math.sin(time * 7.5) + 0.004 * Math.cos(time * 17)
    : idle
      ? 0.0036 * Math.sin(time * 34)
      : 0;
  return { distance, steering, bounce, spin: distance / 0.388 };
}
export function carBeats(raw) {
  const beats = [];
  for (const part of raw
    .toLowerCase()
    .replace(/^\s*(?:@|line\s+)\d+\s*[:|-].*$/gm, "")
    .split(/[\n.;,]|→|->|\bthen\b/)) {
    if (
      /\b(not|no|never|without|avoid|lie|lies|claim\w*|pretend\w*|said|says|mentions?|jokes?|fake|doesn.t|don.t|can.t|won.t)\b/.test(
        part,
      )
    )
      continue;
    const sharedDrive =
      /\b(?:driv\w*|drove|behind the wheel)\b/.test(part) &&
      /\b(?:passenger|shotgun|beside|next to (?:him|her))\b/.test(part);
    const action = sharedDrive
      ? "Drive"
      : carRules.find(([, rule]) => rule.test(part))?.[0];
    if (
      !action ||
      /\b(?:walks?|standing|stands?|beside|outside|next to|by the|past)\b.{0,20}parked car/.test(
        part,
      )
    )
      continue;
    const owner = part.match(/\b(she|girl|woman|he|boy|man)\b/)?.[1];
    beats.push({
      action,
      pair: sharedDrive,
      owner: owner
        ? /she|girl|woman/.test(owner)
          ? "Girl"
          : "Boy"
        : undefined,
    });
  }
  return beats;
}
export function vehicleBeat(s, plan, prior) {
  const sequence = plan.vehicles;
  const authored = sequence?.length
    ? sequence[
        Math.min(
          sequence.length - 1,
          Math.floor(
            (s.line * sequence.length) / Math.max(1, plan.lastHook + 1),
          ),
        )
      ]
    : null;
  const applies =
    authored &&
    ((authored.pair && !s.hidden) || (authored.owner || plan.lead) === s.actor);
  const carry =
    prior &&
    prior.actor === s.actor &&
    !s.context.act &&
    !s.reveal &&
    inCar(prior.action) &&
    prior.context.place === s.context.place;
  const action = inCar(s.context.act)
    ? s.context.act
    : applies
      ? authored.action
      : carry
        ? prior.action
        : null;
  if (
    !action ||
    (s.context.act &&
      ["Enter car", "Exit car", "Walk", "Run", "Get up"].includes(
        s.context.act,
      ))
  )
    return;
  if (authored?.pair && !s.hidden && action === "Drive") {
    s.actor = "Both";
    s.driver = authored.owner || plan.lead;
    s.context.remote = false;
  }
  s.action = action;
  s.focus = "Performance";
  s.sound = "None";
  s.family = false;
  s.context.posture = "Sit";
  if (!plan.forced) s.place = carSet(action, s.place);
  if (!prior || prior.action !== action || action === "Sit on hood")
    s.lens = "Wide";
  else if (s.lens === "Reveal") s.lens = "Medium";
}
export function carSet(action, place) {
  return [
    "Parking",
    "Street",
    "Highway",
    "Car Interior",
    "Downtown",
    "Bridge",
  ].includes(place)
    ? place
    : action === "Drive"
      ? "Highway"
      : "Parking";
}
