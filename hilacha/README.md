# Hilacha

Juego de desenredar hilos. Se toca un hilo, se enrolla en su carrete y se va terminando una prenda.
JavaScript sin empaquetador en `www/`, Canvas 2D, y Capacitor para Android.

- `npm test`: comprueba que cada nivel se puede ganar sin ayuda.
- `node tests/gente-juega.mjs ronda-N`: 36 personas inventadas juegan la app real con el reloj acelerado.
- `node herramientas/campana.mjs [desde] [hasta] [vecinos]`: vuelve a crear los niveles 21 a 300 y los de los vecinos (unos 7 minutos). `genera.mjs` hizo los primeros 20.
- `node herramientas/vista.mjs salida.html`: arma la versión de un solo archivo.
- `herramientas/fuentes.sh`: recorta las letras. Hay que correrlo cada vez que cambian los textos en coreano.
- `android-extra/preparar.sh`: crea la carpeta `android/`.

Más: [criterios, rondas y competencia (en coreano)](docs/기준과-기록.md), [licencias](LICENCIAS.md), [textos de tienda](docs/tienda.md).
