#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
# Sin anuncios en el primer lanzamiento (ver docs).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="juego.js">#<script src="capacitor.js"></script><script type="module" src="juego.js">#' dist/index.html
grep -q capacitor.js dist/index.html
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#[0-9A-F]*</#FF8A3D</I' $R/values/ic_launcher_background.xml
# Las barras de arriba y abajo, y la pantalla de carga, del color de la portada (sin el logo de Capacitor).
python3 - "$R/values/styles.xml" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
for a, b in (('<item name="android:background">@null</item>', '<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/ic_launcher_background</item>'),
             ('<item name="android:background">@drawable/splash</item>', '<item name="windowSplashScreenBackground">@color/ic_launcher_background</item>')):
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, "w").write(s)
PY
# Siempre de pie: el juego está pensado para una mano.
sed -i "s#android:name=\".MainActivity\"#& android:screenOrientation=\"portrait\"#" android/app/src/main/AndroidManifest.xml
grep -q screenOrientation android/app/src/main/AndroidManifest.xml
# Vibración, y el nombre corto bajo el ícono en cada idioma.
sed -i 's#</manifest>#    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>#' android/app/src/main/AndroidManifest.xml
for p in "en|My Lunch?!" "ko|내 도시락"; do mkdir -p "$R/values-${p%%|*}"; printf '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">%s</string>\n    <string name="title_activity_main">%s</string>\n</resources>\n' "${p#*|}" "${p#*|}" > "$R/values-${p%%|*}/strings.xml"; done
