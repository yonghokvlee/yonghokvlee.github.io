#!/usr/bin/env python3
"""Lee los PDF semanales del Ministerio de Energía y Minas y actualiza datos/precios.json.

Uso: python3 scripts/actualizar.py [--desde AAAA-MM-DD]
Necesita pdftotext (poppler-utils). Si un archivo no existe o no cuadra, se conserva lo anterior.
"""
import datetime as dt, html, json, re, subprocess, sys, unicodedata, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = 'https://mem.gob.gt/wp-content/uploads/'
SALIDA = Path(__file__).parent.parent / 'datos' / 'precios.json'
LUGARES = SALIDA.with_name('lugares.json')  # rumbo y posición aproximada de cada licencia, hecho a mano
DIAS = 371  # un año de gráfica y una semana de margen
DOCS = {
    'ejecutivo': 'INFORME-EJECUTIVO-DE-PRECIOS-DE-LOS-COMBUSTIBLES-{}.pdf',
    'departamentos': 'Informe-de-precios-de-combustible-a-nivel-nacional-{}.pdf',
    'referencia': 'Precios-de-referencia-en-los-departamentos-{}.pdf',
    'baratas': 'Precios-mas-bajos-de-combustibles-modalidad-autoservicio-y-servicio-completo-{}.pdf',
}
DEPTOS = ['Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 'Guatemala', 'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 'Quiché', 'Retalhuleu', 'Sacatepéquez', 'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 'Totonicapán', 'Zacapa']
METRO = ['Guatemala', 'Santa Catarina Pinula', 'San José Pinula', 'San José del Golfo', 'Palencia', 'Chinautla', 'San Pedro Ayampuc', 'Mixco', 'San Pedro Sacatepéquez', 'San Juan Sacatepéquez', 'San Raymundo', 'Chuarrancho', 'Fraijanes', 'Amatitlán', 'Villa Nueva', 'Villa Canales', 'San Miguel Petapa']
Q = r'(-?Q\s?\d+\.\d+|N/D|--)'


def num(x):
    m = re.search(r'\d+\.\d+', x)
    return float(m[0]) if m else None


def simple(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().strip()


def titulo(s):
    if sum(c.islower() for c in s) > sum(c.isupper() for c in s):
        return s
    menores = {'de', 'del', 'la', 'las', 'los', 'el', 'y', 'a', 'al'}
    return ' '.join(p if i and p in menores else p.upper() if re.fullmatch(r'[ivx]{2,},?|ca-\d+', p) else p.capitalize() for i, p in enumerate(s.lower().split()))


def valido(v):
    """Precio de un galón que puede ser cierto."""
    return v is not None and 10 < v < 80


def leer_ejecutivo(t):
    """Promedios semanales de la capital, autoservicio: {fecha: [súper, regular, diésel]}."""
    t = t.split('2. COMPARACIÓN', 1)[1]
    fechas = re.findall(r'(\d\d)/(\d\d)/(\d{4})', re.search(r'Producto(.+)', t)[1])
    filas = []
    for p in ('Gasolina Superior', 'Gasolina Regular', 'Combustible Diesel'):
        v = [num(x) for x in re.findall(r'Q\d+\.\d+', re.search(p + r'(.+)', t)[1])]
        assert len(v) == len(fechas) and all(map(valido, v)), p
        filas.append(v)
    return {f'{a}-{m}-{d}': [f[i] for f in filas] for i, (d, m, a) in enumerate(fechas)}


def leer_departamentos(t):
    """{departamento: {'a': [súper, regular, diésel], 'c': [...], 'ra': [[mínimo, máximo] por combustible], 'rc': [...]}}; a = autoservicio, c = servicio completo.

    a y c son promedios. Un rango que no contiene a su promedio se deja en None."""
    t = t.split('MÁXIMOS Y MÍNIMOS', 1)[1]
    r, extremos, dep = {}, {}, None
    for l in t.splitlines():
        if l.strip() in DEPTOS:
            dep = l.strip()
        m = re.match(r'\s*Precio Promedio\s+' + r'\s+'.join([Q] * 6), l)
        if m and dep:
            v = [num(x) for x in m.groups()]
            r[dep] = {'a': v[:3], 'c': v[3:]}
        m = re.match(r'\s*Precio (Máximo|Mínimo)\s+' + r'\s+'.join([Q] * 6), l)
        if m and dep:
            extremos.setdefault(dep, {})[m[1]] = [num(x) for x in m.groups()[1:]]
    assert len(r) == 22 and all(all(map(valido, x['a'])) for x in r.values()), f'{len(r)} departamentos'
    for dep, x in r.items():
        lo, hi, medio = extremos.get(dep, {}).get('Mínimo', [None] * 6), extremos.get(dep, {}).get('Máximo', [None] * 6), x['a'] + x['c']
        v = [[a, b] if valido(a) and valido(b) and valido(m) and a <= m <= b else None for a, b, m in zip(lo, hi, medio)]
        x['ra'], x['rc'] = v[:3], v[3:]
    return r


def leer_referencia(t):
    """{departamento: [[municipio, súper, regular, diésel], ...]}, autoservicio."""
    r = {}
    for l in t.splitlines():
        m = re.match(r'\s*(\S.*?)\s{2,}(\S.*?)\s{2,}' + r'\s+'.join([Q] * 3), l)
        if not m:
            continue
        dep = next((d for d in DEPTOS if simple(d) == simple(m[1])), None)
        v = [num(x) for x in m.groups()[2:]]
        assert dep and all(map(valido, v)), l
        r.setdefault(dep, []).append([titulo(m[2]), *v])
    assert len(r) == 22 and sum(map(len, r.values())) >= 330, f'{sum(map(len, r.values()))} municipios'
    return r


ARREGLOS = [(r'\bCombuestiles\b', 'Combustibles'), (r'\bZaona\b', 'Zona'), (r'\bColnina\b', 'Colonia'), (r'\bEm (?=[Cc]arretera)', ''), (r'\bEstacion\b', 'Estación'), (r'\bCristobal\b', 'Cristóbal'), (r'\bKil[oó]metro\b', 'Km'),
            (r'\bNumero\b', 'Número'), (r'\bRaul\b', 'Raúl'), (r'\bMaria\b', 'María'), (r'\bAmatitlan\b', 'Amatitlán'), (r'\bLandivar\b', 'Landívar'), (r'\bTrebol\b', 'Trébol'), (r'\bCotio\b', 'Cotió'), (r'\bMartin\b', 'Martín'), (r'\bJose\b', 'José'),
            (r'\b[Aa]ve?\.(?=\S)', 'Avenida '), (r'\bAve?\b\.?', 'Avenida'), (r'(\d+)[aA]\. ?(?=Avenida|Calle)', r'\1 '), (r'"([a-z])"', lambda m: m[1].upper()), (r'\bApartamento a\b', 'Apartamento A'), (r'\bQue Conduce\b', 'que conduce'), (r'\s+', ' ')]


def limpiar(s):
    """Corrige errores de digitación y tildes que el informe repite, sin tocar números."""
    for a, b in ARREGLOS:
        s = re.sub(a, b, s)
    return s.strip(' ,"')


# Rumbos para una estación que todavía no está en lugares.json, por municipio o por zona de la capital
POR_MUN = {'Mixco': 'roosevelt', 'San Miguel Petapa': 'petapa', 'Villa Nueva': 'villanueva', 'Villa Canales': 'villanueva', 'Amatitlán': 'villanueva', 'Santa Catarina Pinula': 'salvador', 'Fraijanes': 'salvador', 'San José Pinula': 'salvador', 'Palencia': 'atlantico', 'San José del Golfo': 'atlantico'}
POR_ZONA = {1: 'centro', 2: 'centro', 3: 'centro', 4: 'centro', 5: 'centro', 6: 'atlantico', 7: 'roosevelt', 8: 'centro', 9: 'zona10', 10: 'zona10', 11: 'batres', 12: 'petapa', 13: 'zona10', 14: 'zona10', 15: 'zona10', 16: 'zona10', 17: 'atlantico', 18: 'atlantico', 19: 'roosevelt', 21: 'petapa', 24: 'atlantico', 25: 'atlantico'}


def ubicar(e, lugares):
    """[rumbo, longitud, latitud]; la posición es None si no se conoce y el rumbo es '' si no hay cómo saberlo."""
    if e[7] in lugares:
        return (lugares[e[7]] + [None, None])[:3]
    texto, zona = simple(f'{e[1]} {e[2]}'), re.search(r'Zona (\d+)', e[2])
    rumbo = 'sancristobal' if 'cristobal' in texto else 'batres' if 'batres' in texto else 'petapa' if 'petapa' in texto else POR_MUN.get(e[3]) or (POR_ZONA.get(int(zona[1]), '') if zona and e[3] == 'Guatemala' else '')
    return [rumbo, None, None]


def leer_baratas(t):
    """Las 15 estaciones más baratas de la capital y alrededores en cada servicio: {'a': [[marca, nombre, dirección, municipio, súper, regular, diésel, licencia], ...], 'c': [...]}.

    Lee la salida de `pdftotext -bbox`: con la posición de cada palabra se separan columnas que en el texto corrido quedan pegadas."""
    ps = [(float(m[1]), float(m[2]), html.unescape(m[4])) for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)"[^>]*>([^<]*)</word>', t)]
    fines = {(float(m[1]), float(m[2])): float(m[3]) for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)"', t)}
    corte = [y for _, y, p in ps if p == 'MODALIDAD:']
    assert len(corte) == 2, 'faltan modalidades'
    r = {}
    for k, y0, y1 in (('a', corte[0], corte[1]), ('c', corte[1], 1e9)):
        tabla = [p for p in ps if y0 < p[1] < y1]
        filas = {y: [] for _, y, p in tabla if re.fullmatch(r'ES-\d+', p)}
        assert 10 <= len(filas) <= 20, f'{len(filas)} estaciones'
        paso = min(b - a for a, b in zip(sorted(filas), sorted(filas)[1:]))
        # Las columnas van alineadas a la izquierda y el título, centrado: empiezan en la x más repetida antes de él
        xs = [round(x) for x, y, _ in tabla if y > min(filas) - paso and not any(0 <= x - fines[a, b] < 5 for a, b, _ in tabla if abs(b - y) < 1 and a < x)]
        def columna(titulo_):
            tope = next(x for x, _, p in tabla if p == titulo_)
            return max(x for x in set(xs) if x <= tope and xs.count(x) >= 6) - 1
        nom, dir_, pre = columna('NOMBRE'), columna('DIRECCIÓN'), min(x for x, y, p in tabla if y in filas and re.fullmatch(r'Q?\d\d\.\d\d', p)) - 1
        for x, y, p in tabla:
            cerca = min(filas, key=lambda f: abs(f - y))
            if abs(cerca - y) < paso * 0.7:
                filas[cerca].append((x, y, p))
        lista = []
        for y, ws in sorted(filas.items()):
            une = lambda a, b, solo=False: ' '.join(p for x, yy, p in sorted(ws, key=lambda w: (round(w[1]), w[0])) if a <= x < b and (not solo or abs(yy - y) < 2.5))
            lic = next(x for x, _, p in ws if p.startswith('ES-'))
            mun = next((m for m in sorted(METRO, key=len, reverse=True) if simple(une(dir_, pre, True)).endswith(simple(m))), None)
            assert mun, une(dir_, pre, True)
            # El municipio es lo último del renglón; el resto de la columna es la dirección
            fin = sorted((x for x, yy, _ in ws if dir_ <= x < pre and abs(yy - y) < 2.5))[-len(mun.split())]
            precios = re.findall(r'\d+\.\d+|--|N/?[VD]', une(pre - 25, 1e9, True))
            assert len(precios) == 3, precios
            codigo = next(p for x, yy, p in ws if p.startswith('ES-') and yy == y)
            lista.append([titulo(une(lic + 1, nom)), limpiar(titulo(une(nom, dir_).strip('" '))), limpiar(titulo(une(dir_, fin))), mun, *map(num, precios), codigo])
        assert all(all(x[:4]) and any(x[4:7]) and all(v is None or valido(v) for v in x[4:7]) for x in lista), 'estación incompleta'
        r[k] = lista
    return r


LEER = {'ejecutivo': leer_ejecutivo, 'departamentos': leer_departamentos, 'referencia': leer_referencia, 'baratas': leer_baratas}


def revisar(doc, x, d):
    """Compara con lo ya guardado: una fila mal leída no debe quitar un municipio ni inventar un salto imposible."""
    if doc == 'referencia':
        for dep, ms in x.items():
            nombres = [m[0] for m in ms]
            assert len(nombres) == len(set(nombres)), f'municipio repetido en {dep}'
            faltan = {m[0] for m in d['referencia']['municipios'].get(dep, [])} - set(nombres)
            assert not faltan, f'faltan {sorted(faltan)}'
    if doc == 'ejecutivo':
        t = dict(sorted({**d['capital'], **x}.items()))
        for a, b in zip(list(t.values()), list(t.values())[1:]):
            assert all(abs(n / v - 1) < 0.4 for v, n in zip(a, b)), 'salto imposible'
    return x


def bajar(doc, fecha):
    """Texto del PDF de esa fecha, o None si no está publicado. A veces queda en la carpeta del mes siguiente."""
    sig = (fecha.replace(day=1) + dt.timedelta(days=32))
    for c in [fecha] + ([sig] if fecha.day > 23 else []):
        url = f'{BASE}{c:%Y/%m}/{DOCS[doc].format(fecha.isoformat())}'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'galon-app/1.0'}), timeout=40) as r:
                pdf = r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                continue
            raise
        return subprocess.run(['pdftotext', '-bbox' if doc == 'baratas' else '-layout', '-', '-'], input=pdf, capture_output=True, check=True).stdout.decode()
    return None


def main():
    d = json.loads(SALIDA.read_text()) if SALIDA.exists() else {'version': 1, 'capital': {}, 'departamentos': {}, 'referencia': {'fecha': '', 'municipios': {}}}
    antes = json.dumps(d, sort_keys=True)
    lugares = json.loads(LUGARES.read_text())
    ahora = dt.datetime.now(dt.timezone(dt.timedelta(hours=-6)))
    hoy = ahora.date()
    tope = dt.date.fromisoformat(sys.argv[sys.argv.index('--desde') + 1]) if '--desde' in sys.argv else hoy - dt.timedelta(days=16)
    ultimo = {'ejecutivo': max(d['capital'], default=''), 'departamentos': max(d['departamentos'], default=''), 'referencia': d['referencia']['fecha'], 'baratas': d.get('baratas', {}).get('fecha', '')}
    fallas = 0
    faltan = [(doc, tope + dt.timedelta(days=i)) for doc in DOCS for i in range((hoy - tope).days + 1) if (tope + dt.timedelta(days=i)).isoformat() > ultimo[doc]]
    with ThreadPoolExecutor(4) as hilos:
        tareas = [(doc, dia.isoformat(), hilos.submit(bajar, doc, dia)) for doc, dia in faltan]
    for doc, f, tarea in tareas:
        try:
            t = tarea.result()
            if not t:
                continue
            if doc != 'ejecutivo' and len(re.sub(r'<[^>]*>|\s', '', t)) < 200:  # a veces suben el informe escaneado: se sigue con el anterior más lo que se movió la capital
                print('::warning::', doc, f, 'viene como imagen, sin texto')
                continue
            x = revisar(doc, LEER[doc](t), d)
            if doc == 'ejecutivo':
                d['capital'].update(x)
            elif doc == 'departamentos':
                d['departamentos'][f] = x
                # Trae también el promedio de la capital: sirve si el informe de la capital faltó o vino escaneado
                if not any(abs((dt.date.fromisoformat(f) - dt.date.fromisoformat(y)).days) <= 2 for y in d['capital']):
                    d['capital'][f] = x['Guatemala']['a']
            elif doc == 'baratas':
                d['baratas'] = {'fecha': f, **{k: [[*e[:7], *ubicar(e, lugares)] for e in l] for k, l in x.items()}}
                nuevas = [e[7] for l in x.values() for e in l if e[7] not in lugares]
                if nuevas:
                    print('::notice::sin posición en lugares.json:', *sorted(set(nuevas)))
            else:
                d['referencia'] = {'fecha': f, 'municipios': x}
            print('nuevo:', doc, f)
        except Exception as e:  # un archivo raro no debe borrar datos buenos
            fallas += 1
            print('::warning::', doc, f, type(e).__name__, e)
    for k in ('capital', 'departamentos'):
        d[k] = {f: x for f, x in sorted(d[k].items()) if f >= (hoy - dt.timedelta(days=DIAS)).isoformat()}
    for f in list(d['departamentos'])[:-1]:  # del pasado solo se usa el promedio de autoservicio, para la gráfica
        for x in d['departamentos'][f].values():
            for k in ('c', 'ra', 'rc'):
                x.pop(k, None)
    if json.dumps(d, sort_keys=True) != antes:
        d['actualizado'] = ahora.isoformat(timespec='minutes')
        SALIDA.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n')
        print('guardado')
    else:
        print('sin cambios')
    sys.exit(1 if fallas else 0)


if __name__ == '__main__':
    main()
