# Fuentes de las palabras

| Fuente | Qué aporta | Licencia |
|---|---|---|
| Listas propias (`datos/es`, `en`, `ko`) | Las palabras más usadas, con guatemaltequismos. De aquí salen todos los ejemplos que ve la persona | Propias |
| [Multilingual Central Repository 3.0](https://adimen.ehu.eus/web/MCR), vía [Open Multilingual Wordnet](https://omwn.org/) | Sustantivos en español por significado | CC BY 3.0 |
| [WordNet 3.0](https://wordnet.princeton.edu/), Princeton University | Jerarquía de significados (qué es animal, comida...) y los sustantivos en inglés | WordNet License |
| [GeoNames](https://www.geonames.org/), vía `all-the-cities` 3.1.0 y `cities.json` 1.1.67 | Ciudades y los 340 municipios de Guatemala | CC BY 4.0 |
| `i18n-iso-countries` 7.14.0 | Países en los tres idiomas | MIT |
| `@faker-js/faker` 10.6.0 | Nombres y apellidos | MIT |
| [mecab-ko-dic](https://bitbucket.org/eunjeon/mecab-ko-dic) 2.1.1 | Sustantivos coreanos (saber si una palabra existe) y lugares en coreano | Apache 2.0 |
| Unicode CLDR, vía `emojibase-data` 18.0.0 | Nombres de emojis: pruebas en los tres idiomas y algunas palabras en coreano | Unicode License, MIT |
| Cabin Sketch, Kalam, Gaegu, Atkinson Hyperlegible | Letras (textos en `www/fonts/`) | OFL 1.1 |

# Diseño tomado de GitHub

| Proyecto | Para qué | Licencia |
|---|---|---|
| [rough-stuff/rough-notation](https://github.com/rough-stuff/rough-notation) 0.5.1 | Círculos, tachones y marcador que se dibujan como a mano | MIT (`www/licencias/rough-notation.txt`) |
| [iconoir-icons/iconoir](https://github.com/iconoir-icons/iconoir) 7.12.2 | Los tres íconos | MIT (`www/licencias/iconoir.txt`) |
| [Calinou/kenney-interface-sounds](https://github.com/Calinou/kenney-interface-sounds) | Lápiz, reloj, basta y página llena | CC0 (`www/licencias/kenney-interface-sounds.txt`) |
| [google/fonts](https://github.com/google/fonts), vía Fontsource | Cabin Sketch, Kalam, Gaegu y Atkinson | OFL 1.1 |


Todas permiten uso comercial si se da crédito; el crédito está en la pantalla Ajustes de la app. `www/datos-XX.js` es una selección modificada de estas fuentes.

No se usó el diccionario de la RAE (no es libre), ni listas de otras apps, ni Wiktionary (CC BY-SA obligaría a compartir igual la lista).

Para rehacer `www/datos-XX.js`: `python3 -I scripts/construir.py <carpeta con las fuentes>`.
