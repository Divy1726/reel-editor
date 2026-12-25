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
    for i in range(58):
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
    # --- face depth: per-actor modelling, NO shared template ---
    if name=='joey':  # full cheeks, jaw shadow, no blush
        s.append('<path d="M338 130 Q356 190 348 240 Q342 266 322 278 Q344 210 338 130Z" fill="#c97e52" opacity=".22"/>'
                 '<path d="M300 200 q12 22 4 32 l14 2 q-2 -20 -8 -34Z" fill="#c97e52" opacity=".28"/>'
                 '<path d="M252 214 q14 10 28 6 M320 214 q14 4 28 -6" fill="none" stroke="#c97e52" stroke-width="4" opacity=".55"/>'
                 '<path d="M276 282 q24 7 48 0" fill="none" stroke="#a8663e" stroke-width="4" opacity=".6"/>')
    elif name=='rachel':  # soft blush, small chin shadow
        s.append('<path d="M330 128 Q350 184 342 230 Q334 258 314 272 Q336 206 330 128Z" fill="#d99a6e" opacity=".20"/>'
                 '<ellipse cx="264" cy="222" rx="15" ry="9" fill="#e89a8a" opacity=".26"/>'
                 '<ellipse cx="336" cy="222" rx="14" ry="9" fill="#e89a8a" opacity=".26"/>'
                 '<path d="M288 272 q12 6 24 0" fill="none" stroke="#c97e52" stroke-width="3.5" opacity=".5"/>')
    else:  # monica: angular cheek planes + jaw shadow
        s.append('<path d="M332 126 Q352 186 346 232 Q338 262 318 276 Q340 208 332 126Z" fill="#d99a6e" opacity=".24"/>'
                 '<path d="M254 216 L282 252 L262 254 Q250 236 254 216Z" fill="#d99a6e" opacity=".20"/>'
                 '<path d="M346 216 L318 252 L338 254 Q350 236 346 216Z" fill="#c97e52" opacity=".22"/>'
                 '<ellipse cx="264" cy="224" rx="13" ry="8" fill="#e89a8a" opacity=".30"/>'
                 '<ellipse cx="336" cy="224" rx="13" ry="8" fill="#e89a8a" opacity=".30"/>')
    if name=='joey':
        s.append('<ellipse cx="228" cy="198" rx="6" ry="12" fill="none" stroke="#a8663e" stroke-width="3"/>')
        for i in range(6):  # hair strands following sweep
            hx=r.uniform(246,340); hy=r.uniform(78,108)
            s.append(f'<path d="M{hx:.0f} {hy:.0f} q{r.uniform(14,34):.0f} {r.uniform(-6,8):.0f} {r.uniform(30,54):.0f} {r.uniform(2,16):.0f}" fill="none" stroke="{"#6b4f3d" if i%3 else "#0f0a08"}" stroke-width="2.6" opacity=".45"/>')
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
        s.append('<path d="M286 252 q14 4 28 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>')  # lip gloss
        for i in range(40):  # layered hair strands, both falls
            side=-1 if i%2==0 else 1; hx=300+side*r.uniform(46,66); hy=r.uniform(90,150)
            s.append(f'<path d="M{hx:.0f} {hy:.0f} q{side*r.uniform(2,12):.0f} {r.uniform(44,78):.0f} {side*r.uniform(-6,10):.0f} {r.uniform(72,112):.0f}" fill="none" stroke="{"#e3c188" if i%3 else "#7d5a30"}" stroke-width="2.6" opacity=".75"/>')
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
        s.append('<path d="M286 252 q14 4 28 0" fill="none" stroke="#ffb0a8" stroke-width="3" opacity=".8"/>')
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
            for a in (-13,-4,5,13):
                s.append(f'<path d="M{ex+a} {cy-18} l{a//3} -8" stroke="#211712" stroke-width="3.5" stroke-linecap="round"/>')
            s.append(f'<path d="M{ex-16} {cy-14} Q{ex} {cy-24} {ex+16} {cy-14}" fill="none" stroke="#b98a9a" stroke-width="5" opacity=".8"/>')
    return ''.join(s)


# ============================================================
# IDENTITY PASS: actor likeness in 2D caricature.
# Joey = Matt LeBlanc / Rachel = Jennifer Aniston /
# Monica = Courteney Cox. No shared eye/face template:
# different face geometry, eye shape+colour, brow weight,
# nose, mouth, hair silhouette, neck and build per actor.
# ============================================================
def almond_eye(cx,cy,color,sgn,droop=0,lash=False,iris_r=8):
    ix,ox=cx-sgn*22,cx+sgn*22  # inner, outer corner
    s=[f'<path d="M{ix} {cy} Q{cx} {cy-18} {ox} {cy-2+droop} Q{cx} {cy+13} {ix} {cy}Z" fill="#fff" {o3}/>'
       f'<circle cx="{cx}" cy="{cy-1}" r="{iris_r}" fill="{color}"/>'
       f'<circle cx="{cx}" cy="{cy-1}" r="{iris_r*0.45:.1f}" fill="#17100c"/>'
       f'<circle cx="{cx-3}" cy="{cy-4}" r="2.4" fill="#fff"/>'
       # upper lid line (droopy for Joey, upturned wing for Rachel)
       f'<path d="M{ix} {cy} Q{cx} {cy-19} {ox+sgn*3} {cy-3+droop}" fill="none" stroke="#211712" stroke-width="4.5" stroke-linecap="round"/>'
       # lid fold + lower lid / bag line
       f'<path d="M{ix+sgn*3} {cy-11} Q{cx} {cy-21} {ox-sgn*2} {cy-10+droop}" fill="none" stroke="#b97a52" stroke-width="3" opacity=".75"/>'
       f'<path d="M{ix+sgn*5} {cy+9} Q{cx} {cy+15} {ox-sgn*5} {cy+8+droop*0.5:.0f}" fill="none" stroke="#c98d63" stroke-width="3" opacity=".8"/>']
    if lash:
        for a in (-14,-5,5,14):
            s.append(f'<path d="M{cx+a} {cy-15} l{a//3} -6" stroke="#211712" stroke-width="3.2" stroke-linecap="round"/>')
    return ''.join(s)

def joey_head(skin,hair):
    """Matt LeBlanc: heavy straight brows low over droopy-lidded brown
    eyes, broad nose, square jaw + flat chin, asymmetric smirk,
    thick neck, forehead lock, jaw stubble."""
    s=[f'<path d="M262 236 h76 v74 h-76Z" fill="{skin}"/>'
       f'<path d="M262 236 h76 v34 q-38 16 -76 0Z" fill="#c98a5e"/>'
              f'<ellipse cx="230" cy="198" rx="14" ry="23" fill="{skin}" {o4}/><ellipse cx="370" cy="198" rx="14" ry="23" fill="{skin}" {o4}/>'
       f'<path d="M226 188 q8 10 0 22 M374 188 q-8 10 0 22" fill="none" stroke="#a8663e" stroke-width="3.5"/>'
       # square-jaw face: vertical sides, angular jaw corners, flat broad chin
       f'<path d="M236 124 Q238 90 300 88 Q362 90 364 124 L362 206 Q362 242 344 262 L328 282 Q300 290 272 282 L256 262 Q238 242 238 206Z" fill="{skin}" {O}/>'
       f'<path d="M338 112 L362 206 Q362 242 344 262 L328 282 L312 284 Q340 214 338 112Z" fill="#d99a6e" opacity=".5"/>'
       f'<path d="M256 262 L272 282 M344 262 L328 282" stroke="#b97a52" stroke-width="4" stroke-linecap="round"/>'  # jaw edge
       # brow-ridge shadow band
       f'<path d="M244 150 Q300 136 356 150 L356 170 Q300 158 244 170Z" fill="#c98a5e" opacity=".45"/>']
    # heavy brows: thick filled bars, left raised (how-you-doin), right low+straight
    s.append(f'<path d="M243 158 Q269 146 294 153 Q270 159 246 167 Q242 165 243 159Z" fill="#2a1c14"/>'
             f'<path d="M306 154 Q332 147 357 156 Q333 161 309 167 Q305 161 306 155Z" fill="#2a1c14"/>')
    s.append(almond_eye(268,188,"#4a2c18",-1,droop=4,iris_r=8.5))
    s.append(almond_eye(332,188,"#4a2c18",1,droop=4,iris_r=8.5))
    # broad straight nose, wide nostril base
    s.append(f'<path d="M295 192 L290 220 Q298 230 312 228" fill="none" stroke="#211712" stroke-width="4.5" stroke-linecap="round"/>'
             f'<path d="M282 226 q8 7 16 2 M306 228 q9 5 16 -2" fill="none" stroke="#211712" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="291" cy="224" r="2.6" fill="#7a4a30"/><circle cx="313" cy="224" r="2.6" fill="#7a4a30"/>')
    # asymmetric smirk (rises viewer-right), teeth glimpse, dimple creases
    s.append(f'<path d="M262 248 Q296 263 340 241" fill="none" stroke="#211712" stroke-width="5.5" stroke-linecap="round"/>'
             f'<path d="M309 254 Q325 251 337 244 Q335 255 323 258 Q312 259 309 254Z" fill="#fff" {o3}/>'
             f'<path d="M280 266 Q302 273 324 262" fill="none" stroke="#b97a52" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M248 234 q-7 14 3 25 M352 228 q9 13 1 24" fill="none" stroke="#a8663e" stroke-width="4.5" stroke-linecap="round"/>'
             f'<path d="M300 272 v8" stroke="#a8663e" stroke-width="3.5" stroke-linecap="round"/>')  # chin cleft hint
    # jaw stubble, denser at jawline, mouth kept clear
    r=random.Random(7)
    for i in range(90):
        x=r.uniform(246,354)
        y=r.uniform(256,284) if abs(x-300)>30 else r.uniform(266,284)
        s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="1.4" fill="#4a3428" opacity=".42"/>')
    # hair: thick mass, low hairline, big diagonal forehead lock, sideburns
    s.append(f'<path d="M224 178 Q212 66 300 60 Q388 66 376 178 L358 166 Q364 112 328 100 Q300 126 262 110 Q238 120 242 166Z" fill="{hair}" {O}/>'
             f'<path d="M244 118 Q286 80 356 98 Q324 106 302 128 Q282 152 258 148 Q240 138 244 118Z" fill="{hair}" {o4}/>'
             f'<path d="M258 146 Q272 128 300 118" fill="none" stroke="#6b4f3d" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M231 156 h14 l-3 44 q-6 8 -11 0Z" fill="{hair}" {o3}/>'
             f'<path d="M369 156 h-14 l3 44 q6 8 11 0Z" fill="{hair}" {o3}/>'
             f'<path d="M244 96 Q292 74 346 94 M254 114 Q300 94 340 108" fill="none" stroke="#6b4f3d" stroke-width="5" stroke-linecap="round"/>'
             # signature falling lock: sweeps from crown, pointed tip over right brow
             f'<path d="M282 84 Q336 84 354 118 Q362 144 344 164 Q340 132 316 114 Q292 98 268 104 Q268 88 282 84Z" fill="{hair}" {o4}/>'
             f'<path d="M292 96 Q330 100 344 128 M300 108 Q328 114 338 136" fill="none" stroke="#6b4f3d" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M252 104 Q244 128 250 150" fill="none" stroke="#6b4f3d" stroke-width="4" stroke-linecap="round"/>')
    return ''.join(s)

def rachel_head(skin,hair,hairL,hairD):
    """Jennifer Aniston: heart-oval face, small chin, GREEN almond
    eyes, soft arched brows, small nose, full natural lips,
    'The Rachel' layered collarbone cut with face-framing steps."""
    s=[f'<rect x="283" y="238" width="34" height="62" rx="12" fill="{skin}" {o5}/>'
       f'<path d="M283 238 h34 v26 q-17 10 -34 0Z" fill="#dd9f74"/>'
       # heart-oval: wider forehead, narrow jaw, small chin
       f'<path d="M236 132 Q238 88 300 86 Q362 88 364 132 L358 194 Q352 236 326 256 Q313 273 300 274 Q287 273 274 256 Q248 236 242 194Z" fill="{skin}" {O}/>'
       f'<path d="M330 106 L350 198 Q344 242 322 262 Q312 276 302 280 Q332 212 330 106Z" fill="#e0a87e" opacity=".5"/>'
       f'<circle cx="246" cy="212" r="6.5" fill="#f0d9a0" {o3}/><circle cx="354" cy="212" r="6.5" fill="#f0d9a0" {o3}/>'
       # eyeshadow wash
       f'<path d="M248 176 Q270 160 294 174 Q270 166 248 176Z" fill="#c9a0ae" opacity=".8"/>'
       f'<path d="M306 174 Q330 160 352 176 Q330 166 306 174Z" fill="#c9a0ae" opacity=".8"/>'
       # soft arched light-brown brows (right raised: knowing look)
       f'<path d="M248 158 Q271 145 295 155" fill="none" stroke="#7d5a30" stroke-width="6.5" stroke-linecap="round"/>'
       f'<path d="M305 150 Q329 139 352 151" fill="none" stroke="#7d5a30" stroke-width="6.5" stroke-linecap="round"/>']
    s.append(almond_eye(268,185,"#4a7a4a",-1,droop=-3,lash=True,iris_r=8.5))  # green eyes
    s.append(almond_eye(332,185,"#4a7a4a",1,droop=-3,lash=True,iris_r=8.5))
    # small straight nose
    s.append(f'<path d="M300 192 q5 16 -2 24 q7 5 14 1" fill="none" stroke="#211712" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="297" cy="217" r="2" fill="#a8663e"/><circle cx="309" cy="217" r="2" fill="#a8663e"/>'
             # full natural lips, slight teeth glimpse, chin crease
             f'<path d="M278 239 Q289 231 300 237 Q311 231 322 239 Q318 253 300 255 Q282 253 278 239Z" fill="#c96a7a" {o4}/>'
             f'<path d="M285 241 Q300 246 315 241 Q311 247 300 248 Q289 247 285 241Z" fill="#fff"/>'
             f'<path d="M286 253 q14 4 28 0" fill="none" stroke="#e89aa8" stroke-width="3.5" stroke-linecap="round"/>'
             f'<path d="M291 266 q9 4 18 0" fill="none" stroke="#c98a5e" stroke-width="3.5" stroke-linecap="round"/>')
    # THE RACHEL: side part, crown volume, stepped face-framing layers,
    # choppy collarbone ends flipping out, dark roots + blonde ribbons
    s.append(f'<path d="M226 170 Q214 46 300 38 Q386 46 374 170 L352 146 Q358 94 324 82 Q302 112 266 100 Q242 108 248 148Z" fill="{hair}" {O}/>'
             f'<path d="M324 84 Q306 106 282 110 Q306 92 324 84Z" fill="{hairD}"/>'  # root shadow at part
             # left layered lock: 3 steps in at cheek/jaw, flip-out tip
             f'<path d="M230 136 Q206 212 222 278 L242 258 L230 316 L264 292 Q246 224 248 150Z" fill="#c49a5e" {o5}/>'
             f'<path d="M234 316 Q210 324 198 306 Q220 296 242 304 Q244 312 234 316Z" fill="#c49a5e" {o4}/>'
             # right layered lock
             f'<path d="M370 136 Q394 212 378 278 L358 258 L370 316 L336 292 Q354 224 352 150Z" fill="#b98a52" {o5}/>'
             f'<path d="M366 316 Q390 324 402 306 Q380 296 358 304 Q356 312 366 316Z" fill="#b98a52" {o4}/>'
             # cheekbone + jaw layer steps flicking outward (The Rachel)
             f'<path d="M240 198 Q216 204 208 224 Q228 234 248 226 Q244 210 240 198Z" fill="#c49a5e" {o4}/>'
             f'<path d="M360 192 Q386 196 394 218 Q374 230 354 222 Q356 206 360 192Z" fill="#b98a52" {o4}/>'
             f'<path d="M236 254 Q216 260 210 278 Q230 286 246 276 Q242 264 236 254Z" fill="#d9b478" {o4}/>'
             f'<path d="M364 248 Q384 252 392 272 Q372 282 356 272 Q358 260 364 248Z" fill="#c49a5e" {o4}/>'
             f'<path d="M244 214 Q258 224 262 244 M356 214 Q342 224 338 244" fill="none" stroke="{hairD}" stroke-width="4" stroke-linecap="round"/>')
    for d in ["M250 96 Q288 70 334 88","M242 150 Q234 226 248 292","M358 150 Q366 226 352 292",
              "M262 78 Q302 62 342 80","M252 190 Q246 250 258 300","M348 190 Q354 250 342 300"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairL}" stroke-width="7" stroke-linecap="round"/>')
    s.append(f'<path d="M238 170 L258 160 L252 250 L234 262Z" fill="{hairL}" opacity=".55"/>'
             f'<path d="M362 170 L342 160 L348 250 L366 262Z" fill="{hairL}" opacity=".55"/>'
             f'<path d="M252 84 Q292 62 338 80 L332 96 Q292 78 258 98Z" fill="{hairL}" opacity=".8"/>')
    for d in ["M258 160 Q252 232 264 286","M342 160 Q348 232 336 286"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairD}" stroke-width="4" stroke-linecap="round"/>')
    s.append('<path d="M274 292 Q300 312 326 292" fill="none" stroke="#d9a45b" stroke-width="4"/>'
             '<circle cx="300" cy="306" r="6" fill="#d9a45b" stroke="#211712" stroke-width="3"/>')
    return ''.join(s)

def monica_head(skin,hair,hairL):
    """Courteney Cox: long angular face, widest at cheekbones,
    strong defined jaw, intense BLUE eyes, defined dark brows,
    straight nose, structured red lips, sleek centre-part hair."""
    s=[f'<rect x="280" y="240" width="40" height="52" rx="10" fill="{skin}" {o5}/>'
       f'<path d="M280 240 h40 v24 q-20 11 -40 0Z" fill="#dd9f74"/>'
       # angular face: cheekbones widest, jaw tapers to firm chin
       f'<path d="M238 128 Q240 86 300 84 Q360 86 362 128 L358 190 Q368 218 346 242 L326 266 Q300 278 274 266 L254 242 Q232 218 242 190Z" fill="{skin}" {O}/>'
       f'<path d="M330 102 L350 194 Q358 222 340 246 L322 272 L308 280 Q336 208 330 102Z" fill="#e6ae87" opacity=".55"/>'
       # jaw edge lines ear->chin (defined jaw read)
       f'<path d="M250 210 L276 264 M350 210 L324 264" fill="none" stroke="#c98a5e" stroke-width="4" stroke-linecap="round"/>'
       f'<circle cx="356" cy="208" r="6" fill="#f0d9a0" {o3}/>'  # stud, hair tucked this side
       # deep-set socket shadow
       f'<path d="M248 174 Q271 159 295 172 Q271 165 248 174Z" fill="#d9a878" opacity=".8"/>'
       f'<path d="M305 172 Q329 159 352 174 Q329 165 305 172Z" fill="#d9a878" opacity=".8"/>'
       # defined dark brows, inner ends down (determined), left raised
       f'<path d="M248 154 Q272 143 296 154" fill="none" stroke="#241610" stroke-width="6.5" stroke-linecap="round"/>'
       f'<path d="M304 154 Q328 144 352 153" fill="none" stroke="#241610" stroke-width="6.5" stroke-linecap="round"/>']
    s.append(almond_eye(269,184,"#2563a8",-1,droop=0,lash=True,iris_r=8.5))  # blue eyes, direct stare
    s.append(almond_eye(331,184,"#2563a8",1,droop=0,lash=True,iris_r=8.5))
    # straight defined nose, structured red lips, tight proud smile
    s.append(f'<path d="M298 190 L295 214 Q302 223 313 221" fill="none" stroke="#211712" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="295" cy="218" r="2.2" fill="#a8663e"/><circle cx="310" cy="218" r="2.2" fill="#a8663e"/>'
             f'<path d="M278 240 Q289 232 300 238 Q311 232 322 240 Q318 254 300 256 Q282 254 278 240Z" fill="#b81f2a" {o4}/>'
             f'<path d="M278 243 Q300 250 322 243" fill="none" stroke="#7a1219" stroke-width="3.5"/>'
             f'<path d="M286 253 q14 4 28 0" fill="none" stroke="#e86a72" stroke-width="3.5" stroke-linecap="round"/>'
             f'<path d="M258 232 q-5 10 2 18 M342 232 q5 10 -2 18" fill="none" stroke="#c98a5e" stroke-width="3.5"/>')
    # sleek centre-part hair: flat crown, straight panels to chest,
    # tucked behind viewer-right ear, sheen bands
    s.append(f'<path d="M230 164 Q224 76 300 70 Q376 76 370 164 L348 138 Q350 96 307 88 L300 98 L293 88 Q250 96 252 138Z" fill="{hair}" {O}/>'
                          f'<path d="M232 142 Q218 240 232 330 Q226 366 244 384 Q260 392 270 364 Q252 266 250 154Z" fill="{hair}" {o5}/>'
             f'<path d="M368 142 Q382 240 368 322 Q374 348 358 352 Q342 354 334 332 Q348 256 350 154Z" fill="#241610" {o5}/>')  # tucked side, shorter
    s.append(f'<path d="M300 68 L293 96 Q300 102 307 96Z" fill="#f6cdb0"/>'  # scalp at centre part
             f'<path d="M300 66 V100" stroke="#170d08" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M296 84 Q268 88 254 116 M304 84 Q332 88 346 116" fill="none" stroke="{hairL}" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M252 150 Q246 240 256 330 M348 150 Q354 240 344 320" fill="none" stroke="#170d08" stroke-width="4" opacity=".55"/>'
             f'<path d="M300 92 Q262 92 248 122 Q244 140 252 152 Q258 116 300 104Z" fill="{hair}"/>'
             f'<path d="M300 92 Q338 92 352 122 Q356 140 348 152 Q342 116 300 104Z" fill="{hair}"/>')
    for d in ["M252 98 Q280 74 297 90","M348 98 Q320 74 303 90","M246 180 Q240 286 254 368","M354 180 Q360 268 350 338"]:
        s.append(f'<path d="{d}" fill="none" stroke="{hairL}" stroke-width="6" stroke-linecap="round"/>')
    return ''.join(s)

# ---------- JOEY ----------
def vibe_overlay(name):
    """Vibe pass 2026-12-25: hair behaviour, expression, 4-finger grips.
    Rachel = layered flips + blue eyes + side-smile + bag grip.
    Monica = wavy hair fall + raised brow + spatula flip + grip fingers."""
    if name=='rachel':
        return """<g stroke-linecap="round" stroke-linejoin="round">
        <!-- layered Rachel flips covering shark-fin hair sides -->
        <path d="M238 120 Q196 170 204 250 Q196 300 222 338 Q214 300 238 282 Q226 330 254 352 Q246 260 252 180 Q250 140 238 120Z" fill="#a97c46" stroke="#211712" stroke-width="6"/>
        <path d="M362 120 Q404 170 396 250 Q404 300 378 338 Q386 300 362 282 Q374 330 346 352 Q354 260 348 180 Q350 140 362 120Z" fill="#a97c46" stroke="#211712" stroke-width="6"/>
        <path d="M226 160 Q218 240 236 316 M374 160 Q382 240 364 316" fill="none" stroke="#e3c188" stroke-width="7"/>
        <path d="M244 150 Q238 230 250 300 M356 150 Q362 230 350 300" fill="none" stroke="#7d5a30" stroke-width="4" opacity=".7"/>
        <!-- knowing side-smile replacing open mouth -->
        <ellipse cx="300" cy="243" rx="27" ry="16" fill="#eebd94"/>
        <path d="M280 240 Q302 254 326 236" fill="none" stroke="#b04a5a" stroke-width="6"/>
        <path d="M326 236 q6 -3 8 -9" fill="none" stroke="#b04a5a" stroke-width="4"/>
        <ellipse cx="256" cy="222" rx="13" ry="7" fill="#f0a58e" opacity=".75"/>
        <ellipse cx="344" cy="222" rx="13" ry="7" fill="#f0a58e" opacity=".75"/>
        <!-- pointed pumps over block heels -->
        <path d="M240 802 L300 802 L326 838 L252 838 L238 820Z" fill="#211712" stroke="#211712" stroke-width="5"/>
        <path d="M318 802 L378 802 L404 838 L330 838 L316 820Z" fill="#2c211b" stroke="#211712" stroke-width="5"/>
        <path d="M252 838 l-3 20 h13 l5 -20 M330 838 l-3 20 h13 l5 -20" fill="#211712"/>
        </g>"""
    if name=='monica':
        return """<g stroke-linecap="round" stroke-linejoin="round">
        <!-- wavy silky hair fall replacing straight witch curtains -->
        <path d="M246 110 Q214 190 226 270 Q210 330 236 392 Q228 350 252 336 Q240 386 268 408 Q258 300 262 200 Q262 140 246 110Z" fill="#332016" stroke="#1c110a" stroke-width="6"/>
        <path d="M354 110 Q386 190 374 270 Q390 330 364 392 Q372 350 348 336 Q360 386 332 408 Q342 300 338 200 Q338 140 354 110Z" fill="#332016" stroke="#1c110a" stroke-width="6"/>
        <path d="M240 160 Q232 260 248 350 M360 160 Q368 260 352 350" fill="none" stroke="#7a563e" stroke-width="6"/>
        <path d="M256 180 Q250 270 262 340 M344 180 Q350 270 338 340" fill="none" stroke="#5d4030" stroke-width="4"/>
        <!-- competitive expression: one brow up, blush, tight proud smile -->
        <path d="M252 140 Q272 128 292 138" fill="none" stroke="#241610" stroke-width="7"/>
        <path d="M308 146 Q328 140 348 146" fill="none" stroke="#241610" stroke-width="7"/>
        <ellipse cx="300" cy="244" rx="27" ry="16" fill="#f6cdb0"/>
        <path d="M280 242 Q300 256 322 240" fill="none" stroke="#c1272d" stroke-width="7"/>
        <ellipse cx="258" cy="222" rx="13" ry="7" fill="#f0a58e" opacity=".8"/>
        <ellipse cx="342" cy="222" rx="13" ry="7" fill="#f0a58e" opacity=".8"/>
        <!-- spatula FLIP: pancake mid-air + motion arcs -->
        <ellipse cx="468" cy="104" rx="40" ry="13" transform="rotate(-16 468 104)" fill="#f2c979" stroke="#211712" stroke-width="5"/>
        <ellipse cx="468" cy="100" rx="28" ry="7" transform="rotate(-16 468 100)" fill="#f7dc9e"/>
        <path d="M420 140 Q448 96 500 84 M414 168 Q436 124 486 106" fill="none" stroke="#211712" stroke-width="4" opacity=".55"/>
        <!-- spatula grip: palm + 4 fingers wrapped round handle + thumb -->
        <g fill="#f6cdb0" stroke="#211712" stroke-width="4.5">
        <ellipse cx="492" cy="288" rx="24" ry="30" transform="rotate(-14 492 288)"/>
        <rect x="468" y="258" width="44" height="14" rx="7" transform="rotate(-24 490 265)"/>
        <rect x="466" y="276" width="46" height="14" rx="7" transform="rotate(-24 489 283)"/>
        <rect x="468" y="294" width="42" height="14" rx="7" transform="rotate(-24 489 301)"/>
        <rect x="472" y="311" width="36" height="13" rx="6.5" transform="rotate(-24 490 317)"/>
        <ellipse cx="516" cy="292" rx="10" ry="19" transform="rotate(24 516 292)"/>
        </g>
        <!-- apron life: waist bow + hem curve + pocket shadow -->
        <path d="M300 466 L262 442 Q252 466 262 490Z M300 466 L338 442 Q348 466 338 490Z" fill="#c1272d" stroke="#211712" stroke-width="5"/>
        <circle cx="300" cy="466" r="11" fill="#8f1d22" stroke="#211712" stroke-width="4"/>
        <path d="M244 606 Q300 626 356 606" fill="none" stroke="#c9b896" stroke-width="5"/>
        </g>"""
    return ""


def joey():
    skin="#e2a173"; hair="#2a1e18"; jacket="#3b2e29"; jsh="#261c18"; jeans="#31517d"
    s=[bg('joey'),char_shadow()]
    # legs / boots
    s.append(f'<path d="M224 528 L208 796 h68 l16 -196 24 196 h68 L376 528Z" fill="{jeans}" {O}/>'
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
    s.append(f'<path d="M208 322 Q138 362 146 464 Q150 530 184 568 L230 548 Q210 468 222 392Z" fill="{jacket}" {O}/>'
      f'<path d="M176 430 q22 12 44 4 M186 540 l44 -16" {thin}/>'
      f'<ellipse cx="206" cy="578" rx="27" ry="30" fill="{skin}" {o5}/>'+fingers(206,596,skin,8))
    # torso tee + jacket open
    s.append(f'<path d="M226 300 H374 L386 548 H214Z" fill="#f4efe4" {O}/>'
      f'<path d="M262 300 q38 30 76 0 l-8 34 q-30 18 -60 0Z" fill="#e3dac6" {o4}/>'
      f'<path d="M252 390 q18 60 8 130 M348 390 q-16 60 -6 130 M282 470 q20 10 38 0" {thin}/>'
      # jacket panels
      f'<path d="M300 292 L202 306 Q178 420 190 552 L268 552 Q256 430 272 340Z" fill="{jacket}" {O}/>'
      f'<path d="M300 292 L398 306 Q422 420 410 552 L332 552 Q344 430 328 340Z" fill="{jsh}" {O}/>'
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
    # palm cupped under sandwich + wrist into forearm (drawn behind sandwich)
    s.append(f'<path d="M428 438 L424 478 Q446 492 468 476 L466 436 Q448 448 428 438Z" fill="{skin}" {o5}/>'  # wrist into sleeve
      f'<path d="M412 394 Q410 424 432 438 Q450 448 470 438 Q490 428 488 400 Q468 412 448 410 Q428 408 412 394Z" fill="{skin}" {o5}/>'
      f'<path d="M426 428 q22 10 44 0" fill="none" stroke="#a8663e" stroke-width="4" stroke-linecap="round"/>'
      f'<ellipse cx="450" cy="404" rx="42" ry="10" fill="#8a5a34" opacity=".45"/>')  # contact shadow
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
    # fingers WRAP over front bottom edge: tapered, bent, nails, creases;
    # thumb presses near (left) side of sandwich
    for (fx,tip,tilt) in [(424,366,-7),(442,358,-3),(460,360,2),(477,370,7)]:
        s.append(f'<g transform="rotate({tilt} {fx} 404)">'
          f'<path d="M{fx-7} 406 L{fx-7} {tip+10} Q{fx-7} {tip} {fx} {tip} Q{fx+7} {tip} {fx+7} {tip+10} L{fx+7} 406 Q{fx} 414 {fx-7} 406Z" fill="{skin}" {o3}/>'
          f'<ellipse cx="{fx}" cy="{tip+9}" rx="4.2" ry="5.5" fill="#f6d7c4" stroke="#a8663e" stroke-width="2"/>'
          f'<path d="M{fx-6} {tip+22} h12 M{fx-6} 392 h12" stroke="#a8663e" stroke-width="2.6" stroke-linecap="round"/></g>')
    s.append(f'<path d="M424 434 Q400 426 394 402 Q390 382 402 376 Q414 372 420 390 L430 418 Q434 434 424 434Z" fill="{skin}" {o4}/>'
      f'<ellipse cx="405" cy="385" rx="4.5" ry="6" transform="rotate(-18 405 385)" fill="#f6d7c4" stroke="#a8663e" stroke-width="2"/>'
      f'<path d="M398 404 q11 5 21 1" fill="none" stroke="#a8663e" stroke-width="3" stroke-linecap="round"/>')
    s.append(joey_head(skin,hair))
    s.append(depth_overlay('joey')); s.append(fg_overlay()); s.append(grain(11))
    return wrap(''.join(s),'Joey Tribbiani — Central Perk')

def rachel():
    skin="#eebd94"; hair="#a97c46"; hairL="#e3c188"; hairD="#7d5a30"
    s=[bg('rachel'),char_shadow()]
    # legs + heels (behind skirt)
    s.append(f'<path d="M264 620 L258 800 h34 l11 -150 18 150 h34 L340 620Z" fill="{skin}" {O}/>'
      f'<path d="M322 650 L330 800 h30 L348 620 h-26Z" fill="#dd9f74" opacity=".7"/>'
      f'<ellipse cx="272" cy="716" rx="15" ry="10" fill="#dd9f74"/><ellipse cx="338" cy="716" rx="15" ry="10" fill="#d19168"/>'
      # heels
      f'<path d="M244 800 h52 l22 34 h-70 l-6 -20Z" fill="#211712" {O}/><path d="M252 834 l-4 22 h14 l6 -22Z" fill="#211712" {o3}/>'
      f'<path d="M322 800 h52 l24 34 h-72 l-6 -20Z" fill="#2c211b" {O}/><path d="M330 834 l-4 22 h14 l6 -22Z" fill="#211712" {o3}/>'
      f'<path d="M250 806 q22 12 44 2 M328 806 q22 12 44 2" stroke="#d9a45b" stroke-width="4" fill="none"/>')
    # back hair: Rachel-cut layered mass, choppy pointed ends at collarbone
    s.append(f'<path d="M300 40 Q186 48 188 168 Q190 232 208 286 L196 330 L240 312 L254 344 L284 312 L316 344 L330 312 L374 330 L362 286 Q380 232 382 168 Q384 48 300 40Z" fill="{hair}" {O}/>'
             f'<path d="M214 200 Q220 280 244 332 M386 200 Q380 280 356 332" fill="none" stroke="{hairD}" stroke-width="5" opacity=".7"/>')
    # torso shirt
    s.append(f'<path d="M244 302 Q300 284 356 302 L360 414 Q366 468 364 516 H236 Q234 468 240 414Z" fill="#faf6ec" {O}/>'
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
    s.append(f'<ellipse cx="246" cy="320" rx="23" ry="26" fill="{skin}" {o5}/>')
    for i,dx in enumerate([-14,-5,5,14]):
        s.append(f'<rect x="{256+dx-6}" y="282" width="12" height="28" rx="6" transform="rotate({-14+i*9} {256+dx} 310)" fill="{skin}" {o3}/>')
    # right arm down bent, handbag on forearm
    s.append(f'<path d="M358 310 Q424 340 432 428 L386 446 Q376 384 344 344Z" fill="#efe7d6" {O}/>'
      f'<rect x="384" y="418" width="52" height="34" rx="8" transform="rotate(-16 410 435)" fill="#fffdf6" {o4}/>'
      f'<path d="M398 438 Q428 472 430 502 L388 498 Q388 470 372 452Z" fill="{skin}" {O}/>'
      f'<path d="M396 462 q16 14 34 16" fill="none" stroke="#c98a5e" stroke-width="4" stroke-linecap="round"/>')
    # twin straps converge INTO fist at (424,512): back strap, bag, then fist over
    s.append(f'<path d="M414 506 Q402 534 396 558 M436 506 Q452 532 466 558" fill="none" stroke="#3d2817" stroke-width="15" stroke-linecap="round"/>'
      f'<path d="M414 506 Q402 534 396 558 M436 506 Q452 532 466 558" fill="none" stroke="#7a4a2b" stroke-width="9" stroke-linecap="round"/>'
      f'<path d="M410 512 Q400 536 397 554 M440 512 Q454 534 464 554" fill="none" stroke="#f0d9a0" stroke-width="2.5" stroke-dasharray="6 5"/>'
      f'<path d="M372 552 H500 L512 656 Q512 676 490 676 H384 Q362 676 362 654Z" fill="#8a5a34" {O}/>'
      f'<path d="M470 552 H500 L512 656 Q512 676 490 676 H462Z" fill="#6e4525"/>'
      f'<path d="M372 552 H500 L496 606 Q436 630 376 606Z" fill="#9c683c" {o5}/>'  # flap
      f'<rect x="420" y="598" width="34" height="24" rx="5" fill="#d9a45b" {o4}/><circle cx="437" cy="610" r="5" fill="#8a5a34"/>'
      f'<circle cx="396" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/><circle cx="466" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/>'
      f'<path d="M376 640 H500 M380 566 Q436 588 492 566" stroke="#f0d9a0" stroke-width="3" stroke-dasharray="7 6" fill="none"/>')
    # gripping fist over strap bundle: curled fingers + thumb over front
    s.append(f'<ellipse cx="425" cy="516" rx="27" ry="24" fill="#000" opacity=".18"/>'
      f'<path d="M402 498 Q402 480 424 478 Q448 480 448 500 L446 526 Q446 544 424 544 Q402 542 402 524Z" fill="{skin}" {o5}/>')
    for i,fy in enumerate([492,506,520,533]):
        s.append(f'<path d="M404 {fy} Q425 {fy-8} 446 {fy-2} Q448 {fy+8} 438 {fy+10} Q418 {fy+12} 406 {fy+8} Q401 {fy+3} 404 {fy}Z" fill="{skin}" {o3}/>'
                 f'<ellipse cx="441" cy="{fy+3}" rx="3.6" ry="4.6" fill="#fbe3d2" stroke="#c98a5e" stroke-width="1.8"/>')
    s.append(f'<path d="M406 486 Q428 474 444 488 Q450 498 440 504 Q420 500 406 496Z" fill="{skin}" {o4}/>'
      f'<ellipse cx="438" cy="492" rx="4.4" ry="3.4" transform="rotate(24 438 492)" fill="#fbe3d2" stroke="#c98a5e" stroke-width="1.8"/>')
    s.append(rachel_head(skin,hair,hairL,hairD))
    s.append(depth_overlay('rachel')); s.append(vibe_overlay('rachel')); s.append(fg_overlay()); s.append(grain(23))
    return wrap(''.join(s),'Rachel Green — Central Perk')

def monica():
    skin="#f6cdb0"; hair="#332016"; hairL="#5d4030"; red="#c1272d"; redD="#8f1d22"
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
    # back hair: sleek narrow fall to chest, pointed layered ends
    s.append(f'<path d="M300 66 Q212 76 216 224 Q220 342 242 432 L270 404 L284 436 L300 408 L316 436 L330 404 L358 432 Q380 342 384 224 Q388 76 300 66Z" fill="{hair}" {O}/>'
             f'<path d="M232 200 Q236 320 254 402 M368 200 Q364 320 346 402" fill="none" stroke="{hairL}" stroke-width="5" opacity=".65"/>')
    # left arm hand on hip
    s.append(f'<path d="M246 314 Q176 348 172 434 L220 452 Q230 388 262 350Z" fill="{red}" {O}/>'
      f'<path d="M188 380 q20 10 40 2 M196 424 q18 8 34 0" stroke="{redD}" stroke-width="4" fill="none"/>'
      f'<path d="M182 440 Q206 512 258 534 L272 494 Q232 478 220 436Z" fill="{redD}" {O}/>'
      f'<ellipse cx="268" cy="522" rx="27" ry="24" fill="{skin}" {o5}/>')
    for i,dx in enumerate([-18,-6,6,18]):
        s.append(f'<rect x="{268+dx-6}" y="532" width="12" height="28" rx="6" transform="rotate({-14+i*8} {268+dx} 540)" fill="{skin}" {o3}/>')
    # torso red turtleneck
    s.append(f'<path d="M238 300 Q300 282 362 300 L366 452 Q362 520 368 566 H232 Q238 520 234 452Z" fill="{red}" {O}/>'
      f'<path d="M334 294 L360 300 L372 566 H334Z" fill="{redD}"/>')
    for x in range(248,360,14):
        s.append(f'<path d="M{x} 330 V540" stroke="{redD}" stroke-width="3" opacity=".55"/>')
    s.append(f'<rect x="264" y="272" width="72" height="44" rx="12" fill="{red}" {o5}/>')
    for x in range(274,332,10):
        s.append(f'<path d="M{x} 278 V310" stroke="{redD}" stroke-width="3"/>')
    # apron over torso
    s.append(f'<path d="M262 344 H338 L348 452 L356 606 Q300 622 244 606 L252 452Z" fill="#f2e8d5" {O}/>'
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
    # palm behind handle (wrist from forearm into grip)
    s.append(f'<path d="M462 330 Q452 292 470 268 Q492 252 510 270 Q522 296 512 330 Q488 348 462 330Z" fill="{skin}" {o5}/>')
    # spatula: handle gripped at ~(486,300), blade up to y150
    s.append('<g transform="rotate(14 486 300)">'
      f'<rect x="474" y="212" width="24" height="104" rx="10" fill="#4a3220" {o5}/>'
      f'<rect x="480" y="168" width="12" height="52" fill="#9aa3a8" {o3}/>'
      f'<path d="M452 92 h68 l6 78 h-80Z" fill="#c9d1d6" {o5}/>'
      f'<path d="M466 106 v48 M486 106 v48 M506 106 v48" stroke="#5d686e" stroke-width="8" stroke-linecap="round"/>'
      f'<path d="M458 100 h56" stroke="#fff" stroke-width="5" opacity=".7"/></g>')
    # fingers wrap handle front, fingertips curl round far edge; thumb OVER top
    for i,(fy,fx2) in enumerate([(282,514),(298,518),(314,516),(329,508)]):
        s.append(f'<path d="M464 {fy} Q488 {fy-9} {fx2-8} {fy-4} Q{fx2+4} {fy+2} {fx2-6} {fy+11} Q486 {fy+15} 466 {fy+10} Q459 {fy+4} 464 {fy}Z" fill="{skin}" {o3}/>'
                 f'<ellipse cx="{fx2-9}" cy="{fy+3}" rx="4" ry="5" fill="#fbe3d2" stroke="#c98a5e" stroke-width="1.8"/>'
                 f'<path d="M478 {fy-4} q3 8 0 15" fill="none" stroke="#c98a5e" stroke-width="2.6"/>')
    # thumb over handle+fingers, pointing up handle axis (chef grip), nail on top
    s.append(f'<path d="M468 324 Q458 292 472 266 Q482 250 496 254 Q508 258 504 276 Q496 302 494 326 Q480 336 468 324Z" fill="{skin}" {o4}/>'
      f'<ellipse cx="488" cy="265" rx="5.5" ry="7" transform="rotate(18 488 265)" fill="#fbe3d2" stroke="#c98a5e" stroke-width="2"/>'
      f'<path d="M474 292 q10 6 20 2" fill="none" stroke="#c98a5e" stroke-width="3" stroke-linecap="round"/>'
      # handle end cap + rivet below fist
      f'<circle cx="478" cy="344" r="10" fill="#4a3220" {o4}/><circle cx="478" cy="344" r="3.4" fill="#d9a45b"/>')
    s.append(monica_head(skin,hair,hairL))
    s.append(depth_overlay('monica')); s.append(vibe_overlay('monica')); s.append(fg_overlay()); s.append(grain(37))
    return wrap(''.join(s),'Monica Geller — Central Perk')

# ============================================================
# PEAK REDO (2026-12-25): body re-pose. Overrides joey/rachel/
# monica above. No stiff mannequin, no pole legs: contrapposto,
# tapered bent limbs, turned-out feet, 3 fingers + thumb as
# tapered capsules wrapping props. Central Perk sofa tufting /
# cushions / theme content peak overlay behind character.
# ============================================================
def seg(x1,y1,x2,y2,w1,w2,fill,ow=6):
    dx,dy=x2-x1,y2-y1; L=max(1,(dx*dx+dy*dy)**.5); px,py=-dy/L,dx/L
    pts=f"{x1+px*w1/2:.0f},{y1+py*w1/2:.0f} {x2+px*w2/2:.0f},{y2+py*w2/2:.0f} {x2-px*w2/2:.0f},{y2-py*w2/2:.0f} {x1-px*w1/2:.0f},{y1-py*w1/2:.0f}"
    return f'<polygon points="{pts}" fill="{fill}" stroke="#211712" stroke-width="{ow}" stroke-linejoin="round"/>'
def joint(x,y,r,fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'
def finger(pts,skin,w=13,nail=True):
    d="M"+" L".join(f"{x} {y}" for x,y in pts)
    s=(f'<path d="{d}" fill="none" stroke="#211712" stroke-width="{w+6}" stroke-linecap="round" stroke-linejoin="round"/>'
       f'<path d="{d}" fill="none" stroke="{skin}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
    if nail:
        x,y=pts[-1]; s+=f'<ellipse cx="{x}" cy="{y}" rx="3.6" ry="4.6" fill="#fbe3d2" stroke="#c98a5e" stroke-width="1.6"/>'
    return s
def palm(cx,cy,rx,ry,skin,rot=0):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({rot} {cx} {cy})" fill="{skin}" {o5}/>'
def sofa_peak():
    # diamond tufting + buttons + cushion seams + velvet sheen + pillows,
    # drawn over existing couch (y~566-716), behind character
    s=['<g>']
    for row,yy in enumerate([600,632,664]):
        for xx in range(96,540,56):
            x=xx+(28 if row%2 else 0)
            if x>540: continue
            s.append(f'<path d="M{x} {yy-16} L{x+28} {yy} L{x} {yy+16} L{x-28} {yy}Z" fill="none" stroke="#9c521c" stroke-width="3" opacity=".75"/>'
                     f'<circle cx="{x}" cy="{yy}" r="4.5" fill="#7a3d12"/><circle cx="{x-1.5}" cy="{yy-1.5}" r="1.6" fill="#f4b06a"/>')
    s.append('<path d="M70 584 Q300 566 530 584" fill="none" stroke="#ffb066" stroke-width="7" opacity=".65" stroke-linecap="round"/>'
             '<path d="M60 700 Q300 722 540 700" fill="none" stroke="#8a4515" stroke-width="6" opacity=".7"/>'
             '<path d="M210 578 V690 M390 578 V690" stroke="#9c521c" stroke-width="5"/>'
             # throw pillows L/R with piping + pattern
             '<g transform="rotate(-10 104 622)"><rect x="66" y="586" width="76" height="68" rx="14" fill="#2e7f76" stroke="#211712" stroke-width="5"/>'
             '<rect x="75" y="595" width="58" height="50" rx="10" fill="none" stroke="#e8cf9a" stroke-width="3" stroke-dasharray="7 5"/>'
             '<path d="M104 606 l15 16 l-15 16 l-15 -16Z" fill="#c1272d" stroke="#e8cf9a" stroke-width="3"/></g>'
             '<g transform="rotate(9 502 622)"><rect x="464" y="586" width="76" height="68" rx="14" fill="#8e3b34" stroke="#211712" stroke-width="5"/>'
             '<rect x="473" y="595" width="58" height="50" rx="10" fill="none" stroke="#e8cf9a" stroke-width="3" stroke-dasharray="7 5"/>'
             '<circle cx="502" cy="622" r="14" fill="#d9a45b" stroke="#e8cf9a" stroke-width="3"/></g>'
             # theme content: framed poster + plant at edges
             '<g><rect x="520" y="96" width="58" height="76" rx="4" fill="#f0d9a0" stroke="#211712" stroke-width="5"/>'
             '<circle cx="549" cy="124" r="15" fill="#d97a2b"/><path d="M530 156 q19 -22 38 0Z" fill="#274d3d"/>'
             '<text x="549" y="166" font-size="10" font-family="Georgia,serif" fill="#274d3d" text-anchor="middle">PERK</text></g>'
             '<g><path d="M28 470 h44 l-6 52 h-32Z" fill="#8e3b34" stroke="#211712" stroke-width="5"/>'
             '<path d="M50 470 q-30 -44 -44 -40 q16 34 40 46 M50 470 q-6 -56 8 -72 q16 30 2 72 M50 470 q28 -48 46 -44 q-12 36 -42 50" fill="#2e7f4f" stroke="#211712" stroke-width="4"/></g>'
             '</g>')
    return ''.join(s)

def joey():
    skin="#eab086"; hair="#2a1e18"; jk="#3b2e29"; jkD="#261c18"; jeans="#31517d"; jeansD="#223a5c"
    s=[bg('joey'),sofa_peak(),char_shadow()]
    # legs: weight leg viewer-left near straight tapered, free leg crossed bent toe-tap right
    s.append(seg(262,548,248,700,86,62,jeans)); s.append(seg(248,690,240,812,62,48,jeans))
    s.append(seg(338,548,392,668,86,64,jeansD)); s.append(seg(392,668,330,800,64,46,jeansD))
    s.append(joint(248,696,30,jeans)+joint(392,668,31,jeansD))
    s.append('<path d="M252 590 q-8 90 -4 180 M356 590 q24 40 30 72 M372 700 q-18 52 -34 84" fill="none" stroke="#6e93c4" stroke-width="5" opacity=".7"/>'
             '<path d="M222 640 q26 10 52 2 M364 626 q22 12 44 6" fill="none" stroke="#16283f" stroke-width="4" opacity=".7"/>'
             '<rect x="214" y="782" width="56" height="34" rx="6" fill="#3a5c8a" stroke="#211712" stroke-width="4"/>'
             '<rect x="300" y="772" width="54" height="32" rx="6" transform="rotate(24 327 788)" fill="#2c4a72" stroke="#211712" stroke-width="4"/>')
    # boots turned out opposite
    s.append('<path d="M212 812 h58 q34 2 44 20 q6 16 -14 18 h-92 q-16 0 -12 -18 q4 -14 16 -20Z" fill="#4a3220" stroke="#211712" stroke-width="6"/>'
             '<path d="M196 838 h112" stroke="#211712" stroke-width="6"/><path d="M232 820 l26 8 M232 832 l26 6" stroke="#d9c9a8" stroke-width="4"/>'
             '<path d="M306 788 q40 -14 62 4 q18 14 4 26 q-30 16 -66 4 q-18 -8 -12 -22 q4 -9 12 -12Z" fill="#3d2a1a" stroke="#211712" stroke-width="6"/>'
             '<path d="M330 796 l22 12 M322 808 l22 10" stroke="#d9c9a8" stroke-width="4"/>')
    # torso: jacket open V, sloped shoulders (left higher), tapered waist, tee
    s.append(f'<path d="M300 286 L214 312 Q192 322 198 356 L216 548 Q218 568 240 568 L360 568 Q382 568 384 548 L402 356 Q408 322 386 312Z" fill="{jk}" {O}/>'
             f'<path d="M348 300 L386 312 Q408 322 402 356 L384 548 Q382 568 360 568 L338 568 Q356 430 348 300Z" fill="{jkD}"/>'
             '<path d="M254 292 L300 348 L346 292 L358 308 L338 548 H262 L242 308Z" fill="#f4efe4" stroke="#211712" stroke-width="5"/>'
             '<path d="M262 292 Q300 322 338 292 Q330 330 300 344 Q270 330 262 292Z" fill="#e8e0cd" stroke="#211712" stroke-width="4"/>'
             '<path d="M262 292 L248 306 L270 548 M338 292 L352 306 L330 548" fill="none" stroke="#d9a45b" stroke-width="3.5" stroke-dasharray="7 6"/>'
             '<path d="M282 400 q-6 60 0 118 M318 400 q6 60 0 118" fill="none" stroke="#b3a17e" stroke-width="3.5" opacity=".8"/>'
             # lapels, pocket, sheen, belt
             f'<path d="M262 292 L226 322 L252 392 L248 306Z" fill="#4a3a32" {o4}/><path d="M338 292 L374 322 L348 392 L352 306Z" fill="#33261f" {o4}/>'
             '<rect x="222" y="430" width="34" height="10" rx="4" transform="rotate(-8 239 435)" fill="#d9a45b" stroke="#211712" stroke-width="3"/>'
             '<path d="M216 340 Q206 440 214 530" fill="none" stroke="#a87a5c" stroke-width="6" opacity=".8" stroke-linecap="round"/>'
             '<rect x="216" y="540" width="168" height="30" fill="#241c19" stroke="#211712" stroke-width="5"/>'
             '<rect x="282" y="544" width="36" height="22" rx="4" fill="none" stroke="#d9a45b" stroke-width="5"/>'
             '<path d="M232 574 q22 20 48 14 M368 574 q-22 20 -48 14" fill="none" stroke="#d9a45b" stroke-width="3.5" stroke-dasharray="6 5"/>')
    # viewer-left arm bent, hand in pocket, thumb out
    s.append(seg(216,326,168,452,72,56,jk)); s.append(seg(168,452,232,540,56,44,jkD))
    s.append(joint(168,452,28,jk))
    s.append('<path d="M186 380 q-12 40 -8 66 M196 478 q16 30 34 46" fill="none" stroke="#000" stroke-width="4" opacity=".45"/>')
    s.append(palm(242,548,26,22,skin,20))
    s.append(finger([(252,532),(268,516),(280,520)],skin,12))  # thumb hooked out of pocket
    s.append('<path d="M220 536 q26 22 56 16" fill="none" stroke="#16283f" stroke-width="6"/>')
    # viewer-right arm bent up holding sandwich at chest
    s.append(seg(384,326,448,438,72,56,jkD)); s.append(seg(448,438,428,372,56,42,jk))
    s.append(joint(448,438,28,jkD))
    s.append('<path d="M414 382 q10 28 22 44" fill="none" stroke="#000" stroke-width="4" opacity=".45"/>')
    # sandwich normal size ~116 wide at (372-488, 286-372), palm under
    s.append(palm(430,368,34,24,skin,-8))
    s.append('<g><path d="M376 330 h108 l-6 30 h-96Z" fill="#e8b96a" stroke="#211712" stroke-width="5"/>'  # bottom bread
             '<path d="M374 322 q14 16 28 2 q14 16 28 2 q14 16 28 2 q14 14 26 0 l-2 14 h-106Z" fill="#7ab648" stroke="#211712" stroke-width="4"/>'  # lettuce
             '<rect x="380" y="306" width="100" height="16" rx="7" fill="#c94f3d" stroke="#211712" stroke-width="4"/>'  # tomato
             '<path d="M378 292 h104 l-4 18 q-16 12 -28 0 q-14 14 -28 2 q-16 10 -26 -2 q-12 8 -18 -4Z" fill="#f2b63c" stroke="#211712" stroke-width="4"/>'  # cheese drip
             '<path d="M378 272 q52 -14 104 0 l2 24 h-108Z" fill="#f0c98a" stroke="#211712" stroke-width="5"/>'  # top bread
             '<path d="M390 268 q40 -10 80 0" fill="none" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M384 274 v18 M476 274 v18" stroke="#c98a4a" stroke-width="6"/></g>')
    # 3 fingers over front bottom edge + thumb side
    for i,x in enumerate([398,428,458]):
        s.append(finger([(x,374),(x-3,352),(x+2,338)],skin,15))
    s.append(finger([(392,360),(374,344),(372,326)],skin,13))
    s.append('<g transform="rotate(-6 300 200)">'+joey_head(skin,hair)+'</g>')
    s.append(fg_overlay()); s.append(grain(11))
    return wrap(''.join(s),'Joey Tribbiani — Central Perk')

def rachel():
    skin="#f0c09a"; hair="#a97c46"; hairL="#e3c188"; hairD="#7d5a30"
    s=[bg('rachel'),sofa_peak(),char_shadow()]
    # back hair layered waves (scalloped, not curtains) behind shoulders
    s.append(f'<path d="M300 58 Q196 66 200 190 Q202 262 178 318 Q210 322 214 356 Q244 338 252 368 L348 368 Q356 338 386 356 Q390 322 422 318 Q398 262 400 190 Q404 66 300 58Z" fill="{hair}" {O}/>')
    for i in range(14):
        x=222+i*12
        s.append(f'<path d="M{x} 110 q{-8 if i<7 else 8} 110 {-16 if i<7 else 16} 220" fill="none" stroke="{hairL if i%2 else hairD}" stroke-width="4" opacity=".7"/>')
    # scissor legs: left weight, right crossed in front bent, heels turned out
    s.append(seg(272,620,258,742,52,38,skin)); s.append(seg(258,742,266,826,38,28,skin))
    s.append(seg(332,620,282,730,52,38,skin)); s.append(seg(282,730,352,818,38,28,skin))
    s.append(joint(258,742,19,skin)+joint(282,730,19,skin))
    s.append('<path d="M262 650 q-6 80 0 150 M316 650 q-8 44 -10 78" fill="none" stroke="#fff0dd" stroke-width="5" opacity=".6"/>'
             # heels
             '<path d="M238 826 h52 q26 4 30 18 q2 12 -14 12 h-62 q-14 0 -12 -14 q2 -10 6 -16Z" fill="#211712" stroke="#211712" stroke-width="5"/>'
             '<path d="M252 856 l-4 22 h14 l6 -22Z" fill="#211712"/><path d="M246 834 h44" stroke="#d9a45b" stroke-width="4"/>'
             '<path d="M322 814 q36 -10 54 6 q14 12 2 22 q-26 12 -56 2 q-14 -6 -10 -18 q3 -8 10 -12Z" fill="#211712" stroke="#211712" stroke-width="5"/>'
             '<path d="M340 842 l2 24 h14 l-2 -26Z" fill="#211712"/><path d="M330 824 q22 8 44 2" stroke="#d9a45b" stroke-width="4" fill="none"/>')
    # skirt flared following hip cock (right hip higher)
    s.append('<path d="M238 500 Q300 482 362 496 L398 646 Q300 676 202 646Z" fill="#26355c" stroke="#211712" stroke-width="6"/>'
             '<path d="M330 492 L362 496 L398 646 Q364 658 330 660Z" fill="#1a2745"/>')
    for x in range(232,380,26):
        s.append(f'<path d="M{x} 512 L{x-14 if x<300 else x+14} 644" stroke="#141f38" stroke-width="4"/>')
    s.append('<rect x="236" y="488" width="128" height="26" rx="6" transform="rotate(-3 300 501)" fill="#1c2947" stroke="#211712" stroke-width="4"/>'
             '<rect x="286" y="492" width="28" height="17" rx="3" fill="none" stroke="#d9a45b" stroke-width="4"/>')
    # torso S-curve shirt, waist tucked
    s.append('<path d="M300 284 L238 304 Q224 310 228 340 L244 492 Q300 506 356 492 L372 340 Q376 310 362 304Z" fill="#faf6ec" stroke="#211712" stroke-width="6"/>'
             '<path d="M332 296 L362 304 Q376 310 372 340 L356 492 Q342 496 330 498 Q342 400 332 296Z" fill="#e6dcc6"/>'
             '<path d="M272 288 L300 330 L328 288 L344 300 L312 352 L300 336 L288 352 L256 300Z" fill="#fffdf6" stroke="#211712" stroke-width="4"/>'
             '<path d="M300 336 V492" stroke="#b3a17e" stroke-width="4"/>')
    for y in range(362,486,30):
        s.append(f'<circle cx="300" cy="{y}" r="5" fill="#fff" stroke="#211712" stroke-width="3"/>')
    s.append('<path d="M326 392 q10 -14 22 -12 q-4 8 -12 10 q8 2 10 10 q-12 2 -20 -8Z" fill="#26355c"/>'  # pony logo hint
             '<path d="M256 380 q-6 50 0 96 M344 380 q6 50 0 96" fill="none" stroke="#b3a17e" stroke-width="3.5" opacity=".7"/>')
    # viewer-left arm up flipping hair: upper out, forearm up into hair ends
    s.append(seg(240,318,176,402,56,44,"#faf6ec")); s.append(seg(176,402,214,300,42,32,skin))
    s.append(joint(176,402,22,"#faf6ec"))
    s.append('<rect x="156" y="386" width="46" height="30" rx="8" transform="rotate(24 179 401)" fill="#fffdf6" stroke="#211712" stroke-width="4"/>')
    s.append(palm(218,292,24,26,skin,18))
    for i,(x,y) in enumerate([(200,272),(216,262),(234,266)]):
        s.append(finger([(218,290),(x,y+20),(x-2,y+10)],skin,12))
    # viewer-right arm bent, forearm horizontal, bag on forearm crook
    s.append(seg(360,318,428,412,56,44,"#efe7d6")); s.append(seg(428,412,404,502,44,34,skin))
    s.append(joint(428,412,22,"#efe7d6"))
    s.append('<rect x="402" y="398" width="48" height="30" rx="8" transform="rotate(-22 426 413)" fill="#fffdf6" stroke="#211712" stroke-width="4"/>')
    # bag hanging from forearm at (404,470): straps over forearm
    s.append('<path d="M392 462 Q380 516 384 556 M420 468 Q438 516 452 556" fill="none" stroke="#3d2817" stroke-width="15" stroke-linecap="round"/>'
             '<path d="M392 462 Q380 516 384 556 M420 468 Q438 516 452 556" fill="none" stroke="#7a4a2b" stroke-width="9" stroke-linecap="round"/>'
             '<path d="M356 552 H486 L498 656 Q498 678 474 678 H370 Q346 678 346 654Z" fill="#8a5a34" stroke="#211712" stroke-width="6"/>'
             '<path d="M456 552 H486 L498 656 Q498 678 474 678 H448Z" fill="#6e4525"/>'
             '<path d="M356 552 H486 L482 606 Q421 632 360 606Z" fill="#9c683c" stroke="#211712" stroke-width="5"/>'
             '<rect x="404" y="598" width="36" height="25" rx="5" fill="#d9a45b" stroke="#211712" stroke-width="4"/><circle cx="422" cy="610" r="5" fill="#8a5a34"/>'
             '<circle cx="384" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/><circle cx="452" cy="556" r="10" fill="none" stroke="#d9a45b" stroke-width="6"/>'
             '<path d="M360 642 H484" stroke="#f0d9a0" stroke-width="3" stroke-dasharray="7 6"/>')
    # relaxed hand below forearm, 3 curled fingers + thumb
    s.append(palm(402,512,25,23,skin,10))
    for i,x in enumerate([384,402,420]):
        s.append(finger([(x,526),(x-2,546),(x+8,552)],skin,12))
    s.append(finger([(424,504),(442,512),(444,528)],skin,12))
    s.append('<g transform="rotate(4 300 200)">'+rachel_head(skin,hair,hairL,hairD)+'</g>')
    s.append(fg_overlay()); s.append(grain(23))
    return wrap(''.join(s),'Rachel Green — Central Perk')

def monica():
    skin="#f6cdb0"; hair="#332016"; hairL="#5d4030"; red="#c1272d"; redD="#8f1d22"
    s=[bg('monica'),sofa_peak(),char_shadow()]
    # back hair wavy panels behind shoulders to chest
    s.append(f'<path d="M300 60 Q208 70 212 210 Q214 300 196 372 Q228 360 236 396 Q258 366 270 392 L330 392 Q342 366 364 396 Q372 360 404 372 Q386 300 388 210 Q392 70 300 60Z" fill="{hair}" {O}/>')
    for i in range(12):
        x=230+i*13
        s.append(f'<path d="M{x} 104 q{-6 if i<6 else 6} 130 {-12 if i<6 else 12} 260" fill="none" stroke="{hairL}" stroke-width="4" opacity=".65"/>')
    # stepping legs: front leg bent forward viewer-right, back leg trailing left
    s.append(seg(268,556,226,690,74,56,"#2c3e63")); s.append(seg(226,690,238,806,56,44,"#2c3e63"))
    s.append(seg(336,556,396,664,74,58,"#223354")); s.append(seg(396,664,372,798,58,44,"#223354"))
    s.append(joint(226,690,27,"#2c3e63")+joint(396,664,28,"#223354"))
    s.append('<path d="M252 600 q-14 50 -16 84 M362 600 q22 34 28 60" fill="none" stroke="#5d7ab8" stroke-width="5" opacity=".7"/>'
             '<rect x="212" y="776" width="56" height="32" rx="6" fill="#3a5280" stroke="#211712" stroke-width="4"/>'
             '<rect x="344" y="768" width="56" height="32" rx="6" transform="rotate(-8 372 784)" fill="#31476e" stroke="#211712" stroke-width="4"/>'
             # sneakers, front toe pointing viewer-right/down
             '<path d="M206 806 h62 q28 4 34 20 q4 16 -16 16 h-84 q-16 0 -12 -18 q4 -12 16 -18Z" fill="#f4efe4" stroke="#211712" stroke-width="6"/>'
             '<path d="M190 834 h112" stroke="#c1272d" stroke-width="7"/><path d="M228 814 l28 8 M228 826 l28 6" stroke="#8a7a5f" stroke-width="4"/>'
             '<path d="M336 792 q44 -16 70 2 q20 14 6 28 q-34 16 -72 2 q-18 -8 -14 -20 q3 -8 10 -12Z" fill="#e8e0cd" stroke="#211712" stroke-width="6"/>'
             '<path d="M340 820 q36 10 72 -2" stroke="#c1272d" stroke-width="7" fill="none"/><path d="M366 800 l24 12 M358 812 l24 10" stroke="#8a7a5f" stroke-width="4"/>')
    # torso red turtleneck tapered, apron following waist
    s.append(f'<path d="M300 288 L240 306 Q226 312 230 344 L242 556 H358 L370 344 Q374 312 360 306Z" fill="{red}" {O}/>'
             f'<path d="M332 298 L360 306 Q374 312 370 344 L358 556 H330 Q342 430 332 298Z" fill="{redD}"/>')
    for x in range(252,356,16):
        s.append(f'<path d="M{x} 340 V540" stroke="{redD}" stroke-width="3" opacity=".5"/>')
    s.append(f'<rect x="266" y="270" width="68" height="42" rx="12" fill="{red}" {o5}/>')
    for x in range(276,330,10):
        s.append(f'<path d="M{x} 276 V306" stroke="{redD}" stroke-width="3"/>')
    s.append('<path d="M262 348 H338 L350 452 L360 612 Q300 630 240 612 L250 452Z" fill="#f2e8d5" stroke="#211712" stroke-width="6"/>'
             '<path d="M322 348 H338 L360 612 Q342 620 322 622Z" fill="#ddcfb2"/>'
             '<path d="M276 348 Q300 310 324 348" fill="none" stroke="#211712" stroke-width="9"/>'
             '<path d="M248 452 H352" stroke="#211712" stroke-width="5"/>'
             '<path d="M248 452 q-26 -16 -40 2 q16 18 40 10 M352 452 q26 -16 40 2 q-16 18 -40 10" fill="#e8dcc2" stroke="#211712" stroke-width="4"/>'
             '<rect x="268" y="512" width="64" height="58" rx="6" fill="#e8dcc2" stroke="#211712" stroke-width="4"/>'
             '<path d="M268 530 h64 M258 366 V596 M342 366 V596" stroke="#b3a17e" stroke-width="3" stroke-dasharray="7 6" fill="none"/>'
             '<path d="M316 512 l10 -34" stroke="#8a7a5f" stroke-width="6"/><ellipse cx="330" cy="470" rx="9" ry="13" fill="#c9c9c9" stroke="#211712" stroke-width="3"/>')
    # viewer-left arm hand-on-hip elbow-out triangle
    s.append(seg(242,322,164,424,58,46,red)); s.append(seg(164,424,246,500,46,36,redD))
    s.append(joint(164,424,24,red))
    s.append(palm(240,504,27,23,skin,-16))
    for i,(x,y) in enumerate([(216,518),(234,526),(252,520)]):
        s.append(finger([(x,y-16),(x-2,y),(x+4,y+12)],skin,12))
    s.append(finger([(232,488),(216,478),(208,486)],skin,12))
    # viewer-right arm raised, forearm up, spatula wrist-flick
    s.append(seg(358,322,438,398,58,46,redD)); s.append(seg(438,398,470,300,46,36,red))
    s.append(joint(438,398,24,redD))
    s.append('<path d="M428 238 q46 -36 92 -20 M442 210 q42 -30 80 -16" fill="none" stroke="#fff" stroke-width="5" opacity=".85" stroke-linecap="round"/>')
    s.append(palm(474,292,27,30,skin,14))
    # spatula diagonal, handle through fist
    s.append('<g transform="rotate(16 478 292)">'
             '<rect x="466" y="206" width="24" height="112" rx="10" fill="#4a3220" stroke="#211712" stroke-width="5"/>'
             '<rect x="472" y="162" width="12" height="52" fill="#9aa3a8" stroke="#211712" stroke-width="3"/>'
             '<path d="M444 86 h68 l6 80 h-80Z" fill="#c9d1d6" stroke="#211712" stroke-width="5"/>'
             '<path d="M458 100 v50 M478 100 v50 M498 100 v50" stroke="#5d686e" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M450 94 h56" stroke="#fff" stroke-width="5" opacity=".7"/></g>')
    # 3 fingers wrap handle front + thumb along handle
    for i,y in enumerate([272,290,308]):
        s.append(finger([(456,y),(478,y-5),(496,y+1)],skin,14))
    s.append(finger([(462,318),(458,288),(468,262)],skin,13))
    s.append('<circle cx="466" cy="330" r="10" fill="#4a3220" stroke="#211712" stroke-width="4"/><circle cx="466" cy="330" r="3.4" fill="#d9a45b"/>')
    s.append('<g transform="rotate(-3 300 200)">'+monica_head(skin,hair,hairL)+'</g>')
    s.append(fg_overlay()); s.append(grain(37))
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
