"""Offline English synthesis. Audio in/out is base64 mono little-endian PCM16 at 24 kHz."""
import base64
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


def synthesize(model, payload):
    speaker = [model.conds]
    lines = payload["lines"]
    if not 1 <= len(lines) <= 240 or len(payload["voices"]) > 3:
        raise ValueError("Invalid speech request")
    for raw in payload["voices"]:
        audio = np.frombuffer(base64.b64decode(raw, validate=True), dtype="<i2")
        if not 5 * RATE < audio.size <= 30 * RATE:
            raise ValueError("Use 6–30 seconds of clean speech")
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
        # Sampling controls take variation. Timing and inflection are shaped
        # on the returned PCM, never by reading stage directions aloud.
        note = line.get("delivery") or {}
        temp = {"Deadpan": .64, "Calm": .68, "Sad": .69, "Sarcastic": .73,
                "Happy": .81, "Laughing": .82, "Nervous": .79}.get(note.get("style"), .76)
        audio = take(model, text, temp, line.get("retry", False))
        speed = max(.75, min(1.25, float(line.get("speed", 1))))
        if speed != 1:
            from librosa.effects import time_stretch
            audio = time_stretch(audio, rate=speed)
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


if __name__ == "__main__":
    import torch
    torch.set_num_threads(min(8, max(1, int(os.getenv("FORGE_THREADS", "4")))))
    from chatterbox.tts_turbo import ChatterboxTurboTTS

    model = ChatterboxTurboTTS.from_local(ROOT/"model", "cpu")
    if "--check" in sys.argv:
        (ROOT/"ready").write_text("0.1.7")
        print("Chatterbox Turbo loaded on CPU")
    else:
        print(json.dumps(synthesize(model, json.loads(sys.stdin.buffer.read()))))
