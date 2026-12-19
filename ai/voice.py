"""Offline ASR and a second alignment pass for uncertain script lines."""
import os
import json
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer
from faster_whisper.audio import pad_or_trim

model = WhisperModel(str(Path(__file__).resolve().parents[1] / ".local/ai/voice"),
                     device="cpu", compute_type="int8", cpu_threads=int(os.getenv("FORGE_THREADS",4)),
                     local_files_only=True)


def align_windows(samples, request):
    # Use the original whitespace boundaries. A proper name may span many
    # subword tokens, even when the first pass substituted a different name.
    tokenizer = Tokenizer(model.hf_tokenizer, True, task="transcribe",
                          language=request["language"])
    results = []
    windows = request["windows"]
    if len(windows) > 80:
        raise ValueError("Too many windows")
    for window in windows:
        start, end = window["start"], window["end"]
        if start < 0 or not 0 < end-start <= 29:
            continue
        audio = samples[round(start*16000):round(end*16000)]
        tokens, spans = [], []
        for word in window["words"]:
            group = tokenizer.encode(" " + word)
            spans.append((len(tokens), len(tokens) + len(group)))
            tokens.extend(group)
        if not 0 < len(tokens) < 400 or len(audio) < 3200:
            continue
        features = model.feature_extractor(audio)
        encoded = model.encode(pad_or_trim(features))
        match = model.model.align(encoded, tokenizer.sot_sequence,
                                  [tokens], len(audio)//160)[0]
        timestamps = {}
        for token, frame in match.alignments:
            timestamps.setdefault(token, start + frame/model.tokens_per_second)
        points = []
        for left, right in spans:
            if left not in timestamps or left == right:
                points.append(None)
            else:
                confidence = float(np.mean(match.text_token_probs[left:right]))
                points.append([round(timestamps[left], 3), round(confidence, 3)])
        results.append(dict(first=window["first"], points=points))
    return results


def read_audio():
    return np.frombuffer(sys.stdin.buffer.read(), dtype="<i2").astype(np.float32) / 32768


if "--align" in sys.argv:
    size = int.from_bytes(sys.stdin.buffer.read(4), "little")
    if not 0 < size < 60000:
        raise ValueError("Invalid alignment request")
    request = json.loads(sys.stdin.buffer.read(size))
    print(json.dumps(align_windows(read_audio(), request), allow_nan=False))
else:
    segments, info = model.transcribe(
        read_audio(), word_timestamps=True, beam_size=int(os.getenv("FORGE_BEAM",4)),
        condition_on_previous_text=False, temperature=0,
        vad_filter=True, vad_parameters=dict(min_silence_duration_ms=500))
    words = [dict(text=w.word.strip(), start=w.start, end=w.end, confidence=w.probability)
             for s in segments for w in s.words if w.word.strip()]
    print(json.dumps(dict(language=info.language, words=words)))
