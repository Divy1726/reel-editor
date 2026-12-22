"""Fetch the pinned local models. Existing installs verify offline."""
import concurrent.futures as futures
import hashlib
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1] / ".local/ai"
SPEECH = "Systran/faster-whisper-small/resolve/536b0662742c02347bc0e980a01041f333bce120"
DIRECTOR = "Qwen/Qwen3-4B-GGUF/resolve/bc640142c66e1fdd12af0bd68f40445458f3869b"
VISION = "Xenova/clip-vit-base-patch32/resolve/6b7c523703ae26e39be4b03774966f8571c7f523"
CHUNK = 4 * 1024 * 1024
FILES = [
    (VISION, "tokenizer.json", 2224119, "F7F3B7AF117D467B58374797691A6438D3E6B9E9CEF800DFD5DCED7F697A90CD"),
    (VISION, "onnx/vision_model_quantized.onnx", 89117001, "583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299"),
    (VISION, "onnx/text_model_quantized.onnx", 64504507, "73baab855d406190da9faa498cfedf65f15cf309f4cc7385b7b032e6d08e5c3a"),
    (SPEECH, "config.json", 2370, "B55496AC7940A7AE47D2C01EAB40EDFD8701FEEC1229D9CCE3B40014383FB828"),
    (SPEECH, "tokenizer.json", 2203239, "FB7B63191E9BB045082C79FD742A3106A12C99513AB30DF4A0D47FA6CB6FD0AB"),
    (SPEECH, "vocabulary.txt", 459861, "34CE3FE1C5041027B3F8D42912270993F986DBC4BB34CF27F951E34A1E453913"),
    (SPEECH, "model.bin", 483546902, "3e305921506d8872816023e4c273e75d2419fb89b24da97b4fe7bce14170d671"),
    (DIRECTOR, "Qwen3-4B-Q4_K_M.gguf", 2497280256, "7485fe6f11af29433bc51cab58009521f205840f5b4ae3a32fa7f92e8534fdf5"),
]


def get(task):
    url, chunk, start, end = task
    size = end - start + 1
    for trial in range(12):
        have = chunk.stat().st_size if chunk.exists() else 0
        if have == size:
            return
        if have > size:
            raise RuntimeError(f"Unexpected range size for {chunk}")
        result = subprocess.run([
            "curl.exe", "-fsSL", "--max-time", "100", "--connect-timeout", "18",
            "-r", f"{start+have}-{end}", url,
        ], capture_output=True)
        if result.stdout and len(result.stdout) <= size - have:
            with chunk.open("ab") as stream:
                stream.write(result.stdout)
            if chunk.stat().st_size == size:
                return
        else:
            time.sleep(2 + trial)
    raise RuntimeError(str(chunk) + " " + result.stderr.decode(errors="replace"))


def verify(path, size, sha):
    with path.open("rb") as stream:
        actual = hashlib.file_digest(stream, "sha256").hexdigest()
    if path.stat().st_size != size or actual != sha.lower():
        raise ValueError(f"Checksum mismatch for {path}. Move the incomplete model and its parts aside and retry.")


def install(repo, name, size, sha):
    out = ROOT / ("director.gguf" if repo == DIRECTOR else "voice/" + name)
    if repo == VISION:
        out = ROOT / "vision" / Path(name).name
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.is_file():
        verify(out, size, sha)
        return
    url = f"https://huggingface.co/{repo}/{name}"
    parts = [(url, Path(str(out) + f".{start}.part"), start, min(start+CHUNK, size)-1)
             for start in range(0, size, CHUNK)]
    with futures.ThreadPoolExecutor(8) as pool:
        for k, _ in enumerate(pool.map(get, parts)):
            if k % 10 == 0:
                print(name, k+1, "/", len(parts), flush=True)
    # Mark the model ready only after all bytes have been verified.
    pending = Path(str(out) + ".pending")
    with pending.open("wb") as stream:
        for _, chunk, _, _ in parts:
            stream.write(chunk.read_bytes())
    verify(pending, size, sha)
    pending.replace(out)
    for _, chunk, _, _ in parts:
        chunk.unlink()


if __name__ == "__main__":
    for spec in FILES:
        install(*spec)
        print("Verified", spec[1], flush=True)
