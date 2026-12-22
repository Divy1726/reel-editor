// Run with node ai/train-brief.mjs [local-labeled-examples.json].
// Optional array of {task:"intent"|"mood", label, text}. No personal
// recordings, prompts or script lines are collected by the app.
import fs from "node:fs";
import { features, classify } from "../src/briefFeatures.js";
const intent = {
  real: "actually at *|really at *|in reality she is at *|his true location is *|real place *|actual setting *|in fact at *|filming in *|physically in *|located at *|currently in *|is at *|is in *|is sitting inside *|stands beside *|stays at *|secretly in *|the truth is she is in *|hanging out at *|on location at *|based at *|is seated in *|remains in *|still in *|is really inside *|is having dinner in *|keep her at *|scene set in *|show him at *|we find him in *|waiting in *|is outside *|standing at *|main set *|the actual scene is at *|camera finds her at *|he is filmed on location inside *|she waits by *|we see him standing at *|their true whereabouts are *|current surroundings are *|her location is *|she is calling from *|he calls from *|she is on the phone in *|the woman sits in *|the man is at *|her apartment is *",
  claim:
    "he claims he is in *|pretends to be in *|cover story *|she lies about being at *|excuse is *|he tells her he is at *|says he is in *|she said she was at *|allegedly at *|lie about *|fake alibi *|makes up an excuse about *|a joke about *|sarcasm about *|imagines a *|joking about *|just a metaphor for *|a story about *|mentions *|dreams about *|a bluff about *|insists he is in *|description of * is ironic|the dialogue references *|a sarcastic reference to *|lying about *|only in his imagination at *|a verbal reference to *|is supposedly at *|fabricated story *|only talks about *|is pretending to be at *|his story about working in *|he lied to her about *|he reports he is inside *|she invents a tale about *|an imaginary visit to *|she calls it *|it is a joke about the *|where he says he works is *|just an excuse about *|she pretends she went to *|the alibi was that he was at *|her alibi places her in *|the alibi is that they are really at *|an alibi involving *|the line about * is sarcasm|she only mentions * in dialogue|is supposedly sitting at *|a decoy *",
  avoid:
    "not in *|not actually at *|not a *|is never at *|never show *|avoid the *|no *|exclude *|do not show *|do not take her to *|don't show *|don't cut to *|don't put him at *|never move him to *|without *|is not at *|must not appear at *|keep away from *|no shots of *|stay out of *|keep him out of *|never film in *|do not switch to *|no scenes in *|not inside *|skip *|never seen at *|off limits *|isn't at *|not really in *|never aim the camera at *|avoid filming in *|he should not be on camera at *|avoid showing * on camera|camera should never show *|do not reveal * yet|never show the scene in *|stay away from *|never put her inside *|no visible *|stop showing *|without a shot of *|never cut to a shot of *|do not use *",
  direction:
    "cut after this line|when she speaks stay on his face|she is off camera|show a close shot|wide view of *|slow push in|only her voice|start with an establishing shot|reveal on the line|final shot is a graphic|show the logo|soft music under the call|hold his expression|finish with a map of *|funny and warm|excited at first|in the background of *|when the song ends|crowd in the distance|costume and props|camera faces the sea|lighting and atmosphere|remain silent until the reveal|use only white text|hidden until the end|style of the joke|a joke lands here|the mood gets darker|voice on the phone|laughing friends|quiet sound effects|then transition|stay on her reaction|keep him out of sight|keep the other person off screen|she is off screen|he remains off camera|keep her voice off camera|let the voice be heard first|cut on the next cue|extreme close on her eyes|pull back to a wide shot|last frame|scene change|the story is a comedy",
};
const mood = {
  Happy:
    "happy|joyful|relaxed|carefree|joy|confident|smiling|beaming|delighted|content|cheerful|excited|grinning|bright|sunny|pleased|thrilled|playful smile|delighted grin|upbeat|joyfully|proud|glad|joyous|cheery|satisfied",
  Smirk:
    "amused|smirking|smirk|teasing|flirty|sly|mischievous|mocking|flirting|cheeky|playfully toxic|tease|knowing grin|wry|knowing smile|sassy|smug|taunting|coquettish|witty|playful|playfully|toxic|mockingly|cheekily|wink",
  Confused:
    "confused|puzzled|bewildered|uncertain|lost|unsure|curious|perplexed|baffled|confusion|disoriented|questioning|doubtful|surprised|does not understand",
  Nervous:
    "nervous|anxious|panicking|uneasy|defensive|scared|worried|panicked|stressed|tense|anxiety|afraid|awkward|hesitant|restless|shaky|panics",
  Shocked:
    "shocked|stunned|horrified|frozen|speechless|caught|terrified|startled|stares blankly|mortified|exposed|freezes|dumbstruck|shaken|horrified silence",
  Deadpan:
    "deadpan|flat|dry|expressionless|unimpressed|blank|emotionless|stoic|serious|straight faced|unmoved|cold",
  Sad: "sad|hurt|sobbing|crying|miserable|lonely|unhappy|heartbroken|tearful|disappointed|deflated|upset|dejected|gloomy",
  Angry:
    "angry|mad|furious|rage|shouting|irritated|annoyed|enraged|yelling|frustrated|arguing|seething|outraged|fuming",
  Sarcastic:
    "sarcastic|sarcasm|ironic|sarcastically|dry wit|mock sincerity|irony|dripping with sarcasm|dry sarcasm|wryly|ironic tone|tongue in cheek|backhanded|biting humor|dryly amused",
  Suspicious:
    "skeptical|sceptical|suspicious|dubious|distrustful|suspicion|questioning look|unconvinced|disbelieving|mistrustful|squinting|detective|wary|accusing|side eye",
  Embarrassed:
    "embarrassed|ashamed|sheepish|bashful|blushing|guilty|embarrassment|shy|apologetic|regretful|self conscious|awkward smile|flustered|humiliated|sorry",
  Laughing:
    "laughing|giggling|laughs|chuckling|chuckles|cracking up|hysterical|laughter|amused laugh|laughing out loud|burst of laughter|giggles|chuckled|laugh|hilarious",
  Calm: "calm|neutral|soft|quiet|soft spoken|gentle|softly|gently|peaceful|composed|casual|natural|serene|reflective|thoughtful",
};
// Role-neutral production notes. Keep positive and negative examples paired
// across venues so a location name alone cannot dictate what is on screen.
const staging = {
  real: "fixed location *|permanent set *|always in *|always at *|location always *|the location remains *|single setting *|stay in * throughout|never leaves *|remains on location in *|place the speaker inside *|show only the listener in *|this scene takes place at *|actual surroundings *|the real backdrop is *|she sits in * with relatives|still at * on the call|inside * when we finally see him|base location *|in * the entire time|every scene takes place in *|camera stays at *|real set is *|is physically standing near *|the opening location is *|the location stays the same in *|we cut back to *|her current setting is *|keep the shot in *",
  claim:
    "just a line about *|they joke about being in *|the supposed location is *|the false location is *|the location is a lie about *|sarcastically calls this *|his description of * is fictional|does not mean it when he says *|only mentions * in the conversation|dialogue only mentions *|the reference to * is only a joke|speaks about *|names * in the dialogue|mentions * over the phone|named in dialogue *|he is joking when he calls it *|says * on the phone|the claim is *|he pretends this is *|she jokes about *|the words refer to *|untrue excuse about *|* is only mentioned|telling a story about *|a location mentioned in speech *|talks about being inside *|the speaker is lying about *",
  avoid:
    "never render *|never show her at *|never show him inside *|do not put the speaker in *|do not cut back to *|no cutaway to *|not at *|do not display *|never display the *|no location change to *|no views of *|not visible in *|no glimpse of *|not a single shot of *|not on screen at *|the forbidden location is *|keep * out of the shot|leave * out of frame|keep * hidden until later|skip any view of *|no footage of *|* must stay unseen|do not reveal * on camera|never let us see *|* should never be visible|we must never see *|avoid showing the location *|do not switch locations to *|do not render *",
  direction:
    "voice only|heard on speaker only|stay on the listener|only in the audio|first appears after the pause|show her for the first time|voice over the phone|show his expression|keep the call going|keep the receiver at his ear|hold silence then reveal|start wide then move in|listens while the other speaks|no character swap|remain on the current speaker|match the camera to the dialogue|establishing angle|changes in expression|medium shot|no background crowd|open on a wide shot of *|a reaction shot|lock the camera on him|audio only until the twist|the caller remains hidden|the speaker is not visible|silent listener|no one else is visible|cut to black type|show the title alone",
};
// Short, composable performance directions from a shot list. Keep
// narrative place claims distinct from physical blocking.
staging.real +=
  "|remains in * all night|stays in * during the scene|stays inside * until morning|standing in * throughout|the setting stays at *|the setting remains outside *|a fixed backdrop of *|remains at * throughout the call|set this conversation in *";
staging.avoid +=
  "|shots of * are forbidden|* is forbidden on camera|keep the camera away from *|never frame the *|the set must exclude *";
const performances = {
  Happy:
    "confident corporate|confident and composed|radiating confidence|smiles brightly|easy smile|broad grin|bright confident smile|at ease|full of confidence|grins happily|feels great|big smile|enjoying the moment|beams with joy",
  Smirk:
    "cheeky grin|a sly half smile|holding back a smile|stifling a grin|one corner of the mouth lifts|quietly amused|playful grin|suppresses a laugh|mischievous little smile|crooked smile|smiles to herself|a hint of a grin|smirks",
  Confused:
    "confused look|unclear what is happening|struggling to understand|did not get it|does not get it|has no idea|cannot follow|wait what|doesnt understand|not sure what to say|trying to make sense of it|looks lost|tilts their head in confusion",
  Nervous:
    "panicked|defensive|fast excuses|his eyes keep darting|swallows hard|swallows nervously|strained confidence|trying to bluff|smile falters|fake confidence|a forced laugh|he stammers|pleading for time|panic|starting to panic|trying to hide panic|fake smile|forcing a smile|strained smile|a forced smile|nervous grin|showing nerves|getting jumpy|visibly sweating|voice trembles|smile fading|smile starts to fade|fidgets|eyes dart around|fearful|pleading|begging",
  Shocked:
    "stunned|fully caught|stops dead in shock|his smile dies|smile disappears|turns pale|frozen with fear|eyes go wide|goes rigid|freezes in his tracks|moment of realization|speechless|shocked into silence|in disbelief|eyes wide in shock|freezes in place|stops smiling|smile gone|caught out|caught red handed|caught off guard|taken by surprise|no smile left|frozen in shock|face goes blank|stares in disbelief|jaw drops|goes completely still",
  Deadpan:
    "no change in expression|delivers flatly|stone faced|without a smile|unblinking stare|blank expression|emotionless face",
  Sad: "on the verge of tears|close to tears|holds back tears|looks down sadly|misses home|tears well up",
  Angry:
    "loses patience|yelling in anger|raises voice in anger|grits teeth|glares|seething",
  Sarcastic:
    "dry sarcasm|biting sarcasm|understated sarcasm|sarcastic storytelling|dry delivery|feigned surprise|ironic smile|says the opposite|mock amazement|mock admiration|biting irony|sarcastic grin|dry joke",
  Suspicious:
    "one brow raised|does not believe it|narrowed eyes|suspicious look|a doubtful glance|hard to believe",
  Embarrassed:
    "red faced|blushes|face turning red|looks away in shame|caught blushing|sheepish grin",
  Laughing:
    "breaks into laughter|laughs loudly|laughs out loud|starts to giggle|laughing hard|in stitches",
  Calm: "soft spoken|hushed tone|quiet control|calm and controlled|a whisper|soft storytelling|even tone|keeps cool|breathes slowly|fully at ease|gentle voice|no rush|matter of fact",
};
for (const [groups, more] of [
  [intent, staging],
  [mood, performances],
]) {
  for (const [label, phrases] of Object.entries(more))
    groups[label] += "|" + phrases;
}
const extra = process.argv[2]
  ? JSON.parse(fs.readFileSync(process.argv[2], "utf8"))
  : [];
let seed = 5571;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const output = {};
for (const [task, groups] of Object.entries({ intent, mood })) {
  const labels = Object.keys(groups);
  const samples = [];
  for (const [label, batch] of Object.entries(groups)) {
    const frames =
      task === "intent"
        ? ["*", "she *", "he *", "they *"]
        : [
            "*",
            "a little *",
            "looks *",
            "she feels *",
            "then *",
            "he becomes *",
          ];
    for (const example of batch.split("|"))
      for (const [i, frame] of frames.entries()) {
        const text = frame.replace(
          "*",
          example.replace("*", ["cafe", "cinema", "airport", "park"][i]),
        );
        samples.push({ label, text });
      }
  }
  for (const row of extra.filter((r) => r.task === task)) {
    if (!labels.includes(row.label) || !row.text)
      throw Error("Invalid example for " + task);
    samples.push(row);
  }
  const words = Object.create(null);
  const vector = () => labels.map(() => 0);
  const bias = vector();
  const rows = samples.map(({ label, text }) => ({
    target: labels.indexOf(label),
    weights: [
      bias,
      ...features(text).map((token) => (words[token] ??= vector())),
    ],
  }));
  for (let epoch = 0; epoch < 60; epoch++) {
    for (let i = rows.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    for (const { target, weights } of rows) {
      const scores = labels.map((_, i) =>
        Math.exp(weights.reduce((sum, w) => sum + w[i], 0)),
      );
      const sum = scores.reduce((a, b) => a + b, 0);
      for (const w of weights)
        for (let i = 0; i < labels.length; i++)
          w[i] +=
            0.12 * (Number(i === target) - scores[i] / sum - 0.001 * w[i]);
    }
  }
  const pack = (w) => w.map((v) => Math.round(v * 100));
  output[task] = {
    labels,
    bias: pack(bias),
    words: Object.fromEntries(
      Object.entries(words).map(([k, w]) => [k, pack(w)]),
    ),
  };
  const correct = samples.filter(
    (s) => classify(output[task], s.text).label === s.label,
  ).length;
  console.log(task, samples.length, "training examples,", correct, "fitted");
}
fs.writeFileSync(
  new URL("../src/briefWeights.json", import.meta.url),
  JSON.stringify(output) + "\n",
);
