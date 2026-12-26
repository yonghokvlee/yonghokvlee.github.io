# Cuánto pesa el APK y cuánto bajaría un teléfono (una sola arquitectura). Falla si entran alfabetos que la app no usa.
import collections, re, sys, zipfile
z = zipfile.ZipFile(sys.argv[1]).infolist(); mb = lambda n: f'{n / 1e6:.1f} MB'
abi = collections.Counter(); grupo = collections.Counter()
for i in z:
    m = re.match(r'lib/([^/]+)/', i.filename)
    if m: abi[m[1]] += i.compress_size
    else: grupo['/'.join(i.filename.split('/')[:3])] += i.compress_size
print('APK entero', mb(sum(i.compress_size for i in z)), dict((k, mb(v)) for k, v in abi.items()))
for a in ('arm64-v8a', 'armeabi-v7a'): print('un teléfono', a, mb(sum(grupo.values()) + abi[a]))
for k, v in grupo.most_common(8): print(' ', k, mb(v))
for i in sorted(z, key=lambda i: -i.compress_size)[:14]: print('   ', i.filename, mb(i.compress_size))
sobra = [i.filename for i in z if re.search(r'(chinese|devanagari|japanese|korean|hani|deva|jpan|kore)', i.filename, re.I) and i.filename.startswith('assets/mlkit')]
if sobra: print('ALFABETOS DE MÁS', sobra); sys.exit(1)
