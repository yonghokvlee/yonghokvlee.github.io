# Pasa un dibujo a las tintas de la app y le quita el papel de fondo: python3 tintas.py entrada.png salida.webp [--fondo] [--ancho 480] [--solo: sin sombra ni rayitas sueltas]
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
a=sys.argv; im=Image.open(a[1]).convert('RGB'); P=np.array([[247,248,243],[34,49,122],[244,183,30],[232,163,20]],float) # papel, añil, maíz, maíz sobreimpreso
F=np.array([[253,249,240],[28,38,98],[246,196,72],[222,142,24]],float) # como salen del dibujo
x=np.asarray(im).astype(float); d=((x[:,:,None]-F)**2).sum(-1); w=np.exp(-d/(2*30**2)); w/=w.sum(-1,keepdims=True)+1e-9; y=(w@P)
if '--fondo' in a: o=Image.fromarray(y.astype('uint8'))
else:
    papel=np.abs(x-F[0]).max(-1)<34; c=int(a[a.index('--cierra')+1]) if '--cierra' in a else 0 # cierra las rayas abiertas para que el blanco de adentro no se borre
    if '--solo' in a: # la sombra del suelo, si no toca los pies, se vuelve papel
        q,m=nd.label(~papel); cajas=nd.find_objects(q); fondo=max(range(m),key=lambda i:(cajas[i][0].stop-cajas[i][0].start)*(cajas[i][1].stop-cajas[i][1].start)); base=cajas[fondo][0]
        for i,(v,h) in enumerate(cajas):
            if i!=fondo and v.start>base.start+.8*(base.stop-base.start): z=nd.binary_dilation(q==i+1,iterations=3)&(q!=fondo+1); papel|=z; y[z]=P[0]
    nucleo=nd.binary_erosion(papel,iterations=c,border_value=1) if c else papel; l,n=nd.label(nucleo); b=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}; fuera=np.isin(l,list(b)); fuera=nd.binary_dilation(fuera,iterations=c+1,mask=papel) if c else fuera
    dentro=~fuera; q,m=nd.label(dentro); t=nd.sum(dentro,q,range(1,m+1)); g=np.isin(q,1+np.flatnonzero(t>(.5 if '--solo' in a else .02)*t.max())) # sin manchitas sueltas
    dil=nd.binary_dilation(g,iterations=5) # filete de papel alrededor, como calcomanía recortada
    A=nd.gaussian_filter(dil.astype(float),.8); y[~g]=P[0]; o=Image.fromarray(np.dstack([y,A*255]).astype('uint8'),'RGBA')
W=int(a[a.index('--ancho')+1]) if '--ancho' in a else 480; o=o.resize((W,round(W*o.height/o.width)),Image.LANCZOS); o.save(a[2],quality=82,method=6); print(a[2],o.size)
