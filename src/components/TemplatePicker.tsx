import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "./Button";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { useTasksStore } from "../helpers/useTasksStore";
import { goalTemplates } from "../helpers/goalTemplates";
import type { GoalTemplate } from "../helpers/goalTemplates";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./TemplatePicker.module.css";

type Props = { periodId: string; onDone: (goalId: string) => void; onCancel: () => void };

export function TemplatePicker({ periodId, onDone, onCancel }: Props) {
  const g = useGoalsStore();
  const t = useTasksStore();
  const [tpl, setTpl] = useState<GoalTemplate | null>(null);
  const [off, setOff] = useState<number[]>([]);

  const confirm = () => {
    if (!tpl) return;
    const goalId = g.addGoal(periodId, tpl.title, tpl.emoji);
    g.addItem(goalId, null, null, "Manter a rotina em dia neste mês");
    const category = t.categories.includes("Pessoal") ? "Pessoal" : t.categories[0] ?? "Pessoal";
    const today = dateUtils.today();
    const chosen = tpl.tasks.filter((_, i) => !off.includes(i));
    t.addTasks(
      chosen.map((x, i) => ({
        title: x.title,
        emoji: x.emoji,
        goalId,
        category,
        date: dateUtils.addDays(today, i % 3), // espalha o começo para não lotar um único dia
        startTime: null,
        durationMin: x.durationMin,
        mood: null,
        fixed: false, // flexível: o sistema pode remanejar
        repeat: { every: x.every, unit: x.unit },
      }))
    );
    onDone(goalId);
  };

  if (!tpl) {
    return (
      <div className={styles.box}>
        <p className={styles.head}>Objetivos prontos</p>
        <p className={styles.hint}>Escolha um e personalize depois: tudo pode ser editado, trocado ou excluído.</p>
        {goalTemplates.map((x) => (
          <button key={x.id} type="button" className={styles.tpl} onClick={() => { setTpl(x); setOff([]); }}>
            <span className={styles.big}>{x.emoji}</span>
            <span className={styles.txt}>
              <strong>{x.title}</strong>
              <span className={styles.hint}>{x.description}</span>
            </span>
          </button>
        ))}
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    );
  }

  return (
    <div className={styles.box}>
      <p className={styles.head}>{tpl.emoji} {tpl.title}</p>
      <p className={styles.hint}>Marque as tarefas sugeridas. Elas se repetem no período indicado e podem ser remanejadas.</p>
      {tpl.tasks.map((x, i) => {
        const on = !off.includes(i);
        return (
          <button key={x.title} type="button" className={styles.row} onClick={() => setOff((o) => (on ? [...o, i] : o.filter((n) => n !== i)))}>
            <span className={`${styles.check} ${on ? styles.checkOn : ""}`}>{on && <Check size={14} />}</span>
            <span className={styles.txt}>
              <span>{x.emoji} {x.title}</span>
              <span className={styles.hint}>{dateUtils.repeatLabel(x.every, x.unit)} · {x.durationMin}min</span>
            </span>
          </button>
        );
      })}
      <div className={styles.actions}>
        <Button onClick={confirm}>Adicionar ao bingo</Button>
        <Button variant="outline" onClick={() => setTpl(null)}>Voltar</Button>
      </div>
    </div>
  );
}
