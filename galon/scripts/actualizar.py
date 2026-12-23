#!/usr/bin/env python3
"""Lee los PDF semanales del Ministerio de Energía y Minas y actualiza datos/precios.json.

Uso: python3 scripts/actualizar.py [--desde AAAA-MM-DD]
Necesita pdftotext (poppler-utils). Si un archivo no existe o no cuadra, se conserva lo anterior.
"""
import datetime as dt, json, re, subprocess, sys, unicodedata, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = 'https://mem.gob.gt/wp-content/uploads/'
SALIDA = Path(__file__).parent.parent / 'datos' / 'precios.json'
SEMANAS = 10
DOCS = {
    'ejecutivo': 'INFORME-EJECUTIVO-DE-PRECIOS-DE-LOS-COMBUSTIBLES-{}.pdf',
    'departamentos': 'Informe-de-precios-de-combustible-a-nivel-nacional-{}.pdf',
    'referencia': 'Precios-de-referencia-en-los-departamentos-{}.pdf',
}
DEPTOS = ['Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 'Guatemala', 'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 'Quiché', 'Retalhuleu', 'Sacatepéquez', 'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 'Totonicapán', 'Zacapa']
Q = r'(-?Q\s?\d+\.\d+|N/D|--)'


def num(x):
    m = re.search(r'\d+\.\d+', x)
    return float(m[0]) if m else None


def simple(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().strip()


def titulo(s):
    if not s.isupper():
        return s
    menores = {'de', 'del', 'la', 'las', 'los', 'el', 'y'}
    return ' '.join(p if i and p in menores else p.capitalize() for i, p in enumerate(s.lower().split()))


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
    """{departamento: {'a': [súper, regular, diésel], 'c': [...]}}, promedios; a = autoservicio, c = servicio completo."""
    t = t.split('MÁXIMOS Y MÍNIMOS', 1)[1]
    r, dep = {}, None
    for l in t.splitlines():
        if l.strip() in DEPTOS:
            dep = l.strip()
        m = re.match(r'\s*Precio Promedio\s+' + r'\s+'.join([Q] * 6), l)
        if m and dep:
            v = [num(x) for x in m.groups()]
            r[dep] = {'a': v[:3], 'c': v[3:]}
    assert len(r) == 22 and all(all(map(valido, x['a'])) for x in r.values()), f'{len(r)} departamentos'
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


LEER = {'ejecutivo': leer_ejecutivo, 'departamentos': leer_departamentos, 'referencia': leer_referencia}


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
        return subprocess.run(['pdftotext', '-layout', '-', '-'], input=pdf, capture_output=True, check=True).stdout.decode()
    return None


def main():
    d = json.loads(SALIDA.read_text()) if SALIDA.exists() else {'version': 1, 'capital': {}, 'departamentos': {}, 'referencia': {'fecha': '', 'municipios': {}}}
    antes = json.dumps(d, sort_keys=True)
    ahora = dt.datetime.now(dt.timezone(dt.timedelta(hours=-6)))
    hoy = ahora.date()
    tope = dt.date.fromisoformat(sys.argv[sys.argv.index('--desde') + 1]) if '--desde' in sys.argv else hoy - dt.timedelta(days=16)
    ultimo = {'ejecutivo': max(d['capital'], default=''), 'departamentos': max(d['departamentos'], default=''), 'referencia': d['referencia']['fecha']}
    fallas = 0
    faltan = [(doc, tope + dt.timedelta(days=i)) for doc in DOCS for i in range((hoy - tope).days + 1) if (tope + dt.timedelta(days=i)).isoformat() > ultimo[doc]]
    with ThreadPoolExecutor(4) as hilos:
        tareas = [(doc, dia.isoformat(), hilos.submit(bajar, doc, dia)) for doc, dia in faltan]
    for doc, f, tarea in tareas:
        try:
            t = tarea.result()
            if not t:
                continue
            x = revisar(doc, LEER[doc](t), d)
            if doc == 'ejecutivo':
                d['capital'].update(x)
            elif doc == 'departamentos':
                d['departamentos'][f] = x
            else:
                d['referencia'] = {'fecha': f, 'municipios': x}
            print('nuevo:', doc, f)
        except Exception as e:  # un archivo raro no debe borrar datos buenos
            fallas += 1
            print('::warning::', doc, f, type(e).__name__, e)
    for k in ('capital', 'departamentos'):
        d[k] = dict(sorted(d[k].items())[-SEMANAS:])
    if json.dumps(d, sort_keys=True) != antes:
        d['actualizado'] = ahora.isoformat(timespec='minutes')
        SALIDA.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n')
        print('guardado')
    else:
        print('sin cambios')
    sys.exit(1 if fallas else 0)


if __name__ == '__main__':
    main()
