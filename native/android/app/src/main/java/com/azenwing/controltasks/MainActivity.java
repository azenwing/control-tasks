package com.azenwing.controltasks;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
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

        // Botão voltar do Android: o app volta para a tela anterior (ou fecha o menu/aviso aberto).
        // Só sai do app quando já está na primeira tela.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView web = getBridge() != null ? getBridge().getWebView() : null;
                if (web == null) {
                    moveTaskToBack(true);
                    return;
                }
                web.evaluateJavascript("(window.ctBack ? window.ctBack() : false)", result -> {
                    if (!"true".equals(result)) moveTaskToBack(true);
                });
            }
        });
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
