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


# ---------------- SHIZUKA PEAK REDO (violin under jaw, natural fingers) ----------------
def shizuka():
    # BG: Japanese residential street on the way to school (peak detail, left kept clear for violin/bow)
    bg=sky("#6fd0f5")+distant()+cloud(120,96,.85)+cloud(468,86,.95)
    # distant low houses left (below violin scroll/bow tip)
    bg+=house(-58,392,190,170,"#4a7fb5","#ffe9c4")
    # main house right: tiled roof, windows, door, nameplate, mailbox
    bg+=house(392,286,238,262,"#b5652f","#fff0dc")
    bg+=f'''<rect x="404" y="452" width="30" height="66" rx="4" fill="#fff8e6" {S(3.5)}/>
    <path d="M419 466 v38 M411 480 h16 M411 496 h16" stroke="{O}" stroke-width="3.5"/>
    <rect x="448" y="492" width="42" height="34" rx="5" fill="#c93b3b" {S(3.5)}/>
    <path d="M454 502 h30" stroke="#fff" stroke-width="5"/><circle cx="482" cy="516" r="4" fill="#ffd94d" {S(2.5)}/>
    <path d="M392 548 h238" stroke="#8a6a3a" stroke-width="8"/>'''
    bg+=pole(562,120,470)
    bg+=tree(516,438,.72)
    # school-crossing sign left-low + stone wall + picket fence right
    bg+=f'''<path d="M52 742 V586" stroke="{O}" stroke-width="8"/>
    <path d="M52 540 L92 586 L52 632 L12 586Z" fill="#ffd21f" {S(4.5)}/>
    <circle cx="44" cy="578" r="6" fill="{O}"/><path d="M44 584 l-6 18 M44 590 l12 8 M38 602 l-8 14 M38 602 l12 12" stroke="{O}" stroke-width="4.5"/>
    <circle cx="64" cy="584" r="5" fill="{O}"/><path d="M64 589 l4 14 M68 603 l-6 12 M68 603 l10 10" stroke="{O}" stroke-width="4"/>
    <rect x="-6" y="688" width="196" height="54" fill="#b8a888" {S(4)}/>
    <path d="M-6 715 h196 M42 688 v27 M104 688 v27 M72 715 v27 M140 715 v27" stroke="#8a7a5c" stroke-width="3.5"/>'''
    bg+=fence(388,646,7)+bush(96,700,.95)+bush(512,716,.8)+petals(8)
    bg+=f'''<g><rect x="470" y="668" width="56" height="48" rx="7" fill="#c96f4a" {S(4)}/>
    <path d="M470 682 h56" stroke="{O}" stroke-width="3.5"/>
    <circle cx="486" cy="654" r="14" fill="#ff7fae" {S(3)}/><circle cx="510" cy="646" r="12" fill="#ffb84d" {S(3)}/><circle cx="498" cy="664" r="10" fill="#c99aff" {S(3)}/>
    <path d="M486 668 q2 -12 -2 -20 M510 668 q0 -12 2 -22" stroke="#2e7d27" stroke-width="4" fill="none"/></g>'''
    HAIRB="#5a3418"; HAIRB_SH="#8a5a33"
    # BODY: dress, legs (one foot stepped), red buckle shoes (1979 canon)
    body=f'''
    <path d="M272 626 h36 l-4 158 h-32Z" fill="{SKIN}" {S(5)}/>
    <path d="M330 626 h36 l16 152 h-34Z" fill="{SKIN}" {S(5)}/>
    <path d="M304 646 l-2 138 h-12 l2 -138Z" fill="{SKIN_SH}" opacity=".4"/>
    {sock(268,744,33,58)}{sock(346,742,33,58)}
    <g transform="translate(272,836)"><path d="M-38 10 q-8 -32 24 -37 l42 -2 q28 4 28 26 q0 15 -22 15Z" fill="#d93b4a" {S(5)}/><path d="M-38 12 h94" stroke="#fff" stroke-width="8"/><path d="M-38 14 h94" stroke="{O}" stroke-width="3.5"/><rect x="-16" y="-32" width="56" height="14" rx="7" fill="#e85d6a" {S(4)}/><rect x="6" y="-31" width="15" height="12" fill="#ffd94d" {S(3)}/><path d="M-24 -22 q28 -10 56 -6" fill="none" stroke="#ffb3ba" stroke-width="5" opacity=".8"/></g>
    <g transform="translate(362,840)"><path d="M-38 10 q-8 -32 24 -37 l42 -2 q28 4 28 26 q0 15 -22 15Z" fill="#d93b4a" {S(5)}/><path d="M-38 12 h94" stroke="#fff" stroke-width="8"/><path d="M-38 14 h94" stroke="{O}" stroke-width="3.5"/><rect x="-16" y="-32" width="56" height="14" rx="7" fill="#e85d6a" {S(4)}/><rect x="6" y="-31" width="15" height="12" fill="#ffd94d" {S(3)}/><path d="M-24 -22 q28 -10 56 -6" fill="none" stroke="#ffb3ba" stroke-width="5" opacity=".8"/></g>
    <!-- A-line dress: fitted bodice, waist seam, flared pleated skirt, white hem stripe -->
    <path d="M262 372 q58 -24 116 0 l12 104 l58 158 q-128 36 -256 0 l58 -158Z" fill="#ff8fb2" {S(5.5)}/>
    <path d="M346 368 q28 10 32 30 l10 80 l56 152 q-30 11 -62 15Z" fill="#ef6f97" opacity=".6"/>
    <path d="M200 600 q120 34 240 0 l8 34 q-128 38 -256 0Z" fill="#ffffff" {S(4.5)}/>
    <path d="M254 468 q66 17 132 0 l4 24 q-70 18 -140 0Z" fill="#ef6f97" {S(4)}/>
    <path d="M282 496 q-16 54 -30 104 M320 498 q0 56 -2 106 M358 496 q16 54 30 104" fill="none" stroke="#e55d8c" stroke-width="4" opacity=".65"/>
    <path d="M272 404 q-6 30 0 58 M368 404 q6 30 0 58" fill="none" stroke="#e55d8c" stroke-width="4" opacity=".6"/>
    <!-- white Peter-Pan collar + chest bow -->
    <path d="M278 352 q42 30 84 0 l10 30 q-52 34 -104 0Z" fill="#ffffff" {S(4.5)}/>
    <g><path d="M320 394 l-34 -18 q-12 20 0 36Z M320 394 l34 -18 q12 20 0 36Z" fill="#ffffff" {S(4.5)}/>
    <circle cx="320" cy="394" r="11" fill="#ffe3ee" {S(4)}/>
    <path d="M312 404 l-7 26 l14 -7 l8 12 l5 -30" fill="#ffffff" {S(4)}/></g>
    '''
    # ARMS: single bent tapered shapes (shoulder-elbow-wrist), small puff sleeves
    arms=f'''
    <path d="M262 392 q-52 40 -76 100 q-6 18 12 22 q16 3 24 -14 q20 -48 56 -84Z" fill="{SKIN}" {S(5)}/>
    <path d="M188 502 q-22 -70 -28 -158 l34 -6 q8 82 16 150 q2 18 -22 14Z" fill="{SKIN}" {S(5)}/>
    <path d="M378 392 q56 32 88 84 q10 16 -6 26 q-15 9 -28 -6 q-30 -42 -68 -70Z" fill="{SKIN}" {S(5)}/>
    <path d="M458 490 q-52 2 -104 -28 l14 -30 q46 26 92 28 q18 2 16 16 q-2 13 -18 14Z" fill="{SKIN}" {S(5)}/>
    <path d="M242 400 q-4 -32 28 -39 q30 -6 35 22 q3 22 -18 29 q-32 9 -45 -12Z" fill="#ffa9c2" {S(5.5)}/>
    <path d="M398 400 q4 -32 -28 -39 q-30 -6 -35 22 q-3 22 18 29 q32 9 45 -12Z" fill="#ffa9c2" {S(5.5)}/>
    <path d="M246 408 q20 11 42 2 M352 410 q20 9 42 -2" fill="none" stroke="{O}" stroke-width="4"/>
    '''
    # VIOLIN big, beside face: tailpiece/chinrest under left jaw, scroll far left at eye level
    violin=f'''
    <ellipse cx="238" cy="402" rx="36" ry="10" transform="rotate(-24 238 402)" fill="#000" opacity=".18"/>
    <g transform="translate(205,312) rotate(-62) scale(0.98)">
      <path d="M-12 -118 h24 v66 h-24Z" fill="#7a3d14" {S(4)}/>
      <path d="M-36 -54 q36 -17 72 0 q23 11 15 36 q-6 17 -19 26 q21 15 23 40 q2 36 -55 42 q-57 -6 -55 -42 q2 -25 23 -40 q-13 -9 -19 -26 q-8 -25 15 -36Z" fill="#b45f24" {S(6)}/>
      <path d="M-27 -46 q27 -13 54 0 q17 9 11 28 q-5 14 -15 21 q17 13 18 33 q1 28 -41 34 q-42 -6 -41 -34 q1 -20 18 -33 q-10 -7 -15 -21 q-6 -19 11 -28Z" fill="#d9822e"/>
      <path d="M32 -48 q19 13 13 36 q-5 15 -17 23 q19 15 21 38 q0 26 -32 36 q28 -66 15 -133Z" fill="#8a4514" opacity=".55"/>
      <path d="M-30 -40 q-12 26 -4 52" fill="none" stroke="#f0a04a" stroke-width="6" opacity=".8"/>
      <path d="M-42 8 q-9 21 2 40 M42 8 q9 21 -2 40" fill="none" stroke="#5a2c0c" stroke-width="5"/>
      <path d="M-36 2 q-11 17 -2 36 M36 2 q11 17 2 36" fill="none" stroke="{O}" stroke-width="6"/>
      <circle cx="-37" cy="0" r="4.5" fill="{O}"/><circle cx="37" cy="0" r="4.5" fill="{O}"/>
      <path d="M-12 -120 h24 l10 148 h-44Z" fill="#2b2118" {S(4)}/>
      <rect x="-22" y="26" width="44" height="11" rx="3" fill="#e8c898" {S(3.5)}/>
      <path d="M-18 37 l-6 13 M18 37 l6 13" stroke="#7a3d14" stroke-width="6"/>
      <path d="M-17 47 h34 l-8 38 h-18Z" fill="#3a2417" {S(4)}/>
      <circle cx="-8" cy="60" r="3.5" fill="#c9c9c9"/><circle cx="0" cy="62" r="3.5" fill="#c9c9c9"/><circle cx="8" cy="60" r="3.5" fill="#c9c9c9"/>
      <ellipse cx="-32" cy="72" rx="26" ry="15" fill="#3a2417" {S(4)}/>
      <ellipse cx="-32" cy="69" rx="18" ry="9" fill="#5a3a22"/>
      <circle cx="0" cy="92" r="7" fill="#3a2417" {S(3.5)}/>
      <path d="M-9 -114 L-7 52 M-3 -114 L-2 54 M3 -114 L2 54 M9 -114 L7 52" stroke="#f7e7c3" stroke-width="2.4"/>
      <rect x="-13" y="-122" width="26" height="7" fill="#e8c898" {S(3)}/>
      <path d="M-13 -120 h26 l-3 -38 h-20Z" fill="#7a3d14" {S(4)}/>
      <path d="M-22 -130 h10 M12 -130 h10 M-22 -145 h10 M12 -145 h10" stroke="{O}" stroke-width="7"/>
      <circle cx="0" cy="-170" r="17" fill="#b45f24" {S(4.5)}/>
      <path d="M0 -170 m-10 0 a10 10 0 1 1 10 10 a5.5 5.5 0 1 0 -5.5 -5.5" fill="none" stroke="{O}" stroke-width="3.5"/>
    </g>'''
    # HEAD tilted left/down, jaw settling toward chinrest
    head=f'''<g transform="rotate(-7 320 340)">
    <!-- twin bunches: separate, tied high at sides, flare then curl tip at jaw -->
    <path d="M246 196 q-56 -14 -76 34 q-16 40 8 68 q-20 30 6 52 q30 24 52 -10 q18 -28 16 -84 q-1 -48 -6 -60Z" fill="{HAIRB}" {S(5.5)}/>
    <path d="M394 196 q56 -14 76 34 q16 40 -8 68 q20 30 -6 52 q-30 24 -52 -10 q-18 -28 -16 -84 q1 -48 6 -60Z" fill="{HAIRB}" {S(5.5)}/>
    <path d="M196 238 q-14 48 4 92 M218 226 q-10 52 2 100 M444 238 q14 48 -4 92 M422 226 q10 52 -2 100 M206 336 q12 14 28 10 M434 336 q-12 14 -28 10" fill="none" stroke="{HAIRB_SH}" stroke-width="5"/>
    <path d="M304 312 h32 l3 40 q-19 11 -38 0Z" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="238" cy="256" rx="15" ry="21" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="402" cy="256" rx="15" ry="21" fill="{SKIN}" {S(4.5)}/>
    <!-- round Fujiko face, wide low cheeks, soft chin -->
    <path d="M320 148 q88 0 88 86 q0 78 -88 90 q-88 -12 -88 -90 q0 -86 88 -86Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M374 172 q34 30 34 70 q0 50 -40 72 q26 -72 6 -142Z" fill="{SKIN_SH}" opacity=".32"/>
    <!-- scalloped bangs + side locks -->
    <path d="M232 250 q-10 -98 88 -102 q98 4 88 102 q-4 -42 -28 -58 q2 20 -10 30 q-14 -30 -50 -30 q-36 0 -50 30 q-12 -10 -10 -30 q-24 16 -28 58Z" fill="{HAIRB}" {S(5.5)}/>
    <path d="M266 174 q54 -24 108 0 M282 160 q38 -14 76 0" fill="none" stroke="{HAIRB_SH}" stroke-width="5"/>
    <!-- pink bows at bunch ties -->
    <g><path d="M240 200 l-46 -28 q-16 30 2 54Z M240 200 l34 -40 q22 26 6 54Z" fill="#ff5d8f" {S(4.5)}/><circle cx="240" cy="200" r="12" fill="#ff8fb2" {S(4)}/><path d="M226 186 q6 12 2 26 M254 184 q-4 14 0 28" fill="none" stroke="#d93b6a" stroke-width="3.5"/></g>
    <g><path d="M400 200 l46 -28 q16 30 -2 54Z M400 200 l-34 -40 q-22 26 -6 54Z" fill="#ff5d8f" {S(4.5)}/><circle cx="400" cy="200" r="12" fill="#ff8fb2" {S(4)}/><path d="M414 186 q-6 12 -2 26 M386 184 q4 14 0 28" fill="none" stroke="#d93b6a" stroke-width="3.5"/></g>
    <!-- soft arched brows -->
    <path d="M256 238 q24 -13 46 -3 M338 235 q22 -10 46 3" fill="none" stroke="{O}" stroke-width="5"/>
    <!-- Fujiko eyes: big black ovals, highlight, upper lid, lashes -->
    <ellipse cx="279" cy="270" rx="18" ry="24" fill="#fff" {S(4)}/>
    <ellipse cx="361" cy="270" rx="18" ry="24" fill="#fff" {S(4)}/>
    <ellipse cx="279" cy="271" rx="13" ry="21" fill="#1c1410"/>
    <ellipse cx="361" cy="271" rx="13" ry="21" fill="#1c1410"/>
    <circle cx="273" cy="260" r="4.5" fill="#fff"/><circle cx="355" cy="260" r="4.5" fill="#fff"/>
    <circle cx="285" cy="282" r="2.8" fill="#fff"/><circle cx="367" cy="282" r="2.8" fill="#fff"/>
    <path d="M260 252 q19 -12 38 -2 M342 250 q19 -10 38 2" fill="none" stroke="{O}" stroke-width="5"/>
    <path d="M261 254 l-14 -9 M381 254 l14 -9" stroke="{O}" stroke-width="5"/>
    <path d="M318 288 q7 8 0 13" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- joyful open smile: she loves this (however it sounds) -->
    <path d="M298 308 q22 20 44 0 q-4 25 -22 25 q-18 0 -22 -25Z" fill="#a63a4a" {S(4)}/>
    <path d="M309 325 q11 7 22 0 q-4 8 -11 8 q-7 0 -11 -8Z" fill="#ff8fa3"/>
    <ellipse cx="256" cy="300" rx="17" ry="9" fill="#f49a8a" opacity=".9"/>
    <ellipse cx="384" cy="300" rx="17" ry="9" fill="#f49a8a" opacity=".9"/>
    </g>'''
    # BOW + HANDS: hair crosses strings at bridge; fingers drape/curl, graduated, merged bases
    perf=f'''
    <path d="M132 184 L330 458" stroke="#fff6e0" stroke-width="4.5"/>
    <path d="M122 174 L320 448" stroke="#4a2a0e" stroke-width="8" stroke-linecap="round"/>
    <path d="M122 174 l-4 18 l18 -6Z" fill="#e8c898" {S(3)}/>
    <rect x="296" y="424" width="34" height="15" rx="5" transform="rotate(55 313 432)" fill="#2b2118" {S(3.5)}/>
    <circle cx="334" cy="460" r="8" fill="#2b2118" {S(3.5)}/>
    <!-- LEFT hand: palm under neck (behind), 4 graduated fingers curl over fingerboard -->
    <path d="M158 330 q-24 2 -30 -20 q-4 -20 14 -28 l24 8 q12 22 -8 40Z" fill="{SKIN}" {S(4.5)}/>
    <path d="M182 272 q13 -3 16 9 q2 15 -10 24 q-11 7 -18 -3 q-4 -20 12 -30Z" fill="{SKIN}" {S(4)}/>
    <path d="M164 264 q13 -4 17 8 q3 16 -9 26 q-11 8 -19 -2 q-5 -21 11 -32Z" fill="{SKIN}" {S(4)}/>
    <path d="M147 258 q12 -4 16 7 q4 15 -7 25 q-10 9 -18 0 q-6 -20 9 -32Z" fill="{SKIN}" {S(4)}/>
    <path d="M132 254 q10 -3 13 6 q3 12 -6 20 q-8 7 -14 -1 q-4 -16 7 -25Z" fill="{SKIN}" {S(4)}/>
    <path d="M176 286 q5 7 3 14 M158 280 q5 8 3 15 M141 274 q5 7 3 14" fill="none" stroke="{SKIN_SH}" stroke-width="3"/>
    <!-- RIGHT hand: palm elongated along bow, fingers wrap diagonally over stick, thumb under frog -->
    <path d="M298 420 q28 -16 46 0 q14 13 6 32 q-9 18 -32 18 q-22 0 -28 -20 q-5 -19 8 -30Z" fill="{SKIN}" {S(4.5)}/>
    <path d="M306 462 q14 12 12 26 q-12 8 -22 -2 q-6 -14 10 -24Z" fill="{SKIN}" {S(4)}/>
    <path d="M324 454 q15 11 14 25 q-11 9 -22 0 q-7 -14 8 -25Z" fill="{SKIN}" {S(4)}/>
    <path d="M341 444 q15 9 15 23 q-10 10 -21 2 q-8 -13 6 -25Z" fill="{SKIN}" {S(4)}/>
    <path d="M296 448 q-15 6 -14 20 q11 10 24 2 q4 -14 -10 -22Z" fill="{SKIN}" {S(4)}/>
    <path d="M340 418 q13 -11 23 -6 q5 11 -6 18 q-13 5 -20 -3 q-3 -5 3 -9Z" fill="{SKIN}" {S(4)}/>
    <path d="M312 468 q6 7 12 9 M330 460 q6 7 12 8" fill="none" stroke="{SKIN_SH}" stroke-width="3"/>
    <path d="M300 424 L330 466" stroke="#4a2a0e" stroke-width="6" stroke-linecap="round" opacity=".9"/>
    '''
    def note(x,y,sc,c):
        return f'<g transform="translate({x},{y}) scale({sc})"><ellipse cx="0" cy="0" rx="13" ry="9" transform="rotate(-18)" fill="{c}"/><path d="M11 -3 V-46 q16 3 18 18 q-8 -8 -18 -8" fill="{c}"/></g>'
    notes=note(490,232,1.25,O)+note(542,336,.85,"#e55d8c")+note(52,152,.8,"#e55d8c")+sparkle(492,196,.9,"#ff8fb2")+sparkle(84,196,.7,"#ff8fb2")
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{ground("#f6e3c2",cross=True)}{shi_bg_depth()}{haze()}{back_separation()}{contact([(272,850,58),(362,854,58)])}{body}{arms}{head}{violin}{perf}{notes}{fg_outdoor()}{finish()}{nameplate("SHIZUKA","#ff5d8f")}</svg>'

# ---------------- NOBITA PEAK REDO (hunched cry, glasses slipping) ----------------
def nobita():
    # BG: Nobita's room / house interior (peak): window to street, desk+0 paper, futon, shelf, randoseru
    bg=f'''<rect width="600" height="900" fill="#ffe9c9"/>
    <rect width="600" height="118" fill="#f7d9a8"/><path d="M0 118 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 44 h600 M0 82 h600" stroke="#e3bd7e" stroke-width="4"/>
    <!-- window: street view - neighbour roof, pole wires, hills, sun -->
    <rect x="398" y="138" width="178" height="220" fill="#8fd8f2" {S(5)}/>
    <circle cx="536" cy="182" r="21" fill="#ffd94d" {S(3.5)}/>
    <path d="M398 300 l44 -52 l52 34 l40 -44 l42 40 v80 h-178Z" fill="#57b83e" {S(3.5)}/>
    <path d="M420 316 l34 -30 l34 30 v42 h-68Z" fill="#fff0dc" {S(3.5)}/>
    <path d="M412 290 l42 -34 l42 34Z" fill="#b5652f" {S(3.5)}/>
    <path d="M552 358 V210 M534 228 h36 M540 248 h24" stroke="{O}" stroke-width="5"/>
    <path d="M398 224 Q480 196 576 218 M398 246 Q486 220 576 240" fill="none" stroke="{O}" stroke-width="2.5"/>
    <path d="M487 138 v220 M398 248 h178" stroke="{O}" stroke-width="4"/>
    <path d="M398 138 h46 q-10 112 4 220 h-50Z" fill="#7ec8e3" {S(4)}/>
    <path d="M576 138 h-46 q10 112 -4 220 h50Z" fill="#7ec8e3" {S(4)}/>
    <path d="M388 128 h198" stroke="#8a5a33" stroke-width="9"/>
    <!-- clock + calendar -->
    <circle cx="92" cy="192" r="43" fill="#ffffff" {S(5)}/>
    <path d="M92 158 v8 M92 218 v8 M58 192 h8 M118 192 h8" stroke="{O}" stroke-width="4"/>
    <path d="M92 192 v-27 M92 192 l19 11" stroke="{O}" stroke-width="5"/>
    <rect x="162" y="148" width="76" height="96" fill="#ffffff" {S(4)}/><rect x="162" y="148" width="76" height="25" fill="#e23b3b" {S(3.5)}/>
    <path d="M174 190 h52 M174 208 h52 M174 226 h34" stroke="#b8c4c9" stroke-width="5"/>
    <circle cx="222" cy="222" r="11" fill="none" stroke="#e23b3b" stroke-width="4"/>
    <!-- bookshelf: manga rows, alarm clock -->
    <rect x="16" y="298" width="120" height="304" fill="#a06a3b" {S(5)}/>
    <path d="M16 398 h120 M16 498 h120" stroke="{O}" stroke-width="5"/>
    '''
    for i,c in enumerate(["#e23b3b","#2e9be6","#ffd21f","#57b83e","#ff8fb2","#8a5a8e"]):
        bg+=f'<rect x="{26+i*17}" y="320" width="14" height="72" fill="{c}" {S(2.5)}/><path d="M{29+i*17} 334 h8" stroke="#fff" stroke-width="3"/>'
    for i,c in enumerate(["#2e9be6","#ff8c42","#57b83e","#e23b3b"]):
        bg+=f'<rect x="{28+i*20}" y="422" width="16" height="70" fill="{c}" {S(2.5)}/>'
    bg+=f'''<path d="M104 492 l10 -58 l16 4 l-12 54Z" fill="#ffd21f" {S(3)}/>
    <circle cx="74" cy="550" r="31" fill="#ffd94d" {S(4)}/>
    <circle cx="52" cy="524" r="10" fill="#ffd94d" {S(3.5)}/><circle cx="96" cy="524" r="10" fill="#ffd94d" {S(3.5)}/>
    <path d="M74 550 v-18 M74 550 l13 8" stroke="{O}" stroke-width="4"/>
    <!-- study desk: green lamp, books, THE 0-mark test paper -->
    <rect x="418" y="562" width="170" height="22" fill="#a06a3b" {S(4.5)}/>
    <path d="M434 584 v148 M574 584 v148" stroke="{O}" stroke-width="10"/>
    <rect x="446" y="592" width="114" height="54" fill="#c98d54" {S(4)}/><circle cx="503" cy="619" r="6" fill="#ffd94d" {S(3)}/>
    <path d="M544 562 l-10 -66" stroke="{O}" stroke-width="7"/>
    <path d="M502 500 l66 -18 l11 35 l-66 17Z" fill="#57b83e" {S(4.5)}/><circle cx="536" cy="523" r="9" fill="#fff3a0"/>
    <rect x="428" y="524" width="74" height="38" rx="3" transform="rotate(-6 465 543)" fill="#ffffff" {S(3.5)}/>
    <circle cx="482" cy="540" r="13" fill="none" stroke="#e23b3b" stroke-width="5"/>
    <path d="M438 536 h26 M438 548 h20" stroke="#b8c4c9" stroke-width="4"/>
    <rect x="452" y="500" width="54" height="20" fill="#e23b3b" {S(3.5)}/>
    <rect x="458" y="482" width="46" height="18" fill="#2e9be6" {S(3.5)}/>
    <!-- randoseru school bag by desk -->
    <g><rect x="512" y="650" width="72" height="84" rx="14" fill="#c93b3b" {S(4.5)}/>
    <path d="M512 682 q36 18 72 0 v-18 q-36 -14 -72 0Z" fill="#a82c2c" {S(4)}/>
    <rect x="538" y="686" width="20" height="14" rx="3" fill="#ffd94d" {S(3)}/>
    <path d="M524 650 q24 -20 48 0" fill="none" stroke="{O}" stroke-width="6"/></g>
    <!-- futon + pillow left -->
    <path d="M2 688 q120 -42 220 0 l8 78 q-118 32 -228 0Z" fill="#7ec8e3" {S(5)}/>
    <path d="M6 726 q106 -28 206 0 M10 752 q100 -24 196 0" fill="none" stroke="#4a9ec4" stroke-width="6"/>
    <rect x="24" y="646" width="108" height="52" rx="21" fill="#ffffff" {S(4.5)}/>
    <path d="M38 660 q40 12 80 0" fill="none" stroke="#d9e2ea" stroke-width="5"/>
    <!-- tatami floor + crumpled paper balls -->
    <rect y="742" width="600" height="158" fill="#d9c98a"/>
    <path d="M0 742 H600" stroke="{O}" stroke-width="5"/>
    <path d="M0 800 H600 M0 856 H600 M150 742 V900 M450 742 V900" stroke="#b3a05e" stroke-width="5"/>
    <circle cx="150" cy="820" r="16" fill="#f2ede2" {S(3.5)}/><path d="M138 812 q12 8 24 2 M142 828 q10 -8 20 -4" fill="none" stroke="#b8c4c9" stroke-width="3"/>
    <circle cx="468" cy="796" r="13" fill="#f2ede2" {S(3.5)}/><path d="M458 790 q10 6 20 2" fill="none" stroke="#b8c4c9" stroke-width="3"/>
    <ellipse cx="300" cy="854" rx="152" ry="24" fill="#000" opacity=".14"/>'''
    body=f'''
    <!-- knock-kneed legs: knees pressed together centre, calves splay out, toes in -->
    <path d="M252 636 h44 l6 58 l-26 94 h-36 l20 -94Z" fill="{SKIN}" {S(5)}/>
    <path d="M306 636 h44 l-8 58 l28 94 h-36 l-24 -94Z" fill="{SKIN}" {S(5)}/>
    <path d="M284 692 q17 13 34 0" fill="none" stroke="{SKIN_SH}" stroke-width="6"/>
    {sock(244,748,32,54)}{sock(330,748,32,54)}
    <g transform="rotate(-16 246 840)">{shoe(246,840,"#2e6fd6",-1)}</g>
    <g transform="rotate(16 358 840)">{shoe(358,840,"#2e6fd6",1)}</g>
    <!-- navy shorts, sagging -->
    <path d="M228 546 h146 l10 102 h-64 l-18 -50 l-18 50 h-64Z" fill="#274b9f" {S(5.5)}/>
    <path d="M228 546 h146 l2 24 h-150Z" fill="#1d3a7d"/>
    <path d="M244 584 q18 14 34 3 M362 584 q-18 14 -34 3" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- HUNCHED torso: rolled-forward drooped shoulders, rounded back, belly out, neck swallowed -->
    <path d="M300 408 q66 -4 92 44 q22 52 12 112 q-104 22 -208 0 q-10 -60 12 -112 q26 -48 92 -44Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M344 416 q36 16 46 52 q12 50 6 94 q-28 9 -56 11Z" fill="#f0b90b" opacity=".7"/>
    <path d="M240 452 q60 26 120 0" fill="none" stroke="#d99a06" stroke-width="5" opacity=".8"/>
    <path d="M246 534 q54 16 108 0" fill="none" stroke="#d99a06" stroke-width="5"/>
    <!-- white polo collar squashed by bowed head -->
    <path d="M264 406 l36 32 l36 -32 l18 24 l-54 36 l-54 -36Z" fill="#ffffff" {S(4.5)}/>
    <path d="M300 466 v44" stroke="{O}" stroke-width="4"/>
    <circle cx="300" cy="480" r="5" fill="#fff" {S(3)}/><circle cx="300" cy="502" r="5" fill="#fff" {S(3)}/>
    <!-- limp arms: drooped sleeve caps low on arm, slight inward bend, hang past shorts -->
    <path d="M216 452 q-42 24 -38 68 q27 15 54 -4 l0 -46Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M384 452 q42 24 38 68 q-27 15 -54 -4 l0 -46Z" fill="#ffd21f" {S(5.5)}/>
    <path d="M186 498 q-12 70 10 128 l34 -8 q-18 -60 -12 -118Z" fill="{SKIN}" {S(5)}/>
    <path d="M414 498 q12 70 -10 128 l-34 -8 q18 -60 12 -118Z" fill="{SKIN}" {S(5)}/>
    <path d="M196 556 q12 8 26 4 M404 556 q-12 8 -26 4" fill="none" stroke="{SKIN_SH}" stroke-width="4"/>
    <!-- limp hands: ONE silhouette each, graduated finger bumps hanging, thumb inner -->
    <path d="M196 616 q-14 26 -6 50 q4 12 16 10 q3 10 14 9 q9 8 18 0 q12 2 14 -12 q3 -30 -10 -52 q-24 -14 -46 -5Z" fill="{SKIN}" {S(5)}/>
    <path d="M206 650 q1 14 -2 24 M220 652 q2 14 0 26 M234 648 q3 12 2 22" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M244 626 q14 6 14 20 q-10 10 -22 2 q-4 -14 8 -22Z" fill="{SKIN}" {S(4)}/>
    <path d="M404 616 q14 26 6 50 q-4 12 -16 10 q-3 10 -14 9 q-9 8 -18 0 q-12 2 -14 -12 q-3 -30 10 -52 q24 -14 46 -5Z" fill="{SKIN}" {S(5)}/>
    <path d="M394 650 q-1 14 2 24 M380 652 q-2 14 0 26 M366 648 q-3 12 -2 22" fill="none" stroke="{O}" stroke-width="3.5"/>
    <path d="M356 626 q-14 6 -14 20 q10 10 22 2 q4 -14 -8 -22Z" fill="{SKIN}" {S(4)}/>
    '''
    # HEAD bowed down + tilted, glasses slipping down nose
    head=f'''
    <g transform="rotate(4 300 405) translate(-4,6)">
    <ellipse cx="194" cy="322" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <ellipse cx="406" cy="322" rx="17" ry="24" fill="{SKIN}" {S(4.5)}/>
    <path d="M190 314 q10 10 2 22 M410 314 q-10 10 -2 22" fill="none" stroke="{SKIN_SH}" stroke-width="3.5"/>
    <!-- HUGE round head, low over torso -->
    <path d="M300 188 q106 0 106 106 q0 98 -106 110 q-106 -12 -106 -110 q0 -106 106 -106Z" fill="{SKIN}" {S(5.5)}/>
    <path d="M364 214 q42 36 42 88 q0 64 -46 90 q32 -90 4 -178Z" fill="{SKIN_SH}" opacity=".35"/>
    <!-- straight black bangs: flat fringe with slight points, side hair to ears, small top tufts -->
    <path d="M194 312 q-10 -100 64 -122 l-8 -18 q24 0 38 14 q12 -20 36 -20 q-2 13 8 22 q15 -13 34 -11 l-10 20 q46 26 50 115 q-2 -28 -12 -44 l-24 10 l-8 -12 l-124 0 l-8 12 l-24 -10 q-10 16 -12 44Z" fill="{HAIR}" {S(5.5)}/>
    <path d="M220 252 h160 M244 220 q56 -20 112 0" fill="none" stroke="{HAIR_SH}" stroke-width="5"/>
    <!-- worried brows raised toward centre, peeking over slipping frames -->
    <path d="M216 272 q28 -16 52 -6 M332 266 q24 -10 52 6" fill="none" stroke="{O}" stroke-width="6"/>
    <!-- squeezed-shut cry eyes inside lenses -->
    <path d="M216 330 q24 -20 48 0 M336 330 q24 -20 48 0" fill="none" stroke="{O}" stroke-width="7"/>
    <path d="M224 344 q16 10 32 0 M344 344 q16 10 32 0" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- HUGE round glasses slipping down: lenses wider than cheeks, tilted, bridge gap -->
    <g transform="rotate(-3 300 330) translate(0,7)">
    <circle cx="240" cy="322" r="58" fill="#ffffff" opacity=".15"/>
    <circle cx="360" cy="322" r="58" fill="#ffffff" opacity=".15"/>
    <circle cx="240" cy="322" r="58" fill="none" stroke="{O}" stroke-width="8"/>
    <circle cx="360" cy="322" r="58" fill="none" stroke="{O}" stroke-width="8"/>
    <path d="M298 312 q2 -9 4 0" fill="none" stroke="{O}" stroke-width="7"/>
    <path d="M182 314 L198 308 M418 314 L402 308" stroke="{O}" stroke-width="7"/>
    <path d="M208 282 q-16 24 -11 50 M394 282 q16 24 11 50" fill="none" stroke="#ffffff" stroke-width="7" opacity=".55"/>
    </g>
    <path d="M298 356 q7 8 0 13" fill="none" stroke="{O}" stroke-width="4"/>
    <!-- wide wail mouth below glasses -->
    <path d="M262 378 q13 -12 25 0 q13 12 26 0 q12 -12 25 0 q-3 28 -38 30 q-35 -2 -38 -30Z" fill="#a63a4a" {S(4.5)}/>
    <path d="M281 398 q19 9 38 0 q-6 11 -19 11 q-13 0 -19 -11Z" fill="#ff8fa3"/>
    <ellipse cx="218" cy="372" rx="16" ry="8" fill="#f49a8a" opacity=".8"/>
    <ellipse cx="382" cy="372" rx="16" ry="8" fill="#f49a8a" opacity=".8"/>
    </g>
    <!-- CRY FOUNTAIN: streams arc out from under glasses, drops fly, streaks down cheeks -->
    <path d="M196 348 Q138 344 118 392" fill="none" stroke="#5ec8f2" stroke-width="13" stroke-linecap="round" opacity=".85"/>
    <path d="M404 348 Q462 344 482 392" fill="none" stroke="#5ec8f2" stroke-width="13" stroke-linecap="round" opacity=".85"/>
    <g fill="#5ec8f2" {S(3.5)}>
    <path d="M128 300 q-26 26 -14 46 q20 10 32 -10 q6 -22 -18 -36Z"/>
    <path d="M472 300 q26 26 14 46 q-20 10 -32 -10 q-6 -22 18 -36Z"/>
    <path d="M158 392 q-18 24 -6 40 q17 7 24 -12 q2 -18 -18 -28Z"/>
    <path d="M442 392 q18 24 6 40 q-17 7 -24 -12 q-2 -18 18 -28Z"/>
    <path d="M108 388 q-14 20 -4 34 q15 6 20 -10 q2 -15 -16 -24Z"/>
    <path d="M492 388 q14 20 4 34 q-15 6 -20 -10 q-2 -15 16 -24Z"/></g>
    <path d="M228 362 q-5 32 3 52 M372 362 q5 32 -3 52" fill="none" stroke="#5ec8f2" stroke-width="7"/>
    <path d="M160 268 q-22 -8 -34 6 M440 268 q22 -8 34 6" fill="none" stroke="#5ec8f2" stroke-width="5"/>'''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">{DEFS}{bg}{nob_bg_depth()}{back_separation()}{contact([(246,852,58),(358,852,58)])}{body}{head}{fg_room()}{finish()}{nameplate("NOBITA","#ffd21f")}</svg>'

for name,fn in [("dekisugi",dekisugi),("shizuka",shizuka),("nobita",nobita)]:
    open(os.path.join(OUT,name+".svg"),"w").write(fn())
    print(name,"ok")
