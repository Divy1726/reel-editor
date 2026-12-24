"""Optional English word refinement. Read a local align packet on stdin."""
import json
import os
import site
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / ".local" / "ai"


def align(stream):
    size = int.from_bytes(stream.read(4), "little")
    if not 0 < size < 60000:
        raise ValueError("Invalid alignment header")
    lines = json.loads(stream.read(size))["lines"]
    if not 1 <= len(lines) <= 240:
        raise ValueError("Invalid line count")
    model_dir = ROOT / "word-model" / "hub" / "checkpoints"
    if not (model_dir / "wav2vec2_fairseq_base_ls960_asr_ls960.pth").is_file():
        raise FileNotFoundError("Install local word alignment first")
    site.addsitedir(str(ROOT / "speech" / "venv" / "Lib" / "site-packages"))
    sys.path.insert(0, str(ROOT / "word-sync"))
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TORCH_HOME"] = str(ROOT / "word-model")
    import numpy as np
    import torch
    from whisperx.alignment import align as force, load_align_model
    torch.set_num_threads(max(1, min(4, int(os.getenv("FORGE_THREADS", "4")))))
    audio = np.frombuffer(stream.read(), dtype="<i2").astype(np.float32) / 32768
    model, metadata = load_align_model("en", "cpu", model_name="WAV2VEC2_ASR_BASE_960H")
    results = []
    with torch.inference_mode():
        for line in lines:
            start, end = float(line["start"]), float(line["end"])
            if not 0 <= start < end <= len(audio)/16000 + .02 or end-start > 30:
                results.append([])
                continue
            segment = {"start": start, "end": end, "text": line["text"]}
            aligned = force([segment], model, metadata, audio, "cpu")
            results.append([[word.get("start"), word.get("score", 0)]
                            for word in aligned["word_segments"]])
    return {"aligner": "WhisperX", "rows": results}


if __name__ == "__main__":
    print(json.dumps(align(sys.stdin.buffer), allow_nan=False))
