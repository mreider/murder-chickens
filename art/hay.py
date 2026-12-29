from PIL import Image, ImageDraw
import random
random.seed(8)
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
EDGE=rgb("2e2110"); DEEP=rgb("6b5326"); MID=rgb("a08240"); LIT=rgb("bfa256"); PALE=rgb("dcc682"); TOP=rgb("c9ae62"); TWINE=rgb("5a2f14")
def bale(worn):
    W,H=34,30; im=Image.new("RGBA",(W,H),(0,0,0,0))
    # lumpy rounded body, pinched where the twine bites in
    top=[];bot=[]
    for x in range(2,32):
        round_ = 3 if x in (2,31) else 2 if x in (3,30) else 1 if x in (4,29) else 0
        pinch = 2 if x in (10,23) else 1 if x in (9,11,22,24) else 0
        top.append(4+round_+pinch+random.choice((-1,0,0,1))); bot.append(27-round_-pinch+random.choice((-1,0,0,1)))
    px=im.load()
    for i,x in enumerate(range(2,32)):
        t,u=top[i],bot[i]
        for y in range(t,u+1):
            c = LIT if y<t+6 else MID if y<u-5 else DEEP
            px[x,y]=c
        px[x,t-1]=EDGE; px[x,u+1]=EDGE
    for y in range(top[0],bot[0]+1): px[1,y]=EDGE
    for y in range(top[-1],bot[-1]+1): px[32,y]=EDGE
    d=ImageDraw.Draw(im)
    for _ in range(170):                      # loose straw, every which way
        x=random.randrange(3,30); t,u=top[x-2],bot[x-2]; y=random.randrange(t,u+1)
        c=random.choice([PALE,PALE,PALE,LIT,MID] if y<t+7 else [LIT,PALE,DEEP,MID,DEEP,EDGE if y>u-6 else LIT])
        dx=random.choice((2,3,4,5)); dy=random.choice((-2,-1,0,1,2))
        d.line((x,y,min(30,x+dx),max(t,min(u,y+dy))),fill=c)
    for x in (10,23):
        t,u=top[x-2],bot[x-2]
        if worn and x==23: d.line((x,t,x+3,t+6),fill=TWINE); d.line((x-3,u-3,x,u),fill=TWINE)
        else: d.line((x,t,x,u),fill=TWINE); d.line((x+1,t+1,x+1,u-1),fill=DEEP)
    for _ in range(46 if worn else 30):       # straws sticking out all round
        side=random.choice('ttttbblr'); 
        if side in 'tb':
            x=random.randrange(3,31); y=top[x-2] if side=='t' else bot[x-2]; dx,dy=random.choice((-3,-2,-1,1,2,3)), (-random.choice((2,3,4)) if side=='t' else random.choice((1,2)))
        else:
            x=2 if side=='l' else 31; y=random.randrange(9,24); dx,dy=(-2 if side=='l' else 2), random.choice((-2,-1,0,1,2))
        d.line((x,y,max(0,min(33,x+dx)),max(0,min(29,y+dy))),fill=random.choice((PALE,PALE,LIT,MID)))
    if worn:
        for _ in range(30):
            x,y=random.randrange(12,30),random.randrange(8,25)
            if px[x,y][3]: d.point((x,y),fill=EDGE)
    return im
s=Image.new("RGBA",(68,30),(0,0,0,0)); s.paste(bale(False),(0,0)); s.paste(bale(True),(34,0)); s.save('../web/hay.png')
b=Image.new("RGBA",(120,80),rgb("10261c"))
for gx,gy in ((0,0),(1,0),(2,0),(0,1),(0,2),(1,2)): b.alpha_composite(bale(False),(8+gx*32,3+gy*24))
b.resize((720,480),0).save('hay_preview.png')
