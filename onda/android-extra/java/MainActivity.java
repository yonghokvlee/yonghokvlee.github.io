package com.yonghokvlee.onda;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(OndaPlugin.class);
        super.onCreate(b);
    }
}
