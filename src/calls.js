// The call is explicit and scoped. Each spoken turn gets an independent snapshot.
const key = (name) => name.trim().toLowerCase();
const equal = (a, b) => key(a) === key(b);
export function callParser() {
  let state, last;
  function reset() {
    state = last = undefined;
  }
  function tag(raw) {
    const [name, ...rest] = raw.split(":");
    const cmd = key(name),
      value = rest.join(":").trim(),
      parts = value.split("|").map((s) => s.trim());
    if (cmd === "call") {
      state = { names: parts, locations: {}, mode: "auto", layout: "auto" };
      last = undefined;
      return true;
    }
    if (!state) return false;
    if (["/call", "hangup", "hang up", "end call"].includes(cmd)) {
      if (last) last.ended = true;
      reset();
      return true;
    }
    const fail = (msg) => {
      state.error = msg;
    };
    if (cmd === "mode" || cmd === "layout") {
      const v = key(value)
        .replace(/ call$/, "")
        .replace("split screen", "split");
      if (
        !(
          cmd === "mode"
            ? ["auto", "audio", "video", "conference"]
            : ["auto", "speaker", "split", "grid"]
        ).includes(v)
      )
        fail("Unknown call " + cmd + " " + value + ".");
      else state[cmd] = v;
    } else if (cmd === "phone filter") {
      if (!/^(on|off)$/i.test(value)) fail("Use phone filter On or Off.");
      state.filter = key(value) === "on";
    } else if (cmd === "location") {
      if (!parts[1]) fail("Use [location: Name | Place | Light].");
      state.locations[key(parts[0])] = parts.slice(1).join(" | ");
    } else if (
      ["join", "leave", "incoming", "accept", "reject", "focus"].includes(cmd)
    ) {
      if (cmd === "focus" && key(value) === "auto") {
        delete state.focus;
        return true;
      }
      const person = value || state.ringing;
      const has = person && state.names.some((n) => equal(n, person));
      if (cmd === "join") {
        if (!person || has) fail("Choose a new participant to join.");
        else state.names = [...state.names, person];
      } else if (!has) fail("Unknown call participant " + (person || "") + ".");
      if (cmd === "focus") {
        state.focus = person;
        return true;
      }
      if (cmd === "leave" && has) {
        state.names = state.names.filter((n) => !equal(n, person));
        if (state.focus && equal(state.focus, person)) delete state.focus;
      }
      if (cmd === "incoming") state.ringing = person;
      if (cmd === "accept" || cmd === "reject") delete state.ringing;
      state.event = { cmd, person };
    } else return false;
    return true;
  }
  function turn() {
    if (!state) return {};
    last = { ...state, locations: { ...state.locations } };
    delete state.event;
    if (last.event?.cmd === "reject") {
      last.ended = true;
      state = undefined;
    }
    return { call: last, groupNames: last.names };
  }
  return { tag, reset, turn };
}
export function callMode(c) {
  return c.mode === "auto"
    ? c.names.length > 2
      ? "conference"
      : "video"
    : c.mode;
}
export function callTitle(c) {
  const mode = callMode(c);
  return (
    mode[0].toUpperCase() +
    mode.slice(1) +
    " call · " +
    c.layout +
    " · " +
    c.names.join(" / ")
  );
}
export function callPanels(call, members, w, h) {
  // Do not reveal an incoming caller's video before the answer.
  const pending =
    call.ringing || (call.event?.cmd === "reject" && call.event.person);
  if (pending && members.length > 1)
    members = members.filter((m) => !equal(m.name, pending));
  const selected =
    members.find((m) => call.focus && equal(call.focus, m.name)) ||
    members.find((m) => m.speaking) ||
    members[0];
  const layout =
    call.layout === "auto"
      ? callMode(call) === "audio"
        ? "speaker"
        : members.length === 2
          ? "split"
          : "grid"
      : call.layout;
  const visible =
    layout === "speaker"
      ? [selected]
      : layout === "split" && members.length > 2
        ? [selected, ...members.filter((m) => m !== selected)]
        : members;
  const portrait = h >= w;
  const n = visible.length;
  const rows =
    layout === "split" && portrait && n === 3
      ? 3
      : n === 1
        ? 1
        : n === 2
          ? portrait
            ? 2
            : 1
          : n === 3 && !portrait
            ? 2
            : n === 5 && portrait
              ? 3
              : 2;
  let i = 0;
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    const count = Math.floor((n - i) / (rows - row));
    for (let j = 0; j < count; j++) {
      const x = Math.round((j * w) / count),
        y = Math.round((row * h) / rows);
      tiles.push({
        member: visible[i++],
        x,
        y,
        w: Math.round(((j + 1) * w) / count) - x,
        h: Math.round(((row + 1) * h) / rows) - y,
      });
    }
  }
  return tiles;
}
// Telephone colour on dialogue only. Never alter the cached takes or clip length.
export function callAudio(pcm, lines, starts, ends, rate = 24000) {
  let out;
  lines.forEach((line, i) => {
    const c = line.call;
    if (!c || line.who === "Narrator" || !(c.filter ?? callMode(c) === "audio"))
      return;
    const a = Math.max(0, Math.round(starts?.[i] * rate)),
      b = Math.min(
        pcm.length,
        Math.round((ends?.[i] ?? starts?.[i + 1]) * rate),
      );
    if (!(a < b)) return;
    out ??= pcm.slice();
    let bass = 0,
      mid = 0;
    const lo = 1 - Math.exp((-2 * Math.PI * 300) / rate),
      hi = 1 - Math.exp((-2 * Math.PI * 3200) / rate);
    for (let k = a; k < b; k++) {
      bass += lo * (pcm[k] - bass);
      mid += hi * (pcm[k] - bass - mid);
      const mix =
        0.85 *
        Math.min(1, (k - a) / (rate * 0.012), (b - 1 - k) / (rate * 0.012));
      out[k] = Math.max(
        -32768,
        Math.min(32767, Math.round(pcm[k] + mix * (mid * 1.16 - pcm[k]))),
      );
    }
  });
  return out || pcm;
}
