import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, UIEvent } from "react";
import { Helmet } from "react-helmet";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin, Undo2, Wand2, X } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { TopBar } from "../components/TopBar";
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

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthsShort = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MAX_CARDS = 3;

// Mês como número contínuo (ano * 12 + mês) para somar e comparar fácil.
const monthKey = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
const keyToYM = (k: number) => ({ year: Math.floor(k / 12), month: k % 12 });

// Semanas completas (domingo a sábado) do primeiro dia do mês `fromKey` até o último dia do mês `toKey`.
function weeksBetween(fromKey: number, toKey: number): string[][] {
  const a = keyToYM(fromKey);
  const z = keyToYM(toKey);
  const first = dateUtils.toISO(new Date(a.year, a.month, 1));
  const last = dateUtils.toISO(new Date(z.year, z.month + 1, 0));
  let d = dateUtils.addDays(first, -dateUtils.fromISO(first).getDay());
  const weeks: string[][] = [];
  while (d <= last) {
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
  const { battery } = useBattery();
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);
  const b = useBirthdaysStore();
  useCountry(); // redesenha os feriados se o país mudar
  const { filter, setFilter } = useCategoryFilter(t.categories);

  const today = dateUtils.today();
  const todayKey = monthKey(today);
  const [editing, setEditing] = useState(false);

  // Calendário contínuo: dá para rolar para baixo e para cima (carrega mais meses) e usar as setas.
  const [range, setRange] = useState({ from: todayKey - 2, to: todayKey + 4 });
  const [shown, setShown] = useState(todayKey);
  const weeks = useMemo(() => weeksBetween(range.from, range.to), [range]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const pendingJump = useRef<string | null>(null); // semana para onde rolar depois de carregar mais meses
  const keepOffset = useRef<number | null>(null); // altura antes de carregar meses em cima (para a tela não pular)

  const weekStartOf = (iso: string) => dateUtils.addDays(iso, -dateUtils.fromISO(iso).getDay());

  /** Rola até a semana que começa em `weekStart`, logo abaixo dos dias da semana fixos. */
  const scrollToWeek = useCallback((weekStart: string, smooth: boolean) => {
    const box = scrollRef.current;
    const row = rowRefs.current.get(weekStart);
    const head = headRef.current;
    if (!box || !row || !head) return false;
    const delta = row.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
    box.scrollTo({ top: box.scrollTop + delta, behavior: smooth ? "smooth" : "auto" });
    return true;
  }, []);

  const goToMonth = (k: number) => {
    const { year, month } = keyToYM(k);
    const target = weekStartOf(dateUtils.toISO(new Date(year, month, 1)));
    setShown(k);
    if (k < range.from || k > range.to) {
      pendingJump.current = target;
      if (k < range.from) keepOffset.current = null;
      setRange((r) => ({ from: Math.min(r.from, k - 1), to: Math.max(r.to, k + 1) }));
      return;
    }
    scrollToWeek(target, false);
  };

  // Abre já na semana de hoje.
  useLayoutEffect(() => {
    scrollToWeek(weekStartOf(today), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Depois de carregar mais meses: mantém a posição (meses em cima) ou rola até o mês pedido pelas setas.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    if (keepOffset.current !== null) {
      box.scrollTop += box.scrollHeight - keepOffset.current;
      keepOffset.current = null;
    }
    if (pendingJump.current) {
      const target = pendingJump.current;
      pendingJump.current = null;
      scrollToWeek(target, false);
    }
  }, [weeks, scrollToWeek]);

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const box = e.currentTarget;
    const head = headRef.current;
    if (!head) return;
    // Mês mostrado no topo: o da primeira semana visível (pelo último dia dela).
    const limit = head.getBoundingClientRect().bottom + 8;
    for (const w of weeks) {
      const row = rowRefs.current.get(w[0]);
      if (row && row.getBoundingClientRect().bottom > limit) {
        const k = monthKey(w[6]);
        if (k !== shown) setShown(k);
        break;
      }
    }
    // Perto do fim ou do começo: carrega mais meses.
    if (box.scrollTop + box.clientHeight > box.scrollHeight - 600) setRange((r) => ({ ...r, to: r.to + 2 }));
    else if (box.scrollTop < 300 && keepOffset.current === null && pendingJump.current === null) {
      keepOffset.current = box.scrollHeight;
      setRange((r) => ({ ...r, from: r.from - 2 }));
    }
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
  const shownYM = keyToYM(shown);

  return (
    <>
      <Helmet>
        <title>Control Tasks</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Helmet>
      <div className={styles.app}>
        <div className={styles.top}>
          <TopBar variant="full" />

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
                {dateUtils.formatHours(used)} de {dateUtils.formatHours(capacity)} hoje, com {battery}% de bateria.
              </p>
              {editing && (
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
              )}
              {(overloaded || movedCount > 0) && (
                <div className={styles.summaryActions}>
                  {overloaded && (
                    <button type="button" className={styles.actionBtn} onClick={() => t.rearrangeDay(today, capacity, wh.hours)}>
                      <Wand2 size={14} /> Remanejar
                    </button>
                  )}
                  {movedCount > 0 && (
                    <button type="button" className={styles.actionGhost} onClick={() => t.undoMove()}>
                      <Undo2 size={14} /> Desfazer ({movedCount})
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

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
        </div>

        {/* Só o calendário rola; o topo e o resumo ficam parados, como na referência. */}
        <div className={styles.scroller} ref={scrollRef} onScroll={onScroll}>
        {/* Cabeçalho fixo: dias da semana e mês com setas */}
        <div className={styles.stickyHead} ref={headRef}>
          <div className={styles.monthBar}>
            <button type="button" className={styles.arrow} aria-label="Mês anterior" onClick={() => goToMonth(shown - 1)}>
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className={styles.monthPill}
              onClick={() => goToMonth(todayKey)}
              title="Voltar para o mês atual"
            >
              {dateUtils.monthTitle(shownYM.year, shownYM.month)}
            </button>
            <button type="button" className={styles.arrow} aria-label="Próximo mês" onClick={() => goToMonth(shown + 1)}>
              <ChevronRight size={18} />
            </button>
          </div>
          <div className={styles.weekHead}>
            {weekdays.map((w, i) => (
              <span key={w} className={i === 0 ? styles.sunday : undefined}>{w}</span>
            ))}
          </div>
        </div>

        {/* Semanas, uma embaixo da outra, atravessando os meses */}
        <div className={styles.calendar}>
          {weeks.map((week) => (
            <div
              key={week[0]}
              className={styles.week}
              ref={(el) => {
                if (el) rowRefs.current.set(week[0], el);
                else rowRefs.current.delete(week[0]);
              }}
            >
              {week.map((iso, i) => {
                const list = tasksOn(iso);
                const hours = hoursOn(iso);
                const over = hours > limitOn(iso);
                const isToday = iso === today;
                const dayNum = Number(iso.slice(8));
                return (
                  <div key={iso} className={`${styles.day} ${monthKey(iso) % 2 ? styles.dayAlt : ""}`}>
                    <button
                      type="button"
                      className={styles.dayHead}
                      onClick={() => navigate(`/calendario?dia=${iso}`)}
                      aria-label={`Abrir ${dateUtils.longDate(iso)}`}
                    >
                      <span className={`${styles.dayNum} ${isToday ? styles.dayToday : ""} ${i === 0 && !isToday ? styles.sunday : ""}`}>
                        {hasBirthday(iso) && <span className={styles.hat} aria-label="aniversário">🥳</span>}
                        {dayNum === 1 && !isToday && <span className={styles.monthTag}>{monthsShort[Number(iso.slice(5, 7)) - 1]}&nbsp;</span>}
                        {dayNum}
                        {holidayOn(iso) && <span className={styles.holiday}>*</span>}
                      </span>
                      {hours > 0 && (
                        <span className={`${styles.load} ${over ? styles.loadPillOver : isToday ? styles.loadPillOk : ""}`}>
                          {dateUtils.formatHours(hours)}
                        </span>
                      )}
                    </button>
                    <div className={styles.cards}>
                      {list.slice(0, MAX_CARDS).map((x) => (
                        <button
                          key={x.id}
                          type="button"
                          className={`${styles.card} ${x.done ? styles.cardDone : ""} ${x.floating ? styles.cardFloating : ""}`}
                          style={{ "--cat": t.colorOf(x.category) } as CSSProperties}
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
                      ))}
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
      </div>

      <BottomNav active="hoje" />
    </>
  );
}
