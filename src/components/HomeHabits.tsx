import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useHabitsStore } from "../helpers/useHabitsStore";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./HomeHabits.module.css";

const momentOrder = { manha: 0, dia: 1, noite: 2 } as const;
const momentLabel = { manha: "manhã", dia: "dia", noite: "noite" } as const;

export function HomeHabits() {
  const h = useHabitsStore();
  const today = dateUtils.today();
  const dow = dateUtils.fromISO(today).getDay();
  const due = h.habits
    .filter((x) => x.days.includes(dow))
    .sort((a, b) => momentOrder[a.moment] - momentOrder[b.moment]);
  const done = h.logs[today] ?? [];

  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <span>Hábitos de hoje</span>
        <Link to="/habitos" className={styles.link}>ver todos</Link>
      </div>
      {due.length === 0 && (
        <p className={styles.hint}>Nenhum hábito planejado para hoje. Dia de descanso também conta.</p>
      )}
      <ul className={styles.list}>
        {due.map((x) => (
          <li key={x.id} className={styles.item}>
            <button
              type="button"
              aria-label="Marcar como feito"
              className={`${styles.check} ${done.includes(x.id) ? styles.checkDone : ""}`}
              onClick={() => h.toggleLog(today, x.id)}
            >
              {done.includes(x.id) && <Check size={14} />}
            </button>
            <span className={done.includes(x.id) ? styles.titleDone : styles.title}>{x.title}</span>
            <span className={styles.meta}>{momentLabel[x.moment]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
