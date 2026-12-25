#!/usr/bin/env python3
"""Popeye group PEAK redraw - hand-authored SVG paths, identity-locked to approved image.
600x900 cards. No generic template: squat / noodle / bull silhouettes are unrelated constructions."""
import os, math, random
OUT=os.path.dirname(os.path.abspath(__file__))
INK="#1a120b"
def S(w=6): return f'stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
def hatch(x,y,n,dx=7,dy=14,col="#00000055",w=2.2):
    return "".join(f'<path d="M{x+i*dx} {y} l-6 {dy}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" fill="none"/>' for i in range(n))
def gulls(pts):
    s=""
    for x,y,sc in pts:
        s+=f'<g transform="translate({x},{y}) scale({sc})"><path d="M-22 0 Q-10 -12 0 0 Q10 -12 24 -2" fill="none" {S(3.5)}/><circle cx="2" cy="1" r="3" fill="#fff" stroke="{INK}" stroke-width="2"/></g>'
    return s
def cloud(x,y,sc,col="#ffe3b3"):
    return f'''<g transform="translate({x},{y}) scale({sc})">
    <path d="M-90 28 Q-110 -18 -58 -22 Q-48 -58 2 -52 Q34 -78 68 -44 Q112 -38 98 12 Q112 34 66 36 L-58 36 Q-92 38 -90 28Z" fill="{col}" {S(4)}/>
    <path d="M-88 22 Q-30 44 40 34 Q86 30 98 10 Q100 34 62 38 L-56 38 Q-88 38 -88 22Z" fill="#f2a56b" opacity=".55"/>
    <path d="M-58 20 Q0 34 70 18 M-66 4 Q-20 16 44 6" fill="none" stroke="#e88a5a" stroke-width="5" opacity=".5" stroke-linecap="round"/>
    <path d="M-52 -34 Q-30 -52 2 -50 M36 -58 Q58 -60 70 -42" fill="none" stroke="#fff8e6" stroke-width="7" opacity=".8" stroke-linecap="round"/>
    </g>'''
def barrel(x,y,sc=1):
    return f'''<g transform="translate({x},{y}) scale({sc})">
    <path d="M-38 -70 Q0 -84 38 -70 L44 52 Q0 68 -44 52Z" fill="#9a5a28" {S(5)}/>
    <path d="M-40 -38 Q0 -24 40 -38 M-43 8 Q0 22 43 8 M-44 48 Q0 62 44 48" fill="none" {S(4)}/>
    <path d="M-18 -76 L-22 56 M14 -78 L18 58" stroke="#6e3d16" stroke-width="4" fill="none"/>
    <ellipse cx="0" cy="-70" rx="38" ry="11" fill="#c07f3d" {S(4)}/><ellipse cx="0" cy="-70" rx="20" ry="6" fill="none" stroke="#6e3d16" stroke-width="3"/>
    <path d="M18 -76 Q42 -60 44 52 Q28 62 12 60 Q26 -10 18 -76Z" fill="#5e3714" opacity=".45"/><path d="M-30 -64 Q-38 0 -32 46" fill="none" stroke="#e8b06a" stroke-width="7" opacity=".7" stroke-linecap="round"/><path d="M-8 -70 q4 60-2 122 M26 -66 q6 58 2 118" fill="none" stroke="#6e3d16" stroke-width="2.5" opacity=".6"/><ellipse cx="4" cy="62" rx="46" ry="10" fill="#000" opacity=".22"/><path d="M-42 -18 Q0 -6 42 -18 L43 2 Q0 14 -43 2Z" fill="#3d3d46" opacity=".9"/></g>'''
def crate(x,y,sc=1,rot=0):
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({sc})">
    <rect x="-58" y="-48" width="116" height="96" rx="4" fill="#b97835" {S(5)}/>
    <path d="M-58 -16 H58 M-58 16 H58 M-58 -48 L58 48 M58 -48 L-58 48" stroke="#7a4a1c" stroke-width="5" fill="none"/>
    <rect x="-58" y="-48" width="116" height="96" fill="none" {S(5)}/>
    <path d="M28 -48 H58 V48 H28Z" fill="#7a4a1c" opacity=".38"/><path d="M-52 -42 H52" stroke="#e8b06a" stroke-width="6" opacity=".65"/><path d="M-50 -30 q50 8 100 0 M-50 34 q50-8 100 0" fill="none" stroke="#7a4a1c" stroke-width="2.5" opacity=".55"/><g fill="#3a2412"><circle cx="-48" cy="-38" r="3.4"/><circle cx="48" cy="-38" r="3.4"/><circle cx="-48" cy="38" r="3.4"/><circle cx="48" cy="38" r="3.4"/></g><ellipse cx="4" cy="52" rx="58" ry="9" fill="#000" opacity=".2"/>{hatch(-42,-38,5,18,10,"#00000033",2)}</g>'''
def rope_coil(x,y,sc=1):
    s=f'<g transform="translate({x},{y}) scale({sc})"><ellipse cx="6" cy="10" rx="62" ry="15" fill="#000" opacity=".22"/>'
    for rx,ry in [(58,17),(44,13),(30,9)]:
        s+=f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="none" stroke="#c9974f" stroke-width="9"/><ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="7 6"/>'
    return s+'</g>'
def bollard(x,y,sc=1):
    return f'''<g transform="translate({x},{y}) scale({sc})">
    <path d="M-34 -78 Q0 -94 34 -78 L38 58 L-38 58Z" fill="#8a5426" {S(5)}/>
    <ellipse cx="0" cy="-78" rx="34" ry="12" fill="#c98a46" {S(4)}/>
    <path d="M-14 -84 L-18 52 M12 -86 L16 52" stroke="#5e3714" stroke-width="4" fill="none"/>
    <path d="M14 -84 Q36 -70 38 58 L12 58 Q22 -20 14 -84Z" fill="#5e3714" opacity=".45"/><path d="M-26 -70 Q-32 0 -27 46" fill="none" stroke="#e8b06a" stroke-width="7" opacity=".7" stroke-linecap="round"/><ellipse cx="5" cy="62" rx="42" ry="9" fill="#000" opacity=".24"/><path d="M-38 -18 Q0 -4 38 -18 M-38 4 Q0 18 38 4" fill="none" stroke="#d8a85c" stroke-width="11"/>
    <path d="M-38 -18 Q0 -4 38 -18 M-38 4 Q0 18 38 4" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="8 6"/></g>'''

def bg(variant):
    # variant 0 popeye tug left, 1 olive sail+lighthouse, 2 mean mast right + stormier
    sky2="#f7b267" if variant!=2 else "#e88f5a"
    s=f'''<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa8a4"/><stop offset=".34" stop-color="#9fd0b4"/><stop offset=".58" stop-color="#f9d976"/><stop offset=".82" stop-color="#f7a95c"/><stop offset="1" stop-color="{sky2}"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57b3c4"/><stop offset=".45" stop-color="#2e8bab"/><stop offset="1" stop-color="#175f80"/></linearGradient>
    <linearGradient id="dock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e09a44"/><stop offset=".55" stop-color="#c4742a"/><stop offset="1" stop-color="#8a4a1a"/></linearGradient>
    </defs>
    <rect width="600" height="900" fill="url(#sky)"/>
    <circle cx="{492 if variant!=1 else 86}" cy="104" r="104" fill="#ffdf8a" opacity=".08"/>
    <circle cx="{492 if variant!=1 else 86}" cy="104" r="68" fill="#ffe9a8" opacity=".17"/>
    <circle cx="{492 if variant!=1 else 86}" cy="104" r="44" fill="#fff3b0" {S(4)}/>
    <path d="M0 352 L0 300 Q90 262 180 292 Q260 318 340 296 L340 352Z" fill="#7a8a6a" opacity=".55"/>
    <path d="M0 352 L0 322 Q110 292 220 318 Q300 334 360 320 L360 352Z" fill="#5e7050" opacity=".5"/>
    {cloud(120,92,1.05,"#ffdfae")}{cloud(452,150,.82,"#ffd9c2")}{cloud(300,58,.55,"#fff0c8")}
    {gulls([(205,128,1),(392,86,.75),(500,205,.6)] if variant!=2 else [(150,120,.9),(330,74,.7)])}
    <!-- distant town + lighthouse -->
    <g {S(3.5)}>
      <path d="M408 356 L408 300 L452 300 L452 356 M452 356 L452 318 L496 318 L496 356" fill="#f2d7ae"/>
      <path d="M400 302 L430 274 L460 302 M446 320 L474 296 L502 320" fill="#c84b32"/>
      <rect x="422" y="318" width="14" height="20" fill="#5b7f95"/><rect x="466" y="330" width="12" height="16" fill="#5b7f95"/>
      <path d="M352 356 L362 282 L378 282 L388 356Z" fill="#fff4dc"/><path d="M358 318 H382 M361 296 H379" stroke="#c84b32" stroke-width="9"/>
      <rect x="360" y="262" width="20" height="22" fill="#334155"/><path d="M356 262 L370 246 L384 262Z" fill="#c84b32"/>
      <path d="M508 356 L508 310 L556 310 L556 356" fill="#f2d7ae"/><path d="M500 312 L532 288 L564 312" fill="#c84b32"/><rect x="524" y="326" width="14" height="18" fill="#5b7f95"/>
    </g>
    <g stroke="#1a120b" stroke-width="3"><path d="M430 300 v-20 M430 280 h14 M534 310 v-18 M534 292 h12" fill="none"/><rect x="424" y="282" width="12" height="16" fill="#8a5a4a"/><rect x="528" y="294" width="11" height="15" fill="#8a5a4a"/></g>
    <g fill="#ffdf8a" opacity=".9"><rect x="436" y="322" width="9" height="12"/><rect x="478" y="332" width="8" height="11"/><rect x="540" y="328" width="9" height="12"/></g>
    <path d="M408 356 L452 356 L452 300 L436 300 L436 356 M508 356 L532 356 L532 310 L508 310Z" fill="#c98a5a" opacity=".35"/>
    <path d="M330 356 q4-34-6-52 M324 304 q-22-16-36-6 M324 304 q2-24 20-30 M324 304 q24-12 34 4" fill="none" stroke="#2e6b3e" stroke-width="7" stroke-linecap="round"/>
    <rect x="0" y="352" width="600" height="218" fill="url(#sea)"/>
    <rect x="0" y="352" width="600" height="26" fill="#ffe9a8" opacity=".28"/>
    '''
    # sea waves
    for i,(x,y,w) in enumerate([(30,398,90),(170,432,120),(360,402,100),(470,452,110),(60,500,130),(300,512,140),(450,532,90),(150,548,90)]):
        s+=f'<path d="M{x} {y} q{w*.25} -13 {w*.5} 0 q{w*.25} 13 {w*.5} 0" fill="none" stroke="#bfeef2" stroke-width="4" opacity=".75" stroke-linecap="round"/>'
    s+=water_reflection(variant)
    if variant==0:
        s+=f'''<!-- tug boat left, like approved -->
        <g {S(5)}>
        <path d="M-10 470 L196 470 L168 532 L18 532Z" fill="#173f5f"/><path d="M-10 512 L178 512 L168 532 L18 532Z" fill="#b83a2e"/>
        <rect x="18" y="372" width="118" height="100" fill="#fff1d6"/><rect x="34" y="390" width="30" height="34" fill="#7a3b1e"/><rect x="78" y="390" width="30" height="34" fill="#8ec9d8"/>
        <rect x="96" y="300" width="42" height="78" fill="#173f5f"/><rect x="96" y="322" width="42" height="14" fill="#e08a2e"/>
        <path d="M42 372 L42 250 M42 250 L104 372 M42 268 L118 268" fill="none" stroke-width="5"/>
        <circle cx="66" cy="446" r="20" fill="#fff" /><circle cx="66" cy="446" r="20" fill="none" stroke="#e4572e" stroke-width="10" stroke-dasharray="16 15"/>
        <path d="M118 292 q26-28 48-8 q30-16 38 10 q-24 18-48 6 q-26 10-38-8Z" fill="#fff" opacity=".92"/>
        </g>{crate(150,452,.55,-4)}'''
    elif variant==1:
        s+=f'''<!-- sailboat centre-left -->
        <g {S(5)}><path d="M92 470 L238 470 L208 508 L122 508Z" fill="#7a3b1e"/>
        <path d="M166 470 L166 300" fill="none"/><path d="M172 306 L172 458 L238 458Z" fill="#fff6df"/><path d="M160 322 L160 458 L104 458Z" fill="#ffd9a8"/>
        <path d="M166 300 l34 10 l-34 12Z" fill="#e4572e"/></g>
        <g transform="translate(512,300)"><path d="M0 0 V270 M0 18 L-72 84 M0 18 L70 70" {S(6)} fill="none"/><path d="M-72 84 Q0 58 70 70 L62 150 Q0 128 -62 150Z" fill="#fff1d6" {S(5)}/><path d="M-66 108 Q0 84 66 96 M-62 150 Q0 128 62 150" fill="none" stroke="#c84b32" stroke-width="7"/><g transform="translate(0,118) scale(.55)" fill="none" stroke="#14508c" stroke-width="8" stroke-linecap="round"><circle cx="0" cy="-30" r="9"/><path d="M0 -21 V36 M-22 -6 H22 M-32 14 Q-28 40 0 42 Q28 40 32 14"/></g></g>'''
    else:
        s+=f'''<!-- big mast + rigging right, harbour crane left -->
        <g {S(6)} fill="none"><path d="M528 570 L528 84 M452 150 H590 M528 84 L452 150 M528 84 L590 150 M470 150 L470 238"/></g>
        <path d="M452 150 Q520 122 590 150 L578 252 Q520 226 464 252Z" fill="#f7e3bb" {S(5)}/><path d="M458 186 Q520 160 584 186 M464 252 Q520 226 578 252" fill="none" stroke="#c84b32" stroke-width="7"/><g transform="translate(520,212) scale(.6)" fill="none" stroke="#14508c" stroke-width="8" stroke-linecap="round"><circle cx="0" cy="-30" r="9"/><path d="M0 -21 V36 M-22 -6 H22 M-32 14 Q-28 40 0 42 Q28 40 32 14"/></g>
        <g {S(5)}><path d="M38 470 L190 470 L162 528 L58 528Z" fill="#5b2d16"/><rect x="70" y="408" width="76" height="64" fill="#d9c49a"/><path d="M108 408 L108 318 M108 318 L188 408" fill="none"/></g>
        <circle cx="470" cy="252" r="14" fill="#334155" {S(4)}/><path d="M470 266 v26 M456 292 h28" {S(5)} fill="none"/>'''
    # dock pier planks perspective
    s+='<path d="M0 566 L600 566 L600 900 L0 900Z" fill="url(#dock)"/>'
    for i in range(7):
        y=566+i*52
        s+=f'<path d="M0 {y} L600 {y-14}" stroke="#6e3d16" stroke-width="5" opacity=".8"/>'
    for x0,x1 in [(70,-60),(180,80),(300,300),(420,520),(530,700)]:
        s+=f'<path d="M{x0} 566 L{x1} 900" stroke="#7a4a1c" stroke-width="4" opacity=".65"/>'
    for x,y in [(90,640),(250,700),(470,650),(150,820),(430,830),(540,760)]:
        s+=f'<ellipse cx="{x}" cy="{y}" rx="18" ry="6" fill="none" stroke="#7a4a1c" stroke-width="3" opacity=".7"/>'
    s+=dock_texture()
    s+=f'<path d="M0 566 H600" {S(6)}/><path d="M0 566 H600" stroke="#ffe0b3" stroke-width="3" opacity=".55"/>'
    return s

def shadow(cx,cy,rx,ry=24):
    # sun high-left -> cast shadow falls right/down; blurred outer + dark contact core
    return f'''<defs><filter id="softsh" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="11"/></filter></defs>
    <ellipse cx="{cx+52}" cy="{cy+6}" rx="{rx*1.04}" ry="{ry*1.15}" fill="#331a06" opacity=".34" filter="url(#softsh)"/>
    <ellipse cx="{cx+18}" cy="{cy+2}" rx="{rx*.92}" ry="{ry}" fill="#2a1404" opacity=".4" filter="url(#softsh)"/>
    <ellipse cx="{cx}" cy="{cy}" rx="{rx*.78}" ry="{ry*.72}" fill="#1e0e02" opacity=".5"/>
    <path d="M{cx-rx*.72} {cy-ry*.35} Q{cx} {cy+ry*.75} {cx+rx*.72} {cy-ry*.3}" fill="none" stroke="#ffcf8a" stroke-width="5" opacity=".35" stroke-linecap="round"/>'''
def backlight(cx,cy,rx,ry):
    # warm halo separates character from BG (approved sunset rim separation)
    return f'''<defs><radialGradient id="halo" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".12"/><stop offset=".55" stop-color="#ffb86b" stop-opacity=".10"/><stop offset=".82" stop-color="#ffb86b" stop-opacity=".04"/><stop offset="1" stop-color="#ffb86b" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#halo)"/>'''
def inject(s,extra):
    i=s.rfind("<text"); return s[:i]+extra+s[i:] if i>0 else s+extra
def anchor(x,y,sc=1,col="#14508c"):
    return f'''<g transform="translate({x},{y}) scale({sc})" fill="none" stroke="{col}" stroke-width="7" stroke-linecap="round">
    <circle cx="0" cy="-34" r="10"/><path d="M0 -24 V42 M-26 -8 H26 M-38 16 Q-34 46 0 48 Q34 46 38 16 M-38 16 l-4 -16 M-38 16 l16 -2 M38 16 l4 -16 M38 16 l-16 -2"/></g>'''
def shoe(x,y,sc=1,flip=1,col="#9a551f"):
    return f'<g transform="translate({x},{y}) scale({flip*sc},{sc})"><path d="M-18 -34 L28 -34 Q78 -28 86 -4 Q88 16 58 18 L-24 18 Q-38 16 -34 -2 L-26 -20Z" fill="{col}" {S(6)}/><path d="M-30 8 H84" stroke="#5e3714" stroke-width="6"/><path d="M8 -30 q18 10 34 4 M-2 -18 q16 8 30 3" fill="none" stroke="#5e3714" stroke-width="4"/></g>'


# ================= DEPTH / DETAIL PASS =================
def water_reflection(variant):
    rnd=random.Random(40+variant); s=""
    sunx=86 if variant==1 else 492
    # sun glitter column on water
    for i in range(26):
        y=364+i*7.4; w=14+rnd.random()*46*(1+i/38); x=sunx-w/2+(rnd.random()-.5)*54
        s+=f'<path d="M{x:.0f} {y:.0f} h{w:.0f}" stroke="#ffe9a8" stroke-width="{2.4+rnd.random()*2:.1f}" opacity="{.75-i*.018:.2f}" stroke-linecap="round"/>'
    # harbour houses / lighthouse wavy reflection (right)
    for i in range(30):
        x=356+rnd.random()*216; y=362+rnd.random()*150; ln=10+rnd.random()*26
        col=rnd.choice(["#f2d7ae","#c84b32","#fff4dc","#e88a5a"])
        s+=f'<path d="M{x:.0f} {y:.0f} q{ln*.3:.0f} 5 {ln:.0f} 0" fill="none" stroke="{col}" stroke-width="3.4" opacity=".34" stroke-linecap="round"/>'
    # boat hull dark reflection + foam (side varies with variant)
    bx=8 if variant!=1 else 92; bw=190 if variant!=1 else 150
    for i in range(16):
        x=bx+rnd.random()*bw; y=516+rnd.random()*42; ln=16+rnd.random()*40
        s+=f'<path d="M{x:.0f} {y:.0f} h{ln:.0f}" stroke="#0d3d56" stroke-width="4" opacity=".4" stroke-linecap="round"/>'
    for i in range(18):
        x=rnd.random()*600; y=372+rnd.random()*178; ln=12+rnd.random()*34
        s+=f'<path d="M{x:.0f} {y:.0f} q{ln*.3:.0f} -5 {ln:.0f} 0" fill="none" stroke="#d8f4f6" stroke-width="2.6" opacity=".5" stroke-linecap="round"/>'
    s+='<path d="M0 556 Q75 544 150 556 T300 556 T450 556 T600 556 L600 570 L0 570Z" fill="#eafaf8" opacity=".5"/>'
    return s

def dock_texture():
    rnd=random.Random(9); s=""
    # alternating plank tone bands in perspective
    for i in range(6):
        y0=566+i*52; y1=y0+52
        if i%2==0:
            s+=f'<path d="M0 {y0} L600 {y0-14} L600 {y1-14} L0 {y1}Z" fill="#ffcf8a" opacity=".09"/>'
        else:
            s+=f'<path d="M0 {y0} L600 {y0-14} L600 {y1-14} L0 {y1}Z" fill="#4a2408" opacity=".10"/>'
    # warm light pool centre + cool shade at edges
    s+='<ellipse cx="300" cy="726" rx="300" ry="170" fill="#ffdf9e" opacity=".08"/>'
    s+='<path d="M0 566 L120 566 L40 900 L0 900Z M600 566 L492 566 L566 900 L600 900Z" fill="#331a06" opacity=".10"/>'
    # wood grain: long wavy strokes following plank perspective
    for i in range(46):
        x=rnd.random()*580; y=578+rnd.random()*306; ln=36+rnd.random()*110
        col=rnd.choice(["#6e3d16","#8a5426","#e8a85c"])
        s+=f'<path d="M{x:.0f} {y:.0f} q{ln*.4:.0f} {rnd.uniform(-7,7):.0f} {ln:.0f} {rnd.uniform(-12,4):.0f}" fill="none" stroke="{col}" stroke-width="{1.8+rnd.random()*1.8:.1f}" opacity=".42" stroke-linecap="round"/>'
    # plank end seams, cracks, nails
    for x,y in [(150,618),(430,606),(240,722),(510,706),(110,826),(380,818)]:
        s+=f'<path d="M{x} {y} l26 44" stroke="#5e3714" stroke-width="4" opacity=".6"/><g fill="#2e1a08"><circle cx="{x+6}" cy="{y+8}" r="3.2"/><circle cx="{x+20}" cy="{y+34}" r="3.2"/></g>'
    for x,y in [(84,676),(330,660),(492,756),(196,862),(452,862)]:
        s+=f'<path d="M{x} {y} l30 6 l18-8 M{x+30} {y+6} l6 16" fill="none" stroke="#4a2408" stroke-width="3" opacity=".55"/>'
    return s

def bucket(x,y,sc=1):
    return f'''<g transform="translate({x},{y}) scale({sc})">
    <ellipse cx="8" cy="46" rx="62" ry="13" fill="#000" opacity=".3"/>
    <path d="M-52 -44 L52 -44 L42 42 Q0 56 -42 42Z" fill="#8fa3ab" {S(6)}/>
    <path d="M14 -44 L52 -44 L42 42 Q24 50 8 48 Q20 0 14 -44Z" fill="#5d727c" opacity=".65"/>
    <path d="M-38 -36 Q-42 4 -34 36" fill="none" stroke="#e8f2f4" stroke-width="8" opacity=".75" stroke-linecap="round"/>
    <ellipse cx="0" cy="-44" rx="52" ry="14" fill="#c7d6db" {S(5)}/><ellipse cx="0" cy="-44" rx="40" ry="10" fill="#3e7d96"/>
    <path d="M-26 -46 q14-12 28-2 l16-12 q2 16-8 24 q-22 8-36-10Z" fill="#d8e6ea" {S(4)}/><circle cx="-14" cy="-48" r="3" fill="{INK}"/>
    <path d="M-50 -16 Q0 -2 50 -16 M-46 20 Q0 34 46 20" fill="none" stroke="#4a5d66" stroke-width="5"/>
    <path d="M-52 -40 Q0 26 52 -40" fill="none" stroke="#c9974f" stroke-width="7"/><path d="M-52 -40 Q0 26 52 -40" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="7 6"/>
    </g>'''
def sack(x,y,sc=1):
    return f'''<g transform="translate({x},{y}) scale({sc})">
    <ellipse cx="8" cy="52" rx="66" ry="14" fill="#000" opacity=".3"/>
    <path d="M-24 -34 Q-58 6 -50 40 Q-30 62 14 58 Q58 54 56 18 Q54 -22 20 -38 Q8 -58 -8 -50 Q-24 -58 -24 -34Z" fill="#d9c49a" {S(6)}/>
    <path d="M20 -38 Q54 -22 56 18 Q58 54 14 58 Q34 8 20 -38Z" fill="#a8875a" opacity=".55"/>
    <path d="M-34 -6 Q-16 24 -22 48 M6 -30 Q2 12 10 50 M-44 26 Q0 42 48 24" fill="none" stroke="#8a6c3e" stroke-width="4" opacity=".7"/>
    <path d="M-24 -34 Q0 -22 20 -38 L14 -52 Q-4 -42 -18 -50Z" fill="#b89a68" {S(4)}/>
    <path d="M-40 8 q18 10 36 4" fill="none" stroke="#fff0d0" stroke-width="6" opacity=".7" stroke-linecap="round"/>
    </g>'''
def fg_crate(x,y,sc=1,flip=1):
    return f'''<g transform="translate({x},{y}) scale({flip*sc},{sc})">
    <ellipse cx="10" cy="54" rx="82" ry="15" fill="#000" opacity=".32"/>
    <path d="M-70 -18 L-38 -52 L78 -52 L48 -18Z" fill="#d99a4e" {S(6)}/>
    <path d="M48 -18 L78 -52 L78 42 L48 58Z" fill="#8a5426" {S(6)}/>
    <rect x="-70" y="-18" width="118" height="76" fill="#b97835" {S(6)}/>
    <path d="M-70 8 H48 M-70 -18 L48 58 M48 -18 L-70 58" stroke="#7a4a1c" stroke-width="6" fill="none"/>
    <path d="M-62 -44 L66 -44 M-48 -30 L58 -30" stroke="#8a5426" stroke-width="4" opacity=".7"/>
    <path d="M-64 -12 H42" stroke="#e8b06a" stroke-width="6" opacity=".7"/>
    <g fill="#3a2412"><circle cx="-60" cy="-8" r="3.6"/><circle cx="38" cy="-8" r="3.6"/><circle cx="-60" cy="48" r="3.6"/><circle cx="38" cy="48" r="3.6"/></g>
    </g>'''
def fg_props(variant):
    # cropped foreground layer = depth; corners only, never over label/face
    if variant==0:
        return bucket(54,862,1.02)+fg_crate(552,876,.92,-1)
    if variant==1:
        return bucket(48,868,.82)+sack(550,856,.94)
    return fg_crate(50,878,.88,1)+sack(554,860,.98)

def grain_finish():
    rnd=random.Random(1234); sp=""
    for i in range(260):
        x=rnd.random()*600; y=rnd.random()*900; r=.7+rnd.random()*1.5
        col="#fff6e0" if rnd.random()<.5 else "#331a06"
        sp+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{col}" opacity="{.05+rnd.random()*.08:.2f}"/>'
    for i in range(36):
        x=rnd.random()*600; y=rnd.random()*900; a=rnd.random()*6.28; ln=5+rnd.random()*11
        sp+=f'<path d="M{x:.0f} {y:.0f} l{ln*math.cos(a):.0f} {ln*math.sin(a):.0f}" stroke="#fff0d0" stroke-width="1.1" opacity=".14"/>'
    return f'''<defs>
    <filter id="papergrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.16 0 0 0 0 0.08 0 0 0 0 0.02 0 0 0 0.55 0"/></filter>
    <radialGradient id="vig" cx=".5" cy=".46" r=".78"><stop offset=".58" stop-color="#331a06" stop-opacity="0"/><stop offset=".86" stop-color="#331a06" stop-opacity=".14"/><stop offset="1" stop-color="#241003" stop-opacity=".34"/></radialGradient>
    <linearGradient id="warmwash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".10"/><stop offset=".55" stop-color="#ffb86b" stop-opacity=".05"/><stop offset="1" stop-color="#8a3d08" stop-opacity=".16"/></linearGradient>
    </defs>
    <rect width="600" height="900" fill="url(#warmwash)"/>
    <rect width="600" height="900" filter="url(#papergrain)" opacity=".15"/>
    {sp}
    <rect width="600" height="900" fill="url(#vig)"/>'''

RIM="#ffe0b3"; CEL="#8a4a1e"
def detail_popeye():
    s=f'''<g fill="none" stroke-linecap="round">
    <!-- face depth: forehead wrinkles, cheek cel, nose light/shade, chin shadow -->
    <path d="M248 238 q30-14 58-6 M252 254 q24-10 46-4" stroke="#b96f3e" stroke-width="4" opacity=".75"/>
    <path d="M356 252 Q384 316 352 392 Q374 316 356 252Z" fill="{CEL}" stroke="none" opacity=".30"/>
    <path d="M226 268 Q220 340 254 398 Q232 336 236 282Z" fill="#fff0d0" stroke="none" opacity=".38"/>
    <path d="M300 306 q16 22 12 40" stroke="#fff0d0" stroke-width="7" opacity=".8"/>
    <path d="M282 402 Q300 420 322 404 Q312 430 300 432 Q288 428 282 402Z" fill="{CEL}" stroke="none" opacity=".35"/>
    <path d="M272 428 Q300 440 330 428 L330 452 Q300 464 272 452Z" fill="{CEL}" stroke="none" opacity=".4"/>
    {hatch(338,352,4,8,16,"#8a4a1e66",2.6)}
    <!-- cap rim + sheen -->
    <path d="M218 196 Q236 148 296 142" stroke="{RIM}" stroke-width="7" opacity=".9"/>
    <path d="M330 150 Q374 160 390 204" stroke="#4a5566" stroke-width="6" opacity=".8"/>
    <!-- shirt folds / collar shadow / torso cel -->
    <path d="M352 452 Q396 500 398 616 Q368 628 344 624 Q362 536 352 452Z" fill="#000" stroke="none" opacity=".42"/>
    <path d="M226 520 q22 16 48 12 M224 566 q24 14 46 8 M356 540 q20 8 34 2" stroke="#3d4654" stroke-width="5" opacity=".85"/>
    <path d="M214 462 Q206 540 210 612" stroke="{RIM}" stroke-width="6" opacity=".55"/>
    <!-- pants folds, knee creases, cuff stitch, inner cel -->
    <path d="M262 696 Q252 766 250 828 L268 830 Q272 760 278 700Z M338 700 Q348 766 350 828 L332 830 Q328 760 322 696Z" fill="#083d70" stroke="none" opacity=".38"/>
    <path d="M176 716 q34 14 64 4 M364 720 q32 10 60-4 M190 770 q28 10 52 2 M368 772 q26 8 48-2" stroke="#0b4a86" stroke-width="5" opacity=".8"/>
    <path d="M172 806 Q212 822 252 808 M352 808 Q394 822 434 806" stroke="#bfe0f8" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/>
    <path d="M166 664 Q156 744 172 820" stroke="{RIM}" stroke-width="6" opacity=".5"/>
    <!-- forearms: top rim, bottom cel, muscle crease, skin hatch (anchors untouched) -->
    <path d="M92 586 Q112 546 176 540 M424 540 Q488 546 510 588" stroke="{RIM}" stroke-width="8" opacity=".9"/>
    <path d="M84 648 Q130 694 214 688 Q150 706 96 676Z M516 648 Q470 694 386 688 Q450 706 504 676Z" fill="{CEL}" stroke="none" opacity=".38"/>
    <path d="M110 612 q18 30 14 58 M490 612 q-18 30-14 58" stroke="#b96f3e" stroke-width="5" opacity=".7"/>
    {hatch(96,640,5,11,20,"#8a4a1e55",2.6)}{hatch(452,640,5,11,20,"#8a4a1e55",2.6)}
    <!-- spinach can sheen/shade + lid rings + leaf veins (label untouched) -->
    <path d="M244 520 L256 520 L252 650 Q246 648 244 640Z" fill="#b8f0c8" stroke="none" opacity=".55"/>
    <path d="M340 520 L356 520 L352 648 Q342 656 334 654Z" fill="#0a3d1c" stroke="none" opacity=".45"/>
    <path d="M232 472 Q222 448 234 434" stroke="#f4f8fa" stroke-width="3" opacity=".45"/>
    <path d="M272 500 q6 8 2 14 M306 498 q4 9 0 16 M330 502 q-4 8-10 10" stroke="#0e4d22" stroke-width="2.6" opacity=".8"/>
    <!-- knuckle light + finger separation shadow -->
    <path d="M234 556 q14-8 28-4 M340 552 q14-4 26 4 M240 606 q12-6 24-2 M338 604 q12-4 22 2" stroke="#fff0d0" stroke-width="5" opacity=".85"/>
    <path d="M222 586 q26 12 50 4 M330 590 q24 8 48-4" stroke="{CEL}" stroke-width="5" opacity=".55"/>
    <!-- pipe grain + shoe shine -->
    <path d="M412 330 q14 6 30 2 M410 362 q16 6 32 0" stroke="#7a4a00" stroke-width="3.4" opacity=".8"/>
    <path d="M120 822 q34-12 68-6 M392 816 q36-6 64 6" stroke="#e8b06a" stroke-width="6" opacity=".75"/>
    </g>'''
    return s

def detail_olive():
    strands=""
    for i in range(9):
        x=338+i*7; strands+=f'<path d="M{x} 124 q{10-i*2} 26 {2-i} 52" fill="none" stroke="#4a4a52" stroke-width="2.6" opacity=".45" stroke-linecap="round"/>'
    for i in range(7):
        x=262+i*14; strands+=f'<path d="M{x} 118 q7 14 2 28" fill="none" stroke="#3d3d46" stroke-width="2.6" opacity=".28" stroke-linecap="round"/>'
    s=f'''<g fill="none" stroke-linecap="round">
    {strands}
    <path d="M260 150 Q268 116 308 110 M338 122 Q366 130 372 158" stroke="{RIM}" stroke-width="6" opacity=".75"/>
    <!-- face depth -->
    <path d="M332 168 Q356 220 334 282 Q350 220 332 168Z" fill="{CEL}" stroke="none" opacity=".26"/>
    <path d="M258 190 Q256 246 280 284 Q264 236 266 198Z" fill="#fff0d0" stroke="none" opacity=".4"/>
    <path d="M292 208 Q268 222 250 240" stroke="#fff0d0" stroke-width="5" opacity=".8"/>
    <path d="M286 306 Q302 316 318 306 L316 336 Q302 346 288 336Z" fill="{CEL}" stroke="none" opacity=".38"/>
    <path d="M272 206 q16 8 30 2 M318 204 q12 6 24 0" stroke="#d98a9a" stroke-width="5" opacity=".65"/>
    <!-- red top folds, underbust cel, sleeve creases, arm rim -->
    <path d="M318 344 Q348 404 336 472 Q322 476 312 472 Q324 406 318 344Z" fill="#6e0812" stroke="none" opacity=".45"/>
    <path d="M272 392 q26 14 52 4 M274 434 q24 12 48 4 M286 362 q4 44 0 88" stroke="#8f0f1c" stroke-width="5" opacity=".8"/>
    <path d="M258 352 Q252 414 264 468" stroke="#ffb0a0" stroke-width="6" opacity=".7"/>
    <path d="M196 292 q-14 4-24-6 M182 232 q-14 2-22-8 M392 436 q14 2 22-8 M386 492 q12 4 20-4" stroke="#8f0f1c" stroke-width="5" opacity=".85"/>
    <path d="M176 236 Q162 192 186 156 M398 420 Q404 482 372 526" stroke="#ffb0a0" stroke-width="6" opacity=".65"/>
    <!-- skirt fold bands: light left, cel right, hem shade -->
    <path d="M262 492 Q244 596 248 706 Q236 712 232 692 Q240 580 262 492Z" fill="#4a4e5a" stroke="none" opacity=".55"/>
    <path d="M322 492 Q352 590 356 714 Q368 716 372 696 Q364 580 334 488Z" fill="#000" stroke="none" opacity=".5"/>
    <path d="M288 500 q-8 100-4 208 M312 500 q10 100 8 208" stroke="#3a3d46" stroke-width="5" opacity=".9"/>
    <path d="M242 682 Q300 704 364 680 L366 704 Q300 728 240 704Z" fill="#000" stroke="none" opacity=".38"/>
    <path d="M240 640 Q236 690 244 716" stroke="{RIM}" stroke-width="5" opacity=".45"/>
    <!-- legs cel + shoe shine/sole -->
    <path d="M292 690 Q298 750 292 806 L284 808 Q282 748 282 692Z M330 692 Q344 748 356 800 L344 806 Q328 750 320 694Z" fill="{CEL}" stroke="none" opacity=".3"/>
    <path d="M180 826 q52-12 104-8 M268 846 q52-14 96-18" stroke="#9aa2b0" stroke-width="6" opacity=".8"/>
    <path d="M356 560 q12 26 8 56 M198 128 q10 18 8 38" stroke="#fff0d0" stroke-width="5" opacity=".8"/>
    </g>'''
    return s

def detail_mean():
    beard=""
    rnd=random.Random(5)
    for i in range(34):
        x=232+i*4.1; top=262+abs(i-16)*2.2; ln=42+rnd.random()*40-abs(i-16)*1.2
        if 258<x<342: top=max(top,340); ln=min(ln,52)
        col="#33333c" if i%3 else "#4a3520"
        beard+=f'<path d="M{x:.0f} {top:.0f} q{rnd.uniform(-7,7):.0f} {ln*.55:.0f} {rnd.uniform(-9,9):.0f} {ln:.0f}" fill="none" stroke="{col}" stroke-width="3" opacity=".34" stroke-linecap="round"/>'
    hair=""
    for i in range(16):
        x=238+i*8.4; hair+=f'<path d="M{x:.0f} {124+abs(i-7)*2:.0f} q5 12 1 24" fill="none" stroke="#3d3d46" stroke-width="3" opacity=".5" stroke-linecap="round"/>'
    s=f'''<g fill="none" stroke-linecap="round">
    {hair}{beard}
    <path d="M236 168 Q248 124 302 118" stroke="{RIM}" stroke-width="5" opacity=".45"/>
    <path d="M228 268 Q218 340 250 392" stroke="#8a7a66" stroke-width="5" opacity=".55"/>
    <!-- face depth: brow shadow, cheek cel, nose, forehead crease, ears -->
    <path d="M240 214 L296 238 L296 252 Q264 240 242 228Z M360 214 L304 238 L304 252 Q336 240 358 228Z" fill="{CEL}" stroke="none" opacity=".34"/>
    <path d="M262 168 q36-12 72 0 M272 184 q28-8 54 0" stroke="#b96f3e" stroke-width="4" opacity=".75"/>
    <path d="M300 240 q14 20 10 34" stroke="#fff0d0" stroke-width="7" opacity=".8"/>
    <path d="M238 252 Q246 292 266 314 Q246 290 242 262Z M362 252 Q354 292 334 314 Q354 290 358 262Z" fill="{CEL}" stroke="none" opacity=".3"/>
    <path d="M222 224 q12 16 2 34 M378 224 q-12 16-2 34" stroke="#b96f3e" stroke-width="5" opacity=".8"/>
    <path d="M240 382 Q300 408 360 382 L386 360 Q300 396 214 360Z" fill="#000" stroke="none" opacity=".34"/>
    <!-- chest pec cel + shirt folds -->
    <path d="M150 402 Q220 438 296 428 M304 428 Q380 438 450 402" stroke="#000" stroke-width="9" opacity=".5"/>
    <path d="M164 372 q-16 84-8 162 M436 372 q16 84 8 162 M238 452 q-8 52-2 96 M364 452 q8 52 2 96" stroke="#333842" stroke-width="5" opacity=".35"/>
    <path d="M404 300 Q478 356 490 566 Q452 578 420 576 Q438 430 404 300Z" fill="#000" stroke="none" opacity=".42"/>
    <path d="M118 356 Q112 460 120 556" stroke="{RIM}" stroke-width="6" opacity=".4"/>
    <!-- arm muscle cel, veins, sleeve hem shade, fist knuckles -->
    <path d="M132 420 Q156 500 150 556 Q118 548 104 516 Q122 462 132 420Z M468 420 Q444 500 450 556 Q482 548 496 516 Q478 462 468 420Z" fill="{CEL}" stroke="none" opacity=".34"/>
    <path d="M62 430 Q58 520 92 590 M538 430 Q542 520 508 590" stroke="{RIM}" stroke-width="7" opacity=".65"/>
    <path d="M96 452 q22 30 18 66 M504 452 q-22 30-18 66" stroke="#9a5a30" stroke-width="5" opacity=".75"/>
    <path d="M84 596 q20-14 44-10 M472 586 q24-4 44 10 M92 630 q22 10 44 4 M464 634 q22 6 44-4" stroke="#fff0d0" stroke-width="6" opacity=".75"/>
    <path d="M78 618 q34 20 76 12 M446 630 q42 8 76-12" stroke="{CEL}" stroke-width="6" opacity=".5"/>
    <!-- jeans folds/cuff stitch + boot shine/tread light -->
    <path d="M262 586 Q282 680 280 792 L292 794 Q296 682 292 584Z M404 584 Q448 648 436 706 L408 744 Q424 656 382 590Z" fill="#082f52" stroke="none" opacity=".4"/>
    <path d="M210 660 q34 12 66 2 M330 640 q36 26 52 62 M214 728 q30 10 58 2" stroke="#0b3d6e" stroke-width="6" opacity=".85"/>
    <path d="M200 768 H288" stroke="#bfe0f8" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/>
    <path d="M176 806 q40-14 78-8" stroke="#e8b06a" stroke-width="7" opacity=".8"/>
    <path d="M382 736 q34-22 70-16" stroke="#e8b06a" stroke-width="6" opacity=".7"/>
    </g>'''
    return s

# ---------------- POPEYE ----------------
def popeye():
    s=bg(0)+backlight(300,440,262,372)+shadow(300,858,205,30)
    s+=bollard(66,742,.95)+rope_coil(92,858,.9)+crate(512,742,.9,3)+barrel(548,640,.82)
    # bowed blue legs (wide stance, knees out)
    s+=f'''<g {S(7)}>
    <path d="M238 612 Q168 640 158 724 Q152 792 176 832 L252 832 Q258 760 286 700 L300 668 L318 702 Q344 762 352 832 L428 832 Q452 786 442 716 Q430 642 364 612Z" fill="#1673c8"/>
    <path d="M300 668 L300 612" fill="none" stroke-width="5"/>
    <path d="M168 800 Q210 818 254 802 L252 832 L176 832 Q166 816 168 800Z M350 802 Q394 818 436 800 L428 832 L352 832Z" fill="#0f5da6"/>
    <path d="M206 660 q-28 44-22 96 M398 660 q28 44 20 96" fill="none" stroke="#0b4a86" stroke-width="6"/>
    <path d="M238 612 Q300 636 364 612 L360 646 Q300 668 242 646Z" fill="#0f5da6"/>
    </g>'''
    s+=shoe(176,836,1.05,-1)+shoe(424,836,1.05,1)
    # torso black sailor shirt, red collar, yellow buttons, belt
    s+=f'''<g {S(7)}>
    <path d="M214 442 Q300 414 388 442 L402 620 Q300 648 200 620Z" fill="#15181d"/>
    <path d="M214 442 Q300 414 388 442 L392 500 Q300 474 210 500Z" fill="#232830"/>
    <path d="M252 428 L300 492 L350 428 L374 448 L300 530 L228 448Z" fill="#c81f2e"/>
    <path d="M268 438 L300 486 L334 438 L300 512Z" fill="#f2b183"/>
    <circle cx="300" cy="548" r="11" fill="#ffcf3f"/><circle cx="300" cy="586" r="11" fill="#ffcf3f"/>
    <path d="M202 606 Q300 632 400 606 L402 632 Q300 658 200 632Z" fill="#3a2412"/>
    <rect x="272" y="610" width="58" height="34" rx="6" fill="#ffcf3f"/><rect x="288" y="618" width="26" height="18" fill="#8a5a00"/>
    <circle cx="238" cy="652" r="10" fill="#ffcf3f"/><circle cx="364" cy="652" r="10" fill="#ffcf3f"/>
    </g>{hatch(226,540,4,10,26,"#ffffff33",3)}'''
    # tiny upper arms (contrast = forearms 3x)
    s+=f'''<g {S(6)}>
    <path d="M222 458 Q168 478 158 526 L196 548 Q214 512 238 494Z" fill="#15181d"/>
    <path d="M380 458 Q434 478 444 526 L406 548 Q388 512 364 494Z" fill="#15181d"/>
    <path d="M158 526 L196 548 L188 572 L150 550Z M444 526 L406 548 L414 572 L452 550Z" fill="#1673c8"/>
    </g>'''
    # ENORMOUS forearms holding can front-centre
    s+=f'''<g {S(7)}>
    <path d="M168 536 Q82 544 74 612 Q70 684 156 694 Q224 700 244 644 Q256 580 214 550 Q194 538 168 536Z" fill="#f6b98a"/>
    <path d="M434 536 Q520 544 528 612 Q532 684 446 694 Q378 700 358 644 Q346 580 388 550 Q408 538 434 536Z" fill="#f6b98a"/>
    <path d="M102 640 Q150 684 226 672 Q160 700 108 664Z M500 640 Q452 684 376 672 Q442 700 494 664Z" fill="#d98a5a" stroke="none" opacity=".75"/>
    <path d="M128 590 q28-24 62-18 M412 572 q34-6 62 18" fill="none" stroke="#b96f3e" stroke-width="5"/>
    </g>{anchor(142,622,.8)}{anchor(460,622,.8)}'''
    # spinach can squeezed between fists, open lid, label
    s+=f'''<g {S(6)}>
    <path d="M238 500 Q196 452 216 420 Q252 398 286 448 Q292 486 262 506Z" fill="#a9b4ba"/>
    <path d="M232 492 Q210 452 228 432 M252 496 Q238 452 252 428" fill="none" stroke="#8a959c" stroke-width="4"/>
    <path d="M238 508 L362 508 L354 656 Q300 672 246 656Z" fill="#1e9e4a"/>
    <path d="M244 512 L356 512 L352 556 Q300 570 248 556Z" fill="#157a36"/>
    <ellipse cx="300" cy="512" rx="56" ry="17" fill="#d7dee2"/>
    <ellipse cx="300" cy="512" rx="44" ry="12" fill="#145c2a"/>
    </g>'''
    for x,y in [(272,506),(292,500),(314,505),(330,510),(282,516),(306,517)]:
        s+=f'<circle cx="{x}" cy="{y}" r="9" fill="#2fbf5a" stroke="#0e4d22" stroke-width="3"/>'
    s+=f'''<g font-family="Arial Black,Arial" font-weight="900" text-anchor="middle">
    <rect x="258" y="564" width="84" height="60" rx="8" fill="#fff3b0" {S(4)}/>
    <text x="300" y="590" font-size="13" fill="#145c2a">SPINACH</text>
    <text x="300" y="612" font-size="12" fill="#c81f2e">★ POWER ★</text></g>
    <path d="M252 640 q14 10 28 2 M322 642 q14 8 26-2" fill="none" stroke="#0e4d22" stroke-width="5"/>'''
    # fists/fingers wrapping can
    s+=f'''<g {S(6)} fill="#f6b98a">
    <path d="M226 548 q34-18 44 8 q8 24-18 34 q-32 10-40-14 q-6-20 14-28Z"/>
    <path d="M374 548 q-34-18-44 8 q-8 24 18 34 q32 10 40-14 q6-20-14-28Z"/>
    <path d="M232 600 q30-12 38 10 q6 22-20 28 q-28 4-32-16 q-2-16 14-22Z"/>
    <path d="M368 600 q-30-12-38 10 q-6 22 20 28 q28 4 32-16 q2-16-14-22Z"/>
    </g><path d="M238 562 q16 8 28 2 M334 564 q14 6 28-2 M240 614 q14 6 26 0 M336 614 q12 6 24 0" fill="none" stroke="#b96f3e" stroke-width="4"/>'''
    # neck + head: bald dome, squint one eye, huge nose, cleft chin grin, pipe
    s+=f'''<g {S(7)}>
    <path d="M272 398 L272 448 Q300 464 330 448 L330 398Z" fill="#eaa271"/>
    <path d="M214 300 Q210 196 300 188 Q392 196 388 302 Q386 386 336 424 Q300 448 264 424 Q216 388 214 300Z" fill="#f6b98a"/>
    <path d="M214 300 Q210 386 264 424 Q230 340 238 250 Q218 268 214 300Z" fill="#d98a5a" stroke="none" opacity=".65"/>
    <ellipse cx="212" cy="322" rx="24" ry="34" fill="#f6b98a"/><path d="M206 306 q16 14 2 34" fill="none" stroke="#b96f3e" stroke-width="5"/>
    <!-- chin/jaw -->
    <path d="M248 392 Q300 446 354 392 Q348 438 300 446 Q252 438 248 392Z" fill="#f2a878"/>
    <path d="M300 420 v18" fill="none" stroke-width="6"/>
    </g>'''
    # sailor cap black tilted
    s+=f'''<g transform="rotate(-7 300 196)" {S(7)}>
    <path d="M206 214 Q214 142 302 138 Q388 142 396 214 Q300 190 206 214Z" fill="#15181d"/>
    <path d="M196 214 Q300 186 406 214 Q414 240 378 244 Q300 224 224 244 Q188 240 196 214Z" fill="#232830"/>
    <circle cx="302" cy="176" r="10" fill="#ffcf3f"/></g>'''
    # face: left eye squint shut (>< wrinkles), right eye pop, brows, nose, grin teeth, pipe right
    s+=f'''<g fill="none" {S(6)}>
    <path d="M238 262 q28-20 52-4 M312 258 q26-16 48 2" stroke-width="9"/>
    <path d="M240 292 q24 16 48 0 M244 306 q20 10 40 0" />
    <path d="M252 276 l-14-12 M264 272 l-8-16" stroke-width="4"/>
    </g>
    <ellipse cx="340" cy="280" rx="16" ry="19" fill="#fff" {S(5)}/><circle cx="345" cy="283" r="7" fill="{INK}"/><circle cx="348" cy="279" r="2.5" fill="#fff"/>
    <path d="M298 300 Q342 306 340 338 Q336 366 304 362 Q278 356 282 330 Q286 310 298 300Z" fill="#f8c49b" {S(6)}/>
    <path d="M318 352 q14 8 26-2" fill="none" stroke="#b96f3e" stroke-width="4"/>
    <path d="M244 378 Q300 412 356 376 Q350 414 300 420 Q250 414 244 378Z" fill="#fff" {S(6)}/>
    <path d="M272 394 v18 M300 400 v18 M328 394 v16 M248 386 Q300 410 352 384" fill="none" stroke="{INK}" stroke-width="3.5"/>
    <!-- corncob pipe from grin corner -->
    <g {S(5)}><path d="M348 392 L414 356 L428 374 L366 410Z" fill="#8a5426"/>
    <path d="M404 318 L452 318 L444 376 Q424 392 406 374Z" fill="#c98a2e"/>
    <ellipse cx="428" cy="318" rx="24" ry="10" fill="#5e3714"/>
    <path d="M412 338 h34 M410 356 h36" stroke="#8a5a00" stroke-width="4" fill="none"/></g>
    <path d="M432 300 q-26-24 2-42 q30-18 14-44" fill="none" stroke="#ffffff" stroke-width="9" opacity=".85" stroke-linecap="round"/>
    <path d="M452 306 q-18-20 4-36" fill="none" stroke="#ffffff" stroke-width="6" opacity=".6" stroke-linecap="round"/>
    <text x="300" y="884" font-family="Arial Black,Arial" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">POPEYE</text>'''
    return inject(s,detail_popeye()+fg_props(0))+grain_finish()

# ---------------- OLIVE ----------------
def olive():
    s=bg(1)+backlight(300,440,196,388)+shadow(300,862,150,24)
    s+=bollard(72,756,.85)+rope_coil(520,856,.85)+crate(500,760,.8,-3)+barrel(84,648,.7)
    # noodle legs (very thin, crossed ankles) + huge heeled shoes (approved black)
    s+=f'''<g {S(6)}>
    <path d="M282 664 Q276 742 262 806 L286 812 Q298 748 302 690Z" fill="#f8cdb0"/>
    <path d="M322 664 Q340 736 356 800 L332 812 Q314 750 306 692Z" fill="#f2b98f"/>
    </g>'''
    # big shoes
    s+=f'''<g {S(6)}>
    <path d="M262 800 L300 800 Q306 830 286 838 L168 844 Q146 842 154 824 Q164 806 226 802Z" fill="#17181c"/>
    <path d="M282 838 L306 838 L300 868 L278 868Z" fill="#17181c"/>
    <path d="M330 798 L368 792 Q386 818 368 832 L256 862 Q232 862 242 842 Q256 822 312 806Z" fill="#23252b"/>
    <path d="M348 830 L372 824 L374 856 L350 860Z" fill="#23252b"/>
    <path d="M176 830 q44-10 92-6 M262 848 q46-12 88-16" fill="none" stroke="#555" stroke-width="4"/>
    </g>'''
    # long black skirt, narrow waist, sway hem
    s+=f'''<g {S(7)}>
    <path d="M268 470 Q300 456 334 470 Q366 560 372 690 Q374 724 338 728 Q300 716 262 728 Q230 722 236 686 Q244 562 268 470Z" fill="#17181c"/>
    <path d="M334 470 Q366 560 372 690 Q374 724 338 728 Q348 600 322 486Z" fill="#2c2e35" stroke="none"/>
    <path d="M240 700 Q300 722 368 698" fill="none" stroke="#c9a227" stroke-width="6"/>
    <path d="M276 500 q-16 96-12 196 M326 500 q18 96 16 196" fill="none" stroke="#3a3d46" stroke-width="5"/>
    </g>'''
    # torso red top leaning swoon (tilted), white collar
    s+=f'''<g {S(7)}>
    <path d="M262 330 Q300 310 340 332 Q352 404 334 474 Q300 488 268 474 Q250 402 262 330Z" fill="#e01e2b"/>
    <path d="M340 332 Q352 404 334 474 Q322 400 318 344Z" fill="#a8121f" stroke="none" opacity=".8"/>
    <path d="M272 326 L300 374 L330 326 L344 344 L300 404 L258 344Z" fill="#fff6df"/>
    <path d="M268 474 Q300 488 334 474 L336 492 Q300 504 266 492Z" fill="#17181c"/>
    </g>{hatch(276,420,3,12,30,"#00000044",3)}'''
    # noodle arms: left waving high S-curve, right hand to cheek (swoon) - thin red sleeves then skin hands
    s+=f'''<g fill="none" stroke-linecap="round">
    <path d="M268 348 Q196 320 178 238 Q160 190 188 152" stroke="{INK}" stroke-width="30"/>
    <path d="M268 348 Q196 320 178 238 Q160 190 188 152" stroke="#e01e2b" stroke-width="19"/>
    <path d="M338 352 Q402 400 392 470 Q386 516 356 540" stroke="{INK}" stroke-width="28"/>
    <path d="M338 352 Q402 400 392 470 Q386 516 356 540" stroke="#e01e2b" stroke-width="17"/>
    </g>'''
    # waving hand fingers
    s+=f'''<g {S(5)} fill="#f8cdb0">
    <path d="M188 154 Q166 124 182 106 Q196 96 206 114 L216 84 Q230 78 232 98 L234 126 Q252 118 254 138 Q254 162 222 170 Q196 172 188 154Z"/>
    <path d="M206 116 v36 M228 110 v38" fill="none" stroke="#b96f3e" stroke-width="3.5"/>
    <!-- dangling swoon hand at skirt -->
    <path d="M356 538 Q340 576 350 612 Q360 638 376 630 Q392 620 384 580 Q378 546 356 538Z"/>
    <path d="M360 594 v32 M374 592 v30" fill="none" stroke="#b96f3e" stroke-width="3.5"/>
    </g>
    <path d="M150 120 q-22-18-8-40 M286 96 q24-14 18-38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>'''
    # long thin neck + elongated head, bun, pointed nose profile-ish 3/4
    s+=f'''<g {S(6)}>
    <path d="M288 282 L286 336 Q302 348 318 336 L314 282Z" fill="#f2b98f"/>
    <path d="M252 196 Q252 116 306 108 Q356 114 358 188 Q358 252 330 288 Q304 312 282 288 Q254 256 252 196Z" fill="#f8cdb0"/>
    <path d="M252 196 Q252 256 282 288 Q264 220 270 150 Q254 166 252 196Z" fill="#e8a878" stroke="none" opacity=".7"/>
    <!-- hair cap + bun stick -->
    <path d="M252 188 Q248 108 308 104 Q360 108 360 176 Q344 132 306 130 Q266 132 252 188Z" fill="#111"/>
    <circle cx="366" cy="150" r="34" fill="#111"/>
    <path d="M366 116 q10 34 0 68 M340 132 q26 18 52 0" fill="none" stroke="#333" stroke-width="4"/>
    <path d="M386 138 L424 126" stroke="#111" stroke-width="9"/>
    <!-- long pointed nose -->
    <path d="M300 202 Q262 214 240 238 Q252 252 292 248 Q310 228 300 202Z" fill="#f8cdb0"/>
    </g>'''
    # face swoon: half-lid eyes lashes, small o mouth, cheek, brow
    s+=f'''<g fill="none" {S(5)}>
    <path d="M272 176 q14-12 30-4 M318 172 q14-10 28-2" stroke-width="6"/>
    <path d="M274 198 q14 10 28 0 M320 196 q12 8 24 0"/>
    <path d="M276 192 l-10-8 M322 190 l-8-10 M344 190 l10-8" stroke-width="3.5"/>
    </g>
    <circle cx="290" cy="206" r="5" fill="{INK}"/><circle cx="334" cy="204" r="5" fill="{INK}"/>
    <ellipse cx="286" cy="262" rx="13" ry="8" fill="#f49ac1" opacity=".75"/>
    <ellipse cx="306" cy="276" rx="13" ry="16" fill="#7a1f2b" {S(5)}/><ellipse cx="306" cy="282" rx="7" ry="6" fill="#e56b7f"/>
    <path d="M410 250 q10 14 0 28 q-10-14 0-28 M438 300 q8 12 0 24 q-8-12 0-24" fill="#e01e2b" {S(3.5)}/>
    <text x="300" y="892" font-family="Arial Black,Arial" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">OLIVE</text>'''
    return inject(s,detail_olive()+fg_props(1))+grain_finish()

# ---------------- MEAN MAN / BLUTO ----------------
def mean():
    s=bg(2)+backlight(300,448,276,378)+shadow(300,862,230,30)
    s+=bollard(58,760,.9)+crate(516,776,.85,4)+barrel(540,652,.78)+rope_coil(92,860,.8)
    # cracked planks under stomp
    s+=f'<g stroke="{INK}" stroke-width="5" fill="none"><path d="M360 848 l44-14 l30 18 l52-8 M404 834 l8 30 M434 852 l-6 26"/></g>'
    # legs: left planted, right stomping raised bent
    s+=f'''<g {S(7)}>
    <path d="M196 560 L300 560 L292 800 L196 800 Q182 680 196 560Z" fill="#175a9e"/>
    <path d="M310 560 L420 560 Q470 620 452 700 L400 780 L330 740 Q366 660 310 600Z" fill="#1d6fbc"/>
    <path d="M196 762 L292 762 L292 800 L196 800Z M392 742 L452 700 L400 780 L356 756Z" fill="#0f4a86"/>
    <path d="M232 600 q-10 90 0 150 M372 600 q34 52 22 112" fill="none" stroke="#0b3d6e" stroke-width="6"/>
    </g>'''
    s+=shoe(238,806,1.18,-1,"#8a4a1c")
    # stomping boot raised, sole toward viewer
    s+=f'''<g transform="translate(418,782) rotate(-18)" {S(7)}>
    <path d="M-52 -58 L52 -58 Q72 10 54 62 Q0 84 -54 62 Q-72 8 -52 -58Z" fill="#8a4a1c"/>
    <ellipse cx="0" cy="34" rx="48" ry="34" fill="#5e3714"/>
    <path d="M-44 18 H44 M-48 38 H48 M-36 56 H36" stroke="#2e1a08" stroke-width="7" fill="none"/>
    <path d="M-52 -58 Q0 -76 52 -58 L48 -28 Q0 -44 -48 -28Z" fill="#b06a2c"/></g>
    <g stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"><path d="M330 826 q-30 10-52 2 M492 820 q30 8 52-4"/></g>'''
    # HUGE chest black shirt, neck wider than head, traps
    s+=f'''<g {S(7)}>
    <path d="M118 330 Q170 252 300 246 Q430 252 482 330 L496 570 Q300 606 104 570Z" fill="#14161a"/>
    <path d="M118 330 Q170 252 300 246 L300 590 Q200 592 104 570Z" fill="#1e2127" stroke="none"/>
    <path d="M170 400 Q300 440 430 400 M180 500 Q300 536 420 500" fill="none" stroke="#333842" stroke-width="7"/>
    <path d="M104 540 Q300 576 496 540 L496 578 Q300 612 104 578Z" fill="#2a1c0e"/>
    <rect x="268" y="548" width="64" height="38" rx="6" fill="#ffcf3f"/><rect x="286" y="557" width="28" height="20" fill="#8a5a00"/>
    </g>{hatch(150,430,6,16,34,"#ffffff22",3)}'''
    # massive arms + fists
    s+=f'''<g {S(7)}>
    <path d="M128 322 Q52 360 48 470 Q46 560 96 606 L168 560 Q140 470 168 392Z" fill="#f0a878"/>
    <path d="M472 322 Q548 360 552 470 Q554 560 504 606 L432 560 Q460 470 432 392Z" fill="#f0a878"/>
    <path d="M118 318 Q64 344 52 404 L142 436 Q156 372 176 340Z M482 318 Q536 344 548 404 L458 436 Q444 372 424 340Z" fill="#14161a"/>
    <path d="M70 500 Q110 560 160 552 Q104 586 72 540Z M530 500 Q490 560 440 552 Q496 586 528 540Z" fill="#c97e4e" stroke="none" opacity=".8"/>
    </g>{hatch(84,452,5,12,30,"#7a3b1e44",3)}{hatch(462,452,5,12,30,"#7a3b1e44",3)}'''
    s+=f'''<g {S(7)} fill="#f4b183">
    <path d="M62 584 Q40 650 92 676 Q152 696 178 644 Q192 592 140 574 Q92 560 62 584Z"/>
    <path d="M538 584 Q560 650 508 676 Q448 696 422 644 Q408 592 460 574 Q508 560 538 584Z"/>
    </g><path d="M82 610 q28 18 58 8 M86 642 q30 14 58 4 M460 618 q30 10 58-8 M456 646 q28 10 58-4" fill="none" stroke="#9a5a30" stroke-width="5"/>'''
    # bull neck (wider than head) + head + beard mass
    s+=f'''<g {S(7)}>
    <path d="M216 300 Q220 200 300 192 Q380 200 384 300 L398 356 Q300 392 202 356Z" fill="#eaa271"/>
    <path d="M216 300 L202 356 Q246 380 300 382 L300 210 Q230 220 216 300Z" fill="#d98a5a" stroke="none" opacity=".65"/>
    <!-- head -->
    <path d="M228 236 Q228 132 300 126 Q372 132 372 236 Q372 300 338 328 Q300 348 262 328 Q228 300 228 236Z" fill="#f4b183"/>
    <ellipse cx="226" cy="240" rx="20" ry="30" fill="#f4b183"/><ellipse cx="374" cy="240" rx="20" ry="30" fill="#f4b183"/>
    <!-- hair -->
    <path d="M228 210 Q224 118 302 112 Q374 118 372 206 Q350 150 300 148 Q250 150 228 210Z" fill="#0d0d10"/>
    </g>'''
    # beard: big jagged mass with texture strokes
    beard="M224 240 Q210 336 248 388 Q276 422 300 398 Q324 422 352 388 Q390 336 376 240 Q350 298 300 300 Q250 298 224 240Z"
    s+=f'<path d="{beard}" fill="#0d0d10" {S(6)}/>'
    for i,x in enumerate(range(240,368,14)):
        y=318+ (18 if i%2 else 0)
        s+=f'<path d="M{x} {y} q6 28-4 52" fill="none" stroke="#3a3a42" stroke-width="4" stroke-linecap="round"/>'
    # angry face: V brows, glaring eyes, big nose, gritted teeth in beard gap
    s+=f'''<g fill="none" {S(7)}><path d="M238 196 L292 222 M362 196 L308 222" stroke-width="13"/></g>
    <ellipse cx="268" cy="232" rx="19" ry="15" fill="#fff" {S(5)}/><ellipse cx="332" cy="232" rx="19" ry="15" fill="#fff" {S(5)}/>
    <circle cx="274" cy="234" r="7" fill="{INK}"/><circle cx="326" cy="234" r="7" fill="{INK}"/>
    <path d="M300 232 Q330 252 322 276 Q308 292 288 282 Q276 258 300 232Z" fill="#f8c49b" {S(6)}/>
    <path d="M262 306 Q300 292 338 306 Q334 334 300 336 Q266 334 262 306Z" fill="#fff" {S(6)}/>
    <path d="M282 302 v28 M300 300 v34 M318 302 v28 M264 318 H336" fill="none" stroke="{INK}" stroke-width="3.5"/>
    <path d="M240 168 q20-14 42-8 M322 160 q22-6 40 10" fill="none" stroke="#333" stroke-width="5"/>
    <!-- anger veins / steam -->
    <path d="M196 150 q-24-28 0-52 M404 150 q24-28 0-52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>
    <text x="300" y="892" font-family="Arial Black,Arial" font-size="28" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">MEAN MAN</text>'''
    return inject(s,detail_mean()+fg_props(2))+grain_finish()

for name,fn in [("popeye",popeye),("olive",olive),("mean-man",mean)]:
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{fn()}</svg>'
    open(os.path.join(OUT,name+".svg"),"w").write(svg)
    print(name,len(svg))
