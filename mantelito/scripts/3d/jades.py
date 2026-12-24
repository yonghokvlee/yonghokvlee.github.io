# Piedras, mesas y taza de «Jades», vistas desde arriba. Uso: python3 jades.py <carpeta de salida> [nombre ...]
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); LISTA = sys.argv[2:]; sys.argv = [sys.argv[0], sys.argv[1], '-']
import cincos as T; import bpy
from cincos import limpia, lin, mat, madera, luz, camara, torno, curva, bola, caja, plano, luces
SAL = sys.argv[1]
def vetas(m, a, b, c, esc=1.3, fuerza=.5): # piedra: dos tonos y vetas finas
    n = m.node_tree; N = n.nodes; p = N['Principled BSDF']; co = N.new('ShaderNodeTexCoord'); ru = N.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = esc; ru.inputs['Detail'].default_value = 11; ru.inputs['Distortion'].default_value = 1.8; r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[0].color = lin(a); e[1].position = .7; e[1].color = lin(b); x = e.new(.5); x.color = lin(c); y = e.new(.46); y.color = lin(a)
    n.links.new(co.outputs['Object'], ru.inputs['Vector']); n.links.new(ru.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value = fuerza; p.inputs['Subsurface Radius'].default_value = (.3, .5, .35); p.inputs['Subsurface Scale'].default_value = .35; return m
def piedra(k):
    s = limpia(); s.render.film_transparent = True; luces(); m = mat('#2F9E6B', .14, coat=1); vetas(m, *{'jade': ('#0E6B45', '#4CC58E', '#8FE0B4'), 'hueso': ('#EFE3CC', '#FFF9EC', '#B79F7E'), 'fuego': ('#8E1F14', '#D9482B', '#F0A060')}[k]); o = bola(0, 0, 0, 1, m, (1, 1, .42), (.02, .03, .5)); camara(s, (0, 0, 10), (0, 0, 0), 2.04, 260, 260, 180)
def mesa(k):
    s = limpia(); s.render.film_transparent = True; luz(-6, 8, 9, 5, 2300, (1, .95, .87)); luz(8, 2, 7, 6, 420, (.8, .9, 1)); luz(0, -9, 6, 6, 420, (1, .86, .7))
    cl = madera('#C98A4B', '#9A5F2C', .55, .35, .34, 0); os = madera('#7A4526', '#4A2614', .7, .8, .28, 0); lat = mat('#E0AC48', .22, 1)
    if k == 'redonda': torno([(0, 0, cl), (4.3, 0, cl), (4.32, .015, lat), (4.44, .015, lat), (4.46, 0, os)] + curva([(4.82, 0, os), (4.95, -.06, os), (5.0, -.2, os), (4.9, -.5, os)]), 256)
    if k == 'aro': torno([(1.24, -.5, os), (1.2, -.1, os), (1.26, -.01, os), (1.42, 0, os), (1.44, .015, lat), (1.54, .015, lat), (1.56, 0, cl), (4.3, 0, cl), (4.32, .015, lat), (4.44, .015, lat), (4.46, 0, os)] + curva([(4.82, 0, os), (4.95, -.06, os), (5.0, -.2, os), (4.9, -.5, os)]), 256)
    if k == 'cuadrada': caja(0, 0, -.3, 9.4, 9.4, .6, os, .16); caja(0, 0, -.27, 8.34, 8.34, .6, lat, .03); caja(0, 0, -.255, 8.1, 8.1, .6, cl, .03)
    camara(s, (0, 0, 20), (0, 0, 0), 10.1, 1000, 1000, 28)
def taza(): # un batidor de barro con chocolate
    s = limpia(); s.render.film_transparent = True; luces(); ba = mat('#B4552C', .25, coat=.9); ch = mat('#4A2212', .12, coat=1); torno(curva([(.8, -.6, ba), (.96, -.2, ba), (1.0, .2, ba), (.97, .34, ba), (.9, .38, ba), (.83, .34, ba), (.8, .2, ba)]) + [(.8, .16, ch), (.3, .17, ch), (0, .17, ch)]); camara(s, (0, 0, 10), (0, 0, 0), 2.04, 260, 260, 160)
for n in LISTA or ['jade', 'hueso', 'fuego', 'redonda', 'aro', 'cuadrada', 'taza']:
    (piedra if n in ('jade', 'hueso', 'fuego') else mesa if n in ('redonda', 'aro', 'cuadrada') else lambda _: taza())(n); bpy.context.scene.render.filepath = f'{SAL}/{n}.png'; bpy.ops.render.render(write_still=True); print('LISTO', n, flush=True)
