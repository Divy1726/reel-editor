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
def finger(x1,y1,xm,ym,x2,y2,w=19,skin=SKIN,nail=True):
    # one outlined, tapered-feel finger: dark under-stroke, skin core, knuckle crease, nail at tip
    import math
    ang=math.degrees(math.atan2(y2-ym,x2-xm))
    nx,ny=x2-math.cos(math.radians(ang))*w*0.34,y2-math.sin(math.radians(ang))*w*0.34
    s=f'<path d="M{x1} {y1} Q{xm} {ym} {x2} {y2}" fill="none" stroke="{O}" stroke-width="{w+7}" stroke-linecap="round"/>'
    s+=f'<path d="M{x1} {y1} Q{xm} {ym} {x2} {y2}" fill="none" stroke="{skin}" stroke-width="{w}" stroke-linecap="round"/>'
    s+=f'<path d="M{xm-4} {ym-5} q5 6 11 7" fill="none" stroke="{SKIN_SH}" stroke-width="3"/>'
    if nail:
        s+=f'<ellipse cx="{nx:.0f}" cy="{ny:.0f}" rx="{w*0.24:.0f}" ry="{w*0.16:.0f}" transform="rotate({ang:.0f} {nx:.0f} {ny:.0f})" fill="#ffe3d3" stroke="{SKIN_SH}" stroke-width="1.2"/>'
    return s
def limb(points,w=34,skin=SKIN):
    # outlined arm segment through points (shoulder->elbow->wrist), round joints
    d="M"+" L".join(f"{x} {y}" for x,y in points)
    return (f'<path d="{d}" fill="none" stroke="{O}" stroke-width="{w+8}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{skin}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{SKIN_SH}" stroke-width="{w*0.34:.0f}" stroke-linecap="round" stroke-linejoin="round" opacity=".45" transform="translate(3,5)"/>')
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

# ---------------- IDENTITY PASS: distinct silhouettes ----------------
# Dekisugi = tallest, slim, small oval head, long legs, side-sweep hair.
# Shizuka  = mid height, round face, short twin bunches + big pink bows, A-line dress.
# Nobita   = shortest, huge head + huge glasses, straight bangs, slumped, knock-kneed.

def dek_detail():
    hair=folds(["M226 140 q70 -34 140 -18"],"#5a5348",3.5,.6)
    shirt=folds(["M256 386 q-4 52 2 96","M252 470 q48 12 96 0"],"#7fd3b4",4,.7)
    shorts=folds(["M262 528 q-3 38 1 72","M340 528 q3 38 -1 72","M302 552 v34"],"#123f46",4,.8)
    return f'''{hair}{shirt}{shorts}
    <path d="M272 262 q28 14 56 0 l-3 18 q-25 10 -50 0Z" fill="{SKIN_SH}" opacity=".6"/>
    <path d="M262 648 q-2 62 0 118 M338 648 q4 62 10 118" fill="none" stroke="{SKIN_SH}" stroke-width="6" opacity=".45"/>
    {rim(["M366 140 q14 34 8 74"])}
    {sparkle(196,120,.8)}{sparkle(424,168,.65)}'''

def shi_detail():
    hair=folds(["M196 252 q-16 44 -4 88","M404 252 q16 44 4 88","M246 186 q54 -22 108 0"],"#8a5a33",3.5,.85)
    dress=folds(["M262 492 q-22 62 -38 118","M338 492 q22 62 38 118","M300 498 v116","M196 600 q104 26 208 0"],"#e55d8c",4,.6)
    return f'''{hair}{dress}
    <path d="M268 316 q32 14 64 0 l-3 16 q-29 10 -58 0Z" fill="{SKIN_SH}" opacity=".55"/>
    <path d="M266 668 q-2 52 0 104 M334 668 q4 52 8 104" fill="none" stroke="{SKIN_SH}" stroke-width="6" opacity=".45"/>
    {rim(["M420 250 q16 48 2 96","M404 470 q18 62 26 118"])}'''

def nob_detail():
    polo=folds(["M246 470 q-8 44 0 80","M354 470 q8 44 0 80","M240 540 q60 14 120 0"],"#d99a06",4,.75)
    shorts=folds(["M254 576 q-2 34 4 62","M346 576 q2 34 -4 62"],"#16294f",4,.85)
    return f'''{polo}{shorts}
    <path d="M268 392 q32 14 64 0 l-3 16 q-29 10 -58 0Z" fill="{SKIN_SH}" opacity=".6"/>
    {rim(["M392 430 q14 56 8 112"],3.5,"#ffe98a")}'''

# ---------------- DEKISUGI (canon: diagonal fringe wedge, Shizuka eyes, mint shirt) ----------------
def dekisugi():
    bg=sky()+distant()+cloud(90,118,.9)+cloud(452,92,1.0)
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
    MINT="#b9ecd9"; MINT_SH="#7fd3b4"; TEAL="#1f6f78"; COLLAR="#3d6fd6"
    body=f'''
    <!-- legs: weight on viewer-left leg, other relaxed stepped across -->
    <path d="M252 606 h42 l-2 188 h-36Z" fill="{SKIN}" {S(5)}/>
    <path d="M312 606 h42 l26 182 h-36Z" fill="{SKIN}" {S(5)}/>
    <path d="M290 626 l-1 168 h-13 l2 -168Z" fill="{SKIN_SH}" opacity=".45"/>
    {sock(252,742,34,66)}{sock(340,740,34,64)}
    {shoe(264,842,"#274b7a",-1)}{shoe(366,846,"#274b7a",1)}
    <ellipse cx="238" cy="824" rx="15" ry="10" fill="{MINT}" {S(3.5)}/>
    <ellipse cx="392" cy="828" rx="15" ry="10" fill="{MINT}" {S(3.5)}/>
    <!-- teal shorts -->
    <path d="M236 492 h130 l8 124 h-58 l-14 -54 l-14 54 h-58Z" fill="{TEAL}" {S(5.5)}/>
    <path d="M236 492 h130 l2 24 h-134Z" fill="#17545c"/>
    <path d="M252 528 q15 11 28 3 M352 528 q-15 11 -28 3" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- mint long-sleeve torso, relaxed slight lean -->
    <path d="M232 322 q68 -26 136 0 l10 176 q-78 18 -156 0Z" fill="{MINT}" {S(5.5)}/>
    <path d="M330 312 q36 8 38 26 l8 158 q-28 8 -56 10Z" fill="{MINT_SH}" opacity=".55"/>
    <path d="M252 470 q50 12 100 0" fill="none" stroke="{MINT_SH}" stroke-width="5"/>
    <!-- viewer-left arm hangs relaxed: long sleeve to wrist -->
    <path d="M238 326 q-44 14 -50 76 l-6 118 q22 14 46 4 l16 -128 q6 -48 -6 -70Z" fill="{MINT}" {S(5.5)}/>
    <path d="M186 500 q22 12 44 2" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- relaxed hand: ONE integrated silhouette, thumb bump + 3 finger grooves -->
    <path d="M194 508 q-12 30 -4 52 q5 14 20 13 q9 7 19 0 q12 2 14 -14 q2 -27 -10 -49 q-19 -11 -39 -2Z" fill="{SKIN}" {S(5)}/>
    <path d="M205 544 q1 14 -2 25 M219 546 q2 13 0 26 M232 541 q3 11 3 21" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M192 530 q14 4 20 16" fill="none" stroke="{SKIN_SH}" stroke-width="3.5"/>
    <!-- blue pointed collar over mint -->
    <path d="M264 304 l36 30 l36 -30 l12 20 l-48 34 l-48 -34Z" fill="{COLLAR}" {S(5)}/>
    <path d="M282 304 q18 12 36 0 l-18 22Z" fill="{SKIN}"/>
    <!-- viewer-right upper arm down to elbow at hip (sleeve), forearm under book -->
    <path d="M362 326 q42 12 50 70 l8 96 q-20 16 -46 6 l-18 -104 q-4 -46 6 -68Z" fill="{MINT}" {S(5.5)}/>
    <path d="M376 478 q22 12 44 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- BOOK cradled against hip, tilted with body, spine toward body -->
    <g transform="rotate(-7 420 510)">
      <path d="M366 428 h108 l15 13 v146 h-108Z" fill="#12325e"/>
      <path d="M354 416 h110 l15 13 v148 h-110Z" fill="#1d4e9e" {S(6)}/>
      <path d="M464 416 l15 13 v148 l-15 -13Z" fill="#fff3d0" {S(4.5)}/>
      <path d="M468 442 l8 7 M468 472 l8 7 M468 502 l8 7 M468 532 l8 7" stroke="#d9c9a0" stroke-width="3.5"/>
      <path d="M354 416 h16 v161 h-16Z" fill="#163a75"/>
      <path d="M354 416 h110 v14 h-110Z" fill="#2e6fd6"/>
      <rect x="384" y="448" width="62" height="50" rx="7" fill="#ffffff" {S(4)}/>
      <text x="415" y="485" font-family="Verdana" font-size="29" font-weight="bold" text-anchor="middle" fill="#e23b3b">100</text>
      <path d="M386 520 h54 M386 537 h38" stroke="#bcd9ea" stroke-width="6"/>
      <!-- wrist/forearm tucked behind book bottom, connects to sleeve elbow -->
      <path d="M368 560 q-6 34 14 48 l44 6 q10 -28 -6 -48Z" fill="{SKIN}" {S(5)}/>
      <!-- integrated cradle hand: palm under book, 3 fingers wrap UP front lower edge
           as bumps in ONE outline, thumb pad on cover side; grooves only as creases -->
      <path d="M384 596 q-16 -6 -14 -24 q1 -14 16 -18 q6 -2 12 4 q0 -10 10 -11 q9 -1 12 8 q2 -9 11 -9 q9 0 11 9 q3 -8 12 -7 q9 2 8 15 q0 20 -12 30 q-32 14 -66 3Z" fill="{SKIN}" {S(5)}/>
      <path d="M420 560 q1 11 -2 21 M442 559 q1 11 -2 22" fill="none" stroke="{O}" stroke-width="3.5"/>
      <path d="M398 578 q16 8 34 5" fill="none" stroke="{SKIN_SH}" stroke-width="3.5"/>
    </g>
    {sparkle(492,402,.8)}{sparkle(150,300,.65)}
    '''
    head=f'''
    <g transform="rotate(-2 300 200)">
    <path d="M282 282 h36 l3 36 q-21 11 -42 0Z" fill="{SKIN}" {S(4.5)}/>
    <!-- back hair: flares to wedge points at jaw level -->
    <path d="M214 150 q-10 68 2 110 l-14 18 q32 6 52 -12 l92 0 q20 18 52 12 l-14 -18 q12 -42 2 -110 q-86 -40 -172 0Z" fill="{HAIR}" {S(5.5)}/>
    <ellipse cx="204" cy="222" rx="16" ry="23" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="396" cy="222" rx="16" ry="23" fill="{SKIN}" {S(4.5)}/>
    <path d="M200 214 q9 9 2 20 M400 214 q-9 9 -2 20" fill="none" stroke="{SKIN_SH}" stroke-width="3.5"/>
    <!-- wide round child face, soft chin -->
    <path d="M300 104 q96 0 96 92 q0 82 -96 104 q-96 -22 -96 -104 q0 -92 96 -92Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M356 128 q40 30 40 76 q0 52 -38 78 q24 -78 -2 -154Z" fill="{SKIN_SH}" opacity=".32"/>
    <!-- signature diagonal fringe wedge: point at viewer-left, sweep up to right -->
    <path d="M172 206 Q196 92 306 78 Q398 76 404 158 Q402 188 388 196 Q340 146 282 150 Q224 156 172 206Z" fill="{HAIR}" {S(5.5)}/>
    <path d="M214 150 Q300 104 382 128 M238 126 Q312 94 378 108" fill="none" stroke="{HAIR_SH}" stroke-width="4.5"/>
    <path d="M196 176 Q280 122 368 140" fill="none" stroke="#6a6258" stroke-width="3.5" opacity=".8"/>
    <!-- cowlick: two small spikes top viewer-right -->
    <path d="M386 96 q14 -14 32 -14 q-10 10 -22 14 q14 0 22 6 q-16 6 -30 2 q-8 -2 -2 -8Z" fill="{HAIR}" {S(4)}/>
    <!-- soft brows just under fringe line -->
    <path d="M226 178 q26 -12 50 -4 M324 172 q24 -8 48 4" fill="none" stroke="{O}" stroke-width="5.5"/>
    <!-- Shizuka eyes: huge black ovals, white crescent outer-lower, highlight -->
    <ellipse cx="254" cy="222" rx="20" ry="28" fill="#ffffff" {S(4)}/>
    <ellipse cx="346" cy="222" rx="20" ry="28" fill="#ffffff" {S(4)}/>
    <ellipse cx="257" cy="221" rx="15" ry="25" fill="#1c1410"/>
    <ellipse cx="343" cy="221" rx="15" ry="25" fill="#1c1410"/>
    <circle cx="251" cy="210" r="4.5" fill="#fff"/><circle cx="337" cy="210" r="4.5" fill="#fff"/>
    <path d="M234 206 q20 -13 40 -2 M326 204 q20 -11 40 2" fill="none" stroke="{O}" stroke-width="5"/>
    <!-- tiny hook nose, wide gentle smile -->
    <path d="M302 240 q-9 10 -2 17 q6 5 13 1" fill="none" stroke="{O}" stroke-width="4.5"/>
    <path d="M274 270 q26 16 52 -1 q-5 18 -26 19 q-21 -1 -26 -18Z" fill="#a63a4a" {S(4)}/>
    <path d="M286 283 q14 6 28 0 q-5 7 -14 7 q-9 0 -14 -7Z" fill="#ff8fa3"/>
    <ellipse cx="232" cy="262" rx="14" ry="7" fill="#f49a8a" opacity=".35"/>
    <ellipse cx="368" cy="262" rx="14" ry="7" fill="#f49a8a" opacity=".35"/>
    </g>'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{ground()}{dek_bg_depth()}{haze()}{back_separation()}{contact([(264,856,56),(366,860,56)])}{body}{head}{dek_detail()}{fg_outdoor()}{finish()}{nameplate("DEKISUGI","#2e9be6")}</svg>'


# ---------------- SHIZUKA (round face, twin bunches, A-line) ----------------
def shizuka():
    bg=sky("#6fd0f5")+distant()+cloud(96,112,.95)+cloud(462,140,.85)+house(368,300,244,246,"#b5652f","#fff0dc")+house(-66,330,196,216,"#4a7fb5","#ffe9c4")+pole(84,104,486)
    bg+=tree(520,452,.8)+fence(372,640,7)+bush(96,700,1)+bush(500,724,.75)+petals(8)
    bg+=f'<g><rect x="36" y="560" width="52" height="44" rx="6" fill="#c96f4a" {S(4)}/><circle cx="52" cy="548" r="13" fill="#ff7fae" {S(3)}/><circle cx="74" cy="540" r="11" fill="#ffb84d" {S(3)}/></g>'
    # PERFORMANCE LAYER (drawn after head): violin under left jaw, bow across strings
    perf=f"""
    {limb([(226,380),(170,468),(140,332)],30)}
    {limb([(372,380),(455,458),(406,406)],30)}
    <path d="M196 430 q-14 10 -30 6 M438 424 q14 12 30 10" fill="none" stroke="{SKIN_SH}" stroke-width="4"/>
    <!-- VIOLIN: chinrest under left jaw, scroll up-left, axis level-ish -->
    <g transform="translate(205,316) rotate(-68) scale(0.88)">
      <path d="M-11 -116 h22 v64 h-22Z" fill="#7a3d14" {S(4)}/>
      <path d="M-34 -52 q34 -16 68 0 q22 10 14 34 q-6 16 -18 24 q20 14 22 38 q2 34 -52 40 q-54 -6 -52 -40 q2 -24 22 -38 q-12 -8 -18 -24 q-8 -24 14 -34Z" fill="#b45f24" {S(6)}/>
      <path d="M-26 -44 q26 -12 52 0 q16 8 10 26 q-5 13 -14 20 q16 12 17 31 q1 27 -39 32 q-40 -5 -39 -32 q1 -19 17 -31 q-9 -7 -14 -20 q-6 -18 10 -26Z" fill="#d9822e"/>
      <path d="M30 -46 q18 12 12 34 q-5 14 -16 22 q18 14 20 36 q0 24 -30 34 q26 -62 14 -126Z" fill="#8a4514" opacity=".55"/>
      <path d="M-40 8 q-8 20 2 38 M40 8 q8 20 -2 38" fill="none" stroke="#5a2c0c" stroke-width="5"/>
      <path d="M-34 2 q-10 16 -2 34 M34 2 q10 16 2 34" fill="none" stroke="{O}" stroke-width="6"/>
      <circle cx="-35" cy="0" r="4" fill="{O}"/><circle cx="35" cy="0" r="4" fill="{O}"/>
      <path d="M-11 -118 h22 l9 142 h-40Z" fill="#2b2118" {S(4)}/>
      <rect x="-21" y="24" width="42" height="10" rx="3" fill="#e8c898" {S(3.5)}/>
      <path d="M-17 34 l-6 12 M17 34 l6 12" stroke="#7a3d14" stroke-width="6"/>
      <path d="M-16 44 h32 l-8 36 h-16Z" fill="#3a2417" {S(4)}/>
      <circle cx="-8" cy="56" r="3.5" fill="#c9c9c9"/><circle cx="0" cy="58" r="3.5" fill="#c9c9c9"/><circle cx="8" cy="56" r="3.5" fill="#c9c9c9"/>
      <ellipse cx="-31" cy="68" rx="25" ry="14" fill="#3a2417" {S(4)}/>
      <ellipse cx="-31" cy="65" rx="17" ry="8" fill="#5a3a22"/>
      <circle cx="0" cy="88" r="7" fill="#3a2417" {S(3.5)}/>
      <path d="M-9 -112 L-7 48 M-3 -112 L-2 50 M3 -112 L2 50 M9 -112 L7 48" stroke="#f7e7c3" stroke-width="2.4"/>
      <rect x="-12" y="-120" width="24" height="7" fill="#e8c898" {S(3)}/>
      <path d="M-12 -118 h24 l-3 -36 h-18Z" fill="#7a3d14" {S(4)}/>
      <path d="M-20 -128 h9 M11 -128 h9 M-20 -142 h9 M11 -142 h9" stroke="{O}" stroke-width="7"/>
      <circle cx="0" cy="-166" r="16" fill="#b45f24" {S(4.5)}/>
      <path d="M0 -166 m-9 0 a9 9 0 1 1 9 9 a5 5 0 1 0 -5 -5" fill="none" stroke="{O}" stroke-width="3.5"/>
    </g>
    <ellipse cx="250" cy="356" rx="21" ry="7" transform="rotate(-18 250 362)" fill="#000000" opacity=".20"/>
    <!-- BOW: hair crosses strings between bridge and fingerboard end -->
    <path d="M97 290 L382 394" stroke="#fff6e0" stroke-width="4.5"/>
    <path d="M101 280 L386 384" stroke="#4a2a0e" stroke-width="8" stroke-linecap="round"/>
    <path d="M101 280 l-9 11 l15 3Z" fill="#e8c898" {S(3)}/>
    <rect x="356" y="368" width="34" height="15" rx="5" transform="rotate(20 373 376)" fill="#2b2118" {S(3.5)}/>
    <circle cx="398" cy="392" r="8" fill="#2b2118" {S(3.5)}/>
    <!-- LEFT hand on neck: ONE integrated silhouette, 3 finger bumps over fingerboard, thumb under -->
    <path d="M104 268 q-10 30 2 58 q6 16 24 18 q18 2 26 -14 q6 -12 -2 -22 q8 -6 4 -16 q-3 -9 -14 -9 q2 -10 -7 -14 q-9 -3 -15 5 q-4 -8 -12 -6 q-8 2 -6 12Z" fill="{SKIN}" {S(4.5)}/>
    <path d="M118 282 q10 8 24 8 M114 300 q11 8 25 7" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M150 330 q14 -4 18 -16 q-12 -8 -24 -2 q-4 12 6 18Z" fill="{SKIN}" {S(4)}/>
    <!-- RIGHT hand bow grip: ONE integrated silhouette draped over stick, 3 finger bumps, thumb under -->
    <path d="M366 372 q-8 26 4 44 q8 13 26 12 q16 -1 22 -16 q5 -12 -4 -20 q7 -7 2 -16 q-4 -8 -14 -7 q1 -10 -8 -13 q-9 -2 -14 6 q-5 -7 -12 -4 q-7 3 -2 14Z" fill="{SKIN}" {S(4.5)}/>
    <path d="M380 386 q9 9 22 10 M378 404 q10 8 23 8" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M368 416 q-12 6 -12 18 q13 7 24 -2 q2 -13 -12 -16Z" fill="{SKIN}" {S(4)}/>
    """
    body=f'''
    <path d="M260 632 h34 l-2 152 h-30Z" fill="{SKIN}" {S(5)}/>
    <path d="M308 632 h34 l10 152 h-32Z" fill="{SKIN}" {S(5)}/>
    {sock(256,748,32,56)}{sock(318,748,32,56)}
    <g transform="translate(266,830)"><path d="M-36 8 q-6 -30 24 -34 l38 -2 q26 4 26 24 q0 14 -20 14Z" fill="#ff6f9c" {S(5)}/><path d="M-36 10 h88" stroke="#fff" stroke-width="8"/><rect x="-14" y="-30" width="52" height="13" rx="6" fill="#ff8fb2" {S(4)}/><rect x="8" y="-29" width="14" height="11" fill="#ffd94d" {S(3)}/></g>
    <g transform="translate(342,834)"><path d="M-36 8 q-6 -30 24 -34 l38 -2 q26 4 26 24 q0 14 -20 14Z" fill="#ff6f9c" {S(5)}/><path d="M-36 10 h88" stroke="#fff" stroke-width="8"/><rect x="-14" y="-30" width="52" height="13" rx="6" fill="#ff8fb2" {S(4)}/><rect x="8" y="-29" width="14" height="11" fill="#ffd94d" {S(3)}/></g>
    <!-- A-line dress: narrow waist, wide flared hem -->
    <path d="M244 340 q56 -22 112 0 l10 128 l62 164 q-128 34 -256 0 l62 -164Z" fill="#ff8fb2" {S(5.5)}/>
    <path d="M326 336 q28 8 32 28 l8 104 l58 158 q-30 10 -60 14Z" fill="#ef6f97" opacity=".65"/>
    <path d="M178 602 q122 32 244 0 l7 32 q-129 36 -258 0Z" fill="#ffffff" {S(4.5)}/>
    <path d="M240 464 q60 16 120 0 l3 22 q-63 16 -126 0Z" fill="#ef6f97" {S(4)}/>
    <!-- puff sleeves -->
    <circle cx="236" cy="362" r="31" fill="#ffa9c2" {S(5.5)}/>
    <circle cx="364" cy="362" r="31" fill="#ffa9c2" {S(5.5)}/>
    <path d="M214 384 q22 11 44 0 M342 384 q22 11 44 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- collar + chest bow -->
    <path d="M260 324 q40 28 80 0 l9 28 q-49 32 -98 0Z" fill="#ffffff" {S(4.5)}/>
    <g><path d="M300 366 l-36 -19 q-13 21 0 38Z M300 366 l36 -19 q13 21 0 38Z" fill="#ffffff" {S(4.5)}/>
    <circle cx="300" cy="366" r="11" fill="#ffe3ee" {S(4)}/>
    <path d="M292 376 l-8 28 l15 -7 l8 13 l6 -32" fill="#ffffff" {S(4)}/></g>
    '''
    notes=f'''<g fill="{O}" font-family="Verdana" font-weight="bold">
    <text x="452" y="270" font-size="52">♪</text><text x="500" y="340" font-size="40" fill="#e55d8c">♫</text>
    <text x="52" y="168" font-size="42" fill="#e55d8c">♪</text></g>{sparkle(470,210,.9,"#ff8fb2")}'''
    head=f'''<g transform="rotate(-5 300 325)">
    <!-- SHORT twin bunches flaring out at ear level, curled tips -->
    <path d="M226 208 q-52 -6 -62 42 q-8 40 20 60 q-14 26 10 44 q28 18 46 -16 q14 -28 8 -78 q-4 -42 -22 -52Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M374 208 q52 -6 62 42 q8 40 -20 60 q14 26 -10 44 q-28 18 -46 -16 q-14 -28 -8 -78 q4 -42 22 -52Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M192 244 q-12 44 6 84 M408 244 q12 44 -6 84 M206 336 q10 16 26 14 M394 336 q-10 16 -26 14" fill="none" stroke="#8a5a33" stroke-width="5"/>
    <path d="M284 306 h32 l3 34 q-19 10 -38 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="216" cy="252" rx="15" ry="21" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="384" cy="252" rx="15" ry="21" fill="{SKIN}" {S(4.5)}/>
    <!-- ROUND face, wide low cheeks -->
    <path d="M300 150 q86 0 86 84 q0 76 -86 86 q-86 -10 -86 -86 q0 -84 86 -84Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M352 172 q34 28 34 68 q0 48 -38 70 q24 -70 4 -138Z" fill="{SKIN_SH}" opacity=".35"/>
    <!-- scalloped bangs -->
    <path d="M212 246 q-8 -92 88 -96 q96 4 88 96 q-6 -40 -30 -54 q4 20 -8 28 q-14 -28 -50 -28 q-36 0 -50 28 q-12 -8 -8 -28 q-24 14 -30 54Z" fill="#6b3f24" {S(5.5)}/>
    <path d="M248 176 q52 -22 104 0" fill="none" stroke="#8a5a33" stroke-width="5"/>
    <!-- BIG pink bows outside silhouette at bunch ties -->
    <g><path d="M214 204 l-48 -26 q-14 30 4 52Z M214 204 l36 -38 q20 26 4 52Z" fill="#ff5d8f" {S(4.5)}/><circle cx="214" cy="204" r="12" fill="#ff8fb2" {S(4)}/></g>
    <g><path d="M386 204 l48 -26 q14 30 -4 52Z M386 204 l-36 -38 q-20 26 -4 52Z" fill="#ff5d8f" {S(4.5)}/><circle cx="386" cy="204" r="12" fill="#ff8fb2" {S(4)}/></g>
    <!-- arched brows, big round sparkle eyes + lashes -->
    <path d="M234 234 q24 -13 46 -3 M320 231 q22 -10 46 3" fill="none" stroke="{O}" stroke-width="5"/>
    <ellipse cx="257" cy="264" rx="18" ry="22" fill="#fff" {S(4)}/>
    <ellipse cx="343" cy="264" rx="18" ry="22" fill="#fff" {S(4)}/>
    <ellipse cx="257" cy="267" rx="11" ry="16" fill="#5a3418"/><ellipse cx="343" cy="267" rx="11" ry="16" fill="#5a3418"/>
    <ellipse cx="257" cy="270" rx="5.5" ry="9" fill="{O}"/><ellipse cx="343" cy="270" rx="5.5" ry="9" fill="{O}"/>
    <circle cx="252" cy="258" r="5" fill="#fff"/><circle cx="338" cy="258" r="5" fill="#fff"/>
    <circle cx="263" cy="278" r="3" fill="#fff"/><circle cx="349" cy="278" r="3" fill="#fff"/>
    <path d="M240 246 l-15 -11 M362 246 l15 -11 M238 258 l-17 -4 M364 258 l17 -4" stroke="{O}" stroke-width="5"/>
    <path d="M298 282 q6 8 0 13" fill="none" stroke="{O}" stroke-width="4"/>
    <path d="M279 302 q21 19 42 0 q-4 23 -21 23 q-17 0 -21 -23Z" fill="#a63a4a" {S(4)}/>
    <path d="M289 318 q11 7 22 0 q-4 8 -11 8 q-7 0 -11 -8Z" fill="#ff8fa3"/>
    <ellipse cx="234" cy="294" rx="17" ry="9" fill="#f49a8a" opacity=".9"/>
    <ellipse cx="366" cy="294" rx="17" ry="9" fill="#f49a8a" opacity=".9"/>
    </g>'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{ground("#f6e3c2")}{shi_bg_depth()}{haze()}{back_separation()}{contact([(266,844,56),(342,848,56)])}{body}{head}{shi_detail()}{perf}{notes}{fg_outdoor()}{finish()}{nameplate("SHIZUKA","#ff5d8f")}</svg>'

# ---------------- NOBITA (shortest, huge head/glasses, slump) ----------------
def nobita():
    bg=f'''<rect width="600" height="900" fill="#ffe9c9"/>
    <rect width="600" height="120" fill="#f7d9a8"/><path d="M0 120 H600" stroke="{O}" stroke-width="5"/>
    <rect x="392" y="140" width="176" height="216" fill="#8fd8f2" {S(5)}/>
    <path d="M480 140 v216 M392 248 h176" stroke="{O}" stroke-width="4"/>
    <path d="M392 330 l50 -34 l44 26 l40 -30 l42 38 v26 h-176Z" fill="#57b83e" {S(3.5)}/>
    <circle cx="528" cy="182" r="22" fill="#ffd94d" {S(3.5)}/>
    <path d="M392 140 h44 q-8 110 6 216 h-50Z" fill="#7ec8e3" {S(4)}/>
    <path d="M568 140 h-44 q8 110 -6 216 h50Z" fill="#7ec8e3" {S(4)}/>
    <circle cx="96" cy="196" r="42" fill="#ffffff" {S(5)}/><path d="M96 196 v-26 M96 196 l18 10" stroke="{O}" stroke-width="5"/>
    <rect x="168" y="152" width="74" height="92" fill="#ffffff" {S(4)}/><rect x="168" y="152" width="74" height="24" fill="#e23b3b" {S(3.5)}/>
    <path d="M180 192 h50 M180 210 h50 M180 228 h34" stroke="#b8c4c9" stroke-width="5"/>
    <rect x="18" y="300" width="118" height="300" fill="#a06a3b" {S(5)}/>
    <path d="M18 398 h118 M18 498 h118" stroke="{O}" stroke-width="5"/>
    '''
    for i,c in enumerate(["#e23b3b","#2e9be6","#ffd21f","#57b83e","#ff8fb2","#8a5a8e"]):
        bg+=f'<rect x="{28+i*17}" y="322" width="14" height="70" fill="{c}" {S(2.5)}/>'
    for i,c in enumerate(["#2e9be6","#ff8c42","#57b83e","#e23b3b"]):
        bg+=f'<rect x="{30+i*20}" y="424" width="16" height="68" fill="{c}" {S(2.5)}/>'
    bg+=f'''<circle cx="76" cy="548" r="30" fill="#ffd94d" {S(4)}/><path d="M76 518 v-14 M58 532 q18 -12 36 0" fill="none" stroke="{O}" stroke-width="4"/>
    <rect x="420" y="560" width="168" height="22" fill="#a06a3b" {S(4.5)}/>
    <path d="M436 582 v150 M572 582 v150" stroke="{O}" stroke-width="10"/>
    <rect x="448" y="590" width="112" height="52" fill="#c98d54" {S(4)}/><circle cx="504" cy="616" r="6" fill="#ffd94d" {S(3)}/>
    <path d="M540 560 l-8 -64" stroke="{O}" stroke-width="7"/>
    <path d="M500 500 l64 -18 l10 34 l-64 16Z" fill="#57b83e" {S(4.5)}/><circle cx="532" cy="522" r="9" fill="#fff3a0"/>
    <rect x="438" y="528" width="66" height="30" fill="#ffffff" {S(3.5)}/><path d="M448 540 h46 M448 550 h34" stroke="#b8c4c9" stroke-width="4"/>
    <rect x="452" y="506" width="52" height="20" fill="#e23b3b" {S(3.5)}/>
    <path d="M4 686 q118 -40 216 0 l8 76 q-114 30 -224 0Z" fill="#7ec8e3" {S(5)}/>
    <path d="M8 724 q102 -26 200 0" fill="none" stroke="#4a9ec4" stroke-width="6"/>
    <rect x="26" y="646" width="104" height="50" rx="20" fill="#ffffff" {S(4.5)}/>
    <rect y="742" width="600" height="158" fill="#d9c98a"/>
    <path d="M0 742 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 800 H600 M0 856 H600 M150 742 V900 M450 742 V900" stroke="#b3a05e" stroke-width="5"/>
    <ellipse cx="300" cy="852" rx="150" ry="24" fill="#000" opacity=".14"/>'''
    body=f'''
    <!-- short knock-kneed legs: knees together, calves out -->
    <path d="M250 638 h42 l8 62 l-22 88 h-34 l14 -88Z" fill="{SKIN}" {S(5)}/>
    <path d="M310 638 h42 l-6 62 l22 88 h-34 l-20 -88Z" fill="{SKIN}" {S(5)}/>
    <path d="M282 700 q18 12 36 0" fill="none" stroke="{SKIN_SH}" stroke-width="6"/>
    {sock(250,750,32,54)}{sock(324,750,32,54)}
    <g transform="rotate(-14 252 838)">{shoe(252,838,"#e23b3b",-1)}</g>
    <g transform="rotate(14 350 838)">{shoe(350,838,"#e23b3b",1)}</g>
    <!-- shorts -->
    <path d="M230 548 h140 l8 100 h-62 l-16 -48 l-16 48 h-62Z" fill="#274b9f" {S(5.5)}/>
    <path d="M230 548 h140 l2 23 h-144Z" fill="#1d3a7d"/>
    <path d="M246 584 q17 13 32 3 M358 584 q-17 13 -32 3" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- SLUMPED torso: drooped shoulders, hunched back, belly out -->
    <path d="M300 402 q52 -2 78 40 q24 58 16 122 q-94 20 -188 0 q-8 -64 16 -122 q26 -42 78 -40Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M338 408 q34 14 44 48 q12 52 6 106 q-26 8 -52 10Z" fill="#f0b90b" opacity=".7"/>
    <path d="M270 400 l30 30 l30 -30 l17 22 l-47 34 l-47 -34Z" fill="#ffffff" {S(4.5)}/>
    <path d="M300 456 v52" stroke="{O}" stroke-width="4"/>
    <circle cx="300" cy="472" r="5" fill="#fff" {S(3)}/><circle cx="300" cy="496" r="5" fill="#fff" {S(3)}/>
    <path d="M248 532 q52 15 104 0" fill="none" stroke="#d99a06" stroke-width="5"/>
    <!-- drooped sleeve caps sliding down shoulders -->
    <path d="M224 438 q-44 10 -46 50 q22 20 52 6 l4 -38Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M376 438 q44 10 46 50 q-22 20 -52 6 l-4 -38Z" fill="#ffd21f" {S(5.5)}/>
    <!-- limp arms hanging past shorts -->
    <path d="M188 480 q-14 78 8 140 l34 -6 q-18 -66 -10 -128Z" fill="{SKIN}" {S(5)}/>
    <path d="M412 480 q14 78 -8 140 l-34 -6 q18 -66 10 -128Z" fill="{SKIN}" {S(5)}/>
    <!-- limp open hands: palm, graduated fingers hanging/curling, thumb inner -->
    <path d="M186 606 q26 -12 46 2 l-4 34 q-22 12 -42 -2Z" fill="{SKIN}" {S(4.5)}/>
    {finger(194,632,192,652,196,668,15)}
    {finger(208,636,207,658,211,676,16)}
    {finger(222,634,223,654,226,670,15)}
    {finger(234,628,237,644,239,658,13)}
    {finger(230,612,242,622,240,638,16)}
    <path d="M368 608 q20 -14 46 -2 l0 34 q-20 14 -42 2Z" fill="{SKIN}" {S(4.5)}/>
    {finger(406,632,408,652,404,668,15)}
    {finger(392,636,393,658,389,676,16)}
    {finger(378,634,377,654,374,670,15)}
    {finger(366,628,363,644,361,658,13)}
    {finger(370,612,358,622,360,638,16)}
    '''
    tears=f'''<g fill="#5ec8f2" {S(3.5)}>
    <path d="M150 296 q-30 24 -20 46 q18 12 32 -6 q8 -22 -12 -40Z"/>
    <path d="M450 296 q30 24 20 46 q-18 12 -32 -6 q-8 -22 12 -40Z"/>
    <path d="M176 372 q-16 22 -6 36 q15 7 22 -10 q3 -16 -16 -26Z"/>
    <path d="M424 372 q16 22 6 36 q-15 7 -22 -10 q-3 -16 16 -26Z"/></g>
    <path d="M230 344 q-4 30 4 48 M370 344 q4 30 -4 48" fill="none" stroke="#5ec8f2" stroke-width="7"/>'''
    head=f'''
    <g transform="rotate(-3 300 290)">
    <path d="M284 380 h32 l3 34 q-19 10 -38 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="196" cy="312" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="404" cy="312" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <!-- HUGE round head -->
    <path d="M300 182 q104 0 104 104 q0 96 -104 108 q-104 -12 -104 -108 q0 -104 104 -104Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M362 208 q42 34 42 86 q0 62 -44 88 q30 -88 2 -174Z" fill="{SKIN_SH}" opacity=".38"/>
    <!-- STRAIGHT bangs: flat horizontal fringe line + small top tufts -->
    <path d="M196 302 q-8 -96 62 -118 l-8 -20 q24 2 38 16 q12 -20 36 -22 q-2 14 8 24 q14 -14 34 -12 l-10 22 q44 24 48 110 q-2 -26 -10 -40 l-188 0 q-8 14 -10 40Z" fill="{HAIR}" {S(5.5)}/>
    <path d="M214 250 h172 M238 218 q62 -22 124 0" fill="none" stroke="{HAIR_SH}" stroke-width="5"/>
    <!-- worried brows slanting up to centre, inside lens tops -->
    <path d="M212 282 q28 -16 54 -4 M334 278 q26 -12 54 4" fill="none" stroke="{O}" stroke-width="6"/>
    <!-- small eyes glancing up, squeezed lower lids -->
    <ellipse cx="240" cy="312" rx="12" ry="17" fill="#fff"/>
    <ellipse cx="360" cy="312" rx="12" ry="17" fill="#fff"/>
    <ellipse cx="234" cy="304" rx="6" ry="10" fill="{O}"/><ellipse cx="354" cy="304" rx="6" ry="10" fill="{O}"/>
    <circle cx="236" cy="299" r="2.6" fill="#fff"/><circle cx="356" cy="299" r="2.6" fill="#fff"/>
    <path d="M222 332 q18 11 36 0 M342 332 q18 11 36 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- HUGE round glasses, lenses wider than cheeks, clear bridge gap -->
    <circle cx="242" cy="310" r="56" fill="#ffffff" opacity=".16"/>
    <circle cx="358" cy="310" r="56" fill="#ffffff" opacity=".16"/>
    <circle cx="242" cy="310" r="56" fill="none" stroke="{O}" stroke-width="8"/>
    <circle cx="358" cy="310" r="56" fill="none" stroke="{O}" stroke-width="8"/>
    <path d="M298 300 q2 -8 4 0" fill="none" stroke="{O}" stroke-width="7"/>
    <path d="M186 302 L200 298 M414 302 L400 298" stroke="{O}" stroke-width="7"/>
    <path d="M212 272 q-15 22 -11 46 M390 272 q15 22 11 46" fill="none" stroke="#ffffff" stroke-width="7" opacity=".6"/>
    <path d="M298 344 q7 8 0 13" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- wavy cry mouth below glasses -->
    <path d="M266 368 q11 -11 22 0 q11 11 22 0 q11 -11 22 0 q-2 24 -33 26 q-31 -2 -33 -26Z" fill="#a63a4a" {S(4.5)}/>
    <path d="M283 386 q17 8 34 0 q-5 10 -17 10 q-12 0 -17 -10Z" fill="#ff8fa3"/>
    <ellipse cx="222" cy="362" rx="15" ry="8" fill="#f49a8a" opacity=".8"/>
    <ellipse cx="378" cy="362" rx="15" ry="8" fill="#f49a8a" opacity=".8"/>
    </g>{tears}'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{nob_bg_depth()}{back_separation()}{contact([(252,850,58),(350,850,58)])}{body}{head}{nob_detail()}{fg_room()}{finish()}{nameplate("NOBITA","#ffd21f")}</svg>'

for name,fn in [("dekisugi",dekisugi),("shizuka",shizuka),("nobita",nobita)]:
    open(os.path.join(OUT,name+".svg"),"w").write(fn())
    print(name,"ok")
