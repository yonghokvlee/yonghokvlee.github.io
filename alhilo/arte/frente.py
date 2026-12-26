# Caras de block y herramientas vistas de frente, para la pared que cambia de tamaño. Uso: python frente.py carpeta
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
D = os.path.abspath(sys.argv[1])
def frente(cx, cz, ancho): c = camara((cx, 0, cz), ancho, -90, 0)
for k in range(4):
    limpiar(); M = materiales(); o = caja(0, 0, 0, .39, .14, .19, M['block'], .007)
    for v in o.data.vertices: v.co += Vector((k * 3.1, k * 1.7, k * 2.3))
    o.location -= Vector((k * 3.1, k * 1.7, k * 2.3)); sol(-125, 42, 3.4); frente(.195, .095, .39); rendir(f'{D}/f{k}.png', 156, 76, 48)
limpiar(); M = materiales(); cubeta(.62, -.2, M, 'arena'); pala(.2, -.2, .02, M, (-.10, .16, .1)); sol(-125, 42, 3.4); frente(.45, .7, 1.4); rendir(f'{D}/herramienta.png', 300, 300, 48)
