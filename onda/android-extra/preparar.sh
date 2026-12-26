#!/usr/bin/env bash
# Copia www a dist con el puente de Capacitor, crea android/ y pone los íconos.
# Sin anuncios por defecto. Con ANUNCIOS=1 agrega AdMob (identificadores de prueba si no se dan los reales).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist android; cp -r www dist
cp node_modules/@capacitor/core/dist/capacitor.js dist/capacitor.js
sed -i 's#<script type="module" src="app.js">#<script src="capacitor.js"></script><script type="module" src="app.js">#' dist/index.html
grep -q capacitor.js dist/index.html
if [ "${ANUNCIOS:-0}" = 1 ]; then
  npm i --no-save @capacitor-community/admob@9.1.2
  sed -i 's/ENCENDIDO = false/ENCENDIDO = true/' dist/ads.js; grep -q "ENCENDIDO = true" dist/ads.js
  # Capacitor solo reconoce plugins listados en package.json; el archivo se devuelve a su estado al terminar.
  cp package.json /tmp/onda-package.json; trap 'cp /tmp/onda-package.json package.json' EXIT
  node -e 'const f=require("fs"),p=JSON.parse(f.readFileSync("package.json"));p.dependencies["@capacitor-community/admob"]="9.1.2";f.writeFileSync("package.json",JSON.stringify(p,null,2))'
fi
npx cap add android
R=android/app/src/main/res
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher.png; cp android-extra/res/ic-$d.png $R/mipmap-$d/ic_launcher_round.png; cp android-extra/res/fg-$d.png $R/mipmap-$d/ic_launcher_foreground.png; done
sed -i 's/#FFFFFF/#16181A/I' $R/values/ic_launcher_background.xml
# Pantalla de arranque y avisos propios, en lugar del logo de Capacitor.
rm -f $R/drawable*/splash.png; cp android-extra/widget/splash.xml $R/drawable/
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do mkdir -p $R/drawable-$d; cp android-extra/res/av-$d.png $R/drawable-$d/ic_aviso.png; done
python3 - "$R/values/styles.xml" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read(); a = '<item name="android:background">@drawable/splash</item>'
assert a in s
s = s.replace(a, a + """
        <item name="windowSplashScreenBackground">#16181A</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>""")
open(p, "w").write(s)
PY
# Sin copia en la nube: la app promete que la fecha de nacimiento no sale del teléfono.
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/' android/app/src/main/AndroidManifest.xml
grep -q 'android:allowBackup="false"' android/app/src/main/AndroidManifest.xml
# Los avisos son aproximados. Sin este permiso, Android no puede mandar a la persona a "Alarmas y recordatorios".
sed -i 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android"#& xmlns:tools="http://schemas.android.com/tools"#; s#</manifest>#    <uses-permission android:name="android.permission.VIBRATE"/>\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n</manifest>#' android/app/src/main/AndroidManifest.xml
grep -q 'xmlns:tools' android/app/src/main/AndroidManifest.xml; grep -q 'SCHEDULE_EXACT_ALARM" tools:node="remove"' android/app/src/main/AndroidManifest.xml
# Widget de la pantalla de inicio.
cp android-extra/java/*.java android/app/src/main/java/com/yonghokvlee/doceanimales/
mkdir -p $R/layout $R/xml; cp android-extra/widget/widget_hoy.xml $R/layout/; cp android-extra/widget/widget_info.xml $R/xml/
sed -i 's#</application>#    <receiver android:name=".HoyWidget" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_info"/></receiver>\n    </application>#' android/app/src/main/AndroidManifest.xml
grep -q HoyWidget android/app/src/main/AndroidManifest.xml
if [ "${ANUNCIOS:-0}" = 1 ]; then
  ADMOB_APP_ID="${ADMOB_APP_ID:-ca-app-pub-3940256099942544~3347511713}"
  sed -i "s#</application>#    <meta-data android:name=\"com.google.android.gms.ads.APPLICATION_ID\" android:value=\"$ADMOB_APP_ID\"/>\n    </application>#" android/app/src/main/AndroidManifest.xml
  grep -q "$ADMOB_APP_ID" android/app/src/main/AndroidManifest.xml
fi
