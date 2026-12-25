# Cómo se tejen las imágenes de `www/img`

Todo es dibujo propio. Hace falta Python con `numpy`, `scipy`, `pillow` y `bpy` (Blender).

    node piezas.mjs /tmp/punto            # pasa los moldes de formas.js a máscaras
    python3 teje.py /tmp/punto [prenda]   # teje las prendas: <prenda>-luz.png y <prenda>-mapa.png
    python3 gata.py /tmp/punto [capa]     # Dedal, el carrete de madera y el hilo enrollado
    python3 guarda.py /tmp/punto ../../www/img

- `formas.js`: siluetas y piezas cosidas. `patrones.py`: el dibujo de cada prenda, punto por punto.
- `luz` lleva el relieve en gris y `mapa` el color (R) y el turno (G) de cada punto; el nivel pone los colores en `www/js/prendas.js`.
