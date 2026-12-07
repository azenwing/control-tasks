import { Helmet } from "react-helmet";
import { Minus, Plus } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useTasksStore } from "../helpers/useTasksStore";
import { useWorkHours } from "../helpers/useWorkHours";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./horas-uteis.module.css";

export default function HorasUteisPage() {
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);

  return (
    <>
      <Helmet>
        <title>Horas úteis · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Seu dia, por área</p>
            <h1 className={styles.title}>Horas úteis</h1>
          </div>
          <SideMenu />
        </header>

        <p className={styles.hint}>
          Quantas horas por dia você quer dedicar a cada categoria da agenda. A carga do dia, o remanejamento e as tarefas sem dia
          definido usam esses valores (ajustados pela sua bateria do dia).
        </p>

        <section className={styles.card}>
          <ul className={styles.list}>
            {t.categories.map((c) => (
              <li key={c} className={styles.item}>
                <span className={styles.dot} style={{ background: t.colorOf(c) }} />
                <span className={styles.name}>{c}</span>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    aria-label={`Menos meia hora em ${c}`}
                    className={styles.btn}
                    onClick={() => wh.setCategoryHours(c, wh.hoursFor(c) - 0.5)}
                  >
                    <Minus size={14} />
                  </button>
                  <strong className={styles.value}>{dateUtils.formatHours(wh.hoursFor(c))}</strong>
                  <button
                    type="button"
                    aria-label={`Mais meia hora em ${c}`}
                    className={styles.btn}
                    onClick={() => wh.setCategoryHours(c, wh.hoursFor(c) + 0.5)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className={styles.total}>
            <span>Total por dia</span>
            <strong>{dateUtils.formatHours(wh.hours)}</strong>
          </div>
        </section>
      </div>
      <BottomNav />
    </>
  );
}
