# De los PNG de Blender a los WebP de la app: recorta, quita la sombra casi invisible y comprime.
from PIL import Image;import glob,os,sys
W='/home/user/yonghokvlee.github.io/alhilo/www/img/'
def g(p,n,q):
    m=Image.open(p).convert('RGBA');r,gg,b,a=m.split();a=a.point(lambda v:max(0,min(255,int((v-12)*255/243))));m=Image.merge('RGBA',(r,gg,b,a))
    if q==82:
        x0,y0,x1,y1=a.point(lambda v:255 if v>150 else 0).getbbox();l=int(max(x1-x0,y1-y0)*1.06);cx,cy=(x0+x1)//2,(y0+y1)//2;m=m.crop((cx-l//2,cy-l//2,cx-l//2+l,cy-l//2+l)).resize((200,200),Image.LANCZOS)
    m.save(W+n+'.webp',quality=q,alpha_quality=100,method=6)
g('/tmp/w/arte/casa.png','casa',84)
for p in glob.glob('/tmp/w/arte/c/*.png'):
    n=os.path.basename(p)[:-4]
    if n!='icono': g(p,n,82)
o=Image.new('RGBA',(156,76*4))
for k in range(4): o.paste(Image.open(f'/tmp/w/arte/f/f{k}.png').convert('RGBA'),(0,76*k))
o.convert('RGB').save(W+'caras.webp',quality=80,method=6)
Image.open('/tmp/w/arte/f/herramienta.png').save(W+'herramienta.webp',quality=82,alpha_quality=100,method=6)
