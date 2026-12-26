import { browser, page, errors } from "./browser.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import os from "node:os";
const portrait=process.env.PORTRAIT;
const actingDemo=!!portrait||!!process.env.ACTING_DEMO;
const root = actingDemo ? ".local/acting/" : ".local/audit/",
  name = process.env.BASE ? "before" : "after",
  path = (process.env.PROOF_DIR || root) + name;
try {
  const lines = Array.from({ length: portrait && portrait!=="pair"?6:actingDemo ? 12 : 6 }, (_, i) => {
    if(portrait==="rachel") i=[1,3,4,6,8,10][i];
    if(portrait==="brian") i=[0,2,5,7,9,11][i];
    const get = (ext) => readFileSync(root + i + "." + ext);
    return {
      text: get("txt").toString().trim(),
      wav: get("wav").toString("base64"),
      cues: JSON.parse(get("json")).mouthCues.map((c) => [
        c.start,
        c.end,
        c.value,
      ]),
    };
  });
  await page.goto(
    "http://127.0.0.1:" +
      (process.env.BASE ? "5188" : "5173") +
      "/package.json",
    { timeout: 60000 },
  );
  await page.exposeFunction("saveProof", (ext, data) =>
    writeFileSync(path + "." + ext, Buffer.from(data, "base64")),
  );
  const free = os.freemem();
  const stats = await page.evaluate(
    async ({ lines, name, portrait, aligned, cinema, actingDemo }) => {
      const { stage } = await import("/src/clayStage.js"),
        { stageTwoCast } = await import("/src/stageTwoCast.js"),
        { movieWriter } = await import("/src/movieWriter.js");
      const analysis =
        aligned ? await import("/src/performance/take.js") : null;
      const canvas = (width, height) =>
        Object.assign(document.createElement("canvas"), { width, height });
      const rate = 48000,
        fps = 30,
        w = 1080,
        h = 1920,
        cv = canvas(w, h),
        sheet = canvas(810, lines.length>6?1920:960),
        out = stage(cv, w, h, false, true);
      const muxer = movieWriter({
        video: { codec: "avc", width: w, height: h, frameRate: fps },
        audio: { codec: "aac", sampleRate: rate, numberOfChannels: 1 },
        firstTimestampBehavior: "offset",
      });
      let failure;
      const error = (e) => {
        failure = e;
      };
      const enc = new VideoEncoder({
        output: (c, m) => muxer.mux.addVideoChunk(c, m),
        error,
      });
      enc.configure({
        codec: "avc1.4d4028",
        width: w,
        height: h,
        framerate: fps,
        bitrate: 8500000,
        latencyMode: "realtime",
      });
      const ae = new AudioEncoder({
        output: (c, m) => muxer.mux.addAudioChunk(c, m),
        error,
      });
      ae.configure({
        codec: "mp4a.40.2",
        sampleRate: rate,
        numberOfChannels: 1,
        bitrate: 128000,
      });
      const ac = new OfflineAudioContext(1, 1, rate);
      let tick = 0,
        ms = [],
        load = [],
        sound = [],
        then = performance.now();
      const cast = {
        Boy: stageTwoCast.find((c) => c.id === "joey"),
        Girl: stageTwoCast.find((c) => c.id === "rachel"),
      };
      for (const [i, line] of lines.entries()) {
        const pcm = (
          await ac.decodeAudioData(
            Uint8Array.from(atob(line.wav), (c) => c.charCodeAt(0)).buffer,
          )
        ).getChannelData(0);
        const n = Math.ceil(pcm.length / 1600) + 6,
          who = portrait==="rachel"?"Girl":portrait==="brian"?"Boy":(actingDemo ? [1,3,4,6,8,10].includes(i) : i % 2) ? "Girl" : "Boy";
        const pad = new Float32Array(n * 1600);
        pad.set(pcm);
        sound.push(pad);
        const shot = {
          actor: i === 0 || i === 3 ? "Both" : who,
          who,
          text: line.text,
          look: "M2D",
          start: 0,
          end: n / fps,
          place: "Cafe",
          action: "Talk",
          mood: [
            "Happy",
            "Suspicious",
            "Confused",
            "Shocked",
            "Smirk",
            "Deadpan",
          ][i],
          lens: i % 3 ? "Medium" : "Wide",
          cameraMove: "Steady",
          direction:
            i === 3
              ? "Listener: Stunned hold | Peak: 45%"
              : i === 5
                ? "Beat: Side eye | Peak: 48%"
                : "",
          light: "Day",
          crowd: "Off",
          marks: false,
          focus: "Performance",
          gesture: "Auto",
          mouthCues: line.cues,
          take: analysis?.calibrate([analysis.analyzeTake(pad, rate)])[0],
        };
        if(cinema) {
          shot.lens = ["Wide","Medium","Close","Medium","Close","Medium"][i];
          shot.cameraMove = ["Push in","Steady","Reaction push","Reaction push","Steady","Pull back"][i];
          if(i === 0) shot.direction = "Listener: Quiet wince | Peak: 48%";
          if(i === 2) shot.direction = "Beat: Swallow | Peak: 57%";
        }
        if (actingDemo) {
          const pair = [["joey","rachel"],["peter","monica"],["brian","lois"]][Math.floor(i/4)];
          for (const [j,role] of ["Boy","Girl"].entries()) cast[role]=stageTwoCast.find(c=>c.id===pair[j]);
          shot.mood=["Happy","Confused","Nervous","Smirk","Angry","Confused","Angry","Embarrassed","Sad","Confused","Sad","Happy"][i];
          shot.actor=cinema && i%4!==0 ? who : "Both";
          shot.place=i<4?"Cafe":"Home";
          shot.lens=shot.actor==="Both"?"Medium":"Close";
          shot.cameraMove=cinema && i%4===2?"Reaction push":"Steady";
          shot.direction="Signature prop: Off";
          shot.performanceLayer=true;
          shot.previousText=i%4 ? lines[i-1].text : "";
        }
        if(portrait){
          cast.Boy=stageTwoCast.find(c=>c.id==="brian");
          cast.Girl=stageTwoCast.find(c=>c.id==="rachel");
          const pair=portrait==="pair";
          shot.actor=pair?"Both":who;
          shot.place="Cafe";
          shot.lens=pair?"Medium":"Close";
          shot.direction+=" | Hair set: "+(pair?"Auto":["Off","brush","tuck","nervous","shoulder","sweep"][i]);
          if(!pair)shot.mood=["Calm","Sarcastic","Angry","Confused","Sad","Shocked"][i];
        }
        let start = performance.now();
        const draw = await out.load(shot, cast, false);
        load.push(performance.now() - start);
        for (let j = 0; j < n; j++) {
          if (failure) throw failure;
          let power = 0;
          for (const v of pad.subarray(j * 1600, j * 1600 + 1600))
            power += v * v;
          start = performance.now();
          draw(j / fps, Math.min(1, Math.sqrt(power / 1600) * 6));
          if (j === (actingDemo ? Math.floor(n*.46) : 18))
            sheet
              .getContext("2d")
              .drawImage(cv, (i % 3) * 270, Math.floor(i / 3) * 480, 270, 480);
          const frame = new VideoFrame(cv, {
            timestamp: Math.round((tick * 1e6) / fps),
            duration:
              Math.round(((tick + 1) * 1e6) / fps) -
              Math.round((tick * 1e6) / fps),
          });
          enc.encode(frame, { keyFrame: j === 0 });
          frame.close();
          tick++;
          if (enc.encodeQueueSize > 5) await enc.flush();
          ms.push(performance.now() - start);
        }
      }
      await enc.flush();
      enc.close();
      const full = new Float32Array(tick * 1600);
      let pos = 0;
      for (const p of sound) {
        full.set(p, pos);
        pos += p.length;
      }
      for (let i = 0; i < pos; i += 1024) {
        const data = full.subarray(i, i + 1024);
        const a = new AudioData({
          format: "f32-planar",
          sampleRate: rate,
          numberOfFrames: data.length,
          numberOfChannels: 1,
          timestamp: Math.round((i * 1e6) / rate),
          data,
        });
        ae.encode(a);
        a.close();
      }
      await ae.flush();
      ae.close();
      const blob = muxer.finish(),
        seconds = (performance.now() - then) / 1000;
      await window.saveProof("png", sheet.toDataURL().split(",")[1]);
      await window.saveProof(
        "mp4",
        await new Promise((r) => {
          const reader = new FileReader();
          reader.onload = () => r(reader.result.split(",")[1]);
          reader.readAsDataURL(blob);
        }),
      );
      const v = document.createElement("video");
      v.src = URL.createObjectURL(blob);
      v.muted = true;
      await v.play();
      await new Promise((r, j) => {
        v.onended = r;
        v.onerror = j;
      });
      const decoded = await ac.decodeAudioData(await blob.arrayBuffer());
      const energy =
        decoded.getChannelData(0).reduce((a, v) => a + v * v, 0) /
        decoded.length;
      const gl = canvas(1, 1).getContext("webgl2");
      ms.sort((a, b) => a - b);
      return {
        tick,
        seconds,
        fps: tick / seconds,
        load,
        p50: ms[tick >> 1],
        p95: ms[Math.floor(0.95 * tick)],
        bytes: blob.size,
        video: v.duration,
        audio: decoded.duration,
        energy,
        frames: v.getVideoPlaybackQuality().totalVideoFrames,
        gpu: gl.getParameter(
          gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
        ),
      };
    },
    { lines, name, portrait, actingDemo, aligned: !process.env.BASE || !!process.env.ALIGNED_BASE, cinema: !!process.env.CINEMA },
  );
  console.log(stats);
  writeFileSync(
    path + ".json",
    JSON.stringify({ ...stats, free, after: os.freemem() }, null, 2),
  );
  assert(
    stats.frames > 0 &&
      stats.energy > 0.00001 &&
      Math.abs(stats.video - stats.audio) < 0.1,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
