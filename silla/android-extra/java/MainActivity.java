package com.yonghokvlee.sillallena;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle estado) {
        registerPlugin(Contacto.class);
        super.onCreate(estado);
    }
}
