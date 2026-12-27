import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *; import gata, ropa
sal, px, solo = sys.argv[1], int(sys.argv[2]), sys.argv[3] == 'solo'
for k, q in enumerate(sys.argv[4:]):
    limpia()
    if not solo: gata.cuerpo(); gata.cabeza(); gata.cara()
    for n in q.split('+'): ropa.ROPA[n](solo)
    if solo:
        V = np.concatenate([np.array([v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type == 'MESH']); lo, hi = V.min(0), V.max(0); c = (lo + hi) / 2; a = max(hi[0] - lo[0], hi[2] - lo[2]) * 1.08
    else: c, a = (0, 0, 1.6), 4.0
    foto(f'{sal}{k}.png', px, c, a, 14)
