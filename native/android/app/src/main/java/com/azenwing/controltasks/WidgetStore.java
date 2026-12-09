package com.azenwing.controltasks;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** Guarda os dados do widget no aparelho e redesenha o widget. */
public final class WidgetStore {
    private static final String PREFS = "control_tasks_widgets";
    static final String EXTRA_ROUTE = "controltasks.route";

    private WidgetStore() {}

    static void put(Context ctx, String key, String value) {
        prefs(ctx).edit().putString(key, value).apply();
    }

    static void remove(Context ctx, String key) {
        prefs(ctx).edit().remove(key).apply();
    }

    /** Dados do widget, ou null se o app ainda não enviou nada. */
    static JSONObject read(Context ctx, String key) {
        String raw = prefs(ctx).getString(key, null);
        if (raw == null) return null;
        try {
            return new JSONObject(raw);
        } catch (Exception e) {
            return null;
        }
    }

    /** true quando os dados são de outro dia (o app ainda não foi aberto hoje). */
    static boolean isStale(JSONObject data) {
        String date = data.optString("date", "");
        if (date.isEmpty()) return false;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        return !today.equals(date);
    }

    /** Abre o app já na tela indicada (ex.: "/calendario?dia=2026-12-07"). */
    static PendingIntent openRoute(Context ctx, String route, int requestCode) {
        Intent intent = new Intent(ctx, MainActivity.class);
        intent.putExtra(EXTRA_ROUTE, route);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(
            ctx, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        CalendarioWidget.updateAll(ctx, mgr,
            mgr.getAppWidgetIds(new ComponentName(ctx, CalendarioWidget.class)));
        MesWidget.updateAll(ctx, mgr, mgr.getAppWidgetIds(new ComponentName(ctx, MesWidget.class)));
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
