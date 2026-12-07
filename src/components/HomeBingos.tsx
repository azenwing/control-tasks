import { Link } from "react-router-dom";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { useHabitsStore } from "../helpers/useHabitsStore";
import { vidaPersonal } from "../helpers/vidaPersonal";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./HomeBingos.module.css";

// Quanto menor a casa, menor o texto, para o nome do objetivo caber.
const fontBySize: Record<number, string> = { 3: "0.8rem", 5: "0.58rem", 7: "0.44rem" };

export function HomeBingos() {
  const s = useGoalsStore();
  const h = useHabitsStore();

  if (s.periods.length === 0) {
    return (
      <section className={styles.card}>
        <p className={styles.hint}>Você ainda não criou um bingo.</p>
        <Link to="/objetivos" className={styles.cta}>Criar meu primeiro bingo</Link>
      </section>
    );
  }

  return (
    <>
      {s.periods.map((p) => {
        const total = p.bingoSize * p.bingoSize;
        const center = (total - 1) / 2;
        const goals = s.goals.filter((g) => g.periodId === p.id && g.kind === "normal").slice(0, total - 1);
        const vida = s.goals.find((g) => g.periodId === p.id && g.kind === "vida");
        const complete = (goalId: string) => {
          const its = s.items.filter((i) => i.goalId === goalId);
          return its.length > 0 && its.every((i) => i.done);
        };
        const done = goals.filter((g) => complete(g.id)).length;
        const vidaPct = vida ? vidaPersonal.percent(s.items, vida.id, h.habits, h.logs, dateUtils.today()).pct : 0;
        return (
          <Link key={p.id} to="/objetivos" className={styles.card}>
            <div className={styles.head}>
              <span>Bingo {p.name}</span>
              <span className={styles.count}>{done}/{total - 1}</span>
            </div>
            <div
              className={styles.grid}
              style={{
                gridTemplateColumns: `repeat(${p.bingoSize}, 1fr)`,
                fontSize: fontBySize[p.bingoSize] ?? "0.6rem",
                gap: p.bingoSize === 7 ? "4px" : "6px",
              }}
            >
              {Array.from({ length: total }).map((_, idx) => {
                if (idx === center) {
                  return (
                    <div key={idx} className={styles.center} title="Vida pessoal">
                      <span className={styles.clamp}>Vida pessoal</span>
                      <strong>{vidaPct}%</strong>
                    </div>
                  );
                }
                const g = goals[idx < center ? idx : idx - 1];
                return (
                  <div
                    key={idx}
                    title={g?.title}
                    className={`${styles.cell} ${g && complete(g.id) ? styles.done : ""} ${g ? "" : styles.empty}`}
                  >
                    {g?.emoji && <span className={styles.emoji}>{g.emoji}</span>}
                    {g && <span className={g.emoji ? styles.clamp2 : styles.clamp}>{g.title}</span>}
                  </div>
                );
              })}
            </div>
          </Link>
        );
      })}
    </>
  );
}
