import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Grid3x3, Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useHabitsStore } from "../helpers/useHabitsStore";
import type { Habit, HabitMoment } from "../helpers/useHabitsStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { vidaPersonal } from "../helpers/vidaPersonal";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./habitos.module.css";

const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
const momentLabel: Record<HabitMoment, string> = { manha: "Manhã", dia: "Durante o dia", noite: "Noite" };
const momentOrder: HabitMoment[] = ["manha", "dia", "noite"];
const areaLabel: Record<string, string> = { facial: "Facial", corporal1: "Corporal 1", corporal2: "Corporal 2", geral: "Geral" };
const allDays = [0, 1, 2, 3, 4, 5, 6];

export default function HabitosPage() {
  const h = useHabitsStore();
  const g = useGoalsStore();
  const today = dateUtils.today();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [moment, setMoment] = useState<HabitMoment>("dia");
  const [days, setDays] = useState<number[]>(allDays);

  const dow = dateUtils.fromISO(today).getDay();
  const dueToday = h.habits.filter((x) => x.days.includes(dow));
  const doneToday = h.logs[today] ?? [];
  const cells = useMemo(() => dateUtils.monthMatrix(year, month), [year, month]);

  const period = g.periods.find((p) => p.id === g.activePeriodId) ?? g.periods[0] ?? null;
  const vida = period ? g.goals.find((x) => x.periodId === period.id && x.kind === "vida") ?? null : null;
  const calc = vida ? vidaPersonal.percent(g.items, vida.id, h.habits, h.logs, today) : null;

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  // Intensidade suave do dia: só marca o que foi feito, nunca o que ficou de fora.
  const dayFraction = (iso: string) => {
    const d = dateUtils.fromISO(iso).getDay();
    const due = h.habits.filter((x) => iso >= x.createdAt && x.days.includes(d));
    if (due.length === 0) return 0;
    const done = (h.logs[iso] ?? []).filter((id) => due.some((x) => x.id === id)).length;
    return done / due.length;
  };

  const toggleDay = (d: number) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));

  const save = () => {
    const t = title.trim();
    if (!t || days.length === 0) return;
    h.addHabit({ title: t, area: "geral", moment, days, productId: null, source: "manual" });
    setTitle("");
    setDays(allDays);
    setAdding(false);
  };

  const daysText = (x: Habit) => (x.days.length === 7 ? "todo dia" : x.days.map((d) => weekdays[d]).join(" "));

  return (
    <>
      <Helmet>
        <title>Hábitos · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Sem cobrança, no seu ritmo</p>
            <h1 className={styles.title}>Hábitos</h1>
          </div>
          <SideMenu />
        </header>

        <Link to="/habitos/skincare" className={styles.skinCta}>
          <Sparkles size={18} />
          <span>
            <strong>Skincare</strong>
            <small>Monte sua rotina de pele com um questionário</small>
          </span>
        </Link>

        {calc && (
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.iconText}><Grid3x3 size={18} /> Casa extra · Vida pessoal</span>
              <span className={styles.count}>{calc.pct}%</span>
            </div>
            <div className={styles.bar}><div className={styles.barFill} style={{ width: `${calc.pct}%` }} /></div>
            <p className={styles.hint}>
              Seus hábitos alimentam a casa do meio do bingo: {calc.habitDone} feitos nos últimos 30 dias,
              contando só os dias em que cada hábito estava planejado. Dias de descanso não pesam.
            </p>
          </section>
        )}

        <section className={styles.card}>
          <div className={styles.cardHead}><span>Hoje</span></div>
          {dueToday.length === 0 && (
            <p className={styles.hint}>Nenhum hábito planejado para hoje. Hoje pode ser um dia de descanso.</p>
          )}
          {momentOrder.map((m) => {
            const list = dueToday.filter((x) => x.moment === m);
            if (list.length === 0) return null;
            return (
              <div key={m} className={styles.group}>
                <p className={styles.label}>{momentLabel[m]}</p>
                <ul className={styles.list}>
                  {list.map((x) => (
                    <li key={x.id} className={styles.item}>
                      <button
                        type="button"
                        aria-label="Marcar como feito"
                        className={`${styles.check} ${doneToday.includes(x.id) ? styles.checkDone : ""}`}
                        onClick={() => h.toggleLog(today, x.id)}
                      >
                        {doneToday.includes(x.id) && <Check size={14} />}
                      </button>
                      <span className={doneToday.includes(x.id) ? styles.titleDone : styles.itemTitle}>{x.title}</span>
                      <span className={styles.meta}>{areaLabel[x.area]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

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
              const f = dayFraction(iso);
              return (
                <span
                  key={iso}
                  className={`${styles.day} ${iso === today ? styles.dayToday : ""}`}
                  style={f > 0 ? { background: `color-mix(in srgb, var(--accent) ${Math.round(20 + f * 80)}%, transparent)` } : undefined}
                >
                  {Number(iso.slice(8))}
                </span>
              );
            })}
          </div>
          <p className={styles.hint}>Os dias coloridos mostram o que você fez. Os outros ficam em branco, sem aviso.</p>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}><span>Meus hábitos</span></div>
          {h.habits.length === 0 && <p className={styles.hint}>Você ainda não tem hábitos. Crie um abaixo ou monte seu skincare.</p>}
          <ul className={styles.list}>
            {h.habits.map((x) => (
              <li key={x.id} className={styles.item}>
                <span className={styles.itemTitle}>{x.title}</span>
                <span className={styles.meta}>{momentLabel[x.moment]} · {daysText(x)}</span>
                <button type="button" aria-label="Excluir hábito" className={styles.iconBtn} onClick={() => h.removeHabit(x.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
          {!adding ? (
            <Button onClick={() => setAdding(true)}>
              <Plus size={16} /> Novo hábito
            </Button>
          ) : (
            <div className={styles.form}>
              <Input value={title} placeholder="Ex.: beber 2 litros de água" onChange={(e) => setTitle(e.target.value)} />
              <p className={styles.label}>Quando</p>
              <div className={styles.row}>
                {momentOrder.map((m) => (
                  <button key={m} type="button" className={`${styles.pill} ${moment === m ? styles.pillActive : ""}`} onClick={() => setMoment(m)}>
                    {momentLabel[m]}
                  </button>
                ))}
              </div>
              <p className={styles.label}>Dias (os que ficarem de fora são descanso)</p>
              <div className={styles.row}>
                {allDays.map((d) => (
                  <button key={d} type="button" className={`${styles.pill} ${days.includes(d) ? styles.pillActive : ""}`} onClick={() => toggleDay(d)}>
                    {weekdays[d]}
                  </button>
                ))}
              </div>
              <div className={styles.inline}>
                <Button onClick={save}>Salvar hábito</Button>
                <Button variant="outline" onClick={() => setAdding(false)}>Cancelar</Button>
              </div>
            </div>
          )}
        </section>
      </div>
      <BottomNav active="habitos" />
    </>
  );
}
