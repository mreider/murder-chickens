# farm pieces used by the cutscenes, drawn with the same code as the storyboard
from PIL import Image
exec(open('gen.py').read().split('# title')[0])
for name,im in (('house',house()),('house_day',house(False)),('barn',barn()),('coop',coop()),('farmer',farmer())):
    im.save('../web/%s.png'%name); print(name,im.size)
for name,cols in (('cloud_white',WHITE),('cloud_dark',ramp("08060f 120d24 1e1638 30244e 443466"))):
    i=new(160,80); cloud(i,35,30,90,cols); b=i.getbbox(); i=i.crop(b); i.save('../web/%s.png'%name); print(name,i.size)
v=Image.new('RGBA',(400,90),(20,30,60,255)); x=2
for n in ('house','house_day','barn','coop','farmer','cloud_white'):
    im=Image.open('../web/%s.png'%n); v.alpha_composite(im,(x,2)); x+=im.width+3
v.resize((v.width*3,v.height*3),0).save('/tmp/story_art.png')

# the farmer, with arms that start at his shoulders
def farmer2():
    i=new(34,44); D=ImageDraw.Draw(i)
    for x0,x1 in ((12,9),(20,23)):
        D.line([(x0+1,31),(x1+1,40)],fill=BLU[2],width=5); box(i,(x1-2,39,x1+4,42),BRN)
    box(i,(10,19,23,32),RED)
    for y in (23,27): dot(i,11,y,RED[1],12,1)
    box(i,(12,24,21,33),BLU); dot(i,12,19,BLU[3],2,6); dot(i,20,19,BLU[3],2,6); dot(i,12,24,YEL[4]); dot(i,21,24,YEL[4])
    for sx,hx in ((10,5),(23,28)):                     # shoulder to wrist, then a hand
        D.line([(sx,21),(hx,30)],fill=RED[2],width=4); D.line([(sx,21),(hx,28)],fill=RED[3],width=1); ell(i,(hx-2,29,hx+2,34),PNK)
    ell(i,(10,7,23,20),PNK)
    dot(i,13,12,DRK,2,2); dot(i,19,12,DRK,2,2); dot(i,16,14,PNK[1],2,2)
    poly(i,[(11,16),(22,16),(20,21),(16,23),(13,21)],WHITE); dot(i,14,17,WHITE[1],6,1)
    ell(i,(4,6,29,11),YEL); ell(i,(9,0,24,10),YEL); dot(i,10,7,RED[2],14,1)
    return rim(i)
# an ordinary hen: round, fluffy, no hardware at all
def fluffy(step):
    i=new(28,26)
    for x,o in ((11,-step),(17,step)): dot(i,x+o,21,YEL[2],2,3); dot(i,x+o-1,24,YEL[2],5,1)
    for b in ((2,7,10,15),(1,11,9,18),(4,8,22,23),(3,12,14,22),(12,11,23,22),(12,3,24,15),(6,16,13,23),(16,16,22,22)): ell(i,b,WHITE)
    ell(i,(7,9,21,21),WHITE,outline=False); ell(i,(13,4,23,14),WHITE,outline=False)
    for b in ((15,1,18,5),(17,0,21,5),(20,2,22,6)): ell(i,b,RED)
    dot(i,19,7,DRK,3,3); dot(i,20,7,(255,255,255,255))
    poly(i,[(23,9),(27,11),(23,13)],YEL); dot(i,22,13,RED[3],2,2); dot(i,18,11,PNK[3],2,1)
    dot(i,8,15,WHITE[2],6,1); dot(i,9,17,WHITE[2],5,1)
    return rim(i)
f=farmer2(); f.save('../web/farmer.png')
h=new(56,26); h.alpha_composite(fluffy(0),(0,0)); h.alpha_composite(fluffy(1),(28,0)); h.save('../web/fluffy.png')
v=Image.new('RGBA',(96,48),(40,60,80,255)); v.alpha_composite(f,(2,2)); v.alpha_composite(h,(38,18)); v.resize((960,480),0).save('/tmp/fh.png')
