from PIL import Image, ImageDraw
import random
F=0
exec(open('gen.py').read().split('def lerp')[0].replace('F=int(os.environ.get("F",0))','F=0'))
F=0; random.seed(5)
W4=(255,255,255,255)
def line(i,pts,c,w=1): ImageDraw.Draw(i).line(pts,fill=c,width=w)
def strip(name,frames):
    w,h=frames[0].size; s=Image.new("RGBA",(w*len(frames),h),(0,0,0,0))
    for k,f in enumerate(frames): s.paste(f,(k*w,0))
    s.save(f'../web/{name}.png')
def pig(k):
    i=new(48,36); o=(1,-1)[k]
    for x in (12,18,28,34): box(i,(x,24+(o if x in(12,28) else -o),x+4,31),PNK)
    line(i,[(7,17),(3,13),(5,11),(7,14)],PNK[2])
    ell(i,(6,10,37,29),PNK); ell(i,(28,7,44,24),PNK); poly(i,[(30,10),(30,2),(36,8)],PNK); poly(i,[(39,8),(45,2),(44,12)],PNK)
    ell(i,(37,14,47,22),PNK); dot(i,40,17,PNK[0],2,2); dot(i,44,17,PNK[0],2,2); dot(i,35,12,DRK,2,3); dot(i,35,12,W4)
    return rim(i)
def sheep(k):
    i=new(48,36); o=(1,-1)[k]
    for x in (13,19,28,33): box(i,(x,24+(o if x in(13,28) else -o),x+2,32),BLK)
    for b in ((5,12,19,26),(11,7,26,21),(21,7,35,22),(27,12,39,27),(12,16,30,30)): ell(i,b,WHITE)
    ell(i,(32,8,45,23),BLK); ell(i,(29,11,34,15),BLK); ell(i,(31,4,42,12),WHITE); dot(i,39,13,W4,2,2)
    return rim(i)
def hay():
    i=new(48,36); box(i,(3,8,44,32),YEL); poly(i,[(3,8),(9,2),(46,2),(44,8)],YEL)
    for _ in range(90):
        x,y=random.randrange(5,41),random.randrange(10,30); dot(i,x,y,random.choice(YEL[1:]),random.choice((2,3)),1)
    for x in (13,32): box(i,(x,8,x+2,32),RED,flat=2,outline=False); line(i,[(x,8),(x+4,3)],RED[2],2)
    return rim(i)
def mud():
    i=new(80,40); ell(i,(2,4,76,36),ramp("140c08 24150c 362012 4a2d18 66411f"))
    for x,y in ((20,14),(48,24),(58,13),(31,27)): ell(i,(x,y,x+7,y+3),BRN,outline=False,flat=3); dot(i,x+1,y,BRN[4],2,1)
    return i
def fence():
    i=new(84,28)
    for y in (9,17): box(i,(1,y,82,y+3),CRM)
    for x in range(2,80,13): poly(i,[(x,5),(x+3,1),(x+6,5),(x+6,26),(x,26)],CRM)
    return rim(i)
def corn():
    i=new(88,72)
    for row in range(4):
        for col in range(6):
            x=6+col*14+(row%2)*5; y=4+row*15+random.randrange(3)
            line(i,[(x,y+2),(x,y+22)],GRN[1],2)
            for a,b in ((-7,9),(7,6),(-6,17),(6,15)): line(i,[(x,y+b+2),(x+a,y+b-3)],random.choice(GRN[2:4]),2)
            ell(i,(x-2,y+5,x+3,y+14),YEL); dot(i,x-1,y,YEL[4],2,3)
    return rim(i)
def tractor(k):
    i=new(96,68)
    box(i,(48,10,51,30),MET); ell(i,(46,2+k*3,54,10+k*3),WHITE,outline=False)
    box(i,(12,6,38,10),RED); box(i,(14,10,17,32),MET); box(i,(33,10,36,32),MET)
    ell(i,(20,13,30,23),PNK); box(i,(19,22,31,33),BLU); ell(i,(16,9,34,15),YEL)
    box(i,(16,30,84,46),GRN); box(i,(44,26,86,38),GRN); box(i,(84,28,89,44),MET); dot(i,85,30,YEL[4],4,4)
    for cx,cy,r in ((27,47,19),(74,54,12)):
        ell(i,(cx-r,cy-r,cx+r,cy+r),BLK); ell(i,(cx-r//2,cy-r//2,cx+r//2,cy+r//2),YEL); ell(i,(cx-2,cy-2,cx+2,cy+2),MET)
        import math
        for a in range(k*22,360+k*22,45):
            x=cx+int((r-2)*math.cos(math.radians(a))); y=cy+int((r-2)*math.sin(math.radians(a))); dot(i,x-1,y-1,BLK[4],3,3)
    return rim(i)
strip('pig',[pig(0),pig(1)]); strip('sheep',[sheep(0),sheep(1)]);   strip('fence',[fence()]); strip('corn',[corn()]); strip('tractor',[tractor(0),tractor(1)])
s=Image.new("RGBA",(400,90),(14,24,20,255)); x=4
for n in ('pig','sheep','hay','mud','fence'):
    im=Image.open(f'../web/{n}.png'); s.alpha_composite(im,(x,4)) if x+im.width<400 else None; x+=im.width+2
a=Image.new("RGBA",(400,80),(14,24,20,255)); a.alpha_composite(Image.open('../web/corn.png'),(4,2)); a.alpha_composite(Image.open('../web/tractor.png'),(120,4))
m=Image.new("RGBA",(400,170)); m.paste(s,(0,0)); m.paste(a,(0,90)); m.resize((1200,510),0).save('props_preview.png')
