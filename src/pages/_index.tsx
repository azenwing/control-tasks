import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, Battery, ChevronLeft, ChevronRight, MapPin, Trophy, Undo2, Wand2, X } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useWorkHours } from "../helpers/useWorkHours";
import { useBattery } from "../helpers/useBattery";
import { kindOf, useTasksStore } from "../helpers/useTasksStore";
import type { Task } from "../helpers/useTasksStore";
import { useCategoryFilter } from "../helpers/useCategoryFilter";
import { useBirthdaysStore } from "../helpers/useBirthdaysStore";
import { holidayOn } from "../helpers/holidays";
import { dateUtils } from "../helpers/dateUtils";
import { useCountry } from "../helpers/country";
import styles from "./_index.module.css";

const batteryPresets = [20, 40, 60, 80, 100];
const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MAX_CARDS = 3;

// Semanas completas do mês (com os dias vizinhos para fechar a primeira e a última semana).
function monthWeeks(year: number, month0: number): string[][] {
  const first = dateUtils.toISO(new Date(year, month0, 1));
  const last = dateUtils.toISO(new Date(year, month0 + 1, 0));
  let d = dateUtils.addDays(first, -dateUtils.fromISO(first).getDay());
  const end = dateUtils.addDays(last, 6 - dateUtils.fromISO(last).getDay());
  const weeks: string[][] = [];
  while (d <= end) {
    const w: string[] = [];
    for (let i = 0; i < 7; i++) {
      w.push(d);
      d = dateUtils.addDays(d, 1);
    }
    weeks.push(w);
  }
  return weeks;
}

const byTime = (a: Task, b: Task) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99");

export default function HomePage() {
  const navigate = useNavigate();
  const { battery, setBattery } = useBattery();
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);
  const b = useBirthdaysStore();
  useCountry(); // redesenha os feriados se o país mudar
  const { filter, setFilter } = useCategoryFilter(t.categories);

  const today = dateUtils.today();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [editing, setEditing] = useState(false);
  const todayRef = useRef<HTMLDivElement | null>(null);

  const weeks = useMemo(() => monthWeeks(year, month), [year, month]);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();

  // Abre o mês atual já na semana de hoje.
  useEffect(() => {
    if (isCurrentMonth) todayRef.current?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  // Carga de hoje: considera todas as categorias (o filtro só muda o que aparece na grade).
  const todays = t.tasks.filter((x) => x.date === today);
  const capacity = (wh.hours * battery) / 100;
  const used = todays.filter((x) => !x.done).reduce((sum, x) => sum + x.durationMin / 60, 0);
  const overloaded = used > capacity;
  const movedCount = Object.keys(t.lastMove).length;
  const weather =
    used === 0
      ? { icon: "☀️", title: "Dia livre" }
      : overloaded
        ? { icon: "🌧️", title: "Dia carregado" }
        : used > capacity * 0.75
          ? { icon: "⛅", title: "Dia cheio, mas cabe" }
          : { icon: "☀️", title: "Dia tranquilo" };
  const perCategory = t.categories
    .map((c) => ({
      c,
      usedC: todays.filter((x) => !x.done && x.category === c).reduce((s, x) => s + x.durationMin / 60, 0),
      capC: (wh.hoursFor(c) * battery) / 100,
    }))
    .filter((r) => r.usedC > 0 || r.capC > 0);

  const visible = filter ? t.tasks.filter((x) => x.category === filter) : t.tasks;
  const tasksOn = (iso: string) => {
    const day = visible.filter((x) => x.date === iso);
    return [...day.filter((x) => !x.done).sort(byTime), ...day.filter((x) => x.done).sort(byTime)];
  };
  const hoursOn = (iso: string) => visible.filter((x) => x.date === iso && !x.done).reduce((s, x) => s + x.durationMin / 60, 0);
  const limitOn = (iso: string) => {
    const base = filter ? wh.hoursFor(filter) : wh.hours;
    return iso === today ? (base * battery) / 100 : base;
  };
  const hasBirthday = (iso: string) => b.birthdays.some((x) => x.date === iso.slice(5));

  return (
    <>
      <Helmet>
        <title>Control Tasks</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Helmet>
      <div className={styles.app}>
        {/* Barra superior: menu, bateria no centro, horas úteis e bingos à direita */}
        <header className={styles.topBar}>
          <SideMenu />
          <button type="button" className={styles.batteryPill} onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
            <span className={styles.batteryValue}>
              <Battery size={18} /> {battery}%
            </span>
            <span className={styles.batteryLabel}>bateria de hoje</span>
          </button>
          <div className={styles.topRight}>
            <Link to="/horas-uteis" className={styles.roundBtn} aria-label="Horas úteis por categoria">
              <BarChart3 size={20} />
            </Link>
            <Link to="/objetivos" className={styles.roundBtn} aria-label="Meus bingos e objetivos">
              <Trophy size={20} />
            </Link>
          </div>
        </header>

        {/* Resumo do dia: carga, bateria e remanejar */}
        <section className={`${styles.summary} ${overloaded ? styles.summaryOver : ""}`}>
          <span className={styles.weatherIcon} aria-hidden>{weather.icon}</span>
          <div className={styles.summaryText}>
            <div className={styles.summaryHead}>
              <strong className={styles.summaryTitle}>{weather.title}</strong>
              <button type="button" className={styles.editBtn} onClick={() => setEditing((v) => !v)}>
                {editing ? "Fechar" : "Editar"}
              </button>
            </div>
            <p className={styles.summaryLine}>
              {dateUtils.formatHours(used)} planejadas de {dateUtils.formatHours(capacity)} que cabem hoje com {battery}% de bateria.
            </p>
            {editing && (
              <div className={styles.editor}>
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
              </div>
            )}
            {(overloaded || movedCount > 0) && (
              <div className={styles.summaryActions}>
                {overloaded && (
                  <button type="button" className={styles.actionBtn} onClick={() => t.rearrangeDay(today, capacity, wh.hours)}>
                    <Wand2 size={15} /> Remanejar
                  </button>
                )}
                {movedCount > 0 && (
                  <button type="button" className={styles.actionGhost} onClick={() => t.undoMove()}>
                    <Undo2 size={15} /> Desfazer ({movedCount})
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Mês e filtro por categoria */}
        <div className={styles.monthBar}>
          <button type="button" className={styles.roundBtn} aria-label="Mês anterior" onClick={() => shiftMonth(-1)}>
            <ChevronLeft size={18} />
          </button>
          <span className={styles.monthPill}>{dateUtils.monthTitle(year, month)}</span>
          <button type="button" className={styles.roundBtn} aria-label="Próximo mês" onClick={() => shiftMonth(1)}>
            <ChevronRight size={18} />
          </button>
        </div>

        <div className={styles.filters} role="toolbar" aria-label="Filtrar por categoria">
          <button type="button" className={`${styles.filter} ${!filter ? styles.filterOn : ""}`} onClick={() => setFilter(null)}>
            Todas
          </button>
          {t.categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`${styles.filter} ${filter === c ? styles.filterOn : ""}`}
              onClick={() => setFilter(filter === c ? null : c)}
            >
              <span className={styles.dot} style={{ background: t.colorOf(c) }} /> {c}
            </button>
          ))}
        </div>
        {filter && (
          <p className={styles.filterNote}>
            Mostrando só <strong>{filter}</strong>.
            <button type="button" className={styles.clearFilter} onClick={() => setFilter(null)}>
              <X size={13} /> mostrar todas
            </button>
          </p>
        )}

        {/* Grade do mês em semanas */}
        <div className={styles.calendar}>
          <div className={styles.weekHead}>
            {weekdays.map((w, i) => (
              <span key={w} className={i === 0 ? styles.sunday : undefined}>{w}</span>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={week[0]} className={styles.week}>
              {week.map((iso, i) => {
                const inMonth = Number(iso.slice(5, 7)) - 1 === month;
                const list = tasksOn(iso);
                const hours = hoursOn(iso);
                const over = hours > limitOn(iso);
                const isToday = iso === today;
                return (
                  <div key={iso} ref={isToday ? todayRef : undefined} className={`${styles.day} ${inMonth ? "" : styles.dayOut}`}>
                    <button
                      type="button"
                      className={styles.dayHead}
                      onClick={() => navigate(`/calendario?dia=${iso}`)}
                      aria-label={`Abrir ${dateUtils.longDate(iso)}`}
                    >
                      <span className={`${styles.dayNum} ${isToday ? styles.dayToday : ""} ${i === 0 && !isToday ? styles.sunday : ""}`}>
                        {hasBirthday(iso) && <span className={styles.hat} aria-label="aniversário">🥳</span>}
                        {Number(iso.slice(8))}
                        {holidayOn(iso) && <span className={styles.holiday}>*</span>}
                      </span>
                      {hours > 0 && (
                        <span className={`${styles.load} ${over ? styles.loadPillOver : isToday ? styles.loadPillOk : ""}`}>
                          {dateUtils.formatHours(hours)}
                        </span>
                      )}
                    </button>
                    <div className={styles.cards}>
                      {list.slice(0, MAX_CARDS).map((x) => {
                        const color = t.colorOf(x.category);
                        return (
                          <button
                            key={x.id}
                            type="button"
                            className={`${styles.card} ${x.done ? styles.cardDone : ""} ${x.floating ? styles.cardFloating : ""}`}
                            style={{ "--cat": color } as CSSProperties}
                            onClick={() => navigate(`/tarefa?id=${x.id}`)}
                            title={x.title}
                          >
                            {!x.done && (
                              <span className={styles.cardIcon}>
                                {x.emoji || kindOf(x.kind).emoji}
                                {x.presencial && <MapPin size={10} className={styles.pin} />}
                              </span>
                            )}
                            <span className={styles.cardTitle}>{x.title}</span>
                            {!x.done && x.startTime && <span className={styles.cardTime}>{x.startTime}</span>}
                          </button>
                        );
                      })}
                      {list.length > MAX_CARDS && (
                        <button type="button" className={styles.more} onClick={() => navigate(`/calendario?dia=${iso}`)}>
                          +{list.length - MAX_CARDS}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

      </div>

      <BottomNav active="hoje" />
    </>
  );
}
