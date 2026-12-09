import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { CalendarPlus, Check, MapPin, Shuffle, ChevronLeft, ChevronRight, Heart, Pencil, Plus, Repeat as RepeatIcon, Trash2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../components/Button";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useWorkHours } from "../helpers/useWorkHours";
import { useTasksStore } from "../helpers/useTasksStore";
import { kindOf } from "../helpers/useTasksStore";
import type { Task } from "../helpers/useTasksStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { dateUtils } from "../helpers/dateUtils";
import { googleCalendarLink, openExternal } from "../helpers/googleCalendarLink";
import { holidayOn } from "../helpers/holidays";
import { useBirthdaysStore } from "../helpers/useBirthdaysStore";
import { useCategoryFilter } from "../helpers/useCategoryFilter";
import styles from "./calendario.module.css";

const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
const durationLabel = (m: number) => (m < 60 ? `${m}min` : dateUtils.formatHours(m / 60));
export default function CalendarioPage() {
  const t = useTasksStore();
  const { hours: DAY_HOURS } = useWorkHours(t.categories);
  const g = useGoalsStore();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(dateUtils.today());
  const [params, setParams] = useSearchParams();
  const b = useBirthdaysStore();
  const birthdaysOn = (iso: string) => b.birthdays.filter((x) => x.date === iso.slice(5));
  const { filter, setFilter } = useCategoryFilter(t.categories);
  const colorOf = t.colorOf;
  const cells = useMemo(() => dateUtils.monthMatrix(year, month), [year, month]);
  const today = dateUtils.today();

  const visible = t.tasks.filter((x) => filter === null || x.category === filter);
  const dayTasks = visible
    .filter((x) => x.date === selected)
    .sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99"));
  const dayHours = dayTasks.filter((x) => !x.done).reduce((sum, x) => sum + x.durationMin / 60, 0);

  const goalOptions = g.goals.map((goal) => {
    const period = g.periods.find((p) => p.id === goal.periodId);
    return { id: goal.id, label: `${period ? period.name + " · " : ""}${goal.title}` };
  });
  const goalLabel = (id: string | null) => goalOptions.find((o) => o.id === id)?.label ?? "Sem objetivo";

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  // Nova tarefa e edição abrem a tela cheia /tarefa.
  const navigate = useNavigate();
  const startNew = () =>
    navigate(`/tarefa?dia=${selected}${filter ? `&cat=${encodeURIComponent(filter)}` : ""}`);
  const startEdit = (x: Task) => navigate(`/tarefa?id=${x.id}`);

  // Vindo do widget: ?dia=AAAA-MM-DD abre aquele dia; ?novo=1 abre a tela de nova tarefa.
  useEffect(() => {
    const dia = params.get("dia");
    const novo = params.get("novo");
    if (!dia && !novo) return;
    if (dia && /^\d{4}-\d{2}-\d{2}$/.test(dia)) {
      setSelected(dia);
      setYear(Number(dia.slice(0, 4)));
      setMonth(Number(dia.slice(5, 7)) - 1);
    }
    if (novo) {
      navigate(`/tarefa?dia=${dia ?? dateUtils.today()}`);
      return;
    }
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);



  return (
    <>
      <Helmet>
        <title>Calendário · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Tarefas com data e hora</p>
            <h1 className={styles.title}>Calendário</h1>
          </div>
          <SideMenu />
        </header>

        <div className={styles.row}>
          <button type="button" className={`${styles.pill} ${filter === null ? styles.pillActive : ""}`} onClick={() => setFilter(null)}>
            Todas
          </button>
          {t.categories.map((c) => (
            <button key={c} type="button" className={`${styles.pill} ${filter === c ? styles.pillActive : ""}`} onClick={() => setFilter(c)}>
              <span className={styles.dot} style={{ background: colorOf(c) }} /> {c}
            </button>
          ))}
        </div>

        <section className={styles.card}>
          <div className={styles.monthHead}>
            <button type="button" aria-label="Mês anterior" className={styles.iconBtn} onClick={() => shiftMonth(-1)}>
              <ChevronLeft size={20} />
            </button>
            <span className={styles.monthTitle}>{dateUtils.monthTitle(year, month)}</span>
            <button type="button" aria-label="Próximo mês" className={styles.iconBtn} onClick={() => shiftMonth(1)}>
              <ChevronRight size={20} />
            </button>
          </div>
          <div className={styles.week}>
            {weekdays.map((d, i) => (
              <span key={i} className={styles.weekday}>{d}</span>
            ))}
          </div>
          <div className={styles.days}>
            {cells.map((iso, i) => {
              if (!iso) return <span key={i} />;
              const cats = Array.from(new Set(visible.filter((x) => x.date === iso).map((x) => x.category))).slice(0, 3);
              return (
                <button
                  key={iso}
                  type="button"
                  className={`${styles.day} ${iso === selected ? styles.daySel : ""} ${iso === today ? styles.dayToday : ""}`}
                  onClick={() => setSelected(iso)}
                >
                  <span>
                    {birthdaysOn(iso).length > 0 && <span className={styles.hat}>🥳</span>}
                    {Number(iso.slice(8))}
                    {holidayOn(iso) && "*"}
                  </span>
                  <span className={styles.dots}>
                    {cats.map((c) => (
                      <span key={c} className={styles.dot} style={{ background: colorOf(c) }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.capital}>
              {dateUtils.longDate(selected)}
              {holidayOn(selected) && <span className={styles.dayNote}> · * {holidayOn(selected)}</span>}
              {birthdaysOn(selected).map((x) => (
                <span key={x.id} className={styles.dayNote}> · 🥳 {x.name}</span>
              ))}
            </span>
            <span className={dayHours > DAY_HOURS ? styles.over : styles.count}>{dateUtils.formatHours(dayHours)}</span>
          </div>
          {dayTasks.length === 0 && <p className={styles.hint}>Nada planejado para este dia.</p>}
          <ul className={styles.list}>
            {dayTasks.map((x) => (
              <li key={x.id} className={styles.task}>
                <button
                  type="button"
                  aria-label="Concluir"
                  className={`${styles.check} ${x.done ? styles.checkDone : ""}`}
                  onClick={() => t.toggleTask(x.id)}
                >
                  {x.done && <Check size={14} />}
                </button>
                <div className={styles.taskText} onClick={() => startEdit(x)} role="button">
                  <span className={x.done ? styles.titleDone : styles.taskTitle}>{x.emoji ? `${x.emoji} ` : ""}{x.title}</span>
                  <span className={styles.badges}>
                    <span className={styles.badge}>{kindOf(x.kind).emoji} {kindOf(x.kind).label}</span>
                    {x.presencial && <span className={`${styles.badge} ${styles.badgePresence}`}><MapPin size={11} /> Presencial</span>}
                    {x.floating && <span className={styles.badge}><Shuffle size={11} /> Sem dia fixo</span>}
                  </span>
                  <span className={styles.meta}>
                    <span className={styles.dot} style={{ background: colorOf(x.category) }} /> {x.category} · {goalLabel(x.goalId)}
                    {x.repeat && (
                      <>
                        {" · "}<RepeatIcon size={11} /> {dateUtils.repeatLabel(x.repeat.every, x.repeat.unit)}
                      </>
                    )}
                  </span>
                </div>
                <div className={styles.side}>
                  <span className={styles.time}>{x.startTime ?? "sem hora"}</span>
                  <span className={styles.meta}>{durationLabel(x.durationMin)}</span>
                  {x.mood === "quero" && <Heart size={13} className={styles.want} />}
                </div>
                <a
                  href={googleCalendarLink(x, goalLabel(x.goalId))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={openExternal}
                  aria-label="Adicionar ao Google Agenda"
                  title="Adicionar ao Google Agenda"
                  className={styles.iconBtn}
                >
                  <CalendarPlus size={15} />
                </a>
                <button type="button" aria-label="Editar" className={styles.iconBtn} onClick={() => startEdit(x)}>
                  <Pencil size={15} />
                </button>
                <button type="button" aria-label="Excluir" className={styles.iconBtn} onClick={() => t.removeTask(x.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>

          <Button onClick={startNew}>
            <Plus size={16} /> Nova tarefa neste dia
          </Button>
        </section>
      </div>
      <BottomNav active="calendario" />
    </>
  );
}
