// Lip sync: Rhubarb mouth cues A-H/X -> continuous mouth parameters.
// Never a hard swap: closures snap in 30-40ms, openings ease over 60-90ms,
// transitions start 40-60ms BEFORE the cue (anticipatory coarticulation),
// and rounding pre-shapes toward an upcoming rounded viseme.
import { clamp, lerp, smoothstep, blendParams } from './math.js';

/**
 * Continuous parameters per Rhubarb shape. All 0..1 except corner (-1 frown..1 smile).
 * jaw: opening, width: horizontal stretch, rounding: lip pucker,
 * teeth: teeth visible, tongue: tongue visible, lipPress: lips pressed shut.
 */
export const VISEMES = Object.freeze({
  A: { jaw: 0.00, width: 0.45, rounding: 0.05, teeth: 0.0, tongue: 0.0, lipPress: 1.0, corner: 0.0 }, // M B P — closed
  B: { jaw: 0.12, width: 0.72, rounding: 0.00, teeth: 0.9, tongue: 0.0, lipPress: 0.1, corner: 0.1 }, // teeth clenched: K S T etc.
  C: { jaw: 0.42, width: 0.78, rounding: 0.05, teeth: 0.45, tongue: 0.25, lipPress: 0.0, corner: 0.15 }, // EH AE
  D: { jaw: 1.00, width: 0.62, rounding: 0.10, teeth: 0.25, tongue: 0.55, lipPress: 0.0, corner: 0.0 }, // AA — wide open
  E: { jaw: 0.55, width: 0.38, rounding: 0.75, teeth: 0.1, tongue: 0.2, lipPress: 0.0, corner: -0.05 }, // OH
  F: { jaw: 0.22, width: 0.22, rounding: 1.00, teeth: 0.0, tongue: 0.0, lipPress: 0.25, corner: 0.0 }, // OO UW W — puckered
  G: { jaw: 0.18, width: 0.66, rounding: 0.0, teeth: 0.95, tongue: 0.0, lipPress: 0.35, corner: 0.0 }, // F V — teeth on lower lip
  H: { jaw: 0.38, width: 0.6, rounding: 0.05, teeth: 0.35, tongue: 0.9, lipPress: 0.0, corner: 0.1 }, // L — tongue up
  X: { jaw: 0.04, width: 0.5, rounding: 0.05, teeth: 0.05, tongue: 0.0, lipPress: 0.55, corner: 0.05 }, // rest / idle
});

/** Extra expressive shapes beyond Rhubarb, blended on top by mood/accents. */
export const MOUTH_EXPRESSIONS = Object.freeze({
  rest: VISEMES.X,
  grin: { jaw: 0.35, width: 1.0, rounding: 0, teeth: 1, tongue: 0.1, lipPress: 0, corner: 1 },
  shout: { jaw: 1, width: 0.85, rounding: 0.15, teeth: 0.6, tongue: 0.7, lipPress: 0, corner: -0.2 },
  smirk: { jaw: 0.08, width: 0.7, rounding: 0, teeth: 0.3, tongue: 0, lipPress: 0.4, corner: 0.7 },
  pout: { jaw: 0.1, width: 0.3, rounding: 0.85, teeth: 0, tongue: 0, lipPress: 0.5, corner: -0.4 },
  wobble: { jaw: 0.15, width: 0.65, rounding: 0.1, teeth: 0.2, tongue: 0, lipPress: 0.3, corner: -0.8 },
  frown: { jaw: 0.05, width: 0.55, rounding: 0.05, teeth: 0.1, tongue: 0, lipPress: 0.6, corner: -1 },
});

const PHONEME_TO_VISEME = {
  M: 'A', B: 'A', P: 'A',
  F: 'G', V: 'G',
  TH: 'B', DH: 'B', S: 'B', Z: 'B', SH: 'B', ZH: 'B', CH: 'B', JH: 'B',
  T: 'B', D: 'B', K: 'B', G: 'B', N: 'B', NG: 'B', R: 'B', Y: 'B',
  L: 'H',
  AA: 'D', AO: 'D', AH: 'D',
  EH: 'C', AE: 'C', ER: 'C', IH: 'C', IY: 'B', EY: 'C', AY: 'C', AW: 'D',
  OW: 'E', OY: 'E',
  UW: 'F', UH: 'F', W: 'F',
  HH: 'C', SIL: 'X', SP: 'X',
};
export const phonemeToViseme = (phoneme) =>
  PHONEME_TO_VISEME[String(phoneme).toUpperCase().replace(/[0-9]/g, '')] ?? 'C';

/** Is this viseme a lip closure (snap fast) vs an opening (ease slower)? */
export const isClosure = (v) => v === 'A' || v === 'X' || (VISEMES[v]?.lipPress ?? 0) >= 0.9;

export const LIP_SYNC_DEFAULTS = Object.freeze({
  leadMs: 50,          // mouth starts 40-60ms before the audio cue
  closureMs: 35,       // closures snap in 30-40ms
  openMs: 75,          // openings ease over 60-90ms
  otherMs: 55,         // everything else
  coarticulationMs: 90, // pre-rounding window before a rounded viseme
  amplitudeGain: 0.25, // audio envelope modulates jaw by ±25%
  // Two-channel refinement: lips are faster than the jaw. Lip shapes
  // (rounding/width/press/corner) pre-shape and snap; the jaw (opening,
  // teeth, tongue) carries the slower vowel body.
  lipChannelRatio: 0.6,  // lip channel time = jaw channel time * ratio
  lipMinMs: 22,
  roundingSpreadMs: 160, // rounding (F) spreads further back than closure
  undershootMs: 120,     // cues shorter than this never fully reach target
});

/**
 * Viseme dominance (coarticulation strength): how strongly a shape pulls
 * neighbouring shapes toward itself, and over what window. Rounding and
 * closures dominate; neutral vowels yield. Dominance-style blending
 * (after Cohen & Massaro): each cue's influence decays with distance.
 */
export const VISEME_DOMINANCE = Object.freeze({
  A: { strength: 1.0, windowMs: 90 },   // closure: absolute, short range
  B: { strength: 0.55, windowMs: 70 },
  C: { strength: 0.45, windowMs: 80 },
  D: { strength: 0.7, windowMs: 100 },  // wide open pulls neighbours open
  E: { strength: 0.8, windowMs: 130 },  // rounding spreads
  F: { strength: 0.95, windowMs: 170 }, // pucker spreads furthest
  G: { strength: 0.65, windowMs: 80 },
  H: { strength: 0.5, windowMs: 75 },
  X: { strength: 0.3, windowMs: 120 },  // rest gently attracts pauses
});

/**
 * Context-dependent coarticulation adjustments for a prev/cur/next triple.
 * Returns adjusted params (new object). Rules from speech production:
 *  - B (clenched) between open vowels opens up (intervocalic lenition)
 *  - D before a rounded viseme narrows + pre-rounds; before closure, jaw
 *    starts closing early (anticipatory closing)
 *  - C/E after F keep residual rounding (carryover / perseveration)
 *  - G/H before a vowel relax lipPress/tongue toward the vowel
 *  - Any shape before A pre-presses lips; after A, release overshoots jaw
 */
export function coarticulateParams(prev, cur, next, params, phase = 0.5) {
  const out = { ...params };
  const P = VISEMES[prev], N = VISEMES[next];
  if (cur === 'B' && P && N && P.jaw > 0.35 && N.jaw > 0.35) {
    out.jaw = clamp(out.jaw + 0.14 * Math.sin(clamp(phase) * Math.PI));
    out.teeth = clamp(out.teeth - 0.15);
  }
  if (N && N.rounding > 0.6 && cur !== 'F') {
    const k = clamp(phase) * 0.5 * (VISEME_DOMINANCE[next]?.strength ?? 0.5);
    out.rounding = lerp(out.rounding, N.rounding, k);
    out.width = lerp(out.width, N.width, k * 0.7);
  }
  if (next === 'A' && cur !== 'A') {
    out.jaw = clamp(out.jaw * (1 - clamp(phase) * 0.35));
    out.lipPress = lerp(out.lipPress, 1, clamp(phase) * 0.45);
  }
  if (prev === 'F' && (cur === 'C' || cur === 'E' || cur === 'D')) {
    out.rounding = clamp(out.rounding + 0.22 * (1 - clamp(phase)));
    out.width = clamp(out.width - 0.08 * (1 - clamp(phase)));
  }
  if (prev === 'A' && (cur === 'D' || cur === 'C')) {
    out.jaw = clamp(out.jaw * (1 + 0.12 * Math.sin(clamp(phase) * Math.PI))); // release pop
  }
  if ((cur === 'G' || cur === 'H') && N && N.jaw > 0.35) {
    out.lipPress = clamp(out.lipPress * (1 - clamp(phase) * 0.5));
    out.jaw = clamp(out.jaw + clamp(phase) * 0.08);
  }
  return out;
}

/** Split mouth params into jaw channel (slow) + lip channel (fast). */
export function mouthChannels(params, { jawMs = 55, lipMs = 33 } = {}) {
  return {
    jawChannel: { jaw: params.jaw, teeth: params.teeth, tongue: params.tongue, rateMs: jawMs },
    lipChannel: {
      width: params.width, rounding: params.rounding,
      lipPress: params.lipPress, corner: params.corner, rateMs: lipMs,
    },
  };
}

function transitionMs(from, to, opts) {
  if (isClosure(to)) return opts.closureMs;
  if ((VISEMES[to]?.jaw ?? 0) > (VISEMES[from]?.jaw ?? 0) + 0.08) return opts.openMs;
  return opts.otherMs;
}

/**
 * A Rhubarb cue track: [{start, end, value}] in seconds (Rhubarb JSON shape).
 * sample(t) returns continuous mouth params at time t.
 */
export class MouthTimeline {
  constructor(cues = [], options = {}) {
    this.opts = { ...LIP_SYNC_DEFAULTS, ...options };
    this.cues = [...cues]
      .map((c) => ({ start: c.start, end: c.end ?? c.start + 0.08, value: VISEMES[c.value] ? c.value : 'X' }))
      .sort((a, b) => a.start - b.start);
  }
  static fromRhubarb(json, options) {
    const cues = Array.isArray(json) ? json : json.mouthCues;
    if (!Array.isArray(cues)) throw new Error('MouthTimeline.fromRhubarb: expected {mouthCues:[...]} or an array');
    return new MouthTimeline(cues, options);
  }
  get duration() { return this.cues.length ? this.cues[this.cues.length - 1].end : 0; }

  sample(t, { amplitude = null } = {}) {
    const lead = this.opts.leadMs / 1000;
    const tt = t + lead; // mouth leads the voice
    let idx = -1;
    for (let i = 0; i < this.cues.length; i++) if (this.cues[i].start <= tt) idx = i;
    const cur = idx >= 0 ? this.cues[idx] : null;
    const prev = idx > 0 ? this.cues[idx - 1] : null;
    const next = this.cues[idx + 1] ?? null;

    const next2 = this.cues[idx + 2] ?? null;
    let params, viseme, phase = 0, undershoot = 1;
    if (!cur || tt > cur.end + 0.25) {
      // Pause / before first cue: settle to rest shape.
      viseme = 'X';
      const from = cur ? VISEMES[cur.value] : VISEMES.X;
      const k = cur ? smoothstep((tt - cur.end) / 0.18) : 1;
      params = blendParams(from, VISEMES.X, k);
      phase = k;
    } else {
      viseme = cur.value;
      phase = clamp((tt - cur.start) / Math.max(0.01, cur.end - cur.start));
      const dur = transitionMs(prev?.value ?? 'X', cur.value, this.opts) / 1000;
      const k = smoothstep((tt - cur.start) / dur);
      params = blendParams(VISEMES[prev?.value ?? 'X'], VISEMES[cur.value], k);
      // Undershoot: very short cues (fast speech) never reach full target;
      // the mouth is pulled back toward the previous shape. Closures exempt.
      const cueMs = (cur.end - cur.start) * 1000;
      if (!isClosure(cur.value) && cueMs < this.opts.undershootMs) {
        undershoot = clamp(0.55 + 0.45 * (cueMs / this.opts.undershootMs), 0.55, 1);
        params = blendParams(VISEMES[prev?.value ?? 'X'], params, undershoot);
      }
      // Context-dependent shaping from the prev/cur/next triple.
      params = coarticulateParams(prev?.value ?? 'X', cur.value, next?.value ?? null, params, phase);
    }

    // Coarticulation: pre-round toward an upcoming rounded viseme (E/F),
    // and pre-close toward an upcoming closure, before it officially starts.
    // Rounding spreads over the longer dominance window, even two cues out.
    const spreadFrom = (cue) => {
      if (!cue || cue.start <= tt) return;
      const window = Math.max(this.opts.coarticulationMs, VISEME_DOMINANCE[cue.value]?.windowMs ?? 0,
        VISEMES[cue.value].rounding > 0.6 ? this.opts.roundingSpreadMs : 0) / 1000;
      if (cue.start - tt >= window) return;
      const k = 1 - (cue.start - tt) / window;
      const target = VISEMES[cue.value];
      const strength = VISEME_DOMINANCE[cue.value]?.strength ?? 0.5;
      if (target.rounding > params.rounding) {
        params.rounding = lerp(params.rounding, target.rounding, k * 0.45 * strength);
        params.width = lerp(params.width, target.width, k * 0.35 * strength);
      }
      if (isClosure(cue.value)) params.lipPress = lerp(params.lipPress, target.lipPress, k * 0.3 * strength);
    };
    spreadFrom(next);
    if (next2 && VISEMES[next2.value].rounding > 0.6) spreadFrom(next2);

    // Amplitude envelope modulates jaw ±gain; it never drives the mouth alone.
    if (amplitude != null && viseme !== 'A') {
      params.jaw = clamp(params.jaw * (1 + (clamp(amplitude) - 0.5) * 2 * this.opts.amplitudeGain));
    }
    const jawMs = transitionMs(prev?.value ?? 'X', viseme, this.opts);
    const lipMs = Math.max(this.opts.lipMinMs, jawMs * this.opts.lipChannelRatio);
    return {
      ...params, viseme,
      ...mouthChannels(params, { jawMs, lipMs }),
      coarticulation: {
        prev: prev?.value ?? null, cur: viseme, next: next?.value ?? null,
        phase, undershoot,
      },
    };
  }
}

/**
 * Live mouth for streaming viseme input (no timeline): approaches the target
 * shape with closure-snap / open-ease rates, so swaps never pop.
 */
export class MouthController {
  constructor(options = {}) {
    this.opts = { ...LIP_SYNC_DEFAULTS, ...options };
    this.params = { ...VISEMES.X };
    this.viseme = 'X';
    this.prevViseme = 'X';
    this.nextViseme = null; // known upcoming shape: lips pre-shape toward it
    this.expression = null; // {name, weight}
  }
  setViseme(v, { next = undefined } = {}) {
    if (VISEMES[v] && v !== this.viseme) { this.prevViseme = this.viseme; this.viseme = v; }
    if (next !== undefined) this.nextViseme = VISEMES[next] ? next : null;
    return this;
  }
  /** Declare context for coarticulation (streaming lookahead). */
  setContext({ prev = null, next = null } = {}) {
    if (prev && VISEMES[prev]) this.prevViseme = prev;
    this.nextViseme = next && VISEMES[next] ? next : null;
    return this;
  }
  setExpression(name, weight = 0.5) { this.expression = name ? { name, weight: clamp(weight) } : null; }
  step(dt, { amplitude = null } = {}) {
    let target = { ...VISEMES[this.viseme] };
    if (this.expression && MOUTH_EXPRESSIONS[this.expression.name]) {
      target = blendParams(target, MOUTH_EXPRESSIONS[this.expression.name], this.expression.weight);
    }
    // Context shaping + lip pre-shaping toward a known next viseme.
    target = coarticulateParams(this.prevViseme, this.viseme, this.nextViseme, target, 0.6);
    if (this.nextViseme && VISEMES[this.nextViseme].rounding > target.rounding) {
      const s = VISEME_DOMINANCE[this.nextViseme].strength;
      target.rounding = lerp(target.rounding, VISEMES[this.nextViseme].rounding, 0.3 * s);
      target.width = lerp(target.width, VISEMES[this.nextViseme].width, 0.2 * s);
    }
    const jawMs = isClosure(this.viseme) && !this.expression ? this.opts.closureMs
      : target.jaw > this.params.jaw + 0.08 ? this.opts.openMs : this.opts.otherMs;
    const lipMs = Math.max(this.opts.lipMinMs, jawMs * this.opts.lipChannelRatio);
    // Two channels: jaw/teeth/tongue slow, lips fast. Each is an
    // exponential approach reaching ~95% in its channel time.
    const kJaw = 1 - Math.exp(-(3 / (jawMs / 1000)) * Math.max(0, dt));
    const kLip = 1 - Math.exp(-(3 / (lipMs / 1000)) * Math.max(0, dt));
    for (const key of ['jaw', 'teeth', 'tongue']) this.params[key] = lerp(this.params[key], target[key], kJaw);
    for (const key of ['width', 'rounding', 'lipPress', 'corner']) this.params[key] = lerp(this.params[key], target[key], kLip);
    const out = {
      ...this.params, viseme: this.viseme,
      ...mouthChannels(this.params, { jawMs, lipMs }),
      coarticulation: { prev: this.prevViseme, cur: this.viseme, next: this.nextViseme },
    };
    if (amplitude != null && this.viseme !== 'A') {
      out.jaw = clamp(out.jaw * (1 + (clamp(amplitude) - 0.5) * 2 * this.opts.amplitudeGain));
      out.jawChannel = { ...out.jawChannel, jaw: out.jaw };
    }
    return out;
  }
}
