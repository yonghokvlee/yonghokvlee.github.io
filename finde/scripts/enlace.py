"""Junta la web exportada en un solo archivo HTML para compartir una prueba privada: python3 scripts/enlace.py <destino>."""
import base64
import glob
import re
import sys

RESUMEN = 'A trial of a phone app that lists family events in and around Guatemala City for children from baby to 6 years. Pick an age and area, see three plans for the day, browse events by date or by mall, and open Google Maps, Waze, the official Instagram or the source. In Spanish, English and Korean, with paper kite artwork.'

js = open(glob.glob('dist/_expo/static/js/web/*.js')[0]).read()
for f in glob.glob('dist/assets/**/*.ttf', recursive=True):
    assert f[4:] in js, f
    js = js.replace(f[4:], 'data:font/ttf;base64,' + base64.b64encode(open(f, 'rb').read()).decode())
h = open('dist/index.html').read()
h = re.sub(r'<script src=.*?</script>|<link rel="icon".*?/>', '', h).replace('<!doctype html>', '<!DOCTYPE html>').replace('<html lang="en">', '<html lang="es">')
h = h.replace('</title>', f'</title>\n    <meta name="claude:search" content="{RESUMEN}">')
h = h.replace('</body>', '<script>' + js.replace('</script', '<\\/script') + '</script>\n</body>')
open(sys.argv[1], 'w').write(h)
