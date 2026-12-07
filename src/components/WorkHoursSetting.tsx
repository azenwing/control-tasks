import { Minus, Plus } from "lucide-react";
import { useWorkHours } from "../helpers/useWorkHours";
import styles from "./WorkHoursSetting.module.css";

export function WorkHoursSetting() {
  const { hours, setHours } = useWorkHours();
  return (
    <div className={styles.row}>
      <span>Minhas horas úteis por dia</span>
      <div className={styles.stepper}>
        <button type="button" aria-label="Menos uma hora" className={styles.btn} onClick={() => setHours(hours - 0.5)}>
          <Minus size={14} />
        </button>
        <strong>{hours}h</strong>
        <button type="button" aria-label="Mais uma hora" className={styles.btn} onClick={() => setHours(hours + 0.5)}>
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
