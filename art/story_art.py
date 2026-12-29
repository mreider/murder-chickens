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
