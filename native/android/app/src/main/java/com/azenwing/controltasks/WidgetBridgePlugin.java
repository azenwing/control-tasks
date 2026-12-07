package com.azenwing.controltasks;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Recebe do app (src/helpers/iosWidgetData.tsx) os dados de cada widget.
 * O nome "FlootWidgets" é o mesmo usado no código web.
 */
@CapacitorPlugin(name = "FlootWidgets")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void setData(PluginCall call) {
        String key = call.getString("key");
        String value = call.getString("value");
        if (key == null || value == null) {
            call.reject("key e value são obrigatórios");
            return;
        }
        WidgetStore.put(getContext(), key, value);
        call.resolve();
    }

    @PluginMethod
    public void removeData(PluginCall call) {
        String key = call.getString("key");
        if (key != null) WidgetStore.remove(getContext(), key);
        call.resolve();
    }

    /** Devolve (uma vez) a tela que o toque no widget pediu. */
    @PluginMethod
    public void takeRoute(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("route", MainActivity.pendingRoute);
        MainActivity.pendingRoute = null;
        call.resolve(ret);
    }

    @PluginMethod
    public void reloadTimelines(PluginCall call) {
        WidgetStore.refreshAll(getContext());
        call.resolve();
    }
}
