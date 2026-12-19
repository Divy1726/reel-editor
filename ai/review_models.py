"""Optional CPU visual reasoning backend. Keep all files inside .local."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from models import ROOT, get, verify, CHUNK
from concurrent.futures import ThreadPoolExecutor
import subprocess
import zipfile

folder = ROOT / "review"
repo = "https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF/resolve/5037fcf163dd95d1e41d1974465f0898ed108ca2/"
runtime = "https://github.com/ggml-org/llama.cpp/releases/download/b8400/llama-b8400-bin-win-cpu-x64.zip"
files = [
    (repo+"Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf","vision.gguf",1929901056,"d02fe9b69ad8cadbbd228e387667af66612c44bed29ffc8eb1e7caf9ac486c12"),
    (repo+"mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf","mmproj.gguf",844757728,"980c9b2f78c04e6cff93d277ada09e768394f112d75db3b4e9dea8a69f9fb904"),
    (runtime,"cpu.zip",37459562,"52147e47694608f7641dfac9b9fdfb34468107e641e8dffaa35424c1118116cd")
]

def install(url,name,size,sha):
    out=folder/name
    if not out.is_file():
        pending=folder/(name+".pending")
        if name=="cpu.zip":
            subprocess.run(["curl.exe","--retry","2","-fsSL",url,"-o",str(pending)],check=True)
            parts=[]
        else:
            parts=[(url,folder/f"{name}.{start}.part",start,min(start+CHUNK,size)-1) for start in range(0,size,CHUNK)]
            with ThreadPoolExecutor(8) as pool:
                for i,_ in enumerate(pool.map(get,parts)):
                    if i%40==0:
                        print(name,i+1,"/",len(parts),flush=True)
            with pending.open("wb") as f:
                for _,part,_,_ in parts:
                    f.write(part.read_bytes())
        verify(pending,size,sha)
        pending.replace(out)
        for _,part,_,_ in parts:
            part.unlink()
    else:
        verify(out,size,sha)
    if name=="cpu.zip":
        with zipfile.ZipFile(out) as z:
            for member in z.namelist():
                short=member.split("/")[-1]
                if short.endswith(".dll") or short=="llama-mtmd-cli.exe":
                    (folder/short).write_bytes(z.read(member))
        if not (folder/"llama-mtmd-cli.exe").exists():
            raise RuntimeError("Missing vision executable")
    print("Verified",name,flush=True)

if __name__=="__main__":
    folder.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(2) as jobs:
        results=[jobs.submit(install,*f) for f in reversed(files)]
        for r in results:
            r.result()
