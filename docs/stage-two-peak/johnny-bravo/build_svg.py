#!/usr/bin/env python3
"""Hand-built peak SVG cards: Johnny Bravo + Mitzi. 600x900. No repo assets."""
import pathlib
OUT = pathlib.Path(__file__).parent
INK = "#16120e"

def svg(body, title):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
<title>{title}</title>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63c7d6"/><stop offset=".62" stop-color="#a8e0d2"/><stop offset="1" stop-color="#f7df9a"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b8aa5"/><stop offset="1" stop-color="#0d5f7d"/></linearGradient>
<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d789"/><stop offset="1" stop-color="#eab95f"/></linearGradient>
<linearGradient id="hairJ" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe45c"/><stop offset=".55" stop-color="#ffd21f"/><stop offset="1" stop-color="#f0a90c"/></linearGradient>
<linearGradient id="skinJ" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffc79a"/><stop offset="1" stop-color="#f49b62"/></linearGradient>
<linearGradient id="jeans" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f8fe0"/><stop offset="1" stop-color="#1d5fae"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a7f86"/><stop offset="1" stop-color="#175e68"/></linearGradient>
<linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f0ea"/><stop offset=".5" stop-color="#7fc9c9"/><stop offset="1" stop-color="#f2cf8b"/></linearGradient>
<linearGradient id="dress" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9b4dca"/><stop offset=".55" stop-color="#6d239e"/><stop offset="1" stop-color="#48106e"/></linearGradient>
<linearGradient id="hairM" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a44a24"/><stop offset=".55" stop-color="#7c2d16"/><stop offset="1" stop-color="#551c0d"/></linearGradient>
<linearGradient id="skinM" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d18a52"/><stop offset="1" stop-color="#a85a2e"/></linearGradient>
<pattern id="grain" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r="1.3" fill="#000" opacity=".10"/><circle cx="17" cy="15" r="1" fill="#fff" opacity=".16"/><circle cx="10" cy="22" r=".9" fill="#000" opacity=".08"/></pattern>
<radialGradient id="sunGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b0" stop-opacity=".85"/><stop offset=".45" stop-color="#ffe873" stop-opacity=".38"/><stop offset="1" stop-color="#ffe873" stop-opacity="0"/></radialGradient>
<radialGradient id="lampGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0" stop-opacity=".8"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient>
<radialGradient id="vign" cx=".5" cy=".42" r=".78"><stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#1a0f05" stop-opacity=".10"/><stop offset="1" stop-color="#1a0f05" stop-opacity=".34"/></radialGradient>
<linearGradient id="warmWash" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf7a" stop-opacity=".34"/><stop offset=".5" stop-color="#ffdf7a" stop-opacity=".08"/><stop offset="1" stop-color="#7a3b12" stop-opacity=".14"/></linearGradient>
<linearGradient id="coolShaft" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f0ea" stop-opacity=".42"/><stop offset="1" stop-color="#c9f0ea" stop-opacity="0"/></linearGradient>
<linearGradient id="floorSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".38"/><stop offset=".35" stop-color="#ffcf8a" stop-opacity=".06"/><stop offset="1" stop-color="#2a1405" stop-opacity=".34"/></linearGradient>
<linearGradient id="dune" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c56a"/><stop offset="1" stop-color="#c98a34"/></linearGradient>
<pattern id="sandTex" width="34" height="26" patternUnits="userSpaceOnUse"><circle cx="5" cy="7" r="1.6" fill="#b97e2e" opacity=".5"/><circle cx="19" cy="16" r="1.2" fill="#fff3cf" opacity=".65"/><path d="M24 5q5 3 10 0M3 21q5 3 10 0" fill="none" stroke="#c98a34" stroke-width="1.6" opacity=".5"/></pattern>
<pattern id="seaTex" width="46" height="24" patternUnits="userSpaceOnUse"><path d="M4 12q10-7 20 0t20 0" fill="none" stroke="#d8fbf4" stroke-width="2.4" opacity=".38"/><circle cx="36" cy="5" r="1.4" fill="#fff" opacity=".5"/></pattern>
<pattern id="wallTex" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M0 0h42M0 21h42M21 0v21M0 21v21M42 21v21" fill="none" stroke="#0f454e" stroke-width="2" opacity=".34"/><circle cx="9" cy="32" r="1.3" fill="#fff" opacity=".12"/></pattern>
<pattern id="woodTex" width="58" height="30" patternUnits="userSpaceOnUse"><path d="M2 9q26-6 54 0M2 21q26 6 54 0" fill="none" stroke="#7a4a21" stroke-width="2" opacity=".38"/></pattern>
<pattern id="halftone" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#000" opacity=".20"/><circle cx="8.5" cy="8.5" r="1.2" fill="#000" opacity=".14"/></pattern>
<pattern id="sequin" width="30" height="34" patternUnits="userSpaceOnUse"><circle cx="7" cy="9" r="2.2" fill="#e9c6ff" opacity=".75"/><circle cx="21" cy="24" r="1.6" fill="#fff" opacity=".65"/><path d="M22 4l1.5 4L27 9.5 23.5 11 22 15 20.5 11 17 9.5 20.5 8Z" fill="#fff" opacity=".5"/></pattern>
<pattern id="grain2" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".9" fill="#2a1a08" opacity=".16"/><circle cx="11" cy="10" r=".8" fill="#fff" opacity=".20"/><path d="M1 13l5-2M9 2l4 3" stroke="#2a1a08" stroke-width=".8" opacity=".12"/></pattern>
<clipPath id="clipTee"><path d="M206 336L94 368L240 590h120L506 368L394 336q-94 28-188 0Z"/></clipPath>
<clipPath id="clipHairJ"><path d="M220 218L226 104q2-34 30-48l18-14 112-6q14 0 14 22l-10 142q-2 24-30 16-58-20-116-4-24 8-24 6Z"/></clipPath>
<clipPath id="clipDress"><path d="M224 336q38-20 76 4 38-24 76-4 12 62-38 112 58 34 60 104 2 96-14 168l-12 72H228l-12-72q-14-72-14-168 2-70 60-104-50-50-38-112Z"/></clipPath>
<clipPath id="clipHairM"><path d="M300 50c-72 0-116 52-118 132-1 44-14 68-6 104 6 30-8 52 4 84l26-26 10 62 28-34 14 58 30-40 12 44 12-44 30 40 14-58 28 34 10-62 26 26c12-32-2-54 4-84 8-36-5-60-6-104-2-80-46-132-118-132Z"/></clipPath>
</defs>
{body}
<rect width="600" height="900" fill="url(#grain)" pointer-events="none"/>
<rect x="7" y="7" width="586" height="886" fill="none" stroke="{INK}" stroke-width="8"/>
</svg>'''

def label(text, sub):
    return f'''<g><rect x="128" y="854" width="344" height="38" rx="10" fill="#141414" stroke="#ffd21f" stroke-width="4"/>
<text x="300" y="881" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="bold" letter-spacing="3" fill="#ffd21f">{text}</text></g>'''

# ---------------- JOHNNY ----------------
johnny_bg = f'''
<rect width="600" height="900" fill="url(#sky)"/>
<!-- sun + rays, top right -->
<g stroke="#f5a623" stroke-width="7" stroke-linecap="round"><path d="M508 28v-14M552 48l12-12M470 52l-13-12M562 92h16M456 96h-16"/></g>
<circle cx="510" cy="92" r="42" fill="#ffd93b" stroke="{INK}" stroke-width="6"/>
<circle cx="510" cy="92" r="30" fill="#ffe873"/>
<!-- clouds -->
<g fill="#fff8e6" stroke="{INK}" stroke-width="5"><path d="M28 108q28-34 62-16q18-26 48-10q30 4 24 28q-4 18-34 18H48q-28-2-20-20Z"/>
<path d="M392 168q22-24 48-10q16-18 38-6q22 6 14 24q-6 14-30 14h-52q-24-4-18-22Z"/></g>
<!-- gulls -->
<g fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"><path d="M150 178q12-12 24 0q12-12 24 0"/><path d="M96 216q9-9 18 0q9-9 18 0"/><path d="M438 238q9-9 18 0q9-9 18 0"/></g>
<!-- palm, left edge framing -->
<path d="M38 640C48 500 44 360 70 210" fill="none" stroke="#7a4a21" stroke-width="26" stroke-linecap="round"/>
<path d="M38 640C48 500 44 360 70 210" fill="none" stroke="{INK}" stroke-width="4" stroke-dasharray="3 34" stroke-linecap="round"/>
<g fill="none" stroke="#1e8a4c" stroke-width="15" stroke-linecap="round">
<path d="M72 208C30 160 -6 150 -34 164"/><path d="M72 208C52 146 22 118 -12 108"/><path d="M72 208C92 146 128 118 168 112"/>
<path d="M72 208C118 176 158 172 190 190"/><path d="M72 208C70 150 86 112 116 88"/></g>
<g fill="none" stroke="{INK}" stroke-width="3" opacity=".45"><path d="M72 208C30 160 -6 150 -34 164"/><path d="M72 208C92 146 128 118 168 112"/><path d="M72 208C118 176 158 172 190 190"/></g>
<circle cx="58" cy="222" r="14" fill="#8a5a2b" stroke="{INK}" stroke-width="5"/><circle cx="86" cy="226" r="12" fill="#a06a33" stroke="{INK}" stroke-width="5"/>
<!-- sea -->
<path d="M0 452H600V632H0Z" fill="url(#sea)"/>
<g fill="none" stroke="#bff3ee" stroke-width="6" stroke-linecap="round" opacity=".9">
<path d="M14 492q26-16 52 0t52 0"/><path d="M430 486q26-16 52 0t52 0"/><path d="M30 548q26-16 52 0t52 0"/>
<path d="M452 556q26-16 52 0t52 0"/><path d="M120 596q26-16 52 0t52 0"/><path d="M386 606q26-16 52 0t52 0"/></g>
<g stroke="{INK}" stroke-width="4"><path d="M14 520h34l-6 26H20Z" fill="#d94f3d"/><path d="M20 520l11-22 11 22Z" fill="#fff"/></g>
<!-- sand -->
<path d="M0 620Q150 596 300 620T600 620V900H0Z" fill="url(#sand)"/>
<path d="M0 620Q150 596 300 620T600 620" fill="none" stroke="#fff3cf" stroke-width="10"/>
<g fill="#d99a3f" opacity=".55"><ellipse cx="90" cy="760" rx="42" ry="8"/><ellipse cx="512" cy="724" rx="48" ry="9"/><ellipse cx="470" cy="812" rx="54" ry="8"/><ellipse cx="120" cy="826" rx="40" ry="7"/></g>
<!-- ARON BEACH sign, left sand, fully visible -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round"><rect x="58" y="700" width="14" height="92" fill="#8a5a2b"/>
<path d="M12 656h142l18 22-18 22H12Z" fill="#f4e3b2"/></g>
<text x="82" y="686" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="18" font-weight="bold" fill="#7a3b12">ARON BEACH</text>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><rect x="118" y="756" width="54" height="44" rx="7" fill="#2a9db8"/><rect x="112" y="744" width="66" height="16" rx="7" fill="#fff"/>
<path d="M126 778h38" stroke="#fff" stroke-width="6"/></g>
<g stroke="{INK}" stroke-width="4"><circle cx="492" cy="748" r="26" fill="#fff"/><path d="M471 731a26 26 0 0 1 42 0l-21 17Z" fill="#e84f6f"/><path d="M471 765a26 26 0 0 0 42 0l-21-17Z" fill="#2a9db8"/></g>
<path d="M452 786l9-16 9 16 17 3-13 12 4 17-16-9-16 9 3-17-13-12Z" fill="#ff9a3d" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<!-- barbell on sand, foreground left -->
<g stroke="{INK}" stroke-width="5"><path d="M24 852h132" stroke="#333" stroke-width="10" stroke-linecap="round"/>
<rect x="28" y="816" width="18" height="66" rx="8" fill="#2b2b33"/><rect x="50" y="826" width="14" height="48" rx="7" fill="#4a4a58"/>
<rect x="116" y="826" width="14" height="48" rx="7" fill="#4a4a58"/><rect x="134" y="816" width="18" height="66" rx="8" fill="#2b2b33"/></g>
<!-- dumbbell, foreground right -->
<g stroke="{INK}" stroke-width="5"><path d="M452 852h104" stroke="#333" stroke-width="11" stroke-linecap="round"/>
<rect x="446" y="820" width="20" height="60" rx="9" fill="#2b2b33"/><rect x="540" y="820" width="20" height="60" rx="9" fill="#2b2b33"/></g>
'''

johnny_body = f'''
<ellipse cx="300" cy="858" rx="150" ry="20" fill="#b97e2e" opacity=".55"/>
<!-- toothpick legs in jeans -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M246 586h40l-4 112-4 110h-24l-6-110Z" fill="url(#jeans)"/>
<path d="M314 586h40l-2 112-6 110h-24l-6-110Z" fill="url(#jeans)"/>
<path d="M272 592l2 106 2 106h8l4-100-2-112Z" fill="#174a86" opacity=".55" stroke="none"/>
<path d="M340 592l0 106-2 106h8l6-100 2-112Z" fill="#174a86" opacity=".55" stroke="none"/>
<!-- cuffs -->
<path d="M252 784h28l-2 26h-24Z" fill="#6db3ec"/><path d="M320 784h28l-2 26h-24Z" fill="#6db3ec"/>
</g>
<g fill="none" stroke="#ffb347" stroke-width="3" stroke-dasharray="7 6"><path d="M258 620l-2 160M326 620l0 160"/></g>
<!-- boots, toes out -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M254 808h26l2 20q24 2 26 16 1 10-14 10H226q-14 0-9-13 5-12 29-15Z" fill="#1c1c22"/>
<path d="M322 808h26l6 14q24 4 26 16 1 10-14 10H308q-13 0-8-13 4-11 22-15Z" fill="#1c1c22"/>
<path d="M218 854h88M300 854h84" stroke="#000" stroke-width="7" stroke-linecap="round"/>
<path d="M240 828q16-6 30 0M330 828q16-6 30 0" fill="none" stroke="#8f9bb3" stroke-width="5" stroke-linecap="round"/>
</g>
<!-- arms behind torso: left flex, right chop -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<!-- left upper arm, huge bicep mass -->
<path d="M168 368C104 342 52 386 54 452c2 58 44 88 86 72l42-52c18-42 18-88-14-104Z" fill="url(#skinJ)"/>
<path d="M78 402c-16 34-10 76 16 98-30-6-42-58-16-98Z" fill="#d97c46" opacity=".7" stroke="none"/>
<!-- left forearm up -->
<path d="M58 530C44 458 50 404 76 376l52 12c10 50 6 104-12 144Z" fill="url(#skinJ)"/>
<path d="M104 404c8 42 6 88-4 122l12 6c16-36 20-86 12-132Z" fill="#d97c46" opacity=".65" stroke="none"/>
<!-- right upper arm -->
<path d="M432 368c64-26 116 18 114 84-2 58-44 88-86 72l-42-52c-18-42-18-88 14-104Z" fill="url(#skinJ)"/>
<path d="M522 402c16 34 10 76-16 98 30-6 42-58 16-98Z" fill="#d97c46" opacity=".7" stroke="none"/>
<!-- right forearm diagonal to chop -->
<path d="M468 500c34-8 62 8 76 40l22 58-42 20-48-62c-14-24-20-48-8-56Z" fill="url(#skinJ)"/>
</g>
<!-- torso: black tee, inverted triangle 390 wide -> 144 waist -->
<path d="M206 336L94 368L240 590h120L506 368L394 336q-94 28-188 0Z"
 fill="#191920" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<!-- cel shadow + pec shelf + stretch folds (inside triangle) -->
<path d="M394 336L506 368L360 590h-44q42-128 52-242Z" fill="#33333f"/>
<path d="M128 388q172 30 344 0" fill="none" stroke="#0a0a0e" stroke-width="5" opacity=".65"/>
<g fill="none" stroke="#55556a" stroke-width="5" stroke-linecap="round">
<path d="M146 444q74 36 146 10M308 454q72 26 146-10"/><path d="M214 492q10 40 6 76M386 492q-10 40-6 76"/>
<path d="M254 500q46 14 92 0"/></g>
<path d="M244 338q56 30 112 0l-10 24q-46 20-92 0Z" fill="#2c2c38" stroke="{INK}" stroke-width="5"/>
<!-- pointed delt caps / rolled sleeves at the triangle corners -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M94 368l84-30 22 36-66 52Z" fill="#23232c"/>
<path d="M506 368l-84-30-22 36 66 52Z" fill="#23232c"/>
<path d="M118 402l66-40M482 402l-66-40" fill="none" stroke="#5a5a70" stroke-width="6"/>
</g>
<!-- belt + buckle + comb in pocket -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
<path d="M238 574h124l2 34H236Z" fill="#3a2415"/>
<rect x="272" y="578" width="56" height="26" rx="6" fill="#ffd21f"/><rect x="288" y="584" width="24" height="14" fill="#3a2415"/>
<path d="M250 576v30M350 576v30" stroke="#ffd21f" stroke-width="5"/>
</g>
<g transform="rotate(18 356 612)" stroke="{INK}" stroke-width="4"><rect x="346" y="584" width="14" height="48" rx="5" fill="#111"/>
<path d="M360 592h14M360 602h14M360 612h14M360 622h14" stroke="#111" stroke-width="5"/></g>
<g fill="none" stroke="{INK}" stroke-width="5"><path d="M248 614q20 16 38 6M352 614q-20 16-38 6"/></g>
<!-- flex fist: knuckle bumps, thumb -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#skinJ)">
<path d="M50 396q-8-30 12-44-2-18 16-22 14-3 22 10 8-14 24-10 14 3 16 18 16-4 24 10 7 13-2 26 8 20-6 34-16 16-46 14-44-2-60-36Z"/>
<path d="M78 340q2 18-4 34M108 338q4 18 0 36M136 348q2 16-4 30" fill="none" stroke-width="4"/>
<path d="M54 384q20 10 42 8" fill="none" stroke-width="4"/>
<path d="M84 452q28 22 62 14" fill="none" stroke="#b85c2e" stroke-width="5"/>
</g>
<!-- karate chop: blade hand, parallel fingers -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#skinJ)">
<path d="M506 592l36-20 24 28-18 26-34 4Z"/>
<path d="M548 618l30 44q6 12-6 16-11 4-19-8l-24-40Z"/>
<path d="M528 630l22 48q4 13-9 15-11 2-17-11l-16-42Z"/>
<path d="M508 636l12 48q2 13-11 13-11 0-15-13l-8-40Z"/>
<path d="M510 600l-28-16q-11-7-4-17 7-9 20-2l26 16Z"/>
</g>
<!-- motion arcs + flex sparkles -->
<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M40 330q-18 42-6 86M566 560q26 30 24 72"/></g>
<g fill="#fff" stroke="{INK}" stroke-width="3"><path d="M36 286l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z"/><path d="M556 452l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/></g>
<!-- neck + traps -->
<path d="M264 298h72l10 44q-46 18-92 0Z" fill="url(#skinJ)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M260 300h80l6 24q-46 16-92 0Z" fill="#d97c46"/>
<!-- ears + square-jaw head -->
<circle cx="228" cy="268" r="16" fill="url(#skinJ)" stroke="{INK}" stroke-width="6"/>
<circle cx="372" cy="268" r="16" fill="url(#skinJ)" stroke="{INK}" stroke-width="6"/>
<path d="M242 196h116l12 92-24 56h-92l-24-56Z" fill="url(#skinJ)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M330 196h28l12 92-24 56h-24q12-74 8-148Z" fill="#e58a52" opacity=".75"/>

<!-- sideburns -->
<path d="M228 198h22l-2 66h-18Z" fill="#f5b80c" stroke="{INK}" stroke-width="5"/>
<path d="M350 198h22l-2 66h-20Z" fill="#f5b80c" stroke="{INK}" stroke-width="5"/>
<!-- pompadour: angular golden wedge, taller than face -->
<path d="M220 218L226 104q2-34 30-48l18-14 112-6q14 0 14 22l-10 142q-2 24-30 16-58-20-116-4-24 8-24 6Z"
 fill="url(#hairJ)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M344 38l42-2q14 0 14 22l-10 142q-2 24-30 16-8-3-18-6 8-86 2-172Z" fill="#e79a06" opacity=".85"/>
<path d="M238 196q30-84 92-132M282 202q26-78 84-124M330 204q20-66 58-104" fill="none" stroke="#b97a06" stroke-width="5" stroke-linecap="round"/>
<path d="M252 84q44-30 96-38-50 14-96 38Z" fill="#fff3a0"/>

<!-- shades with glare -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
<path d="M222 230h156l-10 44q-4 14-22 14h-34q-12 0-16-12l-4-10-4 10q-4 12-16 12h-34q-18 0-22-14Z" fill="#101014"/>
<path d="M252 238l14 0-22 40h-14Z" fill="#fff" opacity=".9" stroke="none"/><path d="M276 238h8l-20 40h-8Z" fill="#fff" opacity=".55" stroke="none"/>
<path d="M330 238l14 0-22 40h-14Z" fill="#fff" opacity=".9" stroke="none"/><path d="M354 238h8l-20 40h-8Z" fill="#fff" opacity=".55" stroke="none"/>
<path d="M222 236l-16-8M378 236l16-8" fill="none" stroke-width="7"/>
</g>
<!-- nose + tooth grin + chin -->
<path d="M304 282l10 22q-8 8-20 4" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M246 306q54 32 108 0l-10 28q-44 18-88 0Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<g stroke="{INK}" stroke-width="3"><path d="M272 318v18M300 322v18M328 318v18"/></g>
<path d="M278 340h44" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
'''
# ---- DEPTH PASS: Johnny MG (between bg and body) ----
johnny_mg = f'''
<!-- BG depth: distant headland, horizon haze, far sailboats -->
<path d="M0 452L0 420Q70 392 150 414Q210 430 250 452Z" fill="#2e7d8c" opacity=".72"/>
<path d="M600 452L600 428Q530 404 462 424Q420 436 396 452Z" fill="#2e7d8c" opacity=".55"/>
<rect x="0" y="430" width="600" height="26" fill="#eafaf2" opacity=".34"/>
<g stroke="{INK}" stroke-width="3" opacity=".85"><path d="M486 438l10-26 10 26Z" fill="#fff"/><path d="M478 440h36l-6 10h-24Z" fill="#d94f3d"/>
<path d="M104 442l7-18 7 18Z" fill="#fff"/><path d="M98 444h26l-4 8h-18Z" fill="#2a5f8a"/></g>
<rect x="0" y="452" width="600" height="180" fill="url(#seaTex)"/>
<!-- sun path sparkle on sea, cloud shadows -->
<g stroke="#fff6b0" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M468 478h52M452 508h76M474 540h48M444 574h82M480 604h42"/></g>
<ellipse cx="120" cy="540" rx="104" ry="20" fill="#083f57" opacity=".22"/>
<ellipse cx="492" cy="596" rx="88" ry="16" fill="#083f57" opacity=".18"/>
<circle cx="510" cy="92" r="118" fill="url(#sunGlow)"/>
<!-- MG props: striped umbrella right-mid, lifeguard chair left-mid, surfboard -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M16 648L40 540M96 648L76 540M30 600h64M24 624h72" fill="none" stroke="#8a5a2b" stroke-width="9"/>
<rect x="26" y="506" width="66" height="16" rx="6" fill="#f4e3b2"/><rect x="26" y="470" width="66" height="14" rx="6" fill="#d94f3d"/>
<path d="M32 522v-38M86 522v-38" stroke="#8a5a2b" stroke-width="8"/>
<path d="M26 536h66l-8 16H34Z" fill="#2a9db8"/>
<ellipse cx="58" cy="654" rx="52" ry="9" fill="#b97e2e" opacity=".5" stroke="none"/></g>
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M560 640C546 560 548 486 570 430c16 52 18 132 6 210Z" fill="#ffd93b"/>
<path d="M568 452c-8 58-8 122 0 182" fill="none" stroke="#e84f6f" stroke-width="10"/>
<path d="M574 470c6 50 6 108 0 158" fill="none" stroke="#2a9db8" stroke-width="7"/></g>
<!-- sand texture + towel MG + footprints + cast shadow bed -->
<path d="M0 620Q150 596 300 620T600 620V900H0Z" fill="url(#sandTex)"/>
<g fill="#c98a34" opacity=".62"><ellipse cx="196" cy="742" rx="10" ry="17" transform="rotate(-18 196 742)"/><ellipse cx="228" cy="776" rx="10" ry="17" transform="rotate(14 228 776)"/><ellipse cx="200" cy="812" rx="10" ry="17" transform="rotate(-16 200 812)"/><ellipse cx="392" cy="748" rx="10" ry="17" transform="rotate(16 392 748)"/><ellipse cx="366" cy="786" rx="10" ry="17" transform="rotate(-14 366 786)"/></g>
<!-- separation halo + long cast shadow (sun top-right -> shadow down-left) -->
<path d="M206 348L82 380l146 222h144L518 380 394 348q-94 26-188 0Z" fill="#083f57" opacity=".16"/>
<path d="M238 596h128l-96 252H150Z" fill="#9a6420" opacity=".30"/>
<ellipse cx="292" cy="860" rx="168" ry="24" fill="#8a5718" opacity=".42"/>
<ellipse cx="300" cy="856" rx="126" ry="17" fill="#6e430e" opacity=".45"/>
'''
# ---- DEPTH PASS: Johnny character overlay (cel / rim / folds / strands / face) ----
johnny_depth = f'''
<g clip-path="url(#clipTee)"><rect x="90" y="330" width="420" height="270" fill="url(#halftone)" opacity=".55"/>
<path d="M94 368l112-32h40q-34 84-30 254h-20Z" fill="#fff" opacity=".07"/>
<path d="M362 342l32-6 112 32L360 590h-30q38-124 32-248Z" fill="#000" opacity=".34"/></g>
<g clip-path="url(#clipHairJ)"><rect x="212" y="34" width="186" height="190" fill="url(#halftone)" opacity=".4"/>
<path d="M220 218l6-114q2-34 30-48l20-14q-34 74-38 172Z" fill="#fff" opacity=".20"/></g>
<!-- hair strands: sweep + slick sides + underside shadow -->
<g fill="none" stroke-linecap="round">
<g stroke="#b97a06" stroke-width="3.5" opacity=".4"><path d="M262 198q28-76 84-120M306 202q24-70 76-112"/></g>
<g stroke="#d98e06" stroke-width="3" opacity=".45"><path d="M234 206q0-54 6-100M378 196q4-66 8-124"/></g>
<g stroke="#fff3a0" stroke-width="5" opacity=".9"><path d="M258 76q42-26 90-34M248 116q34-30 74-44"/></g>
<path d="M222 212q70-22 140-2-70-8-140 2Z" fill="#c47f06" opacity=".8" stroke="none"/>
<!-- rim light: sun side (right) warm, sky side (left) cool -->
<path d="M398 58l-8 142" stroke="#fff6b0" stroke-width="7"/>
<path d="M228 104l-6 112" stroke="#bff3ee" stroke-width="5" opacity=".85"/>
<path d="M488 396L402 528" stroke="#ffe873" stroke-width="6" opacity=".75"/>
<path d="M114 396l84 132" stroke="#7fd4e8" stroke-width="5" opacity=".55"/>
<path d="M540 408c4 30-6 60-26 82" stroke="#fff0c0" stroke-width="5" opacity=".8"/>
<path d="M62 412c-2 28 8 56 26 76" stroke="#bff3ee" stroke-width="4" opacity=".6"/>
<path d="M348 612l-2 92-4 104" stroke="#9fd8ff" stroke-width="5" opacity=".8"/>
<path d="M252 612l2 96 2 100" stroke="#bfe6ff" stroke-width="4" opacity=".55"/>
<!-- face depth: jaw/cheek cel, chin shadow, ear inners, grin shade -->
<path d="M332 196h26l12 92-24 56h-20q12-74 6-148Z" fill="#c96a34" opacity=".45" stroke="none"/>
<path d="M250 332q50 20 100 0l-6 14q-44 12-88 0Z" fill="#c96a34" opacity=".55" stroke="none"/>
<path d="M238 262q8 4 6 14-2 8-10 8M362 262q-8 4-6 14 2 8 10 8" stroke="#a85a2e" stroke-width="4"/>
<path d="M222 230h156" stroke="#8f9bb3" stroke-width="4" opacity=".8"/>
<path d="M300 282l12 24" stroke="#c96a34" stroke-width="5" opacity=".7"/>
<!-- muscle definition: delts, bicep split, forearm tendons -->
<g stroke="#a85a2e" stroke-width="4" opacity=".8"><path d="M104 392q34-22 66-16M496 392q-34-22-66-16"/>
<path d="M76 438q30 26 66 24M524 438q-30 26-66 24"/><path d="M84 470q-8 34-2 62M500 500q22 4 40 22"/>
<path d="M92 520q18-30 20-66M486 540q20 14 34 38"/></g>
<g stroke="#ffd9b0" stroke-width="5" opacity=".85"><path d="M70 386q34-24 76-18M530 386q-34-24-76-18"/><path d="M62 352q22-16 48-12"/><path d="M84 452q10-44 44-66" /></g>
<!-- fist / chop shading -->
<g stroke="#a85a2e" stroke-width="4"><path d="M62 410q34 14 74 6M516 612l26-14M500 640l18 34M526 634l16 36"/></g>
<path d="M48 420q44 26 96 14l-4 20q-52 8-90-16Z" fill="#c96a34" opacity=".45" stroke="none"/>
<!-- tee folds: stretch from pecs, armpit creases, waist bunching -->
<g stroke="#55556a" stroke-width="4" opacity=".9"><path d="M164 424q62 46 122 54M436 424q-62 46-122 54"/>
<path d="M222 478q8 40 4 78M378 478q-8 40-4 78"/><path d="M246 532q54 16 108 0M248 556q52 12 104 0"/>
<path d="M150 444q30 8 50 30M450 444q-30 8-50 30"/></g>
<g stroke="#0a0a0e" stroke-width="5" opacity=".8"><path d="M148 452q72 34 142 8M310 460q70 24 142-8"/><path d="M238 574q62 12 124 0"/></g>
<!-- jeans: fly, creases, knee folds, pocket stitch, cuff shadow -->
<g stroke="#174a86" stroke-width="4"><path d="M300 612v52M254 700h28M320 700h28M254 742h28M320 742h28"/>
<path d="M250 618q18 14 34 6M350 618q-18 14-34 6"/></g>
<g stroke="#ffb347" stroke-width="3" stroke-dasharray="6 5"><path d="M252 622q16 12 30 6M348 622q-16 12-30 6M254 792h26M322 792h26"/></g>
<path d="M252 806h28v8h-28ZM320 806h28v8h-28Z" fill="#174a86" opacity=".6" stroke="none"/>
<g stroke="#dbeafe" stroke-width="4" opacity=".7"><path d="M262 640l-1 70M330 640l0 70"/></g>
<!-- belt holes + boot shine/sole -->
<g fill="#141414"><circle cx="258" cy="591" r="4"/><circle cx="342" cy="591" r="4"/></g>
<g stroke="#aebbd2" stroke-width="5"><path d="M232 838q24-8 48-4M318 838q24-8 48-4"/></g>
<path d="M240 336q60 34 120 0l-8 28q-52 22-104 0Z" fill="#2c2c38" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M254 342L150 372M346 342l104 30" stroke="#0a0a0e" stroke-width="5" opacity=".7"/>
</g>
'''
# ---- DEPTH PASS: Johnny FG (in front: dune corners, frond, grass, shells, light) ----
johnny_fg = f'''
<path d="M0 900V856Q56 838 108 862Q64 878 58 900Z" fill="url(#dune)" stroke="{INK}" stroke-width="5"/>
<path d="M600 900V848Q540 830 492 856Q548 874 556 900Z" fill="url(#dune)" stroke="{INK}" stroke-width="5"/>
<path d="M0 900V856Q56 838 108 862Q64 878 58 900Z" fill="url(#sandTex)"/>
<path d="M600 900V848Q540 830 492 856Q548 874 556 900Z" fill="url(#sandTex)"/>
<g fill="none" stroke="#1e8a4c" stroke-width="6" stroke-linecap="round" opacity=".85"><path d="M18 878q-4-24-16-38M32 880q2-26-6-42M46 882q8-22 2-40"/>
<path d="M584 872q4-24 16-38M570 876q-2-26 6-42M556 878q-8-22-2-40"/></g>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M66 884q16-18 34 0-6 14-17 14t-17-14Z" fill="#fff3cf"/><path d="M74 884q9-10 18 0M83 872v22" fill="none" stroke="#e84f6f"/>
<circle cx="500" cy="878" r="11" fill="#f2a7bb"/><path d="M492 872q8 6 16 0" fill="none"/></g>
<!-- foreground palm fronds top corners, darker = nearest layer -->
<g fill="none" stroke="#145c33" stroke-width="17" stroke-linecap="round"><path d="M-8 26Q70 6 138 40"/><path d="M-8 66Q54 34 116 44"/>
<path d="M608 18Q536 2 478 34"/></g>
<g fill="none" stroke="{INK}" stroke-width="3" opacity=".5"><path d="M-8 26Q70 6 138 40M608 18Q536 2 478 34"/></g>
<rect width="600" height="900" fill="url(#warmWash)"/>
<rect width="600" height="900" fill="url(#vign)"/>
<rect width="600" height="900" fill="url(#grain2)"/>
'''
johnny = svg(johnny_bg + johnny_mg + johnny_body + johnny_depth + johnny_fg + label("JOHNNY BRAVO", "FLEX  •  CHOP  •  HEY BABY"), "Johnny Bravo")

# ---------------- MITZI ----------------
mitzi_bg = f'''
<rect width="600" height="900" fill="url(#wall)"/>
<!-- wall panels / stripes -->
<g opacity=".35"><rect x="0" y="120" width="600" height="18" fill="#f2cf8b"/><rect x="0" y="640" width="600" height="14" fill="#f2cf8b"/></g>
<g fill="none" stroke="#0f454e" stroke-width="5"><path d="M70 0v660M530 0v660"/></g>
<!-- arched gym mirror centre -->
<path d="M128 660V250q0-150 172-150t172 150v410Z" fill="url(#mirror)" stroke="#f2b33d" stroke-width="14"/>
<path d="M128 660V250q0-150 172-150t172 150v410" fill="none" stroke="{INK}" stroke-width="6"/>
<g fill="#fff" opacity=".35"><path d="M190 620L330 180h44L234 620Z"/><path d="M268 620L408 180h24L292 620Z"/></g>
<!-- reflected palm + sea in mirror -->
<g opacity=".5"><path d="M400 640c4-90 0-170 18-250" fill="none" stroke="#7a4a21" stroke-width="14"/>
<g fill="none" stroke="#1e8a4c" stroke-width="10" stroke-linecap="round"><path d="M418 390q-44-34-78-26M418 390q44-34 76-22M418 390q-6-48 20-74"/></g>
<path d="M150 560q40-18 80 0t80 0t80 0" fill="none" stroke="#0d7d9b" stroke-width="8"/></g>
<!-- window right: sea + palm outside -->
<g stroke="{INK}" stroke-width="6"><rect x="492" y="150" width="88" height="210" rx="10" fill="#a8e0d2"/>
<path d="M492 272h88v88h-88Z" fill="#1b8aa5"/><path d="M492 272q22-12 44 0t44 0" fill="none" stroke="#fff" stroke-width="5"/>
<circle cx="552" cy="192" r="20" fill="#ffd93b"/><path d="M536 150v210M492 255h88" fill="none"/></g>
<!-- flex poster left -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round"><rect x="24" y="158" width="86" height="122" rx="8" fill="#f7df9a"/>
<circle cx="67" cy="196" r="17" fill="#ffd21f"/><path d="M38 252q6-34 29-34t29 34Z" fill="#191920"/>
<path d="M44 226q-14-20-4-34M90 226q14-20 4-34" fill="none" stroke="#f49b62" stroke-width="11" stroke-linecap="round"/></g>
<text x="67" y="272" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="15" font-weight="bold" fill="#7a3b12">FLEX!</text>
<!-- gym sign -->
<g stroke="{INK}" stroke-width="5"><rect x="178" y="26" width="244" height="42" rx="10" fill="#141414"/></g>
<text x="300" y="55" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="21" font-weight="bold" letter-spacing="2" fill="#ffd21f">ARON CITY GYM</text>
<!-- hanging lamps -->
<g stroke="{INK}" stroke-width="5"><path d="M84 0v66M516 0v66" stroke-width="6"/>
<path d="M48 102q36-42 72 0Z" fill="#e84f6f"/><path d="M480 102q36-42 72 0Z" fill="#e84f6f"/>
<circle cx="84" cy="108" r="11" fill="#ffe873"/><circle cx="516" cy="108" r="11" fill="#ffe873"/></g>
<!-- floor -->
<path d="M0 660H600V900H0Z" fill="#b5763a"/>
<g stroke="#7a4a21" stroke-width="5"><path d="M0 706h600M0 756h600M0 812h600M90 660L40 900M230 660L210 900M380 660l20 240M510 660l60 240"/></g>
<ellipse cx="300" cy="842" rx="190" ry="34" fill="#5b2a86" stroke="{INK}" stroke-width="6"/>
<ellipse cx="300" cy="838" rx="160" ry="24" fill="#7a3fb0"/>
<!-- dumbbell rack left -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M22 742l18-92M122 742l-18-92M30 690h84M38 650h68" fill="none" stroke="#2b2b33" stroke-width="9"/>
<g fill="#2b2b33"><rect x="30" y="622" width="18" height="42" rx="7"/><rect x="92" y="622" width="18" height="42" rx="7"/>
<rect x="28" y="668" width="20" height="46" rx="7"/><rect x="96" y="668" width="20" height="46" rx="7"/>
<rect x="26" y="714" width="22" height="48" rx="7"/><rect x="98" y="714" width="22" height="48" rx="7"/></g>
<path d="M48 643h44M48 691h48M48 738h50" stroke="#777" stroke-width="8"/></g>
<!-- barbell rack + kettlebell right -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<path d="M486 756V612M566 756V612M470 612h112" fill="none" stroke="#2b2b33" stroke-width="10"/>
<rect x="462" y="574" width="22" height="78" rx="9" fill="#2b2b33"/><rect x="568" y="574" width="22" height="78" rx="9" fill="#2b2b33"/>
<circle cx="526" cy="816" r="34" fill="#e84f6f"/><path d="M502 796q24-34 48 0" fill="none" stroke-width="11"/>
<circle cx="512" cy="802" r="7" fill="#fff" opacity=".8"/></g>
<!-- bench, towel, bottle, gym bag -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round"><rect x="30" y="792" width="118" height="20" rx="8" fill="#2b2b33"/>
<path d="M48 812v34M130 812v34" stroke-width="8"/><path d="M62 792h60l-4 26H66Z" fill="#fff"/>
<path d="M66 806h48" stroke="#2a9db8" stroke-width="7"/>
<rect x="452" y="796" width="24" height="52" rx="9" fill="#2a9db8"/><rect x="459" y="782" width="10" height="16" fill="#ffd21f"/></g>
'''

mitzi_body = f'''
<ellipse cx="300" cy="856" rx="128" ry="17" fill="#3d1a5e" opacity=".6"/>
<!-- back hair mass -->
<path d="M300 50c-72 0-116 52-118 132-1 44-14 68-6 104 6 30-8 52 4 84l26-26 10 62 28-34 14 58 30-40 12 44 12-44 30 40 14-58 28 34 10-62 26 26c12-32-2-54 4-84 8-36-5-60-6-104-2-80-46-132-118-132Z"
 fill="url(#hairM)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<g fill="none" stroke="#3d1408" stroke-width="5" stroke-linecap="round" opacity=".8">
<path d="M208 150c-10 92 0 184-12 268M392 150c10 92 0 184 12 268M236 112c-18 84-12 178-22 262M364 112c18 84 12 178 22 262"/></g>
<!-- arms: left hair-toss raised, right hand-on-hip -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M238 344C196 330 160 306 146 268l34-20c20 30 48 52 78 64Z" fill="url(#skinM)"/>
<path d="M146 272C128 236 122 204 132 176l38 8c-2 34 4 64 16 90Z" fill="url(#skinM)"/>
<path d="M360 342c48 10 90 46 112 96l-38 22c-22-38-50-68-86-86Z" fill="url(#skinM)"/>
<path d="M472 438c-14 44-44 78-88 98l-22-38c34-18 58-44 72-80Z" fill="url(#skinM)"/>
</g>
<!-- opera gloves over forearms -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#dress)">
<path d="M132 224c-4-18-4-34 0-48l38 8c-2 20 0 40 6 58Z"/>
<path d="M464 452c-14 34-38 60-72 78l-30-32c34-18 58-44 72-80Z"/>
</g>
<!-- neck / chest -->
<path d="M272 252h56l10 76q-38 20-76 0Z" fill="url(#skinM)" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M272 252h56l4 30q-32 14-64 0Z" fill="#8a4a26"/>
<!-- dress: strapless, hourglass, long, slit -->
<path d="M224 336q38-20 76 4 38-24 76-4 12 62-38 112 58 34 60 104 2 96-14 168l-12 72H228l-12-72q-14-72-14-168 2-70 60-104-50-50-38-112Z"
 fill="url(#dress)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M330 322q26 2 46 14 12 62-38 112 58 34 60 104 2 96-14 168l-12 72h-28q16-238-14-470Z" fill="#3d0a5c" opacity=".65"/>
<!-- sweetheart neckline + bust cel -->
<path d="M224 338q38 32 76 4 38 28 76-4-6 30-36 42-40 14-80 0-30-12-36-42Z" fill="#b06ad8" stroke="{INK}" stroke-width="5"/>
<path d="M260 442q40 16 80 0l4 30q-44 14-88 0Z" fill="#2e0747" opacity=".85"/>
<g fill="none" stroke="#2e0747" stroke-width="5" stroke-linecap="round">
<path d="M238 392q30 28 62 8M362 392q-30 28-62 8"/>
<path d="M244 516q-14 124-8 264M296 524q-4 128 2 266M356 516q16 88 14 168"/>
<path d="M258 456q42 16 84 0"/></g>
<g fill="#e9c6ff"><circle cx="252" cy="560" r="4"/><circle cx="300" cy="620" r="4"/><circle cx="258" cy="690" r="4"/><circle cx="330" cy="540" r="4"/><circle cx="282" cy="760" r="4"/></g>
<!-- waist gem (zirconium nod) -->
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M300 448l22 20-22 28-22-28Z" fill="#bff3ee"/><path d="M278 468h44M300 448v48" fill="none"/></g>
<!-- slit leg + heel (viewer right) -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M330 584c22 4 40 28 46 64l-18 150h-26l-12-134c-4-42 0-72 10-80Z" fill="url(#skinM)"/>
<path d="M330 584c22 4 40 28 46 64l-4 42-36-6-14-20c-4-42 0-72 10-80Z" fill="#8a4a26" opacity=".55" stroke="none"/>
<path d="M330 796h30l34 24q10 10-4 16h-66q-12-2-6-14l12-16Z" fill="#48106e"/>
<path d="M336 828l-4 24h12l8-20Z" fill="#2e0747"/>
</g>
<path d="M324 578q38 26 46 90" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<!-- other heel peeking under hem -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round"><path d="M232 800h30l26 24q8 10-6 14h-56q-12-2-6-14Z" fill="#48106e"/>
<path d="M236 828l-6 22h14l8-18Z" fill="#2e0747"/></g>
<!-- hands, fingered: toss hand open, hip hand spread -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round" fill="url(#dress)">
<path d="M126 186q-14-24 0-38 12-10 26 2l16 24Z"/>
<path d="M134 150l-12-28q-3-12 9-13 10-1 15 12l8 26Z"/>
<path d="M152 146l0-32q3-12 14-8 9 4 8 18l-6 28Z"/>
<path d="M168 154l16-24q8-9 16-2 7 7 0 18l-18 22Z"/>
<path d="M384 500q26-6 38 10 10 16-6 30l-30 16q-20 8-28-8-6-18 8-32Z"/>
<path d="M396 552l-6 28q-2 11 9 12 10 1 13-12l4-24Z"/>
<path d="M416 544l4 27q3 11 13 8 10-3 7-16l-6-23Z"/>
<path d="M376 556l-14 23q-5 10 6 13 10 2 16-9l10-22Z"/>
</g>
<!-- head, tilted sassy -->
<path d="M300 104c-42 0-66 30-65 74 1 34 14 62 36 84l29 28 29-28c22-22 35-50 36-84 1-44-23-74-65-74Z"
 fill="url(#skinM)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M338 118c17 15 27 38 27 60-1 34-14 62-36 84l-27 26q26-84 36-170Z" fill="#8a4a26" opacity=".6"/>
<circle cx="368" cy="206" r="13" fill="url(#skinM)" stroke="{INK}" stroke-width="5"/>
<circle cx="372" cy="232" r="11" fill="none" stroke="#ffd21f" stroke-width="6"/>
<!-- front hair sweep covering her right eye (viewer left) -->
<path d="M368 78c-56-26-124-12-150 40-20 40-16 96 6 148l14-52q6 30 22 44-8-62 22-104 28-38 74-44Z"
 fill="url(#hairM)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M238 252q-6-66 30-108M262 248q0-58 34-96" fill="none" stroke="#3d1408" stroke-width="5" stroke-linecap="round"/>
<path d="M232 140q44-44 104-46" fill="none" stroke="#e08a4c" stroke-width="6" stroke-linecap="round"/>
<!-- tossed strand to raised hand -->
<path d="M222 142C186 112 150 108 124 130c30 0 58 12 80 34Z" fill="url(#hairM)" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M96 120q34-28 78-22M88 160q30-20 66-16"/></g>
<!-- visible eye: eye-roll up, heavy lashes, shadow, arched brow -->
<path d="M304 160q26-20 54-8" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>
<path d="M306 194q24-24 52-4-8 22-28 24-18 1-24-20Z" fill="#fff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="340" cy="188" r="10" fill="#2a1408"/><circle cx="343" cy="184" r="3" fill="#fff"/>
<path d="M306 192q26-26 54-6l-8-16q-26-12-46 6Z" fill="#9b4dca" opacity=".85"/>
<path d="M304 190q28-26 58-6l14-8" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M354 180l18-12M344 174l14-16M330 172l7-18"/></g>
<!-- lash tips peeking under hair, covered eye -->
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M248 212l-12 8M258 220l-8 12"/></g>
<!-- nose, pink smirk, beauty mark, blush -->
<path d="M318 204l8 22q-6 7-16 4" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<path d="M278 254q24-16 50-10-4 18-26 20-18 1-24-10Z" fill="#f25c8a" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M278 254q26 6 50-10" fill="none" stroke="{INK}" stroke-width="4"/>
<circle cx="344" cy="240" r="4" fill="{INK}"/>
<ellipse cx="272" cy="232" rx="14" ry="8" fill="#e86a7a" opacity=".55"/>
<!-- necklace gem -->
<path d="M268 286q32 26 64 0" fill="none" stroke="#ffd21f" stroke-width="5"/>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M300 304l16 16-16 20-16-20Z" fill="#bff3ee"/></g>
<g fill="#fff" stroke="{INK}" stroke-width="3"><path d="M452 300l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z"/></g>
'''
# ---- DEPTH PASS: Mitzi MG (between bg and body) ----
mitzi_mg = f'''
<!-- BG depth: wall texture, wainscot, ceiling beams, mirror inner shadow/reflection -->
<rect x="0" y="0" width="600" height="660" fill="url(#wallTex)"/>
<rect x="0" y="596" width="600" height="64" fill="#0f454e" opacity=".55"/>
<path d="M0 596h600" stroke="#f2cf8b" stroke-width="6"/>
<g fill="#123f47"><rect x="0" y="0" width="600" height="20"/><rect x="120" y="0" width="18" height="96"/><rect x="462" y="0" width="18" height="96"/></g>
<path d="M140 660V258q0-138 160-138t160 138v402" fill="none" stroke="#0f454e" stroke-width="16" opacity=".28"/>
<g opacity=".34"><path d="M168 640L318 170h34L202 640Z" fill="#fff"/><path d="M386 640L470 300h22L420 640Z" fill="#fff"/></g>
<!-- reflected window + reflected dumbbell silhouettes in mirror -->
<g opacity=".4" stroke="{INK}" stroke-width="4"><rect x="176" y="300" width="62" height="104" fill="#a8e0d2"/><path d="M176 356h62M207 300v104" fill="none"/>
<g fill="#175e68"><rect x="398" y="520" width="16" height="42" rx="6"/><rect x="442" y="520" width="16" height="42" rx="6"/><rect x="414" y="536" width="28" height="9"/></g></g>
<!-- wall clock + extra poster detail + punching bag MG right -->
<g stroke="{INK}" stroke-width="5"><circle cx="548" cy="430" r="30" fill="#fff8e6"/><circle cx="548" cy="430" r="4" fill="{INK}"/>
<path d="M548 430v-20M548 430l14 8" fill="none" stroke-linecap="round"/>
<g stroke-width="3"><path d="M548 406v6M548 448v6M524 430h6M566 430h6"/></g></g>
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round"><path d="M556 120v54" stroke-width="7"/>
<path d="M528 174h56l8 150q2 34-36 34t-36-34Z" fill="#b03a4a"/>
<path d="M528 214h60M524 292h66" stroke="#7c2233" stroke-width="8"/><path d="M540 186q-8 72 0 150" fill="none" stroke="#e88a97" stroke-width="8"/></g>
<!-- lamp light cones + glows, cool window shaft -->
<circle cx="84" cy="110" r="86" fill="url(#lampGlow)"/><circle cx="516" cy="110" r="86" fill="url(#lampGlow)"/>
<path d="M50 108h68L168 470H0Z" fill="#ffe873" opacity=".13"/>
<path d="M482 108h68l50 362H432Z" fill="#ffe873" opacity=".13"/>
<path d="M492 150h88L470 660H330Z" fill="url(#coolShaft)"/>
<!-- floor texture/sheen, board shadows, mat border texture -->
<rect x="0" y="660" width="600" height="240" fill="url(#woodTex)"/>
<rect x="0" y="660" width="600" height="240" fill="url(#floorSheen)"/>
<g stroke="#fff0c0" stroke-width="7" stroke-linecap="round" opacity=".30"><path d="M120 724h120M360 724h130M90 782h150M380 782h140"/></g>
<ellipse cx="300" cy="842" rx="190" ry="34" fill="none" stroke="#e9c6ff" stroke-width="4" stroke-dasharray="10 8" opacity=".7"/>
<!-- MG props: plate stack left, step platform, plant, rack cast shadows -->
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round">
<ellipse cx="72" cy="760" rx="58" ry="10" fill="#2a1405" opacity=".35" stroke="none"/>
<ellipse cx="526" cy="770" rx="62" ry="10" fill="#2a1405" opacity=".35" stroke="none"/>
<circle cx="56" cy="716" r="34" fill="#2b2b33"/><circle cx="56" cy="716" r="13" fill="#777"/><circle cx="56" cy="716" r="6" fill="#e8e8e8"/>
<circle cx="104" cy="728" r="26" fill="#3d3d4a"/><circle cx="104" cy="728" r="10" fill="#888"/>
<path d="M430 724h104l12 26H418Z" fill="#2a9db8"/><path d="M418 750h128v14H418Z" fill="#175e68"/>
<path d="M28 470h58l-8 52H36Z" fill="#b5763a"/><path d="M28 470h58" stroke-width="7"/><rect x="14" y="522" width="86" height="10" rx="4" fill="#7a4a21"/><path d="M26 532l-6 20M88 532l6 20" fill="none" stroke="#7a4a21" stroke-width="6"/></g>
<g fill="none" stroke="#1e8a4c" stroke-width="10" stroke-linecap="round"><path d="M57 470q-30-44-52-52M57 470q-4-54 14-78M57 470q28-40 54-44M57 470q-24-30-46-30"/></g>
<!-- separation halo + cast shadow on mat/floor (lamps above -> pool shadow) -->
<path d="M300 58c-72 0-116 52-118 132-1 44-14 68-6 104 6 30-8 52 4 84l26-26 10 62 28-34 14 58 30-40 12 44 12-44 30 40 14-58 28 34 10-62 26 26c12-32-2-54 4-84 8-36-5-60-6-104-2-80-46-132-118-132Z" fill="#0b2e35" opacity=".20" transform="translate(14 12)"/>
<path d="M224 336q38-20 76 4 38-24 76-4 12 62-38 112 58 34 60 104 2 96-14 168l-12 72H228l-12-72q-14-72-14-168 2-70 60-104-50-50-38-112Z" fill="#0b2e35" opacity=".18" transform="translate(14 10)"/>
<ellipse cx="306" cy="858" rx="150" ry="22" fill="#24083f" opacity=".55"/>
<ellipse cx="300" cy="854" rx="112" ry="15" fill="#18042c" opacity=".6"/>
'''
# ---- DEPTH PASS: Mitzi character overlay ----
mitzi_depth = f'''
<g clip-path="url(#clipHairM)"><rect x="172" y="46" width="256" height="400" fill="url(#halftone)" opacity=".38"/>
<path d="M182 182c2-80 46-132 118-132h24q-62 34-82 116-18 76-6 180l-20 60-10-62-26 26c-12-32 2-54-4-84-8-36 5-60 6-104Z" fill="#fff" opacity=".10"/>
<path d="M366 66c32 24 50 64 52 116 1 44 14 68 6 104-6 30 8 52-4 84l-26-26-10 62-28-34q22-156 10-306Z" fill="#000" opacity=".30"/></g>
<g clip-path="url(#clipDress)"><rect x="208" y="316" width="188" height="480" fill="url(#sequin)" opacity=".34"/>
<rect x="208" y="316" width="188" height="480" fill="url(#halftone)" opacity=".42"/>
<path d="M202 552q2-70 60-104-50-50-38-112l26-10q-8 70 28 118-42 40-40 108 0 96 2 168l-12 72h-14l-12-72q-14-72-14-168Z" fill="#fff" opacity=".10"/>
<path d="M350 328q14 2 26 8 12 62-38 112 58 34 60 104 2 96-14 168l-12 72h-12q14-232 2-464Z" fill="#000" opacity=".34"/>
<path d="M220 736q80 24 160 0l-8 56H228Z" fill="#000" opacity=".30"/></g>
<!-- hair strands: flowing highlight/shadow, toss strand, front sweep -->
<g fill="none" stroke-linecap="round">
<g stroke="#3d1408" stroke-width="4" opacity=".7"><path d="M214 150c-10 92-2 188-14 276M402 150c10 92 2 188 14 276"/>
<path d="M244 248q-4-62 32-102M222 150C192 124 158 118 132 132"/></g>
<g stroke="#e08a4c" stroke-width="5" opacity=".75"><path d="M228 140c-10 82-6 170-16 252M394 140c10 82 6 170 16 252"/>
<path d="M262 88q38-16 76 0M240 150q20-46 56-70"/></g>
<g stroke="#f2b07a" stroke-width="4" opacity=".6"><path d="M206 230c-2 62 0 124-6 184M406 230c2 62 0 124 6 184"/></g>
<!-- rim light: warm lamp right, cool mirror left -->
<path d="M414 150c10 52 4 96 12 140 5 30-6 52 0 84" stroke="#ffcf8a" stroke-width="6"/>
<path d="M196 170c-8 44-4 84-10 122" stroke="#bff3ee" stroke-width="4" opacity=".55"/>
<path d="M378 344q10 56-32 100M398 500q6 80-4 170" stroke="#e9c6ff" stroke-width="6" opacity=".85"/>
<path d="M368 640q6 44 2 92" stroke="#ffcf8a" stroke-width="4" opacity=".55"/>
<!-- face depth: cheek/jaw cel, lid crease, brow strands, lip light -->
<path d="M338 118c17 15 27 38 27 60-1 34-14 62-36 84l-27 26q26-84 36-170Z" fill="#7c3f1c" opacity=".42" stroke="none"/>
<path d="M286 268q14 8 28 0l-4 14q-10 4-20 0Z" fill="#7c3f1c" opacity=".5" stroke="none"/>
<ellipse cx="272" cy="232" rx="16" ry="9" fill="#e86a7a" opacity=".18" stroke="none"/>
<g stroke="#2a1408" stroke-width="3"><path d="M308 158q22-14 46-6M312 152q20-12 40-6"/></g>
<path d="M310 182q22-16 46-4" stroke="#7c2d5e" stroke-width="4"/>
<path d="M288 250q14-8 28-6" stroke="#ffd0de" stroke-width="4"/>
<path d="M318 204l9 24" stroke="#7c3f1c" stroke-width="4" opacity=".7"/>
<!-- skin cel: shoulder/arm undersides, collarbone, glove folds -->
<g stroke="#7c3f1c" stroke-width="4" opacity=".85"><path d="M150 262q28 34 66 50M456 446q-20 42-58 70"/>
<path d="M256 322q20 12 44 12t44-12M246 356q18 10 36 8M354 356q-18 10-36 8"/>
<path d="M140 232q16 6 34 4M442 478q18-16 28-36M398 524q16 8 32 2"/></g>
<g stroke="#f2b07a" stroke-width="5" opacity=".7"><path d="M232 338q-26-10-48-32M368 340q34 10 62 40"/></g>
<g stroke="#2e0747" stroke-width="4"><path d="M134 246q20 8 40 4M424 506q20-18 34-44"/></g>
<!-- dress folds: bust, waist cinch, skirt drape, slit edge, hem -->
<g stroke="#2e0747" stroke-width="4" opacity=".9"><path d="M234 384q32 30 66 10M366 384q-32 30-66 10"/>
<path d="M262 440q38 14 76 0M258 468q42 12 84 0"/>
<path d="M232 524q-16 120-10 248M334 528q12 88 6 164"/>
<path d="M216 700q84 22 168 0"/></g>
<g stroke="#c98af0" stroke-width="4" opacity=".6"><path d="M258 528q-14 116-8 244M354 528q12 76 8 160"/>
<path d="M228 350q36 28 72 4M300 354q36 24 72-4"/></g>
<path d="M326 594q32 24 40 72" stroke="#e9c6ff" stroke-width="4" opacity=".7"/>
<!-- leg cel + knee/ankle, heel shine -->
<path d="M354 616q18 18 20 54l-14 128h-14l8-182Z" fill="#7c3f1c" opacity=".45" stroke="none"/>
<g stroke="#7c3f1c" stroke-width="4"><path d="M338 706q16 8 32 0M336 786q14 6 28 0"/></g>
<g stroke="#e9c6ff" stroke-width="5"><path d="M340 812q22-8 42 2M238 816q20-8 38 2"/></g>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M404 566l20 18-20 26-20-26Z" fill="#bff3ee"/><path d="M384 584h40M404 566v44" fill="none"/></g>
<path d="M404 540l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#fff" stroke="{INK}" stroke-width="3"/>
</g>
'''
# ---- DEPTH PASS: Mitzi FG ----
mitzi_fg = f'''
<!-- foreground cropped dumbbell bottom-left + plate bottom-right = nearest layer -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
<path d="M-10 872h150" stroke="#22222a" stroke-width="16" stroke-linecap="round"/>
<rect x="6" y="826" width="30" height="74" rx="12" fill="#22222a"/><rect x="104" y="834" width="24" height="60" rx="10" fill="#3d3d4a"/>
<path d="M14 840v44M112 846v36" stroke="#8f9bb3" stroke-width="5"/>
<circle cx="588" cy="862" r="52" fill="#22222a"/><circle cx="588" cy="862" r="20" fill="#55556a"/><circle cx="588" cy="862" r="8" fill="#d8d8e2"/>
<path d="M552 830a52 52 0 0 1 44-18" fill="none" stroke="#8f9bb3" stroke-width="6"/></g>
<!-- doorway edge vignette sides -->
<path d="M0 0h26V900H0Z" fill="#081f24" opacity=".5"/><path d="M574 0h26v900h-26Z" fill="#081f24" opacity=".5"/>
<rect width="600" height="900" fill="url(#warmWash)" opacity=".55"/>
<rect width="600" height="900" fill="url(#vign)"/>
<rect width="600" height="900" fill="url(#grain2)"/>
'''
mitzi = svg(mitzi_bg + mitzi_mg + mitzi_body + mitzi_depth + mitzi_fg + label("MITZI", "EYE-ROLL  •  HAIR TOSS  •  HMPH"), "Mitzi")

(OUT / "johnny-bravo.svg").write_text(johnny)
(OUT / "mitzi.svg").write_text(mitzi)
print("wrote", OUT / "johnny-bravo.svg", len(johnny))
print("wrote", OUT / "mitzi.svg", len(mitzi))
