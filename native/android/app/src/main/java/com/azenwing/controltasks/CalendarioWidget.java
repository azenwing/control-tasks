package com.azenwing.controltasks;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Widget de calendário do mês (modelo escolhido pela dona do app).
 * - hoje: quadrado branco
 * - dia com compromisso que exige presença física: verde-limão
 * - feriado: asterisco depois do número
 * - aniversário: chapeuzinho em cima do número
 * - à direita: data de hoje, botão "+" e os eventos do dia
 */
public class CalendarioWidget extends AppWidgetProvider {
    private static final int CELLS = 42;
    private static final int EVENTS = 5;
    private static final Locale PT = new Locale("pt", "BR");

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx, mgr, ids);
    }

    static void updateAll(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    private static int id(Context ctx, String name) {
        return ctx.getResources().getIdentifier(name, "id", ctx.getPackageName());
    }

    private static Set<String> set(JSONObject data, String key) {
        Set<String> out = new HashSet<>();
        if (data == null) return out;
        JSONArray arr = data.optJSONArray(key);
        if (arr == null) return out;
        for (int i = 0; i < arr.length(); i++) out.add(arr.optString(i));
        return out;
    }

    private static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_calendario);
        JSONObject data = WidgetStore.read(ctx, "calendario");

        Calendar now = Calendar.getInstance();
        SimpleDateFormat iso = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        String todayIso = iso.format(now.getTime());

        // Cabeçalho: "7 DE DEZ."
        String title = new SimpleDateFormat("d 'de' MMM", PT).format(now.getTime()).toUpperCase(PT);
        v.setTextViewText(R.id.ct_title, title);
        v.setOnClickPendingIntent(R.id.ct_plus, WidgetStore.openRoute(ctx, "/calendario?novo=1&dia=" + todayIso, 1000));
        v.setOnClickPendingIntent(R.id.ct_root, WidgetStore.openRoute(ctx, "/", 1001));

        Set<String> presencial = set(data, "presencialDates");
        Set<String> holidays = set(data, "holidays");
        Set<String> birthdays = set(data, "birthdays");

        // Grade do mês atual, semana começando no domingo.
        Calendar first = (Calendar) now.clone();
        first.set(Calendar.DAY_OF_MONTH, 1);
        int offset = first.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY;
        int days = now.getActualMaximum(Calendar.DAY_OF_MONTH);
        int today = now.get(Calendar.DAY_OF_MONTH);
        int lastRow = (offset + days - 1) / 7;

        for (int r = 0; r < 6; r++) {
            v.setViewVisibility(id(ctx, "ct_row" + r), r <= lastRow ? View.VISIBLE : View.GONE);
        }

        for (int i = 0; i < CELLS; i++) {
            int n = id(ctx, "ct_n" + i);
            int h = id(ctx, "ct_h" + i);
            int c = id(ctx, "ct_c" + i);
            int day = i - offset + 1;
            if (day < 1 || day > days) {
                v.setTextViewText(n, "");
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_none);
                v.setViewVisibility(h, View.GONE);
                continue;
            }
            Calendar d = (Calendar) first.clone();
            d.set(Calendar.DAY_OF_MONTH, day);
            String dIso = iso.format(d.getTime());
            String md = dIso.substring(5);

            v.setTextViewText(n, holidays.contains(dIso) ? day + "*" : String.valueOf(day));
            v.setViewVisibility(h, birthdays.contains(md) ? View.VISIBLE : View.GONE);

            boolean sunday = i % 7 == 0;
            if (day == today) {
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_today);
                v.setTextColor(n, 0xFF000000);
            } else if (presencial.contains(dIso)) {
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_presencial);
                v.setTextColor(n, 0xFF000000);
            } else {
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_none);
                v.setTextColor(n, sunday ? 0xFFE8776D : 0xFFDADADA);
            }
            v.setOnClickPendingIntent(c, WidgetStore.openRoute(ctx, "/calendario?dia=" + dIso, 2000 + i));
        }

        // Lado direito: feriado/aniversário de hoje e eventos do dia.
        StringBuilder note = new StringBuilder();
        if (holidays.contains(todayIso)) note.append("* Feriado");
        if (birthdays.contains(todayIso.substring(5))) {
            if (note.length() > 0) note.append(" · ");
            note.append("Tem aniversário hoje");
        }
        v.setTextViewText(R.id.ct_note, note.toString());
        v.setViewVisibility(R.id.ct_note, note.length() > 0 ? View.VISIBLE : View.GONE);

        for (int i = 0; i < EVENTS; i++) v.setViewVisibility(id(ctx, "ct_ev" + i), View.GONE);

        if (data == null) {
            v.setTextViewText(R.id.ct_empty, "Abra o Control Tasks para ver seus eventos");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
            return v;
        }
        if (WidgetStore.isStale(data)) {
            v.setTextViewText(R.id.ct_empty, "Abra o app para atualizar os eventos de hoje");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
            return v;
        }

        JSONArray events = data.optJSONArray("events");
        int count = events == null ? 0 : Math.min(events.length(), EVENTS);
        for (int i = 0; i < count; i++) {
            JSONObject e = events.optJSONObject(i);
            if (e == null) continue;
            String time = e.optString("time", "");
            String line = (time.isEmpty() ? "" : time + "  ") + e.optString("title", "")
                + (e.optBoolean("presencial", false) ? "  📍" : "");
            int ev = id(ctx, "ct_ev" + i);
            v.setTextViewText(ev, line);
            v.setViewVisibility(ev, View.VISIBLE);
        }
        if (count == 0) {
            v.setTextViewText(R.id.ct_empty, "Não tem nenhum evento hoje");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
        } else {
            v.setViewVisibility(R.id.ct_empty, View.GONE);
        }
        return v;
    }
}
