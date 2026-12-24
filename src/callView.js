import * as T from "three";
import { callMode, callPanels } from "./calls.js";

// Each feed has its own stage and actor, even when several people share a role.
// Only the final composite is submitted to the existing preview/MP4 pipeline.
export async function callView(stage, engine, camera, w, h, s, cast) {
  const feeds = [],
    surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  const ctx = surface.getContext("2d"),
    texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  const scene = new T.Scene();
  scene.background = texture;
  const call = s.call,
    mode = callMode(call),
    audio = mode === "audio";
  const tiles = callPanels(call, s.discussion, w, h);
  function close() {
    for (const f of feeds) f.view.close();
    texture.dispose();
  }
  try {
    for (const [i, tile] of tiles.entries()) {
      const { member: m } = tile,
        role = m.role,
        active = m.speaking;
      const screen = document.createElement("canvas");
      const view = stage(screen, tile.w, tile.h, false, true);
      const feed = { ...tile, screen, view };
      feeds.push(feed);
      const room = {
        ...s,
        call: undefined,
        discussion: undefined,
        roleCast: undefined,
        actor: role,
        who: active ? role : "Narrator",
        offscreen: !active,
        action:
          call.ringing || call.event?.cmd === "reject"
            ? "Phone"
            : audio
              ? "Call"
              : active
                ? "Talk"
                : "Listen",
        context: { remote: true, lead: role },
        costumes: { [role]: m.outfit },
        place: m.place || s.place,
        light: m.light || s.light,
        mood:
          active || tiles.length === 1 ? s.mood : i % 2 ? "Calm" : "Deadpan",
        lens: tile.w / tile.h > 1.15 ? "Close" : "Medium",
        focus: "Performance",
        cameraMove: "Steady",
        crowd: "Off",
        extra: undefined,
        customWorld: undefined,
        decor: [],
        fox: "None",
        family: false,
        sofa: false,
        party: false,
        previousAction: undefined,
        ...(active
          ? {}
          : {
              text: "",
              expression: "Calm",
              mouthCues: [],
              words: [],
              performance: null,
              actingCue: "Off",
              marks: false,
              gesture: "Auto",
            }),
      };
      feed.draw = await view.load(room, { ...cast, [role]: m.person });
    }
  } catch (e) {
    close();
    throw e;
  }
  const unit = Math.min(w, h) / 540;
  const metrics = { frames: 0 };
  function chip(text, x, y, max, fill, color = "white") {
    ctx.font = "600 " + Math.round(17 * unit) + "px sans-serif";
    const width = Math.min(max, ctx.measureText(text).width + 28 * unit);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, 32 * unit, 16 * unit);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 14 * unit, y + 16 * unit, width - 28 * unit);
  }
  function draw(sec, level = 0) {
    metrics.frames++;
    ctx.fillStyle = "#0c1018";
    ctx.fillRect(0, 0, w, h);
    for (const {
      member: m,
      screen,
      draw: paint,
      x,
      y,
      w: tw,
      h: th,
    } of feeds) {
      paint(sec, m.speaking ? level : 0);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(
        x + 3 * unit,
        y + 3 * unit,
        tw - 6 * unit,
        th - 6 * unit,
        18 * unit,
      );
      ctx.clip();
      ctx.drawImage(screen, x, y, tw, th);
      const shade = ctx.createLinearGradient(x, y, x, y + th);
      shade.addColorStop(0, "#080b1255");
      shade.addColorStop(0.25, "#080b1200");
      shade.addColorStop(0.8, "#080b1200");
      shade.addColorStop(1, "#080b1299");
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, tw, th);
      if (m.speaking) {
        ctx.lineWidth = 7 * unit;
        ctx.strokeStyle = "#5de9b1";
        ctx.stroke();
      }
      chip(
        m.name,
        x + 14 * unit,
        y + th - 48 * unit,
        tw - 28 * unit,
        m.speaking ? "#94f4ce" : "#10141ddd",
        m.speaking ? "#10251e" : "white",
      );
      ctx.restore();
    }
    const event = call.event,
      elapsed = sec + (s.motionWindow ? s.start - s.motionWindow.start : 0);
    const ending =
      call.ended && s.start + sec >= (s.motionWindow?.end ?? s.end) - 0.45;
    const note =
      event && elapsed < 1.25
        ? {
            join: " joined",
            leave: " left",
            accept: " answered",
            reject: " declined",
          }[event.cmd]
        : null;
    const voice = s.discussion.find((m) => m.speaking);
    const status = ending
      ? "Call ended"
      : call.ringing
        ? "Incoming · " + call.ringing
        : note
          ? event.person + note
          : mode.toUpperCase() +
            "  /  " +
            call.names.length +
            (voice && feeds.length === 1 ? "  ·  " + voice.name : "");
    chip(
      status,
      14 * unit,
      14 * unit,
      w - 28 * unit,
      ending || event?.cmd === "reject" ? "#ba3944" : "#111722dc",
    );
    texture.needsUpdate = true;
    engine.render(scene, camera);
  }
  draw.metrics = metrics;
  return { draw, close };
}
