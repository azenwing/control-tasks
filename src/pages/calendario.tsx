import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Helmet } from "react-helmet";
import {
  BarChart3,
  Battery,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Lock,
  MapPin,
  Plus,
  Repeat as RepeatIcon,
  Shuffle,
  Trash2,
  Trophy,
  UserRound,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { confirmAction } from "../components/ConfirmDialog";
import { useWorkHours } from "../helpers/useWorkHours";
import { kindOf, useTasksStore } from "../helpers/useTasksStore";
import type { Task } from "../helpers/useTasksStore";
import { useBattery } from "../helpers/useBattery";
import { dateUtils } from "../helpers/dateUtils";
import { holidayOn } from "../helpers/holidays";
import { useBirthdaysStore } from "../helpers/useBirthdaysStore";
import { useCategoryFilter } from "../helpers/useCategoryFilter";
import { useCountry } from "../helpers/country";
import { useBackClose } from "../helpers/backButton";
import { showLocked } from "../helpers/locked";
import { tx } from "../i18n";
import styles from "./calendario.module.css";

const batteryPresets = [20, 40, 60, 80, 100];
const durationLabel = (m: number) => (m < 60 ? `${m}min` : dateUtils.formatHours(m / 60));
const byTime = (a: Task, b: Task) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99");
const validDay = (d: string | null) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null);

// Tela Dia: as tarefas de um dia em cartões. Abre sempre em hoje (ou no dia tocado no Início/widget).
export default function CalendarioPage() {
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);
  const { battery, setBattery } = useBattery();
  const b = useBirthdaysStore();
  useCountry(); // redesenha os feriados se o país mudar
  const { filter, setFilter } = useCategoryFilter(t.categories);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const today = dateUtils.today();
  // O dia fica no endereço (?dia=AAAA-MM-DD): ao voltar de uma tarefa, a tela reabre no mesmo dia.
  const selected = validDay(params.get("dia")) ?? today;
  const setSelected = (d: string) => setParams({ dia: d }, { replace: true });
  const [batteryOpen, setBatteryOpen] = useState(false);
  useBackClose(batteryOpen, () => setBatteryOpen(false));

  // ?novo=1 (botão + do widget) abre a tela de nova tarefa.
  useEffect(() => {
    if (params.get("novo")) navigate(`/tarefa?dia=${selected}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const visible = t.tasks.filter((x) => x.date === selected && (filter === null || x.category === filter));
  const pending = visible.filter((x) => !x.done).sort(byTime);
  const done = visible.filter((x) => x.done).sort(byTime);
  const dayHours = pending.reduce((sum, x) => sum + x.durationMin / 60, 0);
  const limit = (filter ? wh.hoursFor(filter) : wh.hours) * (selected === today ? battery / 100 : 1);
  const holiday = holidayOn(selected);
  const birthdays = b.birthdays.filter((x) => x.date === selected.slice(5));

  const startNew = () => navigate(`/tarefa?dia=${selected}${filter ? `&cat=${encodeURIComponent(filter)}` : ""}`);

  const remove = async (x: Task) => {
    const ok = await confirmAction({ title: tx("day.deleteTitle", { title: x.title }), message: tx("day.deleteText") });
    if (ok) t.removeTask(x.id);
  };

  const card = (x: Task) => {
    const color = t.colorOf(x.category);
    const kind = kindOf(x.kind);
    return (
      <li key={x.id} className={`${styles.quest} ${x.done ? styles.questDone : ""}`} style={{ "--cat": color } as CSSProperties}>
        <button
          type="button"
          className={styles.questIcon}
          onClick={() => t.toggleTask(x.id)}
          aria-label={x.done ? tx("day.markUndone") : tx("day.markDone")}
        >
          {x.done ? <Check size={22} strokeWidth={3} /> : <span>{x.emoji || kind.emoji}</span>}
        </button>
        <button type="button" className={styles.questBody} onClick={() => navigate(`/tarefa?id=${x.id}`)}>
          <span className={styles.questTitle}>{x.title}</span>
          <span className={styles.questDuration}>{durationLabel(x.durationMin)}</span>
          <span className={styles.questMeta}>
            <span className={styles.questTime}>{x.startTime ?? tx("day.noTime")}</span>
            {x.presencial && <MapPin size={13} aria-label="Presencial" />}
            {x.floating && <Shuffle size={13} aria-label="Sem dia fixo" />}
            {x.repeat && <RepeatIcon size={13} aria-label={dateUtils.repeatLabel(x.repeat.every, x.repeat.unit)} />}
            <span className={styles.questCat}>{x.category}</span>
          </span>
        </button>
        <div className={styles.questSide}>
          <button type="button" className={styles.questTrash} onClick={() => remove(x)} aria-label={tx("day.delete")}>
            <Trash2 size={16} />
          </button>
          <span className={styles.kindBadge}>
            {kind.emoji} {kind.label}
          </span>
        </div>
      </li>
    );
  };

  return (
    <>
      <Helmet>
        <title>Dia · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        {/* Barra superior: menu | bateria | moedas | horas úteis | bingos | perfil */}
        <header className={styles.topBar}>
          <SideMenu />
          <button
            type="button"
            className={styles.battery}
            onClick={() => setBatteryOpen((v) => !v)}
            aria-expanded={batteryOpen}
            aria-label={tx("top.battery", { n: battery })}
          >
            <Battery size={18} /> {battery}%
          </button>
          <span className={styles.topSpacer} />
          <button type="button" className={`${styles.roundBtn} ${styles.locked}`} onClick={() => showLocked("Moedas")} aria-label={tx("top.coins")}>
            <Coins size={19} />
            <Lock size={10} className={styles.lockBadge} />
          </button>
          <Link to="/horas-uteis" className={styles.roundBtn} aria-label={tx("top.hours")}>
            <BarChart3 size={19} />
          </Link>
          <Link to="/objetivos" className={styles.roundBtn} aria-label={tx("top.goals")}>
            <Trophy size={19} />
          </Link>
          <button type="button" className={`${styles.roundBtn} ${styles.locked}`} onClick={() => showLocked("Perfil")} aria-label={tx("top.profile")}>
            <UserRound size={19} />
            <Lock size={10} className={styles.lockBadge} />
          </button>
        </header>

        {batteryOpen && (
          <div className={styles.presets}>
            {batteryPresets.map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.preset} ${battery === p ? styles.presetOn : ""}`}
                onClick={() => {
                  setBattery(p);
                  setBatteryOpen(false);
                }}
              >
                {p}%
              </button>
            ))}
          </div>
        )}

        {/* Dia mostrado, com setas para o anterior e o próximo */}
        <section className={styles.dayHead}>
          <button type="button" className={styles.arrow} onClick={() => setSelected(dateUtils.addDays(selected, -1))} aria-label={tx("day.prev")}>
            <ChevronLeft size={20} />
          </button>
          <div className={styles.dayTitleBox}>
            <h1 className={styles.dayTitle}>{selected === today ? tx("day.today") : dateUtils.longDate(selected)}</h1>
            <p className={styles.daySub}>
              {selected === today ? dateUtils.longDate(selected) : ""}
              {holiday ? `${selected === today ? " · " : ""}* ${holiday}` : ""}
              {birthdays.map((x) => ` · 🥳 ${x.name}`).join("")}
            </p>
          </div>
          <button type="button" className={styles.arrow} onClick={() => setSelected(dateUtils.addDays(selected, 1))} aria-label={tx("day.next")}>
            <ChevronRight size={20} />
          </button>
        </section>
        <div className={styles.loadRow}>
          <span className={dayHours > limit ? styles.loadOver : styles.load}>
            {dateUtils.formatHours(dayHours)} de {dateUtils.formatHours(limit)}
          </span>
          {selected !== today && (
            <button type="button" className={styles.todayBtn} onClick={() => setSelected(today)}>
              {tx("day.backToToday")}
            </button>
          )}
        </div>

        <div className={styles.filters} role="toolbar" aria-label="Filtrar por categoria">
          <button type="button" className={`${styles.pill} ${filter === null ? styles.pillActive : ""}`} onClick={() => setFilter(null)}>
            {tx("day.all")}
          </button>
          {t.categories.map((c) => (
            <button key={c} type="button" className={`${styles.pill} ${filter === c ? styles.pillActive : ""}`} onClick={() => setFilter(filter === c ? null : c)}>
              <span className={styles.dot} style={{ background: t.colorOf(c) }} /> {c}
            </button>
          ))}
        </div>

        {visible.length === 0 && <p className={styles.hint}>{tx("day.empty")}</p>}

        {pending.length > 0 && (
          <>
            <p className={styles.sep}><span>{tx("day.pending")}</span></p>
            <ul className={styles.list}>{pending.map(card)}</ul>
          </>
        )}
        {done.length > 0 && (
          <>
            <p className={styles.sep}><span>{tx("day.done")}</span></p>
            <ul className={styles.list}>{done.map(card)}</ul>
          </>
        )}

        <button type="button" className={styles.newBtn} onClick={startNew}>
          <Plus size={18} /> {tx("day.new")}
        </button>
      </div>
      <BottomNav active="calendario" />
    </>
  );
}
