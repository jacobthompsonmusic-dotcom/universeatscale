# One-off (Nov 30 2026): repaints og/home.jpg and og/universe.jpg with the welcome-sign title (Abril Fatface, cream/amber, red-brown shadow).
# It paints over the old cards in place: run it on the ORIGINAL og_cards.py output, not on its own output.
import sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FS='/tmp/t/node_modules/@fontsource/'
for n,f in [('abril','abril-fatface/files/abril-fatface-latin-400-normal.woff'),('fell','im-fell-english/files/im-fell-english-latin-400-italic.woff'),('mono','ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff')]:
    t=TTFont(FS+f); t.flavor=None; t.save(f'/tmp/ogw/{n}.ttf')
def card(src, out, lines, sub):
    im=Image.open(src).convert('RGB')
    # cover the old lettering on the left with the dark sky the gradient already gives
    d=ImageDraw.Draw(im)
    im.paste(im.crop((0,270,770,410)),(0,420)); im.paste(im.crop((0,280,770,340)),(0,560))   # sky from just above, over the old lettering
    A=ImageFont.truetype('/tmp/ogw/abril.ttf',112); F=ImageFont.truetype('/tmp/ogw/fell.ttf',34); M=ImageFont.truetype('/tmp/ogw/mono.ttf',20)
    d=ImageDraw.Draw(im); d.text((64,64),'UNIVERSEATSCALE.COM',font=M,fill=(240,181,106))
    # the title, condensed to 86% wide like the welcome sign, with its red-brown offset shadow
    y=630-110-len(lines)*104-10
    for txt,col in lines:
        w=int(d.textlength(txt,font=A))+20; h=130
        layer=Image.new('RGBA',(w,h),(0,0,0,0)); ld=ImageDraw.Draw(layer)
        sh=Image.new('RGBA',(w,h),(0,0,0,0)); sd=ImageDraw.Draw(sh); sd.text((8,8),txt,font=A,fill=(0,0,0,150)); sh=sh.filter(ImageFilter.GaussianBlur(7))
        ld.text((3,3),txt,font=A,fill=(155,58,34,255)); ld.text((0,0),txt,font=A,fill=col+(255,))
        comp=Image.alpha_composite(sh,layer).resize((int(w*0.86),h),Image.LANCZOS)
        im.paste(comp,(60,y),comp); y+=104
    d.text((64,y+22),sub,font=F,fill=(200,192,178))
    im.save(out,quality=88,optimize=True)
CREAM=(236,230,218); AMBER=(240,181,106)
card('og/home.jpg','/tmp/ogw/home.jpg',[('UNIVERSE',CREAM),('AT SCALE',AMBER)],'A map of the entire observable universe, drawn to real scale')
card('og/home.jpg','/tmp/ogw/universe.jpg',[('UNIVERSE',CREAM),('AT SCALE',AMBER)],'From Earth to the edge of the observable universe')
print('ok')
