#!/usr/bin/env python3
"""Replica face-structure pass 2026-12-25. Peter + Dekisugi identity-locked untouched."""
import pathlib, re
ROOT=pathlib.Path.home()/"workspace/typ-reel/stage-two-peak"
O='stroke="#191410" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
def g(inner): return f'<g id="replica-face-pass">{inner}</g>'
def face(cx,top,w,h,skin,jaw=0.55):
    x1,x2=cx-w/2,cx+w/2; yb=top+h
    return f'<path d="M{x1} {top+h*0.25} Q{x1} {top} {cx} {top} Q{x2} {top} {x2} {top+h*0.25} Q{x2} {top+h*0.72} {cx+w*jaw/2} {yb-8} Q{cx} {yb+6} {cx-w*jaw/2} {yb-8} Q{x1} {top+h*0.72} {x1} {top+h*0.25} Z" fill="{skin}" {O}/>'
def eyes(cx,y,dx,w,iris,lash=False):
    s=''
    for sgn in(-1,1):
        x=cx+sgn*dx
        s+=f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{w*0.24}" fill="#fff" stroke="#191410" stroke-width="3.5"/><circle cx="{x}" cy="{y}" r="{w*0.20}" fill="{iris}"/><circle cx="{x}" cy="{y}" r="{w*0.09}" fill="#191410"/><circle cx="{x+3}" cy="{y-3}" r="2" fill="#fff"/>'
        if lash: s+=f'<path d="M{x-w/2} {y-4} l-7 -6 M{x+w/2} {y-4} l7 -6" stroke="#191410" stroke-width="3" fill="none" stroke-linecap="round"/>'
    return s
def brows(cx,y,dx,w,color,th=6,raise_l=0):
    return (f'<path d="M{cx-dx-w/2} {y-raise_l} Q{cx-dx} {y-8-raise_l} {cx-dx+w/2} {y-2-raise_l}" stroke="{color}" stroke-width="{th}" fill="none" stroke-linecap="round"/>'
            f'<path d="M{cx+dx-w/2} {y-2} Q{cx+dx} {y-8} {cx+dx+w/2} {y}" stroke="{color}" stroke-width="{th}" fill="none" stroke-linecap="round"/>')
def nose(cx,y,w=30,h=42):
    return f'<path d="M{cx} {y} L{cx-w*0.28} {y+h} Q{cx} {y+h+8} {cx+w/2} {y+h-2} M{cx-w/2} {y+h-2} Q{cx-w*0.2} {y+h+6} {cx} {y+h}" fill="none" stroke="#191410" stroke-width="3.5" stroke-linecap="round"/>'
def lips(cx,y,w,color="#b85450",smile=8):
    return f'<path d="M{cx-w/2} {y} Q{cx-w*0.2} {y-9} {cx} {y-3} Q{cx+w*0.2} {y-9} {cx+w/2} {y-smile} Q{cx+w*0.25} {y+13} {cx} {y+12} Q{cx-w*0.25} {y+13} {cx-w/2} {y} Z" fill="{color}" stroke="#191410" stroke-width="3.5"/>'

OV={}
# JOEY short wide face, heavy brows, lock, stubble, crew tee cover V, deli sub
OV['friends/joey']=g(
 face(300,108,132,164,'#e8b08a',0.62)+
 '<path d="M220 150 Q214 52 300 46 Q386 52 380 150 L366 158 Q370 96 330 84 Q300 74 262 88 Q232 100 234 158 Z" fill="#2b1a12" '+O+'/>'
 '<path d="M318 84 Q344 96 338 136 Q322 112 306 100 Z" fill="#2b1a12" '+O+'/>'
 '<path d="M240 96 Q280 70 340 82 M250 116 Q292 92 352 104" stroke="#5d4030" stroke-width="6" fill="none" stroke-linecap="round"/>'
 +brows(300,156,28,42,'#2b1a12',10,6)+eyes(300,178,28,36,'#3d2415')+nose(300,186,38,34)+lips(300,240,74,'#a85a4c',8)+
 '<path d="M248 232 Q300 286 352 232 L348 262 Q300 292 252 262 Z" fill="#3a2a20" opacity="0.20"/>'
 '<ellipse cx="230" cy="196" rx="11" ry="20" fill="#e8b08a" '+O+'/><ellipse cx="370" cy="196" rx="11" ry="20" fill="#e8b08a" '+O+'/>'
 # crew neck tee over deep V
 '<path d="M258 306 Q300 336 342 306 L346 360 L254 360 Z" fill="#f3ead9" '+O+'/>'
 # elongated deli sub over burger (right hand area approx)
 '<g transform="rotate(-8 430 326)"><rect x="366" y="302" width="128" height="50" rx="25" fill="#e8b96a" '+O+'/><path d="M372 328 Q400 312 428 328 Q456 344 488 326 L488 340 Q430 362 372 342 Z" fill="#7a9a4a" stroke="#191410" stroke-width="3"/><circle cx="404" cy="334" r="13" fill="#8a4a32" stroke="#191410" stroke-width="3"/><circle cx="442" cy="334" r="13" fill="#8a4a32" stroke="#191410" stroke-width="3"/><path d="M386 314 Q430 300 474 314" stroke="#fff3d0" stroke-width="6" fill="none" stroke-linecap="round"/></g>')
# RACHEL layered collarbone hair, blue-grey eyes, strong jaw
OV['friends/rachel']=g(
 '<path d="M196 330 Q182 210 214 120 Q240 52 326 54 Q404 60 408 150 Q416 240 398 332 L372 326 Q388 260 376 200 L224 200 Q212 268 228 328 Z" fill="#8a6238" '+O+'/>'
 +face(300,122,116,166,'#f0c09a',0.52)+
 '<path d="M236 150 Q260 84 330 78 Q386 84 392 150 Q360 116 326 112 Q276 108 244 146 Q238 190 246 226 L222 218 Q216 176 236 150 Z" fill="#8a6238" '+O+'/>'
 '<path d="M252 108 Q300 84 356 100 M238 168 Q228 240 242 306 M366 168 Q380 240 364 308 M262 92 Q240 150 250 210" stroke="#e6c88f" stroke-width="11" fill="none" stroke-linecap="round"/>'
 '<path d="M214 238 l-16 10 20 12 M398 238 l16 10 -20 12 M222 292 l-14 12 20 8 M390 292 l14 12 -20 8" fill="#a67c44" '+O+'/>'
 +brows(300,166,28,38,'#7d5a30',6,5)+eyes(300,186,28,34,'#5b7f9e',True)+nose(300,194,28,34)+lips(300,254,58,'#c47a72',7))
# MONICA centre-part waves behind shoulders, cheekbones, blue eyes
OV['friends/monica']=g(
 '<path d="M212 352 Q196 220 224 118 Q246 58 300 58 Q356 58 378 120 Q404 224 390 352 L362 344 Q374 250 360 180 L240 180 Q226 252 238 346 Z" fill="#2b1a12" '+O+'/>'
 +face(300,118,122,168,'#f2c4a4',0.50)+
 '<path d="M238 168 Q240 84 300 76 Q362 84 364 168 Q344 112 300 106 Q258 112 238 168 Z" fill="#2b1a12" '+O+'/>'
 '<path d="M300 72 L300 108" stroke="#f2c4a4" stroke-width="5" stroke-linecap="round"/>'
 '<path d="M248 110 Q232 200 244 300 M354 110 Q370 200 358 300" stroke="#5d4030" stroke-width="8" fill="none" stroke-linecap="round"/>'
 +brows(300,166,28,38,'#2b1a12',6,7)+eyes(300,186,28,34,'#3a6ea8',True)+nose(300,194,30,34)+lips(300,254,56,'#b03036',6))
# SHIZUKA smaller bows/bunches hints
OV['doraemon-show/shizuka']=g(
 '<circle cx="238" cy="196" r="17" fill="#f28bb4" '+O+'/><circle cx="362" cy="196" r="17" fill="#f28bb4" '+O+'/>'
 '<path d="M238 196 l-26 -16 v32 Z M238 196 l26 -16 v32 Z M362 196 l-26 -16 v32 Z M362 196 l26 -16 v32 Z" fill="#f28bb4" '+O+'/>')
# NOBITA smaller glasses bridge, flat fringe
OV['doraemon-show/nobita']=g(
 '<rect x="176" y="216" width="248" height="150" rx="60" fill="#f6c79b"/>'
 '<path d="M204 262 Q300 238 396 262 L392 226 Q300 204 208 226 Z" fill="#191410"/>'
 '<circle cx="252" cy="292" r="47" fill="#ffffff" fill-opacity="0.18" stroke="#191410" stroke-width="6"/>'
 '<circle cx="348" cy="292" r="47" fill="#ffffff" fill-opacity="0.18" stroke="#191410" stroke-width="6"/>'
 '<path d="M299 292 L301 292 M205 284 L176 272 M395 284 L424 272" stroke="#191410" stroke-width="6" stroke-linecap="round"/>'
 '<ellipse cx="252" cy="296" rx="13" ry="17" fill="#191410"/><ellipse cx="348" cy="296" rx="13" ry="17" fill="#191410"/>'
 '<path d="M282 348 Q300 340 318 348" stroke="#191410" stroke-width="4" fill="none" stroke-linecap="round"/>')
# SHINCHAN brows/mouth/hairline
OV['shinchan/shinchan']=g(
 '<path d="M168 286 Q300 232 432 286 L424 238 Q300 196 176 238 Z" fill="#191410"/>'
 '<path d="M214 330 Q250 306 286 328 M322 328 Q356 306 390 330" stroke="#191410" stroke-width="20" fill="none" stroke-linecap="round"/>'
 '<ellipse cx="262" cy="366" rx="21" ry="27" fill="#191410"/><ellipse cx="358" cy="366" rx="21" ry="27" fill="#191410"/>'
 '<circle cx="269" cy="356" r="5" fill="#fff"/><circle cx="365" cy="356" r="5" fill="#fff"/>'
 '<path d="M238 424 Q300 402 366 416 Q352 478 300 480 Q252 476 238 424 Z" fill="#7a2a20" '+O+'/><path d="M244 422 Q300 406 360 418 L354 436 Q300 424 250 438 Z" fill="#fff"/><ellipse cx="302" cy="464" rx="34" ry="14" fill="#e87a8a"/>')
# NENE bangs/brows/eyes, outfit handled by recolor
OV['shinchan/nene']=g(
 '<path d="M196 300 Q300 252 404 300 L398 238 Q300 196 202 238 Z" fill="#a85a32"/>'
 '<path d="M222 330 L282 312 M378 330 L318 312" stroke="#191410" stroke-width="12" stroke-linecap="round"/>'
 '<ellipse cx="256" cy="356" rx="22" ry="26" fill="#fff" stroke="#191410" stroke-width="4"/><ellipse cx="344" cy="356" rx="22" ry="26" fill="#fff" stroke="#191410" stroke-width="4"/>'
 '<ellipse cx="256" cy="360" rx="11" ry="16" fill="#191410"/><ellipse cx="344" cy="360" rx="11" ry="16" fill="#191410"/>')
# AI canon dark brown via recolor + wider face/bow shrink cover
OV['shinchan/ai-chan']=g(
 '<path d="M238 150 Q300 118 362 150 L356 196 Q300 172 244 196 Z" fill="#4a2c1a" '+O+'/>'
 '<ellipse cx="262" cy="292" rx="15" ry="20" fill="#191410"/><ellipse cx="338" cy="292" rx="15" ry="20" fill="#191410"/>'
 '<circle cx="267" cy="284" r="4" fill="#fff"/><circle cx="343" cy="284" r="4" fill="#fff"/>')
# LOIS bell bob, triangular nose, studs
OV['family-guy/lois']=g(
 '<path d="M188 312 Q176 180 224 104 Q262 62 330 68 Q402 76 414 160 Q420 244 404 314 L378 300 Q390 220 372 168 L230 168 Q212 226 222 302 Z" fill="#e86a2a" '+O+'/>'
 +face(300,140,150,186,'#f6c79b',0.34)+
 '<path d="M226 176 Q238 92 306 86 Q372 92 378 176 Q344 128 302 132 Q262 128 226 176 Z" fill="#e86a2a" '+O+'/>'
 '<path d="M286 136 Q300 154 314 136" fill="#e86a2a" '+O+'/>'
 +brows(300,186,34,40,'#8a3a1a',5)+
 '<circle cx="266" cy="212" r="27" fill="#fff" stroke="#191410" stroke-width="4"/><circle cx="334" cy="212" r="27" fill="#fff" stroke="#191410" stroke-width="4"/>'
 '<circle cx="266" cy="214" r="5" fill="#191410"/><circle cx="334" cy="214" r="5" fill="#191410"/>'
 '<path d="M292 222 L316 262 L282 262 Z" fill="#f6c79b" '+O+'/>'
 +lips(300,288,54,'#c22a30',3)+
 '<circle cx="204" cy="300" r="11" fill="#2a4a9e" '+O+'/><circle cx="396" cy="300" r="11" fill="#2a4a9e" '+O+'/>')
# BRIAN ears/muzzle/collar/tag
OV['family-guy/brian']=g(
 '<ellipse cx="206" cy="286" rx="30" ry="96" fill="#f4f1ea" '+O+'/><ellipse cx="398" cy="286" rx="30" ry="96" fill="#f4f1ea" '+O+'/>'
 '<path d="M286 252 L420 252 Q452 252 450 292 Q448 334 414 338 L286 338 Q262 296 286 252 Z" fill="#f4f1ea" '+O+'/>'
 '<ellipse cx="434" cy="278" rx="20" ry="14" fill="#191410"/>'
 '<path d="M330 326 Q380 338 424 326" stroke="#191410" stroke-width="4" fill="none" stroke-linecap="round"/>'
 '<circle cx="272" cy="214" r="31" fill="#fff" stroke="#191410" stroke-width="4"/><circle cx="330" cy="214" r="31" fill="#fff" stroke="#191410" stroke-width="4"/>'
 '<path d="M242 198 Q272 184 302 198 M300 198 Q330 184 360 198" stroke="#191410" stroke-width="6" fill="none"/>'
 '<circle cx="276" cy="218" r="5" fill="#191410"/><circle cx="334" cy="218" r="5" fill="#191410"/>'
 '<path d="M226 374 Q300 398 374 374 L374 396 Q300 420 226 396 Z" fill="#c22a30" '+O+'/><circle cx="300" cy="422" r="16" fill="#e8b83a" '+O+'/>')
# JOHNNY hair planes/shades/jaw
OV['johnny-bravo/johnny-bravo']=g(
 '<path d="M208 242 L222 92 Q232 54 300 50 Q368 54 380 92 L392 242 L362 242 Q366 150 330 128 L268 128 Q234 150 238 242 Z" fill="#f2c53a" '+O+'/>'
 '<path d="M238 96 Q300 66 362 96 M246 132 Q300 104 354 132" stroke="#c9972f" stroke-width="8" fill="none" stroke-linecap="round"/>'
 +face(300,222,132,112,'#e8a87a',0.72)+
 '<path d="M222 238 L378 238 L366 284 L234 284 Z" fill="#191410" '+O+'/><path d="M236 258 L286 258 M322 258 L362 258" stroke="#5a7a9e" stroke-width="7" stroke-linecap="round"/>'
 '<path d="M292 300 L314 322 L284 322 Z" fill="#e8a87a" '+O+'/>'
 '<path d="M254 338 Q300 324 348 338 L340 360 Q300 372 262 360 Z" fill="#fff" '+O+'/><path d="M282 334 L282 358 M306 332 L306 362 M328 336 L326 356" stroke="#191410" stroke-width="3"/>')
# MITZI hair over eye, almond eye, strapless
OV['johnny-bravo/mitzi']=g(
 '<path d="M192 436 Q180 220 236 118 Q282 60 352 76 Q414 96 410 220 Q408 340 392 436 L362 428 Q376 300 360 210 L244 210 Q228 310 224 430 Z" fill="#7a3a22" '+O+'/>'
 +face(306,146,140,184,'#c98a63',0.46)+
 '<path d="M238 210 Q252 96 340 88 Q398 96 402 190 Q360 140 306 146 Q262 152 238 210 Z" fill="#7a3a22" '+O+'/>'
 '<path d="M244 176 Q292 192 326 240 L310 250 Q278 212 238 206 Z" fill="#7a3a22" '+O+'/>'
 '<ellipse cx="352" cy="218" rx="23" ry="14" fill="#fff" stroke="#191410" stroke-width="4"/><circle cx="358" cy="214" r="7" fill="#191410"/>'
 '<path d="M328 204 Q352 192 376 204" stroke="#191410" stroke-width="6" fill="none" stroke-linecap="round"/>'
 +nose(312,224,24,32)+lips(312,282,52,'#d45a7a',6)+
 '<path d="M224 372 Q262 340 300 366 Q338 340 378 372 L382 420 L220 420 Z" fill="#7a3ab8" '+O+'/>')
# POPEYE gums, cap, chin shelf, two hairs
OV['popeye/popeye']=g(
 '<path d="M206 238 Q300 196 394 238 L386 196 Q300 162 214 196 Z" fill="#f4f1ea" '+O+'/>'
 '<path d="M262 238 l6 18 M282 234 l4 16" stroke="#191410" stroke-width="4" stroke-linecap="round"/>'
 '<ellipse cx="356" cy="300" rx="14" ry="17" fill="#fff" stroke="#191410" stroke-width="4"/><circle cx="358" cy="302" r="4" fill="#191410"/>'
 '<path d="M248 360 Q300 342 352 360 Q346 404 300 408 Q254 404 248 360 Z" fill="#d47a7a" '+O+'/>'
 '<path d="M258 378 Q300 392 342 378" stroke="#8a3a3a" stroke-width="4" fill="none"/>'
 '<path d="M244 424 Q300 406 356 424 Q348 456 300 458 Q252 456 244 424 Z" fill="#e8a87a" '+O+'/><path d="M300 428 L300 448" stroke="#191410" stroke-width="5" stroke-linecap="round"/>')
# OLIVE front nose, small O, bun
OV['popeye/olive']=g(
 '<circle cx="366" cy="234" r="22" fill="#191410" '+O+'/>'
 '<path d="M292 196 L308 252 Q300 264 288 254 Q282 224 292 196 Z" fill="#f6c79b" '+O+'/>'
 '<ellipse cx="300" cy="282" rx="10" ry="13" fill="#7a2a20" '+O+'/>'
 '<circle cx="368" cy="262" r="5" fill="#e8b83a"/>')
# MEAN MAN squint, beard, cap brim
OV['popeye/mean-man']=g(
 '<path d="M232 196 Q300 160 368 196 L376 168 Q300 128 224 168 Z" fill="#2a3a5e" '+O+'/><path d="M218 200 Q300 182 382 200 L382 216 Q300 198 218 216 Z" fill="#1d2a44" '+O+'/>'
 '<path d="M240 252 L286 252 M314 252 L360 252" stroke="#191410" stroke-width="11" stroke-linecap="round"/>'
 '<circle cx="264" cy="254" r="4" fill="#191410"/><circle cx="336" cy="254" r="4" fill="#191410"/>'
 '<path d="M282 292 Q300 282 318 292 Q310 314 300 314 Q290 314 282 292 Z" fill="#c98a63" '+O+'/>')

RECOLOR={
 'shinchan/shinchan':[('#F5A623','#FFD21F'),('#f5a623','#FFD21F')],
 'shinchan/nene':[('#FFD93B','#FF8FB2'),('#ffd93b','#FF8FB2')],
 'shinchan/ai-chan':[('#FFD93B','#4A2C1A'),('#ffd93b','#4A2C1A'),('#2E7FC2','#191410'),('#e6b800','#2E1A0F')],
 'popeye/mean-man':[('#315b7d','#c9972f'),('#2a4a6e','#a87a24')],
}
for key,ov in OV.items():
    p=ROOT/(key+'.svg'); s=p.read_text()
    s=re.sub(r'<g id="replica-face-pass">.*?</g>','',s,flags=re.S)
    for a,b in RECOLOR.get(key,[]): s=s.replace(a,b)
    s=s.replace('</svg>',ov+'</svg>')
    p.write_text(s); print('patched',key)
print('Peter/Dekisugi untouched')
