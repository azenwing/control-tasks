import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { kindOf, useTasksStore } from "../helpers/useTasksStore";
import { useBirthdaysStore } from "../helpers/useBirthdaysStore";
import { holidaysOf } from "../helpers/holidays";
import { dateUtils } from "../helpers/dateUtils";
import { updateIosWidget } from "../helpers/iosWidgetData";
import { useThemeMode } from "../helpers/themeMode";
import { useCountry } from "../helpers/country";
import { listenReminderTaps, scheduleYearEndReminders } from "../helpers/yearEndReminders";

const Launch = registerPlugin<{ takeRoute(): Promise<{ route?: string | null }> }>("FlootWidgets");

// Mantém o widget de calendário em dia e abre a tela pedida por um toque no widget.
export function WidgetSync() {
  const { tasks, reflowFloating, colorOf } = useTasksStore();
  // O widget segue sempre o tema do app: claro, escuro ou igual ao celular.
  const { mode } = useThemeMode();
  const widgetTheme = mode === "auto" ? "auto" : mode === "dark" ? "escuro" : "claro";
  const { birthdays } = useBirthdaysStore();
  const { country } = useCountry();
  const navigate = useNavigate();

  // Tarefas sem dia que ficaram para trás são reencaixadas ao abrir o app (e a cada hora, se ele ficar aberto).
  useEffect(() => {
    reflowFloating();
    const id = window.setInterval(reflowFloating, 60 * 60 * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lembretes da Figa nos 5 dias antes da virada do ano (só no celular); tocar abre os Bingos.
  useEffect(() => {
    scheduleYearEndReminders();
    return listenReminderTaps((route) => navigate(route));
  }, [navigate]);

  // Toque em um dia ou no "+" do widget: o app abre direto no calendário.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const check = () => {
      Launch.takeRoute()
        .then((r) => {
          if (r.route) navigate(r.route);
        })
        .catch(() => undefined);
    };
    check();
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("resume", check);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("resume", check);
    };
  }, [navigate]);

  useEffect(() => {
    const today = dateUtils.today();
    const from = dateUtils.addDays(today.slice(0, 8) + "01", -7);
    const to = dateUtils.addDays(today, 70);
    const year = Number(today.slice(0, 4));

    const presencialDates = Array.from(
      new Set(tasks.filter((x) => x.presencial && !x.done && x.date >= from && x.date <= to).map((x) => x.date))
    );
    const holidays = [...holidaysOf(year, country), ...holidaysOf(year + 1, country)].map((h) => h.date);
    const events = tasks
      .filter((x) => x.date === today && !x.done)
      .sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99"))
      .slice(0, 6)
      .map((x) => ({
        time: x.startTime ?? "",
        title: x.title,
        color: colorOf(x.category),
        presencial: !!x.presencial,
      }));

    // Lista do mês para o widget "Calendário e eventos do mês": tarefas não feitas, aniversários e feriados.
    const ym = today.slice(0, 7);
    const monthItems = [
      ...tasks
        .filter((x) => x.date.startsWith(ym) && !x.done)
        .map((x) => ({
          date: x.date,
          time: x.startTime ?? "",
          text: `${x.emoji || kindOf(x.kind).emoji} ${x.title}`,
          color: colorOf(x.category),
        })),
      ...birthdays
        .filter((b) => b.date.slice(0, 2) === ym.slice(5))
        .map((b) => ({ date: `${ym}-${b.date.slice(3)}`, time: "", text: `🎂 ${b.name}`, color: "#F2C230" })),
      ...holidaysOf(year, country)
        .filter((h) => h.date.startsWith(ym))
        .map((h) => ({ date: h.date, time: "", text: `🎉 ${h.name}`, color: "#C8211B" })),
    ]
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || "99").localeCompare(b.time || "99"))
      .slice(0, 120)
      .map((x) => ({ ...x, today: x.date === today, past: x.date < today }));

    updateIosWidget(
      "calendario",
      { date: today, theme: widgetTheme, presencialDates, holidays, birthdays: birthdays.map((b) => b.date), events, monthItems },
      "calendario"
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, birthdays, widgetTheme, country]);

  return null;
}
