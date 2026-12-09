package com.azenwing.controltasks;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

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

    /** Texto do backup esperando a pessoa escolher onde salvar o arquivo. */
    private String pendingFileText = null;

    /** Abre o "Salvar como" do Android para guardar o backup (arquivo .json) onde a pessoa quiser. */
    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("filename", "backup.json");
        String text = call.getString("text");
        if (text == null) {
            call.reject("text é obrigatório");
            return;
        }
        pendingFileText = text;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "fileSaved");
    }

    @ActivityCallback
    private void fileSaved(PluginCall call, ActivityResult result) {
        if (call == null) return;
        String text = pendingFileText;
        pendingFileText = null;
        JSObject ret = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null || text == null) {
            ret.put("saved", false);
            call.resolve(ret);
            return;
        }
        Uri uri = result.getData().getData();
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (out == null) throw new Exception("sem acesso ao arquivo");
            out.write(text.getBytes(StandardCharsets.UTF_8));
            ret.put("saved", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Não foi possível salvar o arquivo: " + e.getMessage());
        }
    }

    @PluginMethod
    public void reloadTimelines(PluginCall call) {
        WidgetStore.refreshAll(getContext());
        call.resolve();
    }
}
