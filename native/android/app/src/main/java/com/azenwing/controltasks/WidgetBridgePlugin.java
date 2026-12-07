package com.azenwing.controltasks;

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

    @PluginMethod
    public void reloadTimelines(PluginCall call) {
        WidgetStore.refreshAll(getContext());
        call.resolve();
    }
}
