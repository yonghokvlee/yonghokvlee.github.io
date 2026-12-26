"""La OFL de Titan One reserva el nombre "Titan": un recorte no puede llamarse así.
Uso: python3 renombra-titulo.py fuentes/web/titulo.woff2  (después de pyftsubset)"""
import sys
from fontTools.ttLib import TTFont
p=sys.argv[1]; t=TTFont(p)
for r in list(t['name'].names):
    if r.nameID in(1,3,4,16,18,21): t['name'].setName('Plucoco Titulo',r.nameID,r.platformID,r.platEncID,r.langID)
    elif r.nameID==6: t['name'].setName('PlucocoTitulo-Regular',6,r.platformID,r.platEncID,r.langID)
t.save(p)
