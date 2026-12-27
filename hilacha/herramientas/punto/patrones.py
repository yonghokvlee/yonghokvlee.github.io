"""Patrones de cada prenda, como en una revista de tejido: cada letra es un punto.
z: piezas cosidas de prendas.js · b: franja de y0 a y1 · m: motivo repetido · u: motivo suelto. `en` dice sobre qué color va."""
COR = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
CORCHICO = ['##.##', '#####', '.###.', '..#..']
COROTE = ['.###.###.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....']
FLOR = ['..##...', '.###.#.', '.##o###', '..ooo..', '###o##.', '.#.###.', '...##..']
FLOR = ['.##.##.', '.##.##.', '#.ooo.#', '##ooo##', '#.ooo.#', '.##.##.', '.##.##.']
ZIG = ['#.....', '##...#', '.##.##', '..###.', '...#..']
PUNTO = ['#...', '....', '..#.']
LINEA = ['#']
z = lambda ks, c, en=None: ('z', ks, c, en)
b = lambda y0, y1, c, en=0: ('b', y0, y1, c, en)
m = lambda t, y, c, paso, en=0, corre=0, c2=None: ('m', t, y, c, paso, en, corre, c2)
u = lambda t, x, y, c, en=0, c2=None: ('u', t, x, y, c, en, c2)
PATRON = {
    'camisa': [z([1, 2], 1), b(44, 63, 3), m(COR, 46.5, 4, 9, 3), m(LINEA, 40, 5, 1), m(LINEA, 65, 5, 1), m(PUNTO, 70, 6, 4), z([3, 6], 2), m(LINEA, 30, 7, 1, 1), b(83, 100, 1)],
    'pantalon': [z([1], 1), z([3, 4], 3), z([2], 2), z([5], 4), u(CORCHICO, 30, 56, 5, 4), u(FLOR, 69, 52, 6, 0, 7), m(PUNTO, 74, 5, 4), m(LINEA, 85, 5, 1, 2)],
    'vestido': [z([1], 1), z([3], 3), b(66, 71, 4), m(PUNTO, 80, 5, 4, 3), z([2], 2), z([5], 5), m(FLOR, 47, 6, 9, 0, 0, 7)],
    'gorra': [b(46, 60, 3), m(ZIG, 47.5, 4, 6, 3), m(LINEA, 42, 5, 1), m(PUNTO, 33.5, 6, 4), m(LINEA, 28, 7, 1), z([1], 1), z([2], 2)],
    'calcetin': [b(21, 38, 4), m(COR, 23, 5, 8, 4, 1), m(LINEA, 40, 6, 1), m(PUNTO, 45, 7, 4), z([2], 2), z([3], 3), z([1], 1)],
    'chaqueta': [b(34, 48, 6), m(ZIG, 35.5, 7, 6, 6), z([1, 2], 1), z([3], 2), z([4, 5], 3), z([6], 4), z([7], 5)],
    'miton': [b(14, 24, 3), m(PUNTO, 15, 6, 4, 3), u(COROTE, 57, 30, 4), b(55, 62, 5), m(LINEA, 52, 7, 1), z([2], 2), z([1], 1)],
    'bufanda': [m(PUNTO, 16, 4, 4), m(PUNTO, 31, 4, 4), b(52, 57, 1), b(61, 66, 2), b(70, 75, 3), m(LINEA, 48.5, 6, 1), m(LINEA, 79, 7, 1), b(84, 100, 5)],
    'delantal': [z([1], 1), z([3], 3), z([4], 4), z([5], 5), z([2], 2), m(CORCHICO, 68, 6, 7, 1), u(FLOR, 50, 38, 6, 0, 7)],
    'mochila': [z([1], 1), z([2], 2), m(ZIG, 24, 3, 6, 2), z([3], 3), z([4], 4), z([5], 5), u(COR, 50, 69, 6, 1), m(LINEA, 21, 7, 1, 2)],
    'tenis': [m(PUNTO, 44, 5, 4), z([3], 3), z([4], 4), z([2], 2), z([1], 1), z([6], 6), u(CORCHICO, 17.5, 50, 7, 3)],
    'falda': [m(LINEA, 26, 7, 1), m(CORCHICO, 31, 5, 7), m(LINEA, 44, 7, 1), b(48, 63, 4), m(ZIG, 50, 6, 6, 4), z([2], 2), z([3], 3), z([1], 1)],
    'mono': [m(PUNTO, 26, 1, 4), z([1], 1)], 'corona': [m(PUNTO, 50, 1, 4), z([1], 1), z([2], 1)], 'flor': [z([1], 1)], 'lentes': [z([1], 1)],
    'capa': [m(CORCHICO, 34, 1, 8), m(CORCHICO, 58, 1, 8, 0, 4), z([1], 1)], 'alas': [z([1], 1)], 'collar': [z([1], 1)], 'bolsa': [u(CORCHICO, 73, 80, 1), z([1], 1)],
}

def pinta(ops, zonas, c, f, FI, np):
    """Color de cada punto: c es la columna contada desde el centro y f la vuelta."""
    col = np.zeros(c.shape, int); alza = []
    for o in ops:
        en = lambda e: np.ones(c.shape, bool) if e is None else col == e
        if o[0] == 'z':
            q = np.zeros(c.shape, bool)
            for k in o[1]: q |= zonas[k]
            q &= en(o[3]); col = np.where(q, o[2], col); alza.append(q)
        elif o[0] == 'b': col = np.where((f >= round(o[1] / FI)) & (f < round(o[2] / FI)) & en(o[4]), o[3], col)
        else:
            t = o[1]; W = len(t[0]); A = np.array([[{'.': 0, '#': 1, 'o': 2}[q] for q in r] for r in t])
            if o[0] == 'm': y, a, paso, e, corre, b2 = o[2:]; x = c + W // 2 + corre; x = np.mod(x, paso)
            else: X, y, a, e, b2 = o[2:]; x = c - round((X - 50) / 3.0) + W // 2
            r = f - round(y / FI); ok = (x >= 0) & (x < W) & (r >= 0) & (r < len(t))
            v = np.where(ok, A[np.clip(r, 0, len(t) - 1), np.clip(x, 0, W - 1)], 0) * en(e); col = np.where(v == 1, a, np.where(v == 2, b2 or a, col))
    return col, alza
