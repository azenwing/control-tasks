package com.azenwing.controltasks;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    /** Tela pedida por um toque no widget; o app a busca com FlootWidgets.takeRoute(). */
    static volatile String pendingRoute = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Ponte que leva os dados do app para o widget (e as telas do widget para o app).
        registerPlugin(WidgetBridgePlugin.class);
        keepRoute(getIntent());
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        keepRoute(intent);
    }

    private static void keepRoute(Intent intent) {
        if (intent == null) return;
        String route = intent.getStringExtra(WidgetStore.EXTRA_ROUTE);
        if (route != null) pendingRoute = route;
    }
}
