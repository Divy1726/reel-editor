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
import torch
torch.set_num_threads(min(8, max(1, int(os.getenv("FORGE_THREADS", "4")))))
from chatterbox.tts_turbo import ChatterboxTurboTTS

RATE = 24000


def synthesize(model, payload):
    from librosa.effects import time_stretch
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
        audio = model.generate(text, temperature=temp).flatten().cpu().numpy()
        audible = np.flatnonzero(np.abs(audio) > .009)
        if not len(audible) or not np.isfinite(audio).all():
            raise ValueError("No speech")
        audio = audio[max(0, audible[0]-960):audible[-1]+1800]
        speed = max(.75, min(1.25, float(line.get("speed", 1))))
        if speed != 1:
            audio = time_stretch(audio, rate=speed)
        total += len(audio)
        if total > RATE * 600:
            raise ValueError("Reel exceeds ten minutes")
        audio = np.clip(audio, -1, 1)
        ramp = np.linspace(0, 1, min(144, len(audio)//2))
        audio[:len(ramp)] *= ramp
        audio[-len(ramp):] *= ramp[::-1]
        output.append(base64.b64encode((audio*32767).astype("<i2")).decode())
    return {"lines": output}


if __name__ == "__main__":
    model = ChatterboxTurboTTS.from_local(ROOT/"model", "cpu")
    if "--check" in sys.argv:
        (ROOT/"ready").write_text("0.1.7")
        print("Chatterbox Turbo loaded on CPU")
    else:
        print(json.dumps(synthesize(model, json.loads(sys.stdin.buffer.read()))))
