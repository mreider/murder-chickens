import math, random, os
F=int(os.environ.get("F",0))
OUT=f"frames/{F}"; os.makedirs(OUT,exist_ok=True)
from PIL import Image, ImageDraw
random.seed(7)
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
def ramp(s): return [rgb(c) for c in s.split()]
WHITE=ramp("6b6f9e 9ea6c9 cfd5ea eef1fb ffffff")
RED=ramp("5a0f22 8f1a2b c92a2a ef4b35 ff8a5c")
YEL=ramp("7a3d0c b86a0c eaa316 ffd23f fff09a")
GRN=ramp("0d3b2e 14704a 22a85a 5cea7a c4ffb0")
PUR=ramp("2a1150 4b2288 7a3cc4 b06bf0 e6c2ff")
MET=ramp("232840 434b6b 6b7597 9fa9c4 e2e8f6")
CYA=ramp("0b4a66 1280a0 22bcd0 7df9ff e4ffff")
BRN=ramp("2a1309 4a2412 70391a 9a5728 c8823f")
CRM=ramp("6e5238 a0805a cbb084 ead7a8 fff2cc")
BLK=ramp("0a0814 16121f 262034 3a3350 554d70")
PNK=ramp("7a2e4a b04c68 e07890 ffa6b4 ffd6dc")
BLU=ramp("101a4a 1d3484 2c5cc0 4f93ee a6d4ff")
DRK=rgb("120c1c")
BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def new(w,h): return Image.new("RGBA",(w,h),(0,0,0,0))
def part(img,mask,rmp,cx,cy,rx,ry,outline=True,flat=None):
    px=img.load(); m=mask.load(); W,H=img.size
    def on(x,y): return 0<=x<W and 0<=y<H and m[x,y]
    for y in range(H):
        for x in range(W):
            if not m[x,y]: continue
            nx=(x-cx)/max(rx,1); ny=(y-cy)/max(ry,1)
            z=math.sqrt(max(0,1-min(1,nx*nx+ny*ny)))
            l=-0.45*nx-0.62*ny+0.55*z
            v=(l+0.45)/1.45*(len(rmp)-1)+(BAYER[y%4][x%4]/16-0.5)*0.45
            i=max(1,min(len(rmp)-1,int(round(v))))
            if flat is not None: i=flat
            if outline and not all(on(x+a,y+b) for a,b in ((1,0),(-1,0),(0,1),(0,-1))): i=0
            px[x,y]=rmp[i]
def ell(img,box,rmp,**k):
    m=Image.new("1",img.size,0); ImageDraw.Draw(m).ellipse(box,fill=1)
    x0,y0,x1,y1=box; part(img,m,rmp,(x0+x1)/2,(y0+y1)/2,(x1-x0)/2+.5,(y1-y0)/2+.5,**k)
def poly(img,pts,rmp,**k):
    m=Image.new("1",img.size,0); ImageDraw.Draw(m).polygon(pts,fill=1)
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    part(img,m,rmp,(min(xs)+max(xs))/2,(min(ys)+max(ys))/2,(max(xs)-min(xs))/1.6+1,(max(ys)-min(ys))/1.6+1,**k)
def box(img,b,rmp,**k):
    x0,y0,x1,y1=b; poly(img,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],rmp,**k)
def dot(img,x,y,c,w=1,h=1): ImageDraw.Draw(img).rectangle((x,y,x+w-1,y+h-1),fill=c)
def rim(img):
    src=img.copy(); s=src.load(); p=img.load(); W,H=img.size
    for y in range(H):
        for x in range(W):
            if s[x,y][3]==0 and any(0<=x+a<W and 0<=y+b<H and s[x+a,y+b][3]==255 for a,b in ((1,0),(-1,0),(0,1),(0,-1))): p[x,y]=DRK
    return img

def glint(img,x,y,r,col=(255,255,255,255),tip=(125,249,255,255)):
    W,H=img.size
    def d(a,b,c):
        if 0<=a<W and 0<=b<H: img.putpixel((a,b),c)
    for k in range(1,r+1):
        for a,b in ((k,0),(-k,0),(0,k),(0,-k)): d(x+a,y+b,col if k<r else tip)
    d(x,y,col)
def chicken(level=1,step=0):
    i=new(40,36)
    # tail
    for pts,r in (([(10,18),(1,6),(8,8),(14,15)],WHITE),([(10,20),(0,13),(6,14),(14,18)],WHITE),([(11,23),(2,21),(8,19),(14,21)],WHITE)): poly(i,pts,r)
    big=level>1
    # legs
    for lx,o in ((15,-step),(22,step)):
        dot(i,lx+o,28,YEL[2],2,5); dot(i,lx+o,28,YEL[3],1,4); dot(i,lx+o-1,33,YEL[2],6,1); dot(i,lx+o+4,34,YEL[1]); dot(i,lx+o+1,34,YEL[1])
    ell(i,(7,13,31,30),WHITE)
    poly(i,[(21,18),(22,9),(30,8),(31,19),(27,23)],WHITE,outline=False)
    ell(i,(21,5,33,18),WHITE)
    # comb
    for b in ((22,2,26,7),(25,0,29,6),(28,2,32,7)): ell(i,b,RED)
    ell(i,(30,15,34,21),RED)
    poly(i,[(32,9),(38,12),(32,13)],YEL); poly(i,[(32,13),(36,14),(32,16)],YEL)
    # eye, red with glint, angry brow
    dot(i,27,9,DRK,4,4); dot(i,28,10,RED[3],2,2); dot(i,28,10,(255,255,255,255))
    for k in range(5): dot(i,26+k,7+(k>2),DRK)
    # chip
    box(i,(23,8,25,11),MET); dot(i,24,9,GRN[3]); dot(i,22,9,CYA[3]); dot(i,21,8,CYA[2])
    # wing
    ell(i,(10,17,24,27),WHITE)
    for k in range(3): dot(i,11+k*2,22+k,WHITE[1],7,1)
    if big:
        ell(i,(19,19,27,29),WHITE); dot(i,23,21,PNK[2],1,6)
    # harness and laser
    dot(i,17,16,BRN[2],2,10); dot(i,18,16,BRN[4],1,9)
    def gun(y):
        box(i,(14,y,30,y+4),MET); box(i,(29,y+1,37,y+3),MET,outline=False); dot(i,17,y+2,CYA[3],8,1); dot(i,37,y+1,PNK[2],2,3); dot(i,38,y+2,(255,255,255,255))
        dot(i,17+F,y+2,(255,255,255,255),2,1); dot(i,17+F,y+1,CYA[3])
    gun(20)
    if level>1: gun(26); dot(i,15,14,MET[3],8,2); dot(i,15,14,RED[3],2,1)
    rim(i)
    if F in (5,6,7): glint(i,37,22,(2,3,1)[F-5],tip=PNK[3])
    if F in (1,2,3): glint(i,28,10,(1,3,1)[F-1],tip=RED[4])
    return i

def alien(step=0):
    i=new(32,36)
    for a,b in (((10,26),(7-step,33)),((21,26),(24+step,33))):
        ImageDraw.Draw(i).line((a,b),fill=GRN[1],width=3); box(i,(b[0]-3,b[1],b[0]+2,b[1]+2),PUR)
    ImageDraw.Draw(i).line([(10,21),(4,24),(3,29-step)],fill=GRN[2],width=2)
    ImageDraw.Draw(i).line([(21,21),(27,24),(28,29+step-2)],fill=GRN[2],width=2)
    ell(i,(9,18,22,29),PUR); dot(i,14,22,YEL[3],3,3); dot(i,15,23,(255,255,255,255))
    ell(i,(3,2,28,21),GRN)
    for cx,d in ((10,1),(21,-1)):
        ell(i,(cx-5,9,cx+4,16),BLK); dot(i,cx-3,11,(255,255,255,255),2,1); dot(i,cx+d,13,RED[3],2,2)
    dot(i,13,18,GRN[0],6,1); dot(i,14,19,(255,255,255,255)); dot(i,17,19,(255,255,255,255))
    for x in (9,22): ImageDraw.Draw(i).line((x,4,x-3 if x<16 else x+3,0),fill=GRN[1]); dot(i,x-4 if x<16 else x+3,0,PNK[3] if F%4<2 else YEL[4],2,2)
    rim(i)
    if F in (3,4,5): glint(i,7,11,(1,2,1)[F-3],tip=RED[3]); glint(i,18,11,(1,2,1)[F-3],tip=RED[3])
    return i

def saucer(w=72,h=36,phase=0):
    i=new(72,36)
    ell(i,(22,1,49,24),CYA); ell(i,(30,8,41,20),GRN); dot(i,33,13,DRK,2,3); dot(i,37,13,DRK,2,3); dot(i,27,6,(255,255,255,255),5,2); dot(i,26,8,(255,255,255,255),2,3)
    ell(i,(1,14,70,29),MET); ell(i,(12,13,59,21),PUR)
    for k,x in enumerate(range(7,66,8)):
        c=[YEL,PNK,CYA][(k+phase+F//2)%3]; ell(i,(x-1,22,x+3,26),c,flat=4 if (k-F)%4==0 else None)
    ell(i,(24,27,47,33),MET); ell(i,(29,30,42,34),CYA,flat=4 if F%4<2 else None)
    rim(i)
    for k,x in enumerate(range(7,66,8)):
        if (k-F)%8==0: glint(i,x+1,23,3)
    if F in (0,1,2): glint(i,29,7,(2,4,2)[F])
    return i

def cow():
    i=new(48,34)
    for x in (10,16,29,35):
        box(i,(x,22,x+4,31),WHITE); box(i,(x,30,x+4,32),BLK)
    ImageDraw.Draw(i).line([(8,13),(3,17),(3,25)],fill=WHITE[1],width=2); ell(i,(1,24,5,29),BLK)
    ell(i,(6,8,39,27),WHITE)
    for b in ((11,9,20,17),(24,15,33,23),(8,18,13,24),(28,9,33,12)): ell(i,b,BLK,outline=False)
    ell(i,(20,23,29,29),PNK)
    poly(i,[(33,5),(30,1),(36,4)],CRM); poly(i,[(42,5),(46,1),(43,8)],CRM)
    ell(i,(31,5,36,9),PNK); ell(i,(33,4,45,19),WHITE); ell(i,(33,6,37,13),BLK,outline=False)
    ell(i,(35,13,47,22),PNK); dot(i,38,17,PNK[0],2,2); dot(i,43,17,PNK[0],2,2)
    for x in (37,42): dot(i,x,9,DRK,2,3); dot(i,x,9,(255,255,255,255))
    return rim(i)

def farmer():
    i=new(28,40)
    for a,b in (((11,27),(6,36)),((16,27),(22,34))):
        ImageDraw.Draw(i).line((a,b),fill=BLU[2],width=4); box(i,(b[0]-2,b[1],b[0]+4,b[1]+3),BRN)
    box(i,(8,15,19,28),RED)
    for y in (18,22): dot(i,9,y,RED[1],10,1)
    box(i,(10,20,17,29),BLU); dot(i,10,15,BLU[3],2,6); dot(i,16,15,BLU[3],2,6)
    ell(i,(8,5,19,16),PNK); dot(i,15,11,DRK,2,2); poly(i,[(10,13),(19,12),(17,19),(12,18)],CRM)
    ell(i,(3,4,25,9),YEL); ell(i,(8,0,19,8),YEL); dot(i,9,5,RED[2],10,1)
    ImageDraw.Draw(i).line([(17,19),(25,21)],fill=PNK[2],width=3)
    return rim(i)

def lerp(a,b,t): return tuple(int(a[k]+(b[k]-a[k])*t) for k in range(3))+(255,)
def sky(img,stops,h):
    p=img.load(); W=img.size[0]
    cs=[rgb(c) for c in stops.split()]; n=16
    for y in range(h):
        for x in range(W):
            t=y/max(1,h-1)*n + BAYER[y%4][x%4]/16-0.5
            t=max(0,min(n,round(t)))/n*(len(cs)-1); k=min(int(t),len(cs)-2)
            p[x,y]=lerp(cs[k],cs[k+1],t-k)
def stars(img,n,h):
    for _ in range(n):
        x,y=random.randrange(img.size[0]),random.randrange(h); c=rgb(random.choice(["ffffff","8c86c8","7df9ff","5d5a99","5d5a99","fff09a"])); dot(img,x,y,c)
        if random.random()<.06:
            for a,b in ((1,0),(-1,0),(0,1),(0,-1)): dot(img,x+a,y+b,rgb("6a66a8"))
def hill(img,base,amp,freq,ph,cols):
    p=img.load(); W,H=img.size; c=[rgb(s) for s in cols.split()]
    for x in range(W):
        top=int(base+amp*math.sin(x*freq+ph)+amp*.35*math.sin(x*freq*2.7+ph))
        for y in range(max(0,top),H):
            d=y-top; v=d/22+(BAYER[y%4][x%4]/16-0.5)*.8
            p[x,y]=c[0] if d<1 else c[max(1,min(len(c)-1,1+int(v)))]
        for _ in range((H-top)//9):
            y=random.randrange(max(0,top+2),max(top+3,H))
            if 0<=y<H: dot(img,x,y,c[0],1,2)
def cloud(img,x,y,w,rmp):
    l=new(*img.size)
    for k in range(7):
        r=w*random.uniform(.12,.22); cx=x+w*k/7+random.uniform(-3,3); cy=y+random.uniform(-r*.4,r*.3)
        ell(l,(int(cx-r),int(cy-r*.7),int(cx+r),int(cy+r*.7)),rmp,outline=False)
    img.alpha_composite(l)
def house(lit=True):
    i=new(90,74)
    box(i,(62,6,72,30),RED)
    for y in range(9,30,4): dot(i,63,y,RED[1],9,1)
    box(i,(12,32,78,70),CRM)
    for y in range(37,70,5): dot(i,13,y,CRM[1],65,1)
    poly(i,[(4,35),(28,10),(62,10),(86,35)],RED)
    for r,y in enumerate(range(14,35,4)):
        for x in range(8+(r%2)*4,84,8):
            if i.getpixel((x,y))[3] and i.getpixel((x,y))!=DRK: dot(i,x,y,RED[0],1,3)
        for x in range(6,85):
            if i.getpixel((x,y+3))[3]: dot(i,x,y+3,RED[1])
    for x in (19,59):
        box(i,(x,42,x+12,55),BRN); g=YEL if lit else CYA; box(i,(x+2,44,x+10,53),g,outline=False,flat=3); dot(i,x+6,44,BRN[1],1,10); dot(i,x+2,48,BRN[1],9,1); dot(i,x-1,56,BRN[3],15,2)
    box(i,(39,48,51,70),BRN); dot(i,45,50,BRN[1],1,19); dot(i,48,60,YEL[4],2,2)
    box(i,(8,69,82,73),MET)
    return rim(i)
def barn():
    i=new(64,60)
    poly(i,[(4,26),(12,10),(32,2),(52,10),(60,26),(60,58),(4,58)],RED)
    for x in range(9,60,6): dot(i,x,18,RED[1],1,40)
    for a,b in (((2,27),(12,9)),((12,9),(32,1)),((32,1),(52,9)),((52,9),(62,27))): ImageDraw.Draw(i).line((a,b),fill=CRM[3],width=2)
    box(i,(25,13,38,24),BRN); dot(i,28,17,YEL[2],8,6)
    box(i,(18,32,46,58),BRN)
    d=ImageDraw.Draw(i)
    for a,b in (((19,33),(32,57)),((32,33),(19,57)),((32,33),(45,57)),((45,33),(32,57)),((32,33),(32,57))): d.line((a,b),fill=CRM[3])
    d.rectangle((18,32,46,58),outline=CRM[3])
    return rim(i)
def coop():
    i=new(56,46)
    for x in (8,44): box(i,(x,34,x+3,45),BRN)
    box(i,(5,18,50,37),BRN)
    for x in range(10,50,6): dot(i,x,19,BRN[1],1,18)
    poly(i,[(1,20),(16,4),(40,4),(55,20)],RED)
    for y in (9,13,17): dot(i,14,y,RED[1],28,1)
    ell(i,(21,21,34,34),BLK); box(i,(21,28,34,37),BLK,flat=1,outline=False)
    d=ImageDraw.Draw(i); d.line((28,37,44,45),fill=BRN[4],width=3)
    for x in (32,36,40): dot(i,x,39+(x-32)//2,BRN[1],1,3)
    return rim(i)
def fence(img,x0,x1,y):
    for x in range(x0,x1,9):
        f=new(*img.size); poly(f,[(x,y+2),(x+2,y),(x+4,y+2),(x+4,y+14),(x,y+14)],CRM); img.alpha_composite(f)
    dot(img,x0,y+5,CRM[2],x1-x0,2); dot(img,x0,y+10,CRM[1],x1-x0,2)
def smoke(img,x,y):
    for k,(dx,dy,r) in enumerate(((0,0,3),(3,-6,4),(9,-12,5),(17,-17,6))):
        ell(img,(x+dx-r,y+dy-r,x+dx+r,y+dy+r),WHITE,outline=False)
def beam(img,cx,top,bot,w0,w1):
    l=new(*img.size); p=l.load()
    for y in range(top,bot):
        t=(y-top)/(bot-top); w=w0+(w1-w0)*t
        for x in range(int(cx-w),int(cx+w)):
            if 0<=x<img.size[0]:
                e=abs(x-cx)/w; a=int(60+90*e**3)
                if (y+int(t*40))%9<2: a+=50
                p[x,y]=(125,249,255,a)
    img.alpha_composite(l)
    for _ in range((bot-top)//3): dot(img,cx+random.randint(-w0,w0),random.randint(top,bot-1),(228,255,255,255))
def put(img,s,x,y): img.alpha_composite(s,(x,y))
def save(img,name,scale=3): img.resize((img.width*scale,img.height*scale),Image.NEAREST).save(f"{OUT}/{name}.png")
def twinkle(img,pts):
    for k,(x,y) in enumerate(pts):
        r=(0,1,2,3,2,1,0,0)[(F+k*3)%8]
        if r: glint(img,x,y,r)

# title
t=new(320,240); sky(t,"07051a 171040 3a1f66 7a3a78",190); stars(t,170,130)
ell(t,(24,58,56,90),CRM,outline=False)
for c in ((33,68,3),(45,78,4),(40,64,2)): ell(t,(c[0]-c[2],c[1]-c[2],c[0]+c[2],c[1]+c[2]),CRM,outline=False,flat=2)
cl=ramp("140d30 221848 342464 4a3480 6a4a9a")
cloud(t,-10,108,100,cl); cloud(t,200,92,130,cl)
hill(t,150,9,.021,1.0,"4a6a8a 24405c 1a2f4a 14243a")
hill(t,172,11,.017,3.6,"4fae62 2a7a48 1f5f40 184a36 123a2c")
smoke(t,118,100); put(t,house(),52,106)
put(t,barn(),150,125); fence(t,4,56,168); fence(t,210,250,176)
beam(t,263,110,200,12,30); put(t,saucer(),227,80); put(t,cow(),240,140)
hill(t,212,5,.03,.4,"3c9050 1f5a38 17442e 113424 0c261c")
put(t,chicken(),22,190); put(t,cow(),262,187)
twinkle(t,[(36,44),(78,12),(246,20),(300,52),(214,44),(40,108)])
save(t,"title")

# story panels 128x66
def panel(stops="3f8fe0 7ec8f0 d8f2ff"):
    i=new(128,66); sky(i,stops,66); return i
H=house(False); Hs=H.resize((56,46),Image.NEAREST)
def ground(i): hill(i,50,4,.05,2.0,"6cc860 3c9a48 2c7c3e 226034")
p=panel(); ell(p,(104,6,118,20),YEL,outline=False); cloud(p,8,14,42,WHITE); ground(p); smoke(p,76,19); put(p,Hs,36,14); fence(p,2,34,48); save(p,"s1")
p=panel("0d0a22 33205a 6a3a6a"); d=ramp("08060f 120d24 1e1638 30244e 443466")
ground(p); put(p,house().resize((56,46),Image.NEAREST),36,14); cloud(p,-6,8,70,d); cloud(p,58,12,80,d); save(p,"s2")
p=panel("07051a 171040 3a1f66"); stars(p,40,44); ground(p); beam(p,64,16,60,7,22); put(p,saucer().resize((48,24),Image.NEAREST),40,0); put(p,cow().resize((36,26),Image.NEAREST),46,30); save(p,"s3")
p=panel("0b0824 241650 4a2a66"); stars(p,25,30); ground(p); put(p,coop(),70,13); put(p,farmer(),22,22); put(p,chicken(),46,29)
for y in (34,40,46): dot(p,6,y,WHITE[3],13,1)
save(p,"s4")
p=panel("0b0824 241650 4a2a66"); put(p,barn().resize((36,34),Image.NEAREST),46,1)
box(p,(0,34,127,39),BRN); box(p,(2,39,125,65),ramp("041518 082a30 0c3c42 10505a 16666a"),outline=False)
dot(p,54,34,DRK,20,6)
for x in (10,86): box(p,(x,53,x+32,56),MET); box(p,(x+2,56,x+5,65),MET); box(p,(x+27,56,x+30,65),MET)
box(p,(14,43,30,52),MET); dot(p,16,45,GRN[3],13,5); box(p,(92,44,100,52),CYA); box(p,(104,47,112,52),PUR); put(p,chicken().resize((30,27),Image.NEAREST),50,39); save(p,"s5")
p=panel("041518 0c3c42 16666a")
for x in range(0,128,16): dot(p,x,0,rgb("10505a"),1,66)
for y in range(0,66,16): dot(p,0,y,rgb("10505a"),128,1)
c=chicken().resize((60,54),Image.NEAREST); put(p,c,16,8)
dot(p,74,42,PNK[2],54,3); dot(p,74,43,(255,255,255,255),54,1); save(p,"s6")

# arena 320x214 (frame)
a=new(320,200); px=a.load()
for y in range(200):
    for x in range(320):
        v=random.random(); px[x,y]=rgb("0b0a16") if v>.08 else rgb("12101f")
for _ in range(260):
    x,y=random.randrange(8,310),random.randrange(8,190); c=rgb(random.choice(["14281f","1a3326","221c33"])); dot(a,x,y,c,1,3); dot(a,x+2,y+1,c,1,2)
stone=ramp("1a1430 2e2650 463c74 655aa0 9a8fd0")
for x in range(0,320,16): box(a,(x,0,x+15,7),stone); box(a,(x,192,x+15,199),stone)
for y in range(8,192,14):
    box(a,(0,y,7,min(y+13,191)),stone); box(a,(312,y,319,min(y+13,191)),stone)
al=[alien(0),alien(2)]
for k,(x,y) in enumerate(((22,20),(52,44),(24,86),(268,24),(282,70),(250,146),(284,156),(32,152),(70,154),(232,40))): put(a,al[k%2],x,y)
for k,(x,y) in enumerate(((118,14),(206,124),(14,128))): put(a,saucer(phase=k).resize((48,24),Image.NEAREST),x,y)
put(a,cow(),82,66); put(a,cow(),196,156)
put(a,chicken(),142,100)
def bolt(x,y,dx,dy):
    for k in range(9): dot(a,x+dx*k,y+dy*k,PNK[2] if k<6 else PNK[3],2,2)
    dot(a,x+dx*9,y+dy*9,(255,255,255,255),2,2)
for x in (184,206,228): bolt(x,121,1,0)
for k in range(3): bolt(178+k*18,106-k*18,1,-1)
def burst(cx,cy):
    for ang in range(0,360,30):
        for r in range(4,14,2):
            c=[(255,255,255,255),YEL[4],YEL[3],RED[3],RED[2]][(r-4)//2]; rr=r+(3 if ang%60==0 else 0)
            dot(a,int(cx+math.cos(math.radians(ang))*rr),int(cy+math.sin(math.radians(ang))*rr),c,2,2)
    ell(a,(cx-3,cy-3,cx+3,cy+3),YEL,outline=False,flat=4)
burst(252,122)
pass
if F%2: glint(a,252,122,9,tip=YEL[3])
save(a,"arena")

# upgrade art
u=new(214,80)
put(u,chicken(1),10,26)
poly(u,[(70,42),(92,42),(92,34),(112,48),(92,62),(92,54),(70,54)],GRN)
put(u,chicken(2).resize((80,72),Image.NEAREST),126,4)
save(u,"upgrade")

# icons
save(chicken(),"icon_chicken",2); save(alien(),"icon_alien",2); save(cow(),"icon_cow",2)
# sprite sheet, native size
sh=new(256,120)
for k,s in enumerate((chicken(1,0),chicken(1,2),chicken(2,0),chicken(2,2))): put(sh,s,k*40,0)
for k,s in enumerate((alien(0),alien(2),cow())): put(sh,s,[0,32,64][k],38)
put(sh,farmer(),116,38); put(sh,saucer(phase=0),0,80); put(sh,saucer(phase=1),72,80); put(sh,saucer(phase=2),144,80)
sh.save(f"{OUT}/sheet.png")
save(sh,"sheet_preview",4)
