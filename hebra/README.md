# Hebra (nombre provisional)

Juego de desenredar hilos. Se toca un hilo, se enrolla en su carrete y se va terminando una prenda.
JavaScript sin empaquetador en `www/`, Canvas 2D, y Capacitor para Android.

- `npm test`: comprueba que cada nivel se puede ganar sin ayuda.
- `node tests/gente-juega.mjs ronda-N`: 36 personas inventadas juegan la app real con el reloj acelerado.
- `node herramientas/genera.mjs [niveles] [días] [--conservar]`: vuelve a crear los niveles.
- `node herramientas/vista.mjs salida.html`: arma la versión de un solo archivo.
- `herramientas/fuentes.sh`: recorta las letras. Hay que correrlo cada vez que cambian los textos en coreano.
- `android-extra/preparar.sh`: crea la carpeta `android/`.

Más: [metas y criterios](docs/criterios.md), [mejoras por ronda](docs/mejoras.md), [competencia](docs/competencia.md), [licencias](LICENCIAS.md), [textos de tienda](docs/tienda.md).
