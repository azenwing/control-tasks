package com.azenwing.controltasks;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

/** Widget "Bateria e carga do dia": energia de hoje e horas ocupadas. */
public class CargaDiaWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx, mgr, ids);
    }

    static void updateAll(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    private static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_carga);
        v.setOnClickPendingIntent(R.id.ct_root, WidgetStore.openApp(ctx));

        JSONObject data = WidgetStore.read(ctx, "cargaDia");
        if (data == null || WidgetStore.isStale(data)) {
            v.setTextViewText(R.id.ct_battery, "—");
            v.setTextViewText(R.id.ct_load, "");
            v.setTextViewText(R.id.ct_status,
                data == null ? "Defina sua bateria no app" : "Novo dia! Abra o app e defina sua bateria");
            v.setViewVisibility(R.id.ct_bar_ok, View.GONE);
            v.setViewVisibility(R.id.ct_bar_over, View.GONE);
            return v;
        }

        boolean over = data.optBoolean("overloaded", false);
        int pct = (int) Math.round(Math.max(0, Math.min(1, data.optDouble("ratio", 0))) * 100);
        v.setTextViewText(R.id.ct_battery, data.optString("battery", ""));
        v.setTextViewText(R.id.ct_load, data.optString("used", "") + " de " + data.optString("capacity", ""));
        v.setTextViewText(R.id.ct_status, data.optString("status", ""));
        v.setViewVisibility(R.id.ct_bar_ok, over ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.ct_bar_over, over ? View.VISIBLE : View.GONE);
        v.setProgressBar(over ? R.id.ct_bar_over : R.id.ct_bar_ok, 100, pct, false);
        return v;
    }
}
