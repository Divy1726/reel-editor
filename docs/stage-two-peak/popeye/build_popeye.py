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
    <g {S(3.2)}>
      <path d="M566 356 L566 322 L600 322 L600 356" fill="#e8c9a0"/><path d="M560 324 L586 302 L606 324" fill="#a83a28"/>
    </g>
    <path d="M435 276 q-8-12 2-20" fill="none" stroke="#fff" stroke-width="5" opacity=".65" stroke-linecap="round"/>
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
def gull_standing(x,y,sc=1,flip=1):
    return f"""<g transform="translate({x},{y}) scale({flip*sc},{sc})">
    <path d="M-8 0 L-8 22 M8 0 L10 22" stroke="#e08a2e" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-34 -16 Q-6 -34 26 -26 Q44 -20 40 -6 Q30 8 -4 6 Q-32 4 -34 -16Z" fill="#fff" {S(4.5)}/>
    <path d="M-30 -18 Q2 -30 30 -22 Q10 -8 -16 -8 Q-28 -10 -30 -18Z" fill="#9aa7b0"/>
    <circle cx="34" cy="-30" r="13" fill="#fff" {S(4.5)}/>
    <path d="M45 -32 L66 -26 L45 -20Z" fill="#f2a52e" {S(3.5)}/><circle cx="37" cy="-33" r="3" fill="{INK}"/>
    <path d="M-34 -16 L-54 -24 L-38 -4Z" fill="#d8e2e8" {S(4)}/></g>"""
def lantern_post(x,y,sc=1):
    return f"""<g transform="translate({x},{y}) scale({sc})">
    <path d="M-13 0 L-9 -300 L11 -300 L15 0Z" fill="#7a4a1c" {S(6)}/>
    <path d="M-4 -290 Q-2 -150 0 -12" stroke="#5e3714" stroke-width="5" fill="none"/>
    <path d="M-30 -286 Q0 -306 30 -286 M-26 -262 Q0 -280 26 -262" fill="none" stroke="#c9974f" stroke-width="10"/>
    <path d="M-30 -286 Q0 -306 30 -286" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="7 6"/>
    <g transform="translate(-44,-238)"><path d="M0 -34 L26 -34 L32 22 L-6 22Z" fill="#2e343c" {S(5)}/>
    <rect x="1" y="-24" width="24" height="38" fill="#ffdf8a"/><path d="M13 -24 V14 M1 -6 H25" stroke="#8a5a00" stroke-width="3.5"/>
    <circle cx="13" cy="-6" r="26" fill="#ffe9a8" opacity=".28"/><path d="M-4 -34 L13 -52 L30 -34Z" fill="#17181c" {S(4)}/></g>
    <path d="M-20 -196 q-24 8-30 30 M24 -180 q22 10 26 32" fill="none" stroke="#2e6b3e" stroke-width="9" stroke-linecap="round"/>
    </g>"""
def fg_props(variant):
    # cropped foreground layer = depth; corners only, never over label/face
    if variant==0:
        return bucket(54,862,1.02)+fg_crate(552,876,.92,-1)+gull_standing(74,366,.8,1)
    if variant==1:
        bottle=f'<g transform="translate(472,726)"><path d="M-11 0 L-11 -44 Q-11 -56 -4 -62 L-4 -78 L6 -78 L6 -62 Q13 -56 13 -44 L13 0Z" fill="#1e7a4a" {S(4.5)}/><rect x="-8" y="-34" width="18" height="20" fill="#fff3b0"/><path d="M-6 -70 V-8" stroke="#bfe8cc" stroke-width="4" opacity=".8"/></g>' 
        return bucket(48,868,.82)+sack(550,856,.94)+bottle
    net=f'<g transform="translate(516,812)" fill="none" stroke="#d8c49a" stroke-width="3" opacity=".85"><path d="M-52 -34 Q0 -16 52 -34 L44 30 Q0 44 -44 30Z" fill="#8a6c3e" opacity=".35"/><path d="M-40 -30 L-30 34 M-14 -24 L-10 40 M14 -24 L10 40 M40 -30 L30 34 M-50 -8 Q0 6 50 -8 M-47 14 Q0 28 47 14"/></g>'
    return fg_crate(50,878,.88,1)+sack(554,860,.98)+net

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
    <path d="M330 238 q22-8 40 0" stroke="#b96f3e" stroke-width="4" opacity=".6"/>
    
    
    <path d="M300 306 q16 22 12 40" stroke="#fff0d0" stroke-width="7" opacity=".8"/>
    <path d="M256 404 Q246 428 268 444 Q254 424 256 404Z M344 404 Q354 428 332 444 Q346 424 344 404Z" fill="{CEL}" stroke="none" opacity=".3"/>
    
    
    <!-- cap rim + sheen -->
    <path d="M212 210 Q220 168 268 158" stroke="{RIM}" stroke-width="7" opacity=".9"/>
    <path d="M344 160 Q386 172 394 214" stroke="#c9b183" stroke-width="6" opacity=".8"/>
    <!-- shirt folds / collar shadow / torso cel -->
    <path d="M352 452 Q396 500 398 616 Q368 628 344 624 Q362 536 352 452Z" fill="#000" stroke="none" opacity=".42"/>
    
    
    <!-- pants folds, knee creases, cuff stitch, inner cel -->
    <path d="M262 696 Q252 766 250 828 L268 830 Q272 760 278 700Z M338 700 Q348 766 350 828 L332 830 Q328 760 322 696Z" fill="#083d70" stroke="none" opacity=".38"/>
    <path d="M176 716 q34 14 64 4 M364 720 q32 10 60-4 M190 770 q28 10 52 2 M368 772 q26 8 48-2" stroke="#0b4a86" stroke-width="5" opacity=".8"/>
    <path d="M172 806 Q212 822 252 808 M352 808 Q394 822 434 806" stroke="#bfe0f8" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/>
    
    <!-- forearms: top rim, bottom cel, muscle crease, skin hatch (anchors untouched) -->
    <path d="M86 570 Q130 540 206 550 M394 550 Q470 540 514 570" stroke="{RIM}" stroke-width="8" opacity=".9"/>
    <path d="M78 636 Q140 682 232 656 Q160 700 92 668Z M522 636 Q460 682 368 656 Q440 700 508 668Z" fill="{CEL}" stroke="none" opacity=".32"/>
    <path d="M104 588 q14 26 8 52 M496 588 q-14 26-8 52" stroke="#b96f3e" stroke-width="5" opacity=".7"/>
    
    <!-- spinach can sheen/shade + lid rings + leaf veins (label untouched) -->
    
    
    
    <path d="M272 500 q6 8 2 14 M306 498 q4 9 0 16 M330 502 q-4 8-10 10" stroke="#0e4d22" stroke-width="2.6" opacity=".8"/>
    <!-- knuckle light + finger separation shadow -->
    
    
    <!-- pipe grain + shoe shine -->
    <path d="M398 328 q14 5 28 1 M398 358 q14 5 28 0" stroke="#7a4a00" stroke-width="3.4" opacity=".8"/>
    <path d="M120 822 q34-12 68-6 M392 816 q36-6 64 6" stroke="#e8b06a" stroke-width="6" opacity=".75"/>
    </g>'''
    return s

def detail_olive():
    strands=""
    s=f'''<g fill="none" stroke-linecap="round">
    {strands}
    
    <!-- face depth -->
    
    
    <path d="M292 208 Q268 222 250 240" stroke="#fff0d0" stroke-width="5" opacity=".8"/>
    <path d="M286 306 Q302 316 318 306 L316 336 Q302 346 288 336Z" fill="{CEL}" stroke="none" opacity=".38"/>
    <path d="M272 206 q16 8 30 2 M318 204 q12 6 24 0" stroke="#d98a9a" stroke-width="5" opacity=".65"/>
    <!-- red top folds, underbust cel, sleeve creases, arm rim -->
    <path d="M318 344 Q348 404 336 472 Q322 476 312 472 Q324 406 318 344Z" fill="#6e0812" stroke="none" opacity=".45"/>
    <path d="M272 392 q26 14 52 4 M274 434 q24 12 48 4 M286 362 q4 44 0 88" stroke="#8f0f1c" stroke-width="5" opacity=".8"/>
    <path d="M258 352 Q252 414 264 468" stroke="#ffb0a0" stroke-width="6" opacity=".7"/>
    
    <path d="M176 236 Q162 192 186 156 M432 430 Q430 372 398 326" stroke="#ffb0a0" stroke-width="5" opacity=".55"/>
    <!-- skirt fold bands: light left, cel right, hem shade -->
    <path d="M270 492 Q254 596 256 706 Q246 712 244 692 Q250 580 270 492Z" fill="#4a4e5a" stroke="none" opacity=".55"/>
    <path d="M320 492 Q346 590 350 714 Q362 716 364 696 Q356 580 330 488Z" fill="#000" stroke="none" opacity=".5"/>
    <path d="M288 500 q-8 100-4 208 M312 500 q10 100 8 208" stroke="#3a3d46" stroke-width="5" opacity=".9"/>
    <path d="M242 682 Q300 704 364 680 L366 704 Q300 728 240 704Z" fill="#000" stroke="none" opacity=".38"/>
    
    <!-- legs cel + shoe shine/sole -->
    <path d="M292 690 Q298 750 292 806 L284 808 Q282 748 282 692Z M330 692 Q344 748 356 800 L344 806 Q328 750 320 694Z" fill="{CEL}" stroke="none" opacity=".3"/>
    <path d="M180 826 q52-12 104-8 M268 846 q52-14 96-18" stroke="#9aa2b0" stroke-width="6" opacity=".8"/>
    <path d="M198 128 q10 18 8 38" stroke="#fff0d0" stroke-width="5" opacity=".8"/>
    </g>'''
    return s

def detail_mean():
    beard=""
    rnd=random.Random(5)
    for i in range(34):
        x=240+i*3.6; top=300+abs(i-16)*1.2; ln=30+rnd.random()*26-abs(i-16)*.7
        if 258<x<342: top=max(top,338); ln=min(ln,34)
        col="#33333c" if i%3 else "#4a3520"
        beard+=f'<path d="M{x:.0f} {top:.0f} q{rnd.uniform(-7,7):.0f} {ln*.55:.0f} {rnd.uniform(-9,9):.0f} {ln:.0f}" fill="none" stroke="{col}" stroke-width="3" opacity=".34" stroke-linecap="round"/>'
    hair=""
    s=f'''<g fill="none" stroke-linecap="round">
    {hair}{beard}
    
    
    <!-- face depth: brow shadow, cheek cel, nose, forehead crease, ears -->
    <path d="M252 210 L296 232 L296 244 Q270 234 254 224Z M348 210 L304 232 L304 244 Q330 234 346 224Z" fill="{CEL}" stroke="none" opacity=".34"/>
    <path d="M268 166 q32-10 64 0 M276 182 q24-7 48 0" stroke="#b96f3e" stroke-width="4" opacity=".75"/>
    <path d="M300 240 q14 20 10 34" stroke="#fff0d0" stroke-width="7" opacity=".8"/>
    <path d="M252 250 Q258 286 274 306 Q258 284 256 260Z M348 250 Q342 286 326 306 Q342 284 344 260Z" fill="{CEL}" stroke="none" opacity=".3"/>
    <path d="M238 222 q10 14 2 30 M362 222 q-10 14-2 30" stroke="#b96f3e" stroke-width="5" opacity=".8"/>
    <path d="M254 372 Q300 392 346 372 L368 354 Q300 384 232 354Z" fill="#000" stroke="none" opacity=".3"/>
    <!-- chest pec cel + shirt folds -->
    <path d="M150 402 Q220 438 296 428 M304 428 Q380 438 450 402" stroke="#000" stroke-width="9" opacity=".5"/>
    <path d="M164 372 q-16 84-8 162 M436 372 q16 84 8 162 M238 452 q-8 52-2 96 M364 452 q8 52 2 96" stroke="#333842" stroke-width="5" opacity=".35"/>
    <path d="M404 300 Q478 356 490 566 Q452 578 420 576 Q438 430 404 300Z" fill="#000" stroke="none" opacity=".42"/>
    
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
    <path d="M238 612 Q152 630 138 712 Q132 788 172 832 L254 832 Q248 756 288 698 L300 668 L314 700 Q354 758 348 832 L430 832 Q470 788 464 712 Q450 630 364 612Z" fill="#1673c8"/>
    <path d="M300 668 L300 612" fill="none" stroke-width="5"/>
    <path d="M168 800 Q210 818 254 802 L252 832 L176 832 Q166 816 168 800Z M350 802 Q394 818 436 800 L428 832 L352 832Z" fill="#0f5da6"/>
    <path d="M192 656 q-34 48-26 104 M410 656 q34 48 26 104 M252 706 q-18 52-14 96 M350 706 q18 52 14 96" fill="none" stroke="#0b4a86" stroke-width="6"/>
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
    # thin upper arms (sleeve -> skin -> elbow) vs ENORMOUS forearms: 3:1 contrast
    s+=f"""<g fill="none" stroke-linecap="round">
    <path d="M230 466 Q196 502 174 546 M370 466 Q404 502 426 546" stroke="{INK}" stroke-width="36"/>
    <path d="M230 466 Q196 502 174 546 M370 466 Q404 502 426 546" stroke="#f6b98a" stroke-width="23"/>
    <path d="M238 452 Q214 478 198 508 M362 452 Q386 478 402 508" stroke="{INK}" stroke-width="48"/>
    <path d="M238 452 Q214 478 198 508 M362 452 Q386 478 402 508" stroke="#15181d" stroke-width="35"/>
    
    </g>"""
    # forearms = horizontal tapered LOAF (approved ref): wide elbow end, sagging belly,
    # narrow wrist into hand. ~185 wide x ~122 tall, NOT discs. Anchor on outer third.
    s+=f"""<g {S(7)}>
    <path d="M244 576 C202 550 138 542 100 558 C64 574 50 614 74 644 C106 682 194 686 244 648 C256 624 256 600 244 576Z" fill="#f6b98a"/>
    <path d="M356 576 C398 550 462 542 500 558 C536 574 550 614 526 644 C494 682 406 686 356 648 C344 624 344 600 356 576Z" fill="#f6b98a"/>
    <path d="M84 640 C130 680 200 680 240 650 C190 696 112 688 84 640Z M516 640 C470 680 400 680 360 650 C410 696 488 688 516 640Z" fill="#d98a5a" stroke="none" opacity=".65"/>
    <path d="M96 578 C140 556 196 554 234 572 M504 578 C460 556 404 554 366 572" fill="none" stroke="#e8a878" stroke-width="5" opacity=".8"/>
    <path d="M84 590 q16 22 12 48 M516 590 q-16 22-12 48" fill="none" stroke="#b96f3e" stroke-width="5"/>
    <path d="M150 652 Q196 640 232 622 M450 652 Q404 640 368 622" fill="none" stroke="#b96f3e" stroke-width="4.5" opacity=".8"/>
    <path d="M226 572 q12 34 2 74 M374 572 q-12 34-2 74" fill="none" stroke="#b96f3e" stroke-width="4.5" opacity=".75"/>
    </g><g transform="rotate(-7 142 608)">{anchor(142,608,.5)}</g><g transform="rotate(7 458 608)">{anchor(458,608,.5)}</g>"""
    # palm heels BEHIND can, bridging wrist->can edge (contact, no floating fists)
    s+=f"""<g {S(6)} fill="#f2ac7c">
    <path d="M222 552 Q250 544 254 584 L254 632 Q250 666 224 660 Q202 640 204 604 Q206 570 222 552Z"/>
    <path d="M378 552 Q350 544 346 584 L346 632 Q350 666 376 660 Q398 640 396 604 Q394 570 378 552Z"/>
    </g>"""
    # spinach can squeezed between both hands, waist dented at grip, peeled lid hinged at rim
    s+=f"""<g {S(6)}>
    <path d="M238 508 L362 508 Q355 556 359 600 Q362 642 350 662 Q300 674 250 662 Q238 642 241 600 Q245 556 238 508Z" fill="#1e9e4a"/>
    <path d="M244 514 L356 514 L352 552 Q300 564 248 552Z" fill="#157a36"/>
    <ellipse cx="300" cy="510" rx="58" ry="16" fill="#d7dee2"/>
    <ellipse cx="300" cy="510" rx="46" ry="11" fill="#145c2a"/>
    <path d="M250 502 L224 480" stroke="#8a959c" stroke-width="8"/>
    <g transform="rotate(-38 208 458)"><ellipse cx="208" cy="458" rx="36" ry="27" fill="#d7dee2"/><ellipse cx="208" cy="458" rx="26" ry="18" fill="none" stroke="#8a959c" stroke-width="4"/><ellipse cx="208" cy="458" rx="14" ry="9" fill="none" stroke="#aab6bc" stroke-width="3.5"/><path d="M182 444 q26-10 52 0" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/></g>
    <path d="M254 512 Q262 488 286 492 Q296 478 314 488 Q338 484 346 512 Q300 526 254 512Z" fill="#145c2a"/>
    </g>"""
    for x,y,r in [(272,500,7),(292,494,8),(314,495,8),(332,502,6),(282,508,6),(304,506,7),(324,510,5)]:
        s+=f'<path d="M{x-r} {y} q{r} {-r-3} {2*r} 0 q{-r} {r} {-2*r} 0Z" fill="#35b558" stroke="#0e4d22" stroke-width="2.2"/>'
    s+=f"""<g fill="#2f9e4f"><circle cx="278" cy="496" r="3"/><circle cx="322" cy="497" r="3"/></g>
    <g font-family="Arial Black,Arial" font-weight="900" text-anchor="middle">
    <rect x="266" y="574" width="68" height="54" rx="8" fill="#fff3b0" {S(4)}/>
    <text x="300" y="598" font-size="9.5" fill="#145c2a">SPINACH</text>
    <text x="300" y="618" font-size="10.5" fill="#c81f2e">★ POWER ★</text></g>"""
    # GRIP (natural): two hands interleave, fingers taper + arc with can curvature,
    # lengths stagger (index longest, pinky shortest), knuckle creases, nails, thumbs on top front.
    grip=""
    fingers=[(-1,546,280,20),(-1,576,286,21),(-1,606,278,20),(-1,634,264,17),
             ( 1,560,320,20),( 1,590,314,21),( 1,618,324,20),( 1,644,336,17)]
    for side,yc,tip,th in fingers:
        base=300+side*80; h=th/2
        grip+=f'<path d="M{base} {yc+h+3} Q{(base+tip)/2} {yc+h+9} {tip+side*6} {yc+h-2}" fill="none" stroke="#0a3d1c" stroke-width="6" opacity=".35" stroke-linecap="round"/>'
        grip+=f'<path d="M{base} {yc-h} Q{(base+tip)/2} {yc-h-6} {tip} {yc-h+4} Q{tip-side*11} {yc} {tip} {yc+h-4} Q{(base+tip)/2} {yc+h+4} {base} {yc+h} Q{base+side*9} {yc} {base} {yc-h}Z" fill="#f6b98a" {S(5)}/>'
        for fx in (0.42,0.72):
            kx=base+(tip-base)*fx
            grip+=f'<path d="M{kx:.0f} {yc-h+3} q{side*4} {h-3} 0 {th-6}" fill="none" stroke="#b96f3e" stroke-width="3.2"/>'
        grip+=f'<ellipse cx="{tip+side*6}" cy="{yc}" rx="5.5" ry="6.5" fill="#ffe3c2" stroke="#b96f3e" stroke-width="2.4"/>'
        grip+=f'<path d="M{base-side*8} {yc-h+4} Q{(base+tip)/2} {yc-h-2} {tip+side*10} {yc-h+5}" fill="none" stroke="#fff0d0" stroke-width="3.4" opacity=".8" stroke-linecap="round"/>'
    for side in (-1,1):
        grip+=f'<path d="M{300+side*72} 548 Q{300+side*46} 520 {300+side*24} 522 Q{300+side*14} 532 {300+side*24} 542 Q{300+side*48} 556 {300+side*68} 560Z" fill="#f8c49b" {S(5)}/>'
        grip+=f'<ellipse cx="{300+side*26}" cy="531" rx="5.5" ry="6.5" fill="#ffe3c2" stroke="#b96f3e" stroke-width="2.4"/>'
        grip+=f'<path d="M{300+side*52} 530 q{side*5} 10 {side*2} 22" fill="none" stroke="#b96f3e" stroke-width="3.2"/>'
    s+=grip
    # neck + ONE integrated head/jaw: chin lobes + cleft notch part of head silhouette
    s+=f"""<g {S(7)}>
    <path d="M266 400 L266 452 Q300 468 336 452 L336 400Z" fill="#eaa271"/>
    <ellipse cx="214" cy="322" rx="17" ry="27" fill="#f6b98a"/><path d="M208 308 q13 12 2 28" fill="none" stroke="#b96f3e" stroke-width="4.5"/>
    <ellipse cx="386" cy="320" rx="15" ry="24" fill="#f6b98a"/>
    <path d="M214 282 Q210 196 300 188 Q390 196 386 282 Q384 340 362 384 Q357 422 335 445 Q317 461 300 446 Q283 461 265 445 Q243 422 238 384 Q216 340 214 282Z" fill="#f6b98a"/>
    <path d="M214 282 Q216 340 238 384 Q226 322 232 250 Q216 262 214 282Z" fill="#d98a5a" stroke="none" opacity=".55"/>
    <path d="M362 384 Q357 422 335 445 Q350 410 352 372Z" fill="#d98a5a" stroke="none" opacity=".5"/>
    </g>
    <path d="M222 282 q-4 14 2 26 M378 280 q4 12-1 24" fill="none" stroke="#c9c9c9" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>"""
    # white flat sailor cap (real Popeye), tilted, navy band stripe; bald under it
    s+=f"""<g transform="rotate(-4 300 214)" {S(7)}>
    <path d="M212 224 Q216 162 270 150 L334 150 Q388 162 392 224 Q300 198 212 224Z" fill="#fff6df"/>
    <path d="M334 150 Q388 162 392 224 Q366 214 342 208 Q352 176 334 150Z" fill="#e3d3ae" stroke="none"/>
    <path d="M198 224 Q300 196 402 224 Q406 250 366 254 Q300 232 234 254 Q194 250 198 224Z" fill="#f2e6c8"/>
    <path d="M206 232 Q300 206 394 232" fill="none" stroke="#14508c" stroke-width="7"/>
    <path d="M238 176 Q282 162 330 168" fill="none" stroke="#d8c49a" stroke-width="5"/></g>"""
    # face: squint > vs open eye, bulbous nose, grin, cleft groove
    s+=f"""<g fill="none" {S(6)}>
    <path d="M232 256 L284 270" stroke-width="11"/>
    <path d="M314 254 Q342 240 368 254" stroke-width="10"/>
    <path d="M234 290 L264 304 L236 320" stroke-width="8.5"/>
    <path d="M232 290 l-16-9 M234 324 l-16 9 M246 332 q16 10 32 3" stroke="#b96f3e" stroke-width="4"/>
    </g>
    <ellipse cx="342" cy="288" rx="18" ry="22" fill="#fff" {S(5)}/><circle cx="347" cy="292" r="7.5" fill="{INK}"/><circle cx="350" cy="288" r="2.5" fill="#fff"/>
    <path d="M324 276 q18-10 36 0" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M292 292 Q328 296 330 324 Q328 350 302 352 Q276 350 274 326 Q276 302 292 292Z" fill="#f8c49b" {S(6)}/>
    <path d="M296 342 q12 8 24-1" fill="none" stroke="#b96f3e" stroke-width="4"/>
    <path d="M246 362 Q300 398 354 360 Q351 402 300 409 Q249 402 246 362Z" fill="#fff" {S(6)}/>
    <path d="M273 381 v19 M300 387 v20 M327 380 v18 M250 371 Q300 397 350 369" fill="none" stroke="{INK}" stroke-width="3.5"/>
    
    <path d="M300 446 Q299 438 300 430" fill="none" stroke="{INK}" stroke-width="6.5" stroke-linecap="round"/>
    
    <g {S(5)}><path d="M338 372 L394 350 L402 366 L348 390Z" fill="#6e3d16"/>
    <path d="M390 314 L436 314 L428 372 Q412 386 396 370Z" fill="#c98a2e"/>
    <ellipse cx="413" cy="314" rx="23" ry="9" fill="#4a2c0e"/>
    <g fill="#8a5a00" stroke="none"><circle cx="402" cy="332" r="3.4"/><circle cx="414" cy="332" r="3.4"/><circle cx="426" cy="332" r="3.4"/><circle cx="404" cy="348" r="3.4"/><circle cx="416" cy="348" r="3.4"/><circle cx="426" cy="348" r="3.4"/><circle cx="408" cy="362" r="3.2"/><circle cx="420" cy="362" r="3.2"/></g></g>
    
    <path d="M326 384 Q344 394 362 386" fill="none" stroke="#b96f3e" stroke-width="5" stroke-linecap="round"/>
    <path d="M416 298 q-24-22 2-40 q28-17 13-42" fill="none" stroke="#ffffff" stroke-width="9" opacity=".85" stroke-linecap="round"/>
    <path d="M438 302 q-16-18 4-34" fill="none" stroke="#ffffff" stroke-width="6" opacity=".6" stroke-linecap="round"/>
    <text x="300" y="884" font-family="Arial Black,Arial" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">POPEYE</text>"""
    return inject(s,detail_popeye()+fg_props(0))+grain_finish()

# ---------------- OLIVE ----------------

def vibe_olive():
    """Swoon accents only. (Old vibe pass layered a SECOND huge hand + nose + mouth
    over the real ones -- that was the 'Olive hand large' defect. Removed.)"""
    return f"""<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M428 168 q9 -12 18 0 q9 -12 18 0 q1 15 -18 25 q-19 -10 -18 -25Z" fill="#ff6b9a" stroke="{INK}" stroke-width="3.6"/>
    <path d="M112 262 q7 -9 14 0 q7 -9 14 0 q1 12 -14 19 q-15 -7 -14 -19Z" fill="#ff8fb3" stroke="{INK}" stroke-width="3.4"/>
    <path d="M448 238 q6 -8 12 0 q6 -8 12 0 q1 10 -12 16 q-13 -6 -12 -16Z" fill="#ffb3c9" stroke="{INK}" stroke-width="3.2"/>
    </g>"""

def olive():
    s=bg(1)+backlight(300,440,196,388)+shadow(300,862,150,24)
    s+=bollard(72,756,.85)+rope_coil(520,856,.85)+crate(500,760,.8,-3)+barrel(84,648,.7)
    # noodle legs (very thin, crossed ankles) + huge heeled shoes (approved black)
    s+=f'''<g {S(6)}>
    <path d="M286 664 Q282 742 268 806 L284 810 Q294 748 300 690Z" fill="#f8cdb0"/>
    <path d="M318 664 Q334 736 350 800 L334 810 Q318 750 308 692Z" fill="#f2b98f"/>
    </g>'''
    s+=f'<path d="M264 788 L290 790 L288 810 L266 808Z M330 786 L356 782 L360 802 L336 808Z" fill="#fff6df" {S(4.5)}/>'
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
    <path d="M274 470 Q300 458 328 470 Q356 562 364 692 Q366 724 334 728 Q300 716 266 728 Q238 722 242 688 Q250 564 274 470Z" fill="#17181c"/>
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
    </g>'''
    # noodle arms: left waves high, right bends at elbow and swoons hand TO CHEEK (contact)
    s+=f"""<g fill="none" stroke-linecap="round">
    <path d="M268 348 Q196 320 178 238 Q162 192 188 154" stroke="{INK}" stroke-width="24"/>
    <path d="M268 348 Q196 320 178 238 Q162 192 188 154" stroke="#e01e2b" stroke-width="14"/>
    <path d="M336 356 Q406 386 426 448" stroke="{INK}" stroke-width="23"/>
    <path d="M336 356 Q406 386 426 448" stroke="#e01e2b" stroke-width="13"/>
    <path d="M426 448 Q424 378 382 324" stroke="{INK}" stroke-width="22"/>
    <path d="M426 448 Q424 378 382 324" stroke="#e01e2b" stroke-width="12.5"/>
    </g>
    
    <path d="M176 168 L198 150" stroke="{INK}" stroke-width="21" stroke-linecap="round"/>
    <path d="M176 168 L198 150" stroke="#fff6df" stroke-width="12" stroke-linecap="round"/>
    <path d="M392 340 L376 316" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M392 340 L376 316" stroke="#fff6df" stroke-width="11" stroke-linecap="round"/>"""
    # SWOON limp wrist: small hand flops over, slender fingers dangle down (hand ~38px, was ~90)
    s+=f"""<path d="M182 162 Q196 138 216 142 Q230 152 224 170 Q210 182 194 176 Q182 176 182 162Z" fill="#f8cdb0" {S(5)}/>
    <g fill="none" stroke-linecap="round">
    <path d="M196 172 Q192 192 184 204 M208 176 Q208 198 202 212 M219 172 Q224 192 220 206 M227 164 Q236 180 236 194" stroke="{INK}" stroke-width="12"/>
    <path d="M196 172 Q192 192 184 204 M208 176 Q208 198 202 212 M219 172 Q224 192 220 206 M227 164 Q236 180 236 194" stroke="#f8cdb0" stroke-width="6"/>
    <path d="M188 160 Q176 168 172 182" stroke="{INK}" stroke-width="11"/>
    <path d="M188 160 Q176 168 172 182" stroke="#f8cdb0" stroke-width="5.5"/>
    </g>
    <path d="M150 120 q-22-18-8-40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>"""
    # long thin neck; tight bun BEHIND head at back (drawn first, head occludes front of it)
    s+=f"""<g {S(6)}>
    <path d="M288 282 L286 336 Q302 348 318 336 L314 282Z" fill="#f2b98f"/>
    <circle cx="362" cy="188" r="27" fill="#111"/>
    <path d="M342 172 q20-12 38 0 M340 194 q22-10 44 0 M348 212 q16 6 30-2" fill="none" stroke="#3d3d46" stroke-width="3.4"/>
    <path d="M252 196 Q252 116 306 108 Q356 114 358 188 Q358 252 330 288 Q304 312 282 288 Q254 256 252 196Z" fill="#f8cdb0"/>
    <path d="M252 196 Q252 256 282 288 Q264 220 270 150 Q254 166 252 196Z" fill="#e8a878" stroke="none" opacity=".7"/>
    <ellipse cx="254" cy="230" rx="10" ry="16" fill="#f8cdb0"/>
    </g>
    
    <g {S(6)}>
    <path d="M250 190 Q246 106 308 102 Q362 106 360 182 Q348 138 316 130 Q282 124 264 146 Q254 162 250 190Z" fill="#111"/>
    <path d="M262 150 Q292 122 332 132 Q352 140 358 166 M270 136 Q306 114 340 128 M258 170 Q276 140 306 132" fill="none" stroke="#3d3d46" stroke-width="3.4"/>
    <path d="M348 150 Q362 162 366 178" fill="none" stroke="#3d3d46" stroke-width="3.6"/>
    <path d="M300 200 Q266 210 246 236 Q250 250 270 248 Q296 242 305 224 Q309 208 300 200Z" fill="#f8cdb0"/><circle cx="258" cy="242" r="2.8" fill="#b96f3e"/>
    </g>"""
    # swoon hand pressed to cheek/jaw: palm contact shadow, fingers up cheek, thumb at jaw
    s+=f"""<ellipse cx="352" cy="272" rx="17" ry="30" fill="#d98a5a" opacity=".45"/>
    <g fill="none" stroke-linecap="round">
    <path d="M354 284 Q346 266 338 254 M363 282 Q359 262 352 248 M372 284 Q372 264 366 252 M379 290 Q382 274 376 262" stroke="{INK}" stroke-width="12"/>
    <path d="M354 284 Q346 266 338 254 M363 282 Q359 262 352 248 M372 284 Q372 264 366 252 M379 290 Q382 274 376 262" stroke="#f8cdb0" stroke-width="6"/>
    </g>
    <path d="M346 276 Q366 264 380 278 Q386 302 368 314 Q350 312 345 294Z" fill="#f8cdb0" {S(5)}/>
    <path d="M348 306 Q332 300 326 286" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M348 306 Q332 300 326 286" fill="none" stroke="#f8cdb0" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M352 292 q12 8 24 2" fill="none" stroke="#d98a5a" stroke-width="3.6"/>
    """
    # face swoon: half-lid eyes lashes, small o mouth, cheek, brow
    s+=f'''<g fill="none" {S(5)}>
    <path d="M272 176 q14-12 30-4 M318 172 q14-10 28-2" stroke-width="6"/>
    <path d="M274 196 q14 14 28 2 M320 194 q12 12 24 2"/>
    <path d="M276 192 l-10-8 M322 190 l-8-10 M344 190 l10-8" stroke-width="3.5"/>
    </g>
    <path d="M280 204 l-5 7 M290 208 v8 M300 204 l5 7 M326 202 l-4 7 M334 205 v8 M342 201 l5 6" fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="286" cy="262" rx="13" ry="8" fill="#f49ac1" opacity=".75"/>
    <ellipse cx="306" cy="276" rx="13" ry="16" fill="#7a1f2b" {S(5)}/><ellipse cx="306" cy="282" rx="7" ry="6" fill="#e56b7f"/>

    <text x="300" y="892" font-family="Arial Black,Arial" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">OLIVE</text>'''
    return inject(s,detail_olive()+vibe_olive()+fg_props(1))+grain_finish()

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
    <path d="M-42 -104 L42 -104 L50 -52 L-50 -52Z" fill="#6e3d16"/>
    <path d="M-52 -58 L52 -58 Q72 10 54 62 Q0 84 -54 62 Q-72 8 -52 -58Z" fill="#8a4a1c"/>
    <ellipse cx="0" cy="34" rx="48" ry="34" fill="#5e3714"/>
    <path d="M-42 14 l14 12 l14-12 l14 12 l14-12 l14 12 M-46 38 l14 12 l14-12 l14 12 l14-12 l14 12 M-34 58 l12 10 l12-10 l12 10 l12-10" stroke="#2e1a08" stroke-width="6" fill="none"/>
    <path d="M-52 -58 Q0 -76 52 -58 L48 -28 Q0 -44 -48 -28Z" fill="#b06a2c"/>
    </g><path d="M350 700 L452 660 L472 706 L380 752 Q352 728 350 700Z" fill="#1d6fbc" {S(6)}/><path d="M364 714 L454 678" stroke="#0b3d6e" stroke-width="4"/>
    <g fill="#e8dcc8" opacity=".5"><ellipse cx="330" cy="852" rx="20" ry="8"/><ellipse cx="512" cy="848" rx="22" ry="9"/></g>
    <g stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"><path d="M330 826 q-30 10-52 2 M492 820 q30 8 52-4"/></g>'''
    # HUGE chest black shirt, neck wider than head, traps
    s+=f'''<g {S(7)}>
    <path d="M118 330 Q170 252 300 246 Q430 252 482 330 L496 570 Q300 606 104 570Z" fill="#14161a"/>
    <path d="M118 330 Q170 252 300 246 L300 590 Q200 592 104 570Z" fill="#1e2127" stroke="none"/>
    <path d="M170 400 Q300 440 430 400 M180 500 Q300 536 420 500" fill="none" stroke="#333842" stroke-width="7"/>
    <path d="M104 540 Q300 576 496 540 L496 578 Q300 612 104 578Z" fill="#2a1c0e"/>
    <rect x="268" y="548" width="64" height="38" rx="6" fill="#ffcf3f"/><rect x="286" y="557" width="28" height="20" fill="#8a5a00"/>
    </g>'''
    # massive arms + fists
    s+=f'''<g {S(7)}>
    <path d="M128 322 Q52 360 48 470 Q46 560 96 606 L168 560 Q140 470 168 392Z" fill="#f0a878"/>
    <path d="M472 322 Q548 360 552 470 Q554 560 504 606 L432 560 Q460 470 432 392Z" fill="#f0a878"/>
    <path d="M118 318 Q64 344 52 404 L142 436 Q156 372 176 340Z M482 318 Q536 344 548 404 L458 436 Q444 372 424 340Z" fill="#14161a"/>
    <path d="M70 500 Q110 560 160 552 Q104 586 72 540Z M530 500 Q490 560 440 552 Q496 586 528 540Z" fill="#c97e4e" stroke="none" opacity=".8"/>
    </g>'''
    s+=f'''<g {S(7)} fill="#f4b183">
    <path d="M62 584 Q40 650 92 676 Q152 696 178 644 Q192 592 140 574 Q92 560 62 584Z"/>
    <path d="M538 584 Q560 650 508 676 Q448 696 422 644 Q408 592 460 574 Q508 560 538 584Z"/>
    </g><g fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round">
    <path d="M84 592 q10-16 26-14 q14 0 16 14 M126 580 q14-12 28-6 q12 6 8 20 M448 580 q14-6 28 6 q14 4 24 14 M438 594 q-4-14 8-20"/>
    <path d="M96 596 q-6 36 4 64 M128 590 q-4 38 6 68 M158 596 q0 34 10 56 M504 596 q6 36-4 64 M472 590 q4 38-6 68 M442 596 q0 34-10 56"/>
    </g><g {S(5.5)} fill="#f8c49b">
    <path d="M160 612 Q192 624 188 652 Q182 678 152 672 Q136 644 160 612Z"/>
    <path d="M440 612 Q408 624 412 652 Q418 678 448 672 Q464 644 440 612Z"/></g>
    <path d="M82 640 q28 16 56 8 M462 648 q28 8 56-8 M96 584 q30-12 62-6 M442 578 q32-6 62 6" fill="none" stroke="#9a5a30" stroke-width="5"/>'''
    # BULL NECK wider than head: skin neck 198-402 (204px) vs head 244-356 (112px), beard 238-362
    s+=f"""<g {S(7)}>
    <path d="M182 378 L212 244 Q300 216 388 244 L418 378 Q300 404 182 378Z" fill="#eaa271"/>
    <path d="M212 244 L182 378 Q236 396 300 398 L300 228 Q244 230 212 244Z" fill="#d98a5a" stroke="none" opacity=".5"/><path d="M388 244 L418 378 Q372 394 330 398 Q392 330 388 244Z" fill="#c97e4e" stroke="none" opacity=".45"/>
    <path d="M222 286 Q206 330 192 368 M378 286 Q394 330 408 368" fill="none" stroke="#b96f3e" stroke-width="6"/>
    <path d="M244 234 Q244 142 300 136 Q356 142 356 234 Q356 292 330 316 Q300 332 270 316 Q244 292 244 234Z" fill="#f4b183"/>
    <ellipse cx="244" cy="238" rx="12" ry="22" fill="#f4b183"/><ellipse cx="356" cy="238" rx="12" ry="22" fill="#f4b183"/>
    <path d="M244 208 Q242 126 302 120 Q358 126 356 204 Q340 152 300 150 Q260 152 244 208Z" fill="#0d0d10"/>
    </g>"""
    s+=f'<path d="M172 388 L212 288 Q232 338 242 388Z M428 388 L388 288 Q368 338 358 388Z" fill="#14161a" {S(6)}/>'
    s+=f'<path d="M188 362 Q300 398 412 362 L428 406 Q300 442 172 406Z" fill="#0d0f12" {S(6)}/><path d="M210 380 Q300 408 390 380" fill="none" stroke="#333842" stroke-width="6"/>'
    beard="M232 224 Q218 308 238 368 L254 350 L268 382 L284 358 L300 386 L316 358 L332 382 L346 350 L362 368 Q382 308 368 224 Q358 280 332 300 Q300 314 268 300 Q242 280 232 224Z"
    s+=f'<path d="M232 224 Q218 320 244 392 Q300 408 356 392 Q382 320 368 224 Q358 280 332 300 Q300 314 268 300 Q242 280 232 224Z" fill="#0d0d10"/>'
    s+=f'<path d="{beard}" fill="#0d0d10" {S(6)}/>'
    for i,x in enumerate(range(244,364,12)):
        y=306+(16 if i%2 else 0)
        s+=f'<path d="M{x} {y} q6 26-2 48" fill="none" stroke="#2e2e36" stroke-width="3" stroke-linecap="round"/>'
    # crooked grin under beard + gold tooth, mustache lobes over top lip
    s+=f"""<path d="M264 300 Q300 288 336 300 Q334 332 300 338 Q266 332 264 300Z" fill="#fff" {S(6)}/>
    <path d="M282 298 v28 M300 296 v32 M318 298 v28 M268 314 Q300 306 332 314" fill="none" stroke="{INK}" stroke-width="3.5"/>
    <path d="M300 314 L318 312 L318 330 L300 332Z" fill="#ffcf3f" stroke="{INK}" stroke-width="3"/>
    <path d="M300 294 Q272 280 248 292 L258 302 L250 308 Q276 316 294 306 Q300 302 300 294 Q300 302 306 306 Q324 316 350 308 L342 302 L352 292 Q328 280 300 294Z" fill="#0d0d10" {S(4.5)}/>"""
    # dark-blue sailor cap on black hair (real Bluto), tilted
    s+=f"""<g transform="rotate(5 300 132)" {S(6)}>
    <path d="M244 140 Q250 100 300 94 L322 94 Q352 102 356 140 Q300 120 244 140Z" fill="#173f5f"/>
    <path d="M322 94 Q352 102 356 140 Q338 130 324 126 Q330 108 322 94Z" fill="#0f2c44" stroke="none"/>
    <path d="M236 140 Q300 118 364 140 Q366 162 334 164 Q300 148 266 164 Q234 162 236 140Z" fill="#1d527a"/></g>"""
    s+=f"""<g fill="none" {S(7)}><path d="M250 192 L294 218 M350 192 L306 218" stroke-width="13"/></g>
    <ellipse cx="272" cy="230" rx="15" ry="12" fill="#fff" {S(5)}/><ellipse cx="328" cy="230" rx="15" ry="12" fill="#fff" {S(5)}/>
    <path d="M257 224 Q272 216 287 224 M313 224 Q328 216 343 224" fill="none" stroke="{INK}" stroke-width="6"/>
    <circle cx="276" cy="233" r="6" fill="{INK}"/><circle cx="324" cy="233" r="6" fill="{INK}"/>
    <path d="M300 230 Q326 248 319 270 Q307 284 289 276 Q279 254 300 230Z" fill="#f8c49b" {S(6)}/>
    <path d="M196 150 q-24-28 0-52 M404 150 q24-28 0-52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>
    <text x="300" y="892" font-family="Arial Black,Arial" font-size="28" font-weight="900" text-anchor="middle" fill="#fff" stroke="{INK}" stroke-width="6" paint-order="stroke">MEAN MAN</text>"""
    return inject(s,detail_mean()+fg_props(2))+grain_finish()

for name,fn in [("popeye",popeye),("olive",olive),("mean-man",mean)]:
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{fn()}</svg>'
    open(os.path.join(OUT,name+".svg"),"w").write(svg)
    print(name,len(svg))
