"""Fotos de la gata y de su ropa. Uso: python3 ropas.py <salida> feliz|triste|parpadea|dormida|despierta|madera|<prenda>...
De cada prenda salen cuatro: sola y puesta (p-), con su luz y con el mapa de colores que pide la app."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *; import gata, ropa; from hacer import caja
CUADRO, CENTRO = 4.4, (0, 0, 1.75)
def une(luz, mapa, sal, n, px, recorta):
    l = np.asarray(Image.open(luz).convert('RGBA')); m = np.asarray(Image.open(mapa).convert('RGBA')); k = np.clip(np.round(m[..., 0] / 30), 0, 7).astype(np.uint8); hay = l[..., 3] > 0; falta = m[..., 3] < 128
    from scipy.ndimage import distance_transform_edt as d; i = d(falta, return_distances=False, return_indices=True); k = k[tuple(i)]
    t = np.zeros(k.shape, np.uint8); Y, X = np.mgrid[:px, :px]
    for c in range(8): q = np.flatnonzero((k == c) & hay); o = q[np.lexsort((X.ravel()[q], -(Y.ravel()[q] // 7)))]; t.ravel()[o] = (np.arange(len(o)) * 254 // max(1, len(o))).astype(np.uint8)
    b = Image.fromarray(np.stack([k * 30, t, np.zeros_like(k), np.where(hay, 255, 0).astype(np.uint8)], -1), 'RGBA'); g = (l[..., :1] * 0.86).astype(np.uint8); a = Image.fromarray(np.dstack([g] * 3 + [l[..., 3:]]), 'RGBA'); a.save(f'{sal}/{n}-luz.png'); b.save(f'{sal}/{n}-mapa.png')
def carrete():
    torno([(0.42, 1.3), (0.42, -1.3)], '#F2C78E', st=0.1)
    for s in (1, -1): torno([(0.05, .24), (0.95, .22), (1.1, .1), (1.12, 0), (1.1, -.1), (0.95, -.22), (0.05, -.24)], '#FFE7C2', st=0.11, pos=(0, 0, s * 1.36))
if __name__ == '__main__':
    sal = sys.argv[1]
    for n in sys.argv[2:]:
        if n in ('feliz', 'triste', 'parpadea'): limpia(); MODO[0] = None; HUECO[0] = False; gata.cuerpo(); gata.cabeza(); gata.cara(n); foto(f'{sal}/g-{n}.png', 800, CENTRO, CUADRO, 40); continue
        if n == 'madera': limpia(); MODO[0] = None; HUECO[0] = False; carrete(); foto(f'{sal}/g-madera.png', (460, 644), (0, 0, 0), 3.5, 40, inclina=4); continue
        if n in ('dormida', 'despierta'): limpia(); MODO[0] = None; HUECO[0] = False; gata.acostada('duerme' if n == 'dormida' else 'feliz'); foto(f'{sal}/g-{n}.png', (440, 360), (0.12, 0, 0.72), 3.3, 40, inclina=14); continue
        for solo in (True, False):
            px = 560 if solo else 640
            for modo in ('luz', 'mapa'):
                limpia(); MODO[0] = modo; HUECO[0] = False; ropa.ROPA[n](solo)
                if solo: lo, hi = caja(); c = (lo + hi) / 2; C, a = (c[0], 0, c[1] / np.cos(np.radians(7))), max(hi - lo) * 1.06
                else:
                    C, a = CENTRO, CUADRO
                    if n not in ropa.DETRAS: HUECO[0] = True; MATS.pop('lana', None); gata.cuerpo(); gata.cabeza(); gata.cara(); HUECO[0] = False
                foto(f'{sal}/_{n}-{modo}.png', px, C, a, 28, plano=modo == 'mapa')
            une(f'{sal}/_{n}-luz.png', f'{sal}/_{n}-mapa.png', sal, n if solo else 'p-' + n, px, not solo)
