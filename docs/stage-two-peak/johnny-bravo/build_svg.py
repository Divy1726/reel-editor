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
<clipPath id="clipTee"><path d="M215 330L118 352C96 358 92 380 104 402C132 448 196 528 232 578Q300 592 368 578C404 528 468 448 496 402C508 380 504 358 482 352L385 330Q300 356 215 330Z"/></clipPath>
<clipPath id="clipHairJ"><path d="M228 222L234 118Q236 78 272 62L352 48Q382 46 384 78L376 214Q374 234 352 228Q300 210 250 226Q230 232 228 222Z"/></clipPath>
<clipPath id="clipDress"><path d="M232 332Q266 314 300 336Q334 314 368 332C376 378 358 420 334 450C378 474 398 516 394 584L382 792L218 792L206 584C202 516 222 474 266 450C242 420 224 378 232 332Z"/></clipPath>
<clipPath id="clipHairM"><path d="M300 52C238 52 202 96 200 160C198 220 188 300 196 380L214 350L228 410L246 366L262 420L282 378L300 426L318 378L338 420L354 366L372 410L386 350L404 380C412 300 402 220 400 160C398 96 362 52 300 52Z"/></clipPath>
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
<!-- toothpick legs: hip 104 wide under 392 shoulders = 3.8x, taper to ankle -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M250 584h42l-5 118-4 106h-27l-8-106Z" fill="url(#jeans)"/>
<path d="M308 584h42l-2 118-8 106h-27l-7-106Z" fill="url(#jeans)"/>
<path d="M278 590l3 112 2 102h-9l-6-102-2-112Z" fill="#174a86" opacity=".55" stroke="none"/>
<path d="M336 590l0 112-4 102h-9l-7-102-3-112Z" fill="#174a86" opacity=".55" stroke="none"/>
<path d="M254 782h30l-1 28h-27Z" fill="#6db3ec"/><path d="M316 782h30l-3 28h-27Z" fill="#6db3ec"/>
</g>
<g fill="none" stroke="#ffb347" stroke-width="3" stroke-dasharray="7 6"><path d="M262 618l-3 158M322 618l1 158"/></g>
<!-- low black boots, toes turned out, sole line -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M256 808h28l2 18q26 2 28 16 1 11-15 11H228q-15 0-9-14 5-12 29-15Z" fill="#1c1c22"/>
<path d="M318 808h28l7 13q25 4 27 17 1 11-15 11H306q-14 0-8-14 5-11 20-15Z" fill="#1c1c22"/>
<path d="M219 853h94M298 853h86" stroke="#000" stroke-width="7" stroke-linecap="round"/>
<path d="M242 828q16-6 30 0M330 828q16-6 30 0" fill="none" stroke="#8f9bb3" stroke-width="5" stroke-linecap="round"/>
</g>
<!-- ARMS behind torso: real joints. LEFT flex: upper arm shoulder->elbow, forearm elbow->wrist UP -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M186 352C150 330 104 336 84 372C66 404 66 448 84 474Q96 492 118 488L176 452C196 420 198 378 186 352Z" fill="url(#skinJ)"/>
<path d="M54 488C42 434 48 392 66 362L116 366C126 408 124 452 110 486Q84 502 54 488Z" fill="url(#skinJ)"/>
<!-- RIGHT arm: upper shoulder->elbow down-out, forearm elbow->wrist diagonal -->
<path d="M428 348C484 336 534 372 542 424C548 466 524 500 490 500L428 456C408 418 408 372 428 348Z" fill="url(#skinJ)"/>
<path d="M484 472C524 486 550 526 560 576L508 602C486 564 472 518 474 488Z" fill="url(#skinJ)"/>
</g>
<!-- bicep peak + tricep + elbow creases (the flex must read as muscle, not tube) -->
<g fill="none" stroke="#a85a2e" stroke-width="5" stroke-linecap="round">
<path d="M84 392Q118 356 170 368"/><path d="M88 452Q124 466 158 446"/>
<path d="M524 428Q496 386 442 382"/><path d="M516 466Q482 478 450 458"/>
<path d="M66 478q20 12 42 6M534 478q-20 12-42 6"/>
<path d="M92 384q-6 44 0 88M500 512q22 22 34 54"/>
</g>
<g fill="none" stroke="#ffd9b0" stroke-width="6" stroke-linecap="round" opacity=".9">
<path d="M92 380Q124 350 168 358"/><path d="M518 408Q488 372 444 368"/></g>
<!-- TORSO: inverted triangle, concave lat taper, chest shelf -->
<path d="M215 330L118 352C96 358 92 380 104 402C140 462 190 530 228 578Q300 592 372 578C410 530 460 462 496 402C508 380 504 358 482 352L385 330Q300 356 215 330Z"
 fill="#191920" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M368 338l114 14C508 358 512 380 496 402C460 462 410 530 372 578h-34q34-120 30-240Z" fill="#33333f"/>
<!-- pecs: two arcs + centre line + under-pec shadow -->
<g fill="none" stroke-linecap="round">
<path d="M150 420Q216 452 292 430" stroke="#55556a" stroke-width="6"/>
<path d="M308 430Q384 452 450 420" stroke="#55556a" stroke-width="6"/>
<path d="M150 436Q216 468 292 446M308 446Q384 468 450 436" stroke="#0a0a0e" stroke-width="5" opacity=".8"/>
<path d="M300 380v66" stroke="#0a0a0e" stroke-width="5" opacity=".7"/>
<path d="M216 500q10 38 8 72M384 500q-10 38-8 72" stroke="#55556a" stroke-width="5"/>
<path d="M250 516q50 14 100 0M252 548q48 12 96 0" stroke="#55556a" stroke-width="4"/>
</g>
<!-- crew collar, single, sits on neck -->
<path d="M244 330Q300 360 356 330l-8 26Q300 382 252 356Z" fill="#2c2c38" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<!-- short sleeves HIGH on bicep: hem cuts across upper arm, skin emerges below -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M132 348L198 334L206 382L148 406C126 390 120 366 132 348Z" fill="#23232c"/>
<path d="M468 348L402 334L394 382L452 406C474 390 480 366 468 348Z" fill="#23232c"/>
<path d="M148 406L206 382M452 406L394 382" fill="none" stroke="#5a5a70" stroke-width="6"/>
<path d="M154 394L202 374M446 394L398 374" fill="none" stroke="#0a0a0e" stroke-width="4" opacity=".8"/>
</g>
<!-- belt + buckle + comb in back pocket -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
<path d="M240 572h120l2 34H238Z" fill="#3a2415"/>
<rect x="273" y="576" width="54" height="26" rx="6" fill="#ffd21f"/><rect x="288" y="582" width="24" height="14" fill="#3a2415"/>
<path d="M254 574v30M346 574v30" stroke="#ffd21f" stroke-width="5"/>
</g>
<g transform="rotate(18 356 612)" stroke="{INK}" stroke-width="4"><rect x="346" y="584" width="14" height="48" rx="5" fill="#111"/>
<path d="M360 592h14M360 602h14M360 612h14M360 622h14" stroke="#111" stroke-width="5"/></g>
<g fill="none" stroke="{INK}" stroke-width="5"><path d="M252 614q18 14 36 6M348 614q-18 14-36 6"/></g>
<!-- FLEX FIST: 4 knuckles on top, fingers curled, thumb locked across front, wrist inside -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#skinJ)">
<path d="M52 356Q44 326 64 316Q64 294 86 294Q102 294 106 310Q112 292 130 296Q146 300 146 318Q162 316 166 332Q169 348 156 356Q164 376 148 388Q128 400 92 396Q58 392 52 356Z"/>
<path d="M86 296q4 18 0 34M116 302q4 16 0 30M142 316q2 14-4 26" fill="none" stroke-width="4"/>
<path d="M58 348q30 16 64 12l26-6q14-2 12 10-2 14-24 18-44 8-74-12-12-10-4-22Z"/>
<path d="M70 362q28 10 58 6" fill="none" stroke="#a85a2e" stroke-width="4"/>
</g>
<!-- KARATE CHOP: blade hand, fingers TOGETHER as one edge, thumb tucked on near side -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#skinJ)">
<path d="M510 590L556 572L588 632Q596 652 576 658L542 668Q524 672 517 654L500 608Z"/>
<path d="M528 596l34 58M546 588l32 56" fill="none" stroke="#a85a2e" stroke-width="4"/>
<path d="M518 596Q502 606 504 622" fill="none" stroke="#a85a2e" stroke-width="5"/>
<path d="M556 572L588 632" fill="none" stroke="#ffd9b0" stroke-width="6" stroke-linecap="round"/>
</g>
<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M34 300q-16 44-4 90M578 540q24 34 20 78"/></g>
<g fill="#fff" stroke="{INK}" stroke-width="3"><path d="M30 262l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z"/><path d="M560 452l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/></g>
<!-- neck + traps into collar -->
<path d="M266 292h68l10 46Q300 356 256 338Z" fill="url(#skinJ)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M266 292h68l4 22Q300 328 262 314Z" fill="#d97c46"/>
<!-- ears + square jaw, flat chin with cleft -->
<circle cx="234" cy="264" r="15" fill="url(#skinJ)" stroke="{INK}" stroke-width="6"/>
<circle cx="366" cy="264" r="15" fill="url(#skinJ)" stroke="{INK}" stroke-width="6"/>
<path d="M238 196h124l10 84-14 60Q300 356 242 340l-14-60Z" fill="url(#skinJ)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M332 196h30l10 86-18 58q-16 5-32 6 14-74 10-150Z" fill="#e58a52" opacity=".75"/>
<path d="M240 268q8 4 6 14-2 8-10 8M360 268q-8 4-6 14 2 8 10 8" fill="none" stroke="#a85a2e" stroke-width="4"/>
<!-- sideburns tapering to a point, joined to hair -->
<path d="M230 204h20l-3 58-14-8Z" fill="#f5b80c" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M350 204h20l-3 50-14 8Z" fill="#f5b80c" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<!-- POMPADOUR: swept-up wedge, slanted left wall, sloped top, front roll band -->
<path d="M228 222L238 112Q244 72 284 58L356 46Q384 44 385 74L376 214Q374 234 352 228Q300 210 250 226Q230 232 228 222Z"
 fill="url(#hairJ)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M344 52l8-4Q382 46 384 78L376 214Q374 234 352 228q-10-3-20-5 10-84 12-171Z" fill="#e79a06" opacity=".85"/>
<!-- front roll: the Elvis curl band across hairline -->
<path d="M232 204Q266 186 300 196Q334 186 372 200" fill="none" stroke="#b97a06" stroke-width="5" stroke-linecap="round"/>

<!-- sweep strands converging up-back -->
<g fill="none" stroke="#b97a06" stroke-width="5" stroke-linecap="round">
<path d="M252 188Q268 116 318 72"/><path d="M292 182Q304 112 348 70"/><path d="M332 184Q340 120 366 84"/></g>
<g fill="none" stroke="#fff3a0" stroke-width="6" stroke-linecap="round"><path d="M262 92Q306 66 352 60"/><path d="M254 130Q292 100 334 84"/></g>
<!-- SHADES: two angular lenses, bridge notch, temples to ears, single glare slash each -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
<path d="M234 234h64l-7 42Q289 290 274 290h-24q-14 0-16-14Z" fill="#101014"/>
<path d="M302 234h64l-2 42q-2 14-16 14h-24q-15 0-17-14Z" fill="#101014"/>
<path d="M298 242h4M234 242l-14-6M366 242l14-6" fill="none" stroke-width="7"/>
<path d="M252 242h12l-18 38h-12Z" fill="#fff" opacity=".92" stroke="none"/>
<path d="M320 242h12l-18 38h-12Z" fill="#fff" opacity=".92" stroke="none"/>
<path d="M234 234h132" stroke="#8f9bb3" stroke-width="4"/>
</g>
<!-- angular nose + asymmetric tooth grin + chin cleft -->
<path d="M304 284l12 20q-10 9-24 3" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M250 310Q302 338 354 306l-9 27Q300 352 259 335Z" fill="#fff" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<g stroke="{INK}" stroke-width="3"><path d="M276 322v16M302 326v16M328 320v15"/></g>
<path d="M300 344v8" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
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
<g clip-path="url(#clipTee)"><rect x="92" y="328" width="416" height="268" fill="url(#halftone)" opacity=".5"/>
<path d="M368 338l114 14C508 358 512 380 496 402C460 462 410 530 372 578h-34q34-120 30-240Z" fill="#000" opacity=".28"/></g>
<g clip-path="url(#clipHairJ)"><rect x="224" y="44" width="164" height="192" fill="url(#halftone)" opacity=".35"/></g>
<g fill="none" stroke-linecap="round">
<!-- rim: warm sun right, cool sky left -->
<path d="M380 84l-6 126" stroke="#fff6b0" stroke-width="6"/>
<path d="M238 118l-7 100" stroke="#bff3ee" stroke-width="5" opacity=".85"/>
<path d="M528 404q10 34-6 66" stroke="#fff0c0" stroke-width="5" opacity=".8"/>
<path d="M64 404q-6 40 12 70" stroke="#bff3ee" stroke-width="4" opacity=".6"/>
<path d="M556 580l28 48" stroke="#fff0c0" stroke-width="5" opacity=".8"/>
<!-- jeans creases / fly / pocket stitch -->
<g stroke="#174a86" stroke-width="4"><path d="M300 612v50M256 700h26M318 700h26M256 742h26M318 742h26"/></g>
<g stroke="#ffb347" stroke-width="3" stroke-dasharray="6 5"><path d="M252 620q16 12 32 6M348 620q-16 12-32 6M256 790h26M318 790h26"/></g>
<g fill="#141414"><circle cx="262" cy="589" r="4"/><circle cx="338" cy="589" r="4"/></g>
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

# Vibe pass 2026-12-25: pompadour sweep+curl, smirk, flex bicep, 4-finger fist;
# Mitzi hair-over-eye, eye-roll, smirk, stolen diamond grip, hip curve, noir light.
johnny_vibe = f"""
<g stroke-linecap="round" stroke-linejoin="round">
<path d="M222 238 Q208 120 262 66 Q330 22 384 62 Q402 130 390 238 Q348 204 304 212 Q258 204 222 238Z" fill="#f7c948" stroke="{INK}" stroke-width="7"/>
<path d="M262 66 Q300 30 352 44 Q322 58 306 84 Q286 58 262 66Z" fill="#ffd94d" stroke="{INK}" stroke-width="6"/>
<path d="M246 200 Q260 110 316 70 M282 210 Q292 120 344 82 M330 208 Q336 130 372 96" fill="none" stroke="#d99a1f" stroke-width="6"/>
<path d="M238 150 Q300 118 384 140" fill="none" stroke="#ffe89a" stroke-width="8" opacity=".8"/>
<path d="M252 300 h104 q6 34 -22 46 h-60 q-28 -12 -22 -46Z" fill="#f2b183"/>
<path d="M268 318 Q306 338 348 310" fill="none" stroke="{INK}" stroke-width="7"/>
<path d="M348 310 q10 -2 14 -12" fill="none" stroke="{INK}" stroke-width="5"/>
<path d="M286 344 q22 8 42 0" fill="none" stroke="#c97e52" stroke-width="4"/>
<!-- flex bicep bulge + vein + motion arcs -->
<path d="M62 470 Q44 390 92 356 Q150 338 176 392 Q186 452 140 482 Q92 500 62 470Z" fill="#f2b183" stroke="{INK}" stroke-width="6"/>
<path d="M92 380 Q118 420 104 462 M126 372 Q146 410 136 450" fill="none" stroke="#c97e52" stroke-width="5"/>
<path d="M36 330 Q20 400 44 466 M196 330 Q214 400 192 462" fill="none" stroke="{INK}" stroke-width="5" opacity=".5"/>
<!-- fist: 4 finger separations + thumb wrap -->
<g fill="#f2b183" stroke="{INK}" stroke-width="5">
<rect x="66" y="300" width="26" height="52" rx="13"/><rect x="94" y="292" width="26" height="58" rx="13"/>
<rect x="122" y="294" width="26" height="56" rx="13"/><rect x="150" y="304" width="24" height="46" rx="12"/>
<path d="M64 352 Q118 374 174 350 L170 386 Q118 402 68 384Z"/>
<ellipse cx="70" cy="368" rx="14" ry="22" transform="rotate(28 70 368)"/>
</g>
<!-- comb in back pocket -->
<g stroke="{INK}" stroke-width="4"><rect x="348" y="578" width="34" height="12" rx="4" fill="#161616"/>
<path d="M354 590 v14 M362 590 v14 M370 590 v14 M378 590 v14" stroke="#161616" stroke-width="5"/></g>
</g>"""
mitzi_vibe = f"""
<g stroke-linecap="round" stroke-linejoin="round">
<path d="M0 0 H600 V900 H0Z" fill="#0a1420" opacity=".14"/>
<path d="M180 0 H420 L520 900 H80Z" fill="#ffe9b8" opacity=".10"/>
<!-- stolen diamond in raised glove: 3 glove fingers gripping gem -->
<polygon points="146,78 176,108 146,146 116,108" fill="#bfefff" stroke="{INK}" stroke-width="5"/>
<path d="M116 108 H176 M146 78 L132 108 L146 146 L160 108" fill="none" stroke="#5aa7c9" stroke-width="3"/>
<path d="M96 66 l6 14 M196 60 l-4 14 M146 38 v16" stroke="#fff" stroke-width="5"/>
<g fill="#7b2fbf" stroke="{INK}" stroke-width="4.5">
<rect x="112" y="128" width="16" height="40" rx="8" transform="rotate(18 120 148)"/>
<rect x="132" y="136" width="16" height="42" rx="8" transform="rotate(4 140 157)"/>
<rect x="152" y="132" width="16" height="38" rx="8" transform="rotate(-14 160 151)"/>
<ellipse cx="108" cy="150" rx="11" ry="20" transform="rotate(34 108 150)"/>
</g>
<!-- hip curve + slit leg shading + waist sash -->
<path d="M392 470 Q420 580 398 760 L366 760 Q386 600 364 500Z" fill="#5b1e96" opacity=".75"/>
<path d="M330 620 Q356 700 348 800" fill="none" stroke="#e9c6ff" stroke-width="6" opacity=".8"/>
<path d="M238 452 Q300 472 364 452 L364 482 Q300 502 238 482Z" fill="#3d1470" stroke="{INK}" stroke-width="4"/>
<!-- hip glove fingers: 4 curled on hip -->
<g fill="#7b2fbf" stroke="{INK}" stroke-width="4.5">
<rect x="356" y="516" width="15" height="44" rx="7.5" transform="rotate(24 363 538)"/>
<rect x="374" y="524" width="15" height="46" rx="7.5" transform="rotate(14 381 547)"/>
<rect x="391" y="534" width="15" height="42" rx="7.5" transform="rotate(4 398 555)"/>
<rect x="406" y="546" width="14" height="36" rx="7" transform="rotate(-8 413 564)"/>
</g>
</g>"""

johnny = svg(johnny_bg + johnny_mg + johnny_body + johnny_depth + johnny_vibe + johnny_fg + label("JOHNNY BRAVO", "FLEX  •  CHOP  •  HEY BABY"), "Johnny Bravo")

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
<!-- back hair: mid-back wavy ends, narrower than shoulders of dress -->
<path d="M300 52C238 52 202 96 200 160C198 220 188 300 196 380L214 350L228 410L246 366L262 420L282 378L300 426L318 378L338 420L354 366L372 410L386 350L404 380C412 300 402 220 400 160C398 96 362 52 300 52Z"
 fill="url(#hairM)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<g fill="none" stroke="#3d1408" stroke-width="5" stroke-linecap="round" opacity=".8">
<path d="M216 150c-8 84-4 168-10 244M384 150c8 84 4 168 10 244M244 110c-16 80-12 170-20 252M356 110c16 80 12 170 20 252"/></g>
<g fill="none" stroke="#e08a4c" stroke-width="5" stroke-linecap="round" opacity=".7">
<path d="M230 132c-10 78-8 162-14 240M376 132c10 78 8 162 14 240"/></g>
<!-- ARMS: LEFT raised toss (shoulder->elbow->wrist), RIGHT elbow out to hip -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M244 346C208 334 178 314 162 286l32-22c16 24 40 44 68 56Z" fill="url(#skinM)"/>
<path d="M162 290C146 256 140 224 146 196l36 6c-2 32 2 62 14 88Z" fill="url(#skinM)"/>
<path d="M356 344c44 12 80 48 98 100l-36 20c-18-36-44-66-78-84Z" fill="url(#skinM)"/>
<path d="M454 444c-10 36-30 62-58 78l-24-34c26-14 44-36 52-66Z" fill="url(#skinM)"/>
</g>
<!-- opera gloves: continuous from mid-forearm to wrist, fold rings at top edge -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round" fill="url(#dress)">
<path d="M142 242c-3-20-2-38 2-56l38 6c-2 20 0 40 5 57Z"/>
<path d="M448 458c-10 28-28 50-52 64l-24-34c26-14 44-36 52-66Z"/>
<path d="M144 246q22 8 44 4M424 488q18-16 28-38" fill="none" stroke="#2e0747" stroke-width="4"/>
</g>
<!-- neck / chest / collarbone -->
<path d="M274 250h52l10 78Q300 346 264 328Z" fill="url(#skinM)" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M274 250h52l4 28Q300 292 270 278Z" fill="#8a4a26"/>
<path d="M258 322q20 12 42 12t42-12" fill="none" stroke="#7c3f1c" stroke-width="4" stroke-linecap="round"/>
<!-- DRESS hourglass: bust 136, waist 80, hips 180, cocked skirt to hem -->
<path d="M232 332Q266 314 300 336Q334 314 368 332C378 380 362 424 340 452C376 478 392 516 390 580L384 792L216 792L210 580C208 516 224 478 260 452C238 424 222 380 232 332Z"
 fill="url(#dress)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M332 326q20-2 36 6C378 380 362 424 340 452C376 478 392 516 390 580L384 792h-30q14-232-22-466Z" fill="#3d0a5c" opacity=".6"/>
<path d="M232 334Q266 364 300 338Q334 364 368 334q-4 28-32 40-36 14-72 0-28-12-32-40Z" fill="#b06ad8" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<g fill="none" stroke="#2e0747" stroke-width="5" stroke-linecap="round">
<path d="M244 392q28 26 56 8M356 392q-28 26-56 8"/>
<path d="M260 452q40 14 80 0M262 472q38 12 76 0"/>
<path d="M240 520q-12 124-8 260M292 528q-4 126 0 258"/></g>
<!-- waist sash + zirconium gem centred on waist -->
<path d="M264 444q36 14 72 0l4 30q-40 12-80 0Z" fill="#2e0747"/>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M300 446l20 18-20 26-20-26Z" fill="#bff3ee"/><path d="M280 464h40M300 446v44" fill="none"/></g>
<!-- SLIT leg (her left = viewer right): calf curve, knee, ankle -->
<g stroke="{INK}" stroke-width="7" stroke-linejoin="round">
<path d="M330 584C354 592 368 622 367 666L354 798h-28l-8-124c-3-44 0-80 12-90Z" fill="url(#skinM)"/>
<path d="M352 620q14 22 13 52l-10 122h-13l10-174Z" fill="#8a4a26" opacity=".5" stroke="none"/>
<path d="M324 798h30l40 20q14 10 0 18h-78q-14-2-8-16Z" fill="#48106e"/>
<path d="M332 830l-5 28h13l10-24Z" fill="#2e0747"/>
</g>
<path d="M322 578q38 24 46 86" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M336 704q14 8 30 2M330 784q14 6 26 0" fill="none" stroke="#7c3f1c" stroke-width="4" stroke-linecap="round"/>
<!-- other heel peeking under hem -->
<g stroke="{INK}" stroke-width="6" stroke-linejoin="round"><path d="M228 800h28l30 18q12 10-2 16h-64q-13-2-7-15Z" fill="#48106e"/>
<path d="M234 828l-6 24h14l9-20Z" fill="#2e0747"/></g>
<!-- TOSS HAND: pinch grip ON the strand tip, thumb under, fingers curled over -->
<path d="M228 126C192 108 162 114 140 140C168 138 198 150 220 170Z" fill="url(#hairM)" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round" fill="url(#dress)">
<path d="M132 196Q118 172 130 152Q142 136 164 142L182 158Q186 180 168 194Q146 206 132 196Z"/>
<path d="M138 148q-6-22 6-30 12-7 20 6l6 24Z"/>
<path d="M158 144q2-24 16-26 13-1 15 15l-4 24Z"/>
<path d="M176 152q12-18 24-12 11 6 4 20l-16 18Z"/>
<path d="M134 182q20 12 42 6" fill="none" stroke="#2e0747" stroke-width="4"/>
</g>
<path d="M228 126C196 110 166 116 146 140C172 140 200 152 220 170L212 182C192 162 168 150 142 150Z" fill="url(#hairM)" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M150 142q22 2 44 16" fill="none" stroke="#e08a4c" stroke-width="4" stroke-linecap="round"/>
<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M96 116q36-26 78-18M90 156q30-18 62-12"/></g>
<!-- HIP HAND: palm flat ON hip curve, fingers together down-forward, thumb hooked back -->
<ellipse cx="366" cy="500" rx="38" ry="30" fill="#2e0747" opacity=".55"/>
<g stroke="{INK}" stroke-width="5" stroke-linejoin="round" fill="url(#dress)">
<path d="M392 462Q416 470 414 496Q412 524 388 538L356 552Q338 558 332 544Q328 530 344 518L372 496Q380 466 392 462Z"/>
<path d="M348 540l-16 24q-6 11 5 15 10 4 17-8l12-22Z"/>
<path d="M368 548l-10 27q-4 12 8 14 11 2 15-11l7-25Z"/>
<path d="M390 546l-2 29q1 12 12 11 11-1 11-14l-3-27Z"/>
<path d="M406 488q18-8 24 4 5 12-8 20l-20 10Z"/>
<path d="M360 512q24-16 48-18" fill="none" stroke="#2e0747" stroke-width="4"/>
</g>
<!-- HEAD: oval, pointed chin -->
<path d="M300 100C261 100 239 131 241 176C243 219 262 255 300 284C338 255 357 219 359 176C361 131 339 100 300 100Z"
 fill="url(#skinM)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M336 114c15 14 24 36 23 62-2 43-21 79-59 108 24-52 36-110 36-170Z" fill="#8a4a26" opacity=".55"/>
<circle cx="360" cy="202" r="12" fill="url(#skinM)" stroke="{INK}" stroke-width="5"/>
<circle cx="364" cy="230" r="11" fill="none" stroke="#ffd21f" stroke-width="6"/>
<!-- FRONT SWEEP covering her right eye (viewer left) completely, pointed tip at cheek -->
<path d="M364 82C312 54 246 68 222 116C204 152 208 206 232 252L248 198Q254 238 276 260C264 204 282 154 318 128C340 112 358 104 364 82Z"
 fill="url(#hairM)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<g fill="none" stroke-linecap="round">
<path d="M238 238q-6-64 28-104M262 246q-2-56 30-92" stroke="#3d1408" stroke-width="5"/>
<path d="M232 138q42-44 102-48" stroke="#e08a4c" stroke-width="6"/>
<path d="M248 112q40-30 86-32" stroke="#f2b07a" stroke-width="4" opacity=".7"/></g>
<!-- lash tips peeking below sweep edge = covered eye underneath -->
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M252 216l-13 9M264 228l-9 13"/></g>
<!-- VISIBLE EYE: rolled UP under heavy lid, iris clipped by lid, white below -->
<path d="M304 156q28-20 56-6" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>
<path d="M306 196Q330 172 358 190Q352 214 330 216Q312 216 306 196Z" fill="#fff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="334" cy="186" r="11" fill="#2a1408"/><circle cx="337" cy="182" r="3" fill="#fff"/>
<path d="M306 194Q332 168 360 188l-6-18Q326 156 302 176Z" fill="#9b4dca" opacity=".9"/>
<path d="M304 192Q332 166 362 188l14-9" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M356 182l18-13M346 174l14-17M332 170l7-19"/></g>
<!-- nose, pink smirk offset, beauty mark, blush -->
<path d="M320 204l8 22q-6 7-16 4" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
<path d="M282 252q24-15 48-8-5 17-26 18-17 1-22-10Z" fill="#f25c8a" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M282 252q24 5 48-8" fill="none" stroke="{INK}" stroke-width="4"/>
<path d="M292 248q13-7 26-5" fill="none" stroke="#ffd0de" stroke-width="4" stroke-linecap="round"/>
<circle cx="346" cy="238" r="4" fill="{INK}"/>
<ellipse cx="274" cy="234" rx="13" ry="7" fill="#e86a7a" opacity=".5"/>
<!-- necklace gem -->
<path d="M270 284q30 24 60 0" fill="none" stroke="#ffd21f" stroke-width="5"/>
<g stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M300 300l15 15-15 19-15-19Z" fill="#bff3ee"/></g>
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
<g clip-path="url(#clipHairM)"><rect x="188" y="48" width="224" height="382" fill="url(#halftone)" opacity=".35"/>
<path d="M362 66c24 22 38 54 38 94 0 60 10 140 4 220l-18-30-14 60-18-44q14-150 8-300Z" fill="#000" opacity=".28"/></g>
<g clip-path="url(#clipDress)"><rect x="206" y="310" width="190" height="486" fill="url(#sequin)" opacity=".32"/>
<rect x="206" y="310" width="190" height="486" fill="url(#halftone)" opacity=".4"/>
<path d="M214 736q86 24 172 0l-2 56H216Z" fill="#000" opacity=".3"/></g>
<g fill="none" stroke-linecap="round">
<path d="M400 160c2 60 8 140 2 214" stroke="#ffcf8a" stroke-width="6"/>
<path d="M372 344q8 56-30 102" stroke="#e9c6ff" stroke-width="6" opacity=".85"/>
<path d="M232 524q-12 124-8 260M344 528q10 84 6 160" stroke="#c98af0" stroke-width="4" opacity=".55"/>
<path d="M324 594q30 22 40 68" stroke="#e9c6ff" stroke-width="4" opacity=".7"/>
<g stroke="#e9c6ff" stroke-width="5"><path d="M336 812q22-8 42 2M236 814q20-8 38 2"/></g>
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
mitzi = svg(mitzi_bg + mitzi_mg + mitzi_body + mitzi_depth + mitzi_vibe + mitzi_fg + label("MITZI", "EYE-ROLL  •  HAIR TOSS  •  HMPH"), "Mitzi")

(OUT / "johnny-bravo.svg").write_text(johnny)
(OUT / "mitzi.svg").write_text(mitzi)
print("wrote", OUT / "johnny-bravo.svg", len(johnny))
print("wrote", OUT / "mitzi.svg", len(mitzi))
