import { useEffect } from "react";
import { useTasksStore } from "../helpers/useTasksStore";
import { useBattery } from "../helpers/useBattery";
import { useWorkHours } from "../helpers/useWorkHours";
import { dateUtils } from "../helpers/dateUtils";
import { updateIosWidget } from "../helpers/iosWidgetData";

// Mantém os widgets da tela inicial em dia com as tarefas, a bateria e as horas úteis.
export function WidgetSync() {
  const { tasks, reflowFloating } = useTasksStore();

  // Tarefas sem dia que ficaram para trás são reencaixadas ao abrir o app (e a cada hora, se ele ficar aberto).
  useEffect(() => {
    reflowFloating();
    const id = window.setInterval(reflowFloating, 60 * 60 * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { battery } = useBattery();
  const { hours } = useWorkHours();

  useEffect(() => {
    const today = dateUtils.today();
    const todays = tasks
      .filter((x) => x.date === today)
      .sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99"));
    const pending = todays.filter((x) => !x.done);
    const doneCount = todays.length - pending.length;
    const d = dateUtils.fromISO(today);
    const dateLabel = d.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");

    updateIosWidget(
      "tarefasHoje",
      {
        date: today,
        dateLabel,
        pending: pending.length,
        doneCount,
        progress: todays.length === 0 ? 0 : doneCount / todays.length,
        next: pending[0] ? `${pending[0].emoji ? `${pending[0].emoji} ` : ""}${pending[0].title}` : "Tudo feito por hoje",
        tasks: pending.slice(0, 6).map((x) => ({
          id: x.id,
          title: `${x.emoji ? `${x.emoji} ` : ""}${x.title}`,
          meta: x.category,
          time: x.startTime ?? dateUtils.formatHours(x.durationMin / 60),
        })),
      },
      "tarefasHoje"
    );

    const capacity = (hours * battery) / 100;
    const used = pending.reduce((s, x) => s + x.durationMin / 60, 0);
    const overloaded = used > capacity;
    updateIosWidget(
      "cargaDia",
      {
        date: today,
        battery: `${battery}%`,
        used: dateUtils.formatHours(used),
        capacity: dateUtils.formatHours(capacity),
        ratio: capacity === 0 ? 1 : Math.min(1, used / capacity),
        overloaded,
        status: overloaded
          ? `Passou ${dateUtils.formatHours(used - capacity)}: dá pra remanejar`
          : `Ainda cabe ${dateUtils.formatHours(capacity - used)} hoje`,
      },
      "cargaDia"
    );
  }, [tasks, battery, hours]);

  return null;
}

