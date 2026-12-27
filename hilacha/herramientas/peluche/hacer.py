"""Hace los dibujos en peluche. Uso: python3 hacer.py <salida> <px> <muestras> <color|crudo> id..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *; import motor
from amigos import AMIGOS
from cosas import COSAS
def caja():
    bpy.context.view_layer.update()
    V = np.concatenate([np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type == 'MESH']); r = np.radians(7); X, Y = V[:, 0], V[:, 2] * np.cos(r) + V[:, 1] * np.sin(r); lo, hi = np.array([X.min(), Y.min()]), np.array([X.max(), Y.max()])
    return lo, hi
if __name__ == '__main__':
    sal, px, mu, modo = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for n in sys.argv[5:]:
        limpia(); CRUDO[0] = modo == 'crudo'; (AMIGOS.get(n) or COSAS[n])()
        # Se encuadra a todo el ancho o alto, con el pie de la figura abajo.
        lo, hi = caja(); t = max(hi - lo) * 1.03; c = (lo + hi) / 2; foto(f"{sal}/{'c' if CRUDO[0] else 'd'}-{n}.png", px, (c[0], 0, c[1] / np.cos(np.radians(7))), t, mu)
