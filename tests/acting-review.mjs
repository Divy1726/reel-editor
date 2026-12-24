// Optional local blind comparison of deterministic acting on the same silent beats.
import { chromium } from "playwright-core";
import { writeFile, mkdir } from "node:fs/promises";
import { randomInt } from "node:crypto";
import assert from "node:assert/strict";
const rows = [
  [
    "Boy",
    "Home",
    "Check phone",
    "Nervous",
    "Nothing important.",
    "Dry sarcasm",
  ],
  [
    "Girl",
    "Cafe",
    "Listen",
    "Smirk",
    "You're still studying?",
    "Playful romance",
  ],
  ["Boy", "Beach Party", "Call", "Confused", "And the DJ?", "Suspense"],
  [
    "Girl",
    "Lab",
    "React",
    "Shocked",
    "Without testing it.",
    "Confident explainer",
  ],
  [
    "Boy",
    "Home",
    "Listen",
    "Embarrassed",
    "I miss talking.",
    "Quiet confession",
  ],
  ["Girl", "Park", "Stand", "Happy", "Of course.", "Playful romance"],
  ["Boy", "Cafe", "React", "Deadpan", "What a coincidence.", "Dry sarcasm"],
  ["Girl", "Home", "Check phone", "Suspicious", "Just a message.", "Suspense"],
  [
    "Boy",
    "Lab",
    "Stand",
    "Happy",
    "Start in simulation.",
    "Confident explainer",
  ],
  [
    "Girl",
    "Library",
    "React",
    "Happy",
    "Very modern library.",
    "Punchy comedy",
  ],
];
const folder = ".local/acting-review";
await mkdir(folder, { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const data = [];
try {
  const p = await b.newPage();
  await p.routeWebSocket(/.*/, () => {});
  await p.goto("http://127.0.0.1:5173/");
  for (const [i, row] of rows.entries()) {
    const files = await p.evaluate(
      async ([actor, place, action, mood, text, vibe]) => {
        const { compileStory, directSequence } =
          await import("/src/directorEngine.js");
        const { renderHook } = await import("/src/hookMovie.js");
        const { originals } = await import("/src/characters.js");
        const { verifyMovie } = await import("/src/verifyMovie.js");
        const d = {
          look: "Clay",
          quality: 270,
          ratio: "9:16",
          environments: [],
          wardrobe: {},
          brief: "",
          vibe,
        };
        const plan = {
          lead: actor,
          location: place,
          contact: action === "Call" ? "Phone" : "Solo",
        };
        const who = ["Call", "Listen"].includes(action)
          ? actor === "Boy"
            ? "Girl"
            : "Boy"
          : "Narrator";
        const s = {
          line: 0,
          start: 0,
          end: 1.4,
          actor,
          place,
          action,
          who,
          text,
          mood,
          light: action === "Call" ? "Night" : "Warm",
          lens: "Medium",
          focus: "Performance",
          crowd: "Off",
          offscreen: who !== "Narrator",
          words: text
            .split(" ")
            .map((word, i, a) => ({
              word,
              at: 0.17 + (i * 0.7) / Math.max(1, a.length - 1),
            })),
        };
        const ir = compileStory(d, { lines: [{ text, who }] }, plan);
        const signal = new AbortController().signal,
          files = [];
        for (const shots of [[s], directSequence([s], ir, plan)]) {
          const blob = await renderHook(
            shots,
            { Boy: originals[0], Girl: originals[1] },
            null,
            d,
            signal,
            () => {},
          );
          await verifyMovie(blob, 270, 480, 1.4, 30, null, signal);
          files.push(
            await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            }),
          );
        }
        return files;
      },
      row,
    );
    const side = randomInt(2);
    if (side === 0) files.reverse();
    for (const [j, file] of files.entries())
      await writeFile(
        folder + "/" + i + "-" + j + ".mp4",
        Buffer.from(file.split(",")[1], "base64"),
      );
    data.push({
      line: row[4],
      vibe: row[5],
      side,
      identical: files[0] === files[1],
    });
    console.log(
      "pair",
      i + 1,
      files[0] === files[1] ? "identical" : "different",
    );
  }
} finally {
  await b.close();
}
assert.equal(data.length, 10);
await writeFile(
  folder + "/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ReelForge · Acting review</title>
<style>body{background:#101013;color:#fafafa;font:16px system-ui;margin:3vh auto;text-align:center;max-width:850px}small{color:#ff8979;font-weight:600;letter-spacing:2px}h1{font-size:clamp(18px,3vw,27px);margin:10px}video{width:min(44vw,31vh);border-radius:14px;background:black}button,input{font:inherit;border:1px solid #46464e;background:#222226;color:#fff;padding:11px;border-radius:9px;margin:6px}button:hover{background:#994337;cursor:pointer}input{width:min(85vw,425px)}p{color:#bbb}#cards{display:flex;gap:15px;justify-content:center}pre{white-space:pre-wrap;text-align:left;margin:25px}</style>
<small>REELFORGE &nbsp; / &nbsp; ACTING REVIEW</small>
<section id="compare"><h1 id="line"></h1><p id="count"></p>
<div id="cards"><div><video muted loop playsinline></video><br><button onclick="pick(0)">Prefer A</button></div><div><video muted loop playsinline></video><br><button onclick="pick(1)">Prefer B</button></div></div>
<input id="note" placeholder="What felt natural or distracting?" maxlength="200"><br><button onclick="play()">Replay together</button><button onclick="pick(-1)">Tie</button>
<p>Silent acting study · Same cast, shot and timing. Choose the more believable reaction.</p></section>
<pre id="out"></pre>
<script>const examples=${JSON.stringify(data)},choices=[],vs=[...document.querySelectorAll("video")];let i=0;
function play(){vs.forEach(v=>{v.currentTime=0;v.play()})}
async function show(){const t=examples[i];line.textContent=t.line;document.getElementById("count").textContent=(i+1)+" / 10 · "+t.vibe;await Promise.all(vs.map((v,j)=>new Promise(r=>{v.onloadeddata=r;v.src=i+"-"+j+".mp4"})));play()}
function pick(a){const t=examples[i],result=a<0?"Tie":a===t.side?"Director":"Classic";choices.push({title:t.line,result,reason:note.value});note.value="";i++;if(i<examples.length){show();return}vs.forEach(v=>v.pause());compare.hidden=true;out.textContent="Director preferred in "+choices.filter(x=>x.result==="Director").length+" / 10 pairs.\\n\\n"+choices.map(c=>c.title+" — "+c.result+" "+c.reason).join("\\n");}show()</script></html>`,
);
