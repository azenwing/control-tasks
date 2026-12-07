package com.azenwing.controltasks;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget "Tarefas de hoje": quantas faltam e a lista das próximas. */
public class TarefasHojeWidget extends AppWidgetProvider {
    private static final int[] ROWS = {R.id.ct_row1, R.id.ct_row2, R.id.ct_row3, R.id.ct_row4, R.id.ct_row5};
    private static final int[] TITLES = {R.id.ct_title1, R.id.ct_title2, R.id.ct_title3, R.id.ct_title4, R.id.ct_title5};
    private static final int[] TIMES = {R.id.ct_time1, R.id.ct_time2, R.id.ct_time3, R.id.ct_time4, R.id.ct_time5};

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx, mgr, ids);
    }

    static void updateAll(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    private static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_tarefas);
        v.setOnClickPendingIntent(R.id.ct_root, WidgetStore.openApp(ctx));

        JSONObject data = WidgetStore.read(ctx, "tarefasHoje");
        for (int row : ROWS) v.setViewVisibility(row, View.GONE);

        if (data == null) {
            v.setTextViewText(R.id.ct_head, "HOJE");
            v.setTextViewText(R.id.ct_count, "");
            v.setTextViewText(R.id.ct_empty, "Abra o Control Tasks para ver o seu dia");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
            return v;
        }
        if (WidgetStore.isStale(data)) {
            v.setTextViewText(R.id.ct_head, "HOJE");
            v.setTextViewText(R.id.ct_count, "");
            v.setTextViewText(R.id.ct_empty, "Novo dia! Abra o app para atualizar as tarefas");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
            return v;
        }

        int pending = data.optInt("pending", 0);
        v.setTextViewText(R.id.ct_head, "HOJE · " + data.optString("dateLabel", ""));
        v.setTextViewText(R.id.ct_count, pending + " a fazer");

        JSONArray tasks = data.optJSONArray("tasks");
        int n = tasks == null ? 0 : Math.min(tasks.length(), ROWS.length);
        for (int i = 0; i < n; i++) {
            JSONObject t = tasks.optJSONObject(i);
            if (t == null) continue;
            v.setViewVisibility(ROWS[i], View.VISIBLE);
            v.setTextViewText(TITLES[i], t.optString("title", ""));
            v.setTextViewText(TIMES[i], t.optString("time", ""));
        }
        if (n == 0) {
            v.setTextViewText(R.id.ct_empty, "Tudo feito por hoje");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
        } else {
            v.setViewVisibility(R.id.ct_empty, View.GONE);
        }
        return v;
    }
}
