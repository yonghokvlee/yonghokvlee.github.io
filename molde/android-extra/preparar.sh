#!/usr/bin/env bash
# Crea android/ desde cero con el complemento de impresión, los iconos y sin permisos de más.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf android
npx cap add android
J=android/app/src/main/java/com/yonghokvlee/moldecabal
cp android-extra/java/Impresora.java "$J/"
cat > "$J/MainActivity.java" <<'J'
package com.yonghokvlee.moldecabal;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(Impresora.class);
        super.onCreate(b);
    }
}
J
node android-extra/ajustar.mjs
npx cap sync android
