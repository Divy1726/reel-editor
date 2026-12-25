#!/usr/bin/env python3
"""ReelForge stage-two + core-six prop-contact stress test.
Replica geometry is taken 1:1 from reel-editor-latest/src/rig/m2d/{rig,poses,engine}.js
(buildDefaultRig metrics, pose hand targets, prop part). Real-card sheets snapshot
current PNG cards (other teams still editing generators -> read-only here)."""
import json, csv, math, os, datetime
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/workspace/typ-reel/stage-two-peak")
OUT = os.path.join(ROOT, "stress-test"); os.makedirs(OUT, exist_ok=True)
CORE = os.path.expanduser("~/workspace/typ-reel/2d-engine/characters/previews")

# slug, show, kind, card png, anatomy notes (ear/mouth/chin/hair/hand/body modifiers)
CAST = [
 ("joey","Friends","adult",f"{ROOT}/friends/joey.png","broad shoulders; stubble jaw; sandwich native"),
 ("rachel","Friends","adult",f"{ROOT}/friends/rachel.png","long hair over ears; handbag native"),
 ("monica","Friends","adult",f"{ROOT}/friends/monica.png","long centre-part hair over ears; spatula native"),
 ("dekisugi","Doraemon","kid",f"{ROOT}/doraemon-show/dekisugi.png","book native; neat side-part, ears visible"),
 ("shizuka","Doraemon","kid",f"{ROOT}/doraemon-show/shizuka.png","twin puffs over ears; violin native (chin+bow)"),
 ("nobita","Doraemon","kid",f"{ROOT}/doraemon-show/nobita.png","huge round glasses; cry native"),
 ("shinchan","Shinchan","kid",f"{ROOT}/shinchan/shinchan.png","potato head, tiny ears, huge mouth"),
 ("nene","Shinchan","kid",f"{ROOT}/shinchan/nene.png","pigtails over ears; rabbit native (2-hand)"),
 ("ai-chan","Shinchan","kid",f"{ROOT}/shinchan/ai-chan.png","long blonde hair + huge bow over ears"),
 ("peter","FamilyGuy","adult",f"{ROOT}/family-guy/peter.png","pear belly wider than arm reach x; cleft chin; glasses; stub arms"),
 ("lois","FamilyGuy","adult",f"{ROOT}/family-guy/lois.png","bob hair over ears; scold native"),
 ("brian","FamilyGuy","dog",f"{ROOT}/family-guy/brian.png","muzzle mouth far forward; floppy ear; PAW not hand; martini native"),
 ("johnny-bravo","JohnnyBravo","adult",f"{ROOT}/johnny-bravo/johnny-bravo.png","shoulders ~3x waist; pompadour; sunglasses; flex native"),
 ("mitzi","JohnnyBravo","adult",f"{ROOT}/johnny-bravo/mitzi.png","hair covers one eye+ear; opera gloves; hourglass"),
 ("popeye","Popeye","adult",f"{ROOT}/popeye/popeye.png","huge forearms >> hand; cleft chin; pipe in mouth corner; spinach native"),
 ("olive","Popeye","adult",f"{ROOT}/popeye/olive.png","long neck, long nose, tiny chin, bun; thin arms"),
 ("mean-man","Popeye","adult",f"{ROOT}/popeye/mean-man.png","barrel chest, beard over chin/mouth edge, huge fists"),
 ("clay-boy","Core","core",f"{CORE}/clay-boy.png","big head rx152; identity-locked"),
 ("clay-girl","Core","core",f"{CORE}/clay-girl.png","big head; long hair over ears"),
 ("arlo","Core","core",f"{CORE}/arlo.png","big head; freckles"),
 ("nia","Core","core",f"{CORE}/nia.png","big head; lashes"),
 ("kian","Core","core",f"{CORE}/kian.png","big head"),
 ("mira","Core","core",f"{CORE}/mira.png","big head; side-eye; phone default pose"),
]

SCEN = ["phone-ear","coffee-sip","book-2hand","violin-chin-bow","sandwich-bite","spatula-flip",
 "handbag-shoulder","rabbit-hug","martini-sip","spinach-pour","flex","cry","laugh","scold-point",
 "walk-carry","sit-sofa","hug-partner","phone-look-selfie","glasses-hair-touch","eat-drink-tilt",
 "place-swap-bg","two-char-contact"]

# --- current engine geometry (rig.js buildDefaultRig, non-political branch) ---
headR, torsoH, legL, armU, armF = 150, 230, 210, 130, 125
armReach = armU + armF
shoulder = (headR*0.78, -legL-torsoH+30)          # (117,-410)
headCY = shoulder[1]-headR-18                     # -578
earR = (headR*0.98, headCY+headR*0.1)             # (147,-563)
mouth = (0, headCY+headR*0.58)                    # (0,-491)
chin = (0, headCY+headR*1.025)
def hand(target): return (shoulder[0]+target[0]*armReach, shoulder[1]+target[1]*armReach)
phone_hand = hand((0.52,-0.62)); coffee_hand = hand((0.30,-0.35))
# prop part: parent handR offset y+30, size 90x160, z70 (above hand z67); PROPS offset never applied in engine.js
phone_prop = (phone_hand[0], phone_hand[1]+30)
coffee_prop = (coffee_hand[0], coffee_hand[1]+30)
def dist(a,b): return round(math.hypot(a[0]-b[0], a[1]-b[1]))
GEO = {
 "metrics_all_23_identical": dict(headR=headR,torsoH=torsoH,legL=legL,armReach=armReach,shoulder=shoulder,headCY=headCY,earR=earR,mouth=mouth,chin=chin),
 "phone_call_hand": phone_hand, "phone_prop_center": phone_prop,
 "phone_center_to_ear_px": dist(phone_prop,earR),
 "phone_left_edge_to_ear_gap_px": round((phone_prop[0]-45)-earR[0]),
 "coffee_sip_hand": coffee_hand, "coffee_prop_center": coffee_prop,
 "coffee_center_to_mouth_px": dist(coffee_prop,mouth),
 "sit_hipsY_fixed":150, "sit_leg_swing_rad":-1.25,
 "note":"units = rig units, ref height ~728 (head top -728..0); 100px ~ 14% of body height",
}

# --- matrix scoring: engine support today ---
# base: (status, reason) ; per-character overrides appended
BASE = {
 "phone-ear":("FAIL",f"fixed hand target, not ear-solved; phone edge {GEO['phone_left_edge_to_ear_gap_px']}px from ear, centre {GEO['phone_center_to_ear_px']}px; prop z70 over hair z60, ear z38 behind head z40"),
 "coffee-sip":("FAIL",f"fixed hand target, not mouth-solved; mug centre {GEO['coffee_center_to_mouth_px']}px from mouth (beside cheek in air); PROPS offset ignored by engine"),
 "book-2hand":("UNSUPPORTED","no book prop, no propL, single prop part parented handR only; no 2-hand pose"),
 "violin-chin-bow":("UNSUPPORTED","no violin/bow props; needs chin-rest contact + left hand on neck + bow hand, 3 contacts"),
 "sandwich-bite":("UNSUPPORTED","no sandwich prop in PROPS (phone/coffee/laptop/map only); bite needs mouth contact + fingers-over-front z-split"),
 "spatula-flip":("UNSUPPORTED","no spatula prop / handle-grip hand shape; flip needs wrist rotation, prop spring only"),
 "handbag-shoulder":("UNSUPPORTED","no handbag prop; strap-on-shoulder anchor does not exist (props parent handR)"),
 "rabbit-hug":("UNSUPPORTED","no rabbit/plush prop; 2-hand squeeze + chest contact not modelled"),
 "martini-sip":("UNSUPPORTED","no martini prop; stem grip != cup-grip; sip needs rim-to-mouth tilt"),
 "spinach-pour":("UNSUPPORTED","no spinach can prop; pour needs can-over-mouth + tilt + stream; 2-hand can squeeze native"),
 "flex":("UNSUPPORTED","no flex pose in POSES; bicep scale/pose-to-pose pop not in pose library"),
 "cry":("WARN","cry expression exists (stage-two) / tears overlay minIntensity .6, but no cry pose (hands-to-face/rub-eyes); tears origin = overlayFx part, not eye anchors"),
 "laugh":("WARN","react-laugh pose exists; head tilt -0.14 only, no head-back/chin-up, mouth scale may clip chin (mouth h .72*headR)"),
 "scold-point":("WARN","angry-point exists; point hand at full reach x1.0 + lean .16, no wag/shake, partner gaze not locked"),
 "walk-carry":("WARN","walkCycle exists; hand x fixed +-0.25 inside wide bodies; no foot-plant/ground contact, no prop-carry variant (prop swings with hand, no stabilise)"),
 "sit-sofa":("FAIL","sit hipsY=150 fixed for all leg lengths; no sofa seat-height anchor, feet float/penetrate; legSwing both -1.25, shin rule max(0,-swing)*.7 bends wrong way for sitting"),
 "hug-partner":("FAIL","hug = arms out sideways (open), no partner chest/shoulder contact anchor, no height-mismatch solve, hands open in air"),
 "phone-look-selfie":("WARN","phone-look pose exists, 2-hand grip shapes but single prop part; gaze phone target {x:.15,y:.85} not tied to prop position"),
 "glasses-hair-touch":("UNSUPPORTED","no glasses-push / hair-toss / comb pose; facepalm hand target fixed, not face-solved"),
 "eat-drink-tilt":("FAIL","no head-back tilt coupled to prop; coffee/martini/spinach tilt + liquid level not modelled"),
 "place-swap-bg":("WARN","8 bg sets x3 variants exist (cafe/home/beach/bedroom/club/library/office/street) but no show sets (Central Perk/dock/gym/school/Kasukabe) in engine; floor_line per set, character scale not re-solved per place; foreground occlusion may cover feet/props"),
 "two-char-contact":("FAIL","no inter-character contact solver at all (hand-on-shoulder, handshake, cheek kiss, push, carry)"),
}
OVERRIDE = {  # slug -> scen -> extra reason (status worsens or specific)
 "brian":{"phone-ear":"floppy ear at side of skull, phone would cover ear+eye; paw cannot phone-grip","coffee-sip":"muzzle mouth ~90px forward of rig mouth anchor","martini-sip":"native card: glass at snout, paw under stem, no stem grip","flex":"dog foreleg flex anatomy absent","walk-carry":"biped walk on dog body, tail absent from rig","hug-partner":"height vs human partner unsolved"},
 "peter":{"walk-carry":"belly width > hand x .25*255=64px from centre: hands inside belly","sit-sofa":"belly vs sofa arm/coffee table collision; stub arms cannot reach lap","phone-ear":"arm reach vs head+belly: hand target inside cheek silhouette","flex":"no bicep definition, stub arm"},
 "johnny-bravo":{"walk-carry":"shoulder width 424px (card) vs rig shoulder +-117: arms inside torso","phone-ear":"pompadour+shades: phone over hair mass, ear hidden","coffee-sip":"tiny waist/huge chest: mug path clips pec","flex":"native flex is signature; engine has no flex pose = signature missing"},
 "popeye":{"coffee-sip":"forearm wider than mug; pipe already in mouth corner collides","spinach-pour":"native card: can floats between forearms, fingers not on can","phone-ear":"forearm occludes ear/face at phone target"},
 "olive":{"coffee-sip":"long nose crosses mug path; tiny chin, mouth anchor too low/wide","phone-ear":"bun+long neck: ear higher than rig ear","sit-sofa":"long legs vs fixed hipsY150: knees up/feet float"},
 "mean-man":{"coffee-sip":"beard over mouth edge: mug clips beard","walk-carry":"barrel chest wider than hand x offset"},
 "shizuka":{"violin-chin-bow":"native card: violin body at chest, NOT chin contact; bow crosses hair","phone-ear":"twin puffs cover ears"},
 "nene":{"rabbit-hug":"native card ok 2-hand, engine cannot reproduce","phone-ear":"pigtails cover ears"},
 "rachel":{"handbag-shoulder":"native card: bag hangs at hip, hand not on handle/strap","phone-ear":"hair mass over ear"},
 "monica":{"spatula-flip":"native card grip ok; engine no spatula","phone-ear":"hair over ear"},
 "joey":{"sandwich-bite":"native card fingers under sandwich; bite-to-mouth path unsolved"},
 "dekisugi":{"book-2hand":"native card: book against hip, gripping hand hidden/behind book"},
 "mitzi":{"phone-ear":"hair covers one eye+ear; glove hand","glasses-hair-touch":"hair-toss is signature; no pose"},
 "lois":{"scold-point":"native scold finger-up; engine angry-point is forward point, different read"},
 "nobita":{"cry":"native cry good; engine tears overlay only","glasses-hair-touch":"glasses push signature absent"},
 "shinchan":{"coffee-sip":"huge mouth/cheeks: mug vs cheek clip","flex":"kid flex = comedy, needs belly/chest puff"},
}
rows=[]
for slug,show,kind,card,note in CAST:
    for scen in SCEN:
        st,why = BASE[scen]
        extra = OVERRIDE.get(slug,{}).get(scen)
        if extra: why = why+" | "+extra
        rows.append(dict(character=slug,show=show,kind=kind,scenario=scen,status=st,reason=why,anatomy=note))
with open(f"{OUT}/matrix.csv","w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
from collections import Counter
counts = Counter(r["status"] for r in rows)
json.dump(dict(generated=datetime.datetime.now().isoformat(),geometry=GEO,counts=dict(counts),
               cast=[c[0] for c in CAST],scenarios=SCEN,rows=rows),open(f"{OUT}/matrix.json","w"),indent=1)
print("matrix",len(rows),counts); print(GEO)

# ---------- replica sheets (schematic rig, faithful coordinates) ----------
def font(s):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p,s)
    return ImageFont.load_default()
def cell(draw,ox,oy,w,h,title,mode):
    # world x[-320,320] y[-760,40] -> cell
    def X(x): return ox+(x+320)/640*w
    def Y(y): return oy+(y+760)/800*h
    draw.rectangle([ox,oy,ox+w,oy+h],outline=(180,180,180),fill=(250,248,240))
    draw.text((ox+6,oy+4),title,fill=(20,20,20),font=font(15))
    # body silhouette (identical for all 23 today)
    draw.ellipse([X(-150),Y(headCY-150),X(150),Y(headCY+154)],outline=(30,30,30),width=3,fill=(255,214,170))
    draw.rectangle([X(-112),Y(shoulder[1]),X(112),Y(-210)],outline=(30,30,30),width=3,fill=(120,160,220))
    draw.line([X(-50),Y(-210),X(-50),Y(0)],fill=(30,30,30),width=7); draw.line([X(50),Y(-210),X(50),Y(0)],fill=(30,30,30),width=7)
    draw.line([X(-320),Y(0),X(320),Y(0)],fill=(120,90,60),width=3)
    for (px,py),lab,col in [(earR,"EAR",(220,0,0)),(mouth,"MOUTH",(220,0,0)),(chin,"CHIN",(160,0,160))]:
        draw.ellipse([X(px)-5,Y(py)-5,X(px)+5,Y(py)+5],fill=col); draw.text((X(px)+7,Y(py)-7),lab,fill=col,font=font(11))
    if mode=="current":
        hp,cp = phone_hand,coffee_hand; pp,mp = phone_prop,coffee_prop
    else:  # anchor-solved fix: phone centre on ear, mug rim on mouth
        pp = (earR[0]+18, earR[1]-6); hp = (pp[0],pp[1]-30)
        mp = (mouth[0]+52, mouth[1]+18); cp = (mp[0]-6,mp[1]-30)
    # phone
    draw.line([X(shoulder[0]),Y(shoulder[1]),X(hp[0]),Y(hp[1])],fill=(200,80,0),width=6)
    draw.rectangle([X(pp[0]-45),Y(pp[1]-80),X(pp[0]+45),Y(pp[1]+80)],outline=(0,0,200),width=3,fill=(170,210,255))
    draw.text((X(pp[0]-40),Y(pp[1]-95)),"PHONE",fill=(0,0,200),font=font(12))
    draw.line([X(pp[0]-45),Y(pp[1]),X(earR[0]),Y(earR[1])],fill=(220,0,0),width=2)
    # mug (drawn at prop-part size 90x160 today = phone-sized mug!)
    draw.line([X(shoulder[0]),Y(shoulder[1]),X(cp[0]),Y(cp[1])],fill=(0,140,80),width=5)
    mw,mh = (45,80) if mode=="current" else (38,34)
    draw.rectangle([X(mp[0]-mw),Y(mp[1]-mh),X(mp[0]+mw),Y(mp[1]+mh)],outline=(0,120,60),width=3,fill=(190,240,210))
    draw.text((X(mp[0]-30),Y(mp[1]+mh+4)),"MUG",fill=(0,120,60),font=font(12))
    draw.line([X(mp[0]-mw),Y(mp[1]-mh),X(mouth[0]),Y(mouth[1])],fill=(220,0,0),width=2)
    return dict(phone_gap=round((pp[0]-45)-earR[0]),mug_gap=dist((mp[0]-mw,mp[1]-mh),mouth))
for mode,name in [("current","sheet1-replica-CURRENT-phone-coffee.png"),("fixed","sheet2-replica-FIXED-anchor-solved.png")]:
    img=Image.new("RGB",(1280,860),(255,255,255)); d=ImageDraw.Draw(img)
    d.text((20,10),f"REPLICA RIG (rig.js/poses.js coordinates, identical skeleton all 23) — {mode.upper()}",fill=(0,0,0),font=font(22))
    g=cell(d,20,50,600,760,f"phone-ear + coffee-sip overlay ({mode})",mode)
    d.text((650,80),f"phone left-edge to ear gap: {g['phone_gap']}px",fill=(220,0,0),font=font(20))
    d.text((650,120),f"mug rim to mouth distance: {g['mug_gap']}px",fill=(220,0,0),font=font(20))
    notes = (["CURRENT: hand targets fixed in arm units,","never solved to ear/mouth anchors.","Prop part 90x160 for every prop (mug = phone size),","z70 above hand z67: fingers never wrap front.","Ear z38 behind head z40 / hair z60.","PROPS offset (phone y-40, coffee 6,-26) never","applied in engine.js - only rotation read."]
             if mode=="current" else
             ["FIXED (prop-contact-anchors.json):","hand target = solve(prop contact point ->","ear/mouth anchor per character),","per-prop size, fingers-over z-split,","hair-tuck layer under phone, ear anchor exported."])
    for i,t in enumerate(notes): d.text((650,180+i*30),t,fill=(30,30,30),font=font(18))
    img.save(f"{OUT}/{name}"); print(name,g)

# ---------- real-card sheets ----------
def sheet(cards,cols,cw,ch,name,title,crop=None):
    rowsn=math.ceil(len(cards)/cols)
    img=Image.new("RGB",(cols*cw,rowsn*ch+44),(255,255,255)); d=ImageDraw.Draw(img)
    d.text((14,10),title,fill=(0,0,0),font=font(22))
    for i,(slug,path) in enumerate(cards):
        x,y=(i%cols)*cw,44+(i//cols)*ch
        try:
            im=Image.open(path).convert("RGB")
            if crop: im=im.crop((int(im.width*crop[0]),int(im.height*crop[1]),int(im.width*crop[2]),int(im.height*crop[3])))
            im.thumbnail((cw-8,ch-30)); img.paste(im,(x+4,y+24))
        except Exception as e:
            d.text((x+8,y+40),f"MISSING {e}",fill=(220,0,0),font=font(14))
        d.text((x+8,y+4),slug,fill=(0,0,0),font=font(17))
        d.rectangle([x,y,x+cw-1,y+ch-1],outline=(190,190,190))
    img.save(f"{OUT}/{name}"); print(name,img.size)
cards=[(c[0],c[3]) for c in CAST]
sheet(cards,6,300,470,"sheet3-real-cards-all23.png",f"REAL CARDS snapshot {datetime.datetime.now():%H:%M} - 17 stage-two + core 6 (generators still being edited)")
sheet(cards,6,300,320,"sheet4-real-cards-head-hands-crop.png","HEAD/HANDS CROP (top 55%) - grip/hair/chin audit",crop=(0.08,0.02,0.92,0.57))
sheet(cards,6,300,320,"sheet5-real-cards-prop-zone-crop.png","PROP ZONE CROP (35-85% height) - native prop grip audit",crop=(0.05,0.35,0.95,0.85))
print("done")
