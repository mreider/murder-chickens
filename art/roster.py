import os,sys,math,random,json
from PIL import Image, ImageDraw
src=open('gen.py').read().split('def lerp')[0]
src=src.replace('    gun(20)\n    if level>1:','    if not NOGUN: gun(20)\n    if level>1:')
NOGUN=False
exec(src)
STL=ramp("14162b 2b3352 525d85 8c98ba d5ddf0")
ORG=ramp("4a1605 8a2f08 cc5510 f7841c ffc766")
W4=(255,255,255,255)
def line(i,pts,c,w=1): ImageDraw.Draw(i).line(pts,fill=c,width=w)
def base(gun):
    global NOGUN
    NOGUN=not gun; c=chicken(1); NOGUN=False
    i=new(56,48); put_(i,c,6,11); return i
def put_(img,s,x,y): img.alpha_composite(s,(x,y))
def barrel(i,x0,y0,x1,y1,h=4,glow=None):
    poly(i,[(x0,y0),(x1,y1),(x1,y1+h),(x0,y0+h)],MET); dot(i,x1,y1+1,glow or PNK[2],2,h-1); dot(i,x1+1,y1+2,W4)
# ---- hens (56x48)
def h1(): return base(True)
def h2():
    i=base(False); barrel(i,20,30,44,30); barrel(i,20,37,44,37); return rim(i)
def h3():
    i=base(False)
    for x in (14,28):
        ell(i,(x,33,x+12,43),CRM); line(i,[(x+3,36),(x+7,40)],CRM[1])
    ell(i,(30,24,45,38),WHITE); line(i,[(37,26),(36,36)],WHITE[1])
    ell(i,(10,25,26,35),WHITE); ell(i,(2,18,17,31),WHITE); ell(i,(4,10,13,21),WHITE); ell(i,(6,5,15,13),PNK)
    line(i,[(6,23),(10,21),(14,23)],WHITE[1]); box(i,(6,18,13,20),RED,outline=False)
    box(i,(27,17,40,19),RED,outline=False); line(i,[(27,18),(20,15),(17,19)],RED[2],2)
    barrel(i,39,31,49,31,6); rim(i)
    if F in (2,3,4): glint(i,9,21,(2,3,2)[F-2])
    return i
def h4():
    i=base(False); barrel(i,22,31,45,22); barrel(i,22,33,47,33); barrel(i,22,35,45,43); box(i,(18,28,28,40),STL); dot(i,21,32,GRN[3],4,4); return rim(i)
def h5():
    i=base(True)
    poly(i,[(16,28),(34,26),(38,34),(32,42),(18,41),(13,34)],STL); 
    for x,y in ((18,31),(32,30),(20,38),(30,38)): dot(i,x,y,MET[4],2,2)
    ell(i,(27,11,39,19),GRN); box(i,(26,17,41,19),GRN); dot(i,31,13,W4,3,1)
    barrel(i,20,31,44,31); return rim(i)
def h6():
    i=base(False); box(i,(12,28,44,37),STL); box(i,(44,30,54,35),MET); dot(i,54,31,CYA[3],2,4)
    for k,x in enumerate(range(20,44,5)): box(i,(x,26,x+2,39),CYA,flat=4 if k==F%5 else 2)
    rim(i)
    if F%4<3: glint(i,53,32,(2,4,2)[F%4],tip=CYA[3])
    return i
def h7():
    i=base(True)
    box(i,(5,22,12,38),STL); 
    fl=3+F%3; poly(i,[(5,38),(12,38),(8,40+fl)],ORG); dot(i,7,39,YEL[4],3,3)
    box(i,(13,13,27,21),RED); 
    for y in (15,19): ell(i,(24,y-3,33,y+2),CRM); dot(i,27,y-2,W4,2,1)
    barrel(i,20,31,44,31); barrel(i,20,38,44,38); return rim(i)
# ---- aliens (48x48)
def grunt():
    i=new(48,48); put_(i,alien(0 if F%4<2 else 2),8,10); return i
def snatcher():
    i=new(48,48); s=(F%4<2)*2
    for k,x in enumerate((12,18,28,34)):
        line(i,[(23,28),(x,36+s*(k%2)),(x-3 if x<23 else x+3,44)],PUR[2],3)
    for sx,d in ((6,-1),(41,1)):
        line(i,[(23,24),(sx,18),(sx,10)],PUR[2],3); poly(i,[(sx-4,11),(sx-3,2),(sx,8)],ORG); poly(i,[(sx+4,11),(sx+3,2),(sx,8)],ORG)
    ell(i,(13,12,34,32),PUR); ell(i,(16,4,31,20),ORG)
    ell(i,(19,8,28,16),BLK); dot(i,22,10,YEL[4],3,4); dot(i,23,11,RED[2],1,2)
    for x in (19,23,27): dot(i,x,24,W4,2,3)
    return rim(i)
def brute():
    i=new(48,48)
    for x in (13,27): box(i,(x,36,x+8,45),RED); box(i,(x-2,44,x+10,47),BLK)
    ell(i,(9,13,38,39),RED)
    for x,d in ((2,-1),(33,1)):
        ell(i,(x,16,x+13,29),STL); ell(i,(x+1,27,x+12,40),RED)
        for k in (0,4,8): poly(i,[(x+k+1,18),(x+k+3,9),(x+k+5,18)],CRM)
    ell(i,(16,4,31,20),RED)
    for a,b in (((17,7),(11,0)),((30,7),(36,0))): line(i,[a,b],CRM[3],3)
    dot(i,19,10,YEL[4],3,2); dot(i,26,10,YEL[4],3,2); line(i,[(18,8),(23,11)],DRK,1); line(i,[(29,8),(24,11)],DRK,1)
    box(i,(19,15,28,18),BLK,flat=1)
    for x in (20,23,26): dot(i,x,15,W4,1,2)
    box(i,(14,31,33,35),BLK); dot(i,22,31,GRN[3],4,4); rim(i)
    if F in (2,3,4): glint(i,20,11,(2,3,2)[F-2],tip=YEL[3])
    return i
def spitter():
    i=new(48,48)
    for x,y in ((6,44),(12,46),(34,46),(40,44)): line(i,[(23,30),((x+23)//2,26),(x,y)],GRN[1],2)
    ell(i,(8,20,31,38),GRN)
    for x,y in ((12,25),(18,31),(24,25)): ell(i,(x,y,x+4,y+4),YEL,flat=4 if (x+F*6)%18<6 else None)
    ell(i,(24,10,42,27),GRN); poly(i,[(36,22),(46,24),(38,28)],ORG); dot(i,31,14,RED[3],3,3); dot(i,37,13,RED[3],3,3); dot(i,32,15,W4); dot(i,38,14,W4)
    for x,y in ((28,6),(40,5)): line(i,[(33,11),(x,y)],GRN[2]); dot(i,x-1,y-1,PNK[3],2,2)
    for k in range(3): ell(i,(42,30+((F+k*3)%8)*2,45,33+((F+k*3)%8)*2),YEL,outline=False)
    return rim(i)
def probe():
    i=new(48,48); cy=24+(1 if F%4<2 else -1)
    for a in range(0,360,45):
        r=math.radians(a+F*5); line(i,[(24,cy),(24+int(21*math.cos(r)),cy+int(21*math.sin(r)))],MET[2],3)
        dot(i,23+int(21*math.cos(r)),cy-1+int(21*math.sin(r)),RED[3] if (a//45+F)%2 else YEL[3],3,3)
    ell(i,(11,cy-13,37,cy+13),STL); ell(i,(16,cy-8,32,cy+8),CRM); ell(i,(20,cy-5,29,cy+5),RED); dot(i,23,cy-2,DRK,3,5); dot(i,22,cy-3,W4,2,2)
    return rim(i)
def tinbull():
    i=new(48,48)
    for x in (9,16,27,34): box(i,(x,33,x+5,43),STL); box(i,(x-1,42,x+6,46),BLK)
    ell(i,(5,15,37,38),MET)
    for x in (14,22): line(i,[(x,18),(x,35)],MET[1])
    box(i,(28,12,45,30),STL)
    for a,b,c in (((29,13),(22,3),(33,12)),((44,13),(47,2),(40,12))): poly(i,[a,b,c],CRM)
    dot(i,31,17,RED[3] if F%4<2 else YEL[4],4,3); dot(i,39,17,RED[3] if F%4<2 else YEL[4],4,3); box(i,(32,23,44,29),BLK); dot(i,34,25,ORG[3],2,2); dot(i,40,25,ORG[3],2,2)
    for k in range(3): ell(i,(46-k,23-((F+k*3)%8),47,26-((F+k*3)%8)),WHITE,outline=False)
    return rim(i)
# ---- ships (80x48)
def scout():
    i=new(80,48); put_(i,saucer(),4,6); return i
def raider():
    i=new(80,48)
    for y in (6,34): poly(i,[(18,24),(8,y),(20,y+4),(46,22)],RED)
    fl=4+F%4
    for y in (18,27): poly(i,[(16,y),(16-fl*2,y+1),(16,y+3)],ORG)
    poly(i,[(14,17),(42,14),(74,24),(42,33),(14,30)],STL)
    ell(i,(38,18,56,27),PNK); dot(i,42,20,W4,5,1)
    for y in (6,38): box(i,(14,y,36,y+2),MET); dot(i,36,y,YEL[4] if F%2 else RED[3],3,3)
    for x in (24,30): dot(i,x,23,GRN[3],3,2)
    return rim(i)
def bomber():
    i=new(80,48)
    ell(i,(4,12,75,34),BLK); ell(i,(20,4,59,22),STL); box(i,(27,10,52,15),RED,flat=3)
    dot(i,29+(F*3)%20,11,YEL[4],4,3)
    for x in (10,62): box(i,(x,26,x+7,37),MET); dot(i,x+2,36,ORG[3],4,3)
    poly(i,[(28,32),(51,32),(46,39),(33,39)],STL)
    y=39+(F%8); ell(i,(35,min(y,43),44,min(y,43)+4),ORG,outline=False,flat=3)
    for k,x in enumerate(range(12,70,8)): ell(i,(x,22,x+3,25),RED,flat=4 if (k+F)%3==0 else 2)
    for x in (12,66): poly(i,[(x,17),(x+1,3),(x+4,16)],CRM)
    return rim(i)
# ---- bosses (80x72)
def bigbird(body,gunr,mech):
    i=new(80,72)
    for k,(pts) in enumerate(([(22,36),(2,8),(16,16),(32,30)],[(20,42),(0,26),(12,28),(30,38)],[(22,48),(3,46),(14,40),(30,44)])):
        poly(i,pts,(STL if mech else [RED,GRN,BLU][k]))
    for x in (28,44):
        box(i,(x,56,x+4,68),YEL if not mech else MET); box(i,(x-4,67,x+10,70),YEL if not mech else STL)
    ell(i,(14,26,62,62),body); poly(i,[(42,34),(43,18),(60,16),(63,38),(54,46)],body,outline=False); ell(i,(40,10,66,34),body)
    for b in ((42,3,51,14),(48,0,58,13),(55,4,64,14)): ell(i,b,MET if mech else RED)
    poly(i,[(63,18),(77,23),(63,26)],STL if mech else YEL); poly(i,[(63,26),(73,29),(62,32)],STL if mech else ORG); ell(i,(58,29,66,42),STL if mech else RED)
    box(i,(49,17,60,25),BLK); dot(i,52,19,RED[3],6,4); dot(i,54,20,YEL[4],2,2); line(i,[(46,14),(61,19)],DRK,2)
    ell(i,(22,34,48,54),body)
    for k in range(4): line(i,[(25+k*3,44+k*2),(43,44+k*2)],body[1])
    box(i,(40,44,70,52),gunr); box(i,(68,46,77,50),gunr); dot(i,77,46,CYA[3] if mech else GRN[3],3,5)
    if mech:
        for x,y in ((20,40),(26,56),(52,56),(56,40),(44,29)): dot(i,x,y,MET[4],2,2)
        ell(i,(28,37,40,49),CYA,flat=4 if F%4<2 else 2)
    else:
        box(i,(41,12,47,18),MET); dot(i,43,14,GRN[3] if F%2 else GRN[4],3,3); line(i,[(43,14),(37,4)],MET[3]); dot(i,36,3,PNK[3],3,3)
    rim(i)
    if F in (1,2,3): glint(i,55,20,(3,6,3)[F-1],tip=RED[4])
    return i
def rooster(): return bigbird(ORG,MET,False)
def mecha(): return bigbird(MET,STL,True)
def mother():
    i=new(80,72)
    ell(i,(24,4,55,36),GRN); 
    for x in (31,42): ell(i,(x,14,x+7,22),BLK); dot(i,x+2,17,RED[3],3,3)
    dot(i,30,9,W4,6,2)
    ell(i,(1,24,78,50),STL); ell(i,(12,22,67,34),PUR); ell(i,(20,44,59,58),MET); ell(i,(30,52,49,64),CYA,flat=4 if F%4<2 else 2)
    for k,x in enumerate(range(6,74,9)): ell(i,(x,37,x+4,42),[RED,YEL][(k+F//2)%2],flat=3)
    for x in (10,62): box(i,(x,46,x+7,58),BLK); dot(i,x+2,57,ORG[3],4,3)
    for x in (14,64): poly(i,[(x,27),(x+1,10),(x+5,25)],CRM)
    rim(i)
    for k,x in enumerate((8,44,71)):
        if (F+k*3)%8<3: glint(i,x,39,(2,4,2)[(F+k*3)%8])
    return i
def farmerboss():
    i=new(80,72)
    for x in (26,44): box(i,(x,52,x+10,68),BLU); box(i,(x-3,66,x+13,71),BLK)
    ell(i,(20,30,60,58),RED); box(i,(28,38,52,56),BLU); box(i,(28,30,32,40),BLU); box(i,(48,30,52,40),BLU)
    for x in (30,48): dot(i,x,39,YEL[3],3,3)
    for x in (10,56): ell(i,(x,34,x+14,46),GRN)
    line(i,[(68,70),(68,14)],BRN[3],3); box(i,(60,14,76,17),MET)
    for x in (60,67,74): poly(i,[(x,15),(x+1,2),(x+3,15)],MET)
    ell(i,(18,8,62,36),GRN)
    for x in (24,44): ell(i,(x,18,x+12,28),BLK); dot(i,x+2,20,W4,3,2); dot(i,x+6,23,RED[3],4,3)
    line(i,[(32,32),(48,32)],DRK,2)
    for x in (34,39,44): dot(i,x,32,W4,2,2)
    ell(i,(8,9,72,19),YEL); ell(i,(24,0,56,16),YEL); box(i,(25,10,55,13),RED,flat=2)
    rim(i)
    if F in (4,5,6): glint(i,67,4,(2,4,2)[F-4])
    return i

HENS=[("ROOKIE","Single laser",h1),("TWIN","After level 2",h2),("THIGH DAY","After level 4",h3),("SPREAD","After level 7",h4),("ARMORED","After level 9",h5),("PIERCER","After level 12",h6),("ROCKET EGGS","After level 15",h7)]
ALIENS=[("GRUNT",grunt),("SNATCHER",snatcher),("BRUTE",brute),("SPITTER",spitter),("MIND PROBE",probe),("TIN BULL",tinbull)]
SHIPS=[("SCOUT",scout),("RAIDER",raider),("BOMBER",bomber)]
BOSSES=[("ROOSTER",rooster),("MOTHER SHIP",mother),("MECHA HEN",mecha),("ALIEN FARMER",farmerboss)]

def cell(img,x,y,w,h,c):
    d=ImageDraw.Draw(img); d.rectangle((x,y,x+w-1,y+h-1),fill=rgb("12102a"),outline=rgb(c))
    for a,b in ((x,y),(x+w-2,y),(x,y+h-2),(x+w-2,y+h-2)): dot(img,a,b,rgb("ffffff"),2,2)
    d.ellipse((x+w//2-22,y+h-12,x+w//2+22,y+h-5),fill=rgb("221e48"))
def center(img,s,x,y,w,h): img.alpha_composite(s,(x+(w-s.width)//2,y+h-s.height-5))
frames={"hens":[],"foes":[]}; labels={"hens":[],"foes":[]}
for F_ in range(8):
    F=F_
    a=Image.new("RGBA",(320,240),rgb("0d0a1a"))
    for k,(n,sub,fn) in enumerate(HENS):
        col,row=k%4,k//4; x=4+col*79+(40 if row else 0); y=36+row*102
        cell(a,x,y,75,62,"7df9ff"); center(a,fn(),x,y,75,62)
        if F==0: labels["hens"].append((n,sub,x*3,(y+65)*3,225))
    frames["hens"].append(a)
    b=Image.new("RGBA",(320,320),rgb("0d0a1a"))
    for k,(n,fn) in enumerate(ALIENS):
        x=3+k*53; cell(b,x,22,50,58,"5cea7a"); center(b,fn(),x,22,50,58)
        if F==0: labels["foes"].append((n,"",x*3,83*3,150))
    for k,(n,fn) in enumerate(SHIPS):
        x=4+k*106; cell(b,x,112,100,58,"b06bf0"); center(b,fn(),x,112,100,58)
        if F==0: labels["foes"].append((n,"",x*3,173*3,300))
    for k,(n,fn) in enumerate(BOSSES):
        col,row=k%4,0; x=2+col*80; cell(b,x,204,77,84,"ff3b6b"); center(b,fn(),x,204,77,84)
        if F==0: labels["foes"].append((n,"",x*3,291*3,231))
    frames["foes"].append(b)
for name,fr in frames.items():
    big=[f.convert("RGB").resize((f.width*3,f.height*3),Image.NEAREST) for f in fr]
    m=Image.new("RGB",(big[0].width,big[0].height*8))
    for k,x in enumerate(big): m.paste(x,(0,k*x.height))
    pal=m.quantize(255,dither=Image.Dither.NONE)
    q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in big]
    q[0].save(f"{name}.gif",save_all=True,append_images=q[1:],duration=130,loop=0); big[2].save(f"{name}.png")
def sheet(path,fns,w,h):
    global F
    s=Image.new("RGBA",(w*8,h*len(fns)),(0,0,0,0))
    for f in range(8):
        F=f
        for r,fn in enumerate(fns): s.alpha_composite(fn(),(f*w,r*h))
    s.save(path)
sheet("murderchickens_hens.png",[x[2] for x in HENS],56,48)
sheet("murderchickens_aliens.png",[x[1] for x in ALIENS],48,48)
sheet("murderchickens_ships.png",[x[1] for x in SHIPS],80,48)
sheet("murderchickens_bosses.png",[x[1] for x in BOSSES],80,72)

def board(file,title,img,W,H,heads):
    h=[f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>{title}</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">\n<style>body{{margin:0}}</style>\n</helmet>\n<div style="width:{W}px;height:{H}px;position:relative;overflow:hidden;background:#0d0a1a;color:#fff;font-family:\'Press Start 2P\',monospace">\n',
       f'<picture style="display:contents"><source srcset="@{img}.png" media="(prefers-reduced-motion: reduce)"><img src="@{img}.gif" alt="{title}" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;image-rendering:pixelated"></picture>\n',
       f'<h1 style="position:absolute;left:0;right:0;top:28px;margin:0;text-align:center;font-weight:400;font-size:26px;color:#ffd23f">{title.upper()}</h1>\n']
    for t,y,c in heads: h.append(f'<div style="position:absolute;left:12px;top:{y}px;font-size:16px;color:{c}">{t}</div>\n')
    for n,sub,x,y,w in labels[img]:
        h.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;text-align:center;font-size:12px;line-height:1.5">{n}'+(f'<div style="font-family:\'VT323\',monospace;font-size:22px;color:#9fc7cc">{sub}</div>' if sub else '')+'</div>\n')
    h.append(f'</div>\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{{"$preview":{{"width":{W},"height":{H}}}}}\'>\nclass Component extends DCLogic {{}}\n</script>\n</body>\n</html>\n')
    open(f"../project/{file}.dc.html","w").write("".join(h))
board("Hens","Chicken upgrades","hens",960,720,[])
board("Foes","Aliens, ships and bosses","foes",960,960,[("ALIENS",44,"#5cea7a"),("SHIPS",314,"#b06bf0"),("BOSSES",590,"#ff3b6b")])
