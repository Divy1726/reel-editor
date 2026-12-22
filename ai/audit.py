"""Inspect the actual muxed preview. Frame metrics are exhaustive, OCR is sampled."""
import base64
import json
import sys
import tempfile
import shutil
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from study import Reader, av, cv, np, inspect


def recognize(reader, frame):
    dark, rows, _, gray = inspect(frame)
    if dark < .27:
        rows = inspect(255-frame)[1] or rows
    words = []
    for x, y, w, h in rows[:7]:
        crop = frame[max(0,y-3):y+h+3, max(0,x-3):x+w+3]
        word = reader.read(crop)
        if word:
            words.append(word)
    return {"kind":reader.classify(frame), "text":" ".join(words)[:200],
            "contrast":round(float(gray.std()),1), "rows":len(rows)}


def audio_report(file):
    file.seek(0)
    with av.open(file,format="mp4",options={"protocol_whitelist":"pipe,file"}) as container:
        if not container.streams.audio:
            return None
        converter=av.AudioResampler(format="flt",layout="mono",rate=16000)
        chunks=[]
        total=0
        peak=0.
        for frame in container.decode(audio=0):
            peak=max(peak,float(np.abs(frame.to_ndarray()).max()))
            for piece in converter.resample(frame):
                total+=piece.samples
                if total>16000*620:
                    raise ValueError("Audio too long")
                chunks.append(piece.to_ndarray().ravel())
        if not chunks or total<320:
            return None
        audio=np.concatenate(chunks)[:total//320*320].reshape(-1,320)
        levels=np.sqrt((audio**2).mean(axis=1))
        db=np.rint(20*np.log10(np.maximum(1e-5,levels))).astype(int)
        return {"peak":round(peak,4),"seconds":round(total/16000,3),"db":db.tolist()}


def analyze(file, req):
    times=sorted(set(float(t) for t in req["times"]))[:80]
    runs=[]
    frames=0
    picks=[]
    start=None
    end=0
    previous=None
    jumps=[]
    file.seek(0)
    with av.open(file,format="mp4",options={"protocol_whitelist":"pipe,file"}) as container:
        stream=container.streams.video[0]
        if stream.codec_context.width*stream.codec_context.height>4200000:
            raise ValueError("Invalid preview")
        fps=float(stream.average_rate)
        for frame in container.decode(video=0):
            frames+=1
            t=frame.time
            if frames>37500 or t>620:
                raise ValueError("Preview too long")
            # Work on every decoded frame without retaining the video in RAM.
            gray=frame.reformat(width=144,height=144,format="gray").to_ndarray()
            if gray.std()<2.5:
                if start is None:
                    start=t
            elif start is not None:
                if t-start>=.14:
                    runs.append([round(start,3),round(t,3)])
                start=None
            if previous is not None and cv.absdiff(previous,gray).mean()>145:
                jumps.append(round(t,3))
            previous=gray
            if times and t+.5/fps>=times[0]:
                target=times.pop(0)
                scale=min(1,520/max(frame.width,frame.height))
                img=frame.reformat(width=int(frame.width*scale),height=int(frame.height*scale),format="bgr24").to_ndarray()
                picks.append((target,img))
            end=t+1/fps
        if start is not None and end-start>=.14:
            runs.append([round(start,3),round(end,3)])
    report={"frames":frames,"seconds":round(end,3),"flat":runs[:150],"flashes":jumps[:300],
            "audio":audio_report(file),"samples":[]}
    reader=Reader() if req.get("deep") else None
    for t,img in picks:
        result={"at":t}
        if reader:
            result.update(recognize(reader,img))
        else:
            result["contrast"]=round(float(img.std()),1)
        thumb=cv.resize(img,None,fx=.6,fy=.6,interpolation=cv.INTER_AREA)
        result["image"]="data:image/jpeg;base64,"+base64.b64encode(cv.imencode(".jpg",thumb)[1]).decode()
        report["samples"].append(result)
    return report


def main():
    src=sys.stdin.buffer
    n=int.from_bytes(src.read(4),"little")
    if not 0<n<12000:
        raise ValueError("Invalid header")
    req=json.loads(src.read(n))
    if req.get("images"):
        reader=Reader()
        results=[]
        for size in req["images"][:12]:
            if not 0<size<1200000:
                raise ValueError("Invalid image")
            frame=cv.imdecode(np.frombuffer(src.read(size),dtype=np.uint8),cv.IMREAD_COLOR)
            if frame is None or max(frame.shape)>1200:
                raise ValueError("Expected a small crop")
            results.append(recognize(reader,frame))
        return {"images":results}
    with tempfile.TemporaryFile() as file:
        shutil.copyfileobj(src,file)
        return analyze(file,req)


if __name__=="__main__":
    print(json.dumps(main(),allow_nan=False))
