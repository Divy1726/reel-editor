#!/usr/bin/env python3
import os
OUT=os.path.dirname(os.path.abspath(__file__))
O="#2b2118"  # outline
def S(w=5): return f'stroke="{O}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
SKIN="#ffd9b0"; SKIN_SH="#f2b183"; HAIR="#26221f"; HAIR_SH="#45403a"

def cloud(x,y,s=1):
    return f'''<g transform="translate({x},{y}) scale({s})"><path d="M-62 22 Q-76 -8 -44 -16 Q-40 -46 -8 -44 Q4 -70 34 -54 Q64 -58 68 -28 Q94 -20 86 8 Q80 24 52 22 L-40 22 Q-58 24 -62 22Z" fill="#ffffff" {S(4)}/><path d="M-34 8 Q10 20 54 6" fill="none" stroke="#bcd9ea" stroke-width="4"/></g>'''
def tree(x,y,s=1,c="#57b83e"):
    blobs="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{r*s}" fill="{c}" {S(4)}/>' for dx,dy,r in [(0,0,52),(-45,18,38),(45,16,40),(-22,-32,36),(26,-30,34)])
    hi="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{r*s}" fill="#7ed957" opacity=".8"/>' for dx,dy,r in [(-18,-14,16),(24,2,13),(-40,22,10)])
    return f'<path d="M{x-8*s} {y+130*s} L{x-4*s} {y+30*s} L{x+10*s} {y+30*s} L{x+14*s} {y+130*s} Z" fill="#8a5a33" {S(4)}/>{blobs}{hi}'
def pole(x,y,h=430):
    wires=f'''<path d="M{x} {y+18} Q300 {y-38} 620 {y+6}" fill="none" stroke="{O}" stroke-width="3"/>
    <path d="M{x} {y+44} Q260 {y+2} -20 {y+52}" fill="none" stroke="{O}" stroke-width="3"/>
    <path d="M{x} {y+70} Q380 {y+30} 620 {y+84}" fill="none" stroke="{O}" stroke-width="2.5"/>'''
    return f'''{wires}<rect x="{x-9}" y="{y}" width="18" height="{h}" rx="6" fill="#9a7b5a" {S(4)}/>
    <rect x="{x-52}" y="{y+22}" width="104" height="11" rx="4" fill="#7d6247" {S(3.5)}/>
    <rect x="{x-40}" y="{y+52}" width="80" height="10" rx="4" fill="#7d6247" {S(3.5)}/>
    <rect x="{x+12}" y="{y+78}" width="34" height="52" rx="6" fill="#b8c4c9" {S(3.5)}/>
    <path d="M{x-9} {y+150} h18 M{x-9} {y+260} h18" stroke="#6e563e" stroke-width="4"/>'''
def house(x,y,w,h,roof="#b5652f",wall="#ffe9c4"):
    tiles="".join(f'<path d="M{x+8+i*26} {y+6} l10 {34}" stroke="#8a451f" stroke-width="3" fill="none"/>' for i in range(int(w/26)))
    return f'''<rect x="{x}" y="{y+38}" width="{w}" height="{h}" fill="{wall}" {S(4.5)}/>
    <path d="M{x-16} {y+44} L{x+w/2} {y-34} L{x+w+16} {y+44} Z" fill="{roof}" {S(5)}/>{tiles}
    <rect x="{x+w*0.14}" y="{y+78}" width="{w*0.3}" height="{h*0.42}" fill="#a8d8ea" {S(4)}/>
    <path d="M{x+w*0.29} {y+78} v{h*0.42} M{x+w*0.14} {y+78+h*0.21} h{w*0.3}" stroke="{O}" stroke-width="3.5"/>
    <rect x="{x+w*0.6}" y="{y+72}" width="{w*0.26}" height="{h*0.72}" fill="#a06a3b" {S(4)}/>
    <circle cx="{x+w*0.8}" cy="{y+72+h*0.38}" r="5" fill="#ffd94d" {S(3)}/>'''
def bush(x,y,s=1):
    fl="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{6*s}" fill="{c}" {S(2.5)}/><circle cx="{x+dx*s}" cy="{y+dy*s}" r="{2.2*s}" fill="#fff3a0"/>' for dx,dy,c in [(-40,-8,"#ff7fae"),(-8,-26,"#ffb84d"),(28,-12,"#ff7fae"),(48,8,"#c99aff"),(-52,14,"#ffb84d"),(6,10,"#ff7fae")])
    return f'''<path d="M{x-70*s} {y+34*s} q{-24*s} {-44*s} {14*s} {-52*s} q{10*s} {-34*s} {48*s} {-30*s} q{34*s} {-22*s} {58*s} {6*s} q{36*s} {4*s} {30*s} {40*s} q{-4*s} {34*s} {-46*s} {36*s} Z" fill="#3f9e35" {S(4)}/>
    <path d="M{x-30*s} {y+22*s} q30*s -18*s {66*s} -4" fill="none" stroke="#2e7d27" stroke-width="5"/>{fl}'''
def vending(x,y,c="#e23b3b"):
    cans="".join(f'<rect x="{x+14+(i%4)*20}" y="{y+34+(i//4)*34}" width="13" height="24" rx="3" fill="{cc}" {S(2.5)}/>' for i,cc in enumerate(["#ffd94d","#4db6e2","#ff7fae","#7ed957","#ff8c42","#c99aff","#4db6e2","#ffd94d"]))
    return f'''<rect x="{x}" y="{y}" width="104" height="196" rx="10" fill="{c}" {S(5)}/>
    <rect x="{x+10}" y="{y+10}" width="84" height="18" rx="6" fill="#ffffff" {S(3)}/>
    <circle cx="{x+28}" cy="{y+19}" r="6" fill="{c}"/><path d="M{x+44} {y+19} h38" stroke="{O}" stroke-width="4"/>
    <rect x="{x+8}" y="{y+30}" width="88" height="76" fill="#cfeef7" {S(3.5)}/>{cans}
    <rect x="{x+12}" y="{y+122}" width="56" height="42" rx="6" fill="#5a2a2a" {S(3.5)}/>
    <rect x="{x+76}" y="{y+122}" width="18" height="30" rx="4" fill="#ffd94d" {S(3)}/>
    <path d="M{x+12} {y+182} h80" stroke="{O}" stroke-width="4"/>'''
def fence(x,y,n=7):
    p="".join(f'<path d="M{x+i*30} {y+86} v-70 l11 -14 l11 14 v70 Z" fill="#ffffff" {S(3.5)}/>' for i in range(n))
    return p+f'<path d="M{x-4} {y+34} h{n*30+6} M{x-4} {y+66} h{n*30+6}" stroke="{O}" stroke-width="4"/>'
def ground(road="#f2ddba",cross=False):
    g=f'''<rect x="0" y="742" width="600" height="158" fill="{road}"/>
    <path d="M0 742 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 800 H600 M0 856 H600" stroke="#d9bd8f" stroke-width="4"/>
    <path d="M90 742 L40 900 M300 742 L290 900 M510 742 L560 900" stroke="#d9bd8f" stroke-width="4"/>
    <ellipse cx="300" cy="852" rx="150" ry="24" fill="#000" opacity=".14"/>'''
    if cross:
        g+="".join(f'<path d="M{30+i*92} 884 l34 -52 h44 l-30 52 Z" fill="#ffffff" opacity=".85" {S(3)}/>' for i in range(6))
    return g
def sky(c1="#63c7f2"):
    return f'<rect width="600" height="900" fill="{c1}"/><rect y="560" width="600" height="190" fill="#a8e063" opacity=".55"/>'
def petals(n=8):
    pts=[(70,150),(150,90),(480,120),(540,220),(110,300),(520,330),(220,60),(400,80)]
    return "".join(f'<path d="M{x} {y} q14 -8 22 2 q-12 10 -22 -2Z" fill="#ffb7cd" {S(2.5)}/>' for x,y in pts[:n])
def sparkle(x,y,s=1,c="#ffd94d"):
    return f'<path d="M{x} {y-16*s} L{x+4*s} {y-4*s} L{x+16*s} {y} L{x+4*s} {y+4*s} L{x} {y+16*s} L{x-4*s} {y+4*s} L{x-16*s} {y} L{x-4*s} {y-4*s} Z" fill="{c}" {S(2.5)}/>'
def shoe(x,y,c,flip=1):
    return f'''<g transform="translate({x},{y}) scale({flip},1)">
    <path d="M-34 0 q-4 -26 22 -30 l34 -4 q30 2 34 20 q2 14 -16 14 Z" fill="{c}" {S(5)}/>
    <path d="M-34 0 h90" stroke="#fff" stroke-width="9"/><path d="M-34 2 h90" stroke="{O}" stroke-width="4"/>
    <path d="M-2 -28 q14 -8 26 0 M2 -18 q12 -7 24 -1" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="M30 -32 q22 4 26 18 l-20 2 q-2 -12 -6 -20Z" fill="#ffffff" {S(4)}/></g>'''
def sock(x,y,w=34,h=44):
    return f'<path d="M{x} {y} h{w} l3 {h} h{-w-4} Z" fill="#ffffff" {S(4.5)}/><path d="M{x+2} {y+9} h{w-2}" stroke="#f2a0b5" stroke-width="4"/>'
def fingers(x,y,ang=0,n=4,skin=SKIN):
    f="".join(f'<path d="M{i*13} 0 q3 20 -2 30" fill="none" stroke="{O}" stroke-width="4"/>' for i in range(n))
    return f'<g transform="translate({x},{y}) rotate({ang})"><path d="M-8 -6 q26 -12 46 0 l-2 34 q-22 10 -42 0 Z" fill="{skin}" {S(4.5)}/>{f}</g>'
def nameplate(t,c):
    return f'<g><rect x="196" y="18" width="208" height="46" rx="23" fill="#ffffff" {S(4.5)}/><circle cx="228" cy="41" r="11" fill="{c}" {S(3.5)}/><text x="312" y="52" font-family="Verdana,sans-serif" font-size="25" font-weight="bold" text-anchor="middle" fill="{O}">{t}</text></g>'

# ---------------- DEKISUGI ----------------
def dekisugi():
    bg=sky()+cloud(90,118,.9)+cloud(452,92,1.0)
    # classroom building left: rows of windows, clock, roof
    bg+=f'''<rect x="-10" y="300" width="238" height="330" fill="#fff3d6" {S(5)}/>
    <path d="M-24 306 L109 238 L242 306Z" fill="#4a7fb5" {S(5)}/>
    <circle cx="109" cy="330" r="24" fill="#ffffff" {S(4)}/><path d="M109 330 v-15 M109 330 l11 7" stroke="{O}" stroke-width="4"/>
    '''
    for r in range(3):
        for c in range(3):
            bg+=f'<rect x="{14+c*72}" y="{372+r*82}" width="54" height="58" fill="#a8d8ea" {S(4)}/><path d="M{41+c*72} {372+r*82} v58 M{14+c*72} {401+r*82} h54" stroke="{O}" stroke-width="3"/>'
    bg+=pole(548,110,500)
    bg+=f'''<g>{tree(66,470,.85)}
    <rect x="428" y="392" width="34" height="350" fill="#cbb59a" {S(4.5)}/>
    <rect x="420" y="368" width="50" height="34" rx="6" fill="#8a5a33" {S(4)}/>
    <rect x="434" y="430" width="22" height="120" fill="#fff8e6" {S(3.5)}/>
    <path d="M445 448 v84 M437 466 h16 M437 492 h16 M437 518 h16" stroke="{O}" stroke-width="4"/>
    <path d="M462 430 h138 M462 560 h138" stroke="{O}" stroke-width="7"/>
    {''.join(f'<path d="M{478+i*20} 430 v130" stroke="{O}" stroke-width="5"/>' for i in range(6))}
    </g>'''+bush(520,700,.9)+bush(70,712,.8)+petals(5)
    # legs / shoes (one foot forward)
    body=f'''
    <path d="M252 618 h42 l-4 168 h-36 Z" fill="{SKIN}" {S(5)}/>
    <path d="M312 618 h42 l16 168 h-38 Z" fill="{SKIN}" {S(5)}/>
    <path d="M290 640 l-2 146 h-16 l4 -146Z" fill="{SKIN_SH}" opacity=".55"/>
    {sock(252,772)}{sock(330,772)}
    {shoe(262,838,"#2e9be6",-1)}{shoe(352,842,"#2e9be6",1)}
    <!-- shorts -->
    <path d="M228 540 h148 l8 104 h-64 l-18 -52 l-16 52 h-62 Z" fill="#3d5a80" {S(5.5)}/>
    <path d="M228 540 h148 l2 26 h-152Z" fill="#2f4767"/>
    <path d="M244 578 q18 14 34 4 M362 578 q-18 14 -34 4" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- torso shirt -->
    <path d="M232 386 q68 -30 136 0 l14 164 q-82 22 -164 0 Z" fill="#8fd8f2" {S(5.5)}/>
    <path d="M340 378 q34 8 42 26 l12 146 q-26 8 -48 10 Z" fill="#63b8dd" opacity=".65"/>
    <path d="M272 366 l28 30 l28 -30 l16 22 l-44 34 l-44 -34 Z" fill="#c9f0fc" {S(4.5)}/>
    <path d="M300 422 v118" stroke="{O}" stroke-width="4"/>
    <circle cx="300" cy="446" r="5" fill="#fff" {S(3)}/><circle cx="300" cy="520" r="5" fill="#fff" {S(3)}/>
    <!-- shoulder caps + arms to book -->
    <path d="M238 382 q-44 6 -48 44 q22 20 52 8 l6 -38Z" fill="#8fd8f2" {S(5.5)}/>
    <path d="M362 382 q44 6 48 44 q-22 20 -52 8 l-6 -38Z" fill="#8fd8f2" {S(5.5)}/>
    <path d="M196 424 q-14 62 34 92 l44 22 l14 -34 l-48 -28 q-26 -20 -24 -52Z" fill="{SKIN}" {S(5)}/>
    <path d="M404 424 q16 58 -22 92 l-40 30 l-20 -30 l44 -34 q24 -22 20 -58Z" fill="{SKIN}" {S(5)}/>
    <!-- BOOK held to chest -->
    <g transform="rotate(-4 300 490)">
      <path d="M232 424 h128 l16 14 v128 h-128 Z" fill="#1d4e9e" {S(6)}/>
      <path d="M360 424 l16 14 v128 l-16 -12Z" fill="#fff3d0" {S(4.5)}/>
      <path d="M364 448 l8 6 M364 478 l8 6 M364 508 l8 6" stroke="#d9bd8f" stroke-width="4"/>
      <rect x="250" y="444" width="88" height="66" rx="8" fill="#ffffff" {S(4)}/>
      <text x="302" y="492" font-family="Verdana" font-size="36" font-weight="bold" text-anchor="middle" fill="#e23b3b">100</text>
      <path d="M252 528 h84 M252 544 h60" stroke="#bcd9ea" stroke-width="6"/>
      <path d="M232 424 h128 v18 h-128Z" fill="#2e6fd6"/>
    </g>
    {fingers(214,486,-84,4)}
    {fingers(318,548,8,4)}
    '''
    head=f'''
    <g transform="rotate(3 300 260)">
    <path d="M282 330 h36 l4 44 q-22 12 -44 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="206" cy="268" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="394" cy="268" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <path d="M300 158 q96 0 94 102 q-2 84 -94 88 q-92 -4 -94 -88 q-2 -102 94 -102Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M352 176 q44 30 42 92 q-2 58 -40 76 q26 -84 -2 -168Z" fill="{SKIN_SH}" opacity=".4"/>
    <!-- neat side-swept hair, pointed flick left -->
    <path d="M202 262 q-14 -66 30 -96 l-34 -30 q44 -6 70 18 q58 -30 104 6 q40 32 24 102 q-8 -44 -34 -58 q-70 -34 -128 -6 q-26 14 -32 64Z" fill="{HAIR}" {S(5.5)}/>
    <path d="M238 176 q60 -34 118 -8 M252 196 q52 -26 102 -8 M226 214 q34 -30 74 -34" fill="none" stroke="{HAIR_SH}" stroke-width="5"/>

    <!-- calm smart eyes, NO glasses -->
    <path d="M232 244 q24 -12 46 -2 M322 242 q22 -10 46 2" fill="none" stroke="{O}" stroke-width="5"/>
    <ellipse cx="256" cy="276" rx="20" ry="29" fill="#fff" {S(4)}/>
    <ellipse cx="344" cy="276" rx="20" ry="29" fill="#fff" {S(4)}/>
    <ellipse cx="258" cy="280" rx="8" ry="15" fill="{O}"/><ellipse cx="342" cy="280" rx="8" ry="15" fill="{O}"/>
    <circle cx="261" cy="273" r="3.5" fill="#fff"/><circle cx="345" cy="273" r="3.5" fill="#fff"/>
    <path d="M298 292 q8 10 0 16" fill="none" stroke="{O}" stroke-width="4"/>
    <path d="M272 322 q28 16 54 -2" fill="none" stroke="{O}" stroke-width="5"/>
    <path d="M228 308 q14 8 28 2 M344 310 q14 6 28 -2" stroke="#f49a8a" stroke-width="6" fill="none" opacity=".8"/>
    </g>{sparkle(168,150,1.1)}{sparkle(440,196,.8)}'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{bg}{ground()}{body}{head}{nameplate("DEKISUGI","#2e9be6")}</svg>'

# ---------------- SHIZUKA ----------------
def shizuka():
    bg=sky("#6fd0f5")+cloud(96,112,.95)+cloud(462,140,.85)+house(368,300,244,246,"#b5652f","#fff0dc")+house(-66,330,196,216,"#4a7fb5","#ffe9c4")+pole(84,104,486)
    bg+=tree(520,452,.8)+fence(372,640,7)+bush(96,700,1)+bush(500,724,.75)+petals(8)
    bg+=f'<g><rect x="36" y="560" width="52" height="44" rx="6" fill="#c96f4a" {S(4)}/><circle cx="52" cy="548" r="13" fill="#ff7fae" {S(3)}/><circle cx="74" cy="540" r="11" fill="#ffb84d" {S(3)}/></g>'
    # violin (behind bow, in front of dress left)
    violin=f'''
    <g transform="rotate(-38 210 392)">
      <path d="M205 322 q34 -6 38 26 q26 12 18 40 q22 26 2 56 q-16 30 -58 30 q-42 0 -58 -30 q-20 -30 2 -56 q-8 -28 18 -40 q4 -32 38 -26Z" fill="#b45f24" {S(5.5)}/>
      <path d="M205 336 q26 -4 30 20 q20 12 12 34 q18 22 0 44 q-14 22 -42 22 q-28 0 -42 -22 q-18 -22 0 -44 q-8 -22 12 -34 q4 -24 30 -20Z" fill="#d9822e"/>
      <path d="M168 398 q-8 22 4 38 M242 398 q8 22 -4 38" fill="none" stroke="{O}" stroke-width="5"/>
      <rect x="186" y="420" width="38" height="10" rx="3" fill="#7a3d14" {S(3)}/>
      <path d="M196 322 v118 M203 322 v118 M210 322 v118 M217 322 v118" stroke="#f7e7c3" stroke-width="2.2"/>
      <ellipse cx="205" cy="462" rx="24" ry="10" fill="#3a2417" {S(3.5)}/>
    </g>
    <!-- neck + scroll to upper-left -->
    <path d="M196 348 L112 286 l14 -18 l92 58Z" fill="#7a3d14" {S(4.5)}/>
    <path d="M188 340 L116 288 M196 350 L126 300" stroke="#f7e7c3" stroke-width="2.2"/>
    <circle cx="104" cy="272" r="17" fill="#b45f24" {S(4.5)}/>
    <path d="M104 272 m-9 0 a9 9 0 1 1 9 9 a5 5 0 1 0 -5 -5" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M122 282 l16 -14 M132 292 l16 -12" stroke="{O}" stroke-width="6"/>
    '''
    body=f'''
    <path d="M258 640 h36 l-2 140 h-32Z" fill="{SKIN}" {S(5)}/>
    <path d="M308 640 h36 l12 140 h-34Z" fill="{SKIN}" {S(5)}/>
    {sock(256,758,34,40)}{sock(320,758,34,40)}
    <g transform="translate(268,828)"><path d="M-36 8 q-6 -30 24 -34 l38 -2 q26 4 26 24 q0 14 -20 14Z" fill="#ff6f9c" {S(5)}/><path d="M-36 10 h88" stroke="#fff" stroke-width="8"/><rect x="-14" y="-30" width="52" height="13" rx="6" fill="#ff8fb2" {S(4)}/><rect x="8" y="-29" width="14" height="11" fill="#ffd94d" {S(3)}/></g>
    <g transform="translate(344,832)"><path d="M-36 8 q-6 -30 24 -34 l38 -2 q26 4 26 24 q0 14 -20 14Z" fill="#ff6f9c" {S(5)}/><path d="M-36 10 h88" stroke="#fff" stroke-width="8"/><rect x="-14" y="-30" width="52" height="13" rx="6" fill="#ff8fb2" {S(4)}/><rect x="8" y="-29" width="14" height="11" fill="#ffd94d" {S(3)}/></g>
    <!-- dress -->
    <path d="M240 384 q60 -26 120 0 l16 92 l44 168 q-120 34 -240 0 l44 -168Z" fill="#ff8fb2" {S(5.5)}/>
    <path d="M330 380 q30 6 40 26 l14 70 l40 162 q-30 10 -58 14 Z" fill="#ef6f97" opacity=".7"/>
    <path d="M184 618 q116 32 232 0 l8 30 q-124 36 -248 0Z" fill="#ffffff" {S(4.5)}/>
    <path d="M252 486 q-16 70 -30 128 M300 492 v132 M348 486 q16 70 30 128" fill="none" stroke="#e55d8c" stroke-width="4"/>
    <path d="M238 476 q62 18 124 0 l4 22 q-66 18 -132 0Z" fill="#ef6f97" {S(4)}/>
    <!-- puff shoulder caps -->
    <circle cx="232" cy="404" r="34" fill="#ffa9c2" {S(5.5)}/>
    <circle cx="368" cy="404" r="34" fill="#ffa9c2" {S(5.5)}/>
    <path d="M210 428 q22 12 44 0 M346 428 q22 12 44 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- left arm up to violin neck -->
    <path d="M222 424 q-52 -30 -62 -86 l30 -12 q14 44 52 62Z" fill="{SKIN}" {S(5)}/>
    <!-- right arm out holding bow -->
    <path d="M378 424 q58 6 84 -34 l26 20 q-34 56 -96 52Z" fill="{SKIN}" {S(5)}/>
    {violin}
    <!-- bow across strings -->
    <path d="M138 528 L452 322" stroke="#4a2a0e" stroke-width="8"/>
    <path d="M150 540 L456 338" stroke="#fff6e0" stroke-width="4"/>
    <rect x="430" y="344" width="30" height="14" rx="5" transform="rotate(-19 445 351)" fill="{O}"/>
    {fingers(150,300,38,4)}
    {fingers(438,362,-30,4)}
    <!-- collar + bow (over dress, under chin) -->
    <path d="M258 366 q42 30 84 0 l10 30 q-52 34 -104 0Z" fill="#ffffff" {S(4.5)}/>
    <g><path d="M300 410 l-38 -20 q-14 22 0 40Z M300 410 l38 -20 q14 22 0 40Z" fill="#ffffff" {S(4.5)}/>
    <circle cx="300" cy="410" r="11" fill="#ffe3ee" {S(4)}/>
    <path d="M292 420 l-8 30 l16 -8 l8 14 l6 -34" fill="#ffffff" {S(4)}/></g>
    '''
    notes=f'''<g fill="{O}" font-family="Verdana" font-weight="bold">
    <text x="452" y="270" font-size="52">♪</text><text x="500" y="340" font-size="40" fill="#e55d8c">♫</text>
    <text x="96" y="196" font-size="42" fill="#e55d8c">♪</text></g>{sparkle(470,210,.9,"#ff8fb2")}'''
    head=f'''
    <!-- pigtails behind head -->
    <path d="M214 232 q-58 10 -54 74 q2 52 40 78 q30 -52 28 -112Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M386 232 q58 10 54 74 q-2 52 -40 78 q-30 -52 -28 -112Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M188 262 q-14 52 8 96 M412 262 q14 52 -8 96" fill="none" stroke="#8a5a33" stroke-width="5"/>
    <path d="M282 330 h36 l4 42 q-22 12 -44 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="208" cy="270" rx="16" ry="23" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="392" cy="270" rx="16" ry="23" fill="{SKIN}" {S(4.5)}/>
    <path d="M300 156 q94 0 92 100 q-2 84 -92 88 q-90 -4 -92 -88 q-2 -100 92 -100Z" fill="{SKIN}" {S(5.5)}/>
    <!-- hair cap + scalloped bangs -->
    <path d="M204 268 q-10 -104 96 -112 q106 8 96 112 q-4 -52 -34 -66 q6 22 -6 30 q-16 -30 -56 -30 q-40 0 -56 30 q-12 -8 -6 -30 q-30 14 -34 66Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M244 182 q56 -26 112 0 M262 168 q38 -14 76 0" fill="none" stroke="#8a5a33" stroke-width="5"/>
    <!-- pink bows at pigtail ties -->
    <g><path d="M212 226 l-40 -22 q-12 26 4 44Z M212 226 l34 -30 q18 22 4 44Z" fill="#ff5d8f" {S(4.5)}/><circle cx="212" cy="226" r="11" fill="#ff8fb2" {S(4)}/></g>
    <g><path d="M388 226 l40 -22 q12 26 -4 44Z M388 226 l-34 -30 q-18 22 -4 44Z" fill="#ff5d8f" {S(4.5)}/><circle cx="388" cy="226" r="11" fill="#ff8fb2" {S(4)}/></g>
    <!-- sparkle eyes + lashes -->
    <path d="M230 248 q24 -12 48 -2 M322 246 q24 -10 48 2" fill="none" stroke="{O}" stroke-width="5"/>
    <ellipse cx="254" cy="280" rx="19" ry="28" fill="#fff" {S(4)}/>
    <ellipse cx="346" cy="280" rx="19" ry="28" fill="#fff" {S(4)}/>
    <ellipse cx="254" cy="284" rx="11" ry="19" fill="#5a3418"/><ellipse cx="346" cy="284" rx="11" ry="19" fill="#5a3418"/>
    <ellipse cx="254" cy="288" rx="5.5" ry="10" fill="{O}"/><ellipse cx="346" cy="288" rx="5.5" ry="10" fill="{O}"/>
    <circle cx="249" cy="274" r="5" fill="#fff"/><circle cx="341" cy="274" r="5" fill="#fff"/>
    <circle cx="260" cy="296" r="3" fill="#fff"/><circle cx="352" cy="296" r="3" fill="#fff"/>
    <path d="M236 258 l-14 -10 M366 258 l14 -10 M240 268 l-16 -4 M362 268 l16 -4" stroke="{O}" stroke-width="5"/>
    <path d="M298 296 q7 9 0 14" fill="none" stroke="{O}" stroke-width="4"/>
    <path d="M278 320 q22 20 44 0 q-4 24 -22 24 q-18 0 -22 -24Z" fill="#a63a4a" {S(4)}/>
    <path d="M288 336 q12 8 24 0 q-4 9 -12 9 q-8 0 -12 -9Z" fill="#ff8fa3"/>
    <ellipse cx="232" cy="312" rx="17" ry="9" fill="#f49a8a" opacity=".85"/>
    <ellipse cx="368" cy="312" rx="17" ry="9" fill="#f49a8a" opacity=".85"/>
    '''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{bg}{ground("#f6e3c2")}{body}{head}{notes}{nameplate("SHIZUKA","#ff5d8f")}</svg>'

# ---------------- NOBITA ----------------
def nobita():
    bg=f'''<rect width="600" height="900" fill="#ffe9c9"/>
    <rect width="600" height="120" fill="#f7d9a8"/><path d="M0 120 H600" stroke="{O}" stroke-width="5"/>
    <!-- window with curtains + street view -->
    <rect x="392" y="140" width="176" height="216" fill="#8fd8f2" {S(5)}/>
    <path d="M480 140 v216 M392 248 h176" stroke="{O}" stroke-width="4"/>
    <path d="M392 330 l50 -34 l44 26 l40 -30 l42 38 v26 h-176Z" fill="#57b83e" {S(3.5)}/>
    <circle cx="528" cy="182" r="22" fill="#ffd94d" {S(3.5)}/>
    <path d="M392 140 h44 q-8 110 6 216 h-50Z" fill="#7ec8e3" {S(4)}/>
    <path d="M568 140 h-44 q8 110 -6 216 h50Z" fill="#7ec8e3" {S(4)}/>
    <!-- wall clock + calendar -->
    <circle cx="96" cy="196" r="42" fill="#ffffff" {S(5)}/><path d="M96 196 v-26 M96 196 l18 10" stroke="{O}" stroke-width="5"/>
    <rect x="168" y="152" width="74" height="92" fill="#ffffff" {S(4)}/><rect x="168" y="152" width="74" height="24" fill="#e23b3b" {S(3.5)}/>
    <path d="M180 192 h50 M180 210 h50 M180 228 h34" stroke="#b8c4c9" stroke-width="5"/>
    <!-- bookshelf left -->
    <rect x="18" y="300" width="118" height="300" fill="#a06a3b" {S(5)}/>
    <path d="M18 398 h118 M18 498 h118" stroke="{O}" stroke-width="5"/>
    '''
    for i,c in enumerate(["#e23b3b","#2e9be6","#ffd21f","#57b83e","#ff8fb2","#8a5a8e"]):
        bg+=f'<rect x="{28+i*17}" y="322" width="14" height="70" fill="{c}" {S(2.5)}/>'
    for i,c in enumerate(["#2e9be6","#ff8c42","#57b83e","#e23b3b"]):
        bg+=f'<rect x="{30+i*20}" y="424" width="16" height="68" fill="{c}" {S(2.5)}/>'
    bg+=f'''<circle cx="76" cy="548" r="30" fill="#ffd94d" {S(4)}/><path d="M76 518 v-14 M58 532 q18 -12 36 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- study desk right: lamp, books, paper, chair -->
    <rect x="420" y="560" width="168" height="22" fill="#a06a3b" {S(4.5)}/>
    <path d="M436 582 v150 M572 582 v150" stroke="{O}" stroke-width="10"/>
    <rect x="448" y="590" width="112" height="52" fill="#c98d54" {S(4)}/><circle cx="504" cy="616" r="6" fill="#ffd94d" {S(3)}/>
    <path d="M540 560 l-8 -64" stroke="{O}" stroke-width="7"/>
    <path d="M500 500 l64 -18 l10 34 l-64 16Z" fill="#57b83e" {S(4.5)}/><circle cx="532" cy="522" r="9" fill="#fff3a0"/>
    <rect x="438" y="528" width="66" height="30" fill="#ffffff" {S(3.5)}/><path d="M448 540 h46 M448 550 h34" stroke="#b8c4c9" stroke-width="4"/>
    <rect x="452" y="506" width="52" height="20" fill="#e23b3b" {S(3.5)}/>
    <!-- futon left foreground -->
    <path d="M4 686 q118 -40 216 0 l8 76 q-114 30 -224 0Z" fill="#7ec8e3" {S(5)}/>
    <path d="M8 724 q102 -26 200 0" fill="none" stroke="#4a9ec4" stroke-width="6"/>
    <rect x="26" y="646" width="104" height="50" rx="20" fill="#ffffff" {S(4.5)}/>
    <!-- tatami floor -->
    <rect y="742" width="600" height="158" fill="#d9c98a"/>
    <path d="M0 742 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 800 H600 M0 856 H600 M150 742 V900 M450 742 V900" stroke="#b3a05e" stroke-width="5"/>
    <ellipse cx="300" cy="852" rx="150" ry="24" fill="#000" opacity=".14"/>'''
    body=f'''
    <!-- knock-kneed legs -->
    <path d="M252 612 h40 l14 158 h-36Z" fill="{SKIN}" {S(5)}/>
    <path d="M312 612 h40 l-12 158 h-36Z" fill="{SKIN}" {S(5)}/>
    {sock(268,756)}{sock(300,756)}
    {shoe(262,836,"#e23b3b",-1)}{shoe(338,836,"#e23b3b",1)}
    <!-- shorts -->
    <path d="M224 532 h152 l10 102 h-66 l-20 -50 l-18 50 h-64Z" fill="#274b9f" {S(5.5)}/>
    <path d="M224 532 h152 l2 24 h-156Z" fill="#1d3a7d"/>
    <path d="M240 570 q18 14 34 4 M364 570 q-18 14 -34 4" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- hunched yellow polo, drooped shoulders -->
    <path d="M226 402 q74 -34 148 0 q22 70 12 148 q-86 20 -172 0 q-10 -78 12 -148Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M336 392 q36 12 44 44 q10 56 4 112 q-26 8 -50 10Z" fill="#f0b90b" opacity=".7"/>
    <path d="M268 378 l32 32 l32 -32 l18 24 l-50 36 l-50 -36Z" fill="#ffffff" {S(4.5)}/>
    <path d="M300 438 v64" stroke="{O}" stroke-width="4"/>
    <circle cx="300" cy="456" r="5" fill="#fff" {S(3)}/><circle cx="300" cy="482" r="5" fill="#fff" {S(3)}/>
    <path d="M252 520 q48 14 96 0" fill="none" stroke="#d99a06" stroke-width="5"/>
    <!-- drooped shoulder caps + limp arms -->
    <path d="M232 398 q-46 2 -54 40 q20 24 54 14 l8 -34Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M368 398 q46 2 54 40 q-20 24 -54 14 l-8 -34Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M186 436 q-16 84 10 138 l34 -8 q-20 -64 -12 -122Z" fill="{SKIN}" {S(5)}/>
    <path d="M414 436 q16 84 -10 138 l-34 -8 q20 -64 12 -122Z" fill="{SKIN}" {S(5)}/>
    {fingers(196,572,14,4)}
    {fingers(368,572,-14,4)}
    '''
    tears=f'''<g fill="#5ec8f2" {S(3.5)}>
    <path d="M168 300 q-26 26 -14 44 q16 10 28 -8 q6 -20 -14 -36Z"/>
    <path d="M432 300 q26 26 14 44 q-16 10 -28 -8 q-6 -20 14 -36Z"/>
    <path d="M196 356 q-14 20 -4 32 q14 6 20 -10 q2 -14 -16 -22Z"/>
    <path d="M404 356 q14 20 4 32 q-14 6 -20 -10 q-2 -14 16 -22Z"/></g>
    <path d="M238 330 q-4 30 4 48 M362 330 q4 30 -4 48" fill="none" stroke="#5ec8f2" stroke-width="7"/>'''
    head=f'''
    <g transform="rotate(-2 300 280)">
    <path d="M282 348 h36 l4 40 q-22 12 -44 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="202" cy="286" rx="18" ry="25" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="398" cy="286" rx="18" ry="25" fill="{SKIN}" {S(4.5)}/>
    <path d="M300 172 q98 0 96 104 q-2 88 -96 92 q-94 -4 -96 -92 q-2 -104 96 -104Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M356 192 q42 32 40 92 q-2 60 -42 80 q28 -88 2 -172Z" fill="{SKIN_SH}" opacity=".4"/>
    <!-- straight bangs + spikes -->
    <path d="M200 282 q-12 -92 58 -116 l-10 -22 q26 4 40 20 q14 -22 40 -24 q-4 16 6 26 q16 -14 38 -12 l-12 24 q44 26 40 104 q-6 -34 -20 -44 l-160 0 q-14 10 -20 44Z" fill="{HAIR}" {S(5.5)}/>
    <path d="M222 238 h156 M240 210 q60 -22 120 0" fill="none" stroke="{HAIR_SH}" stroke-width="5"/>

    <!-- worried brows above glasses line -->
    <path d="M222 252 q26 -18 52 -6 M326 246 q26 -12 52 6" fill="none" stroke="{O}" stroke-width="6"/>
    <!-- eyes inside -->
    <ellipse cx="248" cy="292" rx="13" ry="19" fill="#fff"/>
    <ellipse cx="352" cy="292" rx="13" ry="19" fill="#fff"/>
    <ellipse cx="242" cy="284" rx="6.5" ry="11" fill="{O}"/><ellipse cx="346" cy="284" rx="6.5" ry="11" fill="{O}"/>
    <circle cx="244" cy="279" r="2.8" fill="#fff"/><circle cx="348" cy="279" r="2.8" fill="#fff"/>
    <path d="M228 316 q20 12 40 0 M332 316 q20 12 40 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- HUGE round glasses dominating face -->
    <circle cx="248" cy="290" r="60" fill="#ffffff" opacity=".16"/>
    <circle cx="352" cy="290" r="60" fill="#ffffff" opacity=".16"/>
    <circle cx="248" cy="290" r="60" fill="none" stroke="{O}" stroke-width="8"/>
    <circle cx="352" cy="290" r="60" fill="none" stroke="{O}" stroke-width="8"/>
    <path d="M306 282 q-6 -8 -12 0" fill="none" stroke="{O}" stroke-width="7"/>
    <path d="M188 282 L206 278 M412 282 L394 278" stroke="{O}" stroke-width="7"/>
    <path d="M216 252 q-16 22 -12 48 M388 252 q16 22 12 48" fill="none" stroke="#ffffff" stroke-width="7" opacity=".65"/>
    <path d="M298 322 q8 9 1 15" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- wavy cry mouth -->
    <path d="M262 352 q12 -12 24 0 q12 12 24 0 q12 -12 24 0 q-2 30 -36 32 q-34 -2 -36 -32Z" fill="#a63a4a" {S(4.5)}/>
    <path d="M280 374 q20 10 40 0 q-6 12 -20 12 q-14 0 -20 -12Z" fill="#ff8fa3"/>
    <ellipse cx="228" cy="342" rx="16" ry="8" fill="#f49a8a" opacity=".8"/>
    <ellipse cx="372" cy="342" rx="16" ry="8" fill="#f49a8a" opacity=".8"/>
    </g>{tears}'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{bg}{body}{head}{nameplate("NOBITA","#ffd21f")}</svg>'

for name,fn in [("dekisugi",dekisugi),("shizuka",shizuka),("nobita",nobita)]:
    open(os.path.join(OUT,name+".svg"),"w").write(fn())
    print(name,"ok")
