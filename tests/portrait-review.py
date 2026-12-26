"""Decode every frame of the local proof exports and collect matched crops."""
from pathlib import Path
import cv2
import numpy as np

base=Path(".local/refine")
for actor in ("rachel","brian","pair","timeline"):
    if actor=="timeline" and not (base/"timeline.mp4").exists():
        continue
    folder=base/actor if actor!="timeline" else base
    rows=[]
    for name in (["timeline"] if actor=="timeline" else ["before","after"] + (["slow"] if actor!="pair" else [])):
        cap=cv2.VideoCapture(str(folder/(name+".mp4")))
        count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        assert count>0
        ids=[int(count*x) for x in [.06,.27,.55,.83]]
        if actor=="rachel": ids=[24,105,181,349]
        if actor=="brian": ids=[17,143,220,410]
        grabs=[]
        brush=[]
        for i in range(count):
            ok,im=cap.read()
            assert ok and im.shape==(1920,1080,3),(actor,name,i)
            if name=="timeline" and i in [80,95,106,117,128,139]:
                brush.append(cv2.resize(im[420:1340,510:1080],(285,460)))
            if i in ids:
                if actor in ("rachel","brian"):
                    crop=im[230:1230,40:1040]
                    if name!="slow":cv2.imwrite(str(folder/(name+str(i)+".png")),im)
                else:crop=im[260:1340,:]
                grabs.append(cv2.resize(crop,(600,600),interpolation=cv2.INTER_AREA))
        cap.release()
        if brush:cv2.imwrite(str(base/"timeline-contact.png"),np.hstack(brush))
        row=np.hstack(grabs)
        if name=="slow":assert np.array_equal(row,rows[-1])
        else:rows.append(row)
        print(actor,name,count,flush=True)
    cv2.imwrite(str(folder/"compare.png"),np.vstack(rows))
