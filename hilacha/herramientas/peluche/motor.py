"""Muñecos de ganchillo en 3D: cada pieza es una superficie con sus puntos en relieve de verdad.

Unidades: y hacia atrás, z hacia arriba, x a la derecha de quien mira. La cámara mira desde -y.
Un color puede ser '#hex' o una función f(x, y, z) -> lista de índices con su paleta: (f, ['#..', ...]).
"""
import bpy, numpy as np
from mathutils import Matrix
from scipy.ndimage import distance_transform_edt as dist, map_coordinates as lee, gaussian_filter as suave
from PIL import Image, ImageDraw

PUNTO = 0.098  # ancho de un punto
VERTS = 9     # vértices por punto

def lineal(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def relieve(s, t):
    """Altura de un punto en su celda: dos gajos en V que montan sobre la fila de arriba."""
    a = np.zeros_like(s)
    for dt in (-1, 0, 1):
        for lado in (-1, 1):
            x = s - 0.5 - lado * 0.245; y = t - 0.5 - dt; g = lado * 0.36
            u = x * np.cos(g) - y * np.sin(g); v = x * np.sin(g) + y * np.cos(g)
            d = (u / 0.29) ** 2 + (v / 0.74) ** 2; h = np.sqrt(np.clip(1 - d, 0, 1)) * (0.93 + 0.07 * np.sin((v * 1.6 + u * 1.2) * 19)); a = np.maximum(a, h)
    return a

def rot(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); c, s = np.cos, np.sin
    return np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]]) @ np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]) @ np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]])

def malla(P, col, cierra=True, mat='lana', quads=None):
    n, m = P.shape[:2]; me = bpy.data.meshes.new('m'); V = P.reshape(-1, 3)
    i = np.arange(n - 1)[:, None]; j = np.arange(m if cierra else m - 1)[None]; k = (j + 1) % m
    F = np.stack([np.broadcast_to(q, (n - 1, j.size)) for q in (i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j)], -1).reshape(-1, 4)
    if quads is not None: F = F[quads.reshape(-1)]
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c = np.concatenate([col.reshape(-1, 3), np.ones((len(V), 1))], 1); a.data.foreach_set('color', c.astype(np.float32).ravel())
    o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); me.materials.append(material(mat)); return o

PRUEBA = ['#ff7f6e', '#6cc6ff', '#ffd05c', '#7ed08b', '#ff9fcb', '#ffffff', '#a98be0', '#7a5548']
MATS = {}
HUECO = [False]  # la gata recorta la prenda sin verse
def material(n):
    n = 'hueco' if HUECO[0] else 'plano' if MODO[0] == 'mapa' else n
    if n in MATS: return MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'col'
    if n == 'plano': # para los mapas de color de las prendas
        e = N.new('ShaderNodeEmission'); L.new(a.outputs[0], e.inputs[0]); L.new(e.outputs[0], N['Material Output'].inputs[0])
    elif n == 'hueco': h = N.new('ShaderNodeHoldout'); L.new(h.outputs[0], N['Material Output'].inputs[0])
    else:
        L.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.08 if n == 'ojo' else 0.35 if n == 'liso' else 0.9
        if n == 'lana':
            b.inputs['Sheen Weight'].default_value = 0.35; b.inputs['Sheen Roughness'].default_value = 0.4; b.inputs['Specular IOR Level'].default_value = 0.15
            t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 60; t.inputs['Detail'].default_value = 3; u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 0.35; u.inputs['Distance'].default_value = 0.02; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    MATS[n] = m; return m

MODO = [None]  # 'luz' o 'mapa' al hacer prendas; un color entero o (f, None) es un número de color de la prenda
def crema(h):
    if not CRUDO[0]: return h
    l = np.dot([int(h[i:i + 2], 16) for i in (1, 3, 5)], [.3, .59, .11]) / 255; k = 0.86 + 0.14 * l; return '#%02x%02x%02x' % tuple(int(v * k) for v in (244, 231, 204)) if l > 0.24 else '#8d7a62'
def indice(col, C): return np.broadcast_to(col if isinstance(col, int) else np.asarray(col[0](C[..., 0], C[..., 1], C[..., 2])).astype(int), C.shape[:-1])
CRUDO = [False]  # lana sin teñir: todo crema menos los ojos
def colores(col, C):
    """Color de cada punto según el centro de su celda, para que las manchas sigan el tejido."""
    if isinstance(col, int) or col[1] is None:
        i = indice(col, C); return np.broadcast_to(lineal('#d2d2d2'), C.shape) if MODO[0] == 'luz' else np.repeat(i[..., None] * 30 / 255, 3, -1) if MODO[0] == 'mapa' else np.array([lineal(p) for p in PRUEBA])[i]
    if isinstance(col, str): return np.broadcast_to(lineal(crema(col)), C.shape)
    f, pal = col; i = np.asarray(f(C[..., 0], C[..., 1], C[..., 2])).astype(int); return np.array([lineal(crema(p)) for p in pal])[np.broadcast_to(i, C.shape[:-1])]

def superficie(f, largo, vuelta, col, st=PUNTO, alto=0.6, T=None, pos=(0, 0, 0), mat='lana', quita=None, sesgo=0):
    """f(ang 0..1, w 0..1) -> (…,3). largo: del meridiano; vuelta(w): perímetro a esa altura."""
    st = st if st else 0.08; filas = max(2, round(largo / (st * 0.86))); n = filas * VERTS + 1; W = np.linspace(0, 1, n)
    per = np.array([vuelta(w) for w in W]); m = int(np.clip(per.max() / st * VERTS, 24, 900)); A = np.arange(m) / m; aa, ww = np.meshgrid(A, W)
    fila = np.minimum((ww * filas).astype(int), filas - 1); num = np.maximum(3, np.round(np.array([vuelta((k + 0.5) / filas) for k in range(filas)]) / st)); q = aa * num[fila] + (fila % 2) * 0.5 * 0 + sesgo; cel = np.floor(q)
    P = f(aa, ww); e = 1e-3; da = f(aa + e, ww) - f(aa - e, ww); dw = f(aa, np.minimum(ww + e, 1)) - f(aa, np.maximum(ww - e, 0)); N = np.cross(da, dw); L = np.linalg.norm(N, axis=-1, keepdims=True)
    N = np.where(L > 1e-12, N / np.maximum(L, 1e-12), 0); ext = f(aa, np.full_like(ww, 0.02)); N[0] = N[1].mean(0) if per[0] < st else N[0]; N[-1] = N[-2].mean(0) if per[-1] < st else N[-1]
    if alto: P = P + N * (relieve(q - cel, ww * filas - fila) * st * alto * np.minimum(1, per / (st * 4))[:, None])[..., None]
    C = f(((cel + 0.5 - sesgo) / num[fila]), (fila + 0.5) / filas); R = np.eye(3) if T is None else T; col = colores(col, C)
    return malla(P @ R.T + np.array(pos), col, mat=mat, quads=None if quita is None else ~quita(aa[:-1], ww[:-1]))

def torno(perfil, col, sx=1, sy=1, cuad=1, st=PUNTO, onda=(0, 0), **k):
    """Pieza de revolución: perfil [(r, z), ...] de arriba abajo. cuad < 1 da secciones casi cuadradas."""
    p = np.array(perfil, float); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); t = np.linspace(0, 1, 400)
    from scipy.interpolate import PchipInterpolator as I
    g = np.stack([I(s / s[-1], p[:, 0])(t), I(s / s[-1], p[:, 1])(t)], 1); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(g, axis=0).T))]); L = d[-1]; r = np.interp(t, d / L, g[:, 0]); z = np.interp(t, d / L, g[:, 1])
    # En las secciones cuadradas el ángulo avanza por arco, para que los puntos queden parejos.
    th = np.linspace(0, 1, 2001); q = lambda v: np.sign(v) * np.abs(v) ** cuad; arco = np.concatenate([[0], np.cumsum(np.hypot(np.diff(q(np.cos(th * 2 * np.pi))) * sx, np.diff(q(np.sin(th * 2 * np.pi))) * sy))]); arco /= arco[-1]
    def f(a, w):
        if cuad != 1: a = np.interp(np.mod(a, 1), arco, th)
        R = np.interp(w, t, r) * (1 + onda[0] * np.asarray(w) ** 1.5 * np.cos(np.asarray(a) * 2 * np.pi * onda[1])); a = -np.asarray(a); c, s = np.cos(a * 2 * np.pi), np.sin(a * 2 * np.pi); e = lambda v: np.sign(v) * np.abs(v) ** cuad
        return np.stack([R * e(c) * sx, R * e(s) * sy, np.interp(w, t, z)], -1)
    return superficie(f, L, lambda w: 2 * np.pi * np.interp(w, t, r) * (sx + sy) / 2 * (1 if cuad == 1 else 1.18), col, st, **k)

def bola(rx, ry, rz, col, p=1, **k):
    """Elipsoide; p > 1 la hace más regordeta."""
    t = np.linspace(0, np.pi, 40); return torno([(np.sin(a) ** (1 / p), rz * np.sign(np.cos(a)) * abs(np.cos(a)) ** (1 / p)) for a in t], col, sx=rx, sy=ry, **k) if False else _bola(rx, ry, rz, col, p, **k)

def _bola(rx, ry, rz, col, p, st=PUNTO, **k):
    e = lambda v: np.sign(v) * np.abs(v) ** (1 / p)
    def f(a, w):
        u = w * np.pi; a = -np.asarray(a); r = e(np.sin(u)); return np.stack([rx * r * np.cos(a * 2 * np.pi), ry * r * np.sin(a * 2 * np.pi), rz * e(np.cos(u))], -1)
    return superficie(f, np.pi * (rz + (rx + ry) / 2) / 2, lambda w: 2 * np.pi * (rx + ry) / 2 * np.sin(w * np.pi) ** (1 / p), col, st, **k)

def tubo(pts, radios, col, st=PUNTO, punta=True, **k):
    """Tubo redondeado que sigue una curva. radios: uno o varios repartidos a lo largo."""
    from scipy.interpolate import CubicSpline
    p = np.array(pts, float); q = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); L0 = q[-1]; cs = CubicSpline(q, p) if len(p) > 2 else (lambda s: p[0] + (p[1] - p[0]) * (np.asarray(s) / L0)[..., None])
    R = np.atleast_1d(np.array(radios, float)); r0, r1 = (R[0], R[-1]) if punta else (0, 0); L = L0 + r0 + r1
    n = 240; s = np.linspace(0, L0, n); c = cs(s); tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); ref = np.array([0, 1, 0.01]) if abs(tg[:, 1]).max() < 0.9 else np.array([1, 0, 0.01]); n1 = np.cross(tg, ref); n1 /= np.linalg.norm(n1, axis=1, keepdims=True); n2 = np.cross(tg, n1)
    def rad(x):
        b = np.interp(np.clip(x, 0, L0) / L0, np.linspace(0, 1, len(R)), R)
        if punta: b = b * np.sqrt(np.clip(1 - (np.clip(-x, 0, r0) / r0) ** 2, 0, 1)) * np.sqrt(np.clip(1 - (np.clip(x - L0, 0, r1) / r1) ** 2, 0, 1))
        return b
    def f(a, w):
        # apretar las puntas para que las filas no se amontonen
        x = np.asarray(w) * L - r0; y = np.clip(x, 0, L0) / L0 * (n - 1); g = lambda M: np.stack([np.interp(y, np.arange(n), M[:, i]) for i in range(3)], -1); t = g(tg); r = rad(x)[..., None]
        return g(c) + t * (x - np.clip(x, 0, L0))[..., None] + r * (np.cos(a * 2 * np.pi)[..., None] * g(n1) + np.sin(a * 2 * np.pi)[..., None] * g(n2))
    return superficie(f, L * 1.1, lambda w: float(2 * np.pi * rad(np.array(w * L - r0))) + 1e-6, col, st, **k)

def frente(a):
    """Ángulo desde el frente, en grados, de una vuelta a en 0..1."""
    a = -np.asarray(a) * 2 * np.pi; return np.degrees(np.arctan2(np.cos(a), -np.sin(a)))

def pompon(r, col, pos): return _bola(r, r, r, col, 1, st=0.075, alto=-2.2, pos=pos)

def anillo(rx, ry, r, col, pos=(0, 0, 0), T=None, desde=-180, hasta=180, **k):
    if hasta - desde > 359: desde, hasta = desde - 4, hasta + 4  # las puntas se montan y no queda rendija
    v = np.radians(np.linspace(desde, hasta, 25)); return tubo([(rx * np.sin(q), -ry * np.cos(q), 0) for q in v], r, col, pos=pos, T=T, punta=abs(hasta - desde) < 359, **k)

def hebra(pts, r, col, **k): return tubo(pts, r, col, st=r * 1.6, **{'alto': 0.35, **k})

def cojin(contorno, grueso, col, T=None, pos=(0, 0, 0), st=PUNTO, alto=0.5, borde=None, hoyos=()):
    """Figura plana rellena: contorno [(x, z), ...] visto de frente. grueso: cuánto se infla."""
    c = np.array(contorno, float); lo, hi = c.min(0) - 0.05, c.max(0) + 0.05; paso = st / VERTS; nx, nz = (np.ceil((hi - lo) / paso)).astype(int) + 1; E = 2
    im = Image.new('L', (nx * E, nz * E)); d = ImageDraw.Draw(im); tr = lambda q: [((x - lo[0]) / paso * E, (z - lo[1]) / paso * E) for x, z in q]; d.polygon(tr(c), fill=255)
    for h in hoyos: d.polygon(tr(h), fill=0)
    M = np.asarray(im.resize((nx, nz), Image.BOX)) > 127; D = dist(M) * paso; b = borde or min(grueso * 1.6, D.max()); H = grueso * np.sqrt(np.clip(1 - (1 - np.clip(D / b, 0, 1)) ** 2, 0, 1)); H = np.where(M, suave(H, 2), 0)
    X, Z = np.meshgrid(lo[0] + np.arange(nx) * paso, lo[1] + np.arange(nz) * paso); s, t = X / st, Z / (st * 0.86); cs, ct = np.floor(s), np.floor(t); Y = -(H + relieve(s - cs, 1 - (t - ct)) * st * alto * np.clip(D / (st), 0, 1)); P = np.stack([X, Y, Z], -1)
    C = np.stack([(cs + 0.5) * st, X * 0, (ct + 0.5) * st * 0.86], -1); R = np.eye(3) if T is None else T; q = M[:-1, :-1] | M[1:, 1:] | M[:-1, 1:] | M[1:, :-1]; return malla(P @ R.T + np.array(pos), colores(col, C), cierra=False, quads=q[:, :])

def ojo(x, y, z, r, alto=1.12, brillo=True, col='#17120f'):
    _bola(r, r * 0.55, r * alto, col, 1, st=r / 3, alto=0, pos=(x, y, z), mat='ojo')
    if brillo:
        for dx, dz, k in ((-0.32, 0.42, 0.3), (0.3, -0.3, 0.14)): _bola(r * k, r * 0.12, r * k, '#ffffff', 1, st=r / 5, alto=0, pos=(x + dx * r, y - r * 0.52, z + dz * r), mat='plano')

def limpia():
    MATS.clear(); bpy.ops.wm.read_factory_settings(use_empty=True)

def foto(ruta, px, centro, ancho, muestras=40, inclina=7, plano=False, gira=0):
    """Cámara ortográfica de frente. ancho: del cuadro, en unidades del muñeco."""
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 1 if plano else muestras; s.cycles.use_denoising = not plano; s.cycles.max_bounces = 4; s.render.film_transparent = True; s.view_settings.view_transform = 'Raw' if plano else 'Standard'
    s.cycles.pixel_filter_type = 'BOX' if plano else 'BLACKMAN_HARRIS'; s.cycles.filter_width = 0.01 if plano else 1.5
    s.render.resolution_x, s.render.resolution_y = (px, px) if isinstance(px, int) else px; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = ruta
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.data.ortho_scale = ancho; R = rot(90 - inclina, 0, gira); d = R @ np.array([0, 0, 20.]); M = Matrix([[*R[i], centro[i] + d[i]] for i in range(3)] + [[0, 0, 0, 1]]); cam.matrix_world = M; s.camera = cam
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 0.97, 0.94, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
    for (x, y, z), e, t, c in (((-4, -6, 6), 420, 4, (1, .95, .88)), ((5, -6, 2), 90, 5, (.9, .94, 1)), ((3, 5, 6), 260, 3, (1, .96, .92))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = c; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); v = np.array([x, y, z], float); f = v / np.linalg.norm(v); u = np.cross([0, 0, 1.], f); u /= np.linalg.norm(u); q = np.cross(f, u); o.matrix_world = Matrix([[u[i], q[i], f[i], v[i] + centro[i]] for i in range(3)] + [[0, 0, 0, 1]])
    bpy.ops.render.render(write_still=True)
