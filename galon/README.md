# Galón Justo

App para saber hasta cuánto pagar por el galón, en qué gasolinera conviene echar y si el precio del rótulo está caro. Guatemala, Android y web, en español, inglés y coreano. Nombre provisional.

```
npm ci
npm run typecheck && npm test
npm run build:web && npm run e2e
npm run simular                # 36 perfiles simulados
npm run simular -- control     # 96 perfiles de control
node scripts/dificil.mjs 7 200 # gente que se equivoca y datos atrasados, con precios reales
node scripts/mono.mjs 30       # toques al azar
```

Pide `pdftotext` (paquete `poppler-utils`) para leer los PDF.

## Datos

`scripts/actualizar.py` lee tres informes del [Ministerio de Energía y Minas](https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/) y escribe `datos/precios.json`. El workflow `galon-datos` lo corre siete veces al día y publica solo si las pruebas pasan. La app trae una copia y descarga la publicada al abrir.

- Promedio semanal de la capital (autoservicio).
- Promedio por departamento, autoservicio y servicio completo.
- Precio mínimo y máximo por departamento, para saber cuánto cuesta elegir mal.
- Precio de referencia por municipio (autoservicio).
- Las 30 gasolineras más baratas de la capital y alrededores, con nombre y dirección. Fuera de la capital el Ministerio no publica nombres. `datos/lugares.json` les pone un punto aproximado; una gasolinera que no esté ahí se ubica por zona y no muestra distancia.

La referencia suele salir días después que el promedio de la capital. Mientras tanto se le suma el cambio de la capital y la app la llama "estimada". El servicio completo suma Q1.00, la diferencia aproximada que indica el informe ejecutivo.

## Veredicto

| Nivel | Regla |
|---|---|
| Buen precio | hasta Q0.10 sobre la referencia |
| Normal | hasta Q0.20 sobre lo mayor entre la referencia y el promedio del departamento |
| Algo caro | hasta Q1.00 sobre ese mismo tope |
| Está caro | más que eso |

`veredicto()` es la única fuente de esos números: “No pagués más de” es el tope de Normal.

Avisos: si la última semana se movió Q1 o más, dice que es aproximado. Con un dato de 7 a 9 días habla en pasado (“La semana pasada, no más de”). Con 10 días o más (`VENCE`) no da límite ni veredicto: muestra el último valor con su fecha y, hasta los 21 días, nombra sin precio las que salían más baratas.

“Tus gasolineras” ordena los precios que la persona anotó, cada uno contra lo usual del día en que lo vio. Fuera de la capital es la única lista con nombres, porque el Ministerio no los publica.

Para guardar un precio basta tocar la marca debajo de la respuesta; el lugar y lo que se echó son opcionales. Cada precio se compara solo dentro del departamento donde se anotó.

“¿Vas a otro departamento?” (`vecinos()`) compara el promedio con los departamentos de al lado. Solo muestra diferencias de Q0.30 o más por galón y con un informe de 16 días o menos: en 2026 esas diferencias siguieron del mismo lado unas 3 de cada 4 veces. El límite tampoco pasa del precio más caro que reportó el Ministerio en el departamento, salvo por el redondeo de Q0.10.

`cambia` en `datos/precios.json` es el día en que una ley mueve todos los precios de golpe. Desde ese día y hasta el siguiente informe de la capital, la app no da veredicto. Hoy vale 2027-07-01, fin de la exención del impuesto (Decreto 31-2026). Si la prorrogan, basta cambiar la fecha ahí.

## Ubicación

Opcional y aproximada (`ACCESS_COARSE_LOCATION`; la precisa está bloqueada en `app.json`). Se pide solo al tocar “¿Cuál me conviene desde aquí?”, vive en memoria y no se guarda ni se envía. El ahorro que muestra ya descuenta la gasolina de ir y volver: distancia en línea recta por 1.3, con el rendimiento que la persona haya puesto.

## Anuncios

La primera versión no lleva anuncios ni SDK de anuncios. Cuando haya usuarios, el lugar previsto es debajo del veredicto (`src/Consulta.tsx`), nunca antes de la respuesta ni al abrir. Al agregarlos hay que actualizar la sección de seguridad de los datos en Play.

## Antes de publicar

- Unir a `main`: sin eso no hay actualización automática ni datos en línea.
- Texto de la tienda y privacidad: `tienda/`. La página de privacidad funciona al unir a `main`.
- Definir nombre final y contacto público, y firmar con la clave de subida; el workflow usa la de prueba.
