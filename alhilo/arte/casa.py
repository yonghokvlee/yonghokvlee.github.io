# La casa en obra de la primera pantalla. Uso: python casa.py salida.png [ancho] [muestras]
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
s = limpiar(); M = materiales(); H = .16  # piso terminado
LX, LY, P = 6.4, 4.8, 3.2

caja(-1.35, -2.95, -.5, 8.25, 8.05, .5, M['tierra'], .16)
caja(-.15, -.15, 0, LX + .3, LY + .3, H, M['concreto'], .015)

def pared(x0, y0, largo, alto, eje, vanos=(), junta=True):
    """alto(d) da la altura a cada distancia; vanos = (d0, d1, z0, z1)."""
    for i in range(13):
        z = i * .2; corr = .2 if i % 2 else 0; d = -corr
        while d < largo - .02:
            a, b = max(0, d), min(largo, d + .4); d += .4
            if b - a < .05 or z + .2 > alto((a + b) / 2) + .001: continue
            tr = [(a, b)]
            for v in vanos:
                if v[2] - .01 <= z < v[3] - .01: tr = [q for (p, r) in tr for q in ((p, min(r, v[0])), (max(p, v[1]), r)) if q[1] - q[0] > .05]
            for p, r in tr:
                L = round(r - p - .01, 3); (block(x0 + p, y0, H + z, M['block'], L) if eje == 'x' else block(x0, y0 + p, H + z, M['block'], L, eje='y'))
                if eje == 'x': caja(x0 + p, y0 + .012, H + z + .188, r - p, .116, .012, M['junta']); caja(x0 + r - .011, y0 + .012, H + z, .012, .116, .19, M['junta'])
                else: caja(x0 + .012, y0 + p, H + z + .188, .116, r - p, .012, M['junta']); caja(x0 + .012, y0 + r - .011, H + z, .116, .012, .19, M['junta'])

def columna(x, y, alto, colado, c=.2):
    if colado: caja(x, y, H, c, c, colado, M['concreto'], .008)
    for a in (.035, c - .035):
        for b in (.035, c - .035): varilla((x + a, y + b, H + max(0, colado - .1)), (x + a, y + b, H + alto), .011, M['hierro'])
    z = colado + .1
    while z < alto - .05: tubo([(x + a, y + b, H + z) for a, b in ((.02, .02), (c - .02, .02), (c - .02, c - .02), (.02, c - .02), (.02, .02))], .006, M['hierro']); z += .15

T = 2.4
# Paredes: el lado izquierdo ya está completo; el derecho va subiendo
pared(.2, .03, P - .2, lambda d: T, 'x', [(.9, 1.8, 0, 2.05)])
pared(P + .2, .03, LX - P - .4, lambda d: 1.4 - .4 * int(d / .8), 'x')
pared(P + .03, .2, LY - .4, lambda d: T, 'y', [])
pared(P + .2, LY - .17, LX - P - .4, lambda d: T - .2 * int(d / .8), 'x', [(1.0, 2.0, 1.0, 1.8)])
pared(.03, .2, LY - .4, lambda d: T, 'y'); pared(.2, LY - .17, P - .2, lambda d: T, 'x')
pared(LX - .17, .4, LY - .6, lambda d: .4 + .2 * int(max(0, d - 1.2) / .5), 'y')
for x, y, a, c in ((0, 0, T + .2, T), (P, 0, T + .75, T), (0, LY - .2, T + .2, T), (P, LY - .2, T + .2, T), (LX - .2, LY - .2, T + .7, 1.9), (LX - .2, 0, T + .5, .55)): columna(x, y, a, c)
# Solera de corona, puerta, ventana
for q in ((0, 0, P + .2, .2), (P, 0, .2, LY), (0, 0, .2, LY), (0, LY - .2, P + .2, .2)): caja(q[0], q[1], H + T, q[2], q[3], .2, M['concreto'], .008)
caja(1.1, .09, H, .9, .05, 2.05, M['naranja'], .01); caja(1.05, .02, H, .06, .17, 2.1, M['madera']); caja(1.99, .02, H, .06, .17, 2.1, M['madera']); caja(1.05, .02, H + 2.05, 1.0, .17, .06, M['madera'])
tubo([(1.87, .06, H + 1), (1.87, .03, H + 1), (1.80, .03, H + 1)], .013, M['acero'])
# Mojinete: el triángulo bajo el techo, y las costaneras
SUBE = .85; zt = H + T + .2
for i in range(5):
    y0 = (i * .2) / SUBE * LY + .25
    d = y0
    while d < LY - .1 and i * .2 < SUBE - .05: L = min(.39, LY - d - .01); block(P + .03, d, zt + i * .2, M['block'], round(L, 3), eje='y') if L > .08 else None; d += .4
for k in range(6): y = -.25 + k * (LY + .5) / 5; caja(-.35, y - .04, zt + .02 + SUBE * (y / LY), P + .95, .08, .11, M['madera'])
u = .76
for i in range(5): lamina(-.4 + i * u, -.45, zt + .155 + SUBE * (-.45 / LY) + (i % 2) * .004, LY + .9, u + .04, M['lamina'], SUBE * (LY + .9) / LY)
# Repello en la pared del medio, con el borde irregular
N = 40; yb = 1.5; borde = [yb + .10 * math.sin(i * .5) + .16 * math.sin(i * .21 + 1) + .05 * R.random() for i in range(N + 1)]
v = [(P + .185, (borde[i] if j == 0 else LY - .2), H + .01 + i / N * (T - .02)) for i in range(N + 1) for j in (0, 1)]
o = malla('repello', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(N)], M['repello']); o.modifiers.new('s', 'SOLIDIFY').thickness = .025
# Piso cerámico a medio poner
t = .45
for i in range(7):
    for j in range(11):
        x, y = P + .23 + i * t, LY - .2 - (j + 1) * t
        if x + t > LX - .2 or y < .2 or i + (10 - j) * .0 + j * .62 > 5.6: continue
        caja(x, y, H, t - .012, t - .012, .018, M['loza' if (i + j) % 2 else 'loza2'], .003)
for k in range(3): caja(P + 1.75, .55, H + k * .03, .44, .44, .026, M['loza'], .003, rot=.05 * k)
# Afuera: piso de concreto con su malla, a medio colar
px, py, pw, pd = 3.65, -2.4, 3.0, 1.75
caja(px, py, .0, pw * .52, pd, .11, M['concreto'], .01)
for q in ((px - .05, py - .05, pw + .1, .05), (px - .05, py + pd, pw + .1, .05), (px + pw, py, .05, pd), (px - .05, py, .05, pd)): caja(q[0], q[1], 0, q[2], q[3], .14, M['madera'])
for k in range(8): y = py + .12 + k * (pd - .24) / 7; tubo([(px + pw * .45, y, .06), (px + pw - .03, y, .06)], .011, M['hierro'])
for k in range(9): x = px + pw * .5 + k * (pw * .5 - .1) / 8; tubo([(x, py + .03, .075), (x, py + pd - .03, .075)], .011, M['hierro'])
# Materiales en el patio
for k in range(3): caja(-1.05 + k * .42, -1.25, 0, .1, .85, .09, M['madera'])
for k in range(5): saco(-.55 + .015 * (k % 2), -1.0, .1 + k * .135, M, rot=.04 * (k % 3 - 1), dx=.78, dy=.5, dz=.15)
for i in range(3):
    for k in range(3 - (i == 2)): block(.45 + k * .41, -1.12, i * .195 + .01, M['block']); block(.45 + k * .41, -.96, i * .195 + .01, M['block'])
monton(-.35, -2.15, .72, .55, M['arena'], 2); piedras(420, 1.05, -2.25, .55, .32, M['piedra'], (.035, .065))
cubeta(2.15, -1.55, M, 'arena'); pala(-.2, -2.35, .22, M, (.42, .25, .5))
# Concretera
mx, my = 2.75, -2.25
g = torno([(.0, -.36), (.2, -.36), (.36, -.12), (.37, .1), (.2, .42), (.185, .42), (.34, .1), (.33, -.1), (0, -.3)], mx, my, .82, M['naranja']); g.rotation_euler = (math.radians(38), 0, math.radians(35))
b = torno([(.372, -.06), (.392, -.04), (.392, .02), (.372, .04)], mx, my, .82, M['oscuro']); b.rotation_euler = g.rotation_euler
for a, c in ((-.38, -.3), (.38, -.3), (-.38, .3), (.38, .3)): tubo([(mx + a * .8, my, .82), (mx + a, my + c, .02)], .022, M['oscuro'])
for a in (-.4, .4): w = torno([(0, -.04), (.13, -.04), (.15, 0), (.13, .04), (0, .04)], mx + a, my + .32, .15, M['oscuro']); w.rotation_euler = (0, math.pi / 2, 0)
# Mata de pasto en las orillas
for x, y in ((6.75, 3.9), (6.72, 1.1), (6.7, -.35), (-.95, .5), (-1.1, 3.2), (3.2, -2.75), (-1.1, -2.75)):
    for k in range(26):
        a = R.random() * math.tau; r = R.random() * .16; h = R.uniform(.15, .38); q = (x + r * math.cos(a), y + r * math.sin(a)); tubo([(*q, 0), (q[0] + .05 * math.cos(a), q[1] + .05 * math.sin(a), h * .6), (q[0] + .14 * math.cos(a), q[1] + .14 * math.sin(a), h)], .008, M['pasto'])

sombra().location.z = -.5; sol(-62, 46); w = int(sys.argv[2]) if len(sys.argv) > 2 else 540
cam = camara((2.8, 1.05, 1.15), 11.9, -50, 33); alto = int(w * .87)
s.render.resolution_x, s.render.resolution_y = w, alto
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
pts = dict(techo=(1.7, 2.2, 3.35), pared=(4.4, .03, 1.0), columna=(P + .1, .1, 3.2), repello=(P + .2, 3.0, 1.6), ceramica=(5.0, 3.6, H), piso=(6.4, -1.5, .1), mezcla=(mx, my, .95))
print('PUNTOS', json.dumps({k: [round(100 * wc(s, cam, Vector(p)).x, 1), round(100 - 100 * wc(s, cam, Vector(p)).y, 1)] for k, p in pts.items()}))
rendir(os.path.abspath(sys.argv[1]), w, alto, int(sys.argv[3]) if len(sys.argv) > 3 else 24)
