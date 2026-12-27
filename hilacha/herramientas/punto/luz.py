"""Ilumina un relieve (matriz de alturas) con Blender y guarda la imagen."""
import numpy as np, bpy
from mathutils import Vector

def ilumina(H, dentro, U, destino, muestras=24):
    """H: altura de cada pixel; dentro: qué pixeles existen; U: pixeles por unidad (la figura mide unas 100 unidades)."""
    h, w = H.shape; ancho, alto = w / U, h / U
    bpy.ops.wm.read_factory_settings(use_empty=True); e = bpy.context.scene; r = e.render; r.engine = 'CYCLES'; e.cycles.device = 'CPU'; e.cycles.samples = muestras; e.cycles.use_denoising = False; e.cycles.max_bounces = 4
    r.resolution_x, r.resolution_y = w, h; r.film_transparent = True; e.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(ancho, alto); cam.location = (0, 0, 200); cam.data.clip_end = 500; e.collection.objects.link(cam); e.camera = cam
    m = bpy.data.worlds.new('w'); e.world = m; m.use_nodes = True; f = m.node_tree.nodes['Background'].inputs; f[0].default_value = (1, 1, 1, 1); f[1].default_value = .42
    for pos, en, t in (((-90, 90, 95), 150000, 45), ((100, 60, 70), 26000, 60)):
        a = bpy.data.lights.new('l', 'AREA'); a.energy = en; a.size = t; o = bpy.data.objects.new('l', a); o.location = pos; o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); e.collection.objects.link(o)
    mat = bpy.data.materials.new('lana'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (.62, .62, .62, 1); b['Roughness'].default_value = .85; b['Sheen Weight'].default_value = .5
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); v = np.stack([(xx + .5) / U - ancho / 2, alto / 2 - (yy + .5) / U, H], -1).reshape(-1, 3); i = np.arange(w * h).reshape(h, w)
    q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1)[dentro[:-1, :-1] & dentro[1:, :-1] & dentro[:-1, 1:] & dentro[1:, 1:]]
    me = bpy.data.meshes.new('m'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel().astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.update(); me.validate(); me.materials.append(mat)
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); e.collection.objects.link(bpy.data.objects.new('p', me)); r.filepath = destino; bpy.ops.render.render(write_still=True)
