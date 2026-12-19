"""Local reference analysis. Video bytes come from stdin or an explicit CLI folder."""
import os
import base64
import hashlib
import json
from collections import Counter
from pathlib import Path
import shutil
import sys
import tempfile

import av
import cv2 as cv
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

ROOT = Path(__file__).resolve().parents[1] / ".local"
AI = ROOT / "ai"
VISION = AI / "vision"
LABELS = {
    "type": "bold typographic title card with large words on a black background",
    "footage": "video footage of people, scenery or moving objects",
    "reaction": "funny reaction meme with a face and text",
    "product": "a mobile app screen with buttons and small interface text",
    "chat": "a phone conversation with chat message bubbles",
    "brand": "a brand logo or app store advertisement",
    "game": "a game with a countdown, quiz options and numbers",
}
cv.setNumThreads(2)


def session(file):
    options = ort.SessionOptions()
    options.intra_op_num_threads = int(os.getenv("FORGE_THREADS",3))
    options.inter_op_num_threads = 1
    return ort.InferenceSession(str(file), options, providers=["CPUExecutionProvider"])


def unit(data):
    return data / np.maximum(np.linalg.norm(data, axis=-1, keepdims=True), 1e-8)


class Reader:
    def __init__(self):
        tokens = Tokenizer.from_file(str(VISION / "tokenizer.json"))
        text = session(VISION / "text_model_quantized.onnx")
        self.labels = unit(np.vstack([
            text.run(None, {"input_ids": np.array([tokens.encode(prompt).ids], dtype=np.int64)})[0]
            for prompt in LABELS.values()
        ]))
        self.vision = session(VISION / "vision_model_quantized.onnx")
        self.ocr = session(next((AI / "libs/rapidocr_onnxruntime/models").glob("*rec*.onnx")))
        self.alphabet = [""] + self.ocr.get_modelmeta().custom_metadata_map["character"].splitlines() + [" "]

    def classify(self, frame):
        rgb = cv.resize(frame, (224, 224), interpolation=cv.INTER_AREA)[:, :, ::-1] / 255.
        x = ((rgb - [.48145466, .4578275, .40821073]) / [.26862954, .26130258, .27577711])
        embedding = unit(self.vision.run(None, {"pixel_values": x.transpose(2, 0, 1)[None].astype("f")})[0])
        return list(LABELS)[int((embedding @ self.labels.T).argmax())]

    def read(self, img):
        w = min(640, max(32, round(48 * img.shape[1] / img.shape[0])))
        crop = cv.resize(img, (w, 48)).astype("f") / 127.5 - 1
        x = np.pad(crop, ((0, 0), (0, max(0, 320-w)), (0, 0)))
        probs = self.ocr.run(None, {self.ocr.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0]
        seq = probs.argmax(1)
        selected = (seq > 0) & (seq != np.roll(seq, 1))
        selected[0] = seq[0] > 0
        if not selected.any() or probs.max(1)[selected].mean() < .65:
            return ""
        return "".join(self.alphabet[i] for i in seq[selected] if i < len(self.alphabet)).strip()[:80]


def audio_profile(file):
    file.seek(0)
    with av.open(file, options={"protocol_whitelist": "file,pipe"}) as source:
        if not source.streams.audio:
            return {"present": False}
        converter = av.AudioResampler(format="flt", layout="mono", rate=16000)
        pieces = []
        size = 0
        for frame in source.decode(audio=0):
            for buf in converter.resample(frame):
                pieces.append(buf.to_ndarray().ravel())
                size += buf.samples
                if size > 16000*305:
                    raise ValueError("Use up to five minutes of audio.")
    if size < 3200:
        return {"present": False}
    frames = np.concatenate(pieces)[:size//320*320].reshape(-1, 320)
    energy = np.sqrt(np.mean(frames**2, axis=1))
    if energy.max() < 1e-5:
        return {"present": False}
    quiet = energy < max(np.percentile(energy, 90)*.12, 1e-4)
    edges = np.diff(np.r_[0, quiet, 0])
    pauses = [(int(a), int(b)) for a, b in zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1)) if b-a >= 9]
    # Low frequency attacks provide a rough beat period. Don't assign tempo to silence.
    bass = np.abs(np.fft.rfft(frames * np.hanning(320)))[:, 1:5].sum(1)
    onsets = np.maximum(0, np.diff(bass))
    lags = np.arange(17, min(46, len(onsets)//2))
    tempo = None
    if lags.size:
        scores = [np.dot(onsets[:-k], onsets[k:]) for k in lags]
        if max(scores) > np.dot(onsets, onsets)*.16:
            tempo = round(3000/int(lags[np.argmax(scores)]))
    peaks = np.flatnonzero(onsets > np.percentile(onsets, 97))
    return {"present": True, "bpm": tempo, "pauseCount": len(pauses),
            "quiet": round(float(quiet.mean()), 3),
            "pauseMs": round(float(np.median([b-a for a, b in pauses]))*20) if pauses else 0,
            "attacks": [round(int(x)/50, 2) for x in peaks[:250]]}


def inspect(frame):
    h, w = frame.shape[:2]
    gray = cv.cvtColor(frame, cv.COLOR_BGR2GRAY)
    dark = float(np.mean(gray < 44))
    hsv = cv.cvtColor(frame, cv.COLOR_BGR2HSV)
    colored = cv.inRange(hsv, (0, 130, 126), (180, 255, 255))
    white = cv.inRange(hsv, (0, 0, 158), (180, 80, 255))
    mask = cv.bitwise_or(colored, white) if dark > .52 else white
    # Recover text rows by joining nearby glyphs. Ignore full-frame imagery.
    joined = cv.dilate(mask, np.ones((2, max(5, w//25)), np.uint8))
    contours = cv.findContours(joined, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0]
    rows = []
    for c in contours:
        x, y, a, b = cv.boundingRect(c)
        if w*.115 < a < w*.98 and 6 <= b < h*.22 and a > b*1.15:
            density = cv.countNonZero(mask[y:y+b, x:x+a])/(a*b)
            if .09 < density < .87:
                rows.append([x, y, a, b])
    rows.sort(key=lambda r: r[1])
    return dark, rows, colored, gray


def median(vals, fallback):
    return round(float(np.median(vals)), 3) if vals else fallback


def thumb(frame):
    h, w = frame.shape[:2]
    s = min(174/w, 300/h)
    image = cv.resize(frame, (round(w*s), round(h*s)), interpolation=cv.INTER_AREA)
    return "data:image/jpeg;base64," + base64.b64encode(cv.imencode(".jpg", image, [cv.IMWRITE_JPEG_QUALITY, 76])[1]).decode()


def camera_change(a, b):
    # Track corner pairs and separate uniform camera scaling from simple translation.
    if a is None or a.shape != b.shape:
        return None
    xy = cv.goodFeaturesToTrack(a, 75, .025, 8)
    if xy is None or len(xy) < 10:
        return None
    moved, state, err = cv.calcOpticalFlowPyrLK(a, b, xy, None, maxLevel=2)
    good = ((state == 1) & (err < 16)).ravel()
    if good.sum() < 10:
        return None
    transform, mask = cv.estimateAffinePartial2D(xy[good], moved[good], ransacReprojThreshold=2)
    if transform is None or mask.mean() < .65:
        return None
    zoom = np.linalg.norm(transform[0, :2]) - 1
    if .008 < abs(zoom) < .2:
        return "Zoom in" if zoom > 0 else "Zoom out"
    if np.linalg.norm(transform[:, 2]) > .025 * min(a.shape):
        return "Pan"
    return "Still"


def study(file, reader):
    digest = hashlib.file_digest(file, "sha256").hexdigest()
    file.seek(0)
    if file.read(12)[4:8] not in (b"ftyp", b"wide", b"moov", b"mdat", b"free"):
        file.seek(0)
        if file.read(4) != b"\x1aE\xdf\xa3":
            raise ValueError("Choose an MP4, MOV or WebM video.")
    file.seek(0)
    with av.open(file, options={"protocol_whitelist": "file,pipe"}) as source:
        if not source.streams.video:
            raise ValueError("Reference requires a video track.")
        video = source.streams.video[0]
        if video.codec_context.width*video.codec_context.height > 4096*2304:
            raise ValueError("Use 4K or smaller video.")
        fps = float(video.average_rate or 30)
        duration = (source.duration or 0)/av.time_base
        if duration > 300.1:
            raise ValueError("Select a reference of up to five minutes.")
        video.codec_context.thread_count = 3
        # Inspect every decoded frame for cuts. Use denser samples around cuts
        # and a separate schedule for the two more expensive neural models.
        prev = None
        cuts, samples, scenes = [], [], []
        scale, left, tops, centered, accents, captions, colors = [], [], [], [], [], [], []
        underline = flash = drift = 0
        sample_at = scene_at = 0
        origin = None
        motion, kinds = [], Counter()
        last_gray, camera = None, Counter()
        still = None
        count = 0
        for frame in source.decode(video=0):
            if origin is None:
                origin = frame.time or 0
            t = max(0, frame.time-origin if frame.time is not None else count/fps)
            count += 1
            if t > 300 or count > 36000 or frame.width*frame.height>4096*2304:
                raise ValueError("Use up to five minutes of video.")
            tiny = frame.reformat(width=64, height=96, format="gray").to_ndarray()
            diff = float(cv.absdiff(prev, tiny).mean()) if prev is not None else 0.
            prev = tiny
            if diff > 65 and tiny.mean() > 205:
                flash += 1
            change = diff > 15 and (not cuts or t - cuts[-1] > .28)
            if change:
                cuts.append(round(t, 3))
            if t < sample_at and not change:
                continue
            sample_at = t+.24
            s = min(384/frame.width, 672/frame.height)
            image = frame.reformat(width=max(12, int(frame.width*s)), height=max(12, int(frame.height*s)), format="bgr24").to_ndarray()
            h, w = image.shape[:2]
            dark, rows, color, gray = inspect(image)
            if not change:
                movement = camera_change(last_gray, gray)
                if movement:
                    camera[movement] += 1
            last_gray = gray
            typography = dark > .56 and bool(rows)
            samples.append((round(t, 2), dark, len(rows)))
            if typography:
                x0 = min(r[0] for r in rows)
                x1 = max(r[0]+r[2] for r in rows)
                tops.append(rows[0][1]/h)
                left.append(x0/w)
                centered.append(abs((x0+x1)/w-1) < .095)
                if still is not None and abs(t-still[0]) < .4:
                    shift = abs(still[1]-rows[0][1])/h
                    if .004 < shift < .09:
                        motion.append(shift)
                    if still[2] < len(rows):
                        drift += 1
                still = t, rows[0][1], len(rows)
                for x, y, a, b in rows:
                    scale.append(b/w)
                    tint = color[y:y+b, x:x+a]
                    accents.append(cv.countNonZero(tint) > a*b*.11)
                    if accents[-1]:
                        pixels = image[y:y+b, x:x+a][tint>0]
                        colors.append(np.median(pixels[::3], axis=0))
                    if b > 9 and y+b+2 < h:
                        below = color[y+b:min(h,y+b+round(b*.48)+3),x:x+a]
                        if np.any((below>0).mean(axis=1)>.58):
                            underline += 1
            elif dark < .5:
                captions.extend([round((y+b*.5)/h, 3) for x,y,a,b in rows if .45*h < y < .91*h and b<h*.06 and a>w*.22])
            if t >= scene_at:
                label = reader.classify(image)
                kinds[label] += 1
                words = []
                for x,y,a,b in sorted(rows,key=lambda r:-r[2]*r[3])[:3]:
                    if b >= 8 and a >= w*.16:
                        text = reader.read(image[max(0,y-3):y+b+3,x:x+a])
                        if text:
                            words.append((y,text))
                scenes.append({"at":round(t,2),"kind":label, "text":" ".join(v for _,v in sorted(words))[:150],
                               "image": thumb(image)})
                scene_at = t + max(.9, duration/24 if duration else 2)
        if not count:
            raise ValueError("Empty video.")
    audio = audio_profile(file)
    end = round(t + 1/fps, 2)
    intervals = [b-a for a,b in zip([0]+cuts,cuts+[end]) if b-a>.32]
    peaks = audio.pop("attacks", [])
    on_beat = sum(any(abs(c-x)<.095 for x in peaks) for c in cuts)
    audio["beatMatch"] = round(on_beat/max(1,len(cuts)),2)
    reactions = [s["at"]/end for s in scenes if s["kind"]=="reaction" and .12<s["at"]/end<.9]
    hue = None
    if colors:
        quant = Counter(tuple(np.round(c/32).astype(int)) for c in colors)
        mode = np.array(quant.most_common(1)[0][0])
        rgb = np.median([c for c in colors if (np.round(c/32)==mode).all()],axis=0)[::-1]
        hue = "#" + "".join(f"{int(x):02x}" for x in rgb)
    moving = sum(v for k,v in camera.items() if k!="Still")
    camera_mode = "Still"
    if moving > max(1, sum(camera.values())*.08):
        camera_mode = max((k for k in camera if k!="Still"), key=camera.get)
    opening = next((t for t,d,n in samples if d>.56 and n),end)
    highlights = [round(float(x),2) for x in peaks if any(abs(c-x)<.095 for c in cuts)]
    shots = [scenes[i] for i in sorted(set(np.linspace(0,len(scenes)-1,min(8,len(scenes)),dtype=int)))]
    text = " ".join(s["text"] for s in scenes if s["text"])
    stats = {
        "opening": opening, "camera": camera_mode, "zoom": round((camera["Zoom in"]+camera["Zoom out"])/max(1,sum(camera.values())),3),
        "size": round(np.clip(median(scale,.08)*1080/.85,70,165)),
        "x":round(np.clip(median(left,.08)*100,4,25)),
        "y":round(np.clip(median(tops,.25)*100,12,59)),
        "align":"center" if median(centered,0) else "left",
        "color":hue, "accent":round(sum(accents)/max(1,len(accents)),2),
        "underline":round(underline/max(1,len(scale)),3),
        "hookY":round(median(captions,.765)*100),
        "hold":median(intervals,end), "motion":round(len(motion)/len(samples),3),
        "build":round(drift/len(samples),3), "flashes":flash,
        "dark":round(sum(d>.56 for _,d,_ in samples)/len(samples),2),
        "reaction":round(median(reactions,.42),2), "rows":len(scale),
    }
    audio["accentTimes"] = highlights[:48]
    return dict(id=digest, duration=end, frames=count, samples=len(samples), cuts=cuts,
                vision=len(scenes), scenes=shots, labels=dict(kinds), transcript=text[:850],
                metrics=stats, audio=audio)


if __name__ == "__main__":
    reader = Reader()
    if len(sys.argv)>1:
        directory = Path(sys.argv[1])
        dest = ROOT / "studio-references"
        dest.mkdir(exist_ok=True)
        for path in sorted(directory.glob("*.mp4")):
            out = dest / (path.name + ".json")
            if out.exists() and "camera" in json.loads(out.read_text())["metrics"]:
                continue
            with path.open("rb") as file:
                data = study(file,reader)
            data["name"] = path.name
            out.write_text(json.dumps(data),encoding="utf-8")
            print(path.name,data["frames"],data["metrics"],data["transcript"][:40].encode("ascii","replace"),flush=True)
    else:
        try:
            with tempfile.TemporaryFile() as file:
                shutil.copyfileobj(sys.stdin.buffer, file)
                file.seek(0)
                print(json.dumps(study(file,reader),allow_nan=False))
        except av.FFmpegError:
            print(json.dumps({"error":"Cannot read the audio or video track. Try an MP4 with H.264 and AAC."}))
        except ValueError as exc:
            print(json.dumps({"error":str(exc)}))
