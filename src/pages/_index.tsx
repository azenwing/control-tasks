import { useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Battery, CalendarDays, Check, Heart, MapPin, Shuffle, Wand2 } from "lucide-react";
import { Button } from "../components/Button";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { HomeHabits } from "../components/HomeHabits";
import { useWorkHours } from "../helpers/useWorkHours";
import { useBattery } from "../helpers/useBattery";
import { kindOf, useTasksStore } from "../helpers/useTasksStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./_index.module.css";

const batteryPresets = [20, 40, 60, 80, 100];

type Filter = { type: "cat" | "goal"; value: string } | null;

export default function HomePage() {
  const { battery, setBattery } = useBattery();
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);
  const WORK_HOURS = wh.hours;
  const g = useGoalsStore();
  const [filter, setFilter] = useState<Filter>(null);

  const today = dateUtils.today();
  const todays = t.tasks
    .filter((x) => x.date === today)
    .sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99"));
  const capacity = (WORK_HOURS * battery) / 100;
  const used = todays.filter((x) => !x.done).reduce((sum, x) => sum + x.durationMin / 60, 0);
  const pct = capacity === 0 ? 100 : Math.min(100, Math.round((used / capacity) * 100));
  const overloaded = used > capacity;
  const movedCount = Object.keys(t.lastMove).length;
  // Carga por categoria: horas da categoria x bateria do dia.
  const perCategory = t.categories
    .map((c) => {
      const usedC = todays.filter((x) => !x.done && x.category === c).reduce((sum, x) => sum + x.durationMin / 60, 0);
      const capC = (wh.hoursFor(c) * battery) / 100;
      return { c, usedC, capC };
    })
    .filter((r) => r.usedC > 0 || r.capC > 0);
  const goalTitle = (id: string | null) => g.goals.find((x) => x.id === id)?.title ?? "Sem objetivo";
  const usedGoals = g.goals.filter((goal) => todays.some((x) => x.goalId === goal.id));
  const usedCats = t.categories.filter((c) => todays.some((x) => x.category === c));
  const shown = todays.filter((x) =>
    !filter ? true : filter.type === "cat" ? x.category === filter.value : x.goalId === filter.value
  );
  const isOn = (type: "cat" | "goal", value: string) => filter?.type === type && filter.value === value;
  const toggle = (type: "cat" | "goal", value: string) => setFilter(isOn(type, value) ? null : { type, value });
  const dateLabel = dateUtils.longDate(today);

  return (
    <>
      <Helmet>
        <title>Control Tasks</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Helmet>
      <div className={styles.app}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{dateLabel}</p>
            <h1 className={styles.title}>Hoje</h1>
          </div>
          <SideMenu />
        </header>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <Battery size={18} />
            <span>Minha bateria hoje</span>
          </div>
          <span className={styles.bigNumber}>{battery}%</span>
          <div className={styles.presets}>
              {batteryPresets.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`${styles.preset} ${battery === p ? styles.presetActive : ""}`}
                  onClick={() => setBattery(p)}
                >
                  {p}%
                </button>
              ))}
          </div>
          <p className={styles.hint}>
            Com {battery}% de energia, hoje cabem cerca de {dateUtils.formatHours(capacity)} de {dateUtils.formatHours(WORK_HOURS)} úteis.
          </p>
          <Link to="/horas-uteis" className={styles.textLink}>Ajustar horas úteis por categoria</Link>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <CalendarDays size={18} />
            <span>Carga do dia</span>
            <span className={styles.spacer} />
            <span className={overloaded ? styles.loadOver : styles.loadOk}>
              {dateUtils.formatHours(used)} de {dateUtils.formatHours(capacity)}
            </span>
          </div>
          <div className={styles.bar}>
            <div className={`${styles.barFill} ${overloaded ? styles.barOver : ""}`} style={{ width: `${pct}%` }} />
          </div>
          <ul className={styles.catLoad}>
            {perCategory.map((r) => (
              <li key={r.c} className={styles.catLoadRow}>
                <span className={styles.dot} style={{ background: t.colorOf(r.c) }} />
                <span className={styles.catLoadName}>{r.c}</span>
                <span className={r.usedC > r.capC ? styles.loadOver : styles.catLoadVal}>
                  {dateUtils.formatHours(r.usedC)} de {dateUtils.formatHours(r.capC)}
                </span>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Button onClick={() => t.rearrangeDay(today, capacity, WORK_HOURS)} disabled={!overloaded}>
              <Wand2 size={16} /> Remanejar para outros dias
            </Button>
            {movedCount > 0 && (
              <Button variant="outline" onClick={() => t.undoMove()}>
                Desfazer
              </Button>
            )}
          </div>
          {movedCount > 0 && (
            <p className={styles.hint}>
              {movedCount} tarefa(s) foram para os próximos dias. Sem pressa, elas seguem seu plano.
            </p>
          )}
        </section>

        <section>
          <h2 className={styles.sectionTitle}>Metinhas de hoje</h2>
          {todays.length === 0 && <p className={styles.hint}>Nada planejado para hoje. Adicione tarefas pelo Calendário.</p>}
          {todays.length > 0 && (
            <div className={styles.filters}>
              <button type="button" className={`${styles.filter} ${!filter ? styles.filterOn : ""}`} onClick={() => setFilter(null)}>
                Todas
              </button>
              {usedCats.map((c) => (
                <button key={`c-${c}`} type="button" className={`${styles.filter} ${isOn("cat", c) ? styles.filterOn : ""}`} onClick={() => toggle("cat", c)}>
                  <span className={styles.dot} style={{ background: t.colorOf(c) }} /> {c}
                </button>
              ))}
              {usedGoals.map((goal) => (
                <button key={`g-${goal.id}`} type="button" className={`${styles.filter} ${isOn("goal", goal.id) ? styles.filterOn : ""}`} onClick={() => toggle("goal", goal.id)}>
                  {goal.emoji ? `${goal.emoji} ` : "🎯 "}{goal.title}
                </button>
              ))}
            </div>
          )}
          {todays.length > 0 && shown.length === 0 && <p className={styles.hint}>Nenhuma metinha de hoje com esse filtro.</p>}
          <ul className={styles.list}>
            {shown.map((x) => (
              <li key={x.id} className={styles.task}>
                <div className={styles.taskLeft}>
                  <button
                    type="button"
                    aria-label="Concluir"
                    className={`${styles.check} ${x.done ? styles.checkDone : ""}`}
                    onClick={() => t.toggleTask(x.id)}
                  >
                    {x.done && <Check size={14} />}
                  </button>
                  <div className={styles.taskMain}>
<span className={x.done ? styles.titleDone : styles.taskTitle}>{x.emoji ? `${x.emoji} ` : ""}{x.title}</span>
                    <span className={styles.taskMeta}>
                      {kindOf(x.kind).emoji} {x.category} · {goalTitle(x.goalId)}
                      {x.presencial && <> · <MapPin size={11} /> presencial</>}
                      {x.floating && <> · <Shuffle size={11} /> sem dia fixo</>}
                    </span>
                  </div>
                </div>
                <div className={styles.taskSide}>
                  <span className={styles.time}>{x.startTime ?? dateUtils.formatHours(x.durationMin / 60)}</span>
                  {x.fixed && <span className={styles.deadline}>fixa</span>}
                  {x.mood === "quero" && <Heart size={14} className={styles.want} />}
                  {x.mood === "nao" && <span className={styles.dontWant}>sem vontade</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <HomeHabits />
      </div>

      <BottomNav active="hoje" />
    </>
  );
}
