# Finde Peque

App para padres y madres de niños pequeños en la Ciudad de Guatemala: tres planes para hoy según la edad, la zona, la siesta, la lluvia y el bolsillo. Android y web, en español, inglés y coreano. Nombre provisional.

```
npm ci
npm run typecheck && npm test && npm run validar
npm run build:web && npm run e2e
node scripts/evaluar.mjs v5           # 24 perfiles simulados
node scripts/evaluar.mjs v5c control  # 96 perfiles de control
node scripts/pantallas.mjs            # teléfonos chicos, letra grande, tres idiomas
node scripts/accesible.mjs            # contraste, nombres y tamaño de los botones
node scripts/diario.ts                # variedad de un día a otro
node scripts/costumbre.ts             # motivo nuevo para abrir en 60 días
node scripts/primera.mjs              # toques para configurar
```

## Agenda

Los planes viven en `datos/eventos.json`. La app trae una copia y busca la versión publicada en GitHub Pages al abrir, así que la agenda se actualiza sin subir otra versión a Play. Corré `npm run validar` antes de publicar.

Reglas:

- Solo datos (qué, cuándo, dónde, cuánto), escritos con nuestras palabras. Nunca afiches, fotos ni textos copiados.
- Cada plan lleva fuente, enlace y fecha de revisión. Lo que la fuente no publica se guarda como `null` y la app lo dice.
- No se recolecta nada de Instagram ni de Facebook. `instagram` es solo el enlace al perfil oficial que aparece en el sitio del lugar. Una publicación de redes entra como fuente únicamente si el organizador nos la mandó (`"tipo": "organizador"`).
- `fijo` marca lugares que abren todo el año; `ideal`, las edades que nos parecen mejores (solo ordena, nunca se muestra).
- `anuncios` está vacío al lanzar. Ver [docs/plan.md](docs/plan.md).
- `publicado` marca datos de años anteriores; `salvo`, los días en que cierra o no se sabe.

## Antes de publicar

- Definir `CONTACTO` en `src/config.ts`. Mientras esté vacío, el botón para reportar errores no aparece.
- Firmar el paquete con la clave de subida; el workflow usa la clave de prueba.
