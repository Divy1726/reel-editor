#!/usr/bin/env python3
"""Perfection fix + depth/detail pass (Family Guy Peter/Lois/Brian).
FIX pass: Peter flat side-part hair + compact two-lobe cleft chin, Lois bell bob/
side-swept fringe/flip + scold & hip grips, Brian floppy ears/muzzle/martini stem grip.
No generator existed in folder, so this edits the SVGs directly, idempotently:
strips prior <!--DEPTH--> blocks, injects layered BG/MG/CHAR/FG detail
(sofa seams/tufting/wear, stairs/TV/lamp/window texture+light+shadow,
character cel shadow/rim/folds/hair/face depth, contact shadow, paper grain)
Identity geometry lives in the SVGs (Peter pear/glasses=eyes/two-lobe chin, Lois red bell bob/long oval scold, Brian muzzle/ears/collar/martini); CHAR shading below is aligned to it. Sofa/room depth untouched. Then renders PNGs + proof via ffmpeg.
"""
import re, subprocess, pathlib
D = pathlib.Path(__file__).parent

DEFS = """<!--DEPTH:defs--><defs>
<radialGradient id="dp-vig" cx="50%" cy="42%" r="75%"><stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#2a1a08" stop-opacity=".34"/></radialGradient>
<radialGradient id="dp-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<radialGradient id="dp-tv" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#9fd8ef" stop-opacity=".4"/><stop offset="100%" stop-color="#9fd8ef" stop-opacity="0"/></radialGradient>
<linearGradient id="dp-wallL" x1="0" x2="1"><stop offset="0" stop-color="#4a3418" stop-opacity=".38"/><stop offset="1" stop-color="#4a3418" stop-opacity="0"/></linearGradient>
<linearGradient id="dp-wallR" x1="1" x2="0"><stop offset="0" stop-color="#4a3418" stop-opacity=".38"/><stop offset="1" stop-color="#4a3418" stop-opacity="0"/></linearGradient>
<linearGradient id="dp-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1606" stop-opacity=".3"/></linearGradient>
<pattern id="dp-damask" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 6 q7 10 0 20 q-7-10 0-20 M23 28 q5 7 0 13 q-5-6 0-13" fill="none" stroke="#b89b5e" stroke-width="1.6" opacity=".5"/><circle cx="4" cy="23" r="1.8" fill="#b89b5e" opacity=".45"/><circle cx="42" cy="23" r="1.8" fill="#b89b5e" opacity=".45"/></pattern>
<pattern id="dp-weave" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5 H7 M3.5 0 V7" stroke="#000" stroke-width="1" opacity=".16"/></pattern>
<pattern id="dp-scan" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#0b2a3a" opacity=".28"/></pattern>
<pattern id="dp-grain" width="90" height="90" patternUnits="userSpaceOnUse">""" + "".join(
    f'<circle cx="{(i*37)%90}" cy="{(i*53)%90}" r="{1+(i%2)*.7}" fill="{"#fff8e6" if i%2 else "#3a2a14"}" opacity=".5"/>' for i in range(46)) + """</pattern>
<filter id="dp-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="dp-blur2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
</defs><!--/DEPTH-->"""

def bg(mirror):
    # wallpaper/floor/rug texture + room-corner depth (inserted before picture/window/sofa)
    s = ['<!--DEPTH:bg-->']
    s.append('<rect width="600" height="640" fill="url(#dp-damask)" opacity=".5"/>')
    s.append('<rect width="95" height="640" fill="url(#dp-wallL)"/><rect x="505" width="95" height="640" fill="url(#dp-wallR)"/>')
    s.append('<rect width="600" height="26" fill="#000" opacity=".14"/><path d="M0 26 H600" stroke="#a8894f" stroke-width="4" opacity=".7"/><path d="M0 33 H600" stroke="#fff3d0" stroke-width="2" opacity=".55"/>')
    s.append('<rect y="640" width="600" height="260" fill="url(#dp-floor)"/>')
    # floor plank grain, knots, perspective seams, sheen
    for i, y in enumerate(range(656, 900, 40)):
        s.append(f'<path d="M0 {y} q150 {-6+i%3*5} 300 0 t300 {4-i%2*7}" fill="none" stroke="#6e4f2c" stroke-width="2" opacity=".45"/>')
        s.append(f'<path d="M0 {y+18} q200 6 600 -4" fill="none" stroke="#a37c4c" stroke-width="1.6" opacity=".4"/>')
    for x in range(-200, 801, 130):
        s.append(f'<path d="M{300+(x-300)*.45:.0f} 640 L{x} 900" stroke="#755a38" stroke-width="2.4" opacity=".35"/>')
    for cx, cy in [(90,700),(470,742),(180,858),(540,838),(330,690)]:
        s.append(f'<ellipse cx="{cx}" cy="{cy}" rx="13" ry="5" fill="none" stroke="#5f4426" stroke-width="2" opacity=".5"/><ellipse cx="{cx}" cy="{cy}" rx="5" ry="2" fill="#5f4426" opacity=".5"/>')
    s.append('<polygon points="60,900 250,660 330,660 210,900" fill="#ffe9b0" opacity=".07"/><polygon points="380,900 500,670 555,670 500,900" fill="#ffe9b0" opacity=".06"/>')
    # rug weave + worn centre + fringe ticks
    for rx, ry, op in [(238,60,.35),(218,52,.3),(175,40,.28),(105,24,.25)]:
        s.append(f'<ellipse cx="300" cy="815" rx="{rx}" ry="{ry}" fill="none" stroke="#31482a" stroke-width="3" stroke-dasharray="5 6" opacity="{op}"/>')
    s.append('<ellipse cx="300" cy="818" rx="150" ry="36" fill="#e8ddba" opacity=".13" filter="url(#dp-blur)"/>')
    import math
    for a in range(15, 166, 9):
        r = math.radians(a); x1, y1 = 300+255*math.cos(r), 815+68*math.sin(r)
        x2, y2 = 300+268*math.cos(r), 815+74*math.sin(r)
        s.append(f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" stroke="#cbbd8a" stroke-width="2.4" opacity=".7"/>')
    # baseboard shadow/highlight + outlet
    s.append('<rect y="640" width="600" height="10" fill="#000" opacity=".22"/><path d="M0 628 H600" stroke="#fff3d0" stroke-width="2.5" opacity=".6"/>')
    ox = 548 if mirror else 30
    s.append(f'<g opacity=".85"><rect x="{ox}" y="596" width="24" height="34" rx="4" fill="#efe3c2" stroke="#8a744a" stroke-width="2"/><circle cx="{ox+12}" cy="607" r="2.4" fill="#6b5836"/><circle cx="{ox+12}" cy="619" r="2.4" fill="#6b5836"/></g>')
    s.append('<!--/DEPTH-->'); return "".join(s)

def mg(mirror, dy):
    """Midground over sofa/stairs/TV/lamp/window, behind character."""
    s = ['<!--DEPTH:mg-->']
    # window light shaft + dust (window right unless mirror=Lois left)
    wx = 28 if mirror else 430
    shaft = "M40 250 L190 250 L420 660 L150 660Z" if mirror else "M560 250 L410 250 L180 660 L450 660Z"
    s.append(f'<polygon points="{shaft[1:].replace(" L",",")}" fill="#fff2c0" opacity=".08" filter="url(#dp-blur)"/>')
    for i in range(14):
        x = (90+i*22) if mirror else (510-i*22); y = 285+(i*29)%300
        s.append(f'<circle cx="{x}" cy="{y}" r="2" fill="#fff8dc" opacity=".55"/>')
    # curtain folds, tiebacks, sill shadow, glass glare
    for cx in (wx+8, wx+128):
        for k in range(4):
            s.append(f'<path d="M{cx+k*9} 42 q{-6+k*3} 105 {2+k*2} 212" fill="none" stroke="#6e2a20" stroke-width="3" opacity=".55"/>')
            s.append(f'<path d="M{cx+4+k*9} 42 q{-4+k*3} 105 {4+k*2} 212" fill="none" stroke="#d98a72" stroke-width="2" opacity=".5"/>')
        s.append(f'<path d="M{cx-4} 196 q22 12 46 0" fill="none" stroke="#e3c26a" stroke-width="5" opacity=".9"/>')
    s.append(f'<polygon points="{wx+22},248 {wx+74},52 {wx+104},52 {wx+58},248" fill="#fff" opacity=".18"/>')
    s.append(f'<rect x="{wx-14}" y="252" width="188" height="10" fill="#000" opacity=".18" filter="url(#dp-blur2)"/>')
    # picture glass glare + frame drop shadow (top centre)
    s.append('<rect x="196" y="60" width="218" height="112" fill="#000" opacity=".16" filter="url(#dp-blur)"/>'
             '<polygon points="215,158 285,48 322,48 258,158" fill="#fff" opacity=".13"/>')
    # ---- SOFA: seams, tufting, cushions, wear, shadow ----
    y = 512+dy
    s.append(f'<rect x="40" y="{y+138}" width="520" height="26" fill="#000" opacity=".3" filter="url(#dp-blur)"/>')  # floor shadow
    s.append(f'<rect x="55" y="{y}" width="490" height="150" rx="22" fill="url(#dp-weave)" opacity=".55"/>')
    for bx in (73, 306):  # back cushions: piping, diamond tufting, buttons, crease shadow
        s.append(f'<rect x="{bx+7}" y="{y+8}" width="207" height="70" rx="16" fill="none" stroke="#2f4d34" stroke-width="3" opacity=".8"/>')
        s.append(f'<rect x="{bx+13}" y="{y+13}" width="195" height="60" rx="13" fill="none" stroke="#8fbc8d" stroke-width="2" stroke-dasharray="6 5" opacity=".65"/>')
        for r_ in range(2):
            for c_ in range(4):
                cx, cy = bx+38+c_*52, y+28+r_*30
                s.append(f'<path d="M{cx-24} {cy} L{cx} {cy-13} L{cx+24} {cy} L{cx} {cy+13}Z" fill="none" stroke="#33563a" stroke-width="2" opacity=".4"/>')
                s.append(f'<circle cx="{cx}" cy="{cy}" r="4.4" fill="#27452d"/><circle cx="{cx-1.4}" cy="{cy-1.4}" r="1.5" fill="#a8d0a2"/>')
        s.append(f'<path d="M{bx+10} {y+80} q100 12 200 0" fill="none" stroke="#1e3a24" stroke-width="7" opacity=".45"/>')  # under-cushion shadow
    s.append(f'<path d="M300 {y+6} V{y+148}" stroke="#1e3a24" stroke-width="6" opacity=".55"/>')  # centre crevice
    for bx in (73, 306):  # seat cushions: piping, stitch, worn sheen, front shadow
        sy = y+78
        s.append(f'<rect x="{bx+6}" y="{sy+6}" width="209" height="50" rx="12" fill="none" stroke="#2f4d34" stroke-width="3" opacity=".8"/>')
        s.append(f'<rect x="{bx+12}" y="{sy+11}" width="197" height="40" rx="10" fill="none" stroke="#9cc795" stroke-width="2" stroke-dasharray="6 5" opacity=".6"/>')
        s.append(f'<ellipse cx="{bx+110}" cy="{sy+26}" rx="72" ry="16" fill="#d9ecc4" opacity=".2" filter="url(#dp-blur2)"/>')  # wear
        s.append(f'<path d="M{bx+8} {sy+54} q102 10 205 0" fill="none" stroke="#1e3a24" stroke-width="6" opacity=".5"/>')
    for ax in (37, 511):  # armrests: top highlight, front cel shadow, piping, wear
        s.append(f'<path d="M{ax+8} {y+62} q20 -10 38 0" fill="none" stroke="#a8d0a2" stroke-width="6" opacity=".75"/>')
        s.append(f'<path d="M{ax+42} {y+70} q6 40 -2 76" fill="none" stroke="#223f28" stroke-width="8" opacity=".5"/>')
        s.append(f'<rect x="{ax+6}" y="{y+62}" width="40" height="80" rx="14" fill="none" stroke="#2f4d34" stroke-width="2.6" stroke-dasharray="6 5" opacity=".7"/>')
    # throw blanket over arm opposite stairs + fringe; pillow seams; remote on seat
    tx = 504 if mirror else 42
    s.append(f'<g><path d="M{tx} {y+52} h58 v62 q-29 12 -58 0Z" fill="#a34a3a" stroke="#5f2a20" stroke-width="3"/>'
             f'<path d="M{tx} {y+74} h58 M{tx} {y+96} h58 M{tx} {y+108} h58" stroke="#e3c26a" stroke-width="5" opacity=".85"/>'
             + "".join(f'<path d="M{tx+4+k*8} {y+116} v10" stroke="#e3c26a" stroke-width="2.6"/>' for k in range(7)) + '</g>')
    for px, rot in [(122, -6), (478, 6)]:
        s.append(f'<rect x="{px-24}" y="{y+28}" width="48" height="36" rx="8" fill="none" stroke="#00000055" stroke-width="2.6" stroke-dasharray="5 4" transform="rotate({rot} {px} {y+46})"/>')
    rx = 150 if mirror else 472
    s.append(f'<g transform="rotate(-14 {rx} {y+112})"><rect x="{rx-26}" y="{y+104}" width="52" height="15" rx="6" fill="#222"/><circle cx="{rx-16}" cy="{y+111}" r="3" fill="#c23b3b"/><circle cx="{rx-2}" cy="{y+111}" r="2.4" fill="#888"/><circle cx="{rx+10}" cy="{y+111}" r="2.4" fill="#888"/></g>')
    # ---- STAIRS: tread nosing, runner, riser shadow, grain, banister light ----
    for i in range(7):
        sx = (562-34*i) if mirror else 34*i; sy = 598-42*i
        s.append(f'<rect x="{sx+3}" y="{sy+3}" width="32" height="9" fill="#d8b57e" opacity=".9"/>')          # tread top
        s.append(f'<rect x="{sx+3}" y="{sy+12}" width="32" height="7" fill="#000" opacity=".28"/>')          # nosing shadow
        s.append(f'<rect x="{sx+12}" y="{sy+3}" width="14" height="16" fill="#7a4a42" opacity=".55"/>')       # carpet runner
        s.append(f'<path d="M{sx+12} {sy+3} v16 M{sx+26} {sy+3} v16" stroke="#e3c26a" stroke-width="1.6" opacity=".55"/>')
        s.append(f'<path d="M{sx+5} {sy+30} q14 5 28 0" fill="none" stroke="#8a6a3e" stroke-width="1.8" opacity=".55"/>')
    s.append('<polygon points="600,640 600,560 372,282 372,640" fill="#5a3d1e" opacity=".13"/>' if mirror else '<polygon points="0,640 0,560 228,282 228,640" fill="#5a3d1e" opacity=".13"/>')
    rail = "M600 548 L371 263" if mirror else "M0 548 L229 263"
    s.append(f'<path d="{rail}" stroke="#c99a5e" stroke-width="4" stroke-linecap="round" opacity=".9"/>')
    s.append(f'<path d="{rail}" stroke="#000" stroke-width="10" stroke-linecap="round" opacity=".14" transform="translate(0 14)" filter="url(#dp-blur2)"/>')
    # ---- TV: glow spill, scanlines, glare, bezel, speaker, stand grain ----
    tvx, tvy = (18, 382) if mirror else (438, 382+dy)
    s.append(f'<ellipse cx="{tvx+75}" cy="{tvy+55}" rx="130" ry="95" fill="url(#dp-tv)"/>')
    s.append(f'<rect x="{tvx+10}" y="{tvy+10}" width="130" height="85" fill="url(#dp-scan)"/>')
    s.append(f'<polygon points="{tvx+18},{tvy+92} {tvx+72},{tvy+12} {tvx+102},{tvy+12} {tvx+52},{tvy+92}" fill="#fff" opacity=".2"/>')
    s.append(f'<rect x="{tvx+10}" y="{tvy+10}" width="130" height="85" fill="none" stroke="#0d2733" stroke-width="3" opacity=".7"/>')
    s.append(f'<path d="M{tvx+6} {tvy+5} H{tvx+144}" stroke="#9ab" stroke-width="3" opacity=".8"/>')
    for k in range(5):
        s.append(f'<circle cx="{tvx+16+k*7}" cy="{tvy+100}" r="1.8" fill="#666"/>')
    s.append(f'<circle cx="{tvx+138}" cy="{tvy+100}" r="2.6" fill="#e23b3b"/>')
    s.append(f'<path d="M{tvx+14} {tvy+112} q60 5 122 0 M{tvx+20} {tvy+132} v22 M{tvx+130} {tvy+132} v22" stroke="#3d2812" stroke-width="3" fill="none" opacity=".7"/>')
    s.append(f'<ellipse cx="{tvx+75}" cy="{tvy+158}" rx="80" ry="10" fill="#000" opacity=".25" filter="url(#dp-blur2)"/>')
    # ---- LAMP + side table: glow, pleats, warm pool, book + mug ----
    lx, ly = (33, 430) if mirror else (517, 430+dy)
    s.append(f'<circle cx="{lx}" cy="{ly+34}" r="105" fill="url(#dp-lamp)"/>')
    for k in range(-2, 3):
        s.append(f'<path d="M{lx+k*7} {ly+2} L{lx+k*14} {ly+62}" stroke="#b98f3e" stroke-width="2.4" opacity=".6"/>')
    s.append(f'<ellipse cx="{lx}" cy="{ly+128}" rx="62" ry="10" fill="#ffd98a" opacity=".35" filter="url(#dp-blur2)"/>')
    bx = lx-34 if mirror else lx+6
    s.append(f'<g><rect x="{bx}" y="{ly+116}" width="28" height="9" fill="#37506e" stroke="#1c2c3e" stroke-width="2"/><rect x="{bx+3}" y="{ly+108}" width="23" height="8" fill="#a34a3a" stroke="#5f2a20" stroke-width="2"/><path d="M{bx+5} {ly+120} h24" stroke="#f2e6c8" stroke-width="2.4"/></g>')
    # character cast shadow on sofa/floor + halo separation (behind char)
    s.append('<ellipse cx="330" cy="600" rx="185" ry="150" fill="#1c2b16" opacity=".2" filter="url(#dp-blur)"/>')
    s.append('<ellipse cx="316" cy="856" rx="178" ry="26" fill="#000" opacity=".34" filter="url(#dp-blur)"/>')
    s.append('<ellipse cx="300" cy="850" rx="128" ry="17" fill="#000" opacity=".38" filter="url(#dp-blur2)"/>')
    s.append('<!--/DEPTH-->'); return "".join(s)

CHAR = {
# identity-aligned cel shading only (Peter pear/chin, Lois oval/bob, Brian muzzle/ears)
"peter": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M150 470 Q146 590 196 666" stroke="#c7d3da" stroke-width="9" opacity=".55"/>
<path d="M452 470 Q456 590 406 666" stroke="#fff" stroke-width="7" opacity=".6"/>
<ellipse cx="230" cy="246" rx="15" ry="9" fill="#e89a72" stroke="none" opacity=".4"/>
<ellipse cx="370" cy="246" rx="14" ry="9" fill="#e89a72" stroke="none" opacity=".3"/>
<path d="M240 164 q16-10 34-8 M328 158 q16-3 30 7" stroke="#fff" stroke-width="5" opacity=".7"/>
</g><!--/DEPTH-->""",
"lois": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M248 380 Q240 450 246 505" stroke="#7fe0d2" stroke-width="7" opacity=".5"/>
<path d="M352 380 Q362 470 350 552" stroke="#0b5f55" stroke-width="8" opacity=".45"/>
<path d="M232 120 Q220 210 230 296" stroke="#ff9a55" stroke-width="5" opacity=".55"/>
</g><!--/DEPTH-->""",
"brian": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M214 470 Q208 610 262 712" stroke="#fff" stroke-width="8" opacity=".5"/>
<path d="M388 470 Q396 610 344 712" stroke="#ddd6c4" stroke-width="9" opacity=".7"/>
<ellipse cx="439" cy="258" rx="9" ry="4.5" fill="#fff" stroke="none" opacity=".8" transform="rotate(14 439 258)"/>
</g><!--/DEPTH-->""",
}

def fg(mirror):
    # foreground coffee-table corners + plant leaves + vignette + paper grain
    s = ['<!--DEPTH:fg-->']
    s.append('<g opacity=".94"><path d="M-10 900 V880 L132 868 L152 900Z" fill="#54381e"/><path d="M-10 880 L132 868 L138 878 L-10 892Z" fill="#8a6238"/>'
             '<path d="M610 900 V880 L470 868 L450 900Z" fill="#54381e"/><path d="M610 880 L470 868 L464 878 L610 892Z" fill="#8a6238"/>'
             '<path d="M8 892 q56-6 116-10 M482 882 q56 4 120 10" stroke="#2c1a0a" stroke-width="2.6" fill="none" opacity=".6"/></g>')
    s.append('<g><rect x="30" y="862" width="46" height="11" rx="5" fill="#222" transform="rotate(-6 53 867)"/><circle cx="41" cy="866" r="2.6" fill="#c23b3b"/>'
             '<path d="M512 848 h28 v22 h-28Z" fill="#e8e2d2" stroke="#8a7a5a" stroke-width="2.6"/><path d="M540 853 q13 5 0 13" fill="none" stroke="#8a7a5a" stroke-width="3.4"/><ellipse cx="526" cy="848" rx="14" ry="3.4" fill="#6b4423"/>'
             '<path d="M520 838 q5-8 0-15 M532 838 q5-8 0-15" stroke="#fff" stroke-width="2.6" fill="none" opacity=".6"/></g>')
    s.append('<rect width="600" height="900" fill="url(#dp-vig)"/>')
    s.append('<rect width="600" height="900" fill="url(#dp-grain)" opacity=".1"/>')
    s.append('<!--/DEPTH-->'); return "".join(s)

# --- PERFECTION FIX PASS (Divy: hair set / Peter chin lobes / grips) ---
# Real reference: Peter short flat side-parted brown hair + compact two-lobe
# cleft chin under mouth; Lois bell bob, side-swept fringe, flipped-out ends;
# Brian floppy ears, soft-brick muzzle, paw fingers wrapped round martini stem.
# Idempotent: strips prior FIX blocks, removes original geometry if present,
# re-inserts FIX geometry at the original section anchor (layering preserved).
def _caps(pts, skin, w=14):
    """Finger/thumb capsules: dark outline underlay + skin core."""
    out = []
    for d in pts:
        out.append(f'<path d="{d}" fill="none" stroke="#161616" stroke-width="{w+6}" stroke-linecap="round"/>')
    for d in pts:
        out.append(f'<path d="{d}" fill="none" stroke="{skin}" stroke-width="{w}" stroke-linecap="round"/>')
    return "".join(out)

FIXES = {
"peter": [
  # left hand: separated fingers + thumb, not a lined blob
  (['<ellipse cx="124" cy="552" rx="31" ry="35"/>',
    '<path d="M106 532 v34 M126 526 v38 M146 534 v30" fill="none" stroke="#b97a4a" stroke-width="4"/>'],
   "<!-- left hand waving, small vs gut -->",
   '<!--FIX:peter-lhand--><g>' + _caps(
       ["M104 556 L100 588", "M122 560 L120 594", "M140 556 L144 586", "M150 540 L164 558"],
       "#f6c79b", 14) +
   '<ellipse cx="124" cy="544" rx="30" ry="30" fill="#f6c79b" stroke="#161616" stroke-width="5.5"/>'
   '<path d="M104 556 L100 588 M122 560 L120 594 M140 556 L144 586" fill="none" stroke="#161616" stroke-width="3.5" stroke-linecap="round"/>'
   '</g><!--/FIX-->'),
  # right hand ON gut: fingers spread over belly, thumb up
  (['<ellipse cx="408" cy="574" rx="34" ry="28" transform="rotate(-18 408 574)"/>',
    '<path d="M382 556 q-18 8-12 22 M396 548 q-16 12-8 26 M414 546 q-10 16 0 28" fill="none" stroke="#161616" stroke-width="3.5"/>'],
   "<!-- right hand resting ON gut -->",
   '<!--FIX:peter-rhand--><g>' + _caps(
       ["M388 552 L358 562", "M384 570 L352 582", "M390 588 L364 602", "M424 550 L440 530"],
       "#f6c79b", 14) +
   '<ellipse cx="410" cy="570" rx="32" ry="27" fill="#f6c79b" stroke="#161616" stroke-width="5.5" transform="rotate(-18 410 570)"/>'
   '<path d="M388 552 L358 562 M384 570 L352 582 M390 588 L364 602" fill="none" stroke="#161616" stroke-width="3.5" stroke-linecap="round"/>'
   '</g><!--/FIX-->'),
  # HAIR: flat top, side part, swept hairline, short sideburns (no scallop helmet)
  (['<path d="M216 132 C214 76 258 52 300 52 C342 52 386 76 384 132 C368 104 348 92 326 98 C312 86 288 86 274 98 C252 92 232 104 216 132Z" fill="#6e3b1e"/>',
    '<path d="M216 132 L228 176 L210 178 Q204 150 216 132Z M384 132 L372 176 L390 178 Q396 150 384 132Z" fill="#6e3b1e"/>',
    '<path d="M246 82 Q300 62 354 82" fill="none" stroke="#96603a" stroke-width="5"/>'],
   "<!-- short brown hair cap, receding, NOT helmet -->",
   '<!--FIX:peter-hair--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M212 152 C208 106 224 74 258 61 C292 50 340 52 364 66 C386 79 394 108 390 152 L375 139 C370 119 354 107 328 105 C298 103 266 109 243 119 C227 126 217 137 212 152Z" fill="#6e3b1e"/>'
   '<path d="M212 152 L227 145 L225 184 Q211 184 209 164Z" fill="#6e3b1e"/>'
   '<path d="M390 152 L375 145 L377 184 Q391 184 393 164Z" fill="#6e3b1e"/>'
   '<path d="M255 69 Q248 91 246 116" fill="none" stroke="#d99a68" stroke-width="3.5"/>'
   '<path d="M261 69 Q312 59 357 78 M258 87 Q310 77 363 98 M256 103 Q302 95 342 107" fill="none" stroke="#96603a" stroke-width="4"/>'
   '<path d="M246 72 Q229 87 223 113 M268 63 Q316 55 351 69" fill="none" stroke="#a06a3c" stroke-width="5" opacity=".85"/>'
   '<path d="M243 125 Q300 109 361 114" fill="none" stroke="#d99a68" stroke-width="4" opacity=".55"/>'
   '</g><!--/FIX-->'),
  # CHIN: two compact rounded lobes under mouth, centre notch + deep cleft crease
  (['<path d="M210 278 Q206 356 254 368 Q292 374 300 330 Q308 374 346 368 Q394 356 390 278 Q346 314 300 312 Q254 314 210 278Z" fill="#f6c79b"/>',
    '<path d="M300 312 Q295 342 300 368" fill="none" stroke-width="6.5"/>',
    '<path d="M228 338 Q256 358 284 348 M372 338 Q344 358 316 348" fill="none" stroke="#e8a878" stroke-width="4"/>'],
   "<!-- CHIN: two big hanging lobes, deep cleft -->",
   '<!--FIX:peter-chin--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M234 280 C221 305 224 334 245 350 C263 364 289 361 300 341 C311 363 339 366 358 350 C379 334 381 305 367 280 C341 299 260 299 234 280Z" fill="#f6c79b"/>'
   '<path d="M300 310 Q296 327 300 341" fill="none" stroke-width="6.5"/>'
   '<path d="M243 329 Q262 350 287 347 M357 329 Q338 351 313 348" fill="none" stroke="#e8a878" stroke-width="4"/>'
   '</g><!--/FIX-->'),
],
"lois": [
  # scold hand: tapered index + curled fingers + thumb across fist (not rude gesture)
  (['<ellipse cx="438" cy="162" rx="24" ry="26"/>',
    '<path d="M438 140 L438 92" fill="none" stroke="#f6c79b" stroke-width="17"/>',
    '<path d="M429 138 L429 94 M447 138 L447 94" fill="none" stroke="#161616" stroke-width="3.5"/>',
    '<path d="M418 150 q-16 4-12 18 M458 148 q16 6 10 20" fill="none" stroke="#161616" stroke-width="3.5"/>'],
   "<!-- scolding hand index up -->",
   '<!--FIX:lois-scold--><g>' + _caps(["M434 146 L429 96"], "#f6c79b", 14) +
   '<ellipse cx="429" cy="103" rx="4" ry="6" fill="#f3cf9f" stroke="#c98a58" stroke-width="2.5" transform="rotate(-6 429 102)"/>'
   '<path d="M423 120 q7 4 14 1" fill="none" stroke="#c98a58" stroke-width="3" stroke-linecap="round"/>'
   '<ellipse cx="441" cy="166" rx="26" ry="27" fill="#f6c79b" stroke="#161616" stroke-width="5.5"/>'
   '<ellipse cx="452" cy="148" rx="10" ry="11" fill="#f6c79b" stroke="#161616" stroke-width="4"/>'
   '<ellipse cx="464" cy="160" rx="9" ry="10" fill="#f6c79b" stroke="#161616" stroke-width="4"/>'
   '<path d="M424 156 q10 8 24 6 M422 170 q12 8 26 5" fill="none" stroke="#161616" stroke-width="3.5" stroke-linecap="round"/>' +
   _caps(["M421 182 L449 161"], "#f6c79b", 13) +
   '</g><!--/FIX-->'),
  # hand on hip: fingers spread over waist/hem, thumb back
  (['<ellipse cx="262" cy="548" rx="30" ry="24" transform="rotate(16 262 548)"/>',
    '<path d="M240 536 q20 16 44 14" fill="none" stroke="#161616" stroke-width="3.5"/>'],
   "BEFORE:<!-- neck + HAIR bell bob behind face, flip at jaw -->",
   '<!--FIX:lois-hip--><g>' + _caps(
       ["M254 538 L284 546", "M256 554 L286 560", "M252 568 L278 574", "M232 536 L220 560"],
       "#f6c79b", 13) +
   '<ellipse cx="248" cy="550" rx="27" ry="23" fill="#f6c79b" stroke="#161616" stroke-width="5.5" transform="rotate(-18 248 550)"/>'
   '<path d="M254 538 L284 546 M256 554 L286 560 M252 568 L278 574" fill="none" stroke="#161616" stroke-width="3.5" stroke-linecap="round"/>'
   '</g><!--/FIX-->'),
  # HAIR bell bob: volume, tuck above flip, flared flip tips + underside shadow, strand flow
  (['<path d="M300 44 C214 44 192 116 200 200 C204 246 192 282 168 304 Q210 322 240 296 L240 150 Q300 118 360 150 L360 296 Q390 322 432 304 C408 282 396 246 400 200 C408 116 386 44 300 44Z" fill="#e85d1f"/>',
    '<path d="M400 200 C396 246 408 282 432 304 Q390 322 360 296 L360 150 Q386 178 390 232Z" fill="#c44a12" stroke="none"/>',
    '<path d="M226 96 Q210 186 224 278 M374 96 Q390 186 376 278 M252 66 Q300 50 348 66" fill="none" stroke="#b8420f" stroke-width="4"/>',
    '<path d="M220 110 Q208 196 220 272" fill="none" stroke="#ff9a55" stroke-width="6"/>'],
   '<path d="M282 286 h36 v52 q-18 14-36 0Z" fill="#f6c79b"/>',
   '<!--FIX:lois-bob--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M300 38 C232 38 198 84 194 152 C192 204 198 244 188 272 C182 290 172 300 160 308 Q196 326 232 306 L238 160 Q300 126 362 160 L368 306 Q404 326 440 308 C428 300 418 290 412 272 C402 244 408 204 406 152 C402 84 368 38 300 38Z" fill="#e85d1f"/>'
   '<path d="M160 308 Q196 326 232 306 Q198 315 172 299Z" fill="#b8420f" stroke="none"/>'
   '<path d="M440 308 Q404 326 368 306 Q402 315 428 299Z" fill="#b8420f" stroke="none"/>'
   '<path d="M406 152 C408 204 402 244 412 272 C418 290 428 300 440 308 Q420 318 398 312 C390 250 390 190 398 140Z" fill="#c44a12" stroke="none" opacity=".65"/>'
   '<path d="M222 92 Q206 180 214 268 Q216 292 198 304 M246 70 Q224 160 230 286 M378 92 Q394 180 386 268 Q384 292 402 304 M354 70 Q376 160 370 286" fill="none" stroke="#b8420f" stroke-width="4"/>'
   '<path d="M214 110 Q204 190 212 260 M238 62 Q300 44 362 62" fill="none" stroke="#ff9a55" stroke-width="6" opacity=".8"/>'
   '<path d="M176 295 Q204 310 230 300 M424 295 Q396 310 370 300" fill="none" stroke="#8f3408" stroke-width="4"/>'
   '</g><!--/FIX-->'),
  # FRINGE: side-swept, covers forehead, temple side-locks, no seam arch
  (['<path d="M240 128 C244 76 356 70 362 126 C330 98 286 96 240 128Z" fill="#f06a28"/>',
    '<path d="M258 102 Q306 84 346 104" fill="none" stroke="#b8420f" stroke-width="4"/>'],
   "<!-- fringe sweep -->",
   '<!--FIX:lois-fringe--><g stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M238 168 C236 96 268 64 306 62 C344 64 364 100 362 168 C346 143 322 134 294 136 C270 138 250 149 238 168Z" fill="#e85d1f" stroke="none"/>'
   '<path d="M238 168 C250 149 270 138 294 136 C322 134 346 143 362 168" fill="none" stroke="#161616" stroke-width="5.5"/>'
   '<path d="M256 146 Q304 120 350 140 M268 126 Q310 104 346 120" fill="none" stroke="#b8420f" stroke-width="4"/>'
   '<path d="M259 76 Q251 104 253 132" fill="none" stroke="#8f3408" stroke-width="4"/>'
   '<path d="M246 146 Q252 200 248 252 M354 146 Q348 200 352 252" fill="none" stroke="#b8420f" stroke-width="3.5" opacity=".7"/>'
   '</g><!--/FIX-->'),
],
"brian": [
  # EARS: floppy both sides, fold at top, inner-ear line, rounded tips
  (['<path d="M238 128 Q168 150 166 280 Q164 408 202 446 Q238 470 252 400 L258 180Z" fill="#f4efe0"/>',
    '<path d="M206 190 Q192 300 208 410" fill="none" stroke="#cfc4a8" stroke-width="5"/>',
    '<path d="M362 128 Q428 150 432 262 Q434 356 404 398 Q374 420 356 360 L350 180Z" fill="#e9e1cd"/>'],
   "<!-- floppy ears beside head (behind body/head) -->",
   '<!--FIX:brian-ears--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M244 116 C196 124 172 176 174 268 C176 356 188 424 214 448 C236 466 258 448 260 400 L262 176 C262 140 258 122 244 116Z" fill="#f4efe0"/>'
   '<path d="M214 170 C196 230 198 340 218 416" fill="none" stroke="#cfc4a8" stroke-width="5"/>'
   '<path d="M244 118 Q224 140 216 170" fill="none" stroke="#cfc4a8" stroke-width="4.5"/>'
   '<path d="M356 116 C404 124 428 176 426 262 C424 332 414 388 392 406 C372 420 354 402 352 360 L350 176 C350 140 352 122 356 116Z" fill="#e9e1cd"/>'
   '<path d="M388 170 C402 228 400 320 386 380" fill="none" stroke="#bfb294" stroke-width="5"/>'
   '<path d="M356 118 Q376 140 384 170" fill="none" stroke="#bfb294" stroke-width="4.5"/>'
   '</g><!--/FIX-->'),
  # left paw: toe separations curved, not straight ruled lines
  (['<ellipse cx="190" cy="632" rx="30" ry="34" fill="#fbf8ef"/>',
    '<path d="M172 618 v26 M192 614 v30 M210 620 v24" fill="none" stroke="#a99f86" stroke-width="4"/>'],
   '<path d="M232 452 Q178 520 186 610" fill="none" stroke="#fbf8ef" stroke-width="31"/>',
   '<!--FIX:brian-lpaw--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round">'
   '<ellipse cx="190" cy="632" rx="30" ry="34" fill="#fbf8ef"/>'
   '<path d="M172 614 q-4 20 2 38 M192 610 q-2 22 2 42 M212 616 q4 18-2 34" fill="none" stroke="#a99f86" stroke-width="4"/>'
   '</g><!--/FIX-->'),
  # MUZZLE: shorter soft brick, rounded tip, nose at tip, smirk under
  (['<path d="M286 232 L424 232 Q486 232 488 282 Q486 334 424 338 L306 338 Q272 338 272 284 Q272 232 286 232Z" fill="#fdfbf4"/>',
    '<path d="M488 282 Q486 334 424 338 L390 338 Q440 322 448 282 Q440 244 398 232 L424 232 Q486 232 488 282Z" fill="#e9e1cd" stroke="none"/>',
    '<ellipse cx="464" cy="264" rx="27" ry="20" fill="#161616" transform="rotate(14 464 264)"/>',
    '<ellipse cx="455" cy="256" rx="8" ry="5" fill="#fff" stroke="none" opacity=".85" transform="rotate(14 455 256)"/>',
    '<path d="M330 338 Q398 356 452 330" fill="none" stroke-width="5"/>',
    '<path d="M452 330 q14-4 18-16" fill="none" stroke-width="4.5"/>'],
   "<!-- MUZZLE soft brick protruding right, clear of martini -->",
   '<!--FIX:brian-muzzle--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M292 236 L408 236 C448 236 472 254 472 284 C472 314 448 334 408 334 L312 334 C288 334 276 314 276 284 C276 254 282 236 292 236Z" fill="#fdfbf4"/>'
   '<path d="M472 284 C472 314 448 334 408 334 L380 334 C424 326 446 308 446 282 C446 258 428 242 396 236 L408 236 C448 236 472 254 472 284Z" fill="#e9e1cd" stroke="none"/>'
   '<ellipse cx="448" cy="266" rx="26" ry="19" fill="#161616" transform="rotate(14 448 266)"/>'
   '<ellipse cx="439" cy="258" rx="8" ry="5" fill="#fff" stroke="none" opacity=".85" transform="rotate(14 439 258)"/>'
   '<path d="M448 287 Q446 307 438 322" fill="none" stroke="#cfc4a8" stroke-width="4"/>'
   '<path d="M322 334 Q384 352 436 328" fill="none" stroke-width="5"/>'
   '<path d="M436 328 q14-3 18-15" fill="none" stroke-width="4.5"/>'
   '</g><!--/FIX-->'),
  # arm endpoint meets paw grip
  (['<path d="M382 470 Q462 472 492 420" fill="none" stroke="#161616" stroke-width="42"/>',
    '<path d="M382 470 Q462 472 492 420" fill="none" stroke="#fbf8ef" stroke-width="31"/>'],
   "<!-- right arm to martini, paw below glass, nose stays clear -->",
   '<!--FIX:brian-arm--><g fill="none" stroke-linecap="round">'
   '<path d="M382 470 Q448 486 484 452" stroke="#161616" stroke-width="42"/>'
   '<path d="M382 470 Q448 486 484 452" stroke="#fbf8ef" stroke-width="31"/>'
   '</g><!--/FIX-->'),
  # MARTINI GRIP: stem visible above/below paw, fingers wrapped round stem,
  # fingertip bumps past stem, thumb on near side, olive clear of nose
  (['<path d="M428 318 L566 318 L497 398Z" fill="#cfeef7" opacity=".94"/>',
    '<path d="M450 340 L544 340 L497 392Z" fill="#f2d06b" stroke="none"/>',
    '<ellipse cx="497" cy="318" rx="69" ry="10" fill="#e8f7fb"/>',
    '<path d="M497 398 V458 M464 464 H530" fill="none" stroke="#7fb6c9" stroke-width="8"/>',
    '<path d="M452 292 L516 356" fill="none" stroke="#8a5f33" stroke-width="5"/>',
    '<circle cx="474" cy="316" r="15" fill="#5d7a2e"/>',
    '<circle cx="474" cy="316" r="6" fill="#a34a3a"/>',
    '<circle cx="468" cy="310" r="3.5" fill="#cfe39a" stroke="none"/>',
    '<path d="M452 330 l16 32" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/>',
    '<ellipse cx="497" cy="432" rx="28" ry="30" fill="#fbf8ef"/>',
    '<path d="M478 418 v26 M497 414 v30 M516 418 v26" fill="none" stroke="#a99f86" stroke-width="4"/>'],
   "<!-- martini glass in paw -->",
   '<!--FIX:brian-martini--><g stroke="#161616" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">'
   '<path d="M502 406 V490" fill="none" stroke="#161616" stroke-width="12"/>'
   '<path d="M502 406 V490" fill="none" stroke="#7fb6c9" stroke-width="6.5"/>'
   '<ellipse cx="502" cy="494" rx="34" ry="8" fill="#cfeef7"/>'
   '<path d="M438 326 L566 326 L502 408Z" fill="#cfeef7" opacity=".94"/>'
   '<path d="M458 346 L546 346 L502 400Z" fill="#f2d06b" stroke="none"/>'
   '<ellipse cx="502" cy="326" rx="64" ry="10" fill="#e8f7fb"/>'
   '<path d="M474 310 L528 362" fill="none" stroke="#8a5f33" stroke-width="5"/>'
   '<circle cx="486" cy="330" r="15" fill="#5d7a2e"/>'
   '<circle cx="486" cy="330" r="6" fill="#a34a3a"/>'
   '<circle cx="480" cy="324" r="3.5" fill="#cfe39a" stroke="none"/>'
   '<path d="M456 338 l14 28" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/>'
   '<ellipse cx="502" cy="448" rx="30" ry="27" fill="#fbf8ef"/>'
   '<path d="M478 434 Q502 443 526 434 M476 448 Q502 457 528 448 M480 462 Q502 469 524 462" fill="none" stroke="#161616" stroke-width="4"/>'
   '<ellipse cx="526" cy="434" rx="9" ry="8" fill="#fbf8ef" stroke-width="4"/>'
   '<ellipse cx="528" cy="448" rx="9" ry="8" fill="#fbf8ef" stroke-width="4"/>'
   '<ellipse cx="524" cy="462" rx="9" ry="8" fill="#fbf8ef" stroke-width="4"/>' +
   _caps(["M478 428 Q468 448 478 468"], "#fbf8ef", 12) +
   '</g><!--/FIX-->'),
],
}

def apply_fixes(s, name):
    s = re.sub(r"<!--FIX:.*?<!--/FIX-->", "", s, flags=re.S)
    for removes, anchor, block in FIXES[name]:
        before = anchor.startswith("BEFORE:")
        anchor = anchor[7:] if before else anchor
        assert anchor in s, (name, anchor)
        for r in removes:
            if r in s:
                s = s.replace(r, "", 1)
        s = s.replace(anchor, (block + anchor) if before else (anchor + block), 1)
    return s


JOBS = [("peter", False, 0, "<!-- thin legs"), ("lois", True, 0, "<!-- long tan"),
        ("brian", False, 6, "<!-- tail behind")]
for name, mirror, dy, marker in JOBS:
    p = D / f"{name}.svg"; s = p.read_text()
    s = re.sub(r"<!--DEPTH:.*?<!--/DEPTH-->", "", s, flags=re.S)
    s = apply_fixes(s, name)
    s = s.replace('viewBox="0 0 600 900">', 'viewBox="0 0 600 900">' + DEFS, 1)
    anchor = '<ellipse cx="300" cy="815" rx="130" ry="30" fill="none" stroke="#a34a3a" stroke-width="4"/>'
    assert anchor in s and marker in s, name
    s = s.replace(anchor, anchor + bg(mirror), 1)
    s = s.replace(marker, mg(mirror, dy) + marker, 1)
    s = s.replace('<ellipse cx="300" cy="852"', CHAR[name] + '<ellipse cx="300" cy="852"', 1)
    s = re.sub(r"(<text )", fg(mirror) + r"\1", s, count=1)
    p.write_text(s)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(p), str(D / f"{name}.png")], check=True)
    print(name, len(s))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(D/"peter.png"), "-i", str(D/"lois.png"),
                "-i", str(D/"brian.png"), "-filter_complex",
                "[0][1][2]hstack=inputs=3,scale=1350:675", str(D/"family-guy-proof.png")], check=True)
print("proof done")
