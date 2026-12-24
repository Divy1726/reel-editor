"""Offline English synthesis. Audio in/out is base64 mono little-endian PCM16 at 24 kHz."""
import base64
import hashlib
import tempfile
import json
import os
from pathlib import Path
import sys
from io import BytesIO

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
ROOT = Path(__file__).resolve().parents[1]/".local"/"ai"/"speech"
os.environ["NUMBA_CACHE_DIR"] = str(ROOT/"numba")
# Launch the managed interpreter directly. On Windows the venv redirector
# otherwise leaves the real model process running after cancelling its parent.
import site
if sys.prefix == sys.base_prefix:
    site.addsitedir(str(ROOT/"venv"/"Lib"/"site-packages"))
import numpy as np
import soundfile as sf

RATE = 24000


def trim_take(wave):
    """Measure 10 ms blocks so a single click cannot anchor a whole clip."""
    if wave.size < RATE // 20 or not np.isfinite(wave).all():
        return None
    frame = RATE // 100
    blocks = np.pad(wave, (0, -len(wave) % frame)).reshape(-1, frame)
    rms = np.sqrt(np.mean(blocks ** 2, axis=1))
    # Preserve quiet consonants and soft deliveries. Require adjacent energy
    # instead of trimming on a single sample above a fixed amplitude.
    active = rms > np.clip(rms.max() * .018, .0008, .005)
    voiced = np.flatnonzero(active[:-1] & active[1:])
    if voiced.size < 2:
        return None
    start = max(0, voiced[0] * frame - int(.04 * RATE))
    end = (voiced[-1] + 2) * frame + int(.075 * RATE)
    return wave[start:end].copy()


def take(model, text, temperature, retry):
    for attempt in range(2):
        careful = retry or attempt > 0
        speech = model.generate(
            text, temperature=min(temperature, .62) if careful else temperature,
            repetition_penalty=1.26 if careful else 1.2,
        )
        wave = trim_take(speech.flatten().cpu().numpy())
        if wave is not None:
            return wave
    raise ValueError("No speech")


def speech_tempo(wave, speed):
    """Waveform-similarity overlap-add at 24 kHz. Keep pitch and consonant attacks."""
    if speed == 1:
        return wave
    hop, radius = 480, 216
    size = round(len(wave) / speed)
    source = np.pad(wave, (0, 4 * hop), mode="reflect")
    out = np.zeros(size + 2 * hop, dtype=wave.dtype)
    out[:2 * hop] = source[:2 * hop]
    fade = .5 - .5 * np.cos(np.linspace(0, np.pi, hop))
    for at in range(hop, size, hop):
        expected = round(at * speed)
        lo = expected - radius
        search = source[lo:expected + radius + hop]
        old = out[at:at + hop]
        norm = np.cumsum(np.r_[0., search.astype(np.float64) ** 2])
        energy = norm[hop:] - norm[:-hop]
        scores = np.correlate(search, old, "valid") / np.sqrt(
            (energy + 1e-8) * (old @ old + 1e-8))
        # On silence and periodic vowels, prefer the nearest good splice.
        best = lo + np.argmax(scores - .05 * np.linspace(-1, 1, len(scores)) ** 2)
        old += (source[best:best + hop] - old) * fade
        out[at + hop:at + 2 * hop] = source[best + hop:best + 2 * hop]
    return out[:size]


def tighten_pauses(wave):
    """Shorten only long, quiet gaps inside a synthesized phrase.

    The editor adds authored pauses, speaker changes and reaction beats
    after this pass. No recorded narration is routed through this function.
    """
    step = RATE // 100
    n = len(wave) // step
    if n < 50:
        return wave
    rms = np.sqrt(np.mean(wave[:n*step].reshape(n, step)**2, axis=1))
    quiet = rms < min(.003, .012 * rms.max())
    edges = np.diff(np.r_[0, quiet, 0])
    segments = []
    cursor = 0
    overlap = step
    fade = np.linspace(0., 1., overlap)
    for left, right in zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1)):
        if left == 0 or right == n or right - left < 46:
            continue
        start, end = (left + 13) * step, (right - 14) * step
        segments.append(wave[cursor:start])
        segments.append((wave[start:start+overlap] * (1-fade)
                         + wave[end:end+overlap] * fade).astype(wave.dtype))
        cursor = end + overlap
    return np.concatenate([*segments, wave[cursor:]]) if segments else wave


def clean_take(wave):
    """Suppress stationary hiss gently. Keep voiced frames and soft word tails."""
    if len(wave) < RATE // 4:
        return wave
    from scipy import signal
    from scipy.ndimage import gaussian_filter
    _, _, spec = signal.stft(wave, fs=RATE, nperseg=768, noverlap=576)
    power = np.abs(spec)**2
    floor = np.percentile(power, 12, axis=1, keepdims=True)
    # A conservative floor cap keeps sustained vowels from becoming noise.
    noise = np.minimum(3 * floor, .02 * power.max(axis=1, keepdims=True))
    mask = power / (power + 3 * noise + 1e-14)
    gain = .24 + .76 * gaussian_filter(mask, sigma=(2.5, 1.2))
    _, data = signal.istft(spec * gain, fs=RATE, nperseg=768, noverlap=576)
    audio = data[:len(wave)].astype(wave.dtype)
    # Match speech levels within a bounded window, before the expression curve.
    frames = len(audio) // 480
    rms = np.sqrt(np.mean(audio[:frames*480].reshape(-1,480)**2, axis=1))
    typical = np.percentile(rms, 80)
    audio *= np.clip(.175 / max(.001, typical), .84, 1.55)
    return audio


FLOW = ROOT / "typ-flow-v1"


def flow_file(reference):
    # Voice identity follows the sample, even if a role or display name changes.
    return FLOW / (hashlib.sha256(reference).hexdigest() + ".pcm")


def read_flow(path):
    if path.is_file():
        raw = path.read_bytes()
        if len(raw) % 2 == 0 and RATE <= len(raw) <= 3 * RATE:
            return raw

def flow_clip(path, model):
    cached = read_flow(path)
    if cached:
        return cached
    # New voices keep their own timbre. Pick a connected take close to the
    # approved recordings (815–875 ms), then gently match cadence, not pitch.
    choices = []
    for text in ("T.Y.P.", "T Y P.", "Tee-why-pee."):
        try:
            wave = take(model, text, .68, False)
        except ValueError:
            continue
        if not .57 * RATE <= len(wave) <= 1.36 * RATE:
            continue
        frames = wave[:len(wave)//240*240].reshape(-1, 240)
        energy = np.sqrt(np.mean(frames**2, axis=1))
        active = np.flatnonzero(energy > .08 * energy.max())
        if len(active) < 16:
            continue
        pause = np.diff(active).max() / 100
        score = abs(len(wave) / RATE - .84) + 3 * max(0, pause - .1)
        choices.append((score, wave))
        if score < .12:
            break
    if not choices:
        raise ValueError("No clear T Y P take. Try the voice again.")
    wave = clean_take(min(choices, key=lambda choice: choice[0])[1])
    speed = np.clip(len(wave) / (.84 * RATE), .8, 1.23)
    wave = speech_tempo(wave, speed)
    wave *= min(.94 / max(.001, np.max(np.abs(wave))),
                .107 / max(.001, np.sqrt(np.mean(wave**2))))
    fade = np.linspace(0, 1, 100)
    wave[:100] *= fade
    wave[-100:] *= fade[::-1]
    raw = np.rint(wave * 32767).astype("<i2").tobytes()
    FLOW.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=FLOW, delete=False) as tmp:
        tmp.write(raw)
    try:
        os.replace(tmp.name, path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)
    return raw


def synthesize(model, payload):
    speaker = [model.conds]
    flow_paths = [flow_file(b"turbo-original")]
    lines = payload["lines"]
    if not 1 <= len(lines) <= 240 or len(payload["voices"]) > 3:
        raise ValueError("Invalid speech request")
    for raw in payload["voices"]:
        audio = np.frombuffer(base64.b64decode(raw, validate=True), dtype="<i2")
        if not 6 * RATE <= audio.size <= 60 * RATE:
            raise ValueError("Use 6–60 seconds of clean speech")
        flow_paths.append(flow_file(audio.tobytes()))
        with BytesIO() as sample:
            sf.write(sample, audio, RATE, format="WAV")
            sample.seek(0)
            model.prepare_conditionals(sample)
        speaker.append(model.conds)
    output = []
    total = 0
    for line in lines:
        text = line["text"].strip()
        if not text or len(text) > 300:
            raise ValueError("Invalid phrase")
        model.conds = speaker[line["voice"]]
        if line.get("typFlow") == 1:
            raw = flow_clip(flow_paths[line["voice"]], model)
            total += len(raw) // 2
            if total > RATE * 600:
                raise ValueError("Reel exceeds ten minutes")
            output.append(base64.b64encode(raw).decode())
            continue
        # Sampling controls take variation. Timing and inflection are shaped
        # on the returned PCM, never by reading stage directions aloud.
        note = line.get("delivery") or {}
        temp = {"Deadpan": .64, "Calm": .68, "Sad": .69, "Sarcastic": .73,
                "Happy": .81, "Laughing": .82, "Nervous": .79}.get(note.get("style"), .76)
        audio = take(model, text, temp, line.get("retry", False))
        speed = max(.75, min(1.25, float(line.get("speed", 1))))
        audio = speech_tempo(tighten_pauses(clean_take(audio)), speed)
        total += len(audio)
        if total > RATE * 600:
            raise ValueError("Reel exceeds ten minutes")
        # Leave headroom for the later expression curve without clipping
        # peaks to a flat line. Preserve lower-level delivery.
        peak = np.max(np.abs(audio))
        if peak > .89:
            audio *= .89 / peak
        ramp = np.linspace(0, 1, min(144, len(audio)//2))
        audio[:len(ramp)] *= ramp
        audio[-len(ramp):] *= ramp[::-1]
        output.append(base64.b64encode((audio*32767).astype("<i2")).decode())
    return {"lines": output}


def cached_flow_request(payload):
    lines = payload["lines"]
    if not 1 <= len(lines) <= 240 or len(payload["voices"]) > 3:
        return None
    if not all(line.get("typFlow") == 1 for line in lines):
        return None
    paths = [flow_file(b"turbo-original")]
    for raw in payload["voices"]:
        reference = base64.b64decode(raw, validate=True)
        if len(reference) % 2 or not 12 * RATE <= len(reference) <= 120 * RATE:
            raise ValueError("Use 6–60 seconds of clean speech")
        paths.append(flow_file(reference))
    clips = [read_flow(paths[line["voice"]]) for line in lines]
    if all(clips):
        return {"lines": [base64.b64encode(x).decode() for x in clips]}


if __name__ == "__main__":
    if "--check" not in sys.argv:
        payload = json.loads(sys.stdin.buffer.read())
        cached = cached_flow_request(payload)
        if cached:
            print(json.dumps(cached))
            sys.exit(0)
    import torch
    torch.set_num_threads(min(8, max(1, int(os.getenv("FORGE_THREADS", "4")))))
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    model = ChatterboxTurboTTS.from_local(ROOT/"model", "cpu")
    if "--check" in sys.argv:
        (ROOT/"ready").write_text("0.1.7")
        print("Chatterbox Turbo loaded on CPU")
    else:
        print(json.dumps(synthesize(model, payload)))
