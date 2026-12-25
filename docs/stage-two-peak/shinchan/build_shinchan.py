#!/usr/bin/env python3
"""Stage-two PEAK Shinchan trio — unique hand-pathed SVGs, 600x900. No template bodies."""
import os
OUT = os.path.dirname(os.path.abspath(__file__))
INK = "#2B1A12"

def head_defs(sky1, sky2):
    return f'''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky1}"/><stop offset="1" stop-color="{sky2}"/></linearGradient>
<pattern id="grain" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r="1.3" fill="#000" opacity=".05"/><circle cx="17" cy="18" r="1" fill="#fff" opacity=".14"/><circle cx="22" cy="4" r=".8" fill="#000" opacity=".04"/></pattern>
</defs>'''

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
{cloud(118,86,.9)}{cloud(392,58,.7)}{cloud(500,168,.62,.95)}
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
{grass_flowers(856)}'''

def bg_nene():
    # Futaba Kindergarten: building, sunflower sign, slide, fence, sandbox, cat-bus hint
    return f'''
<rect width="600" height="900" fill="url(#sky)"/>
<circle cx="74" cy="80" r="38" fill="#FFE45C" stroke="{INK}" stroke-width="4"/>
{cloud(250,74,.85)}{cloud(486,110,.75)}{cloud(120,176,.6,.95)}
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
{grass_flowers(852)}'''

def bg_ai():
    # Ai mansion gate in Kasukabe: columns, gold gate, roses, limo, red carpet, sparkles
    return f'''
<rect width="600" height="900" fill="url(#sky)"/>
{cloud(110,78,.8)}{cloud(470,66,.72)}{cloud(300,140,.58,.9)}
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
<path d="M176,606 Q300,584 430,612 L448,712 Q386,732 330,716 L306,662 L282,720 Q218,734 158,708Z" fill="#FFE135" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M372,600 Q424,608 430,612 L448,712 Q402,728 356,720 Q386,664 372,600Z" fill="#E8B90E" opacity=".75"/>
<path d="M196,624 Q214,652 206,684 M404,630 Q392,660 400,690 M282,720 Q292,686 306,662 M330,716 Q320,688 306,662" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".55"/>
<path d="M188,612 Q222,640 252,636 M420,618 Q392,644 362,640" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".6"/>
<!-- arms behind torso sides: elbows out, hands to hips -->
<path d="M176,500 Q112,524 104,586 Q100,632 146,646 L196,640 L188,596 Q150,596 148,566 Q150,534 190,522Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M428,496 Q494,516 504,578 Q510,626 462,642 L412,636 L420,592 Q460,594 460,562 Q456,530 416,518Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- red tee, wide chubby torso, shoulder caps -->
<path d="M196,452 Q300,428 408,452 L452,530 Q420,552 392,540 L402,624 Q300,646 202,622 L212,540 Q182,552 150,526Z" fill="#ED1C24" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M356,442 Q408,452 408,452 L452,530 Q420,552 392,540 L402,624 Q366,634 330,636 Q372,540 356,442Z" fill="#B80F18" opacity=".8"/>
<path d="M150,526 Q182,552 212,540 M452,530 Q420,552 392,540" fill="none" stroke="{INK}" stroke-width="4"/>
<path d="M238,560 Q252,596 244,624 M340,556 Q330,592 340,626 M262,492 Q300,506 338,490" fill="none" stroke="#8E0B12" stroke-width="3.5" opacity=".65"/>
<path d="M258,446 Q300,474 344,446 Q336,482 300,486 Q264,482 258,446Z" fill="#C8101A" stroke="{INK}" stroke-width="4"/>
<!-- fingered hands gripping hips over shorts -->
<g fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M168,612 Q146,614 142,634 Q140,656 164,660 L206,656 Q222,652 218,634 Q214,616 192,612Z"/>
<path d="M436,608 Q458,608 464,628 Q468,650 444,656 L402,652 Q386,648 390,630 Q394,612 416,608Z"/></g>
<path d="M162,620 q4,16 0,34 M184,618 q4,16 2,36 M206,620 q2,14 -2,32 M444,616 q-4,16 0,34 M422,614 q-4,16 -2,36 M402,616 q-2,14 2,32" fill="none" stroke="{INK}" stroke-width="3"/>
<!-- HEAD: massive potato cheeks -->
<ellipse cx="138" cy="338" rx="30" ry="42" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="466" cy="332" rx="32" ry="46" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M456,316 q18,14 2,34 M146,322 q-16,14 -2,32" fill="none" stroke="{INK}" stroke-width="3.5"/>
<path d="M152,286 C146,196 214,140 302,138 C392,140 456,198 452,288 C476,352 448,424 374,442 Q300,454 228,442 C156,426 128,354 152,286Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M392,160 C440,196 456,240 452,288 C476,352 448,424 374,442 Q402,340 392,160Z" fill="{skin_sh}" opacity=".5"/>
<!-- black hair cap, high hairline, side points -->
<path d="M152,292 C146,196 214,138 302,136 C394,138 458,198 454,296 L428,252 L414,300 L398,238 Q340,196 268,204 Q196,212 176,262 L162,306Z" fill="#17120F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M196,196 Q262,160 344,176" fill="none" stroke="#4A4038" stroke-width="7" stroke-linecap="round" opacity=".8"/>
<!-- caterpillar brows, one cheekily higher -->
<path d="M192,272 Q228,232 284,252 Q292,256 286,270 Q238,292 198,288 Q186,284 192,272Z" fill="#17120F"/>
<path d="M326,244 Q374,212 424,240 Q432,246 424,258 Q376,274 334,262 Q320,256 326,244Z" fill="#17120F"/>
<!-- eyes -->
<ellipse cx="242" cy="322" rx="24" ry="31" fill="#17120F"/><ellipse cx="356" cy="316" rx="24" ry="31" fill="#17120F"/>
<circle cx="250" cy="310" r="8" fill="#fff"/><circle cx="364" cy="304" r="8" fill="#fff"/>
<circle cx="234" cy="334" r="3.5" fill="#fff" opacity=".85"/><circle cx="348" cy="328" r="3.5" fill="#fff" opacity=".85"/>
<path d="M212,300 Q242,282 272,300 M326,294 Q356,276 386,294" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<!-- nose + giant side grin -->
<path d="M300,344 q10,8 0,16 q-8,5 -14,-2" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M206,372 Q292,344 402,362 Q398,428 316,440 Q226,444 206,372Z" fill="#7A1F1F" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M216,374 Q300,354 392,366 Q384,380 348,380 L254,382 Q224,382 216,374Z" fill="#FFFDF4"/>
<path d="M252,424 Q306,398 362,420 Q340,440 304,440 Q268,440 252,424Z" fill="#FF7E93"/>
<path d="M402,362 q18,-8 24,6 M206,372 q-16,-4 -20,10" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="192" cy="356" rx="30" ry="16" fill="#FF9E9E" opacity=".65"/><ellipse cx="420" cy="348" rx="28" ry="15" fill="#FF9E9E" opacity=".65"/>
<path d="M162,322 Q170,388 212,420 M448,314 Q442,384 398,416" fill="none" stroke="{INK}" stroke-width="3.5" opacity=".45"/>'''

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
<path d="M262,438 L300,478 L340,438 L322,424 Q300,436 280,424Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="300" cy="500" r="7" fill="#E91E63" stroke="{INK}" stroke-width="3"/><circle cx="300" cy="532" r="7" fill="#E91E63" stroke="{INK}" stroke-width="3"/>
<path d="M198,502 Q224,526 250,512 M402,506 Q376,526 352,512" fill="none" stroke="{INK}" stroke-width="4"/>
<!-- twin pigtail puffs behind head, one flying up -->
<path d="M190,286 Q118,250 92,306 Q66,330 96,362 Q76,402 122,410 Q128,452 168,428 Q196,448 206,402 L214,320Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M412,272 Q478,206 520,248 Q556,252 540,300 Q574,330 534,360 Q552,404 504,408 Q496,448 458,420 Q428,438 414,396 L402,310Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M120,316 Q150,350 140,402 M492,272 Q470,322 486,382 M150,290 Q176,330 172,388 M452,282 Q436,330 448,388" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round"/>
<circle cx="202" cy="302" r="16" fill="#E91E63" stroke="{INK}" stroke-width="4"/><circle cx="408" cy="288" r="16" fill="#E91E63" stroke="{INK}" stroke-width="4"/>
<!-- HEAD squarer jaw -->
<ellipse cx="182" cy="348" rx="24" ry="36" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<ellipse cx="420" cy="348" rx="24" ry="36" fill="{skin}" stroke="{INK}" stroke-width="5"/>
<path d="M192,300 C190,214 240,168 302,168 C366,168 414,216 412,302 C424,366 398,428 340,442 Q300,450 262,442 C206,428 182,366 192,300Z" fill="{skin}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M366,190 C402,224 414,262 412,302 C424,366 398,428 340,442 Q372,330 366,190Z" fill="#F0A868" opacity=".45"/>
<!-- auburn bob + jagged bangs -->
<path d="M188,330 C180,224 232,160 302,158 C374,160 422,226 416,334 L398,282 L376,322 L356,276 L332,318 L308,272 L284,316 L258,274 L236,320 L214,278 L198,326Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M226,206 Q286,176 356,198 M238,232 Q292,208 348,226" fill="none" stroke="#E88A4A" stroke-width="6" stroke-linecap="round" opacity=".85"/>
<!-- angry brows + half-lid eyes -->
<path d="M216,322 L282,342 L278,358 L214,340Z" fill="#5C2E0E"/>
<path d="M388,322 L322,342 L326,358 L390,340Z" fill="#5C2E0E"/>
<path d="M222,366 Q250,348 282,364 Q278,392 250,394 Q226,392 222,366Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M322,364 Q354,348 382,366 Q378,392 350,394 Q326,392 322,364Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<circle cx="256" cy="380" r="11" fill="#17120F"/><circle cx="348" cy="380" r="11" fill="#17120F"/>
<path d="M218,362 Q252,346 286,362 M318,362 Q352,346 386,362" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M302,384 q8,8 -2,14" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- wavy frown -->
<path d="M268,428 Q284,416 300,428 Q316,440 334,426" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>
<ellipse cx="222" cy="406" rx="26" ry="14" fill="#FF8A8A" opacity=".75"/><ellipse cx="384" cy="406" rx="26" ry="14" fill="#FF8A8A" opacity=".75"/>
<!-- RABBIT PLUSH squeezed front-centre -->
<path d="M246,540 Q196,470 208,424 Q226,396 254,430 Q282,478 284,542Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M254,522 Q224,468 230,438 Q252,462 268,520Z" fill="#FFB7D5"/>
<path d="M332,540 Q384,478 428,492 Q458,510 424,544 Q386,572 340,564Z" fill="#FFFDF7" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M350,544 Q388,504 416,510 Q394,546 358,554Z" fill="#FFB7D5"/>
<ellipse cx="302" cy="664" rx="80" ry="68" fill="#FFFDF7" stroke="{INK}" stroke-width="5.5"/>
<path d="M352,592 Q392,646 372,706 Q340,722 306,722 Q366,680 352,592Z" fill="#E7DDD2" opacity=".9"/>
<ellipse cx="302" cy="592" rx="88" ry="70" fill="#FFFDF7" stroke="{INK}" stroke-width="5.5"/>
<path d="M362,512 Q398,566 376,624 Q344,642 308,642 Q372,590 362,512Z" fill="#E7DDD2" opacity=".85"/>
<!-- rabbit squeezed face: >< eyes, stitched mouth -->
<path d="M240,574 L268,588 L240,604 M364,574 L336,588 L364,604" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M296,606 q8,-6 14,0 q-6,8 -14,0 M303,614 v12 M292,634 q11,-8 22,0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="240" cy="622" rx="20" ry="11" fill="#FFB7D5" opacity=".8"/><ellipse cx="364" cy="622" rx="20" ry="11" fill="#FFB7D5" opacity=".8"/>
<path d="M302,498 q0,20 0,34 M238,646 q64,26 128,0" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/>
<!-- rabbit limbs dangling -->
<path d="M226,620 Q186,640 190,678 Q208,696 236,672Z" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M378,620 Q418,642 412,680 Q392,696 366,670Z" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<ellipse cx="256" cy="726" rx="26" ry="36" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(12 256 726)"/>
<ellipse cx="350" cy="726" rx="26" ry="36" fill="#FFFDF7" stroke="{INK}" stroke-width="4.5" transform="rotate(-12 350 726)"/>
<ellipse cx="256" cy="738" rx="12" ry="18" fill="#FFB7D5"/><ellipse cx="350" cy="738" rx="12" ry="18" fill="#FFB7D5"/>
<!-- arms: left gripping ear/body, right fist punching rabbit cheek -->
<path d="M214,492 Q164,532 176,590 Q186,632 236,630 L252,584 Q214,578 216,542 Q220,514 248,500Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M392,492 Q446,516 448,562 Q448,598 402,606 L372,574 Q404,560 396,532 Q390,510 364,502Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- impact star at punch -->
<path d="M398,548 l10,-30 l12,24 l30,-12 l-16,26 l28,14 l-32,8 l12,28 l-26,-18 l-16,26 l-4,-32 l-30,8 l18,-26 l-28,-14 l32,-6 l-10,-30 l22,22Z" fill="#FFE45C" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>
<g fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M214,592 Q196,606 206,628 Q218,646 246,638 L268,620 Q276,600 254,590 Q232,582 214,592Z"/>
<path d="M368,566 Q350,584 362,606 Q378,622 402,608 L416,586 Q418,562 394,556 Q378,554 368,566Z"/></g>
<path d="M222,600 q10,14 8,30 M244,594 q8,14 6,32 M378,572 q12,12 12,30 M398,568 q8,14 4,30" fill="none" stroke="{INK}" stroke-width="3"/>'''

def ai_chan():
    skin="#FFE3C2"; hair="#FFD93B"; hair_sh="#E8A90E"
    return f'''
{ground_shadow(300,856,150)}
<!-- rose petals + sparkles -->
<g fill="#FF7EB6" stroke="{INK}" stroke-width="2.5"><path d="M96,300 q22,-16 34,4 q-18,18 -34,-4Z"/><path d="M486,356 q24,-12 32,10 q-20,14 -32,-10Z"/><path d="M120,520 q22,-14 32,6 q-18,16 -32,-6Z"/><path d="M478,560 q22,-14 32,6 q-18,16 -32,-6Z"/></g>
{sparkle(88,420,.8)}{sparkle(516,452,.9)}{sparkle(492,238,.65)}
<!-- WAIST-LENGTH blonde hair mass behind body, wavy curls -->
<path d="M300,138 C206,138 168,214 178,310 Q146,420 176,520 Q146,612 196,660 Q178,716 238,706 Q252,748 292,716 L316,716 Q356,750 372,706 Q432,718 414,658 Q464,610 432,516 Q462,416 428,308 C440,212 396,138 300,138Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M372,170 C424,214 436,268 428,308 Q462,416 432,516 Q464,610 414,658 Q432,718 372,706 Q404,470 372,170Z" fill="{hair_sh}" opacity=".65"/>
<path d="M214,250 Q196,400 220,540 Q206,620 238,676 M398,250 Q416,400 392,540 Q408,620 376,676 M250,190 Q228,300 244,430" fill="none" stroke="{hair_sh}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<!-- hair-flip arc strand flying right -->
<path d="M402,296 Q492,232 552,286 Q584,316 556,352 Q574,396 524,408 Q540,368 500,356 Q528,330 486,318 Q440,306 414,338 Q398,322 402,296Z" fill="{hair}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M428,314 Q492,272 540,306 M446,344 Q500,330 532,362 M500,384 q22,2 24,-16" fill="none" stroke="{hair_sh}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M452,262 Q520,236 562,282 M446,428 Q516,446 552,404" fill="none" stroke="#E91E63" stroke-width="5" stroke-linecap="round" stroke-dasharray="13 10"/>
<!-- legs crossed elegant -->
<path d="M262,656 Q252,736 244,796 L288,800 Q298,732 308,678Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M336,664 Q366,724 398,774 L362,800 Q326,744 306,692Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- frill socks -->
<path d="M240,786 q12,14 24,0 q12,14 26,0 l-2,30 l-46,0Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M356,782 q14,12 24,-2 q14,10 26,-4 l14,26 l-42,18Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<!-- red Mary Janes -->
<path d="M228,816 Q220,848 258,852 L312,850 Q328,848 320,828 Q310,810 284,814 L256,806 Q234,802 228,816Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M366,818 Q386,842 420,830 L448,812 Q458,796 436,788 Q410,782 392,798 L366,796 Q352,804 366,818Z" fill="#D7261E" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M248,820 h58 M388,802 l34,-8" stroke="{INK}" stroke-width="5"/><circle cx="278" cy="820" r="6" fill="#FFC93C" stroke="{INK}" stroke-width="3"/>
<!-- pink frill dress: layered scallop skirt -->
<path d="M240,440 Q300,424 362,440 L392,504 Q364,522 342,508 L430,648 Q438,692 392,690 Q378,720 340,700 Q322,730 288,706 Q256,730 234,698 Q192,716 182,680 Q140,678 162,634 L256,508 Q232,522 206,500Z" fill="#FF9EC7" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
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
<path d="M232,486 Q182,520 196,574 Q206,612 252,606 L268,562 Q234,556 232,526 Q234,502 260,492Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M366,482 Q430,462 462,408 Q480,376 450,356 L416,384 Q434,404 410,432 Q388,456 350,458Z" fill="{skin}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- HEAD narrow oval -->
<ellipse cx="204" cy="322" rx="20" ry="32" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="398" cy="322" rx="20" ry="32" fill="{skin}" stroke="{INK}" stroke-width="4.5"/>
<path d="M212,286 C210,204 250,160 302,160 C356,160 394,206 392,288 C396,352 366,410 322,428 Q300,436 280,428 C236,410 208,350 212,286Z" fill="{skin}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M356,196 C386,232 394,262 392,288 C396,352 366,410 322,428 Q352,322 356,196Z" fill="#F0A868" opacity=".4"/>
<!-- swept scallop bangs + side locks -->
<path d="M208,320 C200,218 244,152 302,150 C362,152 402,220 396,324 L378,252 Q356,292 330,246 Q306,288 282,242 Q256,288 234,248 Q218,286 208,320Z" fill="{hair}" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>
<path d="M222,300 Q210,420 232,520 Q248,470 244,400 Q242,340 222,300Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M384,300 Q398,420 374,522 Q358,468 362,398 Q364,340 384,300Z" fill="{hair}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M240,206 Q300,176 362,204" fill="none" stroke="#FFF3A0" stroke-width="7" stroke-linecap="round"/>
<!-- BIG red head bow -->
<g fill="#E7263A" stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M292,156 L196,96 Q168,150 198,198 Q246,196 292,172Z"/>
<path d="M314,156 L412,92 Q442,148 410,198 Q360,196 314,172Z"/>
<rect x="284" y="140" width="38" height="42" rx="12"/></g>
<path d="M282,158 Q238,138 210,146 M324,158 Q370,136 398,144" fill="none" stroke="#8E0B1E" stroke-width="4"/>
<!-- thin arched brows, lashed sparkle eyes -->
<path d="M232,300 Q258,284 286,296 M322,296 Q350,282 376,298" fill="none" stroke="#8A5A12" stroke-width="5" stroke-linecap="round"/>
<path d="M234,332 Q258,310 286,330 Q282,360 258,362 Q238,360 234,332Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<path d="M320,330 Q348,310 374,332 Q370,360 346,362 Q324,360 320,330Z" fill="#FFFDF4" stroke="{INK}" stroke-width="4.5"/>
<ellipse cx="260" cy="338" rx="13" ry="17" fill="#2E7FC2"/><ellipse cx="348" cy="338" rx="13" ry="17" fill="#2E7FC2"/>
<circle cx="260" cy="340" r="7" fill="#17120F"/><circle cx="348" cy="340" r="7" fill="#17120F"/>
<circle cx="265" cy="331" r="4.5" fill="#fff"/><circle cx="353" cy="331" r="4.5" fill="#fff"/>
<path d="M230,330 l-16,-10 M238,318 l-12,-14 M378,330 l16,-10 M370,318 l12,-14" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M302,356 q7,7 -2,12" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<!-- rich-girl open laugh -->
<path d="M272,384 Q304,372 336,384 Q332,416 304,420 Q276,416 272,384Z" fill="#7A1F1F" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M278,386 Q304,378 330,386 Q326,396 304,397 Q282,396 278,386Z" fill="#FFFDF4"/>
<path d="M288,410 Q304,400 320,410 Q312,420 304,420 Q294,420 288,410Z" fill="#FF7E93"/>
<ellipse cx="240" cy="378" rx="24" ry="13" fill="#FF9EC7" opacity=".8"/><ellipse cx="368" cy="378" rx="24" ry="13" fill="#FF9EC7" opacity=".8"/>
<!-- fingered hand near mouth (over cheek edge) -->
<g fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M238,402 Q222,428 238,448 Q256,462 276,446 L288,420 Q290,398 268,392 Q250,388 238,402Z"/></g>
<path d="M248,400 q-2,20 4,38 M266,396 q0,20 4,36 M282,404 q-2,16 -6,30" fill="none" stroke="{INK}" stroke-width="3"/>
<g fill="{skin}" stroke="{INK}" stroke-width="3.5"><ellipse cx="246" cy="396" rx="9" ry="15" transform="rotate(-18 246 396)"/><ellipse cx="266" cy="390" rx="9" ry="16"/><ellipse cx="285" cy="396" rx="9" ry="15" transform="rotate(16 285 396)"/></g>
<!-- fingered hand gripping flipped hair -->
<g fill="{skin}" stroke="{INK}" stroke-width="4" stroke-linejoin="round">
<path d="M428,352 Q412,330 432,316 Q454,304 470,324 L476,350 Q472,372 448,372 Q434,370 428,352Z"/></g>
<path d="M438,322 q10,14 10,34 M456,320 q8,14 6,34" fill="none" stroke="{INK}" stroke-width="3"/>
<g fill="{skin}" stroke="{INK}" stroke-width="3.5"><ellipse cx="434" cy="314" rx="9" ry="15" transform="rotate(-20 434 314)"/><ellipse cx="454" cy="308" rx="9" ry="16"/><ellipse cx="472" cy="316" rx="9" ry="14" transform="rotate(20 472 316)"/></g>'''

def card(name, sky, bg, fg):
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
<title>{name} — stage-two peak, pure 2D</title>
{head_defs(*sky)}
{bg}
{fg}
<rect width="600" height="900" fill="url(#grain)" pointer-events="none"/>
<rect x="5" y="5" width="590" height="890" fill="none" stroke="{INK}" stroke-width="7"/>
</svg>'''
    with open(os.path.join(OUT,name),"w") as f: f.write(svg)
    print(name, len(svg))

card("shinchan.svg",("#35B6F2","#CDEFFF"),bg_shinchan(),shinchan())
card("nene.svg",("#3FB9F0","#D8F4FF"),bg_nene(),nene())
card("ai-chan.svg",("#4FC3F7","#FFE9F4"),bg_ai(),ai_chan())
