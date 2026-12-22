import { intentOf, expressionOf } from "../src/briefReader.js";
const holdout = {
  real: [
    "The commuter is physically inside a tram",
    "His current position is a ferry terminal",
    "She stays in the greenhouse for the whole call",
    "His actual backdrop is a runway",
    "The setting remains a vineyard for every shot",
  ],
  claim: [
    "Only the dialogue places her in a motel",
    "Her invented excuse is working at the bank",
    "The waiter jokes that this is the library",
    "This location is only mentioned in the conversation",
    "The supermarket is what he tells his boss",
  ],
  avoid: [
    "Don't ever cut to the hospital",
    "We should never see the guest room",
    "A shot of the courthouse is forbidden",
    "Keep the office out of frame",
    "He must not be seen in that building",
  ],
  direction: [
    "Only her audio comes through the telephone",
    "Lock the lens on the caller",
    "His voice should stay off camera",
    "Zoom to her reaction as he speaks",
    "Open on the group in a wide shot",
  ],
  Nervous: ["barely hiding the panic", "tries to smile through the nerves"],
  Shocked: ["stops dead with a blank stare", "completely taken aback"],
  Smirk: ["fighting back a grin", "the corner of her mouth curls up"],
  Confused: ["doesn't quite follow", "has no idea what happened"],
  Sarcastic: ["a dry ironic remark", "a trace of mock surprise"],
};
function evaluate() {
  let n = 0,
    m = 0;
  for (const [label, qs] of Object.entries(holdout))
    for (const q of qs) {
      const pred = (
        ["real", "claim", "avoid", "direction"].includes(label)
          ? intentOf
          : expressionOf
      )(q);
      n++;
      if (pred.label === label) m++;
      else console.log(label, "->", pred.label, q);
    }
  console.log("Correct predictions:", m, "of", n);
}
evaluate();
