#!/usr/bin/env python3
"""Depth/detail pass ONLY (Family Guy Peter/Lois/Brian).
No generator existed in folder, so this edits the SVGs directly, idempotently:
strips prior <!--DEPTH--> blocks, injects layered BG/MG/CHAR/FG detail
(sofa seams/tufting/wear, stairs/TV/lamp/window texture+light+shadow,
character cel shadow/rim/folds/hair/face depth, contact shadow, paper grain)
WITHOUT touching identity geometry. Then renders PNGs + proof via ffmpeg.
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
"peter": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M205 120 Q250 82 330 84" stroke="#a9743f" stroke-width="7" opacity=".8"/><path d="M220 132 Q270 100 345 102 M390 118 Q405 140 406 166" stroke="#4a2c14" stroke-width="4" opacity=".65"/>
<path d="M196 190 Q192 255 225 300" stroke="#d99a68" stroke-width="10" opacity=".5"/><path d="M404 190 Q408 255 378 298" stroke="#fff0d8" stroke-width="7" opacity=".75"/>
<ellipse cx="228" cy="238" rx="17" ry="11" fill="#e89a72" stroke="none" opacity=".45"/><ellipse cx="374" cy="238" rx="15" ry="10" fill="#e89a72" stroke="none" opacity=".35"/>
<path d="M240 158 q14-12 34-10 M332 150 q18-4 30 8" stroke="#fff" stroke-width="6" opacity=".75"/>
<path d="M238 318 Q300 342 362 318 Q340 352 300 354 Q260 352 238 318Z" fill="#c9854f" stroke="none" opacity=".28"/>
<path d="M150 420 Q128 540 185 632 Q150 540 168 438Z" fill="#c7d3da" stroke="none" opacity=".75"/>
<path d="M452 420 Q478 545 420 634 Q456 538 436 436Z" fill="#eef6f8" stroke="none" opacity=".55"/>
<path d="M205 392 q42 34 84 42 M398 392 q-40 34-80 42 M196 568 q48 26 92 22 M408 568 q-46 26-90 22 M300 372 v250" stroke="#aebfca" stroke-width="4" opacity=".8"/>
<path d="M118 470 q20 22 44 18 M474 472 q-20 20-42 16" stroke="#aebfca" stroke-width="5" opacity=".8"/>
<path d="M96 430 q-8 52 22 74 M500 432 q10 50-18 72" stroke="#d99a68" stroke-width="9" opacity=".45"/>
<path d="M252 700 v104 M348 700 v104" stroke="#27452d" stroke-width="6" opacity=".6"/><path d="M266 700 v100 M334 700 v100" stroke="#7fae72" stroke-width="4" opacity=".7"/>
<path d="M218 826 q34-14 72-6 M316 826 q34-14 70-6" stroke="#a9743f" stroke-width="6" opacity=".85"/>
<path d="M186 344 Q150 384 140 440" stroke="#fff" stroke-width="5" opacity=".55"/></g><!--/DEPTH-->""",
"lois": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M240 96 Q208 176 218 292 M368 92 Q400 180 390 294" stroke="#a83a10" stroke-width="5" opacity=".6"/>
<path d="M230 104 Q206 190 218 280" stroke="#ff9a55" stroke-width="7" opacity=".7"/><path d="M372 104 Q398 190 388 284" stroke="#8f2f0c" stroke-width="10" opacity=".55"/>
<path d="M238 176 Q234 238 262 278" stroke="#d99a68" stroke-width="8" opacity=".45"/><path d="M364 176 Q368 236 342 276" stroke="#fff0d8" stroke-width="6" opacity=".7"/>
<ellipse cx="252" cy="232" rx="13" ry="9" fill="#e89a72" stroke="none" opacity=".45"/><ellipse cx="350" cy="232" rx="12" ry="8" fill="#e89a72" stroke="none" opacity=".35"/>
<circle cx="218" cy="232" r="4" fill="#bcd2ff" stroke="none" opacity=".9"/><circle cx="374" cy="232" r="4" fill="#bcd2ff" stroke="none" opacity=".9"/>
<path d="M252 164 q12-9 28-8 M328 158 q14-3 24 6" stroke="#fff" stroke-width="5" opacity=".75"/>
<path d="M330 330 Q372 420 352 560 Q338 430 318 348Z" fill="#145a54" stroke="none" opacity=".55"/>
<path d="M232 336 Q214 450 238 558 Q224 440 246 352Z" fill="#7fe0d2" stroke="none" opacity=".55"/>
<path d="M248 452 q52 18 104 0 M262 340 q-8 110 4 214 M340 340 q8 110-4 214" stroke="#145a54" stroke-width="3" opacity=".38"/>
<path d="M168 420 q-6 44 26 66 M462 250 q8-40-6-74" stroke="#d99a68" stroke-width="8" opacity=".45"/>
<path d="M252 600 v204 M348 600 v204" stroke="#9a7f55" stroke-width="5" opacity=".65"/><path d="M266 600 v200 M334 600 v200" stroke="#efe0bc" stroke-width="4" opacity=".8"/>
<path d="M224 826 q34-12 70-5 M314 826 q34-12 68-5" stroke="#ff8ac0" stroke-width="6" opacity=".85"/>
<path d="M226 330 Q184 366 166 420" stroke="#a8fff2" stroke-width="4.5" opacity=".5"/></g><!--/DEPTH-->""",
"brian": """<!--DEPTH:char--><g fill="none" stroke-linecap="round">
<path d="M168 300 Q158 420 196 520" stroke="#c9bfa4" stroke-width="12" opacity=".65"/><path d="M430 470 Q448 620 372 726 Q430 600 414 486Z" fill="#ddd6c4" stroke="none" opacity=".8"/>
<path d="M196 470 Q188 620 262 724 Q206 610 214 486Z" fill="#fff" stroke="none" opacity=".5"/>
<path d="M206 280 Q198 360 218 424" stroke="#cfc4a8" stroke-width="4.5" opacity=".5"/>
<path d="M310 146 Q378 130 428 188" stroke="#fff" stroke-width="5" opacity=".55"/><path d="M452 300 Q440 352 386 372 Q446 360 462 318Z" fill="#ddd6c4" stroke="none" opacity=".8"/>
<path d="M300 238 q44-16 92-4" stroke="#e3dac6" stroke-width="7" opacity=".9"/>
<ellipse cx="486" cy="280" rx="11" ry="6" fill="#fff" stroke="none" opacity=".85" transform="rotate(18 486 280)"/>
<path d="M262 170 q16-11 36-9 M352 162 q18-4 30 7" stroke="#fff" stroke-width="6" opacity=".8"/>
<path d="M214 402 q86 30 176 2" stroke="#8f1414" stroke-width="9" opacity=".65"/><path d="M220 382 q82 26 164 0" stroke="#ff8a7a" stroke-width="6" opacity=".8"/>
<circle cx="288" cy="462" r="7" fill="#fff6c8" stroke="none" opacity=".9"/>
<path d="M252 560 l13 14 l13-14 M258 660 l12 13 l12-13" stroke="#d8cfb6" stroke-width="3.4" opacity=".5"/>
<path d="M420 430 q44-18 66-58" stroke="#c9bfa4" stroke-width="8" opacity=".45"/>
<path d="M196 806 q40 14 84 4 M322 806 q40 14 82 4" stroke="#c9bfa4" stroke-width="6" opacity=".8"/>
<circle cx="468" cy="286" r="3" fill="#dff4fa" stroke="none"/><circle cx="480" cy="300" r="2.4" fill="#dff4fa" stroke="none"/><circle cx="520" cy="282" r="2.6" fill="#dff4fa" stroke="none"/>
<path d="M184 320 Q176 396 198 468" stroke="#fff" stroke-width="4.5" opacity=".4"/></g><!--/DEPTH-->""",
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

JOBS = [("peter", False, 0, "<!-- thin legs"), ("lois", True, 0, "<!-- long tan"),
        ("brian", False, 6, "<!-- tail behind")]
for name, mirror, dy, marker in JOBS:
    p = D / f"{name}.svg"; s = p.read_text()
    s = re.sub(r"<!--DEPTH:.*?<!--/DEPTH-->", "", s, flags=re.S)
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
