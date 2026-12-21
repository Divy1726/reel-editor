"""Install only the English Turbo checkpoints, resumably, under .local."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from models import ROOT, get, CHUNK, verify

DEST=ROOT/"speech"/"model"
URL="https://huggingface.co/ResembleAI/chatterbox-turbo/resolve/749d1c1a46eb10492095d68fbcf55691ccf137cd/"
FILES=[
("t3_turbo_v1.safetensors",1915480052,"fcf1f8c1d651bb7e3acd69ee5be269b4ac10c02980b7708213d598bc9f7cdf87"),
("s3gen_meanflow.safetensors",1064875036,"d65cb687a2ed581ee6cc297e919ffefa63386944f42364ae13b78a594945514f"),
("ve.safetensors",5695784,"f0921cab452fa278bc25cd23ffd59d36f816d7dc5181dd1bef9751a7fb61f63c"),
("conds.pt",169454,"b1852099306fd6a7814eb9d0bd10186caba7249596cc23868f78a0eefbfa5033"),
("vocab.json",999186,"a15dd0028acd1dd2c1c2394c80e1de8f3f12a0e4"),
("merges.txt",456318,"226b0752cac7789c48f0cb3ec53eda48b7be36cc"),
("added_tokens.json",418,"fd85325cdfafc690469b6f0e8aeb5cf4649c1450"),
("special_tokens_map.json",470,"b2d2dbc845800c78fe98656af927d831ab4ff7b7"),
("tokenizer_config.json",3878,"58bc759ea7dab3dd5442f0500e493f170eeba67f"),
("t3_turbo_v1.yaml",8457,"ff62b05c534a082aa5c5399c98986b8450205cc8")]
def install(name,size,sha):
    output=DEST/name
    partial=DEST/(name+".pending")
    parts=[]
    if not output.exists():
        parts=[(URL+name,DEST/(name+"."+str(i)+".part"),i,min(i+CHUNK,size)-1) for i in range(0,size,CHUNK)]
        with ThreadPoolExecutor(10) as workers:
            for i,_ in enumerate(workers.map(get,parts)):
                if i%25==0: print(name,i+1,"/",len(parts),flush=True)
        with partial.open("wb") as f:
            for _,part,*_ in parts:
                f.write(part.read_bytes())
    file=partial if parts else output
    if len(sha)==64:
        verify(file,size,sha)
    else:
        blob=b"blob "+str(size).encode()+b"\0"+file.read_bytes()
        if hashlib.sha1(blob).hexdigest()!=sha: raise ValueError(name+" download failed verification")
    if parts:
        partial.replace(output)
        for _,part,*_ in parts: part.unlink()
    print("Verified",name,flush=True)

if __name__=="__main__":
    DEST.mkdir(parents=True,exist_ok=True)
    for spec in FILES: install(*spec)
