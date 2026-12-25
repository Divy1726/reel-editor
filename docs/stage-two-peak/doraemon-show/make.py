#!/usr/bin/env python3
import os
OUT=os.path.dirname(os.path.abspath(__file__))
O="#2b2118"  # outline
def S(w=5): return f'stroke="{O}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
SKIN="#ffd9b0"; SKIN_SH="#f2b183"; HAIR="#26221f"; HAIR_SH="#45403a"

def cloud(x,y,s=1):
    return f'''<g transform="translate({x},{y}) scale({s})"><path d="M-62 22 Q-76 -8 -44 -16 Q-40 -46 -8 -44 Q4 -70 34 -54 Q64 -58 68 -28 Q94 -20 86 8 Q80 24 52 22 L-40 22 Q-58 24 -62 22Z" fill="#ffffff" {S(4)}/><path d="M-58 14 Q0 34 58 12 Q40 26 -6 26 Q-46 26 -58 14Z" fill="#cfe6f2" opacity=".85"/><path d="M-34 8 Q10 20 54 6" fill="none" stroke="#9fc6dd" stroke-width="4"/><path d="M-20 -34 Q8 -46 34 -36" fill="none" stroke="#ffffff" stroke-width="6" opacity=".9"/></g>'''
def tree(x,y,s=1,c="#57b83e"):
    blobs="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{r*s}" fill="{c}" {S(4)}/>' for dx,dy,r in [(0,0,52),(-45,18,38),(45,16,40),(-22,-32,36),(26,-30,34)])
    hi="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{r*s}" fill="#7ed957" opacity=".8"/>' for dx,dy,r in [(-18,-14,16),(24,2,13),(-40,22,10)])
    sh="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{r*s}" fill="#2e7d27" opacity=".5"/>' for dx,dy,r in [(34,34,30),(-6,44,32),(52,2,24)])
    return f'<path d="M{x-8*s} {y+130*s} L{x-4*s} {y+30*s} L{x+10*s} {y+30*s} L{x+14*s} {y+130*s} Z" fill="#8a5a33" {S(4)}/><path d="M{x+2*s} {y+44*s} v{76*s} M{x-2*s} {y+70*s} v{50*s}" stroke="#6e4525" stroke-width="{3.5*s}"/>{blobs}{sh}{hi}'
def pole(x,y,h=430):
    wires=f'''<path d="M{x} {y+18} Q300 {y-38} 620 {y+6}" fill="none" stroke="{O}" stroke-width="3"/>
    <path d="M{x} {y+44} Q260 {y+2} -20 {y+52}" fill="none" stroke="{O}" stroke-width="3"/>
    <path d="M{x} {y+70} Q380 {y+30} 620 {y+84}" fill="none" stroke="{O}" stroke-width="2.5"/>'''
    return f'''{wires}<rect x="{x-9}" y="{y}" width="18" height="{h}" rx="6" fill="#9a7b5a" {S(4)}/>
    <rect x="{x-52}" y="{y+22}" width="104" height="11" rx="4" fill="#7d6247" {S(3.5)}/>
    <rect x="{x-40}" y="{y+52}" width="80" height="10" rx="4" fill="#7d6247" {S(3.5)}/>
    <rect x="{x+12}" y="{y+78}" width="34" height="52" rx="6" fill="#b8c4c9" {S(3.5)}/>
    <path d="M{x-9} {y+150} h18 M{x-9} {y+260} h18" stroke="#6e563e" stroke-width="4"/>
    <rect x="{x-9}" y="{y}" width="6" height="{h}" fill="#c9a87c" opacity=".8"/><rect x="{x+4}" y="{y}" width="5" height="{h}" fill="#6e563e" opacity=".55"/>
    <circle cx="{x-40}" cy="{y+16}" r="6" fill="#e8f4f8" {S(2.5)}/><circle cx="{x+40}" cy="{y+16}" r="6" fill="#e8f4f8" {S(2.5)}/><circle cx="{x}" cy="{y+12}" r="6" fill="#e8f4f8" {S(2.5)}/>'''
def house(x,y,w,h,roof="#b5652f",wall="#ffe9c4"):
    tiles="".join(f'<path d="M{x+8+i*26} {y+6} l10 {34}" stroke="#8a451f" stroke-width="3" fill="none"/>' for i in range(int(w/26)))
    return f'''<rect x="{x}" y="{y+38}" width="{w}" height="{h}" fill="{wall}" {S(4.5)}/>
    <path d="M{x-16} {y+44} L{x+w/2} {y-34} L{x+w+16} {y+44} Z" fill="{roof}" {S(5)}/>{tiles}
    <rect x="{x+w*0.14}" y="{y+78}" width="{w*0.3}" height="{h*0.42}" fill="#a8d8ea" {S(4)}/>
    <path d="M{x+w*0.29} {y+78} v{h*0.42} M{x+w*0.14} {y+78+h*0.21} h{w*0.3}" stroke="{O}" stroke-width="3.5"/>
    <rect x="{x+w*0.6}" y="{y+72}" width="{w*0.26}" height="{h*0.72}" fill="#a06a3b" {S(4)}/>
    <circle cx="{x+w*0.8}" cy="{y+72+h*0.38}" r="5" fill="#ffd94d" {S(3)}/>
    <rect x="{x+w*0.82}" y="{y+38}" width="{w*0.18}" height="{h}" fill="#d9b978" opacity=".45"/>
    <path d="M{x-16} {y+44} L{x+w/2} {y-34} L{x+w+16} {y+44} L{x+w-6} {y+44} L{x+w/2} {y-14} L{x+6} {y+44}Z" fill="url(#roofTiles)"/>
    <rect x="{x-16}" y="{y+44}" width="{w+32}" height="12" fill="#5a3a14" opacity=".28"/>
    <path d="M{x+w*0.17} {y+78+h*0.4} L{x+w*0.32} {y+82} h12 L{x+w*0.29} {y+78+h*0.4}Z" fill="#ffffff" opacity=".4"/>
    <path d="M{x+w*0.64} {y+84} h{w*0.18} v{h*0.26} h{-w*0.18}Z M{x+w*0.64} {y+92+h*0.3} h{w*0.18} v{h*0.26} h{-w*0.18}Z" fill="none" stroke="#7a4a22" stroke-width="3.5"/>
    <rect x="{x+w*0.56}" y="{y+66+h*0.72}" width="{w*0.34}" height="12" fill="#b8a888" {S(3)}/>'''
def bush(x,y,s=1):
    fl="".join(f'<circle cx="{x+dx*s}" cy="{y+dy*s}" r="{6*s}" fill="{c}" {S(2.5)}/><circle cx="{x+dx*s}" cy="{y+dy*s}" r="{2.2*s}" fill="#fff3a0"/>' for dx,dy,c in [(-40,-8,"#ff7fae"),(-8,-26,"#ffb84d"),(28,-12,"#ff7fae"),(48,8,"#c99aff"),(-52,14,"#ffb84d"),(6,10,"#ff7fae")])
    return f'''<path d="M{x-70*s} {y+34*s} q{-24*s} {-44*s} {14*s} {-52*s} q{10*s} {-34*s} {48*s} {-30*s} q{34*s} {-22*s} {58*s} {6*s} q{36*s} {4*s} {30*s} {40*s} q{-4*s} {34*s} {-46*s} {36*s} Z" fill="#3f9e35" {S(4)}/>
    <path d="M{x-30*s} {y+22*s} q30*s -18*s {66*s} -4" fill="none" stroke="#2e7d27" stroke-width="5"/>
    <path d="M{x-58*s} {y+26*s} q58*s 22*s {116*s} 0 q-10*s 22*s -58*s 24*s q-48*s -2*s -58*s -24Z" fill="#2e7d27" opacity=".55"/>
    <path d="M{x-44*s} {y-18*s} q10*s -8*s 20*s -2 M{x+6*s} {y-30*s} q12*s -6*s 22*s 2 M{x+34*s} {y-2*s} q12*s -4*s 20*s 4" fill="none" stroke="#7ed957" stroke-width="{4*s}"/>'''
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
    sh="".join(f'<path d="M{x+7+i*30} {y+90} v-70 l11 -14 l11 14 v70 Z" fill="#3d5a4a" opacity=".28"/>' for i in range(n))
    return sh+p+f'<path d="M{x-4} {y+34} h{n*30+6} M{x-4} {y+66} h{n*30+6}" stroke="{O}" stroke-width="4"/>'
def ground(road="#f2ddba",cross=False):
    g=f'''<rect x="0" y="742" width="600" height="158" fill="url(#groundG)"/>
    <path d="M90 742 L40 900 L290 900 L300 742Z M510 742 L560 900 L600 900 L600 742Z" fill="#c9a86a" opacity=".20"/>
    <path d="M0 742 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 800 H600 M0 856 H600" stroke="#c9a86a" stroke-width="4"/>
    <path d="M90 742 L40 900 M300 742 L290 900 M510 742 L560 900" stroke="#c9a86a" stroke-width="4"/>
    <rect x="0" y="742" width="600" height="158" fill="url(#fgShade)"/>'''+speckles(0,752,600,894,90,"#b8935a",.4,1.4,3.2,41)+speckles(0,752,600,894,40,"#fff6e0",.55,1.2,2.6,42)
    if cross:
        g+="".join(f'<path d="M{30+i*92} 884 l34 -52 h44 l-30 52 Z" fill="#ffffff" opacity=".85" {S(3)}/>' for i in range(6))
    return g
def sky(c1="#63c7f2"):
    g="skyG" if c1=="#63c7f2" else "skyG2"
    return f'<rect width="600" height="900" fill="url(#{g})"/><rect y="560" width="600" height="190" fill="url(#grassG)" opacity=".72"/><rect y="700" width="600" height="50" fill="#3f9e35" opacity=".22"/>'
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
    <path d="M30 -32 q22 4 26 18 l-20 2 q-2 -12 -6 -20Z" fill="#ffffff" {S(4)}/>
    <path d="M-26 -24 q26 -12 58 -8" fill="none" stroke="#ffffff" stroke-width="5" opacity=".55"/>
    <path d="M-32 -4 h86" stroke="#000000" stroke-width="5" opacity=".18"/></g>'''
def sock(x,y,w=34,h=44):
    return f'<path d="M{x} {y} h{w} l3 {h} h{-w-4} Z" fill="#ffffff" {S(4.5)}/><path d="M{x+w-9} {y+2} l2 {h-4} h-9 l-2 {-h+4}Z" fill="#d9e2ea" opacity=".8"/><path d="M{x+2} {y+9} h{w-2}" stroke="#f2a0b5" stroke-width="4"/><path d="M{x+9} {y+13} v{h-16} M{x+18} {y+13} v{h-16}" stroke="#d9e2ea" stroke-width="3"/>'
def fingers(x,y,ang=0,n=4,skin=SKIN):
    f="".join(f'<path d="M{i*13} 0 q3 20 -2 30" fill="none" stroke="{O}" stroke-width="4"/>' for i in range(n))
    return f'<g transform="translate({x},{y}) rotate({ang})"><path d="M-8 -6 q26 -12 46 0 l-2 34 q-22 10 -42 0 Z" fill="{skin}" {S(4.5)}/>{f}</g>'
def nameplate(t,c):
    return f'<g><rect x="202" y="26" width="208" height="46" rx="23" fill="#2b190a" opacity=".25" filter="url(#blur2)"/><rect x="196" y="18" width="208" height="46" rx="23" fill="#ffffff" {S(4.5)}/><circle cx="228" cy="41" r="11" fill="{c}" {S(3.5)}/><text x="312" y="52" font-family="Verdana,sans-serif" font-size="25" font-weight="bold" text-anchor="middle" fill="{O}">{t}</text></g>'


# ---------- DEPTH / LIGHT / TEXTURE LAYER (FG/MG/BG) ----------
import random as _rnd
DEFS='''<defs>
<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa9e6"/><stop offset=".55" stop-color="#79cdf4"/><stop offset="1" stop-color="#c9efff"/></linearGradient>
<linearGradient id="skyG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#45b3ec"/><stop offset=".55" stop-color="#86d6f7"/><stop offset="1" stop-color="#d6f4ff"/></linearGradient>
<linearGradient id="grassG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ede6d"/><stop offset="1" stop-color="#5cb84a"/></linearGradient>
<linearGradient id="groundG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e8c6"/><stop offset=".5" stop-color="#eed3a2"/><stop offset="1" stop-color="#dbb67e"/></linearGradient>
<linearGradient id="hazeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf7ff" stop-opacity=".34"/><stop offset=".55" stop-color="#eaf7ff" stop-opacity=".13"/><stop offset="1" stop-color="#eaf7ff" stop-opacity="0"/></linearGradient>
<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d8"/><stop offset=".6" stop-color="#ffe4b8"/><stop offset="1" stop-color="#f3cf97"/></linearGradient>
<linearGradient id="ceilG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a33" stop-opacity=".34"/><stop offset="1" stop-color="#8a5a33" stop-opacity="0"/></linearGradient>
<linearGradient id="fgShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a14" stop-opacity="0"/><stop offset="1" stop-color="#5a3a14" stop-opacity=".22"/></linearGradient>
<radialGradient id="sunG"><stop offset="0" stop-color="#fff9cf" stop-opacity=".95"/><stop offset=".45" stop-color="#fff2a8" stop-opacity=".45"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#fff6bf" stop-opacity=".85"/><stop offset="1" stop-color="#fff6bf" stop-opacity="0"/></radialGradient>
<radialGradient id="vigG" cx=".5" cy=".46" r=".78"><stop offset=".6" stop-color="#2b190a" stop-opacity="0"/><stop offset="1" stop-color="#2b190a" stop-opacity=".26"/></radialGradient>
<filter id="blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="blur5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="blur16" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="blur10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.62 0"/></filter>
<pattern id="wallDots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.6" fill="#d9a45e" opacity=".38"/><circle cx="25" cy="25" r="2" fill="#d9a45e" opacity=".28"/></pattern>
<pattern id="tatamiWeave" width="14" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5 H14" stroke="#b3a05e" stroke-width="1.6" opacity=".55"/><path d="M7 0 V7" stroke="#c9b978" stroke-width="1.2" opacity=".5"/></pattern>
<pattern id="roofTiles" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 15 Q6 4 12 15 Q18 4 24 15" fill="none" stroke="#6e3a14" opacity=".4" stroke-width="2.4"/></pattern>
</defs>'''
def speckles(x0,y0,x1,y1,n,c,op=0.35,rmin=1.4,rmax=3.4,seed=3):
    r=_rnd.Random(seed); out=[]
    for _ in range(n):
        out.append(f'<circle cx="{r.uniform(x0,x1):.0f}" cy="{r.uniform(y0,y1):.0f}" r="{r.uniform(rmin,rmax):.1f}" fill="{c}" opacity="{op}"/>')
    return "".join(out)
def grass_tex(y=742,seed=5):
    r=_rnd.Random(seed); out=[]
    for x in range(4,600,13):
        h=r.uniform(10,24); lean=r.uniform(-6,6)
        out.append(f'<path d="M{x} {y+4} q{lean:.0f} {-h:.0f} {lean*1.8:.0f} {-h-6:.0f}" fill="none" stroke="#3f9e35" stroke-width="3" opacity=".75"/>')
    return "".join(out)+speckles(0,y-46,600,y-2,70,"#2e7d27",.28,1.6,3.6,seed+1)+speckles(0,y-40,600,y-4,34,"#c9f29a",.5,1.4,2.8,seed+2)
def distant():
    # far BG plane: pale hills, distant rooftops, birds, sun + rays (atmospheric perspective)
    roofs="".join(f'<path d="M{x} 560 l34 -26 l34 26 v18 h-68Z" fill="#9fc6dd" opacity=".75"/>' for x in (196,286,392,478))
    birds="".join(f'<path d="M{x} {y} q7 -7 14 0 q7 -7 14 0" fill="none" stroke="#2b5a78" stroke-width="3" opacity=".65"/>' for x,y in [(150,150),(206,118),(430,168)])
    return f'''<circle cx="545" cy="66" r="190" fill="url(#sunG)"/>
    <path d="M545 66 L180 900 L330 900Z" fill="#fff6bf" opacity=".07"/><path d="M545 66 L430 900 L560 900Z" fill="#fff6bf" opacity=".06"/>
    <path d="M0 560 q110 -92 240 -52 q120 -66 240 -18 q70 -22 120 6 v64 H0Z" fill="#8fd0b8" opacity=".62"/>
    <path d="M0 586 q150 -62 300 -28 q170 -40 300 4 v44 H0Z" fill="#6fbd8e" opacity=".55"/>{roofs}{birds}'''
def haze():
    return '<rect width="600" height="760" fill="url(#hazeG)"/>'
def back_separation():
    # soft halo + offset drop silhouette: lifts character off the BG plane
    return '''<ellipse cx="300" cy="500" rx="202" ry="352" fill="#ffffff" opacity=".08" filter="url(#blur16)"/>
    <ellipse cx="318" cy="520" rx="162" ry="332" fill="#274b5e" opacity=".07" filter="url(#blur16)"/>'''
def contact(feet):
    out=[]
    for cx,cy,rx in feet:
        out.append(f'<ellipse cx="{cx+10}" cy="{cy+6}" rx="{rx+16}" ry="17" fill="#4a2f12" opacity=".28" filter="url(#blur5)"/>'
                   f'<ellipse cx="{cx+4}" cy="{cy+2}" rx="{rx}" ry="11" fill="#3a2408" opacity=".34" filter="url(#blur2)"/>')
    return "".join(out)
def cast_shadow(points,op=0.18):
    return f'<polygon points="{points}" fill="#3d5a4a" opacity="{op}" filter="url(#blur5)"/>'
def fg_outdoor():
    # near FG plane: out-of-focus corner leaves, dark cropped bushes, big soft petals
    leaves="".join(f'<path d="M{x} {y} q{dx} {dy} {dx*2} {dy*0.4} q{-dx} {dy*1.5} {-dx*2} {-dy*0.4}Z" fill="#2e7d27" opacity=".92"/>' for x,y,dx,dy in [(-6,6,52,26),(34,-8,46,34),(88,-14,40,30),(606,2,-54,28),(566,-12,-44,36)])
    petals_fg="".join(f'<path d="M{x} {y} q30 -18 48 2 q-26 22 -48 -2Z" fill="#ffb7cd" opacity=".85"/>' for x,y in [(26,330),(540,452),(58,560)])
    return f'''<g filter="url(#blur2)">{leaves}
    <path d="M-30 900 q-12 -58 58 -72 q60 -10 88 26 q40 -4 38 46Z" fill="#2b6e24" opacity=".94"/>
    <path d="M630 900 q12 -62 -54 -76 q-62 -10 -90 28 q-38 -2 -36 48Z" fill="#2b6e24" opacity=".94"/>
    {petals_fg}</g>
    {speckles(0,838,150,896,14,"#57b83e",.7,2,3.6,21)}{speckles(452,834,600,896,14,"#57b83e",.7,2,3.6,22)}
    {speckles(6,844,140,892,7,"#ff7fae",.9,2.2,3.6,23)}{speckles(462,840,596,892,7,"#ffb84d",.9,2.2,3.6,24)}'''
def fg_room():
    return f'''<g filter="url(#blur2)">
    <path d="M-24 900 q-8 -42 68 -52 q64 -8 90 20 q30 -2 28 32Z" fill="#4a9ec4" opacity=".94"/>
    <path d="M624 900 q8 -58 -62 -70 q-62 -8 -88 28 q-30 0 -26 42Z" fill="#8a5a33" opacity=".95"/></g>
    <path d="M-6 872 q70 -14 150 0" fill="none" stroke="#35779e" stroke-width="7" opacity=".8"/>
    <rect x="492" y="864" width="104" height="26" rx="5" fill="#e23b3b" {S(4)}/><rect x="506" y="840" width="88" height="24" rx="5" fill="#2e9be6" {S(4)}/>
    <path d="M502 877 h84 M516 852 h68" stroke="#fff3d0" stroke-width="5"/>'''
def finish():
    # vignette + paper grain over the whole card (character included)
    return '<rect width="600" height="900" fill="url(#vigG)"/><rect width="600" height="900" filter="url(#grainF)" opacity=".13"/>'
def rim(paths,w=3.5,c="#fff8d6"):
    return "".join(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity=".55"/>' for d in paths)
def folds(paths,c,w=3.5,op=0.65):
    return "".join(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>' for d in paths)

# ----- per-background depth overlays (cast shadows, reflections, light) -----
def dek_bg_depth():
    refl=""
    for r in range(3):
        for c in range(3):
            x=14+c*72; y=372+r*82
            refl+=f'<path d="M{x+8} {y+52} L{x+34} {y+6} h13 L{x+21} {y+52}Z" fill="#ffffff" opacity=".38"/>'
    return f'''{cast_shadow("548,742 600,742 600,900 430,900",.20)}
    {cast_shadow("428,742 472,742 520,900 380,900",.16)}
    <ellipse cx="80" cy="758" rx="120" ry="20" fill="#3d5a4a" opacity=".22" filter="url(#blur5)"/>
    <ellipse cx="520" cy="756" rx="104" ry="18" fill="#3d5a4a" opacity=".20" filter="url(#blur5)"/>
    <rect x="-10" y="706" width="238" height="40" fill="#8a6a3a" opacity=".20"/>
    <rect x="196" y="300" width="32" height="330" fill="#d9b978" opacity=".45"/>
    <path d="M-24 306 L109 238 L242 306 L218 306 L109 256 L0 306Z" fill="url(#roofTiles)"/>
    {refl}{grass_tex(742,5)}'''
def shi_bg_depth():
    fence_sh="".join(f'<path d="M{384+i*30} 742 l26 66 h14 l-22 -66Z" fill="#3d5a4a" opacity=".18"/>' for i in range(7))
    return f'''{cast_shadow("84,742 122,742 250,900 120,900",.20)}
    {cast_shadow("368,742 612,742 612,852 470,900 330,900",.14)}
    <ellipse cx="104" cy="758" rx="118" ry="20" fill="#3d5a4a" opacity=".22" filter="url(#blur5)"/>
    <ellipse cx="516" cy="756" rx="100" ry="18" fill="#3d5a4a" opacity=".20" filter="url(#blur5)"/>
    <path d="M392 356 L428 306 h16 L410 356Z M470 356 L506 306 h16 L488 356Z" fill="#ffffff" opacity=".35"/>
    <path d="M-30 408 L2 366 h14 L-14 408Z" fill="#ffffff" opacity=".35"/>
    {fence_sh}{grass_tex(742,9)}'''
def nob_bg_depth():
    curtain=folds(["M408 150 q-6 100 4 196","M424 150 q-4 100 6 196","M552 150 q6 100 -4 196","M536 150 q4 100 -6 196"],"#4a9ec4",4,.7)
    return f'''<rect y="120" width="600" height="622" fill="url(#wallG)" opacity=".24"/>
    <rect y="120" width="600" height="622" fill="url(#wallDots)"/>
    <rect width="600" height="210" fill="url(#ceilG)"/>
    <rect y="716" width="600" height="26" fill="#a06a3b" opacity=".35"/>
    <path d="M392 356 L568 356 L600 760 L408 760Z" fill="#ffe98a" opacity=".13" filter="url(#blur5)"/>
    <path d="M408 742 L600 742 L600 900 L470 900Z" fill="#fff0a8" opacity=".20"/>
    <circle cx="532" cy="518" r="82" fill="url(#lampG)"/>
    <ellipse cx="504" cy="748" rx="104" ry="17" fill="#5a3a14" opacity=".26" filter="url(#blur5)"/>
    <ellipse cx="112" cy="756" rx="122" ry="18" fill="#5a3a14" opacity=".24" filter="url(#blur5)"/>
    <ellipse cx="78" cy="610" rx="76" ry="13" fill="#5a3a14" opacity=".22" filter="url(#blur5)"/>
    <rect x="118" y="300" width="18" height="300" fill="#7a4a22" opacity=".55"/>
    <rect y="742" width="600" height="158" fill="url(#tatamiWeave)"/>
    {curtain}
    {folds(["M24 700 q100 -30 196 -2","M28 742 q96 -24 188 -2"],"#35779e",5,.6)}
    {speckles(0,756,600,894,60,"#a68d4e",.4,1.4,3,31)}'''

# ----- per-character detail: cel shadow, rim, folds, hair, face depth -----
def dek_detail():
    hair=folds(["M232 168 q62 -40 124 -16","M224 192 q70 -44 140 -20","M220 218 q56 -40 118 -38","M262 156 q44 -20 88 -8","M368 196 q22 30 20 66","M216 232 q-4 22 2 40"],"#5a5348",3.5,.8)
    shirt=folds(["M244 452 q-8 44 2 88","M356 452 q8 44 -2 88","M252 404 q14 16 12 38","M348 404 q-14 16 -12 38","M236 536 q64 16 128 0"],"#4a9ec4",4,.7)
    shorts=folds(["M252 560 q-4 40 2 76","M348 560 q4 40 -2 76","M300 592 v34"],"#22354f",4,.8)
    stitch=folds(["M238 548 h124","M232 628 h52 M316 628 h60"],"#bcd9ea",3,.75)
    return f'''{hair}{shirt}{shorts}{stitch}
    <path d="M258 356 q42 20 84 0 l-4 22 q-38 14 -76 0Z" fill="{SKIN_SH}" opacity=".65"/>
    <ellipse cx="222" cy="300" rx="15" ry="30" fill="{SKIN_SH}" opacity=".35"/>
    <path d="M206 258 q10 10 2 24 M394 258 q-10 10 -2 24" fill="none" stroke="{SKIN_SH}" stroke-width="4"/>
    <path d="M232 262 q24 -10 48 -2 M320 260 q24 -8 48 2" fill="none" stroke="{SKIN_SH}" stroke-width="5" opacity=".7"/>
    <path d="M376 438 v128 l14 10 v-128Z" fill="#12325e" opacity=".55"/>
    {folds(["M244 436 v118","M258 528 h72"],"#0f2c56",4,.8)}
    <path d="M196 430 q-8 34 10 58 M404 430 q8 34 -10 58" fill="none" stroke="{SKIN_SH}" stroke-width="7" opacity=".55"/>
    <path d="M252 640 q-2 70 2 128 M348 640 q6 70 12 128" fill="none" stroke="{SKIN_SH}" stroke-width="6" opacity=".45"/>
    {rim(["M378 190 q24 38 18 88","M406 402 q12 16 6 36","M384 566 q4 36 0 66"])}
    {sparkle(196,196,.7)}'''
def shi_detail():
    hair=folds(["M238 178 q62 -30 124 0","M252 164 q48 -18 96 0","M222 196 q30 -26 66 -32","M378 196 q-30 -26 -66 -32",
                "M182 268 q-12 54 10 104","M198 258 q-8 60 14 112","M418 268 q12 54 -10 104","M402 258 q8 60 -14 112"],"#8a5a33",3.5,.85)
    dress=folds(["M262 500 q-14 62 -26 112","M338 500 q14 62 26 112","M300 506 v108","M238 452 q-6 24 2 44","M362 452 q6 24 -2 44",
                 "M206 596 q94 26 188 0"],"#e55d8c",4,.65)
    return f'''{hair}{dress}
    <path d="M260 352 q40 18 80 0 l-4 20 q-36 12 -72 0Z" fill="{SKIN_SH}" opacity=".6"/>
    <ellipse cx="224" cy="302" rx="14" ry="28" fill="{SKIN_SH}" opacity=".32"/>
    <path d="M208 260 q9 10 2 22 M392 260 q-9 10 -2 22" fill="none" stroke="{SKIN_SH}" stroke-width="4"/>
    <path d="M236 264 q20 -8 40 -2 M324 262 q20 -6 40 2" fill="none" stroke="#d98a6a" stroke-width="5" opacity=".65"/>
    <path d="M196 430 q40 52 96 66 l-8 26 q-66 -16 -104 -72Z" fill="#c94f78" opacity=".30"/>
    <path d="M150 372 q60 -44 118 -20" fill="none" stroke="#f2b183" stroke-width="6" opacity=".8"/>
    {folds(["M214 500 q30 10 62 4"],"#7a3d14",4,.7)}
    <path d="M258 648 q-2 56 0 106 M342 648 q6 56 10 106" fill="none" stroke="{SKIN_SH}" stroke-width="6" opacity=".45"/>
    {rim(["M382 192 q20 40 14 84","M428 262 q14 54 -4 104","M398 390 q12 18 6 38"])}'''
def nob_detail():
    hair=folds(["M232 224 q68 -18 136 0","M244 200 q56 -20 112 0","M258 184 q42 -12 84 0","M228 248 q72 -14 144 0"],"#5a5348",3.5,.65)
    polo=folds(["M244 470 q-8 42 2 78","M356 470 q8 42 -2 78","M252 428 q12 18 10 40","M348 428 q-12 18 -10 40","M240 530 q60 14 120 0"],"#d99a06",4,.75)
    shorts=folds(["M250 556 q-4 38 2 72","M350 556 q4 38 -2 72","M300 584 v32"],"#16294f",4,.85)
    stitch=folds(["M234 540 h132","M228 622 h52 M320 622 h58"],"#9fc6f2",3,.75)
    return f'''{hair}{polo}{shorts}{stitch}
    <path d="M260 374 q40 18 80 0 l-4 20 q-36 12 -72 0Z" fill="{SKIN_SH}" opacity=".65"/>
    <ellipse cx="220" cy="318" rx="14" ry="30" fill="{SKIN_SH}" opacity=".35"/>
    <path d="M202 276 q10 10 2 24 M398 276 q-10 10 -2 24" fill="none" stroke="{SKIN_SH}" stroke-width="4"/>
    <path d="M206 340 q42 20 84 6 M310 346 q42 14 84 -6" fill="none" stroke="{SKIN_SH}" stroke-width="7" opacity=".5"/>
    <path d="M222 244 q28 -12 54 -4 M324 240 q28 -8 54 4" fill="none" stroke="{SKIN_SH}" stroke-width="5" opacity=".7"/>
    <path d="M190 452 q-8 60 8 108 M410 452 q8 60 -8 108" fill="none" stroke="{SKIN_SH}" stroke-width="7" opacity=".5"/>
    <path d="M262 626 q6 66 12 126 M338 626 q-4 66 -8 126" fill="none" stroke="{SKIN_SH}" stroke-width="6" opacity=".45"/>
    {rim(["M384 208 q22 40 16 86","M420 418 q8 20 2 38","M386 562 q4 34 0 62"],3.5,"#ffe98a")}
    <path d="M176 312 q-10 14 -4 26 M424 312 q10 14 4 26" fill="none" stroke="#ffffff" stroke-width="5" opacity=".8"/>'''

# ---------------- DEKISUGI ----------------
def dekisugi():
    bg=sky()+distant()+cloud(90,118,.9)+cloud(452,92,1.0)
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
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{ground()}{dek_bg_depth()}{haze()}{back_separation()}{contact([(262,850,60),(352,854,60)])}{body}{head}{dek_detail()}{fg_outdoor()}{finish()}{nameplate("DEKISUGI","#2e9be6")}</svg>'

# ---------------- SHIZUKA ----------------
def shizuka():
    bg=sky("#6fd0f5")+distant()+cloud(96,112,.95)+cloud(462,140,.85)+house(368,300,244,246,"#b5652f","#fff0dc")+house(-66,330,196,216,"#4a7fb5","#ffe9c4")+pole(84,104,486)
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
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{ground("#f6e3c2")}{shi_bg_depth()}{haze()}{back_separation()}{contact([(268,842,58),(344,846,58)])}{body}{head}{shi_detail()}{notes}{fg_outdoor()}{finish()}{nameplate("SHIZUKA","#ff5d8f")}</svg>'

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
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{nob_bg_depth()}{back_separation()}{contact([(262,848,60),(338,848,60)])}{body}{head}{nob_detail()}{fg_room()}{finish()}{nameplate("NOBITA","#ffd21f")}</svg>'

for name,fn in [("dekisugi",dekisugi),("shizuka",shizuka),("nobita",nobita)]:
    open(os.path.join(OUT,name+".svg"),"w").write(fn())
    print(name,"ok")
