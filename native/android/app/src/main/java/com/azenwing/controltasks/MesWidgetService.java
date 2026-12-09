package com.azenwing.controltasks;

import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** Monta as linhas da lista do widget do mês. */
public class MesWidgetService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new Factory(getApplicationContext());
    }

    private static final class Factory implements RemoteViewsFactory {
        private final Context ctx;
        private final List<JSONObject> items = new ArrayList<>();
        private CalendarioWidget.Palette palette;

        Factory(Context ctx) {
            this.ctx = ctx;
        }

        @Override
        public void onCreate() {}

        @Override
        public void onDataSetChanged() {
            items.clear();
            JSONObject data = WidgetStore.read(ctx, "calendario");
            palette = CalendarioWidget.palette(ctx, data);
            if (data == null) return;
            JSONArray arr = data.optJSONArray("monthItems");
            if (arr == null) return;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null) items.add(o);
            }
        }

        @Override
        public void onDestroy() {
            items.clear();
        }

        @Override
        public int getCount() {
            return items.size();
        }

        @Override
        public RemoteViews getViewAt(int position) {
            RemoteViews r = new RemoteViews(ctx.getPackageName(), R.layout.ct_widget_mes_item);
            if (position < 0 || position >= items.size()) return r;
            JSONObject o = items.get(position);
            String date = o.optString("date", "");
            boolean today = o.optBoolean("today", false);
            r.setTextViewText(R.id.ct_i_day, date.length() >= 10 ? date.substring(8, 10) : "");
            r.setTextViewText(R.id.ct_i_text, o.optString("text", ""));
            String time = o.optString("time", "");
            r.setTextViewText(R.id.ct_i_time, time);
            r.setViewVisibility(R.id.ct_i_time, time.isEmpty() ? android.view.View.GONE : android.view.View.VISIBLE);
            int fg = palette == null ? 0xFFFFFFFF : palette.fg;
            int muted = palette == null ? 0xFF9A9A9A : palette.muted;
            boolean light = palette != null && palette.light;
            r.setTextColor(R.id.ct_i_day, today ? 0xFFF2C230 : fg);
            r.setTextColor(R.id.ct_i_text, o.optBoolean("past", false) ? muted : fg);
            r.setTextColor(R.id.ct_i_time, muted);
            r.setInt(R.id.ct_i_bar, "setColorFilter", CalendarioWidget.barColor(o.optString("color", ""), light));

            Intent fill = new Intent();
            fill.putExtra(WidgetStore.EXTRA_ROUTE, "/calendario?dia=" + date);
            r.setOnClickFillInIntent(R.id.ct_i_root, fill);
            return r;
        }

        @Override
        public RemoteViews getLoadingView() {
            return null;
        }

        @Override
        public int getViewTypeCount() {
            return 1;
        }

        @Override
        public long getItemId(int position) {
            return position;
        }

        @Override
        public boolean hasStableIds() {
            return false;
        }
    }
}
