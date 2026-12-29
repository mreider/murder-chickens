import os,math,random,shutil,zipfile
from PIL import Image, ImageDraw
# load sprite definitions only (no scene rendering)
G=open('gen.py').read().split('def lerp')[0]
R=open('roster.py').read()
R=R[R.index('STL=ramp'):R.index('HENS=[')]
# better muscle hen
a=R.index('def h3():'); b=R.index('def h4():')
R=R[:a]+'''def h3():
    i=base(False)
    ell(i,(8,23,24,38),WHITE)
    ell(i,(16,28,39,41),WHITE); line(i,[(30,31),(31,39)],WHITE[1])
    for x in (17,29): ell(i,(x,35,x+9,42),CRM)
    ell(i,(9,26,23,37),WHITE); ell(i,(19,31,32,39),WHITE); line(i,[(13,30),(19,29)],WHITE[1])
    box(i,(27,19,39,20),RED,outline=False); line(i,[(27,19),(21,17),(18,21)],RED[2],2)
    barrel(i,29,31,48,31,7,GRN[3]); box(i,(33,29,37,40),STL); rim(i)
    if F in (2,3,4): glint(i,49,34,(2,3,2)[F-2],tip=GRN[3])
    return i
'''+R[b:]
src=G.replace('    gun(20)\n    if level>1:','    if not NOGUN: gun(20)\n    if level>1:')
NOGUN=False
exec(src+R)
random.seed(3)

def pad(s,W,H,dx=0,dy=0):
    i=Image.new("RGBA",(W,H),(0,0,0,0))
    x=(W-s.width)//2+dx; y=H-s.height-4+dy
    i.paste(s,(x,y),s); return i
def walk(s,hip,x0,split,x1,k):
    bob=(0,-1,0,-1)[k]
    pose=[((2,0),(-2,0)),((0,0),(0,-2)),((-2,0),(2,0)),((0,-2),(0,0))][k]
    out=Image.new("RGBA",s.size,(0,0,0,0))
    low=s.crop((0,hip,s.width,s.height))
    keep=low.copy(); ImageDraw.Draw(keep).rectangle((x0,0,x1-1,keep.height),fill=(0,0,0,0)); out.alpha_composite(keep,(0,hip))
    for (dx,dy),(l,r) in zip(pose,((x0,split),(split,x1))):
        leg=s.crop((l,hip-1,r,s.height)); out.paste(leg,(l+dx,hip-1+dy),leg)
    body=s.crop((0,0,s.width,hip+1)); out.alpha_composite(body,(0,0) if bob==0 else (0,0),(0,-bob))
    return out
def tint(s,col,t):
    a=s.getchannel("A"); c=Image.new("RGBA",s.size,col+(255,))
    o=Image.blend(s,c,t); o.putalpha(a); return o
def tips(s):
    box_=s.getbbox(); px=s.load(); x=box_[2]-2
    ys=[y for y in range(s.height) if px[x,y][3]]
    runs=[]
    for y in ys:
        if runs and y-runs[-1][-1]<=2: runs[-1].append(y)
        else: runs.append([y])
    return [(box_[2]-1,r[len(r)//2]) for r in runs][:3]
def explode(s,k,n,feathers=False):
    W,H=s.size; out=Image.new("RGBA",(W,H),(0,0,0,0))
    bb=s.getbbox(); cx,cy=(bb[0]+bb[2])//2,(bb[1]+bb[3])//2
    if k==0: return tint(s,(255,255,255),.85)
    rnd=random.Random(11); t=k/(n-1); B=5
    for y in range(bb[1],bb[3],B):
        for x in range(bb[0],bb[2],B):
            ch=s.crop((x,y,x+B,y+B))
            if not ch.getbbox() or rnd.random()<t*.8: continue
            dx=(x+2-cx)*t*1.4+rnd.uniform(-2,2); dy=(y+2-cy)*t*1.4+t*t*8
            if t<.45: ch=tint(ch,(255,190,60),.5)
            out.paste(ch,(int(x+dx),int(y+dy)),ch)
    d=ImageDraw.Draw(out)
    if k<3:
        r=(bb[2]-bb[0])*(.18+.12*k)
        for rr,c in ((r,(239,75,53,255)),(r*.65,(255,210,63,255)),(r*.3,(255,255,255,255))):
            d.ellipse((cx-rr,cy-rr,cx+rr,cy+rr),fill=c)
    for j in range(14):
        a=j*.449*math.pi; dist=(8+rnd.random()*(bb[2]-bb[0])*.6)*(t+.2)
        x=int(cx+math.cos(a)*dist); y=int(cy+math.sin(a)*dist+t*t*6)
        if feathers: d.line((x,y,x+2,y+1),fill=(238,241,251,255))
        else: d.rectangle((x,y,x+(1-t>.4),y+(1-t>.4)),fill=(255,240,154,255))
    return out
def spawn(s,k,n):
    W,H=s.size; out=Image.new("RGBA",(W,H),(0,0,0,0)); t=1-k/(n-1)
    for y in range(H):
        row=s.crop((0,y,W,y+1))
        if not row.getbbox(): continue
        out.alpha_composite(tint(row,(125,249,255),t),(0,0) if t==0 else (0,0)) if False else None
        r=tint(row,(125,249,255),t); off=int((1 if y%2 else -1)*t*t*W*.7)
        out.paste(r,(off,y),r)
    return out

FPS={"idle":6,"walk":10,"attack":14,"hurt":12,"die":14,"spawn":14,"loop":10,"beamed":8,"run":10}
ONCE={"attack","hurt","die","spawn"}
groups={}
def character(group,name,fn,W,H,legs=None,shots=None,feathers=False,atk="recoil"):
    global F
    anims={}
    idle=[]
    for k in range(4):
        F=k*2; idle.append(pad(fn(),W,H,dy=0))
    anims["idle"]=idle
    w=[]
    for k in range(4):
        F=(k*2+1)%8
        s=fn()
        if legs: w.append(pad(walk(s,*legs,k),W,H))
        else: w.append(pad(s,W,H,dy=(0,-1,-2,-1)[k]))
    anims["walk"]=w
    F=6; s=fn(); at=[]
    for k in range(4):
        dx=(-1,2,4,1)[k] if atk=="lunge" else (1,-3,-2,0)[k]
        f=pad(s,W,H,dx=dx)
        pts=tips(f)
        if shots=="belly": bb=f.getbbox(); pts=[((bb[0]+bb[2])//2,bb[3]-3)]
        for x,y in pts:
            r=(2,6,4,1)[k]; col=(255,59,107,255) if group=="hens" else (92,255,143,255)
            if k in (1,2): ImageDraw.Draw(f).ellipse((x-r//2,y-r//2,x+r//2,y+r//2),fill=(255,240,154,255))
            glint(f,min(x,W-r-1),y,r,tip=col)
        at.append(f)
    anims["attack"]=at
    base_=pad(s,W,H)
    anims["hurt"]=[tint(pad(s,W,H,dx=-2),(255,255,255),.8),tint(pad(s,W,H,dx=1),(255,40,60),.55)]
    anims["die"]=[explode(base_,k,8,feathers) for k in range(8)]
    anims["spawn"]=[spawn(base_,k,6) for k in range(6)]
    groups.setdefault(group,[]).append((name,anims))

HL=(39,16,26,40)
for n,fn in (("rookie",h1),("twin",h2),("thigh",h3),("spread",h4),("armored",h5),("piercer",h6),("rocket",h7)):
    character("hens",n,fn,72,60,legs=HL,feathers=True)
for n,fn,l,at in (("grunt",grunt,(39,8,24,40),"lunge"),("snatcher",snatcher,(32,0,24,48),"lunge"),("brute",brute,(39,8,23,40),"lunge"),("spitter",spitter,(38,0,23,48),"recoil"),("probe",probe,None,"recoil"),("tinbull",tinbull,(38,0,24,48),"lunge")):
    character("aliens",n,fn,64,60,legs=l,atk=at)
for n,fn in (("scout",scout),("raider",raider),("bomber",bomber)):
    character("ships",n,fn,96,60,shots=None if n=="raider" else "belly")
for n,fn,l in (("rooster",rooster,(62,20,40,58)),("mother",mother,None),("mecha",mecha,(62,20,40,58)),("farmer_boss",farmerboss,(58,20,40,58))):
    character("bosses",n,fn,104,88,legs=l,shots="belly" if n=="mother" else None,atk="lunge" if n=="farmer_boss" else "recoil")

# cows and farmer
F=0
c=cow(); fm=farmer()
ex=[("cow",{"idle":[pad(c,56,44)],"walk":[pad(walk(c,27,0,24,48,k),56,44) for k in range(4)],
  "beamed":[pad(c.rotate((-12,0,12,0)[k],Image.NEAREST,expand=False),56,44,dy=(-1,-3,-5,-3)[k]) for k in range(4)]}),
  ("farmer",{"run":[pad(walk(fm,29,0,14,28,k),40,48) for k in range(4)]})]
groups["farm"]=ex
# effects
def fx(n,w,h,draw):
    out=[]
    for k in range(n):
        i=Image.new("RGBA",(w,h),(0,0,0,0)); draw(i,k); out.append(i)
    return out
def bolt(cols):
    def d(i,k):
        dr=ImageDraw.Draw(i); dr.rectangle((1,2,14,5),fill=cols[0]); dr.rectangle((4,3,14,4),fill=(255,255,255,255)); dr.rectangle((14-(k%2)*2,1,15,6),fill=cols[1])
    return d
def glob_(i,k): ell(i,(2+k%2,2,11-k%2,11),GRN); dot(i,4,4,(255,255,255,255),2,2)
def mine(i,k): 
    ell(i,(3,3,12,12),STL); 
    for x,y in ((7,0),(7,14),(0,7),(14,7)): dot(i,x,y,MET[3],2,2)
    dot(i,6,6,RED[3] if k%2 else YEL[4],4,4)
def egg(i,k):
    ell(i,(8,3,19,12),CRM); dot(i,12,5,(255,255,255,255),3,2); l=3+k%3*2
    ImageDraw.Draw(i).polygon([(8,5),(8-l,8),(8,10)],fill=(247,132,28,255)); dot(i,6,7,(255,240,154,255),2,2)
boomsrc=Image.new("RGBA",(48,48),(0,0,0,0)); ell(boomsrc,(12,12,35,35),ORG)
groups["fx"]=[("fx",{"bolt":fx(2,16,8,bolt([(255,59,107,255),(255,166,180,255)])),"pierce":fx(2,16,8,bolt([(34,188,208,255),(228,255,255,255)])),
 "enemy_bolt":fx(2,16,8,bolt([(34,168,90,255),(196,255,176,255)])),"acid":fx(2,14,14,glob_),"mine":fx(2,16,16,mine),"rocket_egg":fx(3,22,16,egg),
 "explosion":[explode(boomsrc,k,8) for k in range(8)]})]
FPS.update({"bolt":12,"pierce":12,"enemy_bolt":12,"acid":8,"mine":4,"rocket_egg":12,"explosion":16}); ONCE.add("explosion")

# ---- write Defold-ready folders
ROOT='pack/assets'; shutil.rmtree('pack',ignore_errors=True)
def atlas(group,items):
    out=[]
    for name,anims in items:
        os.makedirs(f'{ROOT}/sprites/{group}/{name}',exist_ok=True)
        for an,frs in anims.items():
            aid=an if group=="fx" else f"{name}_{an}"
            block=[f'animations {{\n  id: "{aid}"']
            for k,f in enumerate(frs):
                p=f'sprites/{group}/{name}/{aid}_{k}.png'; f.save(f'{ROOT}/{p}')
                block.append(f'  images {{\n    image: "/assets/{p}"\n  }}')
            block.append(f'  playback: {"PLAYBACK_ONCE_FORWARD" if an in ONCE else "PLAYBACK_LOOP_FORWARD"}\n  fps: {FPS[an]}\n}}')
            out.append("\n".join(block))
    open(f'{ROOT}/{group}.atlas','w').write("\n".join(out)+"\nmargin: 0\nextrude_borders: 2\ninner_padding: 0\n")
for g,items in groups.items(): atlas(g,items)
os.makedirs(f'{ROOT}/backgrounds'); os.makedirs(f'{ROOT}/tiles')
for n in ("title","arena","s1","s2","s3","s4","s5","s6"):
    im=Image.open(f'frames/0/{n}.png'); im.resize((im.width//3,im.height//3),Image.NEAREST).save(f'{ROOT}/backgrounds/{n}.png')
w=Image.new("RGBA",(16,8),(0,0,0,0)); box(w,(0,0,15,7),ramp("1a1430 2e2650 463c74 655aa0 9a8fd0")); w.save(f'{ROOT}/tiles/wall.png')
fl=Image.new("RGBA",(64,64),rgb("0b0a16"))
for _ in range(60): dot(fl,random.randrange(62),random.randrange(60),rgb(random.choice(["14281f","1a3326","221c33","12101f"])),1,3)
fl.save(f'{ROOT}/tiles/floor.png')
open('pack/README.txt','w').write("""MURDERCHICKENS ART PACK
Copy the assets folder into the root of your Defold project.
Atlases: hens, aliens, ships, bosses, farm, fx. Animation ids are name_action, e.g. rookie_walk.
fx ids have no prefix: bolt, pierce, enemy_bolt, acid, mine, rocket_egg, explosion.
Art faces right. Flip horizontally to face left. Up and down reuse the side walk.
Set default texture filtering to nearest in game.project and draw at 3x.
backgrounds/arena.png is a mockup with characters in it. Build the real arena from tiles/.
""")
with zipfile.ZipFile('murderchickens_art_pack.zip','w',zipfile.ZIP_DEFLATED) as z:
    for d,_,fs in os.walk('pack'):
        for f in fs: z.write(os.path.join(d,f),os.path.relpath(os.path.join(d,f),'pack'))
print(sum(len(f) for _,a in [x for v in groups.values() for x in v] for f in a.values()),"frames",os.path.getsize('murderchickens_art_pack.zip'))

# ---- animated preview boards (12-frame master loop)
def preview(name,items,cols,cw,ch,scale):
    out=[]
    for t in range(12):
        im=Image.new("RGBA",(cw*len(cols),ch*len(items)),(13,10,26,255))
        for r,(n,anims) in enumerate(items):
            for c,an in enumerate(cols):
                fr=anims.get(an)
                if not fr: continue
                k=t%len(fr) if an not in ONCE else min(t,len(fr)-1)
                if an=="hurt": k=(t//2)%2 if t<6 else None
                if an=="attack" and t%6>3: k=0
                elif an=="attack": k=t%6
                d=ImageDraw.Draw(im); d.rectangle((c*cw+1,r*ch+1,(c+1)*cw-2,(r+1)*ch-2),fill=(21,18,46,255))
                f=fr[k] if k is not None else anims["idle"][0]
                im.alpha_composite(f,(c*cw+(cw-f.width)//2,r*ch+(ch-f.height)//2))
        out.append(im.convert("RGB").resize((im.width*scale,im.height*scale),Image.NEAREST))
    m=Image.new("RGB",(out[0].width,out[0].height*12))
    for k,x in enumerate(out): m.paste(x,(0,k*x.height))
    pal=m.quantize(255,dither=Image.Dither.NONE)
    q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in out]
    q[0].save(f'prev_{name}.gif',save_all=True,append_images=q[1:],duration=110,loop=0); out[0].save(f'prev_{name}.png')
    print(name,out[0].size,os.path.getsize(f'prev_{name}.gif'))
COLS=["idle","walk","attack","hurt","die","spawn"]
preview("hens",groups["hens"],COLS,76,62,2)
preview("aliens",groups["aliens"]+groups["ships"],COLS,100,62,2)
preview("bosses",groups["bosses"],COLS,104,88,2)
