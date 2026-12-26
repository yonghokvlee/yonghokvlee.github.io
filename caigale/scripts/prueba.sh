#!/bin/sh
# Copia de demostración: igual a la app, pero "mandar" abre un chat de práctica en vez de WhatsApp.
set -e
cd "$(dirname "$0")/.."; sal="${1:?carpeta de salida}"; mkdir -p "$sal"; cp -r www/. "$sal/"
sed -i 's/<html lang="es">/<html lang="es" data-prueba>/; s#<title>Cáigale</title>#<title>Cáigale</title>\n<meta name="claude:search" content="Party invitation maker and RSVP list for WhatsApp, on a phone-sized app with bold illustrated posters. A person designs an invitation, sends it in a practice chat, answers as a guest and sees who is coming and what they bring. Available in Spanish, English and Korean.">#' "$sal/index.html"
