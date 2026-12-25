#!/usr/bin/env python3
"""Family Guy peak redo: Lois + Brian only. Peter is approved/identity-locked
and is NOT touched by this generator (proof montage reuses existing peter.png).

Reference rules applied (see REFERENCE-STUDY.md / BRIEF.md):
- Lois: bell bob (dome top, sides bell out, ends flip OUT at jaw), centre-dip
  fringe exposing forehead, round close eyes + lashes, long pointed nose,
  small red scolding mouth, pointed chin, blue pearl earrings at jaw,
  hourglass teal blouse / tan slacks / magenta pointed flats.
  Scold re-pose: hip cocked, one hand planted ON hip (elbow-out triangle),
  other arm raised with wagging index, curled natural fingers.
- Brian: head flows into kidney-bean torso (no neck break), long floppy ears,
  round touching eyes under heavy lids, shorter soft-brick muzzle to the
  right, black oval nose, smirk under muzzle, thin red collar + gold tag,
  noodle arms, martini stem cradled in a paw (fingers wrap the stem,
  stem visible above/below paw, thumb opposite), short legs, oval feet, tail.
- Background (peak): Griffin living room reads instantly on every card --
  wide green 3-seat sofa with cushions/rolled arms behind the character,
  staircase with handrail+spindles rising one side, TV on stand opposite,
  Mount Quahog picture, window with red curtains, lamp+side table,
  striped wallpaper, wood floor, oval rug. Arrangement mirrors per card.
Pure 2D, thick outline, flat colour + cel shadow, paper grain.
"""
import pathlib, random, subprocess

D = pathlib.Path(__file__).parent
INK = "#1b140f"
def O(w=6): return f'stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'

def grain(seed, n=240):
    r = random.Random(seed); s = []
    for i in range(n):
        x, y = r.uniform(4, 596), r.uniform(4, 896)
        s.append(f'<path d="M{x:.0f} {y:.0f} l{r.uniform(2,7):.0f} {r.uniform(-2,2):.0f}" '
                 f'stroke="#3a2a14" stroke-width="1" opacity="0.06"/>')
    return "".join(s)

# ---------------------------------------------------------------- background
def stairs(side):
    """Solid staircase mass: stepped profile polygon + carpet runner +
    handrail + spindles landing on treads + newel. side=-1 rises left."""
    s=[]
    # stepped profile points, low->high
    pts=[]
    for i in range(7):
        if side<0: x=272-i*36; y=606-i*46
        else: x=328+i*36; y=606-i*46
        pts.append((x,y))
    # profile: bottom-inner -> up the steps -> top-outer -> down outer edge
    prof=[pts[0]]
    for (x,y) in pts[1:]:
        prof.append((prof[-1][0],y)); prof.append((x,y))
    top_x = 20 if side<0 else 580
    prof += [(top_x, pts[-1][1]), (top_x, 606)]
    d="M"+" L".join(f"{x} {y}" for x,y in prof)+"Z"
    s.append(f'<path d="{d}" fill="#8f6a3e" {O(5)}/>')
    # side panel shading + wainscot line under profile
    s.append(f'<path d="{d}" fill="#5d4426" opacity=".28"/>')
    # carpet runner: one diagonal band under the tread nosings
    if side<0:
        s.append('<path d="M272 606 L56 330 L56 606Z" fill="#8e3b34" opacity=".32"/>')
    else:
        s.append('<path d="M328 606 L544 330 L544 606Z" fill="#8e3b34" opacity=".32"/>')
    # tread highlights + riser grain
    for (x,y) in pts:
        x2 = x-36 if side<0 else x+36
        s.append(f'<path d="M{x} {y} H{x2}" stroke="#e8c491" stroke-width="6"/>'
                 f'<path d="M{min(x,x2)+6} {y+24} h24" stroke="#7a5836" stroke-width="2.5" opacity=".7"/>')
    # handrail parallel above profile, spindles rail->tread
    if side<0: rail="M286 512 L64 226"; post=(282,512)
    else: rail="M314 512 L536 226"; post=(318,512)
    for (x,y) in pts[1:6]:
        sx = x-6 if side<0 else x+6
        s.append(f'<path d="M{sx} {y-88} V{y-4}" stroke="#6e4f2c" stroke-width="7" stroke-linecap="round"/>'
                 f'<circle cx="{sx}" cy="{y-46}" r="6" fill="#8a653c" {O(3)}/>')
    s.append(f'<path d="{rail}" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/>'
             f'<path d="{rail}" fill="none" stroke="#7a5836" stroke-width="10" stroke-linecap="round"/>'
             f'<path d="{rail}" fill="none" stroke="#c9a06a" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>')
    s.append(f'<rect x="{post[0]-11}" y="{post[1]-4}" width="22" height="104" rx="6" fill="#7a5836" {O(4)}/>'
             f'<circle cx="{post[0]}" cy="{post[1]-14}" r="15" fill="#8a653c" {O(4)}/>'
             f'<circle cx="{post[0]-5}" cy="{post[1]-19}" r="4.5" fill="#e8c491"/>')
    return "".join(s)

def sofa():
    """Wide green 3-seat Griffin couch, cushions + rolled arms, y~500-688."""
    s = ['<ellipse cx="300" cy="692" rx="272" ry="20" fill="#000" opacity=".22"/>']
    # back
    s.append(f'<path d="M52 688 V548 Q52 500 104 500 H496 Q548 500 548 548 V688Z" fill="#3e7a4e" {O(6)}/>')
    # back cushions (3)
    for i, x in enumerate((86, 218, 350)):
        s.append(f'<rect x="{x}" y="516" width="124" height="104" rx="20" fill="{"#47875a" if i!=1 else "#4d9062"}" {O(4.5)}/>'
                 f'<path d="M{x+14} 536 q48 -12 96 0 M{x+14} 600 q48 10 96 0" fill="none" stroke="#2f5f3c" stroke-width="3" opacity=".65"/>'
                 f'<circle cx="{x+62}" cy="568" r="5" fill="#2f5f3c"/>')
    # seat cushions
    for x in (92, 224, 356):
        s.append(f'<path d="M{x} 618 h118 q10 0 10 12 v22 q0 14 -14 14 H{x+8} q-14 0 -14 -14 v-22 q0 -12 12 -12Z" fill="#52996a" {O(4.5)}/>'
                 f'<path d="M{x+10} 630 h100" stroke="#7ab98c" stroke-width="4" opacity=".8"/>')
    # base + skirt line
    s.append(f'<path d="M66 666 H534 V690 Q534 700 522 700 H78 Q66 700 66 690Z" fill="#356846" {O(5)}/>')
    # rolled arms
    for x, flip in ((30, 1), (570, -1)):
        s.append(f'<path d="M{x} 700 V560 Q{x} 516 {x+44*flip} 516 Q{x+78*flip} 516 {x+78*flip} 566 V700Z" fill="#3e7a4e" {O(6)}/>'
                 f'<ellipse cx="{x+39*flip}" cy="544" rx="34" ry="26" fill="#47875a" {O(4.5)}/>'
                 f'<path d="M{x+18*flip} 600 q{20*flip} 10 {40*flip} 2 M{x+18*flip} 648 q{20*flip} 10 {40*flip} 2" fill="none" stroke="#2f5f3c" stroke-width="3.5" opacity=".7"/>')
    # throw pillows + remote + folded throw
    s.append(f'<g transform="rotate(-9 128 596)"><rect x="94" y="562" width="68" height="68" rx="14" fill="#c9a13b" {O(4.5)}/>'
             f'<path d="M106 580 q22 14 44 0 M106 606 q22 14 44 0" fill="none" stroke="#8a6a1e" stroke-width="3.5"/></g>')
    s.append(f'<g transform="rotate(8 474 596)"><rect x="440" y="562" width="68" height="68" rx="14" fill="#a34a3a" {O(4.5)}/>'
             f'<circle cx="474" cy="596" r="13" fill="none" stroke="#e8c491" stroke-width="3.5"/></g>')
    s.append(f'<g transform="rotate(-14 452 646)"><rect x="424" y="638" width="56" height="16" rx="8" fill="#222" {O(3.5)}/>'
             f'<circle cx="436" cy="646" r="4" fill="#d92323"/><circle cx="452" cy="646" r="3" fill="#bbb"/><circle cx="466" cy="646" r="3" fill="#bbb"/></g>')
    s.append('<path d="M84 520 q30 60 14 140 l34 0 q14 -80 -8 -140Z" fill="#7a4a6e" opacity=".55"/>'
             '<path d="M92 560 h34 M94 606 h32" stroke="#e8c491" stroke-width="4" opacity=".8"/>')
    return "".join(s)

def tv(x, y):
    return (f'<g><path d="M{x+62} {y-6} L{x+30} {y-58} M{x+72} {y-6} L{x+112} {y-54}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="{x+29}" cy="{y-60}" r="5" fill="{INK}"/><circle cx="{x+113}" cy="{y-56}" r="5" fill="{INK}"/>'
            f'<rect x="{x}" y="{y}" width="140" height="98" rx="10" fill="#3a3f44" {O(5.5)}/>'
            f'<rect x="{x+10}" y="{y+10}" width="104" height="78" rx="6" fill="#a8d4e6" {O(3.5)}/>'
            f'<circle cx="{x+92}" cy="{y+30}" r="11" fill="#f2d06b"/>'
            f'<path d="M{x+10} {y+88} L{x+44} {y+44} L{x+66} {y+68} L{x+86} {y+40} L{x+114} {y+88}Z" fill="#4d7a5a"/>'
            f'<path d="M{x+22} {y+82} L{x+58} {y+18}" stroke="#fff" stroke-width="7" opacity=".4" stroke-linecap="round"/>'
            f'<circle cx="{x+127}" cy="{y+26}" r="5" fill="#d92323"/><circle cx="{x+127}" cy="{y+44}" r="5" fill="#bbb"/>'
            f'<path d="M{x+122} {y+58} h10 M{x+122} {y+68} h10 M{x+122} {y+78} h10" stroke="#999" stroke-width="3"/>'
            # stand + VCR/books
            f'<rect x="{x-6}" y="{y+104}" width="152" height="14" rx="4" fill="#6e4f2c" {O(4)}/>'
            f'<rect x="{x+4}" y="{y+118}" width="132" height="42" fill="#7a5836" {O(4)}/>'
            f'<rect x="{x+16}" y="{y+128}" width="62" height="20" rx="3" fill="#222" {O(3)}/>'
            f'<circle cx="{x+28}" cy="{y+138}" r="3.5" fill="#7ee08a"/><path d="M{x+40} {y+138} h30" stroke="#555" stroke-width="4"/>'
            f'<rect x="{x+92}" y="{y+124}" width="12" height="30" fill="#a34a3a" {O(3)}/>'
            f'<rect x="{x+106}" y="{y+120}" width="12" height="34" fill="#2a5a7a" {O(3)}/></g>')

def window(x, y):
    return (f'<g><rect x="{x-8}" y="{y-14}" width="176" height="16" rx="6" fill="#6e4f2c" {O(4)}/>'
            f'<rect x="{x}" y="{y}" width="160" height="196" fill="#bfe0ee" {O(5.5)}/>'
            f'<circle cx="{x+118}" cy="{y+44}" r="20" fill="#f2d06b" {O(3.5)}/>'
            f'<ellipse cx="{x+46}" cy="{y+42}" rx="30" ry="13" fill="#fff" opacity=".92"/>'
            f'<ellipse cx="{x+70}" cy="{y+34}" rx="22" ry="11" fill="#fff" opacity=".92"/>'
            f'<path d="M{x} {y+196} q40 -52 82 -30 q44 22 78 -8 V{y+196}Z" fill="#5d8a4e"/>'
            f'<path d="M{x+80} {y} V{y+196} M{x} {y+98} H{x+160}" stroke="#f4ead2" stroke-width="9"/>'
            f'<path d="M{x+18} {y+176} L{x+66} {y+22}" stroke="#fff" stroke-width="9" opacity=".35" stroke-linecap="round"/>'
            # red curtains, tied back
            f'<path d="M{x-4} {y-8} h40 q-6 70 4 118 q4 30 -8 62 q-22 8 -36 -4 q8 -88 0 -176Z" fill="#9e2b25" {O(4.5)}/>'
            f'<path d="M{x+164} {y-8} h-40 q6 70 -4 118 q-4 30 8 62 q22 8 36 -4 q-8 -88 0 -176Z" fill="#9e2b25" {O(4.5)}/>'
            f'<path d="M{x+8} {y+6} q4 80 0 150 M{x+152} {y+6} q-4 80 0 150" fill="none" stroke="#6e1a16" stroke-width="4" opacity=".8"/>'
            f'<path d="M{x-2} {y+112} q20 10 38 2 M{x+162} {y+112} q-20 10 -38 2" fill="none" stroke="#e8c491" stroke-width="6"/></g>')

def lamp(x, y):
    return (f'<g><ellipse cx="{x}" cy="{y-6}" rx="66" ry="54" fill="#ffe9a8" opacity=".28"/>'
            f'<path d="M{x-34} {y+34} L{x-18} {y-38} H{x+18} L{x+34} {y+34}Z" fill="#f2d492" {O(4.5)}/>'
            f'<path d="M{x-24} {y+8} H{x+24} M{x-19} {y-16} H{x+19}" stroke="#c9a13b" stroke-width="3.5"/>'
            f'<path d="M{x} {y+34} V{y+92}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
            f'<ellipse cx="{x}" cy="{y+96}" rx="24" ry="7" fill="#6e4f2c" {O(3.5)}/>'
            f'<rect x="{x-42}" y="{y+102}" width="84" height="12" rx="4" fill="#7a5836" {O(4)}/>'
            f'<path d="M{x-34} {y+114} v52 M{x+34} {y+114} v52" stroke="#6e4f2c" stroke-width="9" stroke-linecap="round"/>'
            f'<rect x="{x-30}" y="{y+122}" width="34" height="10" fill="#a34a3a" {O(3)}/>'
            f'<rect x="{x-26}" y="{y+112}" width="30" height="10" fill="#2a5a7a" {O(3)}/></g>')

def mountain_picture(x, y, w=150, h=104):
    return (f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="#6e4f2c" {O(5)}/>'
            f'<rect x="{x+10}" y="{y+10}" width="{w-20}" height="{h-20}" fill="#cfe4ee" {O(3)}/>'
            f'<circle cx="{x+w-36}" cy="{y+32}" r="12" fill="#f2d06b"/>'
            f'<path d="M{x+10} {y+h-10} L{x+w*0.38:.0f} {y+34} L{x+w*0.58:.0f} {y+h-34} L{x+w*0.74:.0f} {y+48} L{x+w-10} {y+h-10}Z" fill="#4d7a5a"/>'
            f'<path d="M{x+w*0.38-13:.0f} {y+48} L{x+w*0.38:.0f} {y+34} L{x+w*0.38+13:.0f} {y+48} l-8 -4 l-5 6 l-6 -6Z" fill="#fff"/></g>')

def background(mirror):
    """mirror=False: stairs left, TV right, window right-top (Brian).
       mirror=True:  stairs right, TV left, window left-top (Lois)."""
    s = ['<rect width="600" height="900" fill="#e9dcbc"/>']
    # striped wallpaper
    for x in range(0, 600, 44):
        s.append(f'<rect x="{x}" width="20" height="706" fill="#dfcfa8"/>'
                 f'<path d="M{x+32} 0 V706" stroke="#c9b47e" stroke-width="2" opacity=".7"/>')
    for x in range(22, 600, 44):
        for y in range(36, 700, 72):
            s.append(f'<path d="M{x} {y} q6 9 0 18 q-6 -9 0 -18" fill="none" stroke="#b89b5e" stroke-width="1.8" opacity=".55"/>')
    s.append('<rect width="600" height="706" fill="#7a5a20" opacity=".06"/>'
             '<rect width="600" height="24" fill="#000" opacity=".13"/>'
             '<path d="M0 24 H600" stroke="#a8894f" stroke-width="4" opacity=".7"/>'
             # wainscot / skirting
             '<rect y="682" width="600" height="24" fill="#cbb287"/>'
             '<path d="M0 682 H600" stroke="#8a653c" stroke-width="4"/>')
    # floor
    s.append('<path d="M0 706 H600 V900 H0Z" fill="#8a6238"/>')
    for y in (742, 782, 826, 868):
        s.append(f'<path d="M0 {y} H600" stroke="#6e4a26" stroke-width="4" opacity=".8"/>')
    for x in range(-160, 761, 118):
        s.append(f'<path d="M{300+(x-300)*0.5:.0f} 706 L{x} 900" stroke="#6e4a26" stroke-width="3.5" opacity=".65"/>')
    for cx, cy in [(96, 762), (486, 800), (196, 862), (540, 742)]:
        s.append(f'<ellipse cx="{cx}" cy="{cy}" rx="13" ry="5" fill="none" stroke="#5f4426" stroke-width="2.2" opacity=".6"/>')
    # oval rug (Griffin green, later seasons)
    s.append(f'<ellipse cx="300" cy="828" rx="252" ry="54" fill="#4d7a4e" {O(5)}/>'
             '<ellipse cx="300" cy="828" rx="214" ry="42" fill="none" stroke="#d9c98a" stroke-width="4" stroke-dasharray="12 8"/>'
             '<ellipse cx="300" cy="828" rx="150" ry="28" fill="none" stroke="#a34a3a" stroke-width="3.5" opacity=".8"/>'
             '<ellipse cx="300" cy="828" rx="84" ry="15" fill="none" stroke="#d9c98a" stroke-width="3" opacity=".8"/>')
    if mirror:
        s.append(window(28, 52)); s.append(mountain_picture(392, 44, 168, 112))
        s.append(stairs(+1)); s.append(tv(24, 372)); s.append(lamp(540, 424))
    else:
        s.append(window(412, 52)); s.append(mountain_picture(40, 44, 168, 112))
        s.append(stairs(-1)); s.append(tv(436, 372)); s.append(lamp(60, 424))
    s.append(sofa())
    return "".join(s)

def label(name):
    return (f'<text x="300" y="892" font-family="Arial,Helvetica,sans-serif" font-size="27" '
            f'font-weight="bold" fill="#fff" stroke="#1b140f" stroke-width="5" paint-order="stroke" '
            f'text-anchor="middle" letter-spacing="3">{name}</text>')

def arm(points, skin, w=34):
    d = "M" + " L".join(f"{x} {y}" for x, y in points)
    # smooth via quadratic through midpoints is overkill; polyline + round joins reads as elbow
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w+11}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{skin}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')

# ---------------------------------------------------------------- Lois
def lois():
    SKIN, HAIR, HAIR_D, TEAL, TEAL_D, TAN, TAN_D = "#f8cfa8", "#e85a17", "#c2430f", "#1f8a80", "#14665e", "#d3b98c", "#b39a68"
    s = [background(mirror=True)]
    s.append('<ellipse cx="300" cy="852" rx="150" ry="20" fill="#000" opacity=".25"/>')
    # ---- legs: tapered slacks, weight leg straight, other relaxed out
    s.append(f'<path d="M232 576 L218 742 Q216 786 222 806 L276 806 Q282 760 280 700 L284 576Z" fill="{TAN}" {O(5.5)}/>'
             f'<path d="M314 576 L340 706 Q352 762 360 802 L414 796 Q404 730 380 650 L356 576Z" fill="{TAN}" {O(5.5)}/>'
             f'<path d="M252 604 L244 788 M342 604 L378 782" stroke="{TAN_D}" stroke-width="4" fill="none"/>'
             f'<path d="M220 784 h60 M358 780 l54 -6" stroke="{INK}" stroke-width="4"/>'
             f'<path d="M284 590 L280 700 Q282 760 276 806 H262 L266 590Z" fill="{TAN_D}" opacity=".5"/>'
             f'<path d="M356 590 L380 650 Q404 730 414 796 L398 798 Q380 700 342 590Z" fill="{TAN_D}" opacity=".45"/>')
    # magenta pointed flats (toe points out)
    s.append(f'<path d="M222 806 Q204 830 196 842 Q240 852 300 850 Q320 848 312 832 Q304 814 272 806Z" fill="#b03072" {O(5)}/>'
             f'<path d="M360 802 Q352 830 360 844 Q408 850 452 840 Q446 820 412 804 Q386 796 360 802Z" fill="#b03072" {O(5)}/>'
             '<path d="M226 828 q34 -10 68 -4 M378 826 q34 -8 62 -2" fill="none" stroke="#e07aa8" stroke-width="4"/>')
    # ---- raised scolding arm (viewer right): forearm up, index wag
    s.append(arm([(452, 340), (440, 262)], SKIN, 26))
    s.append(f'<path d="M356 368 Q414 330 452 306 L478 348 Q428 392 378 420 Q352 398 356 368Z" fill="{TEAL}" {O(5.5)}/>'
             f'<path d="M452 306 L478 348" stroke="{TEAL_D}" stroke-width="8"/>'
             f'<path d="M380 402 Q420 372 456 340" fill="none" stroke="{TEAL_D}" stroke-width="4"/>')
    # hand: slim index up, three curled fingers at side, thumb across palm
    s.append(f'<g {O(4.5)}>'
             f'<path d="M420 256 Q414 224 428 212 L430 158 Q431 142 443 142 Q455 142 455 158 L454 206 '
             f'Q470 200 476 214 Q480 226 468 232 Q482 238 476 252 Q470 264 456 260 Q466 274 452 280 '
             f'Q430 286 422 270Z" fill="{SKIN}"/>'
             f'<path d="M454 218 q-12 3 -20 -2 M468 234 q-12 4 -22 0 M456 260 q-12 3 -22 -2" fill="none" stroke-width="3.5"/>'
             f'<path d="M424 250 Q440 236 456 242" fill="none" stroke-width="4"/></g>'
             '<path d="M492 156 q18 40 4 84 M510 174 q12 30 2 58" fill="none" stroke="#1b140f" stroke-width="4.5" stroke-linecap="round" opacity=".7"/>')
    # ---- torso: hourglass blouse, hip cocked left
    s.append(f'<path d="M300 342 Q240 340 218 376 Q196 414 210 458 Q220 492 244 518 Q236 556 242 592 Q246 606 264 604 '
             f'H340 Q358 606 362 590 Q366 554 358 518 Q382 490 392 456 Q404 412 382 376 Q360 340 300 342Z" fill="{TEAL}" {O(6)}/>'
             # cel shadow right + bust/waist modelling
             f'<path d="M382 376 Q404 412 392 456 Q382 490 358 518 Q366 554 362 590 Q358 606 340 604 H320 Q334 520 330 440 Q328 384 344 346 Q368 350 382 376Z" fill="{TEAL_D}" opacity=".6"/>'
             f'<path d="M228 452 q34 26 66 24 M372 452 q-30 24 -60 24" fill="none" stroke="{TEAL_D}" stroke-width="4.5"/>'
             f'<path d="M244 536 q56 16 112 0" fill="none" stroke="{TEAL_D}" stroke-width="4"/>'
             # collar V + placket + buttons
             f'<path d="M262 348 L300 416 L338 348 L316 340 L300 372 L284 340Z" fill="#f8cfa8" {O(4.5)}/>'
             f'<path d="M262 348 L300 416 L286 430 L240 362Z" fill="{TEAL_D}" {O(4.5)}/>'
             f'<path d="M338 348 L300 416 L314 430 L360 362Z" fill="{TEAL_D}" {O(4.5)}/>'
             f'<path d="M300 416 V592" stroke="{TEAL_D}" stroke-width="4.5"/>')
    for y in (446, 486, 526, 564):
        s.append(f'<circle cx="300" cy="{y}" r="6.5" fill="#f4ead2" {O(3)}/>')
    # ---- hand-on-hip arm (viewer left): sleeve to elbow-out, forearm in
    s.append(f'<path d="M238 362 Q182 386 146 472 Q140 496 162 504 L196 512 Q214 448 250 398 Q252 370 238 362Z" fill="{TEAL}" {O(5.5)}/>'
             f'<path d="M146 472 L196 512" stroke="{TEAL_D}" stroke-width="8"/>'
             # forearm skin polygon elbow -> wrist on hip
             f'<path d="M158 492 L232 532 Q246 540 240 556 L234 570 Q230 582 214 576 L146 528 Q132 516 142 500Z" fill="{SKIN}" {O(5)}/>')
    # palm planted on hip edge, fingers wrap down/front, thumb behind
    s.append(f'<g {O(4.5)}><path d="M222 532 Q254 522 272 542 L278 570 Q280 588 264 592 L270 600 Q276 612 260 614 '
             f'L232 612 Q210 608 206 582 Q204 550 222 532Z" fill="{SKIN}"/>'
             f'<path d="M234 546 q2 28 -4 54 M254 544 q4 28 0 56 M270 552 q4 22 2 40" fill="none" stroke-width="3.5"/>'
             f'<path d="M214 556 q-18 2 -20 16 q-1 14 15 16" fill="{SKIN}"/></g>')
    # ---- neck + head
    s.append(f'<path d="M278 296 h44 l6 58 q-28 16 -56 0Z" fill="{SKIN}" {O(5)}/>'
             f'<path d="M278 296 h44 l3 30 q-24 12 -47 0Z" fill="#e0a878"/>')
    # hair back bell (behind face): dome, bell sides, flip-out tips at jaw
    s.append(f'<path d="M300 50 C226 50 190 98 188 168 C186 228 178 276 146 316 Q182 338 220 324 '
             f'L228 298 L372 298 L380 324 Q418 338 454 316 C422 276 414 228 412 168 C410 98 374 50 300 50Z" '
             f'fill="{HAIR}" {O(6)}/>'
             f'<path d="M412 168 C414 228 422 276 454 316 Q418 338 380 324 L372 298 L366 118 Q402 124 412 168Z" fill="{HAIR_D}" opacity=".5"/>')
    # face: long oval to pointed chin, slight scold tilt built into features
    s.append(f'<path d="M300 108 C252 108 232 148 234 202 C236 258 258 304 300 326 C342 304 364 258 366 202 '
             f'C368 148 348 108 300 108Z" fill="{SKIN}" {O(5.5)}/>'
             '<path d="M366 202 C364 258 342 304 300 326 C330 292 344 240 342 150 Q364 160 366 202Z" fill="#eec39a" opacity=".8"/>')
    # fringe: centre dip, two sweeps exposing forehead (NOT straight helmet edge)
    s.append(f'<path d="M232 176 C228 104 258 60 300 58 C342 60 372 104 368 176 C352 146 330 134 300 142 '
             f'C270 134 248 146 232 176Z" fill="{HAIR}" {O(5.5)}/>'
             f'<path d="M300 66 q-4 34 0 62" fill="none" stroke="{HAIR_D}" stroke-width="4"/>')
    # side locks framing cheeks down to flip
    s.append(f'<path d="M234 150 C220 214 216 272 196 318 Q222 330 240 314 C234 262 234 204 244 158Z" fill="{HAIR}" {O(5)}/>'
             f'<path d="M366 150 C380 214 384 272 404 318 Q378 330 360 314 C366 262 366 204 356 158Z" fill="{HAIR}" {O(5)}/>'
             # strand lines + highlight following bell curve
             f'<path d="M222 110 C204 170 202 240 188 300 M378 110 C396 170 398 240 412 300" fill="none" stroke="{HAIR_D}" stroke-width="4" opacity=".8"/>'
             '<path d="M248 84 C226 104 214 140 212 184" fill="none" stroke="#ff9a52" stroke-width="9" stroke-linecap="round" opacity=".85"/>'
             '<path d="M330 76 C356 96 370 128 374 166" fill="none" stroke="#ff9a52" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    # earrings at jaw, in front of hair flip
    for cx in (222, 378):
        s.append(f'<circle cx="{cx}" cy="312" r="14" fill="#24407a" {O(4.5)}/>'
                 f'<circle cx="{cx-5}" cy="306" r="4.5" fill="#9fc0ee"/>')
    # angry brows (angled down to centre)
    s.append(f'<path d="M238 168 L290 186 M362 168 L310 186" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    # round close eyes, lashes, pupils glaring viewer-right
    for cx in (270, 330):
        s.append(f'<circle cx="{cx}" cy="212" r="27" fill="#fff" {O(5)}/>'
                 f'<path d="M{cx-27} 204 Q{cx} 184 {cx+27} 204" fill="none" stroke="{INK}" stroke-width="5"/>'
                 f'<circle cx="{cx+8}" cy="216" r="5.5" fill="{INK}"/>')
    s.append(f'<path d="M244 196 l-14 -8 M248 186 l-12 -12 M356 196 l14 -8 M352 186 l12 -12" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    # long pointed nose
    s.append(f'<path d="M302 214 L326 262 Q314 274 296 268 Q286 264 290 254" fill="{SKIN}" {O(4.5)}/>'
             '<circle cx="308" cy="264" r="3" fill="#c98a5e"/>')
    # small open scolding mouth, red lips
    s.append(f'<path d="M272 288 Q300 276 328 288 Q326 314 300 318 Q274 314 272 288Z" fill="#7a1020" {O(4.5)}/>'
             '<path d="M278 289 Q300 281 322 289 L320 298 Q300 292 280 298Z" fill="#fff"/>'
             '<path d="M286 310 Q300 302 314 310 Q306 317 300 317 Q294 317 286 310Z" fill="#e06a7a"/>'
             f'<path d="M268 286 Q300 272 332 286 Q300 280 268 286Z" fill="#c2183a"/>'
             '<ellipse cx="252" cy="262" rx="13" ry="8" fill="#f0a878" opacity=".55"/>'
             '<ellipse cx="350" cy="262" rx="13" ry="8" fill="#f0a878" opacity=".55"/>')
    s.append(grain(7)); s.append(label("LOIS"))
    return "".join(s)

# ---------------------------------------------------------------- Brian
def brian():
    FUR, FUR_D, RED, GOLD = "#fdfaf1", "#e3dac6", "#d92323", "#f2c230"
    s = [background(mirror=False)]
    s.append('<ellipse cx="300" cy="852" rx="160" ry="20" fill="#000" opacity=".25"/>')
    # tail behind, curved up left
    s.append(f'<path d="M212 668 Q146 668 128 628 Q120 602 140 596 Q162 590 176 622 Q192 650 222 652Z" fill="{FUR}" {O(5.5)}/>'
             f'<path d="M128 540 Q150 580 186 606" fill="none" stroke="{FUR_D}" stroke-width="6"/>')
    # far ear (viewer right, behind muzzle/head)
    s.append(f'<path d="M382 128 Q438 150 442 240 Q444 340 416 404 Q392 420 378 392 Q366 280 368 190 Q368 142 382 128Z" fill="{FUR_D}" {O(5.5)}/>')
    # legs + feet (short legs, oval feet, not clown shoes)
    s.append(f'<path d="M232 716 h52 v96 h-52Z M322 716 h52 v96 h-52Z" fill="{FUR}" {O(5.5)}/>'
             f'<ellipse cx="238" cy="826" rx="66" ry="25" fill="{FUR}" {O(5.5)}/>'
             f'<ellipse cx="368" cy="826" rx="66" ry="25" fill="{FUR}" {O(5.5)}/>'
             f'<path d="M214 808 v30 M244 806 v32 M344 808 v30 M374 806 v32" stroke="#b8ac8e" stroke-width="4.5" stroke-linecap="round"/>')
    # head+torso: one kidney-bean/pear mass, head narrower, belly wider
    s.append(f'<path d="M300 88 C240 88 206 130 203 200 C200 272 214 330 206 410 C196 510 182 600 202 676 '
             f'C216 730 256 752 300 752 C344 752 384 730 398 676 C418 600 404 510 394 410 '
             f'C386 330 400 272 397 200 C394 130 360 88 300 88Z" fill="{FUR}" {O(6)}/>'
             # cel shadow right flank + belly light
             f'<path d="M398 200 C400 272 386 330 394 410 C404 510 418 600 398 676 C384 730 344 752 300 752 '
             f'C348 724 372 640 366 520 C362 420 368 300 362 170 Q392 128 398 200Z" fill="{FUR_D}" opacity=".75"/>'
             '<ellipse cx="278" cy="600" rx="66" ry="104" fill="#fff" opacity=".55"/>')
    # near ear (viewer left): long floppy, hangs to collar
    s.append(f'<path d="M228 116 Q172 140 166 238 Q160 344 188 416 Q212 434 228 404 Q240 300 238 200 Q238 132 228 116Z" fill="#efe7d2" {O(5.5)}/>'
             f'<path d="M206 170 Q192 260 200 368" fill="none" stroke="{FUR_D}" stroke-width="7" stroke-linecap="round"/>')
    # muzzle: soft brick to the right, shorter, rounded tip, clear of glass
    s.append(f'<path d="M292 244 L414 238 C452 238 476 258 476 292 C476 326 452 346 412 348 L318 350 '
             f'C292 350 278 330 278 296 C278 266 282 246 292 244Z" fill="{FUR}" {O(5.5)}/>'
             f'<path d="M476 292 C476 326 452 346 412 348 L384 348 C426 340 448 322 448 292 C448 264 428 246 394 239 L414 238 C452 238 476 258 476 292Z" fill="{FUR_D}" opacity=".8"/>'
             f'<ellipse cx="450" cy="274" rx="28" ry="21" fill="#161616" transform="rotate(12 450 274)"/>'
             '<ellipse cx="440" cy="266" rx="8" ry="5" fill="#fff" opacity=".9" transform="rotate(12 440 266)"/>'
             # mouth smirk under muzzle
             f'<path d="M322 352 Q386 372 448 342" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>'
             f'<path d="M448 342 q14 -2 18 -14" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>')
    # eyes: round, touching, heavy lids, pupils toward glass
    for cx in (264, 330):
        s.append(f'<circle cx="{cx}" cy="196" r="34" fill="#fff" {O(5.5)}/>')
    s.append(f'<path d="M232 192 Q264 172 296 190 M300 190 Q330 172 362 192" fill="none" stroke="{INK}" stroke-width="5.5"/>'
             f'<path d="M234 178 Q264 160 294 176 M302 176 Q330 160 360 178" fill="none" stroke="#cfc4a8" stroke-width="4"/>'
             f'<circle cx="278" cy="206" r="6" fill="{INK}"/><circle cx="344" cy="206" r="6" fill="{INK}"/>'
             f'<path d="M238 140 Q296 124 356 140" fill="none" stroke="#cfc4a8" stroke-width="5" stroke-linecap="round"/>')
    # collar: thin curved red band at head/torso junction + gold tag
    s.append(f'<path d="M212 388 Q300 416 388 388 L390 420 Q300 448 210 420Z" fill="{RED}" {O(5.5)}/>'
             '<path d="M220 398 Q300 424 380 398" fill="none" stroke="#ff7a6e" stroke-width="5" opacity=".8"/>'
             f'<circle cx="300" cy="438" r="9" fill="none" stroke="{INK}" stroke-width="4.5"/>'
             f'<circle cx="300" cy="472" r="25" fill="{GOLD}" {O(5)}/>'
             '<circle cx="300" cy="472" r="16" fill="none" stroke="#b8860b" stroke-width="3.5"/>'
             '<circle cx="291" cy="462" r="5" fill="#ffe9a8"/>')
    # left arm hanging relaxed + paw mitt
    s.append(arm([(228, 486), (206, 566), (202, 614)], "#efe7d2", 25))
    s.append(f'<path d="M174 612 Q174 582 202 580 Q230 582 228 614 Q226 646 200 648 Q176 646 174 612Z" fill="{FUR}" {O(5.5)}/>'
             '<path d="M192 596 q-3 24 2 42 M210 594 q3 24 -1 44" fill="none" stroke="#b8ac8e" stroke-width="4.5" stroke-linecap="round"/>')
    # right arm: elbow down/out, forearm up to paw under martini bowl
    s.append(arm([(386, 492), (448, 556), (484, 492)], "#efe7d2", 26))
    # martini glass (stem x=502): bowl, liquid, olive; stem behind paw fingers
    s.append(f'<g {O(5)}><path d="M502 420 V512" fill="none" stroke="#7fb6c9" stroke-width="7"/>'
             f'<ellipse cx="502" cy="518" rx="36" ry="9" fill="#cfeef7"/>'
             f'<path d="M432 332 L572 332 L502 424Z" fill="#d8f1f8" opacity=".95"/>'
             f'<path d="M454 354 L550 354 L502 414Z" fill="#f2d06b" stroke="none"/>'
             f'<ellipse cx="502" cy="332" rx="70" ry="11" fill="#eefafd"/>'
             f'<path d="M470 314 L532 372" fill="none" stroke="#8a5f33" stroke-width="5.5"/>'
             f'<circle cx="488" cy="338" r="16" fill="#5d7a2e"/><circle cx="488" cy="338" r="6.5" fill="#a34a3a"/>'
             '<circle cx="482" cy="332" r="3.5" fill="#cfe39a" stroke="none"/>'
             '<path d="M452 344 l16 34" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/></g>')
    # paw cradling stem: oval mitt behind stem, fingertip bumps wrap front
    # right side, thumb capsule opposite; stem visible above/below paw.
    s.append(f'<path d="M466 446 Q470 424 498 424 Q528 424 532 450 L534 484 Q534 512 504 514 '
             f'Q472 514 468 486Z" fill="{FUR}" {O(5.5)}/>')
    for y in (448, 468, 488):
        s.append(f'<ellipse cx="528" cy="{y}" rx="11" ry="10" fill="{FUR}" {O(4.5)}/>')
    s.append(f'<path d="M486 442 q22 6 40 2 M484 464 q24 6 42 2 M486 486 q22 6 40 2" fill="none" stroke="#b8ac8e" stroke-width="3.5"/>'
             f'<path d="M472 438 Q454 458 460 488 Q464 504 480 502 Q492 498 488 480 L484 452 Q482 434 472 438Z" fill="{FUR}" {O(4.5)}/>')
    s.append(grain(11)); s.append(label("BRIAN"))
    return "".join(s)

def svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" '
            f'viewBox="0 0 600 900">{body}</svg>')

if __name__ == "__main__":
    for name, fn in (("lois", lois), ("brian", brian)):
        p = D / f"{name}.svg"; p.write_text(svg(fn()))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(p), str(D / f"{name}.png")], check=True)
        print(name, p.stat().st_size)
    # proof: approved Peter (existing png, untouched) + new Lois + Brian
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(D / "peter.png"),
                    "-i", str(D / "lois.png"), "-i", str(D / "brian.png"),
                    "-filter_complex", "[0][1][2]hstack=inputs=3,scale=1350:675",
                    str(D / "family-guy-proof.png")], check=True)
    print("proof done (peter.png reused, not regenerated)")
