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

Otras dos pruebas miden lo que esos perfiles no ven:

- `scripts/diario.ts`: 120 familias que abren la app 14 días seguidos. ¿Sale algo distinto cada mañana?
- `scripts/pantallas.mjs`: cuatro tamaños de teléfono, tres idiomas, letra normal y grande. ¿Se ven los tres títulos sin textos cortados?

Cada ronda, con su puntaje, causa y cambio, está en [개선기록.md](개선기록.md).
