from PIL import Image, ImageDraw
def c(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
OUT=c("140e1c"); W,H=32,34
def outline(im):
    px=im.load(); add=[]
    for y in range(H):
        for x in range(W):
            if px[x,y][3]==0 and any(0<=x+a<W and 0<=y+b<H and px[x+a,y+b][3] for a,b in ((1,0),(-1,0),(0,1),(0,-1))): add.append((x,y))
    for p in add: px[p]=OUT
    return im
def new(): im=Image.new("RGBA",(W,H),(0,0,0,0)); return im,ImageDraw.Draw(im)
def hen():                                            # spare life
    im,d=new()
    d.polygon([(3,13),(9,17),(9,27),(4,22)],fill=c("c9d0e6"))            # tail
    d.ellipse((6,16,25,30),fill=c("eef1fb")); d.chord((6,16,25,30),20,160,fill=c("b9c0da"))
    d.ellipse((15,7,27,20),fill=c("ffffff"))
    d.ellipse((10,20,19,27),fill=c("d4daee"))
    for x,y in ((18,4),(21,3),(24,5)): d.ellipse((x-2,y,x+1,y+4),fill=c("e8333b"))
    d.polygon([(26,12),(31,14),(26,17)],fill=c("ffb02e")); d.ellipse((25,17,27,21),fill=c("e8333b"))
    d.rectangle((22,11,24,13),fill=OUT); im.putpixel((22,11),c("ffffff"))
    d.line((13,30,13,32),fill=c("ffb02e")); d.line((19,30,19,32),fill=c("ffb02e"))
    return outline(im)
def egg():                                            # one level
    im,d=new()
    d.ellipse((9,12,23,32),fill=c("f3e2bc")); d.chord((9,12,23,32),0,150,fill=c("d3b681"))
    d.ellipse((12,16,16,21),fill=c("fffaf0"))
    d.line((9,25,22,25),fill=c("e8333b"),width=3); d.line((10,27,21,27),fill=c("9c1c2c"))
    return outline(im)
def numeral(d,ch,y):
    w=c("fff6d8")
    if ch=='V': d.line((12,y,16,y+8),fill=w,width=2); d.line((20,y,16,y+8),fill=w,width=2)
    if ch=='X': d.line((12,y,19,y+8),fill=w,width=2); d.line((19,y,12,y+8),fill=w,width=2)
    if ch=='L': d.line((13,y,13,y+8),fill=w,width=2); d.line((13,y+7,19,y+7),fill=w,width=2)
def barn(ch,wall,dark,roof,hi):
    im,d=new()
    d.polygon([(2,14),(7,6),(16,2),(25,6),(30,14)],fill=c(roof))
    d.line([(3,13),(8,6),(16,3),(24,6),(29,13)],fill=c(hi),width=2)
    d.rectangle((4,14,28,32),fill=c(wall))
    for x in range(8,28,4): d.line((x,15,x,32),fill=c(dark))
    d.line((4,14,28,14),fill=c("fff6d8"))
    d.rectangle((9,18,23,30),fill=c("2a1420")); d.rectangle((9,18,23,30),outline=c("fff6d8"))
    numeral(d,ch,20)
    return outline(im)
def silo():                                           # ten levels
    im,d=new()
    d.chord((8,1,24,17),180,360,fill=c("c9d6ee")); d.arc((10,3,22,15),190,260,fill=c("ffffff"),width=2)
    d.rectangle((8,9,24,32),fill=c("8796bd")); d.rectangle((8,9,12,32),fill=c("b4c2e2")); d.rectangle((21,9,24,32),fill=c("59658c"))
    for y in (13,28): d.line((8,y,24,y),fill=c("454f73"),width=2)
    d.rectangle((10,16,22,26),fill=c("2a1420")); numeral(d,'X',17)
    return outline(im)
icons=[hen(),egg(),barn('V',"c8323c","8e1e30","5d2a3a","a4546a"),silo(),barn('L',"d9a02c","9c6a18","3d3560","7d6fb8")]
s=Image.new("RGBA",(W*5,H),(0,0,0,0))
for i,im in enumerate(icons): s.paste(im,(i*W,0))
s.save('../web/icons.png')
p=Image.new("RGBA",s.size,c("000000")); p.alpha_composite(s); p.resize((W*5*6,H*6),0).save('icons_preview.png')
