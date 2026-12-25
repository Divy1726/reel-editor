#!/usr/bin/env python3
import random, os
OUT=os.path.dirname(os.path.abspath(__file__))
O='stroke="#211712" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"'
o5='stroke="#211712" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
o4='stroke="#211712" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'
o3='stroke="#211712" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
thin='stroke="#211712" stroke-width="2.5" fill="none" stroke-linecap="round"'

def grain(seed):
    r=random.Random(seed); s=[]
    for i in range(260):
        x,y=r.uniform(4,596),r.uniform(4,896); l=r.uniform(2,7)
        s.append(f'<path d="M{x:.0f} {y:.0f} l{l:.0f} {r.uniform(-2,2):.0f}" stroke="#000" stroke-width="1" opacity="0.05"/>')
    return ''.join(s)

def bricks():
    s=['<rect width="600" height="900" fill="#7a4a38"/>']
    # teal upper wash patches + brick courses
    for row in range(18):
        y=row*42; off=-40 if row%2 else 0
        for col in range(8):
            x=off+col*84
            c=["#8a5540","#7d4c39","#935f45","#84503c"][(row+col)%4]
            s.append(f'<rect x="{x+3}" y="{y+3}" width="78" height="36" rx="4" fill="{c}" stroke="#5d3628" stroke-width="3"/>')
    s.append('<rect width="600" height="760" fill="#2e5f5a" opacity="0.18"/>')
    return ''.join(s)

def floor_rug():
    s=['<path d="M0 742 L600 742 L600 900 L0 900Z" fill="#6e4a2f" stroke="#211712" stroke-width="5"/>']
    for i,x in enumerate(range(-80,700,86)):
        s.append(f'<path d="M{x} 900 L{x+70} 742" stroke="#4e331f" stroke-width="4"/>')
    for y in (782,826,868):
        s.append(f'<path d="M0 {y} L600 {y}" stroke="#4e331f" stroke-width="3" opacity=".7"/>')
    s.append('<ellipse cx="300" cy="852" rx="238" ry="42" fill="#8e3b34" stroke="#211712" stroke-width="5"/>'
             '<ellipse cx="300" cy="852" rx="196" ry="30" fill="none" stroke="#d9a45b" stroke-width="4" stroke-dasharray="10 7"/>'
             '<ellipse cx="300" cy="852" rx="120" ry="17" fill="none" stroke="#e8cf9a" stroke-width="3"/>')
    return ''.join(s)

def window(x,y,w,h,flip=False):
    # dark green Central Perk window, panes, PERK lettering, street hint
    s=[f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#bcd3d6" {O}/>'
       f'<rect x="{x+10}" y="{y+10}" width="{w-20}" height="{h-20}" fill="#cfe0dc" stroke="#274d3d" stroke-width="4"/>']
    # buildings / skyline hint
    s.append(f'<path d="M{x+14} {y+h-70} v-70 h34 v40 h28 v-90 h36 v120Z" fill="#8fb0ad" opacity=".75"/>'
             f'<path d="M{x+w-110} {y+h-70} v-110 h42 v60 h30 v50Z" fill="#7ea39e" opacity=".7"/>')
    for i in range(1,3):
        s.append(f'<path d="M{x+w*i/3:.0f} {y+8} V{y+h-8}" stroke="#274d3d" stroke-width="7"/>')
    s.append(f'<path d="M{x+8} {y+h/2:.0f} H{x+w-8}" stroke="#274d3d" stroke-width="7"/>'
             f'<path d="M{x+22} {y+h-26} L{x+w*0.45:.0f} {y+26}" stroke="#fff" stroke-width="10" opacity=".35" stroke-linecap="round"/>'
             f'<text x="{x+w/2:.0f}" y="{y+52}" font-family="Georgia,serif" font-size="27" font-weight="bold" fill="#274d3d" text-anchor="middle" letter-spacing="3">PERK</text>'
             f'<text x="{x+w/2:.0f}" y="{y+h-22}" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#274d3d" text-anchor="middle" letter-spacing="2">CENTRAL</text></g>')
    return ''.join(s)

def counter(x,y,w,side=1):
    # service counter + espresso machine + cups + menu board above
    s=[f'<g><rect x="{x}" y="{y-118}" width="{w}" height="92" rx="6" fill="#24312c" {o5}/>'
       f'<text x="{x+w/2:.0f}" y="{y-92}" font-family="Georgia,serif" font-size="17" fill="#f0d9a0" text-anchor="middle" letter-spacing="2">MENU</text>']
    for i,lab in enumerate(["LATTE  3","MOCHA  4","TEA    2"]):
        s.append(f'<text x="{x+16}" y="{y-66+i*20}" font-family="monospace" font-size="13" fill="#e8e2cf">{lab}</text>')
    # espresso machine
    mx=x+12
    s.append(f'<rect x="{mx}" y="{y-8}" width="92" height="58" rx="8" fill="#9aa3a8" {o5}/>'
             f'<rect x="{mx+10}" y="{y+2}" width="72" height="18" rx="4" fill="#5d686e" {o3}/>'
             f'<circle cx="{mx+24}" cy="{y+36}" r="7" fill="#c1272d" {o3}/><circle cx="{mx+48}" cy="{y+36}" r="7" fill="#2e5f5a" {o3}/>'
             f'<path d="M{mx+70} {y+28} v18 h14" fill="none" stroke="#211712" stroke-width="5"/>'
             f'<path d="M{mx+18} {y-8} v-12 M{mx+42} {y-8} v-12 M{mx+66} {y-8} v-12" stroke="#211712" stroke-width="4"/>')
    # cups stack
    cx=x+w-52
    for i in range(3):
        s.append(f'<path d="M{cx} {y+34-i*16} h38 l-5 15 h-28Z" fill="#f4efe4" {o3}/>')
    # counter body
    s.append(f'<path d="M{x-8} {y+50} H{x+w+8} L{x+w-4} {y+318} H{x+4}Z" fill="#5d3d26" {O}/>'
             f'<rect x="{x-14}" y="{y+40}" width="{w+28}" height="20" rx="6" fill="#8a5f38" {o5}/>')
    for i in range(4):
        px=x+18+i*(w-30)/3
        s.append(f'<rect x="{px:.0f}" y="{y+76}" width="{(w-70)/3:.0f}" height="196" rx="5" fill="#6e4a2f" stroke="#3d2817" stroke-width="4"/>')
    s.append('</g>')
    return ''.join(s)

def couch(x,y,w):
    h=150
    s=[f'<g><path d="M{x} {y+38} Q{x} {y} {x+42} {y} H{x+w-42} Q{x+w} {y} {x+w} {y+38} V{y+h} H{x}Z" fill="#d97a2b" {O}/>'
       f'<path d="M{x+w-70} {y+6} H{x+w-42} Q{x+w} {y} {x+w} {y+38} V{y+h} H{x+w-70}Z" fill="#b85f1e" opacity=".65"/>']
    for i in range(3):
        cx=x+38+i*(w-76)/3
        s.append(f'<rect x="{cx:.0f}" y="{y+22}" width="{(w-92)/3:.0f}" height="72" rx="16" fill="#e8893a" {o4}/>')
        for bx in (0.3,0.7):
            s.append(f'<circle cx="{cx+(w-92)/3*bx:.0f}" cy="{y+58}" r="4" fill="#9c521c"/>')
    # seat cushions + rolled arms
    s.append(f'<rect x="{x+34}" y="{y+96}" width="{w-68}" height="42" rx="14" fill="#e8893a" {o4}/>'
             f'<path d="M{x+w/2:.0f} {y+98} V{y+136}" stroke="#9c521c" stroke-width="4"/>'
             f'<ellipse cx="{x+24}" cy="{y+78}" rx="30" ry="58" fill="#cf7026" {O}/>'
             f'<ellipse cx="{x+w-24}" cy="{y+78}" rx="30" ry="58" fill="#c26620" {O}/>'
             f'<circle cx="{x+24}" cy="{y+42}" r="17" fill="#e8893a" {o4}/><circle cx="{x+w-24}" cy="{y+42}" r="17" fill="#dd7f30" {o4}/></g>')
    return ''.join(s)

def coffee_table(x,y):
    return (f'<g><ellipse cx="{x+70}" cy="{y+86}" rx="86" ry="13" fill="#000" opacity=".18"/>'
      f'<path d="M{x+18} {y+38} L{x+8} {y+88} M{x+122} {y+38} L{x+132} {y+88}" stroke="#3d2817" stroke-width="9" stroke-linecap="round"/>'
      f'<rect x="{x}" y="{y+18}" width="140" height="24" rx="8" fill="#7a5230" {o5}/>'
      f'<path d="M{x+8} {y+30} H{x+132}" stroke="#4e331f" stroke-width="3"/>'
      # magazine
      f'<g transform="rotate(-8 {x+38} {y+12})"><rect x="{x+12}" y="{y-2}" width="52" height="24" rx="3" fill="#e8cf9a" {o3}/><path d="M{x+18} {y+6} h38 M{x+18} {y+13} h28" stroke="#8e3b34" stroke-width="3"/></g>'
      # mug + steam + saucer
      f'<ellipse cx="{x+102}" cy="{y+20}" rx="26" ry="7" fill="#e8e2cf" {o3}/>'
      f'<path d="M{x+86} {y-8} h32 l-4 26 h-24Z" fill="#2e7f76" {o4}/>'
      f'<path d="M{x+118} {y-2} q20 4 12 16 q-6 9 -16 5" fill="none" stroke="#211712" stroke-width="4"/>'
      f'<ellipse cx="{x+102}" cy="{y-8}" rx="16" ry="5" fill="#4a2c18" {o3}/>'
      f'<path d="M{x+94} {y-20} q-7 -12 2 -22 M{x+108} {y-20} q8 -12 0 -24" fill="none" stroke="#fff" stroke-width="4" opacity=".85" stroke-linecap="round"/></g>')

def lamp(x,y):
    return (f'<g><path d="M{x} 0 V{y}" stroke="#211712" stroke-width="4"/>'
      f'<circle cx="{x}" cy="{y+34}" r="42" fill="#ffd98a" opacity=".35"/>'
      f'<path d="M{x-30} {y+34} L{x-14} {y} H{x+14} L{x+30} {y+34}Z" fill="#c1272d" {o5}/>'
      f'<circle cx="{x}" cy="{y+40}" r="10" fill="#ffe6a8" {o3}/></g>')

def sign(x,y):
    return (f'<g><rect x="{x}" y="{y}" width="212" height="54" rx="8" fill="#274d3d" {o5}/>'
      f'<text x="{x+106}" y="{y+36}" font-family="Georgia,serif" font-size="20" font-weight="bold" fill="#f0d9a0" text-anchor="middle" letter-spacing="2">CENTRAL PERK</text></g>')

def bg(variant):
    s=[bricks()]
    if variant=='joey':
        s+= [window(18,104,218,292), counter(398,300,178), sign(14,30), lamp(268,36), lamp(548,30),
              couch(48,566,504), floor_rug(), coffee_table(414,730)]
    elif variant=='rachel':
        s+= [window(364,104,218,292), counter(20,300,178), sign(374,30), lamp(60,30), lamp(330,36),
              couch(48,566,504), floor_rug(), coffee_table(22,730)]
    else:
        s+= [window(18,104,196,272), counter(404,286,176), sign(14,30), lamp(262,34), lamp(552,28),
              couch(42,570,516), floor_rug(), coffee_table(418,730)]
    return ''.join(s)

# ---------- hands ----------
def fingers(x,y,skin,ang=0,scale=1):
    s=[f'<g transform="rotate({ang} {x} {y})">']
    for i,dx in enumerate([-16,-6,5,15]):
        ln=[26,32,30,22][i]*scale
        s.append(f'<rect x="{x+dx-6}" y="{y}" width="12" height="{ln}" rx="6" fill="{skin}" {o3}/>')
    s.append(f'<rect x="{x-26}" y="{y+6}" width="12" height="24" rx="6" transform="rotate(38 {x-20} {y+10})" fill="{skin}" {o3}/></g>')
    return ''.join(s)

def eyes(cx,cy,dx,color,lash=False,brow="#2a1c14",raise_l=0,raise_r=0):
    s=[]
    for side,sgn in [('l',-1),('r',1)]:
        ex=cx+sgn*dx; ry=raise_l if sgn<0 else raise_r
        s.append(f'<ellipse cx="{ex}" cy="{cy}" rx="15" ry="17" fill="#fff" {o4}/>'
                 f'<circle cx="{ex+sgn*2}" cy="{cy+2}" r="9" fill="{color}"/>'
                 f'<circle cx="{ex+sgn*2}" cy="{cy+2}" r="4.5" fill="#17100c"/>'
                 f'<circle cx="{ex+sgn*2-3}" cy="{cy-2}" r="2.6" fill="#fff"/>'
                 f'<path d="M{ex-19} {cy-34+ry} Q{ex} {cy-44+ry} {ex+19} {cy-32+ry}" fill="none" stroke="{brow}" stroke-width="7" stroke-linecap="round"/>')
        if lash:
            for a in (-14,-5,5,14):
                s.append(f'<path d="M{ex+a} {cy-18} l{a//3} -8" stroke="#211712" stroke-width="3.5" stroke-linecap="round"/>')
            s.append(f'<path d="M{ex-16} {cy-14} Q{ex} {cy-24} {ex+16} {cy-14}" fill="none" stroke="#b98a9a" stroke-width="5" opacity=".8"/>')
    return ''.join(s)

# ---------- JOEY ----------
def joey():
    skin="#eab086"; hair="#2a1e18"; jacket="#3b2e29"; jsh="#261c18"; jeans="#31517d"
    s=[bg('joey')]
    # legs / boots
    s.append(f'<path d="M232 528 L218 796 h62 l14 -196 22 196 h62 L366 528Z" fill="{jeans}" {O}/>'
      f'<path d="M316 600 L330 796 h48 L366 528 h-50Z" fill="#274266" opacity=".8"/>'
      f'<path d="M232 528 h134 M252 560 q10 34 4 66 M348 560 q-8 34 -2 66" {thin}/>'
      f'<path d="M238 540 q26 22 52 4 M360 540 q-24 22 -48 4" fill="none" stroke="#d9a45b" stroke-width="3" stroke-dasharray="6 5"/>'
      f'<path d="M294 560 v240 M306 560 v240" stroke="#d9a45b" stroke-width="2.5" stroke-dasharray="7 6"/>'
      f'<rect x="216" y="770" width="68" height="30" fill="#3f6296" {o4}/><rect x="314" y="770" width="68" height="30" fill="#35557f" {o4}/>'
      # boots
      f'<path d="M210 800 h76 v30 q0 14 -16 14 h-72 q-14 0 -10 -16 q4 -18 22 -28Z" fill="#4a3220" {O}/>'
      f'<path d="M312 800 h76 q22 8 28 28 q3 16 -14 16 h-90Z" fill="#3d2a1a" {O}/>'
      f'<path d="M188 838 h98 M312 838 h104" stroke="#211712" stroke-width="7"/>'
      f'<path d="M232 808 l28 10 M232 820 l28 8 M338 808 l28 10 M338 820 l28 8" stroke="#d9c9a8" stroke-width="4"/>')
    # left arm (viewer) down
    s.append(f'<path d="M214 322 Q152 360 158 462 Q162 528 190 566 L232 548 Q214 470 226 392Z" fill="{jacket}" {O}/>'
      f'<path d="M176 430 q22 12 44 4 M186 540 l44 -16" {thin}/>'
      f'<ellipse cx="206" cy="578" rx="27" ry="30" fill="{skin}" {o5}/>'+fingers(206,596,skin,8))
    # torso tee + jacket open
    s.append(f'<path d="M226 300 H374 L386 548 H214Z" fill="#f4efe4" {O}/>'
      f'<path d="M262 300 q38 30 76 0 l-8 34 q-30 18 -60 0Z" fill="#e3dac6" {o4}/>'
      f'<path d="M252 390 q18 60 8 130 M348 390 q-16 60 -6 130 M282 470 q20 10 38 0" {thin}/>'
      # jacket panels
      f'<path d="M300 292 L214 308 Q192 420 202 552 L268 552 Q258 430 272 340Z" fill="{jacket}" {O}/>'
      f'<path d="M300 292 L386 308 Q408 420 398 552 L332 552 Q342 430 328 340Z" fill="{jsh}" {O}/>'
      # lapels
      f'<path d="M272 296 L300 292 L282 386 L250 330Z" fill="#54423a" {o5}/>'
      f'<path d="M328 296 L300 292 L318 386 L350 330Z" fill="#46362f" {o5}/>'
      # zip teeth + stitching + pockets + sheen
      f'<path d="M268 360 Q262 460 268 548 M332 360 Q338 460 332 548" stroke="#c9c9c9" stroke-width="4" stroke-dasharray="5 5"/>'
      f'<path d="M222 330 Q210 440 218 536 M378 330 Q390 440 382 536" stroke="#d9a45b" stroke-width="2.5" stroke-dasharray="7 6" fill="none"/>'
      f'<rect x="218" y="468" width="42" height="14" rx="4" transform="rotate(-8 239 475)" fill="#54423a" {o3}/>'
      f'<rect x="340" y="468" width="42" height="14" rx="4" transform="rotate(8 361 475)" fill="#46362f" {o3}/>'
      f'<path d="M228 340 Q218 420 226 500" stroke="#8a7466" stroke-width="9" opacity=".55" fill="none" stroke-linecap="round"/>'
      # belt
      f'<rect x="214" y="532" width="172" height="26" fill="#2a1c14" {o4}/><rect x="282" y="536" width="36" height="18" rx="3" fill="none" stroke="#d9a45b" stroke-width="5"/>')
    # right arm bent up holding sandwich
    s.append(f'<path d="M386 322 Q462 350 470 438 Q474 492 438 512 L402 470 Q428 430 404 384Z" fill="{jsh}" {O}/>'
      f'<path d="M438 512 L402 470 L372 506 Q404 548 452 540Z" fill="{jacket}" {O}/>'  # forearm angled up-left? corrected below by hand
      )
    # forearm from elbow (440,500) to hand under sandwich (438,428)
    s.append(f'<path d="M402 486 Q420 430 432 402 L472 420 Q462 486 448 522Z" fill="{jacket}" {O}/>'
      f'<path d="M424 470 q18 8 34 2" {thin}/>')
    # sandwich normal size at (392..510, 318..400) rotated
    s.append('<g transform="rotate(-7 450 360)">'
      # bottom bread
      f'<rect x="394" y="362" width="112" height="34" rx="10" fill="#e8b96f" {o5}/><rect x="402" y="368" width="96" height="18" rx="6" fill="#f2cd8a"/>'
      f'<path d="M394 362 q14 14 28 0 q14 14 28 0 q14 14 28 0 q14 14 28 0" fill="#7fae4c" {o3}/>'  # lettuce
      f'<rect x="400" y="344" width="102" height="16" rx="7" fill="#c94f42" {o3}/>'  # tomato/meat
      f'<path d="M398 332 h106 l-14 18 l-16 -10 l-18 14 l-18 -12 l-16 10Z" fill="#f2b63c" {o3}/>'  # cheese drip
      f'<rect x="402" y="318" width="98" height="15" rx="7" fill="#a85b4a" {o3}/>'
      # top bread dome
      f'<rect x="394" y="290" width="112" height="34" rx="10" fill="#f0c37e" {o5}/><rect x="402" y="297" width="96" height="20" rx="7" fill="#f7d99a"/>'
      f'<path d="M398 310 Q450 296 502 310" fill="none" stroke="#c98d45" stroke-width="6"/>'
      f'<path d="M420 288 L486 322" stroke="#c98d45" stroke-width="4"/>'
      '<circle cx="428" cy="300" r="3" fill="#fff3d6"/><circle cx="458" cy="294" r="3" fill="#fff3d6"/><circle cx="480" cy="304" r="3" fill="#fff3d6"/>'
      '</g>')
    # hand gripping under sandwich, fingers over front
    s.append(f'<ellipse cx="448" cy="410" rx="34" ry="24" fill="{skin}" {o5}/>')
    for i,dx in enumerate([-24,-9,7,22]):
        s.append(f'<rect x="{448+dx-7}" y="372" width="14" height="38" rx="7" fill="{skin}" {o3}/>')
    # neck + head square-soft jaw
    s.append(f'<path d="M272 252 h56 v58 h-56Z" fill="{skin}"/><path d="M272 252 h56 v30 q-28 14 -56 0Z" fill="#d19168"/>'
      f'<ellipse cx="226" cy="196" rx="16" ry="24" fill="{skin}" {o4}/><ellipse cx="374" cy="196" rx="16" ry="24" fill="{skin}" {o4}/>'
      f'<path d="M232 128 Q232 96 300 94 Q368 96 368 128 L364 224 Q362 268 326 280 L274 280 Q238 268 236 224Z" fill="{skin}" {O}/>'
      f'<path d="M340 120 L364 224 Q362 268 326 280 L306 280 Q338 220 340 120Z" fill="#d99a6e" opacity=".55"/>')
    # stubble stipple jaw
    r=random.Random(7)
    for i in range(46):
        x=r.uniform(248,352); y=r.uniform(238,274) if abs(x-300)>24 else r.uniform(258,276)
        s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="1.7" fill="#5a4030" opacity=".55"/>')
    s.append(eyes(300,188,36,"#5a3a22",raise_l=-6,raise_r=0))
    # nose, grin teeth, dimples
    s.append(f'<path d="M302 196 q10 26 -4 36 q10 8 22 2" fill="none" stroke="#211712" stroke-width="4.5" stroke-linecap="round"/>'
      f'<path d="M258 244 Q300 278 344 242 Q338 272 300 274 Q264 272 258 244Z" fill="#fff" {o5}/>'
      f'<path d="M258 244 Q300 262 344 242 M278 256 v14 M300 260 v14 M322 256 v13" {thin}/>'
      f'<path d="M248 232 q-8 12 2 22 M354 230 q8 12 -2 22" fill="none" stroke="#b97a52" stroke-width="4"/>')
    # hair mass + forehead lock + strands
    s.append(f'<path d="M224 168 Q214 78 300 72 Q386 78 376 168 L362 150 Q366 108 330 100 Q300 132 262 118 Q238 128 240 158Z" fill="{hair}" {O}/>'
      f'<path d="M262 104 Q300 84 348 102 Q316 118 292 138 Q276 156 258 150 Q246 124 262 104Z" fill="{hair}" {o4}/>'  # forehead lock
      f'<path d="M240 130 q-4 44 4 70 M360 130 q4 44 -4 70" stroke="{hair}" stroke-width="16" stroke-linecap="round"/>'
      f'<path d="M248 104 Q292 82 344 100 M258 122 Q300 102 338 116" fill="none" stroke="#6b4f3d" stroke-width="5" stroke-linecap="round"/>')
    s.append(grain(11))
    return wrap(''.join(s),'Joey Tribbiani — Central Perk')

def rachel():
    skin="#f0c09a"; hair="#a97c46"; hairL="#e3c188"; hairD="#7d5a30"
    s=[bg('rachel')]
    # legs + heels (behind skirt)
    s.append(f'<path d="M258 620 L252 800 h38 l12 -150 20 150 h38 L348 620Z" fill="{skin}" {O}/>'
      f'<path d="M322 650 L330 800 h30 L348 620 h-26Z" fill="#dd9f74" opacity=".7"/>'
      f'<ellipse cx="272" cy="716" rx="15" ry="10" fill="#dd9f74"/><ellipse cx="338" cy="716" rx="15" ry="10" fill="#d19168"/>'
      # heels
      f'<path d="M244 800 h52 l22 34 h-70 l-6 -20Z" fill="#211712" {O}/><path d="M252 834 l-4 22 h14 l6 -22Z" fill="#211712" {o3}/>'
      f'<path d="M322 800 h52 l24 34 h-72 l-6 -20Z" fill="#2c211b" {O}/><path d="M330 834 l-4 22 h14 l6 -22Z" fill="#211712" {o3}/>'
      f'<path d="M250 806 q22 12 44 2 M328 806 q22 12 44 2" stroke="#d9a45b" stroke-width="4" fill="none"/>')
    # back hair mass
    s.append(f'<path d="M300 66 Q196 78 202 210 Q204 306 232 356 L262 330 Q244 260 252 190 L348 190 Q356 260 338 330 L368 356 Q396 306 398 210 Q404 78 300 66Z" fill="{hair}" {O}/>')
    # torso shirt
    s.append(f'<path d="M238 302 Q300 282 362 302 L374 516 H226Z" fill="#faf6ec" {O}/>'
      f'<path d="M336 296 L362 302 L374 516 H336Z" fill="#e6ddcb"/>'
      f'<path d="M238 420 q-6 50 2 88 M362 420 q6 50 -2 88 M262 470 q14 18 10 42 M338 470 q-14 18 -10 42" {thin}/>'
      # collar + placket + buttons
      f'<path d="M268 292 L300 330 L332 292 L344 310 L300 356 L256 310Z" fill="#fffdf6" {o5}/>'
      f'<path d="M300 356 V516" stroke="#211712" stroke-width="4"/>')
    for y in (376,410,444,478):
        s.append(f'<circle cx="300" cy="{y}" r="6" fill="#fff" {o3}/><circle cx="300" cy="{y}" r="1.8" fill="#8a7a5f"/>')
    # pony logo small navy on chest (viewer right)
    s.append('<g transform="translate(336 394) scale(0.62)" fill="#26355c"><path d="M0 10 q10 -14 22 -12 l6 -8 4 6 q8 2 6 10 l-10 4 q2 12 -4 20 l-5 -1 q3 -8 0 -14 l-12 3 q-2 8 -7 12 l-5 -2 q6 -8 5 -18Z"/></g>')
    # skirt pleated
    s.append(f'<path d="M226 510 H374 L402 648 Q300 672 198 648Z" fill="#26355c" {O}/>'
      f'<rect x="226" y="504" width="148" height="24" fill="#1c2947" {o4}/><rect x="286" y="508" width="28" height="16" rx="3" fill="none" stroke="#d9a45b" stroke-width="4"/>')
    for x in range(228,384,26):
        s.append(f'<path d="M{x} 528 L{x-12 if x<300 else x+12} 644" stroke="#141f38" stroke-width="4"/>')
    s.append(f'<path d="M206 640 Q300 664 394 640" fill="none" stroke="#d9a45b" stroke-width="3" stroke-dasharray="7 6"/>')
    # left arm hair-flip: sleeve + forearm up to hair
    s.append(f'<path d="M242 310 Q182 336 176 414 L222 434 Q232 378 256 344Z" fill="#faf6ec" {O}/>'
      f'<rect x="176" y="404" width="50" height="34" rx="8" transform="rotate(18 201 421)" fill="#fffdf6" {o4}/>'
      f'<circle cx="204" cy="420" r="5" fill="#fff" {o3}/>'
      f'<path d="M196 414 Q188 348 214 302 L248 322 Q232 368 232 420Z" fill="{skin}" {O}/>')
    # hand in hair + fingers
    s.append(f'<ellipse cx="228" cy="300" rx="24" ry="28" fill="{skin}" {o5}/>')
    for i,dx in enumerate([-14,-5,5,14]):
        s.append(f'<rect x="{228+dx-6}" y="252" width="12" height="34" rx="6" transform="rotate({-10+i*7} {228+dx} 286)" fill="{skin}" {o3}/>')
    # right arm down bent, handbag on forearm
    s.append(f'<path d="M358 310 Q424 340 432 428 L386 446 Q376 384 344 344Z" fill="#efe7d6" {O}/>'
      f'<rect x="384" y="418" width="52" height="34" rx="8" transform="rotate(-16 410 435)" fill="#fffdf6" {o4}/>'
      f'<path d="M398 438 Q430 486 424 540 L382 532 Q386 484 372 452Z" fill="{skin}" {O}/>'
      f'<ellipse cx="404" cy="552" rx="24" ry="27" fill="{skin}" {o5}/>'+fingers(404,570,skin,-6))
    # handbag hanging from forearm (~410,470) body 372..512, 540..662
    s.append(f'<path d="M392 462 Q404 540 396 556 M438 466 Q448 538 466 556" fill="none" stroke="#5d3a20" stroke-width="10"/>'
      f'<path d="M372 552 H500 L512 656 Q512 676 490 676 H384 Q362 676 362 654Z" fill="#8a5a34" {O}/>'
      f'<path d="M470 552 H500 L512 656 Q512 676 490 676 H462Z" fill="#6e4525"/>'
      f'<path d="M372 552 H500 L496 606 Q436 630 376 606Z" fill="#9c683c" {o5}/>'  # flap
      f'<rect x="420" y="598" width="34" height="24" rx="5" fill="#d9a45b" {o4}/><circle cx="437" cy="610" r="5" fill="#8a5a34"/>'
      f'<circle cx="396" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/><circle cx="466" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/>'
      f'<path d="M376 640 H500 M380 566 Q436 588 492 566" stroke="#f0d9a0" stroke-width="3" stroke-dasharray="7 6" fill="none"/>')
    # neck/head oval
    s.append(f'<rect x="278" y="252" width="44" height="52" rx="12" fill="{skin}" {o5}/>'
      f'<path d="M240 140 Q240 96 300 94 Q360 96 360 140 L354 216 Q346 266 300 278 Q254 266 246 216Z" fill="{skin}" {O}/>'
      f'<path d="M332 110 L354 216 Q346 266 300 278 L292 278 Q330 210 332 110Z" fill="#e0a87e" opacity=".55"/>'
      f'<circle cx="242" cy="214" r="7" fill="#f0d9a0" {o3}/><circle cx="358" cy="214" r="7" fill="#f0d9a0" {o3}/>'
      f'<ellipse cx="258" cy="226" rx="17" ry="10" fill="#e89a8a" opacity=".65"/><ellipse cx="342" cy="226" rx="17" ry="10" fill="#e89a8a" opacity=".65"/>')
    s.append(eyes(300,184,34,"#3a6ea8",lash=True,brow="#6b4a26",raise_l=0,raise_r=-7))
    s.append(f'<path d="M301 192 q8 22 -4 32 q9 7 19 2" fill="none" stroke="#211712" stroke-width="4" stroke-linecap="round"/>'
      f'<path d="M272 242 Q300 232 328 242 Q322 262 300 264 Q278 262 272 242Z" fill="#c96a7a" {o4}/>'
      f'<path d="M278 246 Q300 254 322 246" stroke="#fff" stroke-width="4" fill="none"/>')
    # front hair: crown volume, face-framing layered strands, flips, highlights
    s.append(f'<path d="M232 176 Q222 70 300 62 Q378 70 368 176 L350 150 Q352 104 318 96 Q300 122 272 108 Q248 116 250 152Z" fill="{hair}" {O}/>'
      # side layered locks
      f'<path d="M236 140 Q214 240 238 340 L266 318 Q246 238 254 158Z" fill="{hair}" {o5}/>'
      f'<path d="M364 140 Q386 240 362 340 L334 318 Q354 238 346 158Z" fill="{hairD}" {o5}/>'
      # flip tips
      f'<path d="M238 340 q-22 6 -28 -14 q26 -8 40 6Z" fill="{hairL}" {o4}/>'
      f'<path d="M362 340 q22 6 28 -14 q-26 -8 -40 6Z" fill="{hairL}" {o4}/>')
    for d in ["M252 108 Q286 82 330 96","M244 150 Q236 240 252 316","M356 150 Q364 240 348 316","M266 92 Q300 76 338 92"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairL}" stroke-width="7" stroke-linecap="round"/>')
    for d in ["M258 170 Q250 244 262 300","M342 170 Q350 244 338 300"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairD}" stroke-width="4" stroke-linecap="round"/>')
    # necklace
    s.append('<path d="M272 292 Q300 314 328 292" fill="none" stroke="#d9a45b" stroke-width="4"/><circle cx="300" cy="308" r="6" fill="#d9a45b" stroke="#211712" stroke-width="3"/>')
    s.append(f'<path d="M248 118 Q300 84 352 118 Q318 104 300 126 Q276 104 248 118Z" fill="{hairD}" opacity=".8"/>')
    s.append(grain(23))
    return wrap(''.join(s),'Rachel Green — Central Perk')

def monica():
    skin="#f3c6a5"; hair="#332016"; hairL="#5d4030"; red="#c1272d"; redD="#8f1d22"
    s=[bg('monica')]
    # jeans + sneakers
    s.append(f'<path d="M240 560 L232 800 h54 l14 -180 18 180 h54 L360 560Z" fill="#2c3e63" {O}/>'
      f'<path d="M318 620 L330 800 h42 L360 560 h-42Z" fill="#223354"/>'
      f'<path d="M252 590 q12 30 6 62 M348 590 q-10 30 -4 62" {thin}/>'
      f'<path d="M300 600 v200" stroke="#d9a45b" stroke-width="2.5" stroke-dasharray="7 6"/>'
      f'<rect x="230" y="772" width="60" height="30" fill="#3a5280" {o4}/><rect x="316" y="772" width="60" height="30" fill="#31476e" {o4}/>'
      f'<path d="M222 802 h74 q20 6 24 26 q2 16 -16 16 h-88 q-14 0 -10 -18 q4 -16 16 -24Z" fill="#f4efe4" {O}/>'
      f'<path d="M312 802 h74 q22 8 26 26 q2 16 -16 16 h-90Z" fill="#e8e0cd" {O}/>'
      f'<path d="M206 836 h114 M306 836 h110" stroke="#c1272d" stroke-width="7"/>'
      f'<path d="M240 810 l30 10 M240 822 l30 8 M332 810 l30 10 M332 822 l30 8" stroke="#8a7a5f" stroke-width="4"/>')
    # back hair long
    s.append(f'<path d="M300 62 Q202 74 208 220 Q212 340 238 428 L272 402 Q254 300 260 200 L340 200 Q346 300 328 402 L362 428 Q388 340 392 220 Q398 74 300 62Z" fill="{hair}" {O}/>')
    # left arm hand on hip
    s.append(f'<path d="M246 314 Q176 348 172 434 L220 452 Q230 388 262 350Z" fill="{red}" {O}/>'
      f'<path d="M188 380 q20 10 40 2 M196 424 q18 8 34 0" stroke="{redD}" stroke-width="4" fill="none"/>'
      f'<path d="M182 440 Q206 512 258 534 L272 494 Q232 478 220 436Z" fill="{redD}" {O}/>'
      f'<ellipse cx="268" cy="522" rx="27" ry="24" fill="{skin}" {o5}/>')
    for i,dx in enumerate([-18,-6,6,18]):
        s.append(f'<rect x="{268+dx-6}" y="532" width="12" height="28" rx="6" transform="rotate({-14+i*8} {268+dx} 540)" fill="{skin}" {o3}/>')
    # torso red turtleneck
    s.append(f'<path d="M240 300 Q300 282 360 300 L372 566 H228Z" fill="{red}" {O}/>'
      f'<path d="M334 294 L360 300 L372 566 H334Z" fill="{redD}"/>')
    for x in range(248,360,14):
        s.append(f'<path d="M{x} 330 V540" stroke="{redD}" stroke-width="3" opacity=".55"/>')
    s.append(f'<rect x="264" y="272" width="72" height="44" rx="12" fill="{red}" {o5}/>')
    for x in range(274,332,10):
        s.append(f'<path d="M{x} 278 V310" stroke="{redD}" stroke-width="3"/>')
    # apron over torso
    s.append(f'<path d="M262 344 H338 L356 606 Q300 622 244 606Z" fill="#f2e8d5" {O}/>'
      f'<path d="M322 344 H338 L356 606 Q340 612 322 614Z" fill="#ddcfb2"/>'
      f'<path d="M276 344 Q300 306 324 344" fill="none" stroke="#211712" stroke-width="9"/>'
      f'<path d="M250 452 H350" stroke="#211712" stroke-width="5"/>'
      f'<path d="M246 452 q-22 -14 -34 2 q14 16 34 8 M354 452 q22 -14 34 2 q-14 16 -34 8" fill="#e8dcc2" {o4}/>'  # waist ties
      f'<rect x="268" y="508" width="64" height="58" rx="6" fill="#e8dcc2" {o4}/>'
      f'<path d="M268 526 h64" stroke="#b3a17e" stroke-width="3" stroke-dasharray="6 5"/>'
      f'<path d="M258 360 V592 M342 360 V592" stroke="#b3a17e" stroke-width="3" stroke-dasharray="7 6" fill="none"/>'
      # small utensil in pocket
      f'<path d="M316 508 l10 -34" stroke="#8a7a5f" stroke-width="6"/><ellipse cx="330" cy="466" rx="9" ry="13" fill="#c9c9c9" {o3}/>')
    # right arm raised wrist-flick
    s.append(f'<path d="M354 314 Q430 330 456 402 L410 432 Q392 376 338 348Z" fill="{redD}" {O}/>'
      f'<path d="M420 376 q16 14 18 34" stroke="#6e1419" stroke-width="4" fill="none"/>'
      f'<path d="M412 424 Q448 372 462 306 L506 322 Q492 404 452 456Z" fill="{red}" {O}/>')
    for d in ["M438 400 Q462 360 472 322","M456 414 Q478 372 486 330"]:
        s.append(f'<path d="{d}" stroke="{redD}" stroke-width="3" fill="none" opacity=".7"/>')
    # motion arcs
    s.append('<path d="M430 250 q44 -34 88 -18 M442 222 q40 -28 76 -14" fill="none" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/>')
    # spatula: handle gripped at ~(486,300), blade up to y150
    s.append('<g transform="rotate(14 486 300)">'
      f'<rect x="474" y="212" width="24" height="104" rx="10" fill="#4a3220" {o5}/>'
      f'<rect x="480" y="168" width="12" height="52" fill="#9aa3a8" {o3}/>'
      f'<path d="M452 92 h68 l6 78 h-80Z" fill="#c9d1d6" {o5}/>'
      f'<path d="M466 106 v48 M486 106 v48 M506 106 v48" stroke="#5d686e" stroke-width="8" stroke-linecap="round"/>'
      f'<path d="M458 100 h56" stroke="#fff" stroke-width="5" opacity=".7"/></g>')
    # gripping hand over handle
    s.append(f'<ellipse cx="488" cy="306" rx="28" ry="30" fill="{skin}" {o5}/>')
    for i,dy in enumerate([-18,-6,6,18]):
        s.append(f'<rect x="462" y="{306+dy-7}" width="40" height="14" rx="7" transform="rotate(-12 482 {306+dy})" fill="{skin}" {o3}/>')
    s.append(f'<rect x="500" y="278" width="13" height="34" rx="6" transform="rotate(28 506 295)" fill="{skin}" {o3}/>')
    # head defined jaw / cheekbones
    s.append(f'<rect x="278" y="244" width="44" height="44" rx="10" fill="{skin}" {o5}/>'
      f'<path d="M242 138 Q242 94 300 92 Q358 94 358 138 L352 202 Q360 232 338 256 Q322 280 300 280 Q278 280 262 256 Q240 232 248 202Z" fill="{skin}" {O}/>'
      f'<path d="M330 104 L352 202 Q360 232 338 256 Q324 276 306 280 Q334 210 330 104Z" fill="#e6ae87" opacity=".6"/>'
      f'<path d="M252 214 q16 12 30 8 M348 214 q-16 12 -30 8" fill="none" stroke="#d99a6e" stroke-width="4"/>'
      f'<ellipse cx="260" cy="226" rx="15" ry="9" fill="#e89a8a" opacity=".55"/><ellipse cx="340" cy="226" rx="15" ry="9" fill="#e89a8a" opacity=".55"/>'
      f'<circle cx="356" cy="206" r="6" fill="#f0d9a0" {o3}/>')
    s.append(eyes(300,182,34,"#2e6da8",lash=True,brow="#2a1c14",raise_l=-8,raise_r=2))
    s.append(f'<path d="M301 190 q8 22 -4 32 q9 7 19 2" fill="none" stroke="#211712" stroke-width="4" stroke-linecap="round"/>'
      f'<path d="M270 244 Q300 234 330 244 Q324 266 300 268 Q276 266 270 244Z" fill="#b81f2a" {o4}/>'
      f'<path d="M278 248 Q300 256 322 248" stroke="#fff" stroke-width="4" fill="none"/>')
    # front hair centre part long layers
    s.append(f'<path d="M234 180 Q226 66 300 58 Q374 66 366 180 L348 150 Q350 100 306 92 L300 118 L294 92 Q250 100 252 150Z" fill="{hair}" {O}/>'
      f'<path d="M238 150 Q226 280 244 356 L272 336 Q256 270 258 168Z" fill="{hair}" {o5}/>'
      f'<path d="M362 150 Q374 280 356 356 L328 336 Q344 270 342 168Z" fill="#241610" {o5}/>')
    for d in ["M254 104 Q282 80 298 96","M346 104 Q318 80 302 96","M250 180 Q244 280 256 340","M350 180 Q356 280 344 340"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairL}" stroke-width="6" stroke-linecap="round"/>')
    s.append(f'<path d="M230 300 q-22 26 0 52 M370 300 q22 26 0 52" fill="none" stroke="{hairL}" stroke-width="6" stroke-linecap="round"/>')
    s.append(grain(37))
    return wrap(''.join(s),'Monica Geller — Central Perk')

def wrap(body,title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">'
            f'<title>{title}</title>{body}'
            f'<rect x="4" y="4" width="592" height="892" rx="18" fill="none" stroke="#211712" stroke-width="8"/></svg>')

for name,fn in [('joey',joey),('rachel',rachel),('monica',monica)]:
    open(os.path.join(OUT,name+'.svg'),'w').write(fn())
    print(name,'written')
