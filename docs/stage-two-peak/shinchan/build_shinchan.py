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

# ---------- PEAK REDO hand system (Peter/Dekisugi standard) ----------
# Rule: palm mass first, 4 tapered fingers integrated into ONE silhouette or
# curling over the prop edge, thumb on near side. No rectangle/sausage fingers.
def open_hand(x,y,s=1,rot=0,flip=1,skin="#FFD2A1"):
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s*flip},{s})">
<path d="M-19,38 Q-26,14 -24,-2 L-31,-24 Q-33,-36 -24,-37 Q-16,-37 -15,-25 L-13,-42 Q-11,-54 -3,-53 Q4,-52 3,-40 L4,-30 L7,-48 Q10,-59 17,-55 Q23,-51 20,-39 L18,-27 L25,-38 Q31,-46 36,-39 Q40,-33 33,-24 L24,-12 Q34,-4 30,8 Q27,20 18,24 L16,38Z" fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M-14,-24 Q-10,-12 -12,0 M4,-28 Q6,-14 4,-2 M18,-25 Q17,-12 14,-2 M24,-10 Q16,0 8,4" fill="none" stroke="#B96A30" stroke-width="3" stroke-linecap="round"/></g>'''

def fist_hand(x,y,s=1,rot=0,flip=1,skin="#FFD9B3"):
    """Knuckle row on -x edge when rot=0; rotate to aim the punch."""
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s*flip},{s})">
<path d="M-30,26 Q-40,2 -32,-16 Q-36,-30 -22,-32 Q-14,-40 -4,-34 Q4,-42 13,-34 Q24,-38 28,-26 Q38,-18 34,0 Q38,20 24,30 Q0,40 -30,26Z" fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M-22,-30 Q-20,-14 -24,-2 M-4,-33 Q-2,-16 -6,-4 M13,-32 Q14,-16 10,-4 M-30,6 Q-8,16 18,10 Q30,6 34,-2" fill="none" stroke="#B96A30" stroke-width="3.2" stroke-linecap="round"/>
<path d="M18,10 Q30,18 24,28 Q12,34 2,26" fill="none" stroke="{INK}" stroke-width="3.5"/></g>'''

def grip_hand(x,y,s=1,rot=0,flip=1,skin="#FFD9B3"):
    """Palm at origin-left, 4 fingers curl right+down over prop, thumb under.
    Draw AFTER the prop so fingertips visibly wrap its near edge."""
    fingers=""
    for dy,l in [(-27,50),(-10,57),(7,53),(23,42)]:
        fingers+=(f'<path d="M-8,{dy} Q{l*.5},{dy-9} {l-4},{dy+1} Q{l+7},{dy+7} {l-2},{dy+15} '
                  f'Q{l*.35},{dy+18} -6,{dy+13}Z" fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                  f'<path d="M{l-16},{dy+1} q5,6 2,12" fill="none" stroke="#B96A30" stroke-width="2.8" stroke-linecap="round"/>')
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s*flip},{s})">
<path d="M-36,-30 Q-10,-44 8,-28 L10,34 Q-12,48 -34,34 Q-46,0 -36,-30Z" fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
{fingers}
<path d="M-26,34 Q4,54 34,44 Q46,36 34,27 Q6,19 -20,24Z" fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/></g>'''

def curled_hand(x,y,s=1,rot=0,flip=1,skin="#FFE3C2"):
    """Back of hand, fingertips curled down (rich laugh / skirt lift)."""
    return f'''<g transform="translate({x},{y}) rotate({rot}) scale({s*flip},{s})">
<path d="M-24,34 Q-34,8 -26,-14 Q-30,-30 -16,-32 Q-10,-44 2,-38 Q12,-46 20,-34 Q32,-36 32,-20 L28,6 Q36,18 26,28 Q24,38 12,38Z" fill="{skin}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M-16,-30 Q-14,-12 -18,2 M2,-36 Q4,-16 0,0 M19,-32 Q20,-14 15,0 M-22,14 Q-4,24 18,16" fill="none" stroke="#B96A30" stroke-width="3" stroke-linecap="round"/></g>'''

# ---------- BACKGROUND PEAK: themed stage overlays (drawn in BG layer) ----------
def bg_peak_shinchan():
    # Kasukabe lane story props in margins: Chocobi box, tricycle, Action Mask poster, vending glow
    return f'''
<g opacity=".96"><rect x="512" y="392" width="72" height="150" rx="8" fill="#E74C3C" stroke="{INK}" stroke-width="4"/>
<rect x="524" y="406" width="48" height="74" fill="#BFE9FF" stroke="{INK}" stroke-width="3"/>
<g fill="#FFC93C" stroke="{INK}" stroke-width="2"><circle cx="538" cy="424" r="7"/><circle cx="558" cy="424" r="7"/><circle cx="538" cy="448" r="7"/><circle cx="558" cy="448" r="7"/></g>
<rect x="530" y="492" width="36" height="30" fill="#2B1A12"/><circle cx="572" cy="500" r="5" fill="#FFE45C"/></g>
<g transform="rotate(-4 66 560)"><rect x="18" y="500" width="96" height="124" fill="#FFF3C8" stroke="{INK}" stroke-width="4"/>
<path d="M34,596 L66,528 L98,596Z" fill="#E7263A" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="66" cy="540" r="15" fill="#FFD2A1" stroke="{INK}" stroke-width="3.5"/><path d="M52,536 h28" stroke="{INK}" stroke-width="5"/>
<text x="66" y="616" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle" fill="{INK}">ACTION!</text></g>
<g transform="translate(0,-64)"><path d="M36,788 h58 l-8,44 h-42Z" fill="#7ED321" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M40,788 l25,-24 l25,24" fill="#2E9E4F" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="52" cy="806" r="8" fill="#5C3A1E"/><circle cx="74" cy="806" r="8" fill="#5C3A1E"/>
<text x="65" y="826" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff">CHOCOBI</text></g>
<path d="M496,760 h44 l-6,20 h-32Z" fill="#FFC93C" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'''

def bg_peak_nene():
    # Futaba story props: hopscotch, jump rope, sunflower row, real-house play sign
    return f'''
<g fill="none" stroke="#FFFDF4" stroke-width="5" opacity=".9"><rect x="252" y="856" width="42" height="34"/><rect x="308" y="856" width="42" height="34"/><rect x="280" y="818" width="42" height="34"/></g>
<g>{''.join(f'<g transform="translate({x},668)"><path d="M0,34 V6" stroke="#2E7D32" stroke-width="6"/><g fill="#FFC93C" stroke="{INK}" stroke-width="2"><circle cx="0" cy="-14" r="8"/><circle cx="-13" cy="-4" r="8"/><circle cx="13" cy="-4" r="8"/><circle cx="-9" cy="8" r="8"/><circle cx="9" cy="8" r="8"/></g><circle r="9" fill="#8A5A33" stroke="{INK}" stroke-width="2.5"/></g>' for x in (28,566))}</g>
<g transform="translate(6,86) rotate(3 540 560) scale(.92)"><rect x="486" y="512" width="108" height="84" rx="8" fill="#FFFDF4" stroke="{INK}" stroke-width="4"/>
<path d="M502,556 L540,526 L578,556 M512,556 v28 h56 v-28" fill="none" stroke="#E91E63" stroke-width="5" stroke-linejoin="round"/>
<text x="540" y="590" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle" fill="{INK}">REAL HOUSE</text></g>'''

def bg_peak_ai():
    # Suotome entrance: spotlight beams, rose arch, parasol, gift/chocolate stack
    return f'''
<g fill="#FFF3B0" opacity=".20"><path d="M30,0 L150,0 L330,560 L210,560Z"/><path d="M470,0 L580,0 L420,560 L300,560Z"/></g>
<path d="M96,300 Q300,120 504,300" fill="none" stroke="#2E7D32" stroke-width="10" stroke-linecap="round"/>
<g fill="#E91E63" stroke="{INK}" stroke-width="2.5">{''.join(f'<circle cx="{x}" cy="{y}" r="12"/>' for x,y in [(110,286),(176,222),(262,188),(350,188),(434,224),(492,288)])}</g>
<g fill="#FFB7D5">{''.join(f'<circle cx="{x}" cy="{y}" r="5"/>' for x,y in [(110,286),(262,188),(434,224)])}</g>
<g><rect x="28" y="806" width="66" height="48" fill="#FF9EC7" stroke="{INK}" stroke-width="4"/><path d="M61,806 v48 M28,830 h66" stroke="#E7263A" stroke-width="7"/>
<rect x="44" y="764" width="48" height="42" fill="#BFE9FF" stroke="{INK}" stroke-width="4"/><path d="M68,764 v42" stroke="#1D6FB8" stroke-width="6"/></g>'''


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

# ---------------- CHARACTERS PEAK REDO (body re-pose, no template) ----------------
def shinchan():
    # BURI-BURI READY: hips cocked right, torso counter-lean, head tilt,
    # left hand gripping waistband, right arm thrown up waving, toe-tap leg.
    skin="#FFD2A1"; skin_sh="#F0A868"
    return f'''
{ground_shadow(305,858,175)}
<path d="M452,640 Q512,690 492,756 M470,612 Q534,668 516,736" fill="none" stroke="#1D6FB8" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 12"/>
<path d="M118,596 Q76,646 96,706" fill="none" stroke="#FF7EB6" stroke-width="6" stroke-linecap="round" stroke-dasharray="13 11"/>
{sparkle(96,486,.75)}{sparkle(520,452,.85)}
<!-- LEGS asymmetric: left planted straight, right knee bent toe-tap heel-up -->
<path d="M238,688 Q222,754 214,800 L264,806 Q274,748 286,706Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M348,696 Q404,724 424,774 L378,800 Q348,756 326,720Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M212,792 L266,798 L264,826 L210,820Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M374,784 L422,762 L438,788 L392,812Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M194,820 Q186,852 224,854 L282,852 Q298,850 290,830 Q280,812 254,816 L226,808 Q202,804 194,820Z" fill="#F5A623" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M388,806 Q414,832 452,820 L478,802 Q488,784 464,776 Q436,770 414,788 L390,786 Q376,794 388,806Z" fill="#F5A623" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M196,842 L288,840 M402,818 L472,796" stroke="#FFFDF4" stroke-width="7"/>
<!-- SHORTS baggy, waistband slanted with cocked hips -->
<path d="M196,596 Q318,566 442,600 L466,706 Q398,736 338,716 L316,652 L292,722 Q222,734 168,700Z" fill="#FFE135" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M386,588 Q430,596 442,600 L462,700 Q408,724 362,716 Q396,652 386,588Z" fill="#E8B90E" opacity=".75"/>
<path d="M214,616 Q232,646 224,680 M420,622 Q408,654 418,684 M292,716 Q302,682 316,652" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".55"/>
<path d="M206,606 Q240,632 272,626" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".6"/>
<!-- LEFT ARM akimbo: shoulder->elbow out->forearm in to waistband -->
<path d="M222,492 Q140,516 128,574 Q140,624 196,626" fill="none" stroke="{INK}" stroke-width="54" stroke-linecap="round"/>
<path d="M222,492 Q140,516 128,574 Q140,624 196,626" fill="none" stroke="{skin}" stroke-width="42" stroke-linecap="round"/>
<!-- RIGHT ARM thrown up: shoulder->elbow out-up->wrist up beside cheek -->
<path d="M402,486 Q478,470 496,404 Q500,368 488,338" fill="none" stroke="{INK}" stroke-width="54" stroke-linecap="round"/>
<path d="M402,486 Q478,470 496,404 Q500,368 488,338" fill="none" stroke="{skin}" stroke-width="42" stroke-linecap="round"/>
<path d="M462,452 Q486,424 488,388" fill="none" stroke="{skin_sh}" stroke-width="10" stroke-linecap="round" opacity=".55"/>
<!-- TEE leaning torso, belly curve, slanted hem -->
<path d="M214,448 Q316,420 416,450 L466,518 Q432,546 400,530 L424,616 Q318,648 212,620 L226,534 Q190,550 158,516Z" fill="#ED1C24" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M366,438 Q416,450 416,450 L462,516 Q430,542 400,530 L420,614 Q382,626 346,630 Q386,534 366,438Z" fill="#B80F18" opacity=".8"/>
<path d="M168,514 Q196,540 228,532 M458,516 Q428,542 398,530" fill="none" stroke="{INK}" stroke-width="4"/>
<path d="M258,552 Q272,590 262,618 M352,548 Q342,586 354,620 M276,486 Q316,500 356,484" fill="none" stroke="#8E0B12" stroke-width="3.5" opacity=".65"/>
<path d="M276,442 Q316,470 360,444 Q352,480 316,484 Q282,480 276,442Z" fill="#C8101A" stroke="{INK}" stroke-width="4"/>
<!-- HANDS: left grips waistband (fingers over shorts), right open wave -->
<path d="M172,600 Q220,584 254,604 Q248,656 206,664 Q172,654 172,600Z" fill="#B8860B" opacity=".35"/>
{grip_hand(196,624,1.05,-6,1,skin)}
{open_hand(508,286,1.2,18,1,skin)}
<!-- HEAD tilt -4deg: potato, low cheek mass, flat chin -->
<g transform="rotate(-4 310 452)">
<ellipse cx="164" cy="348" rx="28" ry="38" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="460" cy="344" rx="29" ry="39" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M446,328 q15,12 2,30 M178,332 q-14,12 -2,28" fill="none" stroke="{INK}" stroke-width="3.5"/>
<path d="M186,292 C182,208 242,156 312,154 C382,156 442,208 438,292 C468,350 446,428 372,446 Q312,456 250,446 C178,428 158,350 186,292Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M392,176 C428,212 440,252 438,292 C466,350 444,426 376,444 Q402,342 392,176Z" fill="{skin_sh}" opacity=".5"/>
<!-- buzz cap: shallow, hairline high, small zigzag only -->
<path d="M184,282 C180,202 244,150 314,148 C384,150 444,204 440,282 L426,228 L404,242 L382,220 L356,240 L330,218 L302,238 L276,218 L250,238 L226,220 L206,242Z" fill="#17120F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<g stroke="#57493C" stroke-width="3" stroke-linecap="round"><path d="M228,206 l10,-12 M268,190 l10,-12 M310,184 l9,-12 M352,190 l10,-11 M388,206 l11,-9"/></g>
<!-- caterpillar brows, left raised higher (mischief) -->
<path d="M216,282 Q244,248 288,248 Q314,250 314,264 Q312,278 288,280 Q248,282 226,290 Q212,292 216,282Z" fill="#17120F"/>
<path d="M416,290 Q392,262 350,260 Q324,262 324,276 Q326,290 350,292 Q386,294 406,300 Q418,300 416,290Z" fill="#17120F"/>
<!-- eyes smaller, pupils glancing right toward waving hand -->
<ellipse cx="268" cy="328" rx="17" ry="22" fill="#17120F"/><ellipse cx="366" cy="330" rx="17" ry="22" fill="#17120F"/>
<circle cx="277" cy="316" r="6" fill="#fff"/><circle cx="375" cy="318" r="6" fill="#fff"/>
<path d="M244,306 Q268,294 292,306 M342,308 Q366,296 390,308" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<path d="M318,346 q9,7 0,14 q-7,5 -13,-2" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- asymmetric grin, wider to his left -->
<path d="M232,380 Q316,354 404,374 Q398,432 322,444 Q246,444 232,380Z" fill="#7A1F1F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M242,382 Q316,364 394,376 Q386,392 350,392 L272,394 Q250,394 242,382Z" fill="#FFFDF4"/>
<path d="M274,428 Q320,404 368,424 Q348,444 318,444 Q286,444 274,428Z" fill="#FF7E93"/>
<path d="M404,374 q18,-8 24,6 M232,380 q-16,-4 -20,10" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<g stroke="#FF8A8A" stroke-width="6" stroke-linecap="round" opacity=".8"><path d="M196,362 l34,8 M194,378 l36,6 M402,358 l32,8 M402,374 l32,6"/></g>
</g>'''

def nene():
    # TWIST + STOMP: torso turned, left hand scruffs rabbit, right fist
    # drives across body into rabbit cheek, skirt swirl, drooping twin tails.
    skin="#FFD9B3"; hair="#C65A1E"; hair_sh="#96400F"
    return f'''
{ground_shadow(300,858,165)}
<g stroke="#E74C3C" stroke-width="8" stroke-linecap="round"><path d="M448,188 q18,4 26,-12 M474,176 q-2,18 -16,24"/></g>
<path d="M470,470 Q528,520 512,586" fill="none" stroke="#E74C3C" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 10"/>
<!-- LEGS: left planted, right stomping forward (foot bigger, lower) -->
<path d="M246,672 Q236,740 230,796 L276,800 Q284,738 292,690Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M332,684 Q366,736 388,792 L436,776 Q414,716 384,664Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M228,788 L278,792 L278,820 L226,816Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M384,782 L434,766 L448,794 L398,812Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M210,816 Q202,848 240,850 L298,848 Q314,846 306,826 Q296,808 270,812 L242,804 Q218,800 210,816Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M392,810 Q402,844 446,838 L500,824 Q516,816 502,798 Q488,782 460,792 L424,788 Q396,790 392,810Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M212,840 L304,838 M404,830 L498,814" stroke="#FFFDF4" stroke-width="7"/>
<path d="M452,852 q30,10 62,2 M468,866 q24,8 48,0" fill="none" stroke="#2C7429" stroke-width="5" stroke-linecap="round"/>
<!-- SKIRT swirl: hem lifted on stomp side -->
<path d="M230,548 Q312,532 388,552 L470,668 Q396,712 312,706 Q232,716 156,682 Q182,606 230,548Z" fill="#FF6FA5" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M352,540 Q388,552 388,552 L458,660 Q404,692 356,700 Q388,618 352,540Z" fill="#D94F83" opacity=".8"/>
<path d="M248,560 L228,688 M296,556 L292,700 M344,558 L366,694 M384,568 L424,668" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".5"/>
<path d="M184,664 Q252,694 322,688 Q396,692 452,652" fill="none" stroke="#FFD1E8" stroke-width="8"/>
<!-- TOP twisted: collar/bow shifted left with torso turn -->
<path d="M236,438 Q312,420 382,444 L408,508 Q382,528 358,514 L366,570 Q304,588 244,568 L254,510 Q228,524 204,498Z" fill="#FFD93B" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M338,430 Q382,444 382,444 L408,508 Q382,528 358,514 L366,570 Q336,580 308,582 Q344,506 338,430Z" fill="#E8A90E" opacity=".75"/>
<path d="M262,434 Q302,464 342,436 Q336,470 302,476 Q268,470 262,434Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<g fill="#E91E63" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M300,474 L274,458 Q264,476 276,490Z"/><path d="M300,474 L328,458 Q338,476 326,490Z"/><circle cx="300" cy="474" r="8"/></g>
<!-- TWIN TAILS drooping down-out with curl tips, red bobbles -->
<path d="M200,328 Q142,326 124,372 Q108,420 136,452 Q124,486 160,484 Q158,514 188,498 Q208,480 204,436 L206,366Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M410,320 Q466,312 486,356 Q504,402 478,436 Q494,468 458,470 Q462,500 432,486 Q414,466 418,424 L414,358Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M186,368 Q152,392 146,436 M190,424 Q166,452 164,482 M428,360 Q462,382 470,422 M426,416 Q452,440 456,468" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round"/>
<circle cx="196" cy="348" r="17" fill="#E7263A" stroke="{INK}" stroke-width="4"/><circle cx="414" cy="340" r="17" fill="#E7263A" stroke="{INK}" stroke-width="4"/>
<circle cx="190" cy="342" r="5" fill="#FFB3C0"/><circle cx="408" cy="334" r="5" fill="#FFB3C0"/>
<!-- HEAD tilt down-left, glare up at viewer -->
<g transform="rotate(3 304 448)">
<ellipse cx="192" cy="348" rx="23" ry="35" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="418" cy="344" rx="23" ry="35" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M200,298 C198,212 248,166 306,166 C366,166 412,214 410,298 C428,350 420,410 366,434 Q304,448 242,434 C190,410 182,350 200,298Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M364,188 C398,222 410,260 410,298 C420,360 396,418 342,438 Q370,328 364,188Z" fill="#F0A868" opacity=".45"/>
<path d="M196,336 C186,222 240,154 308,152 C376,154 422,224 416,338 L402,306 L380,326 L358,300 L334,324 L310,298 L286,322 L262,300 L238,322 L220,302 L206,326Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M232,198 Q296,166 362,182 M250,226 Q306,200 360,210" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round"/>
<path d="M318,156 q12,-28 38,-36" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M230,210 Q292,180 356,200" fill="none" stroke="#E88A4A" stroke-width="6" stroke-linecap="round" opacity=".85"/>
<!-- anger vein -->
<path d="M384,262 q12,-12 24,0 q-12,5 -12,17 q-5,-10 -12,-17 M384,262 q-5,10 2,20 M408,262 q5,10 -2,20" fill="none" stroke="#E23B3B" stroke-width="5.5" stroke-linecap="round"/>
<!-- V brows + half-lid glare -->
<path d="M218,318 L286,342 L282,360 L216,338Z" fill="#5C2E0E"/>
<path d="M392,314 L324,342 L328,360 L394,334Z" fill="#5C2E0E"/>
<path d="M224,364 Q252,346 284,362 Q280,392 252,394 Q228,392 224,364Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M326,362 Q356,346 384,364 Q380,392 352,394 Q328,392 326,362Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<circle cx="262" cy="378" r="14" fill="#17120F"/><circle cx="344" cy="378" r="14" fill="#17120F"/>
<circle cx="267" cy="373" r="4.5" fill="#fff"/><circle cx="349" cy="373" r="4.5" fill="#fff"/>
<path d="M220,360 Q254,344 288,360 M322,360 Q356,344 388,360" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M304,384 q8,8 -2,14" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- open angry shout -->
<path d="M272,412 Q304,402 338,412 Q334,440 306,444 Q278,440 272,412Z" fill="#7A1F1F" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M278,414 Q304,407 332,414 Q328,423 304,424 Q284,423 278,414Z" fill="#FFFDF4"/>
<ellipse cx="228" cy="404" rx="25" ry="13" fill="#FF8A8A" opacity=".75"/><ellipse cx="382" cy="402" rx="25" ry="13" fill="#FF8A8A" opacity=".75"/>
</g>
<!-- RABBIT smaller, held low-left: one ear flopped, body+feet dangling -->
<path d="M216,540 Q150,500 128,442 Q118,408 152,404 Q198,420 226,478 Q240,516 216,540Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M206,518 Q166,488 146,446 Q182,458 210,500Z" fill="#FFB7D5"/>
<path d="M292,532 Q330,470 386,452 Q420,452 412,486 Q390,528 332,546 Q302,550 292,532Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M312,526 Q346,488 384,476 Q368,516 326,536Z" fill="#FFB7D5"/>
<ellipse cx="258" cy="668" rx="62" ry="56" fill="#FFFDF7" stroke="{INK}" stroke-width="5"/>
<path d="M300,612 Q330,660 312,712 Q284,726 256,724 Q306,684 300,612Z" fill="#E7DDD2" opacity=".9"/>
<!-- rabbit head with punch dent on right cheek -->
<path d="M182,592 Q182,528 252,522 Q322,522 330,584 Q338,606 318,618 Q326,652 282,664 Q214,672 192,640 Q176,622 182,592Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M300,532 Q332,576 316,632 Q292,652 262,652 Q312,602 300,532Z" fill="#E7DDD2" opacity=".8"/>
<path d="M212,572 L236,584 L212,598 M292,570 L268,583 L292,596" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M246,604 q7,-6 13,0 q-5,7 -13,0 M252,612 v9 M242,628 q10,-7 20,0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="208" cy="624" rx="17" ry="10" fill="#FFB7D5" opacity=".8"/><ellipse cx="300" cy="622" rx="15" ry="9" fill="#FFB7D5" opacity=".8"/>
<path d="M196,646 Q186,682 202,706 Q222,714 236,690Z" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<ellipse cx="228" cy="726" rx="21" ry="30" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(14 228 726)"/>
<ellipse cx="292" cy="722" rx="21" ry="30" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(-16 292 722)"/>
<ellipse cx="228" cy="736" rx="10" ry="15" fill="#FFB7D5"/><ellipse cx="292" cy="732" rx="10" ry="15" fill="#FFB7D5"/>
<!-- impact star at punch contact -->
<path d="M326,596 l5,-32 l11,18 l23,-8 l-10,21 l21,9 l-24,6 l9,22 l-20,-14 l-12,19 l-3,-24 l-22,6 l13,-19 l-21,-11 l24,-4 l-7,-22 l16,17Z" fill="#FFE45C" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<!-- ARMS: left down gripping rabbit side, right across body punching -->
<path d="M232,494 Q168,520 162,574 Q170,616 214,620" fill="none" stroke="{INK}" stroke-width="50" stroke-linecap="round"/>
<path d="M232,494 Q168,520 162,574 Q170,616 214,620" fill="none" stroke="{skin}" stroke-width="39" stroke-linecap="round"/>
<path d="M386,500 Q452,528 448,574 Q428,618 372,612" fill="none" stroke="{INK}" stroke-width="50" stroke-linecap="round"/>
<path d="M386,500 Q452,528 448,574 Q428,618 372,612" fill="none" stroke="{skin}" stroke-width="39" stroke-linecap="round"/>
<path d="M208,472 Q238,454 258,478 Q252,506 224,510 Q202,498 208,472Z" fill="#FFD93B" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M356,480 Q382,456 408,476 Q414,504 388,512 Q360,504 356,480Z" fill="#FFD93B" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<!-- HANDS: left fingers wrap rabbit cheek edge, right fist knuckles into dent -->
{grip_hand(178,604,.92,4,1,skin)}
{fist_hand(384,598,1.18,-88,1,skin)}
'''

def ai_chan():
    # PRINCESS CURTSY LAUGH: head tilt, one hand at mouth, other lifting
    # skirt hem, crossed toe-point leg, narrower waves, smaller bow.
    skin="#FFE3C2"; hair="#FFD93B"; hair_sh="#E8A90E"
    return f'''
{ground_shadow(302,858,150)}
<g fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"><path d="M92,320 q22,-16 34,4 q-18,18 -34,-4Z"/><path d="M482,372 q24,-12 32,10 q-20,14 -32,-10Z"/><path d="M112,540 q22,-14 32,6 q-18,16 -32,-6Z"/><path d="M484,574 q22,-14 32,6 q-18,16 -32,-6Z"/><path d="M150,240 q20,-14 30,4 q-16,16 -30,-4Z"/></g>
{sparkle(88,440,.8)}{sparkle(518,468,.9)}{sparkle(500,252,.65)}
<!-- WAVES narrower than body at waist, scalloped curl ends -->
<path d="M302,140 C224,140 192,204 200,286 Q174,332 198,378 Q172,426 198,472 Q174,522 204,566 Q186,600 228,620 Q222,656 264,646 L340,646 Q382,658 376,618 Q418,596 400,564 Q430,518 404,470 Q432,424 404,376 Q430,330 402,284 C412,202 378,140 302,140Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M366,168 C406,208 414,248 402,284 Q430,330 404,376 Q432,424 404,470 Q430,518 400,564 Q422,614 380,642 Q400,452 366,168Z" fill="{hair_sh}" opacity=".6"/>
<path d="M228,252 Q214,340 234,428 Q218,516 242,600 M378,252 Q392,340 372,428 Q388,516 364,600" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<path d="M208,430 q24,18 48,6 M352,436 q24,12 46,-6 M218,574 q22,16 44,6 M346,580 q22,10 42,-6" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>
<!-- LEGS: left planted, right crossed toe-point -->
<path d="M268,652 Q260,734 252,796 L288,800 Q298,730 308,676Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M332,660 Q368,716 404,762 L374,792 Q336,738 310,688Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M242,786 q12,14 24,0 q12,14 26,0 l-2,30 l-46,0Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M368,770 q14,12 24,-2 q14,10 26,-4 l14,26 l-42,18Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M230,816 Q222,848 260,852 L314,850 Q330,848 322,828 Q312,810 286,814 L258,806 Q236,802 230,816Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M380,806 Q404,832 440,820 L466,800 Q476,782 452,776 Q424,772 404,790 L380,788 Q368,796 380,806Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M250,820 h58 M402,792 l34,-8" stroke="{INK}" stroke-width="5"/><circle cx="280" cy="820" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<!-- DRESS A-line, hem lifted on right by her hand -->
<path d="M252,438 Q302,424 354,438 L386,498 Q360,518 338,504 L436,620 Q448,656 404,660 Q396,692 356,678 Q340,706 306,686 Q274,708 252,682 Q214,700 200,668 Q160,668 178,626 L264,504 Q240,518 216,498Z" fill="#FF9EC7" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M332,432 Q360,438 360,438 L390,500 Q362,520 340,506 L436,620 Q448,656 404,660 Q396,692 356,678 Q382,554 332,432Z" fill="#E56AA0" opacity=".72"/>
<path d="M182,626 Q244,660 312,652 Q380,658 434,624 L436,620 Q448,656 404,660 Q396,692 356,678 Q340,706 306,686 Q274,708 252,682 Q214,700 200,668 Q160,668 178,626Z" fill="#FFF3F8" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M256,536 L226,640 M302,544 L302,652 M348,536 L384,640" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".45"/>
<path d="M248,512 Q302,528 356,512 L358,532 Q302,548 246,532Z" fill="#E7263A" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M260,434 Q302,462 346,434 Q340,470 302,476 Q266,470 260,434Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4"/>
<g fill="#E7263A" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M302,492 L258,466 Q240,492 258,518Z"/><path d="M302,492 L348,466 Q366,492 348,518Z"/><circle cx="302" cy="492" r="13"/></g>
<!-- ARMS: left bent hand to mouth, right down-out to skirt hem -->
<path d="M248,494 Q200,530 208,580 Q232,538 262,452" fill="none" stroke="{INK}" stroke-width="46" stroke-linecap="round"/>
<path d="M248,494 Q200,530 208,580 Q232,538 262,452" fill="none" stroke="{skin}" stroke-width="35" stroke-linecap="round"/>
<path d="M360,490 Q428,512 438,572 Q440,606 424,628" fill="none" stroke="{INK}" stroke-width="46" stroke-linecap="round"/>
<path d="M360,490 Q428,512 438,572 Q440,606 424,628" fill="none" stroke="{skin}" stroke-width="35" stroke-linecap="round"/>
<path d="M216,468 Q248,448 272,476 Q266,510 234,514 Q208,500 216,468Z" fill="#FF9EC7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M338,476 Q364,448 396,470 Q404,504 372,514 Q342,506 338,476Z" fill="#FF9EC7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<!-- HEAD tilt back-right -->
<g transform="rotate(4 304 440)">
<ellipse cx="214" cy="320" rx="17" ry="29" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="396" cy="318" rx="17" ry="29" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<path d="M222,284 C220,204 258,160 304,160 C354,160 390,206 388,286 C400,342 388,404 342,426 Q304,438 266,426 C224,404 212,342 222,284Z" fill="{skin}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M354,196 C382,230 390,260 388,286 C392,348 364,404 326,424 Q350,320 354,196Z" fill="#F0A868" opacity=".4"/>
<path d="M216,322 C206,214 250,148 304,146 C362,148 404,218 396,326 L380,264 Q358,298 334,258 Q310,296 286,256 Q260,296 240,260 Q226,292 216,322Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M230,296 Q218,374 236,434 Q220,488 244,534 Q258,492 250,436 Q260,376 244,318Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M382,296 Q396,374 376,436 Q394,490 368,536 Q352,492 360,436 Q350,376 368,318Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M244,204 Q304,174 364,202" fill="none" stroke="#FFF3A0" stroke-width="7" stroke-linecap="round"/>
<!-- bow smaller, sits on crown -->
<g fill="#E7263A" stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M294,150 L218,102 Q196,146 222,186 Q260,184 294,164Z"/>
<path d="M316,150 L394,100 Q418,146 390,186 Q350,184 316,164Z"/>
<rect x="288" y="134" width="34" height="38" rx="11"/></g>
<path d="M286,152 Q250,136 228,142 M324,152 Q362,134 384,140" fill="none" stroke="#8E0B1E" stroke-width="4"/>
<!-- smug half-lid eyes glancing left, lashed -->
<path d="M238,292 Q262,276 288,288 M322,288 Q348,274 374,290" fill="none" stroke="#8A5A12" stroke-width="5" stroke-linecap="round"/>
<path d="M240,326 Q262,308 286,324 Q283,352 261,354 Q243,352 240,326Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M324,324 Q348,308 370,326 Q367,352 347,354 Q327,352 324,324Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="257" cy="333" rx="11" ry="14" fill="#2E7FC2"/><ellipse cx="341" cy="333" rx="11" ry="14" fill="#2E7FC2"/>
<circle cx="257" cy="335" r="5.5" fill="#17120F"/><circle cx="341" cy="335" r="5.5" fill="#17120F"/>
<circle cx="261" cy="327" r="3.8" fill="#fff"/><circle cx="345" cy="327" r="3.8" fill="#fff"/>
<path d="M236,320 Q262,304 290,318 M320,318 Q348,304 374,320" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
<path d="M238,322 l-14,-8 M246,311 l-10,-12 M372,322 l14,-8 M364,311 l10,-12" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M304,350 q7,7 -2,12" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M280,382 Q306,372 334,382 Q330,410 306,414 Q284,410 280,382Z" fill="#7A1F1F" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M285,384 Q306,377 329,384 Q325,393 306,394 Q289,393 285,384Z" fill="#FFFDF4"/>
<path d="M292,403 Q306,395 320,403 Q313,412 306,412 Q298,412 292,403Z" fill="#FF7E93"/>
<ellipse cx="244" cy="374" rx="23" ry="12" fill="#FF9EC7" opacity=".8"/><ellipse cx="370" cy="374" rx="23" ry="12" fill="#FF9EC7" opacity=".8"/>
</g>
<!-- HANDS: left curled at mouth corner, right grip lifting hem -->
{curled_hand(262,428,.95,-14,1,skin)}
{grip_hand(398,624,.88,24,-1,skin)}
'''


# ---------------- DEPTH PASS: under-character light/shadow ----------------
def shinchan_under():
    return light_rays(556,70,[(120,900,300,900),(0,620,0,900)]) + contact_shadow(300,856,182,dx=-54)
def nene_under():
    return light_rays(74,80,[(300,900,500,900),(600,600,600,900)]) + contact_shadow(300,856,166,dx=54)
def ai_under():
    return light_rays(96,84,[(320,900,520,900),(600,560,600,900)]) + contact_shadow(300,856,156,dx=50)

# ---------------- DETAIL PEAK (matched to re-posed bodies) ----------------
def shinchan_detail():
    return f'''
{rim("M372,164 Q438,198 450,282 Q462,352 436,412","#FFE9A8",6,.9)}
{strands(["M252,520 Q264,566 256,606","M330,516 Q322,562 332,608"],"#7A0810",3.4,.5)}
<path d="M220,606 Q318,634 412,606" fill="none" stroke="#FFD1D1" stroke-width="3" stroke-dasharray="8 7" opacity=".75"/>
{ao("M240,440 Q316,458 388,438 Q356,464 316,464 Q276,464 240,440Z",.22)}
<path d="M212,830 q32,-9 62,-4 M404,806 q30,-12 56,-22" fill="none" stroke="#FFE3A8" stroke-width="6" stroke-linecap="round" opacity=".9"/>'''

def nene_detail():
    return f'''
{rim("M204,296 Q196,220 248,178","#FFC98A",6,.9)}
{strands(["M236,214 Q292,184 350,196","M150,420 Q140,468 158,506","M462,412 Q476,456 462,494"],"#7A3408",3.2,.65)}
{ao("M248,432 Q306,448 362,432 Q336,456 306,456 Q274,456 248,432Z",.2)}
<path d="M196,650 Q300,686 436,640" fill="none" stroke="#FFE3F0" stroke-width="3" stroke-dasharray="8 7" opacity=".85"/>
{strands(["M216,556 Q204,596 214,632","M300,540 Q318,578 312,616"],"#CBBFAE",3,.75)}
<path d="M228,826 q30,-9 58,-4 M410,818 q34,-10 66,-18" fill="none" stroke="#FFB3A0" stroke-width="6" stroke-linecap="round" opacity=".9"/>'''

def ai_detail():
    return f'''
{rim("M218,296 Q212,212 262,170","#FFF0A6",6,.9)}
{strands(["M240,206 Q302,178 358,202","M214,386 Q206,496 226,592","M392,386 Q400,496 382,592"],"#B8860B",3.2,.65)}
{ao("M258,418 Q306,434 354,418 Q332,442 306,442 Q280,442 258,418Z",.18)}
<path d="M196,622 Q306,656 424,616" fill="none" stroke="#FFD1E8" stroke-width="3" stroke-dasharray="8 7" opacity=".9"/>
<path d="M248,830 q28,-9 54,-4 M398,808 q26,-12 48,-20" fill="none" stroke="#FFB3A0" stroke-width="6" stroke-linecap="round" opacity=".9"/>'''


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


card("shinchan.svg",("#35B6F2","#CDEFFF"),bg_shinchan()+bg_peak_shinchan(),shinchan(),shinchan_under(),shinchan_detail(),shinchan_fg())
card("nene.svg",("#3FB9F0","#D8F4FF"),bg_nene()+bg_peak_nene(),nene(),nene_under(),nene_detail(),nene_fg())
card("ai-chan.svg",("#4FC3F7","#FFE9F4"),bg_ai()+bg_peak_ai(),ai_chan(),ai_under(),ai_detail(),ai_fg())
