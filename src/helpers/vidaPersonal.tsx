import type { Habit } from "./useHabitsStore";
import type { Item } from "./useGoalsStore";
import { dateUtils } from "./dateUtils";

// Porcentagem da casa extra: tarefas avulsas concluídas + hábitos feitos nos últimos 30 dias.
// Dias de descanso (fora dos dias do hábito) e dias anteriores à criação do hábito não contam.
function percent(items: Item[], vidaGoalId: string, habits: Habit[], logs: Record<string, string[]>, today: string) {
  const mine = items.filter((i) => i.goalId === vidaGoalId);
  const itemsDone = mine.filter((i) => i.done).length;
  let habitExpected = 0;
  let habitDone = 0;
  for (let back = 0; back < 30; back++) {
    const iso = dateUtils.addDays(today, -back);
    const dow = dateUtils.fromISO(iso).getDay();
    for (const h of habits) {
      if (iso < h.createdAt || !h.days.includes(dow)) continue;
      habitExpected++;
      if (logs[iso]?.includes(h.id)) habitDone++;
    }
  }
  const total = mine.length + habitExpected;
  const done = itemsDone + habitDone;
  return {
    pct: total === 0 ? 0 : Math.round((done / total) * 100),
    itemsDone,
    itemsTotal: mine.length,
    habitDone,
    habitExpected,
  };
}

export const vidaPersonal = { percent };
