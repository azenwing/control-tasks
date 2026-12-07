import { Input } from "./Input";
import { dateUtils } from "../helpers/dateUtils";
import type { Repeat } from "../helpers/useTasksStore";
import styles from "./RepeatPicker.module.css";

const presets: Repeat[] = [
  { every: 1, unit: "dia" },
  { every: 3, unit: "dia" },
  { every: 1, unit: "semana" },
  { every: 2, unit: "semana" },
  { every: 1, unit: "mes" },
];
const units: { value: Repeat["unit"]; label: string }[] = [
  { value: "dia", label: "dias" },
  { value: "semana", label: "semanas" },
  { value: "mes", label: "meses" },
];

type Props = { value: Repeat | null | undefined; onChange: (v: Repeat | null) => void };

export function RepeatPicker({ value, onChange }: Props) {
  const same = (a: Repeat, b: Repeat | null | undefined) => !!b && a.every === b.every && a.unit === b.unit;
  const isPreset = !!value && presets.some((p) => same(p, value));
  const custom = value && !isPreset ? value : null;
  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <button type="button" className={`${styles.pill} ${!value ? styles.active : ""}`} onClick={() => onChange(null)}>
          Não repete
        </button>
        {presets.map((p) => (
          <button key={`${p.every}${p.unit}`} type="button" className={`${styles.pill} ${same(p, value) ? styles.active : ""}`} onClick={() => onChange(p)}>
            {dateUtils.repeatLabel(p.every, p.unit)}
          </button>
        ))}
        <button type="button" className={`${styles.pill} ${custom ? styles.active : ""}`} onClick={() => onChange(custom ?? { every: 2, unit: "dia" })}>
          Personalizar
        </button>
      </div>
      {custom && (
        <div className={styles.row}>
          <span className={styles.txt}>A cada</span>
          <Input
            type="number"
            min={1}
            className={styles.num}
            value={custom.every}
            onChange={(e) => onChange({ ...custom, every: Math.max(1, Number(e.target.value) || 1) })}
          />
          {units.map((u) => (
            <button key={u.value} type="button" className={`${styles.pill} ${custom.unit === u.value ? styles.active : ""}`} onClick={() => onChange({ ...custom, unit: u.value })}>
              {u.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
