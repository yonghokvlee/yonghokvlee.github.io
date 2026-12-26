# Peluche

Los dibujos de la app son muñecos de crochet modelados con código propio en Blender (`pip install bpy numpy pillow scipy`). No se usan modelos ni texturas de otros.

- `motor.py`: puntos de crochet en relieve, formas básicas, luz y cámara.
- `gata.py`, `ropa.py`, `amigos.py`, `cosas.py`: Dedal, sus prendas y accesorios, los 14 vecinos y las 60 cosas del pueblo.
- `python3 ropas.py <ropa> feliz triste dormida despierta madera <prendas>`: la gata, el carrete y cada prenda sola y puesta (`p-`), con su luz y su mapa de colores.
- `python3 hacer.py <dibujos> 300 28 color|crudo <id>...`: vecinos (a 480) y cosas, con color y en lana cruda.
- `python3 guarda.py <ropa> <dibujos> ../../www/img`: los reduce a webp.

La caja de regalo, el hilo enrollado y el suelo siguen saliendo de `../punto`.
