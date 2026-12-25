# Piezas y materiales de obra para los dibujos de Al Hilo. Todo está modelado aquí, sin modelos ajenos.
import bpy, math, random
from mathutils import Vector
R = random.Random(7)

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True
    s.render.film_transparent = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.80, .88, 1, 1); b.inputs[1].default_value = .85
    return s

_m = {}
def mat(nombre, color, rug=.8, grano=0, escala=40, metal=0, vario=0, color2=None):
    if nombre in _m and _m[nombre].name in bpy.data.materials: return _m[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    p.inputs['Roughness'].default_value = rug; p.inputs['Metallic'].default_value = metal
    c = tuple((int(color[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,); p.inputs['Base Color'].default_value = c
    ult = None
    if color2 or grano:
        tc = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = escala; ns.inputs['Detail'].default_value = 6
        l.new(tc.outputs['Object'], ns.inputs['Vector'])
        c2 = tuple((int((color2 or color)[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
        r.color_ramp.elements[0].color = c; r.color_ramp.elements[1].color = c2; l.new(ns.outputs['Fac'], r.inputs[0]); ult = r.outputs[0]
        l.new(ult, p.inputs['Base Color'])
        if grano:
            b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = grano; b.inputs['Distance'].default_value = .01
            l.new(ns.outputs['Fac'], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal'])
    if vario:
        oi = n.new('ShaderNodeObjectInfo'); h = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange')
        mr.inputs['To Min'].default_value = 1 - vario; mr.inputs['To Max'].default_value = 1 + vario
        l.new(oi.outputs['Random'], mr.inputs['Value']); l.new(mr.outputs[0], h.inputs['Value'])
        if ult: l.new(ult, h.inputs['Color'])
        else: h.inputs['Color'].default_value = c
        l.new(h.outputs[0], p.inputs['Base Color'])
    _m[nombre] = m; return m

def materiales():
    _m.clear()
    return dict(
        block=mat('block', '#A2A39D', .95, .6, 55, vario=.16, color2='#878882'), junta=mat('junta', '#D8D6CC', .95),
        concreto=mat('concreto', '#B9BAB4', .9, .25, 14, color2='#A9AAA4'), repello=mat('repello', '#EFE3CC', .9, .2, 9, color2='#E6D8BE'),
        tierra=mat('tierra', '#B5603C', 1, .7, 5, color2='#A2512F'), pasto=mat('pasto', '#7E9A4B', 1, .8, 12, color2='#6B873C'),
        arena=mat('arena', '#DDBB84', 1, .8, 60, color2='#CFA96E'), piedra=mat('piedra', '#8C9094', .9, .3, 8, vario=.28),
        hierro=mat('hierro', '#7A4A34', .55, .3, 60, metal=.55, color2='#5C3627'), alambre=mat('alambre', '#3E3A38', .4, metal=.8),
        costanera=mat('costanera', '#9C3B2C', .5, .15, 30, color2='#8A3226'), lamina=mat('lamina', '#C9D3D8', .28, metal=.75), madera=mat('madera', '#C99A5F', .7, .2, 6, vario=.1, color2='#B98749'),
        saco=mat('saco', '#D9C3A0', .85, .15, 20, color2='#D2BA94'), franja=mat('franja', '#FF4A1C', .7), blanco=mat('blanco', '#F4F1EA', .6),
        oscuro=mat('oscuro', '#2A2E31', .6), naranja=mat('naranja', '#F2541F', .45), loza=mat('loza', '#F1EBDF', .18, vario=.03), loza2=mat('loza2', '#DCC9AC', .2, vario=.05),
        agua=mat('agua', '#5FB4D6', .08), acero=mat('acero', '#B9BEC2', .3, metal=.9), cubeta=mat('cubeta', '#F5F3EC', .4))

def caja(x, y, z, dx, dy, dz, m, bisel=0, rot=0):
    """Esquina mínima (x, y, z)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + dx / 2, y + dy / 2, z + dz / 2)); o = bpy.context.object
    o.scale = (dx, dy, dz); bpy.ops.object.transform_apply(location=False, rotation=False); o.rotation_euler.z = rot; o.data.materials.append(m)
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 3
    return o

def malla(nombre, v, f, m, suave=False):
    d = bpy.data.meshes.new(nombre); d.from_pydata(v, [], f); d.materials.append(m); d.update()
    if suave: d.shade_smooth()
    o = bpy.data.objects.new(nombre, d); bpy.context.collection.objects.link(o); return o

_bl = {}
def block(x, y, z, m, largo=.39, ancho=.14, eje='x'):
    """Block hueco de verdad: dos paredes largas y tres nervios."""
    k = (round(largo, 3), ancho, m.name)
    if k not in _bl or _bl[k].name not in bpy.data.meshes:
        v, f = [], []; e = .028
        def c(x0, y0, x1, y1):
            i = len(v); v.extend([(a, b, h) for h in (0, .19) for a, b in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))])
            f.extend([(i, i+3, i+2, i+1), (i+4, i+5, i+6, i+7)] + [(i+j, i+(j+1) % 4, i+4+(j+1) % 4, i+4+j) for j in range(4)])
        c(0, 0, largo, e); c(0, ancho - e, largo, ancho)
        ns = [0, (largo - e) / 2, largo - e] if largo > .25 else [0, largo - e]
        for a in ns: c(a, e, a + e, ancho - e)
        d = bpy.data.meshes.new('block'); d.from_pydata(v, [], f); d.materials.append(m); d.update(); _bl[k] = d
    o = bpy.data.objects.new('block', _bl[k]); o.location = (x, y, z); bpy.context.collection.objects.link(o)
    if eje == 'y': o.rotation_euler.z = math.pi / 2; o.location.x += ancho
    b = o.modifiers.new('b', 'BEVEL'); b.width = .004; b.segments = 1; b.limit_method = 'ANGLE'
    return o

def tubo(p, r, m, lados=10):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 2; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(p) - 1)
    for i, q in enumerate(p): s.points[i].co = (*q, 1)
    c.materials.append(m); o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); return o

def varilla(a, b, r, m):
    """Varilla corrugada: el cuerpo y sus anillos."""
    tubo([a, b], r, m); a, b = Vector(a), Vector(b); n = int((b - a).length / (r * 3.2)); d = (b - a).normalized(); v, f = [], []
    u = d.orthogonal().normalized(); w = d.cross(u); L = 10
    for i in range(1, n):
        c = a.lerp(b, i / n); j = len(v)
        for s in (-.45, .45):
            for q in range(L): t = q / L * math.tau; v.append(c + d * s * r + (u * math.cos(t) + w * math.sin(t)) * r * 1.16)
        f += [(j + q, j + (q + 1) % L, j + L + (q + 1) % L, j + L + q) for q in range(L)]
        f += [tuple(j + q for q in range(L))[::-1], tuple(j + L + q for q in range(L))]
    if v: malla('anillos', v, f, m)

def lamina(x, y, z, largo, util, m, subir=0, onda=.076, alto=.018):
    """Lámina ondulada: el ancho va en x y el largo en y."""
    n = int(util / onda * 10); v, f = [], []
    for j in (0, 1):
        for i in range(n + 1): a = i / n * util; v.append((x + a, y + j * largo, z + j * subir + alto * math.sin(a / onda * math.tau)))
    f = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]; o = malla('lamina', v, f, m, True)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .004; return o

def monton(x, y, r, h, m, semilla=1, detalle=.03):
    from mathutils import noise
    v, f = [(x, y, h)], []; A, K = 26, 72
    for i in range(1, A + 1):
        q = i / A
        for k in range(K):
            t = k / K * math.tau; rr = r * q * (1 + .07 * math.sin(3 * t + semilla) + .05 * math.sin(5 * t + 2 * semilla)); px, py = x + rr * math.cos(t), y + rr * math.sin(t)
            z = h * (1 - q) ** 1.05 if q > .12 else h * (.88 - (q / .12) ** 2 * .02)
            v.append((px, py, max(0, z + detalle * noise.noise(Vector((px * 5, py * 5, semilla))) * (1 - q * .7))))
    v[0] = (x, y, h * .885)
    for k in range(K): f.append((0, 1 + k, 1 + (k + 1) % K))
    for i in range(A - 1):
        for k in range(K): a = 1 + i * K; f.append((a + k, a + K + k, a + K + (k + 1) % K, a + (k + 1) % K))
    return malla('monton', v, f, m, True)

def piedras(n, x, y, r, h, m, t=(.03, .07)):
    ms = []
    for i in range(7):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(0, 0, -50)); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .32 * (R.random() - .5)
        for v in o.data.vertices: v.co.z *= .78
        o.data.materials.append(m); ms.append(o.data); bpy.data.objects.remove(o)
    for i in range(n):
        q = math.sqrt(R.random()); a = R.random() * math.tau; o = bpy.data.objects.new('p', R.choice(ms)); s = R.uniform(*t)
        o.location = (x + r * q * math.cos(a), y + r * q * math.sin(a), max(s * .5, h * (1 - q) * R.uniform(.82, 1.0))); o.scale = (s,) * 3; o.rotation_euler = [R.random() * 6 for _ in range(3)]
        bpy.context.collection.objects.link(o)

def saco(x, y, z, M, rot=0, franja='franja', dx=.62, dy=.42, dz=.15, parado=False):
    """Saco de papel: caja inflada con las esquinas aplastadas y una franja de color."""
    N = 26; v, f, mi = [], [], []
    def p(a, b, s):
        ax, by = abs(a) ** 3.2, abs(b) ** 3.2; g = (1 - ax) * (1 - by); g = max(g, 0) ** .38
        arr = .008 * math.sin(a * 17 + b * 5) * (1 - g) + .005 * math.sin(b * 23 + a * 9)
        return (a * dx / 2 * (1 - .05 * (1 - b * b) * abs(a)), b * dy / 2 * (1 - .05 * (1 - a * a) * abs(b)), dz / 2 + s * (dz / 2 * g + max(0, arr * .8 * min(1, g * 1.5)) + .009))
    for s in (1, -1):
        for i in range(N + 1):
            for j in range(N + 1): v.append(p(2 * i / N - 1, 2 * j / N - 1, s))
    K = (N + 1) ** 2
    for s in (0, 1):
        for i in range(N):
            for j in range(N):
                a = s * K + i * (N + 1) + j; q = (a, a + N + 1, a + N + 2, a + 1); f.append(q if not s else q[::-1]); u = (i + .5) / N; mi.append(1 if .30 < u < .70 else 0)
    for i in range(N):
        for a, b in ((i, i + 1), (N * (N + 1) + i, N * (N + 1) + i + 1), (i * (N + 1), (i + 1) * (N + 1)), (i * (N + 1) + N, (i + 1) * (N + 1) + N)): f.append((a, b, b + K, a + K)); mi.append(0)
    o = malla('saco', v, f, M['saco'], True); o.data.materials.append(M[franja])
    for q, k in zip(o.data.polygons, mi): q.material_index = k
    o.rotation_euler = (0, -math.pi / 2 + .12 if parado else 0, rot); o.location = (x, y, z + (dx / 2 if parado else 0)); return o

def torno(perfil, x, y, z, m, L=48):
    v = [(r * math.cos(k / L * math.tau), r * math.sin(k / L * math.tau), h) for r, h in perfil for k in range(L)]
    f = [(i * L + k, i * L + (k + 1) % L, (i + 1) * L + (k + 1) % L, (i + 1) * L + k) for i in range(len(perfil) - 1) for k in range(L)]
    o = malla('torno', v, f, m, True); o.location = (x, y, z); return o

def cubeta(x, y, M, relleno=None, z=0, e=1):
    torno([(0, 0), (.115 * e, 0), (.15 * e, .33 * e), (.158 * e, .335 * e), (.158 * e, .36 * e), (.145 * e, .36 * e), (.112 * e, .02 * e), (0, .02 * e)], x, y, z, M['cubeta'])
    torno([(.1325 * e, .15 * e), (.1395 * e, .22 * e)], x, y, z, M['franja'])
    if relleno: monton(x, y, .142 * e, .05 * e, M[relleno], 3, .01).location.z = z + .31 * e
    tubo([(x + .155 * e * math.cos(t), y - .02 - .10 * e * math.sin(t) , z + .34 * e - .13 * e * math.sin(t)) for t in [i / 16 * math.pi for i in range(17)]], .006 * e, M['acero'])

def pala(x, y, z, M, rot=(0, 0, 0)):
    g = bpy.data.objects.new('pala', None); bpy.context.collection.objects.link(g)
    p = [tubo([(0, 0, .32), (0, 0, 1.25)], .018, M['madera']), tubo([(-.07, 0, 1.27), (.07, 0, 1.27)], .02, M['oscuro'])]
    v, f = [], []
    for i in range(9):
        t = i / 8; w = .12 * (1 - .9 * max(0, (.35 - t) / .35) ** 2)
        for j in range(7): s = j / 6 * 2 - 1; v.append((s * w, .035 * s * s - .02, t * .34))
    f = [(i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7) for i in range(8) for j in range(6)]
    b = malla('hoja', v, f, M['oscuro'], True); b.modifiers.new('s', 'SOLIDIFY').thickness = .006; p.append(b)
    for o in p: o.parent = g
    g.location = (x, y, z); g.rotation_euler = rot; return g

def camara(centro, escala, az=-45, el=32, lente=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    a, e = math.radians(az), math.radians(el); d = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    o.location = Vector(centro) + d * 40; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); c.type = 'ORTHO'; c.ortho_scale = escala; c.clip_end = 200; return o

def sol(az=-100, el=48, fuerza=4.2, tam=4):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = fuerza; l.angle = math.radians(tam); l.color = (1, .93, .82); o = bpy.data.objects.new('sol', l); bpy.context.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el); o.rotation_euler = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))).to_track_quat('Z', 'Y').to_euler()

def sombra(t=60):
    bpy.ops.mesh.primitive_plane_add(size=t); o = bpy.context.object; o.is_shadow_catcher = True; return o

def rendir(ruta, w, h, muestras=64):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.cycles.samples = muestras; s.render.filepath = ruta; bpy.ops.render.render(write_still=True)

def obra(M, H):
    """Paredes de block y columnas armadas, sobre un piso de altura H."""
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
    return pared, columna
