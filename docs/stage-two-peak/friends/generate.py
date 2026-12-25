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

# ============================================================
# DEPTH / DETAIL PASS (Divy note: sofa main detailing, background
# aur detailing, character depthness). These definitions supersede
# the flat first-pass set functions above; identity/props code
# below is unchanged. Layer order: BG wall/window/counter ->
# darkening overlay + window light shafts -> MG sofa -> FG table
# -> character (bright, rim-lit) -> vignette + paper grain.
# ============================================================
import math
def grain(seed):
    r=random.Random(seed); s=[]
    for i in range(750):
        x,y=r.uniform(4,596),r.uniform(4,896); l=r.uniform(2,8)
        c="#000" if i%3 else "#fff6e0"
        s.append(f'<path d="M{x:.0f} {y:.0f} l{l:.0f} {r.uniform(-2.5,2.5):.0f}" stroke="{c}" stroke-width="1" opacity="{r.uniform(.04,.1):.2f}"/>')
    for i in range(90):
        x,y=r.uniform(4,596),r.uniform(4,896)
        s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(.7,1.8):.1f}" fill="#2a1a10" opacity=".12"/>')
    return ''.join(s)

def bricks():
    r=random.Random(99)
    s=['<rect width="600" height="900" fill="#5d3628"/>']
    palette=["#8a5540","#7d4c39","#935f45","#84503c","#6f4230","#9a6a4c","#7a4634"]
    for row in range(19):
        y=row*42; off=-40 if row%2 else 0
        for col in range(8):
            x=off+col*84; c=r.choice(palette)
            s.append(f'<rect x="{x+3}" y="{y+3}" width="78" height="36" rx="4" fill="{c}" stroke="#4c2a1e" stroke-width="3"/>')
            s.append(f'<path d="M{x+6} {y+8} H{x+76}" stroke="#c98d63" stroke-width="2" opacity=".35"/>'
                     f'<path d="M{x+6} {y+35} H{x+76}" stroke="#3d2115" stroke-width="3" opacity=".45"/>')
            for _ in range(5):
                sx,sy=x+r.uniform(8,72),y+r.uniform(7,33)
                s.append(f'<circle cx="{sx:.0f}" cy="{sy:.0f}" r="{r.uniform(.8,2.2):.1f}" fill="{"#3d2115" if r.random()<.6 else "#d9a878"}" opacity=".35"/>')
            if r.random()<.14:  # chipped corner / stain
                s.append(f'<path d="M{x+r.uniform(10,60):.0f} {y+36} l10 -12 l12 12Z" fill="#4c2a1e" opacity=".5"/>')
            if r.random()<.10:
                s.append(f'<ellipse cx="{x+r.uniform(16,64):.0f}" cy="{y+20}" rx="{r.uniform(10,22):.0f}" ry="9" fill="#2e1a10" opacity=".22"/>')
    # teal Central Perk wash, stronger at edges (depth falloff)
    s.append('<rect width="600" height="760" fill="#2e5f5a" opacity="0.16"/>'
             '<rect width="90" height="900" fill="#1c1008" opacity="0.20"/>'
             '<rect x="510" width="90" height="900" fill="#1c1008" opacity="0.20"/>'
             '<rect width="600" height="70" fill="#1c1008" opacity="0.22"/>')
    return ''.join(s)

def floor_rug():
    r=random.Random(55)
    s=['<path d="M0 742 L600 742 L600 900 L0 900Z" fill="#6e4a2f" stroke="#211712" stroke-width="5"/>',
       '<rect y="742" width="600" height="26" fill="#8a5f38" opacity=".55"/>']  # sheen band
    for i,x in enumerate(range(-80,700,86)):
        s.append(f'<path d="M{x} 900 L{x+70} 742" stroke="#3d2817" stroke-width="5"/>'
                 f'<path d="M{x+5} 900 L{x+75} 742" stroke="#a87a4c" stroke-width="2" opacity=".6"/>')
        for _ in range(4):  # plank grain
            gy=r.uniform(752,892); gx=x+(900-gy)*70/158+r.uniform(8,60)
            s.append(f'<path d="M{gx:.0f} {gy:.0f} q14 {r.uniform(-3,3):.0f} 30 0" stroke="#4e331f" stroke-width="2" fill="none" opacity=".55"/>')
        if i%2==0:
            kx,ky=x+40,r.uniform(770,870)
            s.append(f'<ellipse cx="{kx}" cy="{ky:.0f}" rx="7" ry="4" fill="none" stroke="#3d2817" stroke-width="2.5"/>'
                     f'<ellipse cx="{kx}" cy="{ky:.0f}" rx="2.5" ry="1.6" fill="#3d2817"/>')
    for y in (782,826,868):
        s.append(f'<path d="M0 {y} L600 {y}" stroke="#4e331f" stroke-width="3" opacity=".65"/>')
    # warm reflection streaks on boards
    for x,w in [(90,46),(250,70),(430,52)]:
        s.append(f'<path d="M{x} 900 L{x+34} 748 h{w} L{x+w-6} 900Z" fill="#ffd98a" opacity=".10"/>')
    # rug: fringe, border diamonds, worn centre
    for x in range(66,545,16):
        s.append(f'<path d="M{x} 888 l-4 10 M{x} 816 l-3 -8" stroke="#d9c9a8" stroke-width="2.5"/>')
    s.append('<ellipse cx="300" cy="852" rx="238" ry="42" fill="#8e3b34" stroke="#211712" stroke-width="5"/>'
             '<ellipse cx="300" cy="852" rx="222" ry="36" fill="none" stroke="#5d2620" stroke-width="5"/>'
             '<ellipse cx="300" cy="852" rx="196" ry="30" fill="none" stroke="#d9a45b" stroke-width="4" stroke-dasharray="10 7"/>'
             '<ellipse cx="300" cy="852" rx="150" ry="22" fill="#a34a3e" opacity=".8"/>'
             '<ellipse cx="300" cy="852" rx="104" ry="15" fill="none" stroke="#e8cf9a" stroke-width="3"/>'
             '<ellipse cx="300" cy="850" rx="70" ry="10" fill="#e8cf9a" opacity=".14"/>')
    for x in range(120,500,44):
        s.append(f'<path d="M{x} 852 l10 -6 l10 6 l-10 6Z" fill="#d9a45b" opacity=".8"/>')
    return ''.join(s)

def window(x,y,w,h,flip=False):
    r=random.Random(int(x+y))
    s=[f'<rect x="{x+8}" y="{y+10}" width="{w}" height="{h}" rx="10" fill="#000" opacity=".28"/>',  # wall shadow
       f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#274d3d" {O}/>'
       f'<rect x="{x+10}" y="{y+10}" width="{w-20}" height="{h-20}" fill="#cfe0dc" stroke="#173327" stroke-width="4"/>'
       f'<rect x="{x+10}" y="{y+10}" width="{w-20}" height="{(h-20)//2}" fill="#e6f0e8" opacity=".8"/>'
       f'<rect x="{x+10}" y="{y+h-70}" width="{w-20}" height="60" fill="#9db8ae" opacity=".8"/>']
    s.append(f'<path d="M{x+14} {y+h-70} v-70 h34 v40 h28 v-90 h36 v120Z" fill="#8fb0ad" opacity=".8"/>'
             f'<path d="M{x+w-110} {y+h-70} v-110 h42 v60 h30 v50Z" fill="#7ea39e" opacity=".75"/>')
    for _ in range(26):  # lit windows in buildings
        s.append(f'<rect x="{x+r.uniform(20,w-34):.0f}" y="{y+r.uniform(h-190,h-84):.0f}" width="7" height="9" fill="#f0d9a0" opacity="{r.uniform(.35,.85):.2f}"/>')
    for i in range(1,3):
        mx=x+w*i/3
        s.append(f'<path d="M{mx:.0f} {y+8} V{y+h-8}" stroke="#274d3d" stroke-width="8"/>'
                 f'<path d="M{mx-3:.0f} {y+8} V{y+h-8}" stroke="#4a7a63" stroke-width="2.5"/>')
    s.append(f'<path d="M{x+8} {y+h/2:.0f} H{x+w-8}" stroke="#274d3d" stroke-width="8"/>'
             f'<path d="M{x+8} {y+h/2-3:.0f} H{x+w-8}" stroke="#4a7a63" stroke-width="2.5"/>'
             # glass reflection bands
             f'<path d="M{x+26} {y+h-24} L{x+w*0.5:.0f} {y+24}" stroke="#fff" stroke-width="16" opacity=".28" stroke-linecap="round"/>'
             f'<path d="M{x+70} {y+h-24} L{x+w*0.72:.0f} {y+24}" stroke="#fff" stroke-width="7" opacity=".22" stroke-linecap="round"/>'
             f'<text x="{x+w/2+2:.0f}" y="{y+54}" font-family="Georgia,serif" font-size="27" font-weight="bold" fill="#000" opacity=".25" text-anchor="middle" letter-spacing="3">PERK</text>'
             f'<text x="{x+w/2:.0f}" y="{y+52}" font-family="Georgia,serif" font-size="27" font-weight="bold" fill="#274d3d" text-anchor="middle" letter-spacing="3">PERK</text>'
             f'<text x="{x+w/2:.0f}" y="{y+h-22}" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#274d3d" text-anchor="middle" letter-spacing="2">CENTRAL</text>'
             # sill + shadow under it
             f'<rect x="{x-6}" y="{y+h}" width="{w+12}" height="14" rx="5" fill="#1e3d30" {o4}/>'
             f'<rect x="{x-6}" y="{y+h}" width="{w+12}" height="5" fill="#4a7a63"/>'
             f'<rect x="{x}" y="{y+h+14}" width="{w}" height="16" fill="#000" opacity=".22"/></g>')
    return ''.join(s)

def steam(x,y,scale=1,op=.85):
    return (f'<path d="M{x} {y} q{-8*scale} {-14*scale} {2*scale} {-26*scale} q{9*scale} {-11*scale} {1*scale} {-24*scale}" fill="none" stroke="#fff" stroke-width="{4*scale}" opacity="{op}" stroke-linecap="round"/>'
            f'<path d="M{x+16*scale} {y} q{8*scale} {-13*scale} {-1*scale} {-24*scale} q{-8*scale} {-10*scale} {0} {-22*scale}" fill="none" stroke="#fff" stroke-width="{3.5*scale}" opacity="{op*.75}" stroke-linecap="round"/>')

def counter(x,y,w,side=1):
    r=random.Random(int(x*3+y))
    s=[f'<g><rect x="{x+6}" y="{y-110}" width="{w}" height="92" rx="6" fill="#000" opacity=".3"/>',
       f'<rect x="{x}" y="{y-118}" width="{w}" height="92" rx="6" fill="#24312c" {o5}/>'
       f'<rect x="{x+7}" y="{y-111}" width="{w-14}" height="78" rx="4" fill="none" stroke="#4a7a63" stroke-width="2.5"/>'
       f'<text x="{x+w/2:.0f}" y="{y-92}" font-family="Georgia,serif" font-size="17" fill="#f0d9a0" text-anchor="middle" letter-spacing="2">MENU</text>']
    for i,lab in enumerate(["LATTE  3","MOCHA  4","TEA    2"]):
        s.append(f'<text x="{x+16}" y="{y-66+i*20}" font-family="monospace" font-size="13" fill="#e8e2cf">{lab}</text>')
    for _ in range(7):  # chalk smudges
        s.append(f'<path d="M{x+r.uniform(12,w-52):.0f} {y+r.uniform(-84,-34):.0f} h{r.uniform(18,44):.0f}" stroke="#fff" stroke-width="3" opacity=".12" stroke-linecap="round"/>')
    mx=x+12
    # espresso machine: body bevel, group head, portafilter, drip tray, gauges, steam
    s.append(steam(mx+30,y-14,.45,.6)+
             f'<rect x="{mx}" y="{y-8}" width="92" height="58" rx="8" fill="#9aa3a8" {o5}/>'
             f'<rect x="{mx+4}" y="{y-4}" width="30" height="50" rx="6" fill="#c9d1d6" opacity=".8"/>'
             f'<rect x="{mx+62}" y="{y-4}" width="26" height="50" rx="6" fill="#6e7a80"/>'
             f'<rect x="{mx+10}" y="{y+2}" width="72" height="18" rx="4" fill="#5d686e" {o3}/>'
             f'<circle cx="{mx+24}" cy="{y+36}" r="7" fill="#c1272d" {o3}/><circle cx="{mx+48}" cy="{y+36}" r="7" fill="#2e5f5a" {o3}/>'
             f'<path d="M{mx+24} {y+36} l4 -4 M{mx+48} {y+36} l-4 -4" stroke="#fff" stroke-width="2"/>'
             f'<path d="M{mx+70} {y+28} v18 h14" fill="none" stroke="#211712" stroke-width="5"/>'
             f'<path d="M{mx+18} {y-8} v-12 M{mx+42} {y-8} v-12 M{mx+66} {y-8} v-12" stroke="#211712" stroke-width="4"/>'
             f'<path d="M{mx+8} {y+44} h76" stroke="#3d454a" stroke-width="4" stroke-dasharray="6 4"/>')
    # bean jar + sugar pourer + pastry dome
    jx=x+w-96
    s.append(f'<rect x="{jx}" y="{y-2}" width="30" height="44" rx="6" fill="#d9e4e0" opacity=".85" {o3}/>'
             f'<rect x="{jx+3}" y="{y+16}" width="24" height="23" fill="#4a2c18"/>'
             f'<rect x="{jx-2}" y="{y-10}" width="34" height="10" rx="4" fill="#8a5f38" {o3}/>')
    for _ in range(8):
        s.append(f'<ellipse cx="{jx+r.uniform(7,23):.0f}" cy="{y+r.uniform(20,36):.0f}" rx="3.4" ry="2.4" fill="#6e4525"/>')
    cx=x+w-52
    for i in range(3):
        s.append(f'<path d="M{cx} {y+34-i*16} h38 l-5 15 h-28Z" fill="#f4efe4" {o3}/>'
                 f'<path d="M{cx+4} {y+38-i*16} h30" stroke="#b3a17e" stroke-width="2.5"/>')
    s.append(steam(cx+18,y-12,.45,.7))
    # counter body: wood grain, bevelled panels, brass rail, kick shadow
    s.append(f'<path d="M{x-8} {y+50} H{x+w+8} L{x+w-4} {y+318} H{x+4}Z" fill="#5d3d26" {O}/>'
             f'<path d="M{x+w-40} {y+50} H{x+w+8} L{x+w-4} {y+318} H{x+w-40}Z" fill="#402a17" opacity=".8"/>'
             f'<rect x="{x-14}" y="{y+40}" width="{w+28}" height="20" rx="6" fill="#8a5f38" {o5}/>'
             f'<rect x="{x-14}" y="{y+40}" width="{w+28}" height="7" rx="3" fill="#c99a63"/>'
             f'<path d="M{x-6} {y+52} h{w+12}" stroke="#ffe6a8" stroke-width="3" opacity=".5"/>')
    for i in range(4):
        px=x+18+i*(w-30)/3; pw=(w-70)/3
        s.append(f'<rect x="{px:.0f}" y="{y+76}" width="{pw:.0f}" height="196" rx="5" fill="#6e4a2f" stroke="#3d2817" stroke-width="4"/>'
                 f'<rect x="{px+6:.0f}" y="{y+84}" width="{pw-12:.0f}" height="180" rx="4" fill="none" stroke="#8a5f38" stroke-width="3"/>'
                 f'<path d="M{px+4:.0f} {y+80} V{y+268}" stroke="#a87a4c" stroke-width="3" opacity=".7"/>')
        for _ in range(3):
            gx=px+r.uniform(8,pw-8)
            s.append(f'<path d="M{gx:.0f} {y+88} q3 80 0 172" stroke="#4e331f" stroke-width="2" fill="none" opacity=".5"/>')
    s.append(f'<path d="M{x+2} {y+292} H{x+w-2}" stroke="#d9a45b" stroke-width="6"/>'
             f'<rect x="{x+2}" y="{y+300}" width="{w-4}" height="18" fill="#000" opacity=".35"/></g>')
    return ''.join(s)

def couch(x,y,w):
    """MAIN DETAIL: Central Perk orange velvet sofa, ~252 tall."""
    r=random.Random(41); h=252; arm=66; ix=x+arm; iw=w-2*arm; cw=iw/3
    s=[f'<ellipse cx="{x+w/2}" cy="{y+h+12}" rx="{w/2+6}" ry="20" fill="#000" opacity=".38"/>'  # cast shadow
       f'<rect x="{x+10}" y="{y-6}" width="{w}" height="{h}" rx="34" fill="#000" opacity=".20"/>']  # wall shadow
    # back frame + velvet base + right cel shadow + top rim
    s.append(f'<path d="M{x+18} {y+h} V{y+52} Q{x+18} {y} {x+74} {y} H{x+w-74} Q{x+w-18} {y} {x+w-18} {y+52} V{y+h}Z" fill="#cf7026" {O}/>'
             f'<path d="M{x+w-120} {y+4} H{x+w-74} Q{x+w-18} {y} {x+w-18} {y+52} V{y+h} H{x+w-120}Z" fill="#a6531a" opacity=".65"/>'
             f'<path d="M{x+30} {y+34} Q{x+44} {y+8} {x+90} {y+6} H{x+w-90}" fill="none" stroke="#ffb066" stroke-width="7" opacity=".8" stroke-linecap="round"/>')
    # three back cushions: piping, diamond tufting, buttons, seams, wear
    for i in range(3):
        cx=ix+4+i*cw; cwid=cw-8
        base=["#e8893a","#e07f30","#d9772a"][i]
        s.append(f'<rect x="{cx:.0f}" y="{y+24}" width="{cwid:.0f}" height="122" rx="24" fill="{base}" {o5}/>'
                 f'<rect x="{cx+9:.0f}" y="{y+33}" width="{cwid-18:.0f}" height="104" rx="18" fill="none" stroke="#a6531a" stroke-width="3.5"/>'
                 f'<rect x="{cx+13:.0f}" y="{y+37}" width="{cwid-26:.0f}" height="96" rx="15" fill="none" stroke="#ffb066" stroke-width="2" opacity=".55"/>'
                 f'<path d="M{cx+16:.0f} {y+40} Q{cx+cwid/2:.0f} {y+28} {cx+cwid-16:.0f} {y+40}" fill="none" stroke="#ffc38a" stroke-width="6" opacity=".7" stroke-linecap="round"/>')
        # diamond tuft lines + button indents
        pts=[(cx+cwid*f, y+62+ (0 if j%2==0 else 0)) for j,f in enumerate([.28,.5,.72])]
        pts2=[(cx+cwid*f, y+104) for f in [.28,.5,.72]]
        for (bx,by) in pts+pts2:
            s.append(f'<path d="M{bx-17:.0f} {by} L{bx:.0f} {by-15} L{bx+17:.0f} {by} L{bx:.0f} {by+15}Z" fill="none" stroke="#b85f1e" stroke-width="2.5" opacity=".8"/>'
                     f'<circle cx="{bx:.0f}" cy="{by}" r="6" fill="#8f4a16"/>'
                     f'<circle cx="{bx-1.5:.0f}" cy="{by-1.5}" r="2.4" fill="#ffb066"/>')
        s.append(f'<ellipse cx="{cx+cwid*.34:.0f}" cy="{y+84}" rx="26" ry="34" fill="#f7b26a" opacity=".28"/>')  # wear sheen
        if i<2:  # deep seam shadow between cushions
            s.append(f'<rect x="{cx+cwid-2:.0f}" y="{y+28}" width="9" height="114" rx="4" fill="#7a3c10" opacity=".75"/>')
    # seat cushions: separate, sagging top, piping, front face, creases
    for i in range(3):
        cx=ix+4+i*cw; cwid=cw-8
        base=["#eda04e","#e8893a","#de7c2e"][i]
        s.append(f'<path d="M{cx:.0f} {y+152} Q{cx+cwid/2:.0f} {y+166} {cx+cwid:.0f} {y+152} V{y+196} Q{cx+cwid/2:.0f} {y+208} {cx:.0f} {y+196}Z" fill="{base}" {o5}/>'
                 f'<path d="M{cx+8:.0f} {y+160} Q{cx+cwid/2:.0f} {y+172} {cx+cwid-8:.0f} {y+160}" fill="none" stroke="#a6531a" stroke-width="3.5"/>'
                 f'<path d="M{cx+10:.0f} {y+192} Q{cx+cwid/2:.0f} {y+202} {cx+cwid-10:.0f} {y+192}" fill="none" stroke="#8f4a16" stroke-width="3"/>'
                 f'<path d="M{cx+22:.0f} {y+168} q10 12 6 24 M{cx+cwid-22:.0f} {y+168} q-10 12 -6 24" fill="none" stroke="#b85f1e" stroke-width="3" opacity=".8"/>'
                 f'<ellipse cx="{cx+cwid/2:.0f}" cy="{y+176}" rx="30" ry="11" fill="#f7c07a" opacity=".4"/>')  # worn seat centre
    # base front: pleated skirt, studs, shadow line
    s.append(f'<rect x="{ix}" y="{y+204}" width="{iw}" height="40" fill="#c26620" {o5}/>'
             f'<rect x="{ix}" y="{y+204}" width="{iw}" height="9" fill="#8f4a16" opacity=".7"/>')
    for px in range(int(ix+14),int(ix+iw-8),26):
        s.append(f'<path d="M{px} {y+210} v30" stroke="#8f4a16" stroke-width="3.5"/>'
                 f'<circle cx="{px+12}" cy="{y+236}" r="3" fill="#d9a45b"/>')
    # rolled arms: scroll spiral, top highlight, side seam, nailheads, wear patch
    for side in (0,1):
        ax=x+6 if side==0 else x+w-arm-6
        fill="#dd7f30" if side==0 else "#c26620"
        s.append(f'<path d="M{ax} {y+h} V{y+96} Q{ax} {y+58} {ax+arm/2} {y+58} Q{ax+arm} {y+58} {ax+arm} {y+96} V{y+h}Z" fill="{fill}" {O}/>'
                 f'<path d="M{ax+10} {y+92} Q{ax+14} {y+66} {ax+arm/2} {y+64}" fill="none" stroke="#ffc38a" stroke-width="7" opacity=".85" stroke-linecap="round"/>'
                 f'<circle cx="{ax+arm/2}" cy="{y+96}" r="27" fill="#e8893a" {o5}/>'
                 f'<circle cx="{ax+arm/2}" cy="{y+96}" r="18" fill="none" stroke="#a6531a" stroke-width="4"/>'
                 f'<circle cx="{ax+arm/2}" cy="{y+96}" r="9" fill="none" stroke="#8f4a16" stroke-width="4"/>'
                 f'<circle cx="{ax+arm/2}" cy="{y+96}" r="3.5" fill="#7a3c10"/>'
                 f'<path d="M{ax+12} {y+140} V{y+h-14} M{ax+arm-12} {y+140} V{y+h-14}" stroke="#a6531a" stroke-width="3.5"/>'
                 f'<ellipse cx="{ax+arm/2}" cy="{y+66}" rx="20" ry="7" fill="#f7c07a" opacity=".55"/>')
        for ny in range(int(y+150),int(y+h-16),24):
            s.append(f'<circle cx="{ax+arm/2}" cy="{ny}" r="3.2" fill="#d9a45b" stroke="#7a3c10" stroke-width="1.2"/>')
    # velvet texture strokes
    for _ in range(240):
        vx,vy=r.uniform(x+24,x+w-24),r.uniform(y+16,y+h-16); ln=r.uniform(4,11)
        s.append(f'<path d="M{vx:.0f} {vy:.0f} l{ln:.0f} {r.uniform(-2,2):.0f}" stroke="{"#ffb066" if r.random()<.5 else "#8f4a16"}" stroke-width="1.6" opacity=".16"/>')
    # patterned throw pillow (left seat) + striped throw over right arm
    px,py=ix+22,y+94
    s.append(f'<ellipse cx="{px+38}" cy="{py+76}" rx="40" ry="9" fill="#7a3c10" opacity=".55"/>'
             f'<g transform="rotate(-9 {px+36} {py+36})"><rect x="{px}" y="{py}" width="74" height="74" rx="14" fill="#2e7f76" {o5}/>'
             f'<rect x="{px+9}" y="{py+9}" width="56" height="56" rx="10" fill="none" stroke="#d9a45b" stroke-width="3.5"/>'
             f'<path d="M{px+37} {py+16} l14 21 l-14 21 l-14 -21Z" fill="#d9a45b" opacity=".9"/>'
             f'<circle cx="{px+37}" cy="{py+37}" r="5" fill="#8e3b34"/></g>')
    # bun feet
    for fx in (x+44,x+w-44):
        s.append(f'<ellipse cx="{fx}" cy="{y+h+6}" rx="20" ry="11" fill="#4a3220" {o4}/>'
                 f'<ellipse cx="{fx-6}" cy="{y+h+2}" rx="8" ry="4" fill="#8a5f38"/>')
    return ''.join(s)

def coffee_table(x,y):
    r=random.Random(int(x+y))
    s=[f'<g><ellipse cx="{x+72}" cy="{y+92}" rx="92" ry="14" fill="#000" opacity=".30"/>'
      f'<path d="M{x+18} {y+38} L{x+8} {y+90} M{x+122} {y+38} L{x+134} {y+90}" stroke="#3d2817" stroke-width="10" stroke-linecap="round"/>'
      f'<path d="M{x+22} {y+66} H{x+120}" stroke="#3d2817" stroke-width="6"/>'
      f'<rect x="{x}" y="{y+18}" width="144" height="26" rx="8" fill="#7a5230" {o5}/>'
      f'<rect x="{x+3}" y="{y+20}" width="138" height="8" rx="4" fill="#a87a4c"/>'
      f'<path d="M{x+8} {y+34} H{x+136}" stroke="#4e331f" stroke-width="3"/>']
    for _ in range(6):
        gy=y+r.uniform(24,40)
        s.append(f'<path d="M{x+10} {gy:.0f} q40 {r.uniform(-3,3):.0f} 84 0" stroke="#4e331f" stroke-width="2" fill="none" opacity=".55"/>')
    s.append(f'<path d="M{x+16} {y+22} l52 0 l-14 18 h-52Z" fill="#ffd98a" opacity=".18"/>'  # tabletop reflection
      f'<g transform="rotate(-8 {x+38} {y+12})"><rect x="{x+10}" y="{y}" width="54" height="25" rx="3" fill="#8e3b34" {o3}/>'
      f'<rect x="{x+14}" y="{y-3}" width="52" height="24" rx="3" fill="#e8cf9a" {o3}/><path d="M{x+20} {y+5} h38 M{x+20} {y+12} h28" stroke="#8e3b34" stroke-width="3"/></g>'
      f'<ellipse cx="{x+104}" cy="{y+21}" rx="27" ry="7" fill="#e8e2cf" {o3}/>'
      f'<path d="M{x+88} {y-9} h33 l-4 27 h-25Z" fill="#2e7f76" {o4}/>'
      f'<path d="M{x+92} {y-9} l3 27 h9 l-2 -27Z" fill="#57ada2"/>'
      f'<path d="M{x+121} {y-3} q20 4 12 16 q-6 9 -16 5" fill="none" stroke="#211712" stroke-width="4"/>'
      f'<ellipse cx="{x+104}" cy="{y-9}" rx="16.5" ry="5" fill="#4a2c18" {o3}/>'
      f'<ellipse cx="{x+99}" cy="{y-10}" rx="6" ry="2" fill="#a87a4c"/>'
      + steam(x+96,y-20,.9,.9) + '</g>')
    return ''.join(s)

def lamp(x,y):
    return (f'<g><path d="M{x} 0 V{y}" stroke="#211712" stroke-width="4"/>'
      f'<path d="M{x-52} {y+128} L{x-28} {y+30} H{x+28} L{x+52} {y+128}Z" fill="#ffd98a" opacity=".13"/>'  # light cone
      f'<circle cx="{x}" cy="{y+38}" r="58" fill="#ffd98a" opacity=".20"/>'
      f'<circle cx="{x}" cy="{y+38}" r="40" fill="#ffd98a" opacity=".30"/>'
      f'<circle cx="{x}" cy="{y+38}" r="24" fill="#ffe6a8" opacity=".45"/>'
      f'<path d="M{x-31} {y+35} L{x-14} {y} H{x+14} L{x+31} {y+35}Z" fill="#c1272d" {o5}/>'
      f'<path d="M{x-31} {y+35} L{x-14} {y} H{x-2} L{x-8} {y+35}Z" fill="#e04a50"/>'
      f'<path d="M{x+12} {y} H{x+14} L{x+31} {y+35} H{x+18}Z" fill="#8f1d22"/>'
      f'<rect x="{x-16}" y="{y-6}" width="32" height="9" rx="4" fill="#8a5f38" {o3}/>'
      f'<circle cx="{x}" cy="{y+42}" r="11" fill="#ffe6a8" {o3}/>'
      f'<circle cx="{x-3}" cy="{y+38}" r="4" fill="#fff8e0"/></g>')

def sign(x,y):
    s=[f'<rect x="{x+6}" y="{y+7}" width="212" height="54" rx="8" fill="#000" opacity=".35"/>',
       f'<g><rect x="{x}" y="{y}" width="212" height="54" rx="8" fill="#274d3d" {o5}/>'
       f'<rect x="{x+6}" y="{y+6}" width="200" height="42" rx="6" fill="none" stroke="#d9a45b" stroke-width="2.5"/>'
       f'<path d="M{x+4} {y+4} H{x+208}" stroke="#4a7a63" stroke-width="4"/>'
       f'<text x="{x+106}" y="{y+36}" font-family="Georgia,serif" font-size="20" font-weight="bold" fill="#f0d9a0" text-anchor="middle" letter-spacing="2">CENTRAL PERK</text>']
    for sx,sy in [(x+12,y+12),(x+200,y+12),(x+12,y+42),(x+200,y+42)]:
        s.append(f'<circle cx="{sx}" cy="{sy}" r="3.4" fill="#d9a45b" stroke="#211712" stroke-width="1.4"/>')
    s.append('</g>')
    return ''.join(s)

def light_shafts(variant):
    r=random.Random(17); s=[]
    if variant in ('joey','monica'):  # window left -> shafts fall right
        bands=[(210,120,470,560,120),(236,300,540,700,80),(180,90,380,470,60)]
    else:  # window right -> shafts fall left
        bands=[(390,120,130,560,120),(364,300,60,700,80),(420,90,220,470,60)]
    for (x1,y1,x2,y2,w) in bands:
        sgn=1 if x2>x1 else -1
        s.append(f'<path d="M{x1} {y1} L{x2} {y2} L{x2+sgn*w} {y2} L{x1+sgn*w*.55:.0f} {y1}Z" fill="#ffe6a8" opacity=".045"/>')
    for _ in range(42):  # dust motes in the light
        dx=r.uniform(120,480) if variant!='rachel' else r.uniform(120,480)
        s.append(f'<circle cx="{dx:.0f}" cy="{r.uniform(150,640):.0f}" r="{r.uniform(1.2,2.8):.1f}" fill="#fff3d6" opacity="{r.uniform(.25,.6):.2f}"/>')
    return ''.join(s)

def bg(variant):
    # BG layer
    if variant=='joey':
        back=[window(18,104,218,292), counter(398,300,178), sign(14,30)]
    elif variant=='rachel':
        back=[window(364,104,218,292), counter(20,300,178), sign(374,30)]
    else:
        back=[window(18,104,196,272), counter(404,286,176), sign(14,30)]
    table_x=22 if variant=='rachel' else 414
    s=[bricks(), floor_rug()]+back
    # depth separation: BG pushed back (darker, cooler) before MG/FG
    s.append('<rect width="600" height="762" fill="#14201e" opacity="0.14"/>')
    s.append(light_shafts(variant))
    # MG: the sofa, big and main; FG: coffee table + lamps
    s.append(couch(24,492,552))
    s.append('<rect y="492" width="600" height="270" fill="#1c1008" opacity="0.07"/>')  # MG sits behind character
    s.append(coffee_table(table_x,728))
    if variant=='joey': s+=[lamp(268,36),lamp(548,30)]
    elif variant=='rachel': s+=[lamp(60,30),lamp(330,36)]
    else: s+=[lamp(262,34),lamp(552,28)]
    return ''.join(s)

def char_shadow():
    # soft body shadow on sofa/floor + double contact shadow at feet = character pop
    return ('<ellipse cx="312" cy="520" rx="164" ry="360" fill="#140c06" opacity=".09"/>'
            '<ellipse cx="300" cy="862" rx="158" ry="26" fill="#000" opacity=".34"/>'
            '<ellipse cx="300" cy="856" rx="112" ry="17" fill="#000" opacity=".34"/>')

def fg_overlay():
    return ('<rect width="600" height="900" fill="url(#vig)"/>'
            '<path d="M0 900 V760 Q60 900 0 900Z" fill="#000" opacity=".14"/>'
            '<path d="M600 900 V760 Q540 900 600 900Z" fill="#000" opacity=".14"/>')

def depth_overlay(name):
    """Character depth: face modelling, hair strands, rim light, cel + folds."""
    r=random.Random({'joey':5,'rachel':6,'monica':7}[name]); s=[]
    # --- face depth (shared construction, per-face tweaks) ---
    s.append('<path d="M330 128 Q352 180 346 232 Q340 264 314 276 Q338 210 330 128Z" fill="#c97e52" opacity=".20"/>'  # right cheek/jaw cel
             '<path d="M300 196 q12 24 4 36 l14 2 q-2 -22 -8 -38Z" fill="#c97e52" opacity=".30"/>'  # nose side shadow
             '<ellipse cx="262" cy="222" rx="16" ry="9" fill="#e89a8a" opacity=".35"/>'
             '<ellipse cx="340" cy="222" rx="15" ry="9" fill="#d97a68" opacity=".38"/>'
             '<path d="M250 206 q14 8 28 4 M322 206 q14 4 28 -4" fill="none" stroke="#c97e52" stroke-width="4" opacity=".6"/>'  # under-eye/brow bone
             '<path d="M282 272 q18 8 36 0" fill="none" stroke="#c97e52" stroke-width="4" opacity=".55"/>')  # chin shadow
    if name=='joey':
        s.append('<path d="M232 150 Q228 210 240 252" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".9" stroke-linecap="round"/>'  # face rim L
                 '<path d="M366 150 Q370 210 358 250" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".55" stroke-linecap="round"/>'  # cool rim R
                 '<ellipse cx="226" cy="198" rx="7" ry="13" fill="none" stroke="#b97a52" stroke-width="3.5"/>'
                 '<ellipse cx="374" cy="198" rx="7" ry="13" fill="none" stroke="#a8663e" stroke-width="3.5"/>')
        for i in range(16):  # hair strands following sweep
            hx=r.uniform(238,362); hy=r.uniform(82,128)
            s.append(f'<path d="M{hx:.0f} {hy:.0f} q{r.uniform(14,34):.0f} {r.uniform(-6,8):.0f} {r.uniform(30,54):.0f} {r.uniform(2,16):.0f}" fill="none" stroke="{"#6b4f3d" if i%3 else "#0f0a08"}" stroke-width="2.6" opacity=".8"/>')
        s.append('<path d="M244 96 Q300 74 356 98" fill="none" stroke="#a87a5c" stroke-width="6" opacity=".8" stroke-linecap="round"/>'  # hair highlight band
                 # jacket/tee/jeans cel + folds + rim
                 '<path d="M214 320 Q196 430 206 540" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".75" stroke-linecap="round"/>'
                 '<path d="M386 330 Q402 430 394 540" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".45" stroke-linecap="round"/>'
                 '<path d="M340 360 Q352 450 344 540 L398 552 Q408 430 386 316Z" fill="#000" opacity=".22"/>'
                 '<path d="M262 400 q-8 60 0 120 M282 430 q16 10 34 2 M316 400 q8 60 2 118" fill="none" stroke="#b3a17e" stroke-width="3.5" opacity=".8"/>'
                 '<path d="M226 340 q18 22 44 26 M374 340 q-18 22 -44 26" fill="none" stroke="#000" stroke-width="4" opacity=".5"/>'
                 '<path d="M240 580 q-6 110 2 190 M360 580 q6 110 -2 190" fill="none" stroke="#6e93c4" stroke-width="5" opacity=".65"/>'
                 '<path d="M322 560 L378 560 L384 800 h-56Z" fill="#16283f" opacity=".35"/>'
                 '<path d="M252 640 q22 8 44 0 M306 640 q22 8 42 0" fill="none" stroke="#16283f" stroke-width="4" opacity=".7"/>')
    elif name=='rachel':
        s.append('<path d="M244 150 Q240 214 254 252" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".9" stroke-linecap="round"/>'
                 '<path d="M356 150 Q360 214 346 252" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".55" stroke-linecap="round"/>'
                 '<path d="M284 250 q16 6 32 0" fill="none" stroke="#fff" stroke-width="3.5" opacity=".85"/>')  # lip gloss
        for i in range(40):  # layered hair strands, both falls
            side=-1 if i%2==0 else 1; hx=300+side*r.uniform(44,62); hy=r.uniform(96,180)
            s.append(f'<path d="M{hx:.0f} {hy:.0f} q{side*r.uniform(2,12):.0f} {r.uniform(60,110):.0f} {side*r.uniform(-6,10):.0f} {r.uniform(100,150):.0f}" fill="none" stroke="{"#e3c188" if i%3 else "#7d5a30"}" stroke-width="2.6" opacity=".75"/>')
        s.append('<path d="M248 92 Q300 66 352 92" fill="none" stroke="#f4dcb0" stroke-width="7" opacity=".85" stroke-linecap="round"/>'
                 '<path d="M238 320 Q228 420 234 510" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".8" stroke-linecap="round"/>'
                 '<path d="M362 320 Q372 420 366 510" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".5" stroke-linecap="round"/>'
                 '<path d="M330 310 L362 302 L374 516 H330Z" fill="#8a7a5f" opacity=".28"/>'  # shirt cel R
                 '<path d="M258 372 q-5 44 0 88 M342 372 q5 44 0 88 M274 456 q10 14 7 36 M326 456 q-10 14 -7 36" fill="none" stroke="#b3a17e" stroke-width="3" opacity=".55"/>'
                 '<path d="M246 530 L232 640 M354 530 L368 640" fill="none" stroke="#5d7ab8" stroke-width="5" opacity=".7"/>'  # skirt pleat light
                 '<path d="M330 516 H374 L402 648 Q366 660 330 656Z" fill="#0d1626" opacity=".4"/>'
                 '<path d="M258 640 q-4 80 0 158 M342 640 q4 80 0 158" fill="none" stroke="#fff0dd" stroke-width="5" opacity=".55"/>'  # leg light
                 '<path d="M322 640 L348 620 L360 800 h-30Z" fill="#c97e52" opacity=".30"/>')
    else:
        s.append('<path d="M246 150 Q242 214 258 254" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".9" stroke-linecap="round"/>'
                 '<path d="M354 150 Q358 214 342 254" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".55" stroke-linecap="round"/>'
                 '<path d="M282 252 q18 6 36 0" fill="none" stroke="#ffb0a8" stroke-width="3.5" opacity=".9"/>')
        for i in range(42):  # silky long strands
            side=-1 if i%2==0 else 1; hx=300+side*r.uniform(40,60); hy=r.uniform(92,170)
            s.append(f'<path d="M{hx:.0f} {hy:.0f} q{side*r.uniform(2,10):.0f} {r.uniform(80,130):.0f} {side*r.uniform(-4,8):.0f} {r.uniform(140,195):.0f}" fill="none" stroke="{"#7a5a44" if i%3 else "#140c08"}" stroke-width="2.6" opacity=".8"/>')
        s.append('<path d="M250 88 Q300 62 350 88" fill="none" stroke="#9a7a5e" stroke-width="6" opacity=".85" stroke-linecap="round"/>'
                 '<path d="M240 320 Q230 440 238 556" fill="none" stroke="#ffe2b0" stroke-width="6" opacity=".75" stroke-linecap="round"/>'
                 '<path d="M360 320 Q370 440 362 556" fill="none" stroke="#9fd8d2" stroke-width="4" opacity=".5" stroke-linecap="round"/>'
                 '<path d="M322 344 H338 L356 606 Q338 612 320 614Z" fill="#8a7a5f" opacity=".32"/>'  # apron cel R
                 '<path d="M274 392 q-5 62 0 124 M300 470 q14 8 30 0 M284 556 q16 7 32 0" fill="none" stroke="#b3a17e" stroke-width="3" opacity=".55"/>'  # apron folds
                 '<path d="M246 340 q-4 110 2 216" fill="none" stroke="#ff9a8a" stroke-width="5" opacity=".6"/>'  # turtleneck light edge
                 '<path d="M248 600 q-4 100 0 196 M352 600 q4 100 0 196" fill="none" stroke="#5d7ab8" stroke-width="5" opacity=".65"/>'
                 '<path d="M320 570 L360 560 L372 800 h-44Z" fill="#101c33" opacity=".38"/>')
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
    s=[bg('joey'),char_shadow()]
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
    s.append(depth_overlay('joey')); s.append(fg_overlay()); s.append(grain(11))
    return wrap(''.join(s),'Joey Tribbiani — Central Perk')

def rachel():
    skin="#f0c09a"; hair="#a97c46"; hairL="#e3c188"; hairD="#7d5a30"
    s=[bg('rachel'),char_shadow()]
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
    s.append(depth_overlay('rachel')); s.append(fg_overlay()); s.append(grain(23))
    return wrap(''.join(s),'Rachel Green — Central Perk')

def monica():
    skin="#f3c6a5"; hair="#332016"; hairL="#5d4030"; red="#c1272d"; redD="#8f1d22"
    s=[bg('monica'),char_shadow()]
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
    s.append(depth_overlay('monica')); s.append(fg_overlay()); s.append(grain(37))
    return wrap(''.join(s),'Monica Geller — Central Perk')

def wrap(body,title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">'
            f'<title>{title}</title><defs><radialGradient id="vig" cx="50%" cy="46%" r="75%">'
            f'<stop offset="62%" stop-color="#000" stop-opacity="0"/>'
            f'<stop offset="100%" stop-color="#000" stop-opacity="0.34"/></radialGradient></defs>{body}'
            f'<rect x="4" y="4" width="592" height="892" rx="18" fill="none" stroke="#211712" stroke-width="8"/></svg>')

for name,fn in [('joey',joey),('rachel',rachel),('monica',monica)]:
    open(os.path.join(OUT,name+'.svg'),'w').write(fn())
    print(name,'written')
