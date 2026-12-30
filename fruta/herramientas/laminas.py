#!/usr/bin/env python3
"""Junta el arte en pocas láminas (menos archivos, carga más rápida). Entrada: arte/. Salida: laminas/."""
import glob, json, os, shutil
from PIL import Image
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
shutil.rmtree('laminas', ignore_errors=True); os.makedirs('laminas')
REPITE = {'tronco.webp', 'pasto.webp', 'tierra.webp', 'rama.webp'}
FRANJAS = {'agua.webp', 'lava.webp', 'niebla.webp', 'espina.webp', 'cuerda.webp'}
hojas, sueltas, datos = {}, {}, {}

def lamina(nombre, rutas, res, ancho=2048):
    ims = sorted(((r, Image.open('arte/' + r).convert('RGBA')) for r in rutas), key=lambda p: -p[1].height)
    if sum(i.width * i.height for _, i in ims) < 700_000: ancho = 1024
    x = y = 2; fila = 0; pos = {}
    for r, i in ims:
        if x + i.width + 4 > ancho: x, y, fila = 2, y + fila + 4, 0
        pos[r] = [x, y, i.width, i.height]; x += i.width + 4; fila = max(fila, i.height)
    alto = y + fila + 2; assert alto <= 4096, (nombre, alto)
    s = Image.new('RGBA', (ancho, alto))
    for r, i in ims: s.paste(i, tuple(pos[r][:2]))
    s.save(f'laminas/{nombre}.webp', quality=88, method=5, alpha_quality=92)
    hojas[nombre] = {'res': res, 'cuadros': pos}

def suelta(r, res, repite):
    n = r.replace('/', '_'); shutil.copy('arte/' + r, 'laminas/' + n); sueltas[r] = {'img': n, 'res': res, 'repite': repite}

todo = [r[5:] for r in sorted(glob.glob('arte/**/*.webp', recursive=True))]
de = lambda c: [r for r in todo if r.startswith(c + '/')]
for a in ['coati', 'capibara', 'rana', 'jaguar', 'armadillo', 'perezoso']:
    lamina(a, [r for r in de(a) if not r.endswith('cola.webp')], 4)
    if a + '/cola.webp' in todo: suelta(a + '/cola.webp', 4, False)
lamina('frutas', de('frutas'), 2)
lamina('cosas', [r for r in de('zonas') + de('bloques') + de('puertas') + de('pinata') if os.path.basename(r) not in FRANJAS], 2)
for r in de('zonas'):
    if os.path.basename(r) in FRANJAS: suelta(r, 2, True)
lamina('sombreros', de('sombreros'), 3)
lamina('gente', de('tuca') + de('tortuga') + de('pepinos'), 3)
for z in range(1, 9):
    c = 'arbol' if z == 1 else f'arbol{z}'
    senas = [f"senas/{p['img']}" for p in json.load(open('arte/senas/senas.json'))['piezas'].values() if p['zona'] == z]
    lamina(f'zona{z}', [r for r in de(c) if os.path.basename(r) not in REPITE] + senas, 2)
    for r in de(c):
        if os.path.basename(r) in REPITE: suelta(r, 2, True)
    for r in de(f'fondo{z}'): suelta(r, 1.5, True)
platos = json.load(open('arte/platos/platos.json'))['piezas']
for z in range(1, 9): lamina(f'platos{z}', [f"platos/{p['img']}" for p in platos.values() if p['zona'] == z], 2)
VECINOS = [['cangrejo', 'puercoespin'], ['cabra'], ['nutria'], ['murcielago'], ['colibri'], ['tapir'], ['iguana'], ['buho']]
for z, cs in enumerate(VECINOS, 1): lamina(f'vecino{z}', sum((de(c) for c in cs), []), 3)
lamina('viajes', sum((de(c) for c in ['balsa', 'tuca_vuelo', 'canoa', 'sandia', 'hamaca', 'teleferico', 'vagoneta', 'cohete', 'paraguas']), []), 2)
lamina('gestos', de('gestos_grandes'), 6)
for z in range(2, 9): lamina(f'jefe{z}', [r for r in todo if r.startswith(f'jefe{z}_')], 3 if 3 <= z <= 6 else 2)
lamina('inicio', [r for r in de('inicio') if not r.endswith('cuarto.webp')], 2); suelta('inicio/cuarto.webp', 1.5, False)
for j in glob.glob('arte/**/*.json', recursive=True): datos[j[5:-5]] = json.load(open(j))
json.dump({'hojas': hojas, 'sueltas': sueltas, 'datos': datos}, open('laminas/laminas.json', 'w'), separators=(',', ':'))
print(len(os.listdir('laminas')), 'archivos', sum(os.path.getsize('laminas/' + f) for f in os.listdir('laminas')) // 1024, 'KB')
