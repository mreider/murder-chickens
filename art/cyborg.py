# armor, visor and back cannon painted onto each animal frame
from PIL import Image, ImageDraw
def c(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
OUT,STEEL,LIT,DARK,RED,GLOW=c("140e1c"),c("8796bd"),c("d6e0f6"),c("49557c"),c("ff2b3f"),c("ffd0d4")
def head_eye(fr):
    # the head is at the right: take the right third of the body and aim for its upper middle
    box=fr.getbbox(); x0,y0,x1,y1=box; w=x1-x0
    part=fr.crop((int(x1-w*0.3),y0,x1,y1)); b=part.getbbox()
    return int(x1-w*0.3)+(b[0]+b[2])//2, y0+b[1]+int((b[3]-b[1])*0.38), box
for name,fw,fh,n in (('cow',56,44,4),('pig',48,36,2),('sheep',48,36,2)):
    sheet=Image.open('../web/%s.png'%name).convert('RGBA'); out=Image.new('RGBA',sheet.size,(0,0,0,0))
    for i in range(n):
        fr=sheet.crop((i*fw,0,(i+1)*fw,fh)); px=fr.load()
        for y in range(fh):                               # cold metal tint
            for x in range(fw):
                r,g,b,a=px[x,y]
                if a: px[x,y]=(int(r*.72),int(g*.78),min(255,int(b*.92)+14),a)
        ex,ey,(x0,y0,x1,y1)=head_eye(fr); d=ImageDraw.Draw(fr); w=x1-x0
        bx=x0+int(w*.18); ex2=x0+int(w*.62); top=y0+int((y1-y0)*.28)
        d.rectangle((bx,top,ex2,top+8),fill=STEEL,outline=OUT); d.line((bx+1,top+1,ex2-1,top+1),fill=LIT)
        for x in range(bx+3,ex2-1,6): d.point((x,top+5),fill=LIT)
        d.rectangle((bx+4,top-7,bx+12,top),fill=DARK,outline=OUT)                 # cannon
        d.rectangle((bx+12,top-6,min(fw-2,bx+23),top-3),fill=STEEL,outline=OUT)
        d.point((min(fw-3,bx+22),top-5),fill=RED)
        d.rectangle((ex-6,ey-3,min(fw-1,ex+5),ey+2),fill=DARK,outline=OUT)        # visor
        d.rectangle((ex-3,ey-1,min(fw-2,ex+3),ey),fill=RED); d.point((ex,ey-1),fill=GLOW)
        out.paste(fr,(i*fw,0))
    out.save('../web/cyborg_%s.png'%name)
p=Image.new('RGBA',(56*4,44+36*2),c("10261c"))
for k,name in enumerate(('cow','pig','sheep')):
    im=Image.open('../web/cyborg_%s.png'%name); p.alpha_composite(im,(0,[0,44,80][k]))
p.resize((p.width*4,p.height*4),0).save('cyborg_preview.png')
