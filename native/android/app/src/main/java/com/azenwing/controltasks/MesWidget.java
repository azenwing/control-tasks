package com.azenwing.controltasks;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONObject;

/**
 * Widget igual ao do calendário, mas à direita mostra a lista do mês inteiro (dá para rolar):
 * eventos, aniversários e feriados, cada um com um emoji no começo.
 * Os dados vêm do mesmo pacote "calendario" enviado pelo app (campo monthItems).
 */
public class MesWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx, mgr, ids);
    }

    static void updateAll(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx, id));
        if (ids.length > 0) mgr.notifyAppWidgetViewDataChanged(ids, R.id.ct_list);
    }

    static void refresh(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        updateAll(ctx, mgr, mgr.getAppWidgetIds(new ComponentName(ctx, MesWidget.class)));
    }

    private static RemoteViews build(Context ctx, int widgetId) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_mes);
        JSONObject data = WidgetStore.read(ctx, "calendario");
        CalendarioWidget.Palette p = CalendarioWidget.palette(ctx, data);
        CalendarioWidget.fillMonth(ctx, v, data, p);
        v.setViewVisibility(R.id.ct_note, android.view.View.GONE);

        // Lista rolável do mês (cada widget tem o próprio endereço para o Android não misturar as listas).
        Intent svc = new Intent(ctx, MesWidgetService.class);
        svc.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        svc.setData(Uri.parse("controltasks://mes/" + widgetId));
        v.setRemoteAdapter(R.id.ct_list, svc);
        v.setEmptyView(R.id.ct_list, R.id.ct_empty);
        if (data == null) v.setTextViewText(R.id.ct_empty, "Abra o Control Tasks para ver seus eventos");
        else v.setTextViewText(R.id.ct_empty, "Nada marcado neste mês");

        // Tocar num item abre o dia dele no app (a rota vem em cada item da lista).
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent template = PendingIntent.getActivity(
            ctx, 3000, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
        v.setPendingIntentTemplate(R.id.ct_list, template);
        return v;
    }
}
