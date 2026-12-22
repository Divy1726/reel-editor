"""Install pinned GPU runtimes. Models and CPU runtimes remain in place."""
from pathlib import Path
import base64
import hashlib
import shutil
import subprocess
import tarfile
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1] / ".local" / "ai"
director = root / "node_modules/@node-llama-cpp/win-x64-vulkan"
visual = root / "vulkan"


def fetch(url, path, expected, algorithm="sha256"):
    subprocess.run(["curl.exe", "-fsSL", "--retry", "4", "--retry-all-errors",
                    "--max-time", "300", "--proto", "=https", url, "-o", str(path)], check=True)
    with path.open("rb") as file:
        if hashlib.file_digest(file, algorithm).hexdigest() != expected:
            raise ValueError("Runtime checksum failed")


def install(directory):
    print("Installing Vulkan for Qwen Director", flush=True)
    package = directory / "director.tgz"
    fetch("https://registry.npmjs.org/@node-llama-cpp/win-x64-vulkan/-/win-x64-vulkan-3.22.4.tgz",
          package, base64.b64decode("rkiHcMF+vr/kNn7yPGR5dtrtCCUn48iUNz/oCsk5rl1bdQ86zIVpg/FvyQMb1a8gdO9iBqELJLjXWGkFvMUqzg==").hex(), "sha512")
    with tarfile.open(package) as tar:
        for item in tar:
            name = Path(item.name)
            if not item.isfile() or name.is_absolute() or ".." in name.parts or name.parts[0] != "package":
                continue
            out = director / name.relative_to("package")
            out.parent.mkdir(parents=True, exist_ok=True)
            with tar.extractfile(item) as src, out.open("wb") as dest:
                shutil.copyfileobj(src, dest)
    print("Installing Vulkan for Qwen Vision", flush=True)
    archive = directory / "vision.zip"
    fetch("https://github.com/ggml-org/llama.cpp/releases/download/b8400/llama-b8400-bin-win-vulkan-x64.zip",
          archive, "7b416988a7f3a1668157c0b69ea697280e642ef59e68a90a14d2bb03950a940f")
    visual.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive) as z:
        for item in z.namelist():
            name = Path(item).name
            if name.endswith(".dll") or name == "llama-mtmd-cli.exe" or name.lower().startswith("license"):
                (visual / name).write_bytes(z.read(item))
    if not (visual / "llama-mtmd-cli.exe").is_file() or not (director / "package.json").exists():
        raise RuntimeError("Incomplete Vulkan binaries")
    print("Verified GPU runtime downloads", flush=True)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=root) as directory:
        install(Path(directory))
