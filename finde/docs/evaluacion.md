# Evaluación con perfiles simulados

`scripts/evaluar.mjs` abre la app real en un teléfono simulado para cada perfil (edad, zona, siesta, presupuesto, lluvia, fecha y hora) y mide el resultado. No son personas reales: sirve para encontrar fallas, no para saber si la app gusta.

| Criterio | Puntos | Qué mide |
|---|---|---|
| Encaja | 35 | De los tres primeros planes, cuántos se pueden hacer de verdad ese día |
| Vistazo | 25 | Cuántos se ven completos sin deslizar |
| Enlace | 15 | Fuente o Instagram a un toque, a la vista |
| Cómodo | 10 | Botones de 44 px o más, letra de 13 px o más, sin desborde |
| Diario | 10 | De 14 días, cuántos tienen al menos tres planes con hora |
| Salida | 5 | Hay tres planes o se ofrece un día mejor |

| Versión | Puntaje | Causa principal | Cambio |
|---|---|---|---|
| v0, lista de eventos | 44.1 | Una sola tarjeta a la vista y pocos planes entre semana | Tres planes elegidos y lugares abiertos a diario |
| v1 | 80.1 | Planes sin hora, tercera tarjeta cortada, aire libre con lluvia | No recomendar lo que no tiene hora ni aire libre con lluvia; tarjeta más baja |
| v2 | 83.0 | El aviso de "sin revisar" empujaba la tercera tarjeta | El aviso pasa a etiqueta; más lugares bajo techo |
| v3 | 86.2 | Faltaban planes gratis entre semana | Otro parque gratis; edad mínima de años anteriores |
| v4 | 92.2 | Gratis con lluvia y lunes con lluvia | Falta información, no diseño |

En v4 el evaluador empezó a descontar también los planes con edad mínima mayor que la del niño. Los 96 perfiles de control, que no se usaron para ajustar, también dieron 92.2.

Lo que queda por resolver: no encontramos un lugar gratis y bajo techo con horario confirmado, y los lunes casi todo cierra.
