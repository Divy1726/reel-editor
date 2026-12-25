#!/usr/bin/env python3
"""Stage-two PEAK Shinchan trio — unique hand-pathed SVGs, 600x900. No template bodies."""
import os
OUT = os.path.dirname(os.path.abspath(__file__))
INK = "#2B1A12"

def head_defs(sky1, sky2):
    return f'''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky1}"/><stop offset="1" stop-color="{sky2}"/></linearGradient>
<linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16324F" stop-opacity="0"/><stop offset=".72" stop-color="#16324F" stop-opacity="0"/><stop offset="1" stop-color="#16324F" stop-opacity=".20"/></linearGradient>
<linearGradient id="warmWash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".16"/><stop offset=".55" stop-color="#FFE9A8" stop-opacity="0"/><stop offset="1" stop-color="#2E5E8C" stop-opacity=".10"/></linearGradient>
<radialGradient id="vignette" cx=".5" cy=".46" r=".78"><stop offset="0" stop-color="#1A2E4A" stop-opacity="0"/><stop offset=".74" stop-color="#1A2E4A" stop-opacity="0"/><stop offset="1" stop-color="#1A2E4A" stop-opacity=".26"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".95"/><stop offset=".45" stop-color="#FFE45C" stop-opacity=".42"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></radialGradient>
<pattern id="grain" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r="1.3" fill="#000" opacity=".07"/><circle cx="17" cy="18" r="1" fill="#fff" opacity=".16"/><circle cx="22" cy="4" r=".8" fill="#000" opacity=".05"/><circle cx="10" cy="22" r=".7" fill="#5A4632" opacity=".08"/></pattern>
<pattern id="fiber" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M2,8 h16 M14,22 h18 M4,30 h10" stroke="#7A6248" stroke-width="1" opacity=".055"/><path d="M20,4 h12 M6,16 h12" stroke="#fff" stroke-width="1" opacity=".12"/></pattern>
<pattern id="halftone" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.15" fill="#16324F" opacity=".05"/><circle cx="11.5" cy="11.5" r="1.15" fill="#16324F" opacity=".035"/></pattern>
<pattern id="weave" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0,4.5 H9 M4.5,0 V9" stroke="#000" stroke-width=".7" opacity=".018"/></pattern>
<filter id="soft3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="soft7" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft14" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>'''

# ---------- depth / lighting helpers (FG-MID-BG separation) ----------
def contact_shadow(cx, cy, rx, dx=-46):
    """Layered contact core + long cast shadow (dx = direction away from sun)."""
    return f'''<g>
<path d="M{cx-rx*.72},{cy-8} L{cx+dx*2.1},{cy+26} L{cx+dx*2.1+rx*1.15},{cy+30} L{cx+rx*.78},{cy-4}Z" fill="#173A5E" opacity=".20" filter="url(#soft7)"/>
<ellipse cx="{cx+dx*.35}" cy="{cy+8}" rx="{rx*1.08}" ry="30" fill="#173A5E" opacity=".26" filter="url(#soft7)"/>
<ellipse cx="{cx}" cy="{cy}" rx="{rx*.82}" ry="21" fill="#10283F" opacity=".38" filter="url(#soft3)"/>
<ellipse cx="{cx-rx*.38}" cy="{cy+2}" rx="{rx*.34}" ry="12" fill="#0C1E30" opacity=".42" filter="url(#soft3)"/>
<ellipse cx="{cx+rx*.42}" cy="{cy+3}" rx="{rx*.34}" ry="12" fill="#0C1E30" opacity=".42" filter="url(#soft3)"/>
</g>'''

def sun_glow(x, y, r=190):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#glow)"/>'

def light_rays(x, y, pts):
    return ''.join(f'<path d="M{x},{y} L{a},{b} L{c},{d}Z" fill="#FFF3B0" opacity=".028"/>' for a,b,c,d in pts)

def birds(pts, s=1):
    return ''.join(f'<path transform="translate({x},{y}) scale({s})" d="M-16,0 Q-7,-9 0,0 Q7,-9 16,0" fill="none" stroke="#2B4A66" stroke-width="3" stroke-linecap="round" opacity=".75"/>' for x,y in pts)

def leaf_cluster(x, y, s=1, flip=1, blur=False):
    f = ' filter="url(#soft3)"' if blur else ''
    leaves = ''.join(
        f'<path d="M0,0 Q{dx},{dy-26} {dx*1.7},{dy} Q{dx},{dy+16} 0,0Z" fill="{c}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
        for dx,dy,c in [(46,-6,"#2E8B3A"),(38,26,"#3E9B3A"),(58,16,"#57B84A"),(30,-30,"#57B84A"),(66,-18,"#2E8B3A")])
    return f'<g transform="translate({x},{y}) scale({s*flip},{s})"{f}>{leaves}<circle cx="52" cy="4" r="6" fill="#FF9EC7" stroke="{INK}" stroke-width="2.5"/><circle cx="34" cy="-18" r="5" fill="#FFE45C" stroke="{INK}" stroke-width="2"/></g>'

def fg_grass(y=900):
    """Large foreground grass/flowers framing bottom corners (in front of feet edges only)."""
    g = '<g filter="url(#soft3)" opacity=".97">'
    for x, h, lean in [(6,86,-16),(30,64,-6),(54,96,4),(82,58,12),(110,76,18),(492,72,-18),(520,98,-6),(548,62,6),(574,88,14),(596,66,20)]:
        g += f'<path d="M{x},{y} Q{x+lean*.4},{y-h*.6} {x+lean},{y-h}" fill="none" stroke="#1F6B28" stroke-width="9" stroke-linecap="round"/>'
        g += f'<path d="M{x+8},{y} Q{x+14},{y-h*.5} {x+22},{y-h*.72}" fill="none" stroke="#3E9B3A" stroke-width="7" stroke-linecap="round"/>'
    for x, yy, c in [(44,838,"#FF7EB6"),(96,862,"#FFE45C"),(516,846,"#FF7EB6"),(562,826,"#FFF3F8")]:
        g += f'<g transform="translate({x},{yy})"><g fill="{c}" stroke="{INK}" stroke-width="2.5">' + ''.join(
            f'<ellipse cx="{dx}" cy="{dy}" rx="9" ry="13" transform="rotate({a} {dx} {dy})"/>' for dx,dy,a in [(0,-12,0),(11,-4,72),(7,10,144),(-7,10,216),(-11,-4,288)]) + f'</g><circle r="6" fill="#FFC93C" stroke="{INK}" stroke-width="2.5"/></g>'
    return g + '</g>'

def rim(path, color="#FFF0A6", w=5, op=.92):
    return f'<path d="{path}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>'

def ao(path, op=.20):
    return f'<path d="{path}" fill="#5A2E18" opacity="{op}" filter="url(#soft3)"/>'

def strands(paths, color, w=3, op=.75):
    return ''.join(f'<path d="{p}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>' for p in paths)

def cloud(x,y,s=1,op=1):
    return f'''<g transform="translate({x},{y}) scale({s})" opacity="{op}">
<path d="M-70,18 Q-88,-12 -48,-18 Q-38,-44 0,-40 Q22,-62 52,-38 Q88,-34 80,2 Q96,22 62,28 L-44,30 Q-74,30 -70,18Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M-44,24 Q10,34 62,22 Q40,34 -10,34 Q-38,33 -44,24Z" fill="#BFE3F2" opacity=".8"/></g>'''

def tree(x,y,s=1):
    return f'''<g transform="translate({x},{y}) scale({s})">
<path d="M-8,120 Q-4,60 -16,10 L4,0 Q10,55 14,120Z" fill="#7A4A26" stroke="{INK}" stroke-width="4"/>
<path d="M0,45 Q-38,25 -55,2 M4,35 Q38,18 58,-6" fill="none" stroke="#7A4A26" stroke-width="9" stroke-linecap="round"/>
<path d="M-78,-8 Q-95,-48 -58,-58 Q-60,-92 -22,-88 Q-8,-118 28,-102 Q58,-122 76,-88 Q112,-82 100,-44 Q124,-14 88,4 Q84,36 44,28 Q22,52 -14,36 Q-48,52 -62,22 Q-92,24 -78,-8Z" fill="#3E9B3A" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M-60,-40 Q-30,-70 10,-62 M-20,-10 Q20,-34 62,-22 M-48,8 Q-10,-8 34,4" fill="none" stroke="#2C7429" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<circle cx="-38" cy="-66" r="7" fill="#7ED957" opacity=".8"/><circle cx="42" cy="-78" r="8" fill="#7ED957" opacity=".8"/><circle cx="66" cy="-30" r="6" fill="#FFD1E8"/><circle cx="-66" cy="-18" r="6" fill="#FFD1E8"/></g>'''

def sparkle(x,y,s=1,c="#FFC93C"):
    return f'<path transform="translate({x},{y}) scale({s})" d="M0,-26 L6,-7 L26,0 L6,7 L0,26 L-6,7 L-26,0 L-6,-7Z" fill="{c}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'

def grass_flowers(y=852):
    g=""
    for x in range(18,600,46):
        g+=f'<path d="M{x},{y+34} q4,-20 10,-26 M{x+12},{y+34} q0,-18 -6,-28 M{x+22},{y+34} q6,-16 14,-20" fill="none" stroke="#2C7429" stroke-width="4" stroke-linecap="round"/>'
        if x%92==18: g+=f'<circle cx="{x+16}" cy="{y+8}" r="6" fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"/><circle cx="{x+16}" cy="{y+8}" r="2.4" fill="#FFE45C"/>'
    return g

def ground_shadow(cx=300,cy=852,rx=165):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="26" fill="#1E3A5F" opacity=".28"/>'

# ---------------- BACKGROUNDS: real show places ----------------
def bg_shinchan():
    # Nohara house street, Kasukabe: two-storey house, block wall, gate, utility poles+wires, road
    return f'''
<rect width="600" height="900" fill="url(#sky)"/>
<circle cx="556" cy="70" r="34" fill="#FFE45C" stroke="{INK}" stroke-width="4"/>
{sun_glow(556,70,215)}
{cloud(118,86,.9)}{cloud(392,58,.7)}{cloud(500,168,.62,.95)}
{birds([(300,120),(352,96),(258,150)],.9)}
<!-- BG atmospheric layer: Kasukabe hills + far rooftops (pale, low contrast) -->
<path d="M250,330 Q360,238 470,292 Q548,252 606,300 L606,400 L250,400Z" fill="#8FC7B8" opacity=".55"/>
<path d="M330,332 Q430,262 606,322 L606,402 L330,402Z" fill="#6FAF9C" opacity=".45"/>
<g opacity=".72"><path d="M382,330 L414,306 L446,330 L446,362 L382,362Z" fill="#E9D9BC"/><path d="M376,332 L414,300 L452,332Z" fill="#C98A6B"/>
<path d="M492,318 L520,298 L548,318 L548,348 L492,348Z" fill="#DDE8EE"/><path d="M486,320 L520,292 L554,320Z" fill="#8FA6B8"/>
<rect x="404" y="336" width="18" height="16" fill="#BFE3F2"/><rect x="510" y="324" width="16" height="14" fill="#FFE9A8"/></g>
<rect x="240" y="230" width="366" height="180" fill="#DFF3FF" opacity=".16"/>
<!-- distant Kasukabe rooftops -->
<path d="M356,318 L420,272 L486,318 L486,392 L356,392Z" fill="#F2D8A7" stroke="{INK}" stroke-width="4"/>
<path d="M344,322 L420,262 L498,322 L478,322 L420,282 L364,322Z" fill="#B5542D" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<rect x="392" y="330" width="46" height="42" fill="#9AD6F5" stroke="{INK}" stroke-width="3.5"/><path d="M415,330 V372 M392,351 H438" stroke="{INK}" stroke-width="3"/>
<!-- NOHARA HOUSE left -->
<rect x="-10" y="238" width="252" height="330" fill="#FFF3D6" stroke="{INK}" stroke-width="5"/>
<path d="M-26,246 L116,158 L258,246 L226,246 L116,182 L6,246Z" fill="#C0392B" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M20,226 L116,170 M60,238 L140,186 M170,238 L118,196" stroke="#8E2418" stroke-width="4" opacity=".6"/>
<rect x="26" y="272" width="78" height="72" fill="#9AD6F5" stroke="{INK}" stroke-width="4"/><path d="M65,272 V344 M26,308 H104" stroke="{INK}" stroke-width="3.5"/>
<path d="M26,272 L58,344 M78,272 L104,322" stroke="#fff" stroke-width="7" opacity=".55"/>
<rect x="132" y="272" width="78" height="72" fill="#9AD6F5" stroke="{INK}" stroke-width="4"/><path d="M171,272 V344 M132,308 H210" stroke="{INK}" stroke-width="3.5"/>
<rect x="140" y="386" width="66" height="112" fill="#8A5A33" stroke="{INK}" stroke-width="4.5"/><circle cx="194" cy="444" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<rect x="24" y="396" width="88" height="64" fill="#BFE9FF" stroke="{INK}" stroke-width="4"/><path d="M68,396 V460 M24,428 H112" stroke="{INK}" stroke-width="3"/>
<rect x="6" y="356" width="104" height="28" rx="5" fill="#FFFDF4" stroke="{INK}" stroke-width="3.5"/>
<text x="58" y="376" font-family="sans-serif" font-size="17" font-weight="bold" text-anchor="middle" fill="{INK}">NOHARA</text>
<!-- house texture: siding, roof tiles, eave + side shade, curtains, wood grain -->
<g stroke="#E3C99A" stroke-width="3" opacity=".8"><path d="M-6,392 H242 M-6,470 H132 M214,470 H242"/></g>
<path d="M206,238 L242,238 L242,568 L206,568Z" fill="#C98F4E" opacity=".28"/>
<path d="M-10,238 H242 L242,258 L-10,258Z" fill="#7A3B1E" opacity=".22"/>
<g fill="none" stroke="#8E2418" stroke-width="3.5" opacity=".65"><path d="M28,232 q14,-12 28,0 q14,-12 28,0 M92,214 q14,-12 28,0 q14,-12 28,0 M156,232 q14,-12 28,0 q14,-12 28,0 M62,200 q14,-12 28,0 M130,200 q14,-12 28,0"/></g>
<path d="M26,272 h20 v72 h-20Z M84,272 h20 v72 h-20Z" fill="#FFD1E8" opacity=".85"/>
<path d="M132,272 h20 v72 h-20Z M190,272 h20 v72 h-20Z" fill="#FFF3C8" opacity=".85"/>
<g stroke="#5C3A1E" stroke-width="3" opacity=".6"><path d="M156,392 V492 M172,392 V492 M188,392 V492"/></g>
<path d="M140,386 h66 v14 h-66Z" fill="#5C3A1E" opacity=".35"/>
<!-- mailbox + plant pots by the wall -->
<g><rect x="224" y="520" width="52" height="38" rx="10" fill="#1D6FB8" stroke="{INK}" stroke-width="3.5"/><path d="M224,538 h52" stroke="{INK}" stroke-width="3"/><circle cx="264" cy="529" r="4" fill="#FFC93C"/><rect x="244" y="558" width="10" height="42" fill="#6B7A89" stroke="{INK}" stroke-width="3"/></g>
<g><path d="M16,612 h44 l-6,34 h-32Z" fill="#C65A1E" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M38,612 q-16,-26 -30,-28 M38,612 q0,-30 10,-40 M38,612 q18,-22 32,-22" fill="none" stroke="#2E8B3A" stroke-width="6" stroke-linecap="round"/><circle cx="14" cy="582" r="7" fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"/><circle cx="52" cy="572" r="7" fill="#FFE45C" stroke="{INK}" stroke-width="2.5"/></g>
<!-- AC unit + laundry -->
<rect x="214" y="392" width="52" height="42" fill="#D9DEE3" stroke="{INK}" stroke-width="3.5"/><circle cx="240" cy="413" r="14" fill="none" stroke="{INK}" stroke-width="3"/><path d="M240,399 V427 M226,413 H254" stroke="{INK}" stroke-width="2.5"/>
<path d="M238,300 Q300,286 352,302" fill="none" stroke="{INK}" stroke-width="3"/>
<path d="M258,296 l26,-4 4,38 -28,4Z" fill="#FF7EB6" stroke="{INK}" stroke-width="3"/><path d="M302,294 l28,2 -2,36 -28,-2Z" fill="#7ED957" stroke="{INK}" stroke-width="3"/>
<!-- block wall + hedge + gate -->
<rect x="-6" y="498" width="250" height="118" fill="#E8E2D2" stroke="{INK}" stroke-width="4.5"/>
<path d="M-6,538 H244 M-6,578 H244 M54,498 V538 M124,498 V538 M194,498 V538 M88,538 V578 M160,538 V578 M54,578 V616 M140,578 V616" stroke="#9A917E" stroke-width="3.5"/>
<path d="M-8,506 Q20,462 58,488 Q82,450 122,480 Q156,446 192,478 Q228,452 250,492 L250,514 L-8,514Z" fill="#2E8B3A" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="44" cy="486" r="7" fill="#FF9EC7" stroke="{INK}" stroke-width="2.5"/><circle cx="132" cy="476" r="7" fill="#FF9EC7" stroke="{INK}" stroke-width="2.5"/><circle cx="208" cy="484" r="7" fill="#FFE45C" stroke="{INK}" stroke-width="2.5"/>
<!-- utility poles + wires right -->
<rect x="512" y="128" width="17" height="492" fill="#8D99A6" stroke="{INK}" stroke-width="4"/>
<path d="M468,176 H574 M478,222 H564" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M468,176 Q330,236 242,206 M574,176 Q470,120 360,150 M478,222 Q350,282 250,250 M564,222 Q470,176 380,196" fill="none" stroke="{INK}" stroke-width="3"/>
<rect x="438" y="330" width="13" height="290" fill="#8D99A6" stroke="{INK}" stroke-width="3.5"/><path d="M408,362 H482" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
<path d="M408,362 Q520,330 512,300 M482,362 Q520,400 520,470" fill="none" stroke="{INK}" stroke-width="2.5"/>
{tree(452,438,.82)}
<!-- Kasukabe street sign -->
<rect x="18" y="150" width="10" height="150" fill="#6B7A89" stroke="{INK}" stroke-width="3"/>
<rect x="8" y="104" width="152" height="46" rx="8" fill="#1D6FB8" stroke="{INK}" stroke-width="4"/>
<text x="84" y="135" font-family="sans-serif" font-size="21" font-weight="bold" text-anchor="middle" fill="#fff">KASUKABE</text>
<!-- road / sidewalk -->
<path d="M0,700 L600,668 L600,900 L0,900Z" fill="#F6DFAE" stroke="{INK}" stroke-width="4"/>
<path d="M0,792 L600,752 L600,900 L0,900Z" fill="#7C8DA6" stroke="{INK}" stroke-width="4"/>
<path d="M24,848 L150,838 M226,830 L352,820 M428,812 L554,802" stroke="#FFF6D8" stroke-width="10" stroke-dasharray="2 4" stroke-linecap="round"/>
<path d="M0,730 L600,700 M0,762 L600,728" stroke="#D9B978" stroke-width="4"/>
<!-- bicycle hint right -->
<g><path d="M528,724 L552,656 L576,724Z" fill="#F2762E" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M538,694 h28" stroke="#FFFDF4" stroke-width="9"/><rect x="518" y="720" width="68" height="12" fill="#D35400" stroke="{INK}" stroke-width="3.5"/>
<path d="M34,724 h64 l-8,52 h-48Z" fill="#FFC93C" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M36,724 q30,-26 60,0" fill="none" stroke="#1D6FB8" stroke-width="5"/></g>
<!-- MG hedge + low wall right, grounds the street behind character -->
<rect x="356" y="566" width="250" height="74" fill="#E8E2D2" stroke="{INK}" stroke-width="4"/>
<path d="M356,602 H606 M420,566 V602 M492,566 V602 M456,602 V640 M540,602 V640" stroke="#9A917E" stroke-width="3.5"/>
<path d="M348,574 Q386,532 428,562 Q464,526 508,558 Q548,528 584,560 Q606,544 606,574 L606,592 L348,592Z" fill="#2E8B3A" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="420" cy="560" r="7" fill="#FF9EC7" stroke="{INK}" stroke-width="2.5"/><circle cx="516" cy="554" r="7" fill="#FFE45C" stroke="{INK}" stroke-width="2.5"/>
<!-- MG cast shadows: pole, tree, wall, hedge fall left (sun top-right) -->
<g fill="#173A5E" filter="url(#soft7)"><path d="M512,620 L356,700 L392,716 L528,646Z" opacity=".26"/><ellipse cx="420" cy="656" rx="118" ry="24" opacity=".24"/><path d="M-6,616 L250,616 L196,668 L-6,668Z" opacity=".18"/><path d="M438,620 L330,678 L362,690 L452,640Z" opacity=".20"/></g>
<!-- road texture: cracks, manhole, drain, curb joints -->
<g fill="none" stroke="#5E6E84" stroke-width="3" opacity=".75"><path d="M60,812 l34,10 l-14,16 M470,792 l38,6 l-10,18 M286,862 l44,-6 l18,12"/></g>
<ellipse cx="96" cy="866" rx="42" ry="14" fill="#66788F" stroke="{INK}" stroke-width="3.5"/><ellipse cx="96" cy="866" rx="28" ry="8" fill="none" stroke="#46586C" stroke-width="3"/>
<g stroke="#46586C" stroke-width="4"><path d="M500,862 h72 M512,852 v20 M532,852 v20 M552,852 v20"/></g>
<g stroke="#D9B978" stroke-width="3.5"><path d="M90,742 v34 M210,734 v34 M330,726 v34 M450,718 v34"/></g>
{grass_flowers(856)}'''

def bg_nene():
    # Futaba Kindergarten: building, sunflower sign, slide, fence, sandbox, cat-bus hint
    return f'''
<rect width="600" height="900" fill="url(#sky)"/>
{sun_glow(74,80,225)}
<circle cx="74" cy="80" r="38" fill="#FFE45C" stroke="{INK}" stroke-width="4"/>
{cloud(250,74,.85)}{cloud(486,110,.75)}{cloud(120,176,.6,.95)}
{birds([(400,84),(452,112)],.85)}
<!-- BG layer: distant Kasukabe park trees + rooftops in haze -->
<path d="M-6,286 Q70,214 150,262 Q230,208 320,256 Q420,204 506,254 Q566,224 606,258 L606,330 L-6,330Z" fill="#7FBF9A" opacity=".50"/>
<g opacity=".6"><path d="M470,268 L502,244 L534,268 L534,296 L470,296Z" fill="#E9D9BC"/><path d="M464,270 L502,238 L540,270Z" fill="#C98A6B"/><path d="M52,272 L80,252 L108,272 L108,298 L52,298Z" fill="#DDE8EE"/><path d="M46,274 L80,246 L114,274Z" fill="#8FA6B8"/></g>
<rect x="0" y="196" width="600" height="140" fill="#DFF3FF" opacity=".15"/>
<!-- FUTABA KINDERGARTEN building -->
<rect x="36" y="252" width="528" height="300" fill="#FFE9C9" stroke="{INK}" stroke-width="5"/>
<path d="M14,262 L300,168 L586,262 L540,262 L300,196 L60,262Z" fill="#E67E22" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M120,238 L300,178 M220,250 L340,196 M400,250 L320,200" stroke="#A65312" stroke-width="4" opacity=".55"/>
<path d="M216,196 V158 M384,196 V158" stroke="{INK}" stroke-width="7"/><rect x="168" y="104" width="264" height="56" rx="14" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<text x="300" y="144" font-family="sans-serif" font-size="34" font-weight="bold" text-anchor="middle" fill="#D35400">FUTABA</text>
<!-- sunflower emblem -->
<g transform="translate(66,300) scale(.85)"><g fill="#FFC93C" stroke="{INK}" stroke-width="2.5">
<ellipse cx="0" cy="-30" rx="10" ry="20"/><ellipse cx="0" cy="30" rx="10" ry="20"/><ellipse cx="-30" cy="0" rx="20" ry="10"/><ellipse cx="30" cy="0" rx="20" ry="10"/>
<ellipse cx="-21" cy="-21" rx="10" ry="18" transform="rotate(-45 -21 -21)"/><ellipse cx="21" cy="-21" rx="10" ry="18" transform="rotate(45 21 -21)"/>
<ellipse cx="-21" cy="21" rx="10" ry="18" transform="rotate(45 -21 21)"/><ellipse cx="21" cy="21" rx="10" ry="18" transform="rotate(-45 21 21)"/></g>
<circle r="19" fill="#8A5A33" stroke="{INK}" stroke-width="3.5"/><circle cx="-6" cy="-3" r="2.6" fill="{INK}"/><circle cx="6" cy="-3" r="2.6" fill="{INK}"/><path d="M-7,6 Q0,12 7,6" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/></g>
<g transform="translate(538,300) scale(.8)"><circle r="26" fill="#FFC93C" stroke="{INK}" stroke-width="3.5"/><circle r="14" fill="#8A5A33" stroke="{INK}" stroke-width="3"/></g>
<!-- classroom windows with curtains -->
<g><rect x="66" y="300" width="104" height="96" fill="#9AD6F5" stroke="{INK}" stroke-width="4"/><path d="M66,300 h30 v96 h-30Z M140,300 h30 v96 h-30Z" fill="#FFB7D5" stroke="{INK}" stroke-width="3"/><path d="M118,300 V396" stroke="{INK}" stroke-width="3"/></g>
<g><rect x="430" y="300" width="104" height="96" fill="#9AD6F5" stroke="{INK}" stroke-width="4"/><path d="M430,300 h30 v96 h-30Z M504,300 h30 v96 h-30Z" fill="#A8E6A1" stroke="{INK}" stroke-width="3"/><path d="M482,300 V396" stroke="{INK}" stroke-width="3"/></g>
<rect x="240" y="292" width="120" height="104" fill="#BFE9FF" stroke="{INK}" stroke-width="4"/><path d="M300,292 V396 M240,344 H360" stroke="{INK}" stroke-width="3"/>
<path d="M248,384 q14,-22 28,0 q14,-26 28,0 q14,-22 28,0 q12,-18 20,0" fill="none" stroke="#FF7EB6" stroke-width="5"/>
<!-- building texture: wall panels, roof tiles, eave shade, window glass, bunting -->
<g stroke="#E8C48F" stroke-width="3" opacity=".85"><path d="M36,410 H564 M36,470 H240 M360,470 H564"/></g>
<path d="M516,252 L564,252 L564,552 L516,552Z" fill="#C98F4E" opacity=".24"/>
<path d="M36,252 H564 L564,274 L36,274Z" fill="#7A3B1E" opacity=".18"/>
<g fill="none" stroke="#A65312" stroke-width="3.5" opacity=".6"><path d="M110,240 q16,-12 32,0 q16,-12 32,0 M226,222 q16,-12 32,0 q16,-12 32,0 M342,222 q16,-12 32,0 q16,-12 32,0 M434,240 q16,-12 32,0 q16,-12 32,0"/></g>
<g stroke="#fff" stroke-width="7" opacity=".5"><path d="M104,306 L132,390 M452,306 L480,390 M262,300 L296,390"/></g>
<g><path d="M44,286 Q300,344 556,286" fill="none" stroke="{INK}" stroke-width="3"/>
<g stroke="{INK}" stroke-width="2.5"><path d="M92,298 l24,4 l-10,26Z" fill="#FF7EB6"/><path d="M152,308 l24,3 l-10,26Z" fill="#7ED957"/><path d="M214,314 l24,2 l-10,26Z" fill="#5DADE2"/><path d="M362,316 l24,-2 l-8,26Z" fill="#FFC93C"/><path d="M424,310 l24,-3 l-8,26Z" fill="#FF7EB6"/><path d="M484,300 l24,-4 l-6,26Z" fill="#7ED957"/></g></g>
<!-- shoe cubbies + notice board beside door (kindergarten detail) -->
<g><rect x="96" y="430" width="118" height="92" fill="#C98A5A" stroke="{INK}" stroke-width="4"/><path d="M96,461 H214 M96,492 H214 M135,430 V522 M175,430 V522" stroke="{INK}" stroke-width="3"/>
<g fill="#E74C3C" stroke="{INK}" stroke-width="2"><ellipse cx="115" cy="452" rx="13" ry="7"/><ellipse cx="155" cy="452" rx="13" ry="7" fill="#5DADE2"/><ellipse cx="195" cy="483" rx="13" ry="7" fill="#FFC93C"/><ellipse cx="115" cy="513" rx="13" ry="7" fill="#7ED957"/></g></g>
<g><rect x="398" y="428" width="104" height="78" fill="#FFFDF4" stroke="{INK}" stroke-width="4"/><path d="M410,448 h80 M410,466 h64 M410,484 h74" stroke="#9AB6C9" stroke-width="4"/><circle cx="486" cy="442" r="7" fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"/></g>
<!-- door -->
<rect x="252" y="420" width="96" height="132" fill="#5DADE2" stroke="{INK}" stroke-width="4.5"/><rect x="268" y="438" width="64" height="52" fill="#D6F0FF" stroke="{INK}" stroke-width="3.5"/><circle cx="334" cy="506" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<!-- fence -->
<g stroke="{INK}" stroke-width="3.5"><path d="M0,566 H600" stroke-width="6"/><path d="M0,606 H600" stroke-width="6"/></g>
<g fill="#FFFDF4" stroke="{INK}" stroke-width="3">{''.join(f'<path d="M{x},540 l11,-16 l11,16 v92 h-22Z"/>' for x in range(2,600,44))}</g>
<!-- playground slide right -->
<g><path d="M470,612 L540,612 L566,712 L506,712Z" fill="#E74C3C" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M492,626 L548,700" stroke="#F1948A" stroke-width="12" stroke-linecap="round"/>
<path d="M452,716 V600 M486,716 V600 M452,632 H486 M452,664 H486 M452,696 H486" stroke="#1D6FB8" stroke-width="8" stroke-linecap="round"/>
<rect x="440" y="584" width="70" height="22" rx="8" fill="#FFC93C" stroke="{INK}" stroke-width="3.5"/></g>
<!-- sandbox + balls left -->
<path d="M22,700 L168,688 L196,748 L44,764Z" fill="#F6DFAE" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M44,712 q30,-16 58,0 q28,-14 52,2" fill="none" stroke="#D9B978" stroke-width="5"/>
<circle cx="86" cy="676" r="24" fill="#E74C3C" stroke="{INK}" stroke-width="4"/><path d="M64,664 Q86,682 108,664 M70,692 Q86,672 102,692" fill="none" stroke="#fff" stroke-width="4"/>
<circle cx="140" cy="684" r="17" fill="#5DADE2" stroke="{INK}" stroke-width="3.5"/><path d="M124,676 Q140,688 156,676" fill="none" stroke="#fff" stroke-width="3.5"/>
{tree(64,470,.72)}{tree(548,452,.66)}
<!-- ground -->
<path d="M0,716 L600,700 L600,900 L0,900Z" fill="#8ED081" stroke="{INK}" stroke-width="4"/>
<path d="M150,900 L252,724 L356,724 L470,900Z" fill="#F6DFAE" stroke="{INK}" stroke-width="4"/>
<path d="M210,820 L410,820 M240,768 L380,768" stroke="#D9B978" stroke-width="4"/>
<!-- MG cast shadows fall right (sun top-left): fence stripes, slide, trees -->
<g fill="#173A5E" filter="url(#soft7)"><ellipse cx="150" cy="712" rx="120" ry="22" opacity=".22"/><ellipse cx="520" cy="722" rx="104" ry="22" opacity=".24"/><path d="M452,716 L580,756 L596,736 L486,700Z" opacity=".20"/></g>
<g fill="#173A5E" opacity=".16" filter="url(#soft3)">{''.join(f'<path d="M{x},632 l44,34 l14,0 l-44,-34Z"/>' for x in range(10,540,44))}</g>
<!-- flower bed along fence + stepping stones + sand toys -->
<path d="M-6,646 Q150,622 300,642 Q450,622 606,646 L606,676 L-6,676Z" fill="#2E7D32" opacity=".55"/>
<g>{''.join(f'<circle cx="{x}" cy="{646+(x%3)*8}" r="7" fill="{c}" stroke="{INK}" stroke-width="2"/>' for x,c in [(36,"#FF7EB6"),(96,"#FFE45C"),(158,"#FFF3F8"),(442,"#FF7EB6"),(504,"#FFE45C"),(562,"#FFF3F8")])}</g>
<g fill="#D8CDB4" stroke="{INK}" stroke-width="3"><ellipse cx="236" cy="862" rx="34" ry="11"/><ellipse cx="376" cy="842" rx="30" ry="10"/><ellipse cx="300" cy="884" rx="40" ry="12"/></g>
<g><path d="M66,724 h34 l-5,26 h-24Z" fill="#FF7EB6" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M118,738 l26,-18 l8,10 l-24,20Z" fill="#5DADE2" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/></g>
{grass_flowers(852)}'''

def bg_ai():
    # Ai mansion gate in Kasukabe: columns, gold gate, roses, limo, red carpet, sparkles
    return f'''
<rect width="600" height="900" fill="url(#sky)"/>
{sun_glow(96,84,230)}
{cloud(110,78,.8)}{cloud(470,66,.72)}{cloud(300,140,.58,.9)}
{birds([(428,96),(478,122)],.8)}
<!-- BG layer: Suotome garden trees + distant Kasukabe rooftops in haze -->
<path d="M-6,300 Q80,216 170,268 Q280,208 390,262 Q500,212 606,272 L606,360 L-6,360Z" fill="#8FC7A8" opacity=".48"/>
<g opacity=".55"><path d="M18,282 L52,256 L86,282 L86,312 L18,312Z" fill="#E9D9BC"/><path d="M12,284 L52,250 L92,284Z" fill="#B57A9A"/><path d="M512,278 L546,252 L580,278 L580,308 L512,308Z" fill="#DDE8EE"/><path d="M506,280 L546,246 L586,280Z" fill="#8FA6B8"/></g>
<rect x="0" y="200" width="600" height="160" fill="#FFE9F4" opacity=".16"/>
<!-- MANSION -->
<rect x="70" y="210" width="460" height="330" fill="#FFF8EE" stroke="{INK}" stroke-width="5"/>
<path d="M44,222 L300,116 L556,222 L506,222 L300,146 L94,222Z" fill="#7D3C5E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="300" cy="176" r="30" fill="#FFE9F4" stroke="{INK}" stroke-width="4"/><path d="M300,150 v52 M276,176 h48" stroke="{INK}" stroke-width="3"/>
<rect x="196" y="44" width="208" height="44" rx="12" fill="#FFF8EE" stroke="{INK}" stroke-width="4"/><text x="300" y="74" font-family="sans-serif" font-size="26" font-weight="bold" text-anchor="middle" fill="#7D3C5E">SUOTOME</text>
<!-- columns -->
<g fill="#FFFDF4" stroke="{INK}" stroke-width="4"><rect x="104" y="268" width="34" height="252"/><rect x="462" y="268" width="34" height="252"/><rect x="196" y="268" width="30" height="252"/><rect x="374" y="268" width="30" height="252"/></g>
<g stroke="#D8C9B8" stroke-width="3"><path d="M114,280 V508 M128,280 V508 M472,280 V508 M486,280 V508 M206,280 V508 M384,280 V508"/></g>
<g fill="#FFC93C" stroke="{INK}" stroke-width="3.5"><rect x="96" y="252" width="50" height="20"/><rect x="454" y="252" width="50" height="20"/><rect x="188" y="252" width="46" height="20"/><rect x="366" y="252" width="46" height="20"/></g>
<!-- arched windows + door -->
<g><path d="M248,340 a26,30 0 0 1 52,0 v64 h-52Z" fill="#BFE9FF" stroke="{INK}" stroke-width="4"/><path d="M274,312 v92" stroke="{INK}" stroke-width="3"/></g>
<g><path d="M322,340 a26,30 0 0 1 52,0 v64 h-52Z" fill="#BFE9FF" stroke="{INK}" stroke-width="4"/><path d="M348,312 v92" stroke="{INK}" stroke-width="3"/></g>
<path d="M262,540 V438 a38,40 0 0 1 76,0 V540Z" fill="#7D3C5E" stroke="{INK}" stroke-width="4.5"/><circle cx="326" cy="492" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<!-- mansion texture: stone joints, side shade, roof tiles, marble steps, lamps, topiary -->
<g stroke="#E4D3BC" stroke-width="3" opacity=".9"><path d="M70,330 H530 M70,430 H240 M360,430 H530 M70,500 H240 M360,500 H530"/></g>
<path d="M478,210 L530,210 L530,540 L478,540Z" fill="#B57A9A" opacity=".22"/>
<path d="M70,210 H530 L530,234 L70,234Z" fill="#7D3C5E" opacity=".16"/>
<g fill="none" stroke="#5E2A44" stroke-width="3.5" opacity=".6"><path d="M120,210 q16,-12 32,0 q16,-12 32,0 M236,186 q16,-12 32,0 q16,-12 32,0 M352,186 q16,-12 32,0 q16,-12 32,0 M438,210 q16,-12 32,0"/></g>
<g stroke="#fff" stroke-width="7" opacity=".5"><path d="M260,322 L282,398 M334,322 L356,398"/></g>
<g><path d="M226,540 h148 l14,22 h-176Z" fill="#EFE6D8" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M212,562 h176 l16,22 h-208Z" fill="#E2D4BE" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/></g>
<g><rect x="150" y="452" width="9" height="96" fill="#3A3F4A" stroke="{INK}" stroke-width="3"/><circle cx="154" cy="436" r="17" fill="#FFF3B0" stroke="{INK}" stroke-width="3.5"/><circle cx="154" cy="436" r="30" fill="url(#glow)"/>
<rect x="442" y="452" width="9" height="96" fill="#3A3F4A" stroke="{INK}" stroke-width="3"/><circle cx="446" cy="436" r="17" fill="#FFF3B0" stroke="{INK}" stroke-width="3.5"/><circle cx="446" cy="436" r="30" fill="url(#glow)"/></g>
<g><path d="M126,640 L154,540 L182,640Z" fill="#2E7D32" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M138,606 q16,-14 32,0 M146,572 q9,-10 18,0" fill="none" stroke="#57B84A" stroke-width="5" stroke-linecap="round"/>
<path d="M418,640 L446,540 L474,640Z" fill="#2E7D32" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="M430,606 q16,-14 32,0 M438,572 q9,-10 18,0" fill="none" stroke="#57B84A" stroke-width="5" stroke-linecap="round"/>
<path d="M118,640 h72 l-8,34 h-56Z" fill="#C9B8A3" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M410,640 h72 l-8,34 h-56Z" fill="#C9B8A3" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/></g>
<!-- gold gate sides -->
<g stroke="#C99612" stroke-width="6" stroke-linecap="round"><path d="M18,640 V470 M52,640 V452 M86,640 V470 M18,520 H96 M18,592 H96"/><path d="M514,640 V470 M548,640 V452 M582,640 V470 M504,520 H592 M504,592 H592"/></g>
<g fill="#FFC93C" stroke="{INK}" stroke-width="2.5"><circle cx="18" cy="462" r="9"/><circle cx="52" cy="444" r="9"/><circle cx="86" cy="462" r="9"/><circle cx="514" cy="462" r="9"/><circle cx="548" cy="444" r="9"/><circle cx="582" cy="462" r="9"/></g>
<!-- rose hedges -->
<path d="M-6,668 Q30,612 78,644 Q112,604 158,640 Q196,612 224,652 L224,700 L-6,700Z" fill="#2E8B3A" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M376,652 Q410,610 448,642 Q488,602 526,640 Q566,612 606,656 L606,700 L376,700Z" fill="#2E8B3A" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<g fill="#E91E63" stroke="{INK}" stroke-width="2.5"><circle cx="52" cy="646" r="11"/><circle cx="128" cy="636" r="11"/><circle cx="192" cy="654" r="10"/><circle cx="424" cy="646" r="11"/><circle cx="500" cy="634" r="11"/><circle cx="566" cy="654" r="10"/></g>
<g fill="none" stroke="#FFB7D5" stroke-width="2.5"><path d="M46,646 q6,-7 12,0 q-6,7 -12,0 M122,636 q6,-7 12,0 q-6,7 -12,0 M494,634 q6,-7 12,0 q-6,7 -12,0"/></g>
{tree(58,392,.62)}{tree(548,384,.58)}
<!-- ground + red carpet -->
<path d="M0,690 L600,690 L600,900 L0,900Z" fill="#A9D68F" stroke="{INK}" stroke-width="4"/>
<path d="M196,900 L262,690 L344,690 L424,900Z" fill="#C0392B" stroke="{INK}" stroke-width="4.5"/>
<path d="M224,900 L280,700 M392,900 L330,700" stroke="#FFC93C" stroke-width="5"/>
<path d="M0,806 H600" stroke="#8FBF74" stroke-width="5"/>
<!-- limousine hint left-bottom -->
<g><path d="M-20,742 Q30,706 104,710 L150,678 Q196,668 226,706 L252,714 Q272,724 268,748 L264,764 L-16,764Z" fill="#22262E" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M112,708 L148,686 Q182,680 206,706Z" fill="#9AD6F5" stroke="{INK}" stroke-width="3.5"/><path d="M162,684 V708" stroke="{INK}" stroke-width="3"/>
<circle cx="52" cy="764" r="24" fill="#111" stroke="{INK}" stroke-width="4"/><circle cx="52" cy="764" r="10" fill="#D9DEE3" stroke="{INK}" stroke-width="3"/>
<circle cx="212" cy="764" r="24" fill="#111" stroke="{INK}" stroke-width="4"/><circle cx="212" cy="764" r="10" fill="#D9DEE3" stroke="{INK}" stroke-width="3"/>
<path d="M-8,730 H250" stroke="#FFC93C" stroke-width="4"/></g>
{sparkle(92,300,.8)}{sparkle(516,286,.95)}{sparkle(452,170,.65)}{sparkle(140,168,.6)}
<!-- carpet pattern + gate/hedge cast shadows (sun top-left, shadows fall right) -->
<g fill="none" stroke="#FFD98A" stroke-width="3.5" opacity=".8"><path d="M300,716 l22,20 l-22,20 l-22,-20Z M306,786 l28,24 l-28,24 l-28,-24Z M312,862 l30,24 l-30,24 l-30,-24Z"/></g>
<g fill="#173A5E" filter="url(#soft7)"><ellipse cx="150" cy="706" rx="130" ry="22" opacity=".20"/><ellipse cx="490" cy="706" rx="126" ry="22" opacity=".22"/></g>
<g fill="#173A5E" opacity=".15" filter="url(#soft3)"><path d="M18,640 l70,44 l16,0 l-70,-44Z M52,640 l70,44 l16,0 l-70,-44Z M514,640 l70,40 l16,0 l-70,-40Z"/></g>
<!-- limo ground shadow + body reflection streaks -->
<ellipse cx="128" cy="792" rx="150" ry="18" fill="#10283F" opacity=".34" filter="url(#soft7)"/>
<g stroke="#BFE9FF" stroke-width="6" opacity=".55" stroke-linecap="round"><path d="M22,726 L118,716 M150,714 L238,724"/></g>
<path d="M-16,756 h280 l-4,10 h-272Z" fill="#000" opacity=".35"/>
<!-- stone path joints on lawn -->
<g stroke="#8FBF74" stroke-width="4"><path d="M40,736 h120 M440,736 h120 M20,850 h150 M452,850 h128"/></g>
{grass_flowers(858)}'''

# ---------------- CHARACTERS (unique paths) ----------------
def shinchan():
    skin="#FFD2A1"; skin_sh="#F0A868"
    return f'''
{ground_shadow(300,856,178)}
<!-- motion arcs: butt-dance hip sway (clothed) -->
<path d="M96,612 Q52,664 84,724 M504,600 Q552,656 518,720" fill="none" stroke="#1D6FB8" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 12"/>
<path d="M118,580 Q84,614 96,656 M486,566 Q524,604 510,648" fill="none" stroke="#FF7EB6" stroke-width="6" stroke-linecap="round" stroke-dasharray="13 11"/>
{sparkle(92,520,.75)}{sparkle(512,508,.85)}
<!-- legs: knees bent opposite, hip cocked -->
<path d="M212,690 Q188,748 176,796 L226,806 Q240,756 258,716Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M356,700 Q392,742 402,790 L352,804 Q334,754 322,720Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M356,700 Q392,742 402,790 L380,798 Q366,748 344,712Z" fill="{skin_sh}" opacity=".65"/>
<!-- socks + shoes (orange-red per approved ref) -->
<path d="M174,788 L228,798 L226,826 L172,818Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M350,788 L404,782 L410,810 L354,820Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M158,818 Q150,848 186,852 L248,850 Q264,850 256,830 Q246,812 222,814 L196,806 Q170,802 158,818Z" fill="#F04E23" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M340,820 Q334,850 372,854 L434,850 Q452,848 442,828 Q430,810 404,814 L378,806 Q352,804 340,820Z" fill="#F04E23" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M158,842 L254,840 M342,844 L440,840" stroke="#FFFDF4" stroke-width="7"/>
<path d="M196,820 l22,4 M384,820 l22,3" stroke="#FFF" stroke-width="5" stroke-linecap="round"/>
<!-- yellow baggy shorts, shifted for hip sway -->
<path d="M168,606 Q300,582 438,612 L460,720 Q392,742 332,724 L306,664 L282,728 Q212,742 146,714Z" fill="#FFE135" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M372,600 Q424,608 430,612 L448,712 Q402,728 356,720 Q386,664 372,600Z" fill="#E8B90E" opacity=".75"/>
<path d="M196,624 Q214,652 206,684 M404,630 Q392,660 400,690 M282,720 Q292,686 306,662 M330,716 Q320,688 306,662" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".55"/>
<path d="M188,612 Q222,640 252,636 M420,618 Q392,644 362,640" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".6"/>
<!-- arms behind torso sides: elbows out, hands to hips -->
<path d="M196,502 Q126,536 116,590 Q124,630 178,638" fill="none" stroke="{INK}" stroke-width="56" stroke-linecap="round"/>
<path d="M196,502 Q126,536 116,590 Q124,630 178,638" fill="none" stroke="{skin}" stroke-width="44" stroke-linecap="round"/>
<path d="M410,502 Q480,532 490,586 Q482,628 428,636" fill="none" stroke="{INK}" stroke-width="56" stroke-linecap="round"/>
<path d="M410,502 Q480,532 490,586 Q482,628 428,636" fill="none" stroke="{skin}" stroke-width="44" stroke-linecap="round"/>
<path d="M132,566 Q128,600 156,622 M474,562 Q480,598 450,620" fill="none" stroke="{skin_sh}" stroke-width="10" stroke-linecap="round" opacity=".55"/>
<!-- red tee, wide chubby torso, shoulder caps -->
<path d="M188,452 Q300,426 414,452 L464,532 Q428,556 396,542 L408,626 Q300,652 196,624 L208,542 Q176,556 140,528Z" fill="#ED1C24" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M356,442 Q408,452 408,452 L452,530 Q420,552 392,540 L402,624 Q366,634 330,636 Q372,540 356,442Z" fill="#B80F18" opacity=".8"/>
<path d="M150,526 Q182,552 212,540 M452,530 Q420,552 392,540" fill="none" stroke="{INK}" stroke-width="4"/>
<path d="M238,560 Q252,596 244,624 M340,556 Q330,592 340,626 M262,492 Q300,506 338,490" fill="none" stroke="#8E0B12" stroke-width="3.5" opacity=".65"/>
<path d="M258,446 Q300,474 344,446 Q336,482 300,486 Q264,482 258,446Z" fill="#C8101A" stroke="{INK}" stroke-width="4"/>
<!-- fingered hands gripping hips over shorts -->
<!-- contact shadow where palms press the shorts -->
<path d="M146,606 Q196,592 232,610 Q226,664 184,672 Q146,664 146,606Z" fill="#B8860B" opacity=".38"/>
<path d="M458,602 Q408,590 372,608 Q378,660 420,668 Q458,660 458,602Z" fill="#B8860B" opacity=".38"/>
<g fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round">
<!-- left palm base wrapping hip side + 4 fingers curling medially over shorts front -->
<path d="M150,604 Q132,630 148,654 Q164,672 192,666 L196,606 Q172,592 150,604Z"/>
<rect x="176" y="600" width="54" height="17" rx="8.5" transform="rotate(4 176 608)"/>
<rect x="178" y="619" width="58" height="17" rx="8.5" transform="rotate(2 178 627)"/>
<rect x="176" y="638" width="52" height="16" rx="8"/>
<rect x="170" y="655" width="42" height="15" rx="7.5" transform="rotate(-4 170 662)"/>
<!-- left thumb hooked over waistband -->
<path d="M158,608 Q180,590 202,592 Q212,596 206,608 Q196,618 174,618 Q160,618 158,608Z"/>
<!-- right palm base + fingers -->
<path d="M454,600 Q472,626 456,650 Q440,668 412,662 L408,602 Q432,588 454,600Z"/>
<rect x="374" y="596" width="54" height="17" rx="8.5" transform="rotate(-4 428 604)"/>
<rect x="368" y="615" width="58" height="17" rx="8.5" transform="rotate(-2 426 623)"/>
<rect x="376" y="634" width="52" height="16" rx="8"/>
<rect x="392" y="651" width="42" height="15" rx="7.5" transform="rotate(4 434 658)"/>
<path d="M446,604 Q424,586 402,588 Q392,592 398,604 Q408,614 430,614 Q444,614 446,604Z"/></g>
<path d="M218,604 q8,4 6,10 M224,623 q8,4 6,10 M216,642 q8,3 6,9 M386,600 q-8,4 -6,10 M380,619 q-8,4 -6,10 M388,638 q-8,3 -6,9" fill="none" stroke="#B96A30" stroke-width="3"/>
<circle cx="168" cy="618" r="6" fill="#FFE3C2" opacity=".85"/><circle cx="436" cy="614" r="6" fill="#FFE3C2" opacity=".85"/>
<!-- HEAD: POTATO — wider than tall, flat top, low massive cheek bulge, flat chin -->
<ellipse cx="124" cy="350" rx="32" ry="40" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="478" cy="346" rx="33" ry="41" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M462,330 q16,13 2,32 M140,334 q-15,13 -2,30" fill="none" stroke="{INK}" stroke-width="3.5"/>
<path d="M150,296 C144,212 206,158 300,156 C394,158 456,212 450,296 C484,352 464,430 382,448 Q300,460 218,448 C136,430 116,352 150,296Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M398,176 C442,212 456,252 450,296 C484,352 464,430 382,448 Q410,344 398,176Z" fill="{skin_sh}" opacity=".5"/>
<!-- BUZZ hair: thin cap only, high smooth hairline, tiny sideburn points, stipple texture -->
<path d="M148,292 C142,206 208,150 302,148 C398,150 460,208 454,292 L442,258 L420,274 L400,246 L374,268 L346,242 L318,264 L290,240 L262,262 L234,242 L208,266 L186,246 L168,272Z" fill="#17120F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<g stroke="#57493C" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M196,214 l10,-12 M232,196 l10,-12 M272,186 l9,-13 M314,184 l8,-13 M354,190 l9,-12 M390,204 l11,-10 M168,248 l13,-7 M432,246 l-13,-8 M214,226 l11,-10 M386,224 l-11,-10"/></g>
<g fill="#3A2F26"><circle cx="252" cy="176" r="3"/><circle cx="302" cy="168" r="3"/><circle cx="350" cy="176" r="3"/><circle cx="216" cy="196" r="2.6"/><circle cx="388" cy="196" r="2.6"/></g>
<!-- CATERPILLAR BROWS: two thick near-horizontal black bars dominating the forehead -->
<path d="M190,292 Q218,260 262,258 Q290,260 292,274 Q292,288 268,290 Q228,292 202,300 Q188,302 190,292Z" fill="#17120F"/>
<path d="M414,292 Q386,260 342,258 Q314,260 312,274 Q312,288 336,290 Q376,292 402,300 Q416,302 414,292Z" fill="#17120F"/>
<!-- eyes: small wide-apart black ovals under the brow bars -->
<ellipse cx="248" cy="332" rx="24" ry="27" fill="#17120F"/><ellipse cx="356" cy="332" rx="24" ry="27" fill="#17120F"/>
<circle cx="255" cy="322" r="7" fill="#fff"/><circle cx="363" cy="322" r="7" fill="#fff"/>
<circle cx="241" cy="344" r="3" fill="#fff" opacity=".85"/><circle cx="349" cy="344" r="3" fill="#fff" opacity=".85"/>
<path d="M222,310 Q248,296 274,310 M330,310 Q356,296 382,310" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<!-- tiny nose + wide low grin set into the cheek mass -->
<path d="M301,352 q9,7 0,14 q-7,5 -13,-2" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M212,386 Q298,362 396,380 Q390,436 312,448 Q230,450 212,386Z" fill="#7A1F1F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M222,388 Q300,370 386,382 Q378,396 344,396 L258,398 Q230,398 222,388Z" fill="#FFFDF4"/>
<path d="M256,432 Q306,408 358,428 Q338,448 304,448 Q270,448 256,432Z" fill="#FF7E93"/>
<path d="M396,380 q18,-8 25,5 M212,386 q-17,-4 -21,10" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="184" cy="372" rx="32" ry="17" fill="#FF9E9E" opacity=".65"/><ellipse cx="424" cy="368" rx="30" ry="16" fill="#FF9E9E" opacity=".65"/>
<path d="M150,330 Q156,400 204,432 M456,326 Q450,398 402,430" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".45"/>'''

def nene():
    skin="#FFD9B3"; hair="#C65A1E"; hair_sh="#96400F"
    return f'''
{ground_shadow(300,856,160)}
<!-- anger marks -->
<g stroke="#E74C3C" stroke-width="8" stroke-linecap="round"><path d="M452,196 q18,4 26,-12 M478,184 q-2,18 -16,24 M462,220 q16,-8 30,0 M492,220 q-14,8 -30,0"/></g>
<path d="M104,560 Q66,600 82,652" fill="none" stroke="#E74C3C" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 10"/>
<!-- legs planted apart -->
<path d="M238,664 Q228,736 222,792 L268,796 Q276,734 284,684Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M330,680 Q344,736 356,790 L402,782 Q390,724 374,664Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M220,784 L270,788 L270,818 L218,814Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M354,782 L404,774 L410,804 L358,812Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M204,814 Q196,846 234,850 L292,848 Q308,846 300,826 Q290,808 264,812 L236,804 Q212,800 204,814Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M344,812 Q338,844 376,848 L434,844 Q450,842 442,822 Q432,804 406,808 L378,800 Q352,798 344,812Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M206,838 L298,836 M346,836 L440,832" stroke="#FFFDF4" stroke-width="7"/>
<!-- pink pleated skirt (task spec) -->
<path d="M222,556 Q300,540 380,556 L452,696 Q372,724 300,714 Q228,724 150,694Z" fill="#FF6FA5" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M344,548 Q380,556 380,556 L436,688 Q392,706 348,710 Q378,628 344,548Z" fill="#D94F83" opacity=".8"/>
<path d="M238,566 L216,694 M282,562 L276,706 M326,562 L342,704 M366,570 L398,690" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".5"/>
<path d="M172,676 Q232,702 300,696 Q368,702 430,676" fill="none" stroke="#FFD1E8" stroke-width="8"/>
<!-- yellow top, white collar, puff shoulder caps -->
<path d="M228,442 Q300,424 374,442 L402,506 Q376,526 352,512 L362,574 Q300,590 240,572 L250,512 Q224,526 198,502Z" fill="#FFD93B" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M330,434 Q374,442 374,442 L402,506 Q376,526 352,512 L362,574 Q332,582 304,584 Q340,510 330,434Z" fill="#E8A90E" opacity=".75"/>
<path d="M260,436 Q300,468 342,436 Q336,474 300,480 Q266,474 260,436Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<g fill="#E91E63" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M300,478 L272,462 Q262,480 274,494Z"/><path d="M300,478 L330,462 Q340,480 328,494Z"/><circle cx="300" cy="478" r="8"/></g>
<circle cx="300" cy="500" r="7" fill="#E91E63" stroke="{INK}" stroke-width="3"/><circle cx="300" cy="532" r="7" fill="#E91E63" stroke="{INK}" stroke-width="3"/>
<path d="M198,502 Q224,526 250,512 M402,506 Q376,526 352,512" fill="none" stroke="{INK}" stroke-width="4"/>
<!-- REAL hair set: small triangular side pigtails at ear level, mint ties visible -->
<path d="M186,338 Q128,322 96,348 Q68,340 70,368 Q50,388 80,402 Q74,430 106,424 Q124,446 146,420 Q172,428 184,398 L190,356Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M418,330 Q474,310 506,338 Q534,328 534,358 Q556,380 524,392 Q532,420 500,414 Q480,438 458,412 Q432,422 420,392 L414,348Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M172,356 Q126,352 94,372 M170,384 Q128,390 98,406 M432,348 Q478,340 510,362 M434,376 Q476,380 506,398" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round"/>
<circle cx="156" cy="366" r="18" fill="#8FE3C0" stroke="{INK}" stroke-width="4"/><circle cx="448" cy="358" r="18" fill="#8FE3C0" stroke="{INK}" stroke-width="4"/>
<circle cx="150" cy="360" r="5.5" fill="#E6FFF2"/><circle cx="442" cy="352" r="5.5" fill="#E6FFF2"/>
<!-- HEAD squarer jaw -->
<ellipse cx="182" cy="348" rx="24" ry="36" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="420" cy="348" rx="24" ry="36" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M192,300 C190,214 240,168 302,168 C366,168 414,216 412,300 C432,352 424,414 368,438 Q302,452 236,438 C182,414 174,352 192,300Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M366,190 C402,224 414,262 412,302 C424,366 398,428 340,442 Q372,330 366,190Z" fill="#F0A868" opacity=".45"/>
<!-- auburn bob + soft scallop bangs (not a crown) -->
<path d="M188,340 C178,226 232,158 304,156 C376,158 424,228 418,342 L404,314 L384,332 L362,308 L340,330 L316,306 L292,328 L268,306 L244,328 L224,308 L206,332Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<!-- signature swept fringe mass, low and integrated (not a bun) -->
<path d="M232,196 Q292,162 364,176 M252,220 Q306,192 366,202" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round"/>
<path d="M318,162 q14,-26 40,-32" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M226,206 Q286,176 356,198 M238,232 Q292,208 348,226" fill="none" stroke="#E88A4A" stroke-width="6" stroke-linecap="round" opacity=".85"/>
<!-- angry brows + half-lid eyes -->
<path d="M216,322 L282,342 L278,358 L214,340Z" fill="#5C2E0E"/>
<path d="M388,322 L322,342 L326,358 L390,340Z" fill="#5C2E0E"/>
<path d="M222,366 Q250,348 282,364 Q278,392 250,394 Q226,392 222,366Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M322,364 Q354,348 382,366 Q378,392 350,394 Q326,392 322,364Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<circle cx="260" cy="380" r="15" fill="#17120F"/><circle cx="344" cy="380" r="15" fill="#17120F"/>
<circle cx="265" cy="375" r="4.5" fill="#fff"/><circle cx="349" cy="375" r="4.5" fill="#fff"/>
<path d="M218,362 Q252,346 286,362 M318,362 Q352,346 386,362" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M302,384 q8,8 -2,14" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- wavy frown -->
<path d="M268,428 Q284,416 300,428 Q316,440 334,426" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>
<ellipse cx="222" cy="406" rx="26" ry="14" fill="#FF8A8A" opacity=".75"/><ellipse cx="384" cy="406" rx="26" ry="14" fill="#FF8A8A" opacity=".75"/>
<!-- RABBIT PLUSH squeezed front-centre -->
<path d="M262,548 Q196,520 158,470 Q140,438 176,428 Q226,438 264,492 Q282,522 262,548Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M252,528 Q204,504 178,466 Q214,472 250,510Z" fill="#FFB7D5"/>
<path d="M340,546 Q392,478 448,462 Q484,462 474,498 Q448,544 384,562 Q352,566 340,546Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M360,540 Q402,496 442,484 Q424,528 376,548Z" fill="#FFB7D5"/>
<ellipse cx="302" cy="664" rx="80" ry="68" fill="#FFFDF7" stroke="{INK}" stroke-width="5.5"/>
<path d="M352,592 Q392,646 372,706 Q340,722 306,722 Q366,680 352,592Z" fill="#E7DDD2" opacity=".9"/>
<ellipse cx="302" cy="592" rx="94" ry="72" fill="#FFFDF7" stroke="{INK}" stroke-width="5.5"/>
<path d="M362,512 Q398,566 376,624 Q344,642 308,642 Q372,590 362,512Z" fill="#E7DDD2" opacity=".85"/>
<!-- rabbit squeezed face: >< eyes, stitched mouth -->
<path d="M244,556 L270,569 L244,584 M360,556 L334,569 L360,584" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M296,592 q8,-6 14,0 q-6,8 -14,0 M303,600 v10 M292,618 q11,-8 22,0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="240" cy="622" rx="20" ry="11" fill="#FFB7D5" opacity=".8"/><ellipse cx="364" cy="622" rx="20" ry="11" fill="#FFB7D5" opacity=".8"/>
<path d="M302,498 q0,20 0,34 M238,646 q64,26 128,0" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/>
<!-- rabbit limbs dangling -->
<path d="M226,620 Q186,640 190,678 Q208,696 236,672Z" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M378,620 Q418,642 412,680 Q392,696 366,670Z" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<ellipse cx="256" cy="726" rx="26" ry="36" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(12 256 726)"/>
<ellipse cx="350" cy="726" rx="26" ry="36" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(-12 350 726)"/>
<ellipse cx="256" cy="738" rx="12" ry="18" fill="#FFB7D5"/><ellipse cx="350" cy="738" rx="12" ry="18" fill="#FFB7D5"/>
<!-- impact star BEHIND punch fist, centred on contact point -->
<path d="M360,592 l6,-26 l11,20 l25,-10 l-12,23 l23,9 l-26,8 l11,23 l-22,-14 l-12,21 l-5,-26 l-24,8 l14,-21 l-23,-11 l26,-6 l-9,-24 l18,18Z" fill="#FFE45C" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<!-- arms: stroked shoulder-elbow-wrist; left grips, right drives punch -->
<path d="M228,498 Q172,532 178,584 Q188,624 232,622" fill="none" stroke="{INK}" stroke-width="52" stroke-linecap="round"/>
<path d="M228,498 Q172,532 178,584 Q188,624 232,622" fill="none" stroke="{skin}" stroke-width="41" stroke-linecap="round"/>
<path d="M380,498 Q452,516 464,556 Q452,598 402,596" fill="none" stroke="{INK}" stroke-width="52" stroke-linecap="round"/>
<path d="M380,498 Q452,516 464,556 Q452,598 402,596" fill="none" stroke="{skin}" stroke-width="41" stroke-linecap="round"/>
<!-- puff sleeve caps over shoulder origins -->
<path d="M204,476 Q234,458 254,482 Q248,510 220,514 Q198,502 204,476Z" fill="#FFD93B" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M352,482 Q378,458 404,478 Q410,506 384,514 Q356,506 352,482Z" fill="#FFD93B" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<!-- cheek squeeze dents + stress creases on rabbit -->
<path d="M214,578 Q238,600 232,640 M392,556 Q372,588 386,624" fill="none" stroke="#CBBFAE" stroke-width="5" stroke-linecap="round"/>
<path d="M252,566 l22,14 M254,646 l24,-12 M356,548 l-16,22" stroke="#CBBFAE" stroke-width="3.5" stroke-linecap="round"/>
<g fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round">
<!-- LEFT GRIP: palm on rabbit cheek, 4 fingers pressing medially, thumb under jaw -->
<path d="M206,588 Q192,622 214,646 Q238,662 262,646 L264,592 Q236,574 206,588Z"/>
<rect x="236" y="588" width="42" height="16" rx="8" transform="rotate(10 236 596)"/>
<rect x="240" y="608" width="44" height="16" rx="8" transform="rotate(4 240 616)"/>
<rect x="238" y="628" width="40" height="15" rx="7.5" transform="rotate(-4 238 635)"/>
<path d="M222,646 Q246,668 276,660 Q286,654 278,642 Q262,630 236,634 Q220,636 222,646Z"/>
<!-- RIGHT PUNCH FIST: knuckle row on contact (left) edge, thumb tucked across front -->
<path d="M368,562 Q402,548 424,572 Q436,600 418,624 Q392,642 366,626 Q348,606 354,582 Q358,568 368,562Z"/>
<circle cx="362" cy="574" r="12"/><circle cx="356" cy="594" r="12"/><circle cx="362" cy="614" r="11"/>
<path d="M378,622 Q402,634 422,618 Q428,604 412,600 Q390,600 376,610 Q370,618 378,622Z"/></g>
<path d="M282,592 q8,5 5,11 M290,610 q8,4 5,10 M282,628 q7,3 5,9 M384,566 q10,16 8,38 M404,570 q8,16 4,36" fill="none" stroke="#B96A30" stroke-width="3"/>
<circle cx="224" cy="604" r="6" fill="#FFE3C2" opacity=".85"/><circle cx="396" cy="576" r="6" fill="#FFE3C2" opacity=".85"/>
'''

def ai_chan():
    skin="#FFE3C2"; hair="#FFD93B"; hair_sh="#E8A90E"
    return f'''
{ground_shadow(300,856,150)}
<!-- rose petals + sparkles -->
<g fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"><path d="M96,300 q22,-16 34,4 q-18,18 -34,-4Z"/><path d="M486,356 q24,-12 32,10 q-20,14 -32,-10Z"/><path d="M120,520 q22,-14 32,6 q-18,16 -32,-6Z"/><path d="M478,560 q22,-14 32,6 q-18,16 -32,-6Z"/></g>
{sparkle(88,420,.8)}{sparkle(516,452,.9)}{sparkle(492,238,.65)}
<!-- WAIST-LENGTH blonde WAVES: scalloped edges + outward curls at the ends, behind body -->
<path d="M300,138 C212,138 174,206 182,292 Q150,340 176,388 Q146,438 174,486 Q144,538 176,584 Q148,634 192,668 Q176,718 232,710 Q240,754 286,722 L320,722 Q364,756 374,710 Q432,720 414,666 Q460,632 430,582 Q462,536 432,484 Q462,436 432,386 Q458,338 426,290 C436,204 392,138 300,138Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M372,170 C420,212 432,254 426,290 Q458,338 432,386 Q462,436 432,484 Q462,536 430,582 Q460,632 414,666 Q432,720 374,710 Q404,470 372,170Z" fill="{hair_sh}" opacity=".65"/>
<path d="M216,250 Q198,340 222,430 Q204,520 230,610 Q220,660 246,692 M396,250 Q414,340 390,430 Q408,520 382,610 Q392,660 368,692 M252,196 Q234,300 248,420" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<path d="M196,430 q26,20 52,6 M364,436 q26,14 50,-6 M206,580 q24,18 48,6 M360,586 q24,12 46,-6" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>
<!-- hair-flip arc strand flying right -->
<path d="M396,306 Q470,252 538,282 Q576,300 564,338 Q586,376 540,398 Q548,362 508,356 Q528,330 484,326 Q438,322 410,346 Q392,330 396,306Z" fill="{hair}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M420,314 Q486,276 540,302 M438,340 Q498,330 536,356 M512,382 q20,0 24,-18" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M404,322 Q470,282 528,300" fill="none" stroke="#FFF3A0" stroke-width="5" stroke-linecap="round" opacity=".9"/>
<path d="M452,262 Q520,236 562,282 M446,428 Q516,446 552,404" fill="none" stroke="#E91E63" stroke-width="5" stroke-linecap="round" stroke-dasharray="13 10"/>
<!-- legs crossed elegant -->
<path d="M266,656 Q258,736 250,796 L286,800 Q296,732 306,678Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M334,664 Q362,724 394,774 L362,800 Q328,744 308,692Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- frill socks -->
<path d="M240,786 q12,14 24,0 q12,14 26,0 l-2,30 l-46,0Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M356,782 q14,12 24,-2 q14,10 26,-4 l14,26 l-42,18Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<!-- red Mary Janes -->
<path d="M228,816 Q220,848 258,852 L312,850 Q328,848 320,828 Q310,810 284,814 L256,806 Q234,802 228,816Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M366,818 Q386,842 420,830 L448,812 Q458,796 436,788 Q410,782 392,798 L366,796 Q352,804 366,818Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M248,820 h58 M388,802 l34,-8" stroke="{INK}" stroke-width="5"/><circle cx="278" cy="820" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<!-- pink frill dress: layered scallop skirt -->
<path d="M248,440 Q300,426 354,440 L388,502 Q362,520 340,506 L430,648 Q438,692 392,690 Q378,720 340,700 Q322,730 288,706 Q256,730 234,698 Q192,716 182,680 Q140,678 162,634 L262,506 Q236,520 212,500Z" fill="#FF9EC7" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M330,434 Q362,440 362,440 L392,504 Q364,522 342,508 L430,648 Q438,692 392,690 Q378,720 340,700 Q368,570 330,434Z" fill="#E56AA0" opacity=".75"/>
<path d="M170,640 Q230,676 300,668 Q372,676 424,644 L430,648 Q438,692 392,690 Q378,720 340,700 Q322,730 288,706 Q256,730 234,698 Q192,716 182,680 Q140,678 162,634Z" fill="#FFF3F8" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M252,540 L216,648 M300,548 L300,664 M348,540 L386,648" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".45"/>
<path d="M206,500 Q232,522 256,508 M392,504 Q364,522 342,508" fill="none" stroke="#FFF3F8" stroke-width="9"/>
<!-- lace collar + red chest bow -->
<path d="M258,436 Q300,466 344,436 Q338,472 300,478 Q264,472 258,436Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4"/>
<g fill="#E7263A" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M300,496 L252,468 Q232,496 252,524Z"/><path d="M300,496 L350,468 Q370,496 350,524Z"/><circle cx="300" cy="496" r="14"/></g>
<path d="M288,508 l-12,34 l22,-8 M312,508 l12,34 l-22,-8" fill="#E7263A" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<!-- left arm bent, hand near mouth; right arm flipping hair -->
<path d="M244,498 Q196,534 204,584 Q228,542 258,456" fill="none" stroke="{INK}" stroke-width="48" stroke-linecap="round"/>
<path d="M244,498 Q196,534 204,584 Q228,542 258,456" fill="none" stroke="{skin}" stroke-width="37" stroke-linecap="round"/>
<path d="M362,492 Q430,494 450,446 Q460,414 452,386" fill="none" stroke="{INK}" stroke-width="48" stroke-linecap="round"/>
<path d="M362,492 Q430,494 450,446 Q460,414 452,386" fill="none" stroke="{skin}" stroke-width="37" stroke-linecap="round"/>
<!-- puff sleeve caps over shoulder origins -->
<path d="M212,472 Q246,452 270,480 Q264,514 230,518 Q204,504 212,472Z" fill="#FF9EC7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M336,480 Q362,452 394,474 Q402,508 370,518 Q340,510 336,480Z" fill="#FF9EC7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<!-- HEAD narrow oval, soft pointed chin — slimmest of the trio -->
<ellipse cx="210" cy="322" rx="18" ry="30" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="394" cy="322" rx="18" ry="30" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<path d="M218,286 C216,206 254,162 302,162 C352,162 388,208 386,288 C398,344 386,408 340,430 Q302,442 264,430 C220,408 208,344 218,286Z" fill="{skin}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M352,198 C380,232 388,262 386,288 C390,350 362,408 324,428 Q348,322 352,198Z" fill="#F0A868" opacity=".4"/>
<!-- swept scallop bangs + WAVY side locks curling at the tips -->
<path d="M212,326 C202,216 246,150 302,148 C360,150 402,220 394,330 L378,268 Q356,302 332,262 Q308,300 284,260 Q258,300 238,264 Q222,296 212,326Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M226,300 Q212,380 232,440 Q214,496 240,544 Q256,500 248,442 Q258,380 240,322Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M380,300 Q394,380 374,442 Q392,498 366,546 Q350,500 358,442 Q348,380 366,322Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M234,400 q14,16 8,40 M372,402 q-14,16 -8,40" fill="none" stroke="{hair_sh}" stroke-width="4" stroke-linecap="round"/>
<path d="M240,206 Q300,176 362,204" fill="none" stroke="#FFF3A0" stroke-width="7" stroke-linecap="round"/>
<!-- BIG red head bow -->
<g fill="#E7263A" stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M292,156 L196,96 Q168,150 198,198 Q246,196 292,172Z"/>
<path d="M314,156 L412,92 Q442,148 410,198 Q360,196 314,172Z"/>
<rect x="284" y="140" width="38" height="42" rx="12"/></g>
<path d="M282,158 Q238,138 210,146 M324,158 Q370,136 398,144" fill="none" stroke="#8E0B1E" stroke-width="4"/>
<!-- thin high arched brows, smug half-lid lashed blue eyes -->
<path d="M236,296 Q260,280 286,292 M320,292 Q346,278 372,294" fill="none" stroke="#8A5A12" stroke-width="5" stroke-linecap="round"/>
<path d="M238,330 Q260,312 284,328 Q281,356 259,358 Q241,356 238,330Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M322,328 Q346,312 368,330 Q365,356 345,358 Q325,356 322,328Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="261" cy="337" rx="11.5" ry="15" fill="#2E7FC2"/><ellipse cx="345" cy="337" rx="11.5" ry="15" fill="#2E7FC2"/>
<circle cx="261" cy="339" r="6" fill="#17120F"/><circle cx="345" cy="339" r="6" fill="#17120F"/>
<circle cx="265" cy="331" r="4" fill="#fff"/><circle cx="349" cy="331" r="4" fill="#fff"/>
<path d="M234,324 Q260,308 288,322 M318,322 Q346,308 372,324" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
<path d="M236,326 l-15,-9 M244,315 l-11,-13 M370,326 l15,-9 M362,315 l11,-13" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M302,354 q7,7 -2,12" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- rich-girl smug laugh: small, offset, chin-up -->
<path d="M278,386 Q304,376 332,386 Q328,412 304,416 Q282,412 278,386Z" fill="#7A1F1F" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M283,388 Q304,381 327,388 Q323,397 304,398 Q287,397 283,388Z" fill="#FFFDF4"/>
<path d="M290,407 Q304,399 318,407 Q311,416 304,416 Q296,416 290,407Z" fill="#FF7E93"/>
<path d="M332,386 q10,-4 14,3" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="240" cy="378" rx="24" ry="13" fill="#FF9EC7" opacity=".8"/><ellipse cx="368" cy="378" rx="24" ry="13" fill="#FF9EC7" opacity=".8"/>
<!-- LEFT HAND at mouth: back of hand, fingertips curled DOWN over mouth corner, thumb at jaw -->
<g fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round">
<path d="M236,458 Q226,424 244,404 Q266,388 288,402 Q302,420 294,448 Q282,470 258,468 Q242,468 236,458Z"/>
<path d="M242,404 Q238,428 248,444 Q258,448 260,434 Q260,414 254,402Z"/>
<path d="M260,398 Q258,424 268,440 Q278,442 279,428 Q278,408 270,396Z"/>
<path d="M278,404 Q278,426 286,438 Q295,438 294,424 Q292,408 286,400Z"/>
<path d="M290,438 Q308,434 312,446 Q308,460 292,458 Q282,452 290,438Z"/></g>
<path d="M256,412 q2,14 6,24 M274,412 q2,12 6,20" fill="none" stroke="#D9823F" stroke-width="3"/>
<!-- RIGHT HAND gripping flip lock: palm UNDER ribbon, fingertips curl DOWN over its top edge -->
<g fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round">
<path d="M420,394 Q410,360 434,346 Q464,336 484,356 Q494,384 470,400 Q442,408 420,394Z"/>
<path d="M428,348 Q424,372 434,386 Q444,388 445,374 Q444,354 437,344Z"/>
<path d="M448,342 Q446,368 456,382 Q466,382 466,368 Q464,348 457,340Z"/>
<path d="M467,348 Q467,370 475,380 Q484,378 482,364 Q479,350 474,344Z"/>
<path d="M422,380 Q402,372 396,386 Q402,402 424,400 Q434,392 422,380Z"/></g>
<path d="M443,356 q2,14 6,22 M462,356 q2,12 5,18" fill="none" stroke="#D9823F" stroke-width="3"/>
<!-- lock strand re-emerging over fingertips: proves grip contact -->
<path d="M482,346 Q518,338 542,358" fill="none" stroke="{hair}" stroke-width="14" stroke-linecap="round"/>
<path d="M482,346 Q518,338 542,358" fill="none" stroke="{hair_sh}" stroke-width="3.5" stroke-linecap="round"/>
'''

# ---------------- DEPTH PASS: under-character light/shadow ----------------
def shinchan_under():
    return light_rays(556,70,[(120,900,300,900),(0,620,0,900)]) + contact_shadow(300,856,182,dx=-54)
def nene_under():
    return light_rays(74,80,[(300,900,500,900),(600,600,600,900)]) + contact_shadow(300,856,166,dx=54)
def ai_under():
    return light_rays(96,84,[(320,900,520,900),(600,560,600,900)]) + contact_shadow(300,856,156,dx=50)

# ---------------- DEPTH PASS: character cel / rim / texture ----------------
def shinchan_detail():
    skin_sh="#D9823F"
    return f'''
<!-- face depth: left core shade, cheek sculpt, nose/brow AO, ear depth -->
<path d="M150,312 Q156,404 216,438 Q178,428 158,378 Q146,342 150,312Z" fill="{skin_sh}" opacity=".34" filter="url(#soft3)"/>
{ao("M210,442 Q300,462 392,442 Q362,466 300,468 Q240,466 210,442Z",.26)}
{ao("M198,300 Q240,286 284,298 Q240,308 198,300Z M318,298 Q362,286 404,300 Q362,308 318,298Z",.18)}
<path d="M297,338 Q307,352 299,368 Q291,356 297,338Z" fill="{skin_sh}" opacity=".5"/>
<path d="M120,332 q13,15 4,34 M482,328 q-15,15 -6,36" fill="none" stroke="#B96A30" stroke-width="4" opacity=".7"/>
<g stroke="#E07B6A" stroke-width="2.6" opacity=".65"><path d="M162,362 l36,10 M160,376 l38,8 M408,356 l36,8 M406,370 l38,6"/></g>
<!-- buzz texture strokes + rim (sun top-right) -->
{strands(["M206,200 l12,-14","M248,182 l11,-14","M292,174 l10,-14","M336,178 l10,-13","M376,192 l12,-11","M182,232 l14,-9","M420,230 l-14,-9"],"#5A4A3C",3,.85)}
{rim("M362,162 Q436,192 452,272 Q470,340 444,404","#FFE9A8",6,.95)}
{rim("M458,314 Q478,344 468,382","#FFE9A8",5,.8)}
<!-- tee: second cel tone, folds, stitch hem, sleeve AO, collar depth -->
<path d="M206,470 Q196,552 208,618 Q226,626 246,628 Q224,548 232,462Z" fill="#8E0B12" opacity=".42" filter="url(#soft3)"/>
{ao("M150,526 Q184,556 214,542 L210,574 Q172,566 150,526Z M452,530 Q418,556 390,542 L396,574 Q434,564 452,530Z",.28)}
{strands(["M246,520 Q258,566 250,612","M300,530 Q306,576 300,620","M352,522 Q342,568 350,612","M228,486 Q262,500 300,496"],"#7A0810",3.4,.55)}
<path d="M210,610 Q300,632 394,612" fill="none" stroke="#FFD1D1" stroke-width="3" stroke-dasharray="8 7" opacity=".8"/>
{rim("M408,456 L450,528","#FFB3A0",6,.9)}
<!-- shorts folds, pocket stitch, waistband AO -->
{ao("M182,608 Q300,586 426,612 L424,634 Q300,612 186,632Z",.22)}
{strands(["M220,636 Q232,672 224,704","M286,648 Q292,684 284,714","M348,640 Q340,678 352,708","M404,634 Q398,668 406,698"],"#B8860B",3.4,.6)}
<path d="M192,626 Q224,650 254,646 M414,626 Q384,650 354,646" fill="none" stroke="#FFF3B0" stroke-width="3" stroke-dasharray="7 6" opacity=".85"/>
<!-- arms/hands AO on shorts, finger shading, knuckle light -->
{ao("M150,652 Q196,668 226,652 Q214,676 178,674 Q154,670 150,652Z M376,648 Q424,664 456,646 Q448,672 410,670 Q384,666 376,648Z",.30)}
{strands(["M158,626 q6,14 4,28 M442,622 q-6,14 -4,28"],"#B96A30",3,.7)}
<circle cx="176" cy="622" r="6" fill="#FFE3C2" opacity=".8"/><circle cx="426" cy="618" r="6" fill="#FFE3C2" opacity=".8"/>
<!-- legs cel shade + shoe gloss/sole tread -->
<path d="M196,706 Q182,752 180,792 L204,796 Q210,748 224,712Z" fill="{skin_sh}" opacity=".4"/>
<path d="M374,716 Q396,750 400,786 L378,792 Q366,752 352,724Z" fill="{skin_sh}" opacity=".35"/>
<path d="M176,828 q34,-10 66,-4 M360,830 q34,-10 66,-4" fill="none" stroke="#FFC4A8" stroke-width="6" stroke-linecap="round" opacity=".9"/>
<g stroke="#8E2418" stroke-width="3" opacity=".7"><path d="M182,846 v6 M212,846 v6 M372,848 v6 M402,846 v6"/></g>
<!-- mouth depth: inner shadow + tooth separation -->
<path d="M228,406 Q300,390 380,400 Q374,418 338,420 L262,420 Q236,418 228,406Z" fill="#4A1212" opacity=".45"/>
<path d="M264,380 v14 M306,376 v15 M346,380 v13" stroke="#D8C9B8" stroke-width="3" opacity=".8"/>'''

def nene_detail():
    return f'''
<!-- face depth: right core shade (sun left), brow/eye AO, ear + blush hatch -->
<path d="M398,306 Q406,386 352,430 Q392,414 404,364 Q406,332 398,306Z" fill="#D9823F" opacity=".34" filter="url(#soft3)"/>
{ao("M240,436 Q302,452 364,436 Q338,458 302,458 Q266,458 240,436Z",.24)}
{ao("M220,356 Q252,342 284,354 Q252,364 220,356Z M320,354 Q352,342 384,356 Q352,364 320,354Z",.20)}
<g stroke="#E07B6A" stroke-width="2.6" opacity=".65"><path d="M204,398 l34,10 M202,410 l36,8 M368,398 l34,10 M366,410 l36,8"/></g>
<path d="M176,330 q14,14 6,32 M428,330 q-14,14 -6,32" fill="none" stroke="#B96A30" stroke-width="4" opacity=".7"/>
<!-- hair strands: bob, bangs, both puffs + rim (sun left) -->
{strands(["M222,214 Q272,182 336,192","M238,244 Q292,218 352,232","M206,282 Q214,240 244,212","M396,282 Q390,238 360,210","M252,292 l8,22 M308,288 l6,24 M362,294 l4,22"],"#7A3408",3.2,.7)}
{strands(["M230,202 Q282,174 340,186"],"#FFB37A",3.4,.85)}
{rim("M196,300 Q188,224 240,182","#FFC98A",6,.95)}
{rim("M78,352 Q66,384 92,408","#FFC98A",5,.8)}
<circle cx="196" cy="296" r="5" fill="#FFD1E8"/><circle cx="402" cy="282" r="5" fill="#FFD1E8"/>
<!-- top folds/stitch, collar AO, buttons gloss -->
<path d="M356,452 Q374,496 366,536 Q348,542 334,540 Q348,494 340,446Z" fill="#B8860B" opacity=".42" filter="url(#soft3)"/>
{ao("M272,446 Q302,474 332,446 Q328,482 302,486 Q276,482 272,446Z",.18)}
{strands(["M262,512 Q268,544 262,568","M338,512 Q332,544 340,568"],"#B8860B",3.2,.6)}
<path d="M246,562 Q300,578 356,564" fill="none" stroke="#FFF3B0" stroke-width="3" stroke-dasharray="8 7" opacity=".9"/>
<circle cx="297" cy="497" r="2.6" fill="#fff"/><circle cx="297" cy="529" r="2.6" fill="#fff"/>
<!-- skirt pleat depth: alternating shade + hem stitch + underside AO -->
<g fill="#B83A6E" opacity=".38"><path d="M196,576 L172,686 L212,696 L234,588Z"/><path d="M404,584 L434,680 L404,694 L386,594Z"/></g>
{ao("M164,680 Q206,700 240,702 Q206,720 176,706 Q162,696 164,680Z M436,678 Q398,700 364,702 Q398,720 426,704 Q440,694 436,678Z",.26)}
<path d="M178,668 Q300,700 424,666" fill="none" stroke="#FFE3F0" stroke-width="3" stroke-dasharray="8 7" opacity=".9"/>
<!-- rabbit plush depth: fur shading, ear fold, stitch, contact AO from hands/fist -->
<path d="M232,548 Q214,486 224,442 Q240,486 252,540Z" fill="#E7DDD2" opacity=".8"/>
<path d="M356,556 Q398,512 426,518 Q398,556 362,564Z" fill="#E7DDD2" opacity=".8"/>
{strands(["M238,540 Q252,566 250,596","M366,540 Q354,568 358,598","M252,700 Q286,716 324,706","M262,520 Q300,506 340,520"],"#CBBFAE",3,.8)}
{ao("M204,606 Q240,640 276,622 Q262,656 224,648 Q202,634 204,606Z",.11)}
{ao("M352,552 Q402,540 424,578 Q410,620 368,612 Q346,584 352,552Z",.13)}
<path d="M226,574 q-14,18 -6,40 M378,574 q14,18 6,40" fill="none" stroke="#CBBFAE" stroke-width="4" opacity=".8"/>
<circle cx="302" cy="508" r="5" fill="#FFB7D5" opacity=".8"/>
<!-- arms/hands shading + shoe gloss -->
{strands(["M196,540 Q190,578 212,606 M428,534 Q436,566 416,592"],"#B96A30",3,.7)}
<path d="M222,826 q32,-10 62,-4 M362,824 q32,-10 62,-4" fill="none" stroke="#FFB3A0" stroke-width="6" stroke-linecap="round" opacity=".9"/>
<path d="M238,700 Q232,748 228,786 L250,788 Q256,742 262,706Z" fill="#D9823F" opacity=".38"/>
<path d="M356,692 Q372,738 380,780 L400,776 Q390,728 376,684Z" fill="#D9823F" opacity=".32"/>'''

def ai_detail():
    return f'''
<!-- face depth: right core shade (sun left), eye/brow AO, blush hatch, ear depth -->
<path d="M384,296 Q392,366 344,414 Q380,396 390,346 Q392,318 384,296Z" fill="#E0A05E" opacity=".32" filter="url(#soft3)"/>
{ao("M252,420 Q302,438 352,420 Q330,444 302,444 Q274,444 252,420Z",.22)}
{ao("M234,322 Q260,308 288,320 Q260,330 234,322Z M318,320 Q346,308 376,322 Q346,330 318,320Z",.16)}
<g stroke="#E07B9A" stroke-width="2.6" opacity=".65"><path d="M222,370 l32,9 M220,382 l34,7 M352,370 l32,9 M350,382 l34,7"/></g>
<!-- hair strands: bangs, side locks, waist waves, flip curl + rim -->
{strands(["M236,212 Q292,182 354,204","M248,240 Q300,216 350,236","M222,340 Q214,430 226,500","M384,340 Q392,430 380,502","M200,380 Q192,490 206,596","M410,380 Q420,490 404,596","M224,600 Q220,648 240,688","M386,600 Q392,648 372,688"],"#B8860B",3.2,.72)}
{strands(["M242,198 Q300,172 356,194","M214,380 Q206,500 224,606"],"#FFF6C8",3.6,.9)}
<!-- visible WAVE rhythm across the hair mass + end curls -->
{strands(["M188,400 q20,18 40,8","M186,500 q20,18 40,8","M190,600 q18,16 38,8","M380,408 q20,10 38,-6","M380,508 q20,10 38,-6","M378,608 q18,10 36,-6","M208,682 q18,18 38,10","M362,690 q20,10 38,-8"],"#C47F0A",4,.85)}
{strands(["M194,448 q18,14 36,6","M380,456 q18,10 36,-6","M198,548 q16,12 34,6","M380,556 q16,8 34,-6"],"#FFF0A6",3.4,.8)}
{rim("M214,300 Q206,214 258,172","#FFF0A6",6,.95)}
{rim("M184,330 Q162,440 184,540","#FFF0A6",5,.75)}
<!-- head bow folds + gloss -->
{strands(["M282,162 Q240,142 212,150","M282,176 Q244,182 216,186","M324,162 Q366,140 396,148","M324,176 Q362,182 390,186"],"#8E0B1E",3.4,.7)}
<path d="M214,116 Q246,128 276,146 M392,112 Q362,126 330,146" fill="none" stroke="#FFB3C0" stroke-width="6" stroke-linecap="round" opacity=".9"/>
<!-- dress: bodice shade, skirt fold depth, lace scallop stitch, hem AO -->
<path d="M348,452 Q366,504 350,546 Q380,594 392,650 Q410,654 414,640 Q386,544 348,452Z" fill="#C24E86" opacity=".36" filter="url(#soft3)"/>
<g fill="#C24E86" opacity=".30"><path d="M272,548 L248,656 L278,664 L292,550Z"/><path d="M330,548 L356,656 L386,650 L352,546Z"/></g>
{strands(["M236,560 Q222,606 214,644","M300,562 Q300,612 300,652","M366,558 Q382,604 392,642"],"#B83A6E",3.2,.55)}
{ao("M206,660 Q300,690 398,658 Q392,692 360,692 Q346,716 316,700 Q300,722 276,702 Q248,718 232,694 Q206,694 206,660Z",.18)}
<path d="M188,640 Q300,674 416,638" fill="none" stroke="#FFD1E8" stroke-width="3" stroke-dasharray="8 7" opacity=".95"/>
{ao("M262,442 Q302,470 342,442 Q338,482 302,488 Q266,482 262,442Z",.18)}
<!-- chest bow folds/gloss, arm/hand AO on dress + hair -->
{strands(["M292,494 Q272,484 258,488","M310,494 Q330,484 344,488"],"#8E0B1E",3,.7)}
{ao("M216,560 Q252,584 282,562 Q276,600 238,598 Q214,584 216,560Z",.20)}
{ao("M404,392 Q446,376 468,402 Q452,436 416,428 Q398,412 404,392Z",.20)}
{strands(["M210,536 Q214,570 238,590 M420,440 Q444,416 452,388"],"#D9823F",3,.65)}
<!-- legs shade, sock frill stitch, Mary Jane gloss/strap depth -->
<path d="M262,684 Q254,740 250,790 L270,792 Q276,738 284,692Z" fill="#E0A05E" opacity=".36"/>
<path d="M336,692 Q362,740 386,780 L402,768 Q376,722 352,682Z" fill="#E0A05E" opacity=".30"/>
<path d="M244,798 h44 M362,796 l40,-14" stroke="#FFB7D5" stroke-width="3" stroke-dasharray="6 5"/>
<path d="M244,830 q30,-10 58,-4 M384,816 q26,-12 48,-20" fill="none" stroke="#FFB3A0" stroke-width="6" stroke-linecap="round" opacity=".9"/>'''

# ---------------- DEPTH PASS: foreground framing ----------------
def shinchan_fg():
    return f'''{leaf_cluster(-6,-4,1.15,1,True)}{leaf_cluster(606,-2,.95,-1,True)}
<g filter="url(#soft3)"><path d="M-8,900 L-8,848 Q44,820 92,852 Q128,832 150,862 L150,900Z" fill="#1F6B28" opacity=".92"/>
<path d="M600,900 L600,854 Q552,828 508,858 Q478,840 456,866 L456,900Z" fill="#1F6B28" opacity=".88"/>
<circle cx="52" cy="860" r="9" fill="#FF7EB6" stroke="{INK}" stroke-width="3"/><circle cx="104" cy="872" r="7" fill="#FFE45C" stroke="{INK}" stroke-width="3"/>
<circle cx="548" cy="866" r="9" fill="#FF9EC7" stroke="{INK}" stroke-width="3"/><circle cx="500" cy="876" r="7" fill="#FFF3F8" stroke="{INK}" stroke-width="3"/></g>
{fg_grass()}
<g fill="#FFF3B0" opacity=".75"><circle cx="120" cy="470" r="4"/><circle cx="488" cy="430" r="4"/><circle cx="452" cy="560" r="3"/><circle cx="140" cy="600" r="3"/></g>'''

def nene_fg():
    return f'''{leaf_cluster(-6,-4,1.05,1,True)}{leaf_cluster(606,-2,.9,-1,True)}
<!-- FG low picket corners (in front, edges only) -->
<g filter="url(#soft3)" opacity=".96"><g fill="#FFFDF4" stroke="{INK}" stroke-width="3.5">
<path d="M-4,842 l14,-20 l14,20 v58 h-28Z"/><path d="M44,854 l14,-20 l14,20 v46 h-28Z"/>
<path d="M576,842 l14,-20 l14,20 v58 h-28Z"/><path d="M528,854 l14,-20 l14,20 v46 h-28Z"/></g>
<path d="M-6,872 H76 M524,872 H606" stroke="{INK}" stroke-width="7"/></g>
{fg_grass()}'''

def ai_fg():
    return f'''{leaf_cluster(-6,-4,1.0,1,True)}{leaf_cluster(606,-2,.95,-1,True)}
<!-- FG rose bushes framing bottom corners -->
<g filter="url(#soft3)"><path d="M-8,900 L-8,842 Q52,812 108,846 Q146,826 168,858 L168,900Z" fill="#1F6B28" opacity=".94"/>
<path d="M600,900 L600,842 Q544,812 492,846 Q456,826 436,858 L436,900Z" fill="#1F6B28" opacity=".94"/>
<g fill="#E91E63" stroke="{INK}" stroke-width="3"><circle cx="52" cy="856" r="13"/><circle cx="116" cy="872" r="10"/><circle cx="548" cy="856" r="13"/><circle cx="486" cy="874" r="10"/></g>
<g fill="none" stroke="#FFB7D5" stroke-width="3"><path d="M44,856 q8,-9 16,0 q-8,9 -16,0 M540,856 q8,-9 16,0 q-8,9 -16,0"/></g></g>
{fg_grass()}
<!-- large FG petals, soft -->
<g filter="url(#soft3)" fill="#FF9EC7" stroke="{INK}" stroke-width="2.5" opacity=".92">
<path d="M36,660 q30,-20 46,6 q-24,24 -46,-6Z"/><path d="M522,648 q30,-18 44,8 q-26,22 -44,-8Z"/><path d="M512,300 q28,-18 42,4 q-24,22 -42,-4Z"/></g>
{sparkle(104,548,.7)}{sparkle(504,540,.8)}'''

def card(name, sky, bg, fg, under="", detail="", fg_layer=""):
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
<title>{name} — stage-two peak, pure 2D</title>
{head_defs(*sky)}
{bg}
{under}
{fg}
{detail}
{fg_layer}
<!-- paper finish: weave + fibre + grain + halftone shade + warm wash + vignette -->
<rect width="600" height="900" fill="url(#weave)" pointer-events="none"/>
<rect width="600" height="900" fill="url(#fiber)" pointer-events="none"/>
<rect width="600" height="900" fill="url(#grain)" pointer-events="none"/>
<rect y="620" width="600" height="280" fill="url(#halftone)" pointer-events="none"/>
<rect width="600" height="900" fill="url(#warmWash)" pointer-events="none"/>
<rect width="600" height="900" fill="url(#shadeDown)" pointer-events="none"/>
<rect width="600" height="900" fill="url(#vignette)" pointer-events="none"/>
<rect x="5" y="5" width="590" height="890" fill="none" stroke="{INK}" stroke-width="7"/>
</svg>'''
    with open(os.path.join(OUT,name),"w") as f: f.write(svg)
    print(name, len(svg))


def nene_vibe():
    """Vibe pass: bunny squeezed (dent, X eyes), 4-finger grips both sides,
    anger vein, pigtail motion arcs."""
    return """<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M96 300 Q70 360 96 420 M504 300 Q530 360 504 420" fill="none" stroke="#2B1A12" stroke-width="5" opacity=".5"/>
    <!-- anger vein on forehead -->
    <path d="M398 252 q14 -14 28 0 q-14 6 -14 20 q-6 -12 -14 -20 M398 252 q-6 12 2 24 M426 252 q6 12 -2 24" fill="none" stroke="#e23b3b" stroke-width="6"/>
    <!-- squeezed bunny face -->
    <ellipse cx="320" cy="592" rx="86" ry="66" fill="#fdfaf4" stroke="#2B1A12" stroke-width="6"/>
    <path d="M272 566 l22 22 M294 566 l-22 22 M350 566 l22 22 M372 566 l-22 22" stroke="#2B1A12" stroke-width="6"/>
    <path d="M306 622 q8 -9 16 0 q8 9 16 0" fill="none" stroke="#2B1A12" stroke-width="5"/>
    <ellipse cx="320" cy="606" rx="10" ry="7" fill="#ff8fb3" stroke="#2B1A12" stroke-width="3"/>
    <ellipse cx="258" cy="606" rx="16" ry="9" fill="#f49a8a" opacity=".8"/>
    <ellipse cx="384" cy="606" rx="16" ry="9" fill="#f49a8a" opacity=".8"/>
    <!-- impact star where fist drives in -->
    <polygon points="452,540 462,568 492,560 470,580 486,604 458,594 446,622 438,594 410,602 430,580 410,558 438,564" fill="#ffd94d" stroke="#2B1A12" stroke-width="4"/>
    <!-- left grip: 4 fingers wrapping bunny side + thumb -->
    <g fill="#ffd9b2" stroke="#2B1A12" stroke-width="4.5">
    <rect x="196" y="566" width="52" height="16" rx="8"/><rect x="192" y="586" width="56" height="16" rx="8"/>
    <rect x="194" y="606" width="54" height="16" rx="8"/><rect x="200" y="626" width="46" height="15" rx="7.5"/>
    <ellipse cx="252" cy="600" rx="12" ry="22" transform="rotate(-24 252 600)"/>
    </g>
    <!-- right grip: 4 fingers driving in + thumb -->
    <g fill="#ffd9b2" stroke="#2B1A12" stroke-width="4.5">
    <rect x="392" y="566" width="52" height="16" rx="8"/><rect x="392" y="586" width="56" height="16" rx="8"/>
    <rect x="392" y="606" width="54" height="16" rx="8"/><rect x="394" y="626" width="46" height="15" rx="7.5"/>
    <ellipse cx="388" cy="600" rx="12" ry="22" transform="rotate(24 388 600)"/>
    </g>
    </g>"""

card("shinchan.svg",("#35B6F2","#CDEFFF"),bg_shinchan(),shinchan(),shinchan_under(),shinchan_detail(),shinchan_fg())
card("nene.svg",("#3FB9F0","#D8F4FF"),bg_nene(),nene(),nene_under(),nene_detail()+nene_vibe(),nene_fg())
card("ai-chan.svg",("#4FC3F7","#FFE9F4"),bg_ai(),ai_chan(),ai_under(),ai_detail(),ai_fg())
