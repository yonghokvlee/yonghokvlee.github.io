#!/bin/bash
# Arma una app mínima de prueba (un WebView con index.html) sin Gradle. No es la app que se publica.
set -e; B=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); P=$(ls "$ANDROID_HOME"/platforms/android-3[4-6]/android.jar | sort -V | tail -1); T=$(mktemp -d); mkdir -p "$T/a" "$T/s/prueba/chompi" "$T/c"; cp index.html "$T/a/"
cat > "$T/AndroidManifest.xml" <<'X'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="prueba.chompi" android:versionCode="1" android:versionName="1"><uses-sdk android:minSdkVersion="26" android:targetSdkVersion="34"/><application android:label="Chompi prueba" android:hardwareAccelerated="true"><activity android:name=".M" android:exported="true" android:screenOrientation="portrait" android:theme="@android:style/Theme.NoTitleBar.Fullscreen"><intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity></application></manifest>
X
cat > "$T/s/prueba/chompi/M.java" <<'X'
package prueba.chompi;
public class M extends android.app.Activity {
  protected void onCreate(android.os.Bundle b) {
    super.onCreate(b);
    android.webkit.WebView w = new android.webkit.WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setAllowFileAccess(true);
    w.setWebChromeClient(new android.webkit.WebChromeClient());
    setContentView(w);
    w.loadUrl("file:///android_asset/index.html?l=es");
  }
}
X
"$B/aapt2" link -o "$T/x.apk" -I "$P" --manifest "$T/AndroidManifest.xml" -A "$T/a"
javac --release 11 -cp "$P" -d "$T/c" "$T/s/prueba/chompi/M.java"; "$B/d8" --min-api 26 --lib "$P" --output "$T" "$T"/c/prueba/chompi/*.class; (cd "$T" && zip -q x.apk classes.dex)
"$B/zipalign" -f 4 "$T/x.apk" "$T/y.apk"; keytool -genkeypair -keystore "$T/k" -storepass prueba1 -keypass prueba1 -alias a -keyalg RSA -validity 30 -dname CN=prueba 2>/dev/null
"$B/apksigner" sign --ks "$T/k" --ks-pass pass:prueba1 --out prueba.apk "$T/y.apk"; ls -la prueba.apk
