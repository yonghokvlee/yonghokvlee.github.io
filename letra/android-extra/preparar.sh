#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
# Sin anuncios en el primer lanzamiento (ver docs).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#[0-9A-F]*</#2B3236</I' $R/values/ic_launcher_background.xml
# Las barras de arriba y abajo, y la pantalla de carga, del color de la pizarra (sin el logo de Capacitor).
python3 - "$R/values/styles.xml" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
for a, b in (('<item name="android:background">@null</item>', '<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/ic_launcher_background</item>'),
             ('<item name="android:background">@drawable/splash</item>', '<item name="windowSplashScreenBackground">@color/ic_launcher_background</item>')):
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, "w").write(s)
PY
