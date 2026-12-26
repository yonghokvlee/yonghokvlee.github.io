# Hoy Hay

Decide qué se come hoy en una casa de Guatemala, con lo que hay, y arma la semana y la lista de compras.
Sin servidor: todo queda en el teléfono. Español, inglés y coreano.

- `www/js/platos.js`: los platos. `ingredientes.js`: ingredientes. `textos.js`: textos. `menu.js`: reglas (sin pantalla). `app.js`: pantallas.
- Pruebas: `npm test` y, con un servidor en `www/`, `node pruebas/semana.cjs http://127.0.0.1:8123/`.
- Después de cambiar textos o fotos: `herramientas/preparar.py` (recorta las fuentes y genera los créditos).

Fotos: Open Images y Wikimedia Commons, CC BY 2.0 y CC BY-SA 4.0, recortadas y con la luz ajustada. Autor y enlace de cada una en `fotos-creditos.json` y dentro de la app.
Fuentes: Overlock y Gothic A1 (SIL OFL 1.1). Iconos: Phosphor (MIT).
