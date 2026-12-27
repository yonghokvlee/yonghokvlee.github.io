#!/usr/bin/env python3
"""Arma www/datos-es.js, -en.js y -ko.js con las listas propias (datos/<idioma>/*.txt) y fuentes abiertas.
Uso: python3 -I scripts/construir.py <carpeta con spa.tab, wn30/, ciudades.json, codes de países, admin2.json>
Fuentes y licencias en datos/FUENTES.md."""
import json, re, sys, unicodedata, collections, pathlib
AQUI = pathlib.Path(__file__).resolve().parent.parent; F = pathlib.Path(sys.argv[1])
CATS = 'nombre apellido animal lugar comida fruta cosa ropa oficio cuerpo color deporte verbo adjetivo planta cocina'.split()

def norm(s):
    s = unicodedata.normalize('NFD', s.lower().replace('ñ', '\0'))
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('\0', 'ñ')
    return re.sub(r'\s+', ' ', re.sub(r"[^a-zñ ]", ' ', s)).strip()

leer = lambda i: {c: [l for l in (AQUI/'datos'/i/f'{c}.txt').read_text().split('\n') if l] for c in CATS}
def mas(i, extra): # palabras que se aceptan pero no salen como ejemplo
    for l in (AQUI/'datos'/i/'extra.txt').read_text().split('\n'):
        c, _, w = l.partition(':')
        if w.strip(): extra[c] |= {x.strip() for x in w.split(',')}
propias = leer('es')

# --- WordNet 3.0 (Princeton) + español del MCR 3.0
lex, hijos, inst, lema = {}, collections.defaultdict(list), collections.defaultdict(list), {}
for l in open(F/'wn30/wordnet/data.noun'):
    if l[0] == ' ': continue
    p = l.split(' | ')[0].split(); o = p[0]; lex[o] = int(p[1]); n = int(p[3], 16)
    lema[o] = [w.lower() for w in p[4:4+2*n:2]]
    q = p[5+2*n:]
    for i in range(0, len(q)-3, 4):
        if q[i] == '@': hijos[q[i+1]].append(o)
        if q[i] == '@i': inst[q[i+1]].append(o)
esp = collections.defaultdict(list); todos = collections.Counter()
for l in open(F/'spa.tab'):
    p = l.rstrip('\n').split('\t')
    if len(p) < 3 or p[1] != 'spa:lemma': continue
    w = p[2].replace('_', ' ').strip()
    if p[0].endswith('-n'): esp[p[0][:8]].append(w)
    if ' ' not in w: todos[w] += 1
def baja(*nombres, sin=()):
    fuera, vis = set(sin), set()
    pila = [o for o in lema for n in nombres if n.partition('#')[0] == lema[o][0] and lex[o] == int(n.partition('#')[2] or lex[o])]
    while pila:
        o = pila.pop()
        if o in vis or lema[o][0] in fuera: continue
        vis.add(o); pila += hijos[o]
    return vis
porlex = lambda *k: {o for o in lex if lex[o] in k}
S = {
 'animal': porlex(5) - baja('animal_group#14'),
 'fruta': baja('edible_fruit#13', 'vegetable#13', 'edible_nut#13', 'herb#13'),
 'comida': porlex(13),
 'ropa': baja('clothing#6', 'footwear#6', 'jewelry#6', 'headdress#6', 'garment#6', 'accessory#6'),
 'cuerpo': baja('body_part#8', 'external_body_part#8', 'organ#8', 'bone#8'),
 'color': baja('chromatic_color#7', 'achromatic_color#7'),
 'deporte': baja('sport#4', 'game#4', 'dancing#4'),
 'oficio': baja('worker#18', 'professional#18', 'performer#18', 'scientist#18', 'creator#18', 'skilled_worker#18', 'health_professional#18', 'leader#18', 'athlete#18', 'official#18', 'merchant#18', 'specialist#18', 'intellectual#18', 'clergyman#18', 'serviceman#18', 'employee#18', 'maker#18', 'traveler#18', 'educator#18', 'communicator#18'),
 'cosa': porlex(6, 17, 27, 21),
 'planta': porlex(20),
 'cocina': baja('kitchen_utensil#6', 'cooking_utensil#6', 'kitchen_appliance#6', 'tableware#6', 'cutlery#6', 'crockery#6', 'glass#6', 'bottle#6'),
 'verbo': set(), 'adjetivo': set(),
}
# palabras que el WordNet español pone mal o que darían vergüenza en un juego
MALAS = set((AQUI/'datos/quitar.txt').read_text().split('\n')) if (AQUI/'datos/quitar.txt').exists() else set()
extra = {c: set() for c in CATS}; mas('es', extra)
for c, s in S.items():
    for o in s:
        if any(l.startswith(('genus_', 'family_', 'order_', 'class_', 'suborder_', 'subfamily_', 'phylum_', 'subclass_', 'superfamily_', 'subphylum_')) for l in lema[o]): continue
        for w in esp[o]:
            if w[:1].isupper() or re.search(r'\d', w) or re.match(r'(genus|g[eé]nero|familia|orden|clase|suborden|filo|order|family) ', w): continue
            if len(re.sub(r' (de|del|la|el|en|con|a|al) ', ' ', w).split()) <= 2: extra[c].add(w)
for o in porlex(15):
    for w in esp[o]:
        if w[:1].isupper(): extra['lugar'].add(w)
extra['lugar'] |= set(json.load(open(F/'ciudades.json')))
for v in json.load(open(F/'x_i18n-iso-countries-7.14.0/package/langs/es.json'))['countries'].values():
    extra['lugar'] |= {v} if isinstance(v, str) else set(v)
for x in json.load(open(F/'x_cities.json-1.1.67/package/admin2.json')):
    if x['code'].startswith('GT.'): extra['lugar'].add(re.sub(r'^Municip\w+ de ', '', x['name']))
if (F/'nombres.json').exists():
    n = json.load(open(F/'nombres.json')); extra['nombre'] |= set(n['nombre']); extra['apellido'] |= set(n['apellido'])
for c in ('comida',): extra[c] |= extra['fruta'] | set(propias['fruta'])
extra['cosa'] |= extra['comida'] | extra['cuerpo'] | set(propias['comida']) | extra['ropa'] | set(propias['ropa'])
def nuevas(): # en la cocina cabe toda la comida; frutas y verduras también son plantas
    extra['cocina'] |= extra['comida'] | set(propias['comida']); extra['planta'] |= extra['fruta'] | set(propias['fruta']); extra['cosa'] |= extra['cocina'] | set(propias['cocina'])
for l in open(F/'spa.tab'):
    p = l.rstrip('\n').split('\t')
    if len(p) > 2 and p[1] == 'spa:lemma' and re.fullmatch(r'[a-zñáéíóúü]{2,}', p[2]):
        if p[0].endswith('-v') and re.search(r'(ar|er|ir|ír)$', p[2]): extra['verbo'].add(p[2])
        if p[0].endswith('-a'): extra['adjetivo'].add(p[2])
nuevas()

sal, cuenta = {}, {}
for c in CATS:
    ya = {norm(w) for w in propias[c]}; ex = {}
    for w in extra[c]:
        n = norm(w)
        if len(n) > 1 and n not in ya and n not in MALAS and len(n) <= 28: ex.setdefault(n, w)
    # las extra se guardan con acentos: así se puede mostrar cómo se escribe
    sal[c] = ['|'.join(propias[c]), '|'.join(sorted((w if c in ('lugar','nombre','apellido') else w.lower()) for w in ex.values()))]
    cuenta[c] = (len(propias[c]), len(ex))
cat = {norm(w) for c in CATS for k in sal[c] for w in k.split('|')}
otras = sorted({norm(w) for w in todos} - cat - {''})
sal['otras'] = '|'.join(w for w in otras if len(w) > 2)
CAB = '// Generado por scripts/construir.py. Fuentes y licencias: datos/FUENTES.md\nexport default '
def guardar(i, sal, cuenta): # datos: lo común, para abrir rápido. resto: lo demás, que se lee al empezar a jugar
    com = {c: v[:1] for c, v in sal.items() if c != 'otras'}; resto = {c: (v[1:] if c != 'otras' else v) for c, v in sal.items()}
    for n, x in (('datos', com), ('resto', resto)):
        t = CAB + json.dumps(x, ensure_ascii=False, separators=(',', ':')) + ';\n'; (AQUI/f'www/{n}-{i}.js').write_text(t); print(n, i, len(t.encode())//1024, 'KB')
    print(cuenta)
guardar('es', sal, cuenta)

# --- Inglés: WordNet directo
paises = lambda i: {n for v in json.load(open(F/f'x_i18n-iso-countries-7.14.0/package/langs/{i}.json'))['countries'].values() for n in ([v] if isinstance(v, str) else v)}
TAXON = ('genus_', 'family_', 'order_', 'class_', 'suborder_', 'subfamily_', 'phylum_', 'subclass_', 'superfamily_', 'subphylum_')
propias = leer('en'); extra = {c: set() for c in CATS}; mas('en', extra)
crudo = {}
for l in open(F/'wn30/wordnet/data.noun'):
    if l[0] != ' ':
        p = l.split(' | ')[0].split(); crudo[p[0]] = [w.replace('_', ' ') for w in p[4:4+2*int(p[3], 16):2]]
for c, s in S.items():
    for o in s:
        if any(l.startswith(TAXON) for l in lema[o]): continue
        for w in crudo[o]:
            if not w[:1].isupper() and not re.search(r'\d', w) and len(w.split()) <= 2: extra[c].add(w)
for o in porlex(15):
    extra['lugar'] |= {w for w in crudo[o] if w[:1].isupper() and len(w.split()) <= 3}
extra['lugar'] |= paises('en') | set(json.load(open(F/'ciudades.json')))
n = json.load(open(F/'nombres.json')); extra['nombre'] |= set(n.get('nombre_en', [])) | set(n['nombre']); extra['apellido'] |= set(n.get('apellido_en', [])) | set(n['apellido'])
extra['comida'] |= extra['fruta'] | set(propias['fruta'])
extra['cosa'] |= extra['comida'] | extra['cuerpo'] | set(propias['comida']) | extra['ropa'] | set(propias['ropa'])
nuevas()
for t, c in (('verb', 'verbo'), ('adj', 'adjetivo')):
    for l in open(F/f'wn30/wordnet/index.{t}'):
        w = l.split(' ')[0]
        if re.fullmatch(r'[a-z]{2,}', w): extra[c].add(w)
sal, cuenta = {}, {}
for c in CATS:
    ya = {norm(w) for w in propias[c]}; ex = {}
    for w in extra[c]:
        k = norm(w)
        if len(k) > 1 and k not in ya and len(k) <= 28: ex.setdefault(k, w)
    sal[c] = ['|'.join(propias[c]), '|'.join(sorted(ex.values()))]; cuenta[c] = (len(propias[c]), len(ex))
cat = {norm(w) for c in CATS for k in sal[c] for w in k.split('|')}
sal['otras'] = '|'.join(sorted({norm(w) for o in crudo for w in crudo[o] if ' ' not in w and w.isalpha() and w.islower() and len(w) > 2} - cat))
guardar('en', sal, cuenta)

# --- Coreano: listas propias, países y etiquetas Unicode CLDR
propias = leer('ko'); extra = {c: set() for c in CATS}; mas('ko', extra)
# compuestos: en coreano manda la última parte (송골+매 es una 매). mecab-ko-dic trae la división.
MK = json.load(open(F/'mecab_ko.json'))
cabeza = {c: {w for w in set(propias[c]) | extra[c]} for c in ('animal', 'comida', 'fruta', 'cosa', 'ropa', 'oficio', 'cuerpo', 'color', 'deporte')}
for w, h in MK['comp']:
    for c in cabeza:
        if h in cabeza[c] and h not in MK['vagas']: extra[c].add(w)
extra['lugar'] |= {re.sub(r'\(.*?\)', '', p).strip() for p in paises('ko')}
if (F/'cldr_ko.json').exists():
    for c, v in json.load(open(F/'cldr_ko.json')).items(): extra[c] |= set(v)
if n.get('nombre_ko'): extra['nombre'] |= set(n['nombre_ko']); extra['apellido'] |= set(n['apellido_ko'])
extra['lugar'] |= set(MK['lugar'])  # mecab-ko-dic, Apache 2.0
extra['comida'] |= extra['fruta'] | set(propias['fruta'])
extra['cosa'] |= extra['ropa'] | set(propias['ropa']) | extra['comida'] | set(propias['comida'])
nuevas()
MD = F/'x_mk/mecab-ko-dic-2.1.1-20180720'; col = lambda f: [l.rstrip('\n').split(',') for l in open(MD/f)]
extra['verbo'] |= {p[0] + '다' for p in col('VV.csv')}; extra['adjetivo'] |= {p[0] + '다' for p in col('VA.csv')} | {p[0] + '하다' for p in col('XR.csv')}
extra['adjetivo'] |= {p[0] for p in col('Inflect.csv') if p[4] == 'VA+ETM' and re.search(r'\+(ᆫ|은|는)/ETM', p[11])} # 예쁜, 작은
sal, cuenta = {}, {}
for c in CATS:
    ex = {w for w in extra[c] if re.fullmatch(r'[가-힣 ]+', w)} - set(propias[c]); sal[c] = ['|'.join(propias[c]), '|'.join(sorted(ex))]; cuenta[c] = (len(propias[c]), len(ex))
cat = {w for c in CATS for k in sal[c] for w in k.split('|')}; sal['otras'] = '|'.join(sorted(set(MK['otras']) - cat))
guardar('ko', sal, cuenta)
