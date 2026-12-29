import os,subprocess,sys
from PIL import Image
for f in range(8): subprocess.run([sys.executable,'gen.py'],env={**os.environ,'F':str(f)},check=True)
def gif(name):
    fr=[]
    for f in range(8):
        im=Image.open(f'frames/{f}/{name}.png').convert('RGBA')
        bg=Image.new('RGBA',im.size,(11,43,51,255)); bg.alpha_composite(im); fr.append(bg.convert('RGB'))
    m=Image.new('RGB',(fr[0].width,fr[0].height*8))
    for k,x in enumerate(fr): m.paste(x,(0,k*x.height))
    pal=m.quantize(255,dither=Image.Dither.NONE)
    q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in fr]
    q[0].save(f'{name}.gif',save_all=True,append_images=q[1:],duration=130,loop=0)
    print(name,os.path.getsize(f'{name}.gif'))
for n in ['title','arena','upgrade','s1','s2','s3','s4','s5','s6']: gif(n)
# flipbook sheet for Defold: 8 frames each of chicken, twin chicken, alien, saucer
ns={}
src=open('gen.py').read().split('def lerp')[0]
sheet=Image.new('RGBA',(72*8,36*4),(0,0,0,0))
for f in range(8):
    os.environ['F']=str(f); ns={}; exec(src,ns)
    for row,s in enumerate((ns['chicken'](1),ns['chicken'](2),ns['alien'](0),ns['saucer']())): sheet.alpha_composite(s,(f*72,row*36))
sheet.save('murderchickens_sparkle_frames.png')
