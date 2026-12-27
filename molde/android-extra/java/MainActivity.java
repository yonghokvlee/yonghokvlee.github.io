package com.yonghokvlee.moldecabal;

import android.os.Bundle;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(Impresora.class);
        super.onCreate(b);
        // Si la gráfica del teléfono tumba la página, se vuelve a abrir (ya sin 3D) en lugar de cerrarse la app.
        if (getBridge() != null) getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
                w.post(() -> recreate());
                return true;
            }
        });
        // Atrás regresa a la pantalla anterior de la app; en la primera, la deja en segundo plano.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge() == null ? null : getBridge().getWebView();
                if (w != null && w.canGoBack()) w.goBack(); else moveTaskToBack(true);
            }
        });
    }
}
