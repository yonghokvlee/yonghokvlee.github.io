# Un dibujo por material, con fondo transparente. Uso: python cosas.py carpeta [lado] [nombres...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *

def b_pila(a, M):
    for i in range(3):
        for k in range(3 - (i == 2)): block(k * .41, 0, i * .195, M['block'], ancho=a); 
        if a < .19:
            for k in range(3 - (i == 2) * 2): block(k * .41, a + .02, i * .195, M['block'], ancho=a)
    return (.6, .16, .26), 1.75
def b_medio(a, M):
    block(0, 0, 0, M['block'], .19, a); block(.23, .02, 0, M['block'], .19, a); block(.11, .01, .195, M['block'], .19, a); return (.2, .08, .17), .85
def cemento(M):
    for k in range(3): saco(.02 * (k % 2), 0, k * .165, M, .06 * (k % 3 - 1), dx=.78, dy=.5, dz=.18)
    return (0, 0, .24), 1.15
def pegamento(M):
    for k in range(2): saco(.02 * k, 0, k * .165, M, .08 * k, franja='oscuro', dx=.7, dy=.46, dz=.18)
    return (0, 0, .15), 1.02
def arena(M): monton(0, 0, .8, .62, M['arena'], 2); pala(.28, -.12, .18, M, (.35, .3, .4)); return (.08, 0, .42), 1.95
def piedrin(M): piedras(900, 0, 0, .62, .5, M['piedra'], (.04, .075)); return (0, 0, .2), 1.5
def agua(M): cubeta(0, 0, M); torno([(0, .3), (.143, .3)], 0, 0, 0, M['agua']); return (0, 0, .17), .62
def cubeta_(M): cubeta(0, 0, M, 'arena'); return (0, 0, .18), .62
def cubetap(M): cubeta(0, 0, M, 'arena'); bpy.data.objects.remove(bpy.data.objects['monton']); piedras(150, 0, 0, .12, .05, M['piedra'], (.014, .022)); [setattr(o.location, 'z', o.location.z + .305) for o in bpy.data.objects if o.name.startswith('p') and o.type == 'MESH' and not o.name.startswith('pl')]; return (0, 0, .18), .62
def hierro(d):
    def f(M):
        r = d / 2 * 2.1; n = 7 if d < .012 else 5
        for i in range(n): y = (i - n / 2) * r * 2.5; varilla((-.27 + .02 * (i % 3), y, r), (.27 + .02 * (i % 2), y + .01 * (i % 2), r), r, M['hierro'])
        for i in range(n - 2): y = (i - n / 2 + 1) * r * 2.5; varilla((-.25, y, r * 3), (.29 - .03 * (i % 2), y, r * 3), r, M['hierro'])
        for x in (-.12, .14): tubo([(x, -n / 2 * r * 2.7, .0), (x, -n / 2 * r * 2.7, r * 3.6), (x, -r * n * .6, r * 4.6), (x, n * r * .5, r * 4.6), (x, n / 2 * r * 2.5, r * 3), (x, n / 2 * r * 2.5, 0)], .003, M['alambre'])
        return (.01, 0, .02), .58
    return f
def alambre(M):
    for k in range(26): a = R.random() * 6; z = .02 + .0052 * k; q = .17 + .018 * math.sin(k * 2.3); tubo([(q * math.cos(t / 40 * math.tau + a), q * math.sin(t / 40 * math.tau + a), z + .006 * math.sin(t / 40 * math.tau * 2 + k)) for t in range(41)], .0036, M['alambre'])
    for a in (.6, 2.7, 4.8): tubo([((.17 + .035 * math.cos(t)) * math.cos(a), (.17 + .035 * math.cos(t)) * math.sin(a), .085 + .085 * math.sin(t)) for t in [i / 14 * math.tau for i in range(15)]], .005, M['acero'])
    return (0, 0, .07), .56
def lam(M):
    for k in range(5): lamina(-.42 + .02 * (k % 2), -.8 + .015 * k, .03 + k * .03, 1.6, .84, M['lamina'])
    for y in (-.5, .5): caja(-.5, y, -.07, 1.0, .08, .08, M['madera'])
    return (0, 0, .03), 1.9
def tornillo(M):
    for i, (x, y, a) in enumerate(((0, 0, .5), (.035, -.012, .75), (-.032, .02, .2))):
        g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
        ps = [torno([(0, .062), (.0055, .062), (.0055, .055)], 0, 0, 0, M['acero'], 6), torno([(0, .0555), (.0085, .055), (.0085, .053), (0, .053)], 0, 0, 0, M['acero']), torno([(.0088, .053), (.0088, .050), (0, .050)], 0, 0, 0, M['oscuro']), tubo([(0, 0, .008), (0, 0, .052)], .0024, M['acero']), torno([(0, 0), (.002, .008), (.0024, .01)], 0, 0, 0, M['acero'])]
        ps.append(tubo([(.0031 * math.cos(t * .5), .0031 * math.sin(t * .5), .011 + t * .0003) for t in range(130)], .0007, M['acero']))
        for o in ps: o.parent = g
        g.rotation_euler = (1.45, 0, a); g.location = (x, y, .0085); g.scale = (1.15,) * 3
    return (0, -.025, .005), .125
def costanera(M):
    # Perfil C de lámina doblada
    def c(x, y, z, L=1.5, b=.05, h=.1, e=.004, l=.014):
        for dx, dy, dz, w, d, k in ((0, 0, 0, L, e, h), (0, 0, 0, L, b, e), (0, 0, h - e, L, b, e), (0, b - e, 0, L, e, l), (0, b - e, h - l, L, e, l)): caja(x + dx, y + dy, z + dz, w, d, k, M['costanera'], .001)
    for i in range(3): c(-.42 + .03 * (i % 2), -.12 + i * .075, 0, .84)
    for i in range(2): c(-.40 + .03 * i, -.085 + i * .075, .104, .84)
    return (0, 0, .07), .95
def ceramica(M):
    for k in range(5): caja(.004 * (k % 2), .003 * (k % 3), k * .017, .45, .45, .015, M['loza'], .003)
    o = caja(-.02, -.10, .02, .45, .45, .015, M['loza2'], .003); o.rotation_euler = (math.radians(68), 0, 0); o.location = (.24, -.03, .20)
    return (.22, .15, .1), .86

def icono(M):
    block(-.195, -.07, 0, M['block']); tubo([(-.6, -.085, .205), (.6, -.085, .205)], .0085, M['naranja']); return (0, -.02, .10), .56
COSAS = {'icono': icono, 'b14': lambda M: b_pila(.14, M), 'b19': lambda M: b_pila(.19, M), 'b9': lambda M: b_pila(.09, M), 'medio': lambda M: b_medio(.14, M), 'cemento': cemento, 'pegamento': pegamento, 'arena': arena, 'piedrin': piedrin, 'agua': agua, 'cubeta': cubeta_, 'cubetap': cubetap,
         'v2': hierro(.0064), 'v3': hierro(.0095), 'v4': hierro(.0127), 'v5': hierro(.0159), 'v6': hierro(.019), 'alambre': alambre, 'lamina': lam, 'tornillo': tornillo, 'costanera': costanera, 'ceramica': ceramica}
if __name__ == '__main__':
    lado = int(sys.argv[2]) if len(sys.argv) > 2 else 240
    for n in sys.argv[3:] or COSAS:
        limpiar(); M = materiales(); c, e = COSAS[n](M); sombra(20 if e > .3 else 2).location.z = -.07 if n == 'lamina' else 0; sol(-62, 50); camara(c, e, -52, 30); rendir(os.path.join(os.path.abspath(sys.argv[1]), n + '.png'), lado, lado, 48)
