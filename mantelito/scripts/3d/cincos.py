# Canicas, juguetes y tablero, modelados aquí mismo y trazados con Cycles.
# Uso: python3 cincos.py <carpeta de salida> [nombre ...]   (necesita el paquete bpy de PyPI)
import bpy, math, sys, random
from mathutils import Vector
SAL = sys.argv[1]; SOLO = sys.argv[2:]

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 12; s.cycles.caustics_refractive = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
    return s
def lin(h): return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)) + (1,)
def mat(h, rug=.3, metal=0, coat=0, trans=0, ior=1.5, nombre='m'):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06; b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior; return m
def madera(a, b, escala=1, coat=.5, rug=.38, eje=2):
    m = mat(a, rug, coat=coat); n = m.node_tree; N = n.nodes; L = n.links; p = N['Principled BSDF']; co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = [(.32 if j == eje else 7) * escala for j in range(3)]
    ru = N.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 2.2; ru.inputs['Detail'].default_value = 9; ru.inputs['Distortion'].default_value = 1.1; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = lin(b); r.color_ramp.elements[1].position = .68; r.color_ramp.elements[1].color = lin(a)
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .02
    L.new(co.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], ru.inputs['Vector']); L.new(ru.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color']); L.new(ru.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], p.inputs['Normal']); return m
def luz(x, y, z, tam, fuerza, col=(1, 1, 1), hacia=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = fuerza; l.color = col; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector(hacia) - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
def camara(s, donde, mira, ancho, w, h, m=96):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = ancho; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = donde; o.rotation_euler = (Vector(mira) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o; s.render.resolution_x = w; s.render.resolution_y = h; s.cycles.samples = m
def suave(o, n=0):
    for p in o.data.polygons: p.use_smooth = True
    if n: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = n
    return o
def torno(perfil, seg=96): # perfil: [(radio, alto, material)], de abajo hacia arriba
    mats = []; v = []; f = []; fm = []
    for r, z, m in perfil:
        if m not in mats: mats.append(m)
        v += [(max(r, .0005) * math.cos(a * 2 * math.pi / seg), max(r, .0005) * math.sin(a * 2 * math.pi / seg), z) for a in range(seg)]
    for i in range(len(perfil) - 1):
        for a in range(seg): b = (a + 1) % seg; f.append((i * seg + a, i * seg + b, (i + 1) * seg + b, (i + 1) * seg + a)); fm.append(mats.index(perfil[i][2]))
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    for p, k in zip(me.polygons, fm): p.material_index = k
    return suave(o)
def curva(pts, n=14): # Catmull-Rom sobre (r, z, m)
    r = []
    for i in range(len(pts) - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(n):
            t = k / n; q = [.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)]; r.append((max(0, q[0]), q[1], b[2]))
    return r + [pts[-1]]
def bola(x, y, z, r, m, esc=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=r, location=(x, y, z), rotation=rot); o = bpy.context.object; o.scale = esc; o.data.materials.append(m); return suave(o)
def caja(x, y, z, a, b, c, m, bisel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (a, b, c); bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(m); k = o.modifiers.new('b', 'BEVEL'); k.width = bisel; k.segments = 6; return suave(o)

FIELTRO = '#14463A'
def fieltro(claro=FIELTRO):
    m = mat(claro, .95); n = m.node_tree; N = n.nodes; L = n.links; p = N['Principled BSDF']; p.inputs['Sheen Weight'].default_value = .35; p.inputs['Sheen Roughness'].default_value = .5; ru = N.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 46; ru.inputs['Detail'].default_value = 8; co = N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], ru.inputs['Vector']); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .02; L.new(ru.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], p.inputs['Normal'])
    r = N.new('ShaderNodeValToRGB'); c = lin(claro); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[0].color = tuple(x * .78 for x in c[:3]) + (1,); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = tuple(min(1, x * 1.16) for x in c[:3]) + (1,); L.new(ru.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color']); return m
def plano(m, z=0, t=60): bpy.ops.mesh.primitive_plane_add(size=t, location=(0, 0, z)); bpy.context.object.data.materials.append(m); return bpy.context.object

# Vista desde arriba: el tablero es el plano XY y la luz entra por arriba a la izquierda.
def luces(): luz(-3.2, 4.4, 5.5, 2.2, 520, (1, .96, .9)); luz(4, 1, 4, 3, 90, (.8, .88, 1)); luz(-1, -5, 3, 3, 110, (1, .86, .7))
CANICAS = {'rojo': ('#E01E26', '#FFE9DF'), 'ambar': ('#FFC400', '#FFF3C4'), 'azul': ('#1747D8', '#CFE3FF'), 'blanco': ('#F6F1E6', '#E0483A'), 'turquesa': ('#19C2A8', '#F4FFFB'), 'morado': ('#7A22C9', '#FFD9F4')}
def canica(k): # ojo de gato: vidrio teñido con aspas de color torcidas por dentro
    s = limpia(); s.render.film_transparent = True; luces(); plano(mat('#F3E7CF', .9), -1.02); c, d = CANICAS[k]; tinte = lin(c)
    if k == 'blanco': v = mat(c, .05, coat=1)
    else: v = mat(c, .0, trans=1, ior=1.38); v.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = tuple(max(.02, x) ** .42 for x in tinte[:3]) + (1,)
    bola(0, 0, 0, 1, v)
    def aspa(col, brillo, a0, r0, r1, giro, an): # superficie en hélice de polo a polo
        m = mat(col, .25, coat=.5); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = brillo; vs = []; fs = []; M = 90; Q = 10
        for i in range(M + 1):
            z = -1 + 2 * i / M; e = math.sqrt(max(0, 1 - z * z))
            for q in range(Q): u = q / (Q - 1); a = a0 + giro * z + (u - .5) * an; rr = (r0 + (r1 - r0) * math.sin(u * math.pi)) * e; vs.append((rr * math.cos(a), rr * math.sin(a), z * (.99 if r1 > .9 else .8)))
        for i in range(M):
            for q in range(Q - 1): n = i * Q + q; fs.append((n, n + 1, n + Q + 1, n + Q))
        me = bpy.data.meshes.new('a'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('a', me); bpy.context.collection.objects.link(o); me.materials.append(m); suave(o); o.rotation_euler = (math.radians(62), math.radians(20), math.radians(38)); return o
    if k == 'blanco':
        for q, (col, an) in enumerate([('#D7263D', .5), ('#1D4FA8', .22), ('#D7263D', .5), ('#1D4FA8', .22)]): aspa(col, .1, q * 1.57, 1.018, 1.018, 1.5, an)
    else:
        for q in range(3): aspa(c, .5, q * 2.094, .3, .72, 1.5, 1.35)
        for q in range(3): aspa(d, .4, q * 2.094 + .85, .5, .78, 1.5, .3)
    camara(s, (0, 0, 10), (0, 0, 0), 2.0, 200, 200, 240)

def especial(k): # bola de acero, bola de fuego y la esfera de vidrio que guarda el juguete
    s = limpia(); s.render.film_transparent = True; luces()
    if k == 'acero': s.world.node_tree.nodes['Background'].inputs[1].default_value = .7; plano(mat('#59636B', .9), -1.02); bola(0, 0, 0, 1, mat('#AEB9C4', .24, 1)); camara(s, (0, 0, 10), (0, 0, 0), 2.0, 200, 200, 160)
    if k == 'fuego':
        plano(mat('#2A0E06', .9), -1.02); m = mat('#1A0500', .12, coat=1); n = m.node_tree; N = n.nodes; p = N['Principled BSDF']; ru = N.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 1.5; ru.inputs['Detail'].default_value = 5; ru.inputs['Distortion'].default_value = 1.4; co = N.new('ShaderNodeTexCoord'); n.links.new(co.outputs['Object'], ru.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .36; e[0].color = lin('#5A0A00'); e[1].position = .62; e[1].color = lin('#FFB01F'); x = e.new(.47); x.color = lin('#FF4A00'); n.links.new(ru.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .95; bola(0, 0, 0, 1, m)
        camara(s, (0, 0, 10), (0, 0, 0), 2.0, 200, 200, 200)
    if k == 'esfera':
        s.cycles.film_transparent_glass = True; v = mat('#F4FFFB', 0, trans=1, ior=1.45); o = bola(0, 0, 0, 1, v); bola(0, 0, 0, .965, v); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; camara(s, (0, 0, 10), (0, 0, 0), 2.0, 480, 480, 200)

def juguete(k):
    s = limpia(); s.render.film_transparent = True; luz(-3.5, -5, 5.5, 2.6, 640, (1, .95, .88)); luz(4.5, -3, 2, 3, 170, (.8, .88, 1)); luz(0, 4, 5, 3, 260, (1, .9, .78)); w = s.world.node_tree.nodes['Background'].inputs[1]; w.default_value = .5
    R, A, V, Z, C = (mat(h, .3, coat=1) for h in ('#C8202A', '#F2AE1C', '#1F7A55', '#1D4FA8', '#FFF1D8')); ma = madera('#D9A05B', '#A8682E'); os = madera('#8A5530', '#5A3218'); lat = mat('#E3AE4A', .2, 1); ac = mat('#D8DDE2', .18, 1); piv = []
    if k == 'trompo':
        piv = [torno([(0, -1.42, ac), (.05, -1.36, ac), (.07, -1.12, ac)] + curva([(.12, -1.12, ma), (.3, -.9, ma), (.62, -.42, R), (.9, .02, C), (.98, .2, Z), (1.0, .36, A), (.93, .58, R), (.62, .8, ma), (.27, .9, ma), (.17, .96, ma), (.15, 1.16, ma), (.2, 1.26, ma), (.16, 1.36, ma), (0, 1.4, ma)]))]; giro = (0, .3, 0)
    if k == 'campana':
        piv = [torno(curva([(1.08, -.92, lat), (1.12, -.84, lat), (.98, -.62, lat), (.8, -.2, lat), (.7, .3, lat), (.6, .66, lat), (.36, .9, lat), (.16, .97, lat), (0, .98, lat)])), bola(0, 0, -.98, .2, lat), torno([(.045, -.9, lat), (.045, .4, lat)]), torno([(.715, .2, R), (.73, .22, R), (.715, .36, R), (.69, .37, R)])]
        bpy.ops.mesh.primitive_torus_add(major_radius=.2, minor_radius=.06, location=(0, 0, 1.15), rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=24); o = suave(bpy.context.object); o.data.materials.append(lat); piv.append(o); giro = (0, .16, 0)
    if k == 'yoyo':
        for q in (-1, 1): o = torno([(0, .1, R), (.9, .1, R)] + curva([(1.16, .14, R), (1.22, .26, R), (1.14, .42, R), (.96, .5, R)]) + [(.93, .49, C), (.76, .52, C), (.74, .5, A), (.5, .53, A), (.48, .51, Z), (.24, .54, Z), (.22, .53, C), (0, .55, C)]); o.rotation_euler = (0 if q > 0 else math.pi, 0, 0); piv.append(o)
        piv.append(torno([(.3, -.1, C), (.3, .1, C)])); giro = (math.radians(74), 0, .5)
    if k == 'maraca':
        piv = [torno(curva([(0, -1.5, ma), (.13, -1.48, ma), (.17, -1.38, ma), (.1, -1.2, ma), (.1, -.7, ma), (.12, -.42, R), (.3, -.3, R), (.62, -.05, A), (.79, .3, C), (.8, .52, V), (.72, .82, R), (.5, 1.1, R), (.24, 1.24, R), (0, 1.28, R)]))]; giro = (0, .5, 0)
    if k == 'pelota':
        o = bola(0, 0, 0, 1.24, R); cs = [R, C, Z, C, A, C, V, C]; o.data.materials.clear(); [o.data.materials.append(m) for m in cs]
        for p in o.data.polygons: c = p.center; p.material_index = int((math.atan2(c.y, c.x) + math.pi) / (2 * math.pi) * 8) % 8
        piv = [o, bola(0, 0, 1.2, .2, C, (1, 1, .3))]; giro = (.75, .35, 0)
    if k == 'pajarito':
        piv = [bola(0, 0, -.2, .86, Z, (1.15, .85, .92)), bola(-.62, 0, .52, .52, Z), bola(-.28, -.1, -.34, .7, C, (1, .9, .9)), bola(.18, -.62, -.12, .5, R, (1.15, .35, .72), (0, .35, 0)), bola(.3, -.72, -.1, .3, A, (1.2, .3, .6), (0, .35, 0)), bola(-.8, -.4, .62, .115, C), bola(-.84, -.49, .63, .06, mat('#17110F', .1, coat=1)), torno([(.5, -1.12, ma), (.56, -1.08, ma), (.56, -.96, ma), (.42, -.9, ma), (0, -.9, ma)])]
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.17, depth=.42, location=(-1.24, -.05, .48), rotation=(0, -math.pi / 2, 0)); o = suave(bpy.context.object); o.data.materials.append(A); piv.append(o)
        for q in (-1, 0, 1): piv.append(bola(1.12, q * .14, .06 + abs(q) * -.06, .42, [R, A, R][q + 1], (1.1, .22, .3), (0, -.45 - q * .14, 0)))
        for q in range(3): piv.append(bola(-.55 + q * .14, 0, 1.08 + (q == 1) * .08, .1, R, (.7, .7, 1.7), (0, (q - 1) * .4, 0)))
        giro = (0, 0, .12)
    if k == 'carrito':
        piv = [caja(0, 0, -.32, 2.3, 1.0, .5, R, .2), caja(.12, 0, .2, 1.25, .9, .72, A, .22), caja(.44, -.44, .22, .42, .08, .38, mat('#CDE8F2', .08, coat=1), .035), caja(-.16, -.44, .22, .46, .08, .38, mat('#CDE8F2', .08, coat=1), .035), caja(.12, 0, .6, 1.1, .8, .09, C, .04), bola(-1.14, -.3, -.28, .12, C), caja(-1.1, 0, -.46, .16, 1.05, .14, ac, .05), caja(1.1, 0, -.46, .16, 1.05, .14, ac, .05)]
        for x in (-.66, .66):
            o = torno([(0, -.16, os), (.3, -.16, os)] + curva([(.38, -.14, os), (.42, 0, os), (.38, .14, os)]) + [(.26, .16, C), (.13, .17, R), (.11, .2, R), (0, .21, R)]); o.location = (x, -.52, -.58); o.rotation_euler = (math.pi / 2, 0, 0); piv.append(o)
        giro = (0, 0, -.3)
    if k == 'jarrito':
        ba = mat('#B4552C', .25, coat=.8); piv = [torno(curva([(0, -1.05, ba), (.52, -1.04, ba), (.6, -.98, ba), (.82, -.6, ba), (.98, -.1, ba), (.9, .3, C), (.62, .62, ba), (.52, .78, ba), (.56, .98, ba), (.68, 1.1, ba), (.62, 1.12, ba), (.5, .98, os), (.44, .7, os), (0, .5, os)]))]
        for q in range(11): a = -math.pi / 2 + (q - 5) * .36; piv.append(bola(.955 * math.cos(a), .955 * math.sin(a), .16, .085, [Z, V][q % 2], (1, 1, 1)))
        bpy.ops.mesh.primitive_torus_add(major_radius=.4, minor_radius=.085, location=(.92, 0, .42), rotation=(math.pi / 2, 0, 0), major_segments=64, minor_segments=24); o = suave(bpy.context.object); o.data.materials.append(ba); o.scale = (1, 1.15, 1); piv.append(o); giro = (0, .06, 0)
    g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
    for o in piv: o.parent = g
    g.rotation_euler = giro; camara(s, (0, -10, 3.4), (0, 0, 0), 3.1, 480, 480, 160)

def tablero():
    s = limpia(); luz(-7, 14, 13, 8, 5200, (1, .94, .84), (0, 3, 0)); luz(8, 4, 9, 8, 700, (.8, .9, 1), (0, 0, 0)); plano(fieltro(), 0, 80); W, H = 9.0, 19.5; nog = madera('#7A4526', '#3C1E10', .42, .8, .3, 1); nt = madera('#7A4526', '#3C1E10', .42, .8, .3, 0); lat = mat('#D9A441', .22, 1)
    for q in (-1, 1): caja(q * (W / 2 - .02), 0, .4, .62, 60, 1.1, nog, .16); caja(q * (W / 2 - .36), 0, .22, .07, 60, .5, lat, .03)
    caja(0, H / 2 - .45, .5, 30, 1.7, 1.3, nt, .18); caja(0, H / 2 - 1.34, .24, W - .7, .08, .5, lat, .03); camara(s, (0, 0, 30), (0, 0, 0), H, 1080, 2340, 72)
def cuna(): # base de madera y latón desde donde sale la canica
    s = limpia(); s.render.film_transparent = True; luces(); nog = madera('#8A5230', '#4A2614', .8, .9, .28, 0); lat = mat('#E0AC48', .2, 1)
    o = torno(curva([(0, -.5, nog), (1.7, -.5, nog), (1.95, -.4, nog), (2.0, -.1, nog), (1.86, .1, nog), (1.6, .14, nog)]) + [(1.5, .16, lat), (1.44, .24, lat), (1.32, .26, lat), (1.24, .18, lat), (1.2, -.1, os_()), (0, -.45, os_())]); camara(s, (0, 0, 10), (0, 0, 0), 4.2, 420, 420, 140)
def os_():
    if 'hondo' not in bpy.data.materials: mat('#241108', .6, nombre='hondo')
    return bpy.data.materials['hondo']

JUG = ['trompo', 'campana', 'yoyo', 'maraca', 'pelota', 'pajarito', 'carrito', 'jarrito']
if __name__ == '__main__':
  for n in SOLO or [*CANICAS, *JUG, 'acero', 'fuego', 'esfera', 'tablero', 'cuna']:
    (canica if n in CANICAS else juguete if n in JUG else especial if n in ('acero', 'fuego', 'esfera') else lambda n: globals()[n]())(n); bpy.context.scene.render.filepath = f'{SAL}/{n}.png'; bpy.ops.render.render(write_still=True); print('LISTO', n, flush=True)
