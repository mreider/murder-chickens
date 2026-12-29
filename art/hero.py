# The close-up of the finished chicken for the last intro scene
from PIL import Image
exec(open('gen.py').read().split('# title')[0])
i=new(170,140)
def line(a,b,c,w=1): ImageDraw.Draw(i).line((a,b),fill=c,width=w)
# neck and chest, with hackle feathers
poly(i,[(40,62),(84,56),(92,86),(112,139),(8,139),(22,100)],WHITE)
for x,y,l in ((34,88,16),(44,98,20),(30,108,18),(56,104,16),(40,118,20),(66,116,14),(24,124,14),(54,126,13),(46,76,14),(58,86,14),(72,96,12)):
    poly(i,[(x,y),(x+6,y+2),(x-4,y+l)],WHITE)
# comb
for b in ((40,4,58,32),(53,0,74,28),(70,3,90,30),(84,12,99,34)): ell(i,b,RED)
ell(i,(36,18,54,40),RED)
# head
ell(i,(34,18,102,84),WHITE)
# wattle
ell(i,(86,70,102,100),RED); ell(i,(96,68,108,88),RED)
# beak
poly(i,[(96,42),(120,46),(138,58),(141,66),(132,62),(96,64)],YEL)
poly(i,[(96,66),(128,66),(118,74),(98,76)],YEL)
line((97,65),(130,65),DRK,2); dot(i,112,52,YEL[0],4,2)
# steel plate and cyber eye
poly(i,[(62,32),(94,30),(100,48),(92,62),(70,60),(60,48)],MET)
for bx,by in ((65,36),(92,35),(68,55),(91,55)): dot(i,bx,by,MET[4],2,2); dot(i,bx+1,by+1,MET[1])
ell(i,(68,34,94,58),BLK)
ell(i,(72,37,90,55),RED)
ell(i,(77,42,85,50),ramp("5a0f22 c92a2a ef4b35 ff8a5c ffd6dc"),outline=False)
dot(i,78,43,(255,255,255,255),3,2); dot(i,85,50,(255,210,220,255),2,1)
# angry brow
poly(i,[(58,26),(100,34),(99,39),(60,33)],BRN)
# chip in her head, with wires to the eye
box(i,(42,40,54,52),GRN)
for k in range(3): dot(i,39,42+k*4,YEL[3],3,2); dot(i,55,42+k*4,YEL[3],3,2)
dot(i,45,43,DRK,7,7); dot(i,47,45,CYA[3],3,3)
line((55,44),(62,42),RED[3]); line((55,49),(64,54),CYA[2])
# strap and bandolier of power cells
poly(i,[(24,92),(36,86),(108,134),(98,139),(84,139)],BRN)
for k in range(4):
    x,y=38+k*15,93+k*10
    box(i,(x,y,x+7,y+11),MET); dot(i,x+2,y+3,CYA[3],3,6)
# shoulder cannon
box(i,(52,104,66,130),MET)
box(i,(30,86,118,112),MET)
box(i,(38,90,70,108),BLK); 
for k in range(4): dot(i,42+k*7,94,GRN[3],4,10); dot(i,42+k*7,94,GRN[4],4,2)
box(i,(118,90,152,108),MET)
for k in range(4): box(i,(121+k*7,87,125+k*7,111),MET)
box(i,(150,86,163,112),MET)
ell(i,(157,91,167,107),CYA)
dot(i,34,89,MET[4],80,1); dot(i,76,97,MET[1],36,3)
for x in (34,76,112): dot(i,x,106,MET[4],2,2)
rim(i); i.save('../web/hero.png'); print(i.size)
i.resize((680,560),0).save('/tmp/hero.png')
