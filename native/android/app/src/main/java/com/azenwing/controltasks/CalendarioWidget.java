package com.azenwing.controltasks;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Color;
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
 * Widget de calendário do mês, no modelo escolhido pela dona do app.
 * - hoje: quadrado branco (modo escuro) ou preto (modo claro)
 * - dia com compromisso que exige presença física: verde-limão
 * - feriado: asterisco pequeno ao lado do número
 * - aniversário: chapeuzinho em cima do número
 * - à direita: data de hoje, botão "+" e os eventos do dia com a cor da categoria
 * O tema acompanha o tema do app (claro, escuro ou igual ao celular).
 */
public class CalendarioWidget extends AppWidgetProvider {
    private static final int CELLS = 42;
    private static final int EVENTS = 5;
    private static final Locale PT = new Locale("pt", "BR");

    /** Cores de um tema do widget. */
    static final class Palette {
        int bg, todayBg, fg, day, sunday, muted, todayText;
        boolean light;
    }

    static Palette palette(Context ctx, JSONObject data) {
        String theme = data == null ? "escuro" : data.optString("theme", "escuro");
        boolean night = (ctx.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
            == Configuration.UI_MODE_NIGHT_YES;
        boolean light = "claro".equals(theme) || ("auto".equals(theme) && !night);
        Palette p = new Palette();
        p.light = light;
        if (light) {
            p.bg = R.drawable.ct_widget_bg_light;
            p.todayBg = R.drawable.ct_day_today_light;
            p.fg = 0xFF1F1F1F;
            p.day = 0xFF3C3C3C;
            p.sunday = 0xFFC0504D;
            p.muted = 0xFF707070;
            p.todayText = 0xFFFFFFFF;
        } else {
            p.bg = R.drawable.ct_widget_bg_dark;
            p.todayBg = R.drawable.ct_day_today_dark;
            p.fg = 0xFFFFFFFF;
            p.day = 0xFFE3E3E3;
            p.sunday = 0xFFE8776D;
            p.muted = 0xFF9A9A9A;
            p.todayText = 0xFF000000;
        }
        return p;
    }

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        updateAll(ctx, mgr, ids);
    }

    static void updateAll(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    static int id(Context ctx, String name) {
        return ctx.getResources().getIdentifier(name, "id", ctx.getPackageName());
    }

    static Set<String> set(JSONObject data, String key) {
        Set<String> out = new HashSet<>();
        if (data == null) return out;
        JSONArray arr = data.optJSONArray(key);
        if (arr == null) return out;
        for (int i = 0; i < arr.length(); i++) out.add(arr.optString(i));
        return out;
    }

    /** Cor da categoria, trocada por cinza quando sumiria no fundo (preto no escuro, quase branco no claro). */
    static int barColor(String hex, boolean light) {
        int c;
        try {
            c = Color.parseColor(hex);
        } catch (Exception e) {
            return 0xFF8A8A8A;
        }
        double lum = (0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)) / 255.0;
        if (!light && lum < 0.18) return 0xFF8A8A8A;
        if (light && lum > 0.85) return 0xFF8A8A8A;
        return c;
    }

    private static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_calendario);
        JSONObject data = WidgetStore.read(ctx, "calendario");
        Palette p = palette(ctx, data);
        fillMonth(ctx, v, data, p);
        String todayIso = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Calendar.getInstance().getTime());
        Set<String> holidays = set(data, "holidays");
        Set<String> birthdays = set(data, "birthdays");

        // Feriado ou aniversário hoje: uma linha discreta abaixo da data.
        StringBuilder note = new StringBuilder();
        if (holidays.contains(todayIso)) note.append("* Feriado");
        if (birthdays.contains(todayIso.substring(5))) {
            if (note.length() > 0) note.append(" · ");
            note.append("Tem aniversário hoje");
        }
        v.setTextViewText(R.id.ct_note, note.toString());
        v.setViewVisibility(R.id.ct_note, note.length() > 0 ? View.VISIBLE : View.GONE);
        return fillToday(ctx, v, data, p);
    }

    /** Parte comum aos dois widgets: fundo, data de hoje, botão + e a grade do mês. */
    static void fillMonth(Context ctx, RemoteViews v, JSONObject data, Palette p) {

        v.setInt(R.id.ct_root, "setBackgroundResource", p.bg);
        for (int i = 0; i < 7; i++) v.setTextColor(id(ctx, "ct_w" + i), i == 0 ? p.sunday : p.day);
        v.setTextColor(R.id.ct_title, p.fg);
        v.setTextColor(R.id.ct_note, p.muted);
        v.setTextColor(R.id.ct_empty, p.muted);

        Calendar now = Calendar.getInstance();
        SimpleDateFormat iso = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        String todayIso = iso.format(now.getTime());

        // Cabeçalho: "7 DE DEZ."
        String title = new SimpleDateFormat("d 'de' MMM", PT).format(now.getTime()).toUpperCase(PT);
        v.setTextViewText(R.id.ct_title, title);
        v.setOnClickPendingIntent(R.id.ct_plus, WidgetStore.openRoute(ctx, "/tarefa?dia=" + todayIso, 1000));
        v.setOnClickPendingIntent(R.id.ct_root, WidgetStore.openRoute(ctx, "/", 1001));

        Set<String> presencial = set(data, "presencialDates");
        Set<String> holidays = set(data, "holidays");
        Set<String> birthdays = set(data, "birthdays");

        // Grade do mês atual, semana começando no domingo; as 6 linhas ficam sempre reservadas.
        Calendar first = (Calendar) now.clone();
        first.set(Calendar.DAY_OF_MONTH, 1);
        int offset = first.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY;
        int days = now.getActualMaximum(Calendar.DAY_OF_MONTH);
        int today = now.get(Calendar.DAY_OF_MONTH);

        // Só as semanas que o mês usa (4 a 6): as linhas que sobram somem e o calendário ocupa a altura toda.
        int rows = (offset + days + 6) / 7;
        for (int r = 0; r < 6; r++) v.setViewVisibility(id(ctx, "ct_row" + r), r < rows ? View.VISIBLE : View.GONE);

        for (int i = 0; i < CELLS; i++) {
            int n = id(ctx, "ct_n" + i);
            int a = id(ctx, "ct_a" + i);
            int h = id(ctx, "ct_h" + i);
            int c = id(ctx, "ct_c" + i);
            int day = i - offset + 1;
            if (day < 1 || day > days) {
                v.setTextViewText(n, "");
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_none);
                v.setViewVisibility(a, View.GONE);
                v.setViewVisibility(h, View.GONE);
                continue;
            }
            Calendar d = (Calendar) first.clone();
            d.set(Calendar.DAY_OF_MONTH, day);
            String dIso = iso.format(d.getTime());

            v.setTextViewText(n, String.valueOf(day));
            v.setViewVisibility(a, holidays.contains(dIso) ? View.VISIBLE : View.GONE);
            v.setViewVisibility(h, birthdays.contains(dIso.substring(5)) ? View.VISIBLE : View.GONE);

            int text;
            if (day == today) {
                v.setInt(n, "setBackgroundResource", p.todayBg);
                text = p.todayText;
            } else if (presencial.contains(dIso)) {
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_presencial);
                text = 0xFF000000;
            } else {
                v.setInt(n, "setBackgroundResource", R.drawable.ct_day_none);
                text = i % 7 == 0 ? p.sunday : p.day;
            }
            v.setTextColor(n, text);
            v.setTextColor(a, i % 7 == 0 ? p.sunday : p.day);
            v.setOnClickPendingIntent(c, WidgetStore.openRoute(ctx, "/calendario?dia=" + dIso, 2000 + i));
        }
    }

    /** Lado direito do widget do dia: os eventos de hoje. */
    private static RemoteViews fillToday(Context ctx, RemoteViews v, JSONObject data, Palette p) {
        for (int i = 0; i < EVENTS; i++) v.setViewVisibility(id(ctx, "ct_ev" + i), View.GONE);

        if (data == null || WidgetStore.isStale(data)) {
            v.setTextViewText(R.id.ct_empty,
                data == null ? "Abra o Control Tasks para ver seus eventos" : "Abra o app para atualizar os eventos de hoje");
            v.setViewVisibility(R.id.ct_empty, View.VISIBLE);
            return v;
        }

        JSONArray events = data.optJSONArray("events");
        int count = events == null ? 0 : Math.min(events.length(), EVENTS);
        for (int i = 0; i < count; i++) {
            JSONObject e = events.optJSONObject(i);
            if (e == null) continue;
            String time = e.optString("time", "");
            int t = id(ctx, "ct_et" + i);
            int nm = id(ctx, "ct_en" + i);
            v.setTextViewText(t, time);
            v.setViewVisibility(t, time.isEmpty() ? View.GONE : View.VISIBLE);
            v.setTextViewText(nm, e.optString("title", ""));
            v.setTextColor(t, p.fg);
            v.setTextColor(nm, p.fg);
            v.setInt(id(ctx, "ct_eb" + i), "setColorFilter", barColor(e.optString("color", ""), p.light));
            v.setViewVisibility(id(ctx, "ct_ev" + i), View.VISIBLE);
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
