import csv,glob,json
from PIL import Image,ImageOps,ImageEnhance,ImageDraw,ImageFilter
# id: foto, centro x, centro y, lado (fraccion del alto), brillo, color
P='''caldo_res cd2d0e .55 .55 .9 1.15 1.05
pollo_crema 786d86 .5 .5 1 1.05 .82
arroz_pollo 159942 .5 .47 .86 1.12 1.05
enchiladas w_344172 .5 .5 1 1 1
chiles_rellenos 14cbb4 .45 .5 .98 1.05 .95
carne_asada 683d24 .52 .5 1 1.2 1.05
chao_mein 8b158e .52 .5 .94 1.05 1
pollo_frito 15ca52 .5 .5 .96 1.05 1.05
espagueti cf10f4 .45 .5 .96 1.05 1.05
sopa_albondigas 7f8c0a .5 .5 .98 1.05 1
albondigas 6efc70 .45 .47 .75 1.15 1.05
carne_guisada ce7c9f .43 .5 .85 1.05 1
sopa_verduras 5b46d8 .5 .48 .95 1.1 1
milanesa 111596 .46 .5 .98 1.03 .95
mojarra 0fd538 .55 .5 .9 1.08 1.05
pollo_horno 79c520 .5 .5 1 1.05 1
arroz_frito 528df5 .5 .55 .8 1.15 1.05
frijol_arroz 3742dd .45 .5 .86 1.1 1.05
lentejas a9cb97 .45 .52 1 1.25 1.05
sopa_frijol 56a9a5 .6 .45 .9 1.1 1
caldo_pollo 99f226 .5 .5 .98 1.12 1.05
bistec 9bcdd4 .5 .5 .9 1.1 1.05
papas_huevo c0f462 .42 .5 .98 1.1 1.08
huevos_ranch 58b35b .47 .55 .88 1.03 1.05
huevos_arroz 02ba2f .5 .48 .9 1.05 1.05
omelet 453ec1 .52 .5 1 1.05 1.08
hilachas w_42855e .6 .5 1 1.04 1
jocon w_07047e .47 .5 1 1.04 .95
frijol_tostada b5625f .5 .5 .98 1.1 .95
quesadillas 7e8a07 .5 .5 .95 1.05 1
huevo_chorizo ff2e36 .5 .55 .9 1.03 1
crema_tomate 404248 .5 .4 .78 1.12 1
platanos d05545 .5 .5 .9 1.05 1.05
tacos 582f6a .5 .5 .96 1.05 1
guicoyitos 45f63b .32 .48 .92 1.1 1.05
hamburguesas 474366 .5 .5 1 1.05 1
pizza 13bf0f .45 .5 .96 1.03 1.02
chuletas e4deec .42 .55 .85 1.05 1
pescado 63797d .5 .5 .98 1.08 1.05
tortas_carne 5168e4 .38 .52 .9 1.08 1.02
tamales 207c8e .5 .5 .95 1.08 .85
pollo_guisado eb39e3 .5 .55 .95 1.02 1'''
R={r[0][:6]:r for r in csv.reader(open('hits.csv')) if len(r)>7}
COM={'w_344172':dict(autor='Luisfi',titulo='Enchilada guatemalteca',lic='CC BY-SA 4.0',url='https://commons.wikimedia.org/wiki/File:Enchilada-guatemalteca.jpg'),
'w_42855e':dict(autor='Joshua Heller',titulo='Hilacha',lic='CC BY 2.0',url='https://commons.wikimedia.org/wiki/File:Hilacha.jpg'),
'w_07047e':dict(autor='Andreamichell11',titulo='Jocon',lic='CC BY-SA 4.0',url='https://commons.wikimedia.org/wiki/File:Jocon.jpg'),
'w_bre':dict(autor='young shanahan',titulo='Typical Guatemalan breakfast',lic='CC BY 2.0',url='https://commons.wikimedia.org/wiki/File:Typical_Guatemalan_breakfast_-_San_Juan_la_Laguna,_Guatemala.jpg')}
def plato_claro(m):
    # el plato naranja opaca la comida: se deja color crema
    import numpy as np
    a=np.asarray(m).astype('int16');r,g,b=a[...,0],a[...,1],a[...,2]
    k=np.clip(((r-b)-45)/50.,0,1)*np.clip((r-110)/40.,0,1);k=np.asarray(Image.fromarray((k*255).astype('uint8')).resize(m.size)).astype('float32')[...,None]/255
    l=r[...,None]*np.array([.93,.90,.82],'float32');return Image.fromarray((a*(1-k)+l*k).clip(0,255).astype('uint8'))
C={};S=Image.new('RGB',(7*260,7*280));d=ImageDraw.Draw(S)
for i,l in enumerate(P.split('\n')):
    k,f,x,y,s,b,c=l.split();x,y,s,b,c=map(float,(x,y,s,b,c))
    p=f'/tmp/moc/{f}.jpg' if f[:2]=='w_' else glob.glob(f't/{f}*.jpg')[0];m=ImageOps.exif_transpose(Image.open(p)).convert('RGB');W,H=m.size;L=min(int(H*s),W)
    x0=max(0,min(W-L,int(W*x-L/2)));y0=max(0,min(H-L,int(H*y-L/2)));m=m.crop((x0,y0,x0+L,y0+L))
    if k=='huevos_frijol': m=plato_claro(m)
    m=m.filter(ImageFilter.MedianFilter(3)) if f[:2]=='w_' and k!='enchiladas' else ImageOps.autocontrast(m,cutoff=.4,preserve_tone=True);m=ImageEnhance.Color(ImageEnhance.Brightness(m).enhance(b)).enhance(c)
    m=m.resize((820,820),Image.LANCZOS);m.save(f'/home/user/yonghokvlee.github.io/hoyhay/www/fotos/{k}.jpg',quality=80,optimize=True,progressive=True)
    C[k]=COM[f] if f in COM else (r:=R[f]) and dict(autor=r[6],titulo=r[7],lic='CC BY 2.0',url=r[3],openimages=r[0]);S.paste(m.resize((256,256)),(i%7*260,i//7*280));d.text((i%7*260+4,i//7*280+258),k,fill='white',font_size=17)
json.dump(C,open('creditos.json','w'),ensure_ascii=False,indent=1);S.save('p.png')
