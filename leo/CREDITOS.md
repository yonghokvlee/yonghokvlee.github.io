# Créditos y licencias

Los textos completos de las licencias están en [`www/licencias.txt`](www/licencias.txt) y se leen dentro de la app en «Para mamá y papá» → «Licencias».

| Qué | De dónde | Licencia | Qué cambiamos |
|---|---|---|---|
| Invitados, casa y cosas | Hechos con inteligencia artificial: [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo), sin imitar a ningún autor | Apache-2.0 (modelo) | Recortados y pasados a dos tintas con `tools/tintas.py` |
| Voz de la fiesta | Hecha con inteligencia artificial: [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), una voz inventada, no la de una persona | Apache-2.0 (modelo) | Cortada por sílabas |
| Mano que señala | [Phosphor Icons](https://github.com/phosphor-icons/core) | MIT | Dos tintas |
| Otros dibujos | [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft, por [lobehub/fluent-emoji](https://github.com/lobehub/fluent-emoji) | MIT | Reimpresos a dos tintas con `tools/dibujos.mjs` |
| Letra para leer | [ABeeZee](https://github.com/googlefonts/abeezee) | OFL 1.1 | Nada |
| Letra de los menús | [Gabarito](https://github.com/naipefoundry/gabarito) | OFL 1.1 | Nada |
| Trazo de crayón | [perfect-freehand](https://github.com/steveruizok/perfect-freehand) | MIT | Nada |
| Voz de las lecciones | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voz `ef_dora`, por [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | Apache-2.0 | Audios generados con `tools/voz.py` |
| Vibración | [capacitor-haptics](https://github.com/ionic-team/capacitor-haptics) | MIT | Nada |

Mostrar el trazo antes de escribir es una idea vista en [hanzi-writer](https://github.com/chanind/hanzi-writer); no se copió código.

La pista de trazo (dos intentos sin avanzar y se vuelve a mostrar) también sale de la idea de hanzi-writer. La división en sílabas se contrastó con [xergio/silabas](https://github.com/xergio/silabas) (MIT): coinciden 279 de 282 palabras; las tres distintas (es-quí, ca-mión, a-vión) son fallas conocidas de ese programa con «quí» y «ió». No se incluye código de ninguno de los dos.

## Por qué cambiamos la voz (2026-12-23)
La primera voz era `es_MX-claude-high` de Piper. Su ficha dice Apache-2.0, pero el autor nunca explicó de quién es la voz ni con qué grabaciones se hizo, y en la [conversación donde se añadió](https://huggingface.co/rhasspy/piper-voices/discussions/10) la licencia quedó como pregunta sin respuesta. No se usa ningún audio de ella.
Kokoro publica el modelo con Apache-2.0, acepta el uso comercial y describe sus datos: audio de dominio público, audio con licencia abierta y audio sintético de servicios comerciales. Esto último es lo único discutible; lo más seguro sigue siendo grabar a una persona con permiso por escrito.
