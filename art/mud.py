import random
from PIL import Image, ImageDraw
random.seed(4)
def c(h,a=255): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(a,)
# wet puddle: irregular edge, dark water, pale sky reflections
im=Image.new('RGBA',(80,40),(0,0,0,0)); d=ImageDraw.Draw(im)
blobs=[(8,8,58,34),(30,4,74,30),(3,16,34,33),(44,18,77,37),(18,12,62,38)]
for b in blobs: d.ellipse((b[0]-2,b[1]-2,b[2]+2,b[3]+2),fill=c('2b1c12'))
for b in blobs: d.ellipse(b,fill=c('5a3b22'))
for b in ((14,13,52,30),(36,9,68,26),(30,18,66,33)): d.ellipse(b,fill=c('43301f'))
for x,y,w in ((20,16,14),(24,19,7),(46,13,15),(52,16,6),(40,27,12),(14,26,6)): d.line((x,y,x+w,y),fill=c('8fb0c8'))
for x,y in ((27,16),(58,13),(47,27)): d.point((x,y),fill=c('e8f4ff'))
for x,y,r in ((2,9,2),(70,5,1),(76,14,2),(12,37,1),(66,38,1)): d.ellipse((x-r,y-r,x+r,y+r),fill=c('5a3b22'))
im.save('../web/mud.png')
# cow patty: a small steaming swirl
p=Image.new('RGBA',(22,18),(0,0,0,0)); d=ImageDraw.Draw(p)
for box,col in (((1,10,20,17),'5b3a1c'),((4,7,17,13),'6f4a22'),((7,4,14,10),'86592a')):
    d.ellipse((box[0]-1,box[1]-1,box[2]+1,box[3]+1),fill=c('1c1008')); d.ellipse(box,fill=c(col)); d.line((box[0]+3,box[1]+1,box[0]+6,box[1]+1),fill=c('b98a4a'))
d.line((11,1,11,4),fill=c('6f4a22')); d.point((12,1),fill=c('86592a'))
p.save('../web/patty.png')
# pig caked in mud
pig=Image.open('../web/pig.png').convert('RGBA'); px=pig.load()
for y in range(pig.height):
    for x in range(pig.width):
        r,g,b,a=px[x,y]
        if a and (r+g+b)>150:
            k=.85 if (y>19 or random.random()<.22) else .25
            px[x,y]=(int(r*(1-k)+105*k),int(g*(1-k)+70*k),int(b*(1-k)+40*k),a)
pig.save('../web/muddy_pig.png')
v=Image.new('RGBA',(80+22+96+16,44),c('10261c'))
v.alpha_composite(im,(2,2)); v.alpha_composite(p,(86,14)); v.alpha_composite(pig,(112,4))
v.resize((v.width*5,v.height*5),0).save('mud_preview.png')
