import { useSyncExternalStore } from "react";

export type Level = "metona" | "meta" | "metinha";
export type PeriodKind = "ano" | "5anos" | "10anos";
// Lado da grade. Só grades ímpares têm casa central: 3x3 (8 objetivos), 5x5 (24) ou 7x7 (48). O centro é sempre o "Dia a dia".
export type BingoSize = 3 | 5 | 7;

// Bingos novos são sempre de 1 ano e presos ao ano do calendário (year). Os de 5 e 10 anos antigos continuam guardados.
export type Period = { id: string; name: string; kind: PeriodKind; bingoSize: BingoSize; year?: number };

/** Nome da casa central (antes "Vida pessoal"): recebe as tarefas sem objetivo. */
export const DAILY_GOAL_NAME = "Dia a dia";
export type Goal = { id: string; periodId: string; title: string; kind: "normal" | "vida"; emoji?: string | null };
// dueDate, durationMin, googleEventId ficam prontos para a futura integração com o Google Agenda.
export type Item = {
  id: string;
  goalId: string;
  parentId: string | null;
  level: Level;
  title: string;
  done: boolean;
  dueDate: string | null;
  durationMin: number | null;
  googleEventId: string | null;
};

type State = { periods: Period[]; goals: Goal[]; items: Item[]; activePeriodId: string | null };

const KEY = "control-tasks:goals:v2";
const OLD_KEY = "control-tasks:goals:v1";

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function seed(): State {
  const p = "p-2027";
  const g1 = "g-emagrecer";
  const g2 = "g-faturamento";
  const mk = (
    id: string, goalId: string, parentId: string | null, level: Level, title: string, done = false
  ): Item => ({ id, goalId, parentId, level, title, done, dueDate: null, durationMin: null, googleEventId: null });
  return {
    activePeriodId: p,
    periods: [{ id: p, name: String(new Date().getFullYear()), kind: "ano", bingoSize: 5, year: new Date().getFullYear() }],
    goals: [
      { id: g1, periodId: p, title: "Emagrecer 10 kg de gordura", kind: "normal" },
      { id: g2, periodId: p, title: "Aumentar o faturamento do ano", kind: "normal" },
      { id: "g-vida", periodId: p, title: DAILY_GOAL_NAME, kind: "vida" },
    ],
    items: [
      mk("i1", g1, null, "metona", "Perder 1 kg de gordura no mês"),
      mk("i2", g1, "i1", "meta", "Treinar 4 vezes na semana"),
      mk("i3", g1, "i2", "metinha", "Treino de 40 minutos", true),
      mk("i4", g2, null, "metona", "Fechar 3 novos clientes no mês"),
      mk("i5", g2, "i4", "meta", "Enviar 10 propostas na semana"),
      mk("i6", "g-vida", null, "metinha", "Marcar consulta de rotina"),
    ],
  };
}

// Migração suave: bingos de 1 ano ganham o ano (pelo nome, se for um ano; senão o ano atual)
// e a casa "Vida pessoal" passa a se chamar "Dia a dia". Nada é apagado.
function migrate(s: State): State {
  const thisYear = new Date().getFullYear();
  return {
    ...s,
    periods: s.periods.map((p) => {
      if (p.kind !== "ano" || typeof p.year === "number") return p;
      const m = /^\s*(\d{4})\s*$/.exec(p.name);
      return { ...p, year: m ? Number(m[1]) : thisYear };
    }),
    goals: s.goals.map((g) => (g.kind === "vida" && g.title === "Vida pessoal" ? { ...g, title: DAILY_GOAL_NAME } : g)),
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw) as State);
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const parsed = JSON.parse(old) as State;
      return migrate({
        ...parsed,
        periods: parsed.periods.map((p) => ({ ...p, bingoSize: (Number(p.bingoSize) === 9 ? 3 : 5) as BingoSize })),
      });
    }
  } catch {
    // armazenamento vazio ou indisponível: começa do zero
  }
  return seed();
}

let state: State = typeof window === "undefined" ? { periods: [], goals: [], items: [], activePeriodId: null } : load();
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // sem espaço ou bloqueado: segue só em memória
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getState = () => state;

/** Anos em que dá para criar bingo agora: o ano atual e, a partir de 1º de dezembro, o próximo (se ainda não existirem). */
export function yearsAvailable(s: State, now = new Date()): number[] {
  const y = now.getFullYear();
  const options = now.getMonth() === 11 ? [y, y + 1] : [y];
  return options.filter((year) => !s.periods.some((p) => p.year === year));
}

/** Bingo de um ano que já terminou: fica só para consulta (não dá para editar nem ligar eventos novos). */
export function isClosed(p: Period | undefined | null, now = new Date()): boolean {
  return !!p && typeof p.year === "number" && p.year < now.getFullYear();
}

/** Objetivo que ainda aceita eventos novos (o bingo dele não terminou). */
export function goalOpen(s: State, goalId: string | null | undefined): boolean {
  const g = s.goals.find((x) => x.id === goalId);
  if (!g) return false;
  return !isClosed(s.periods.find((p) => p.id === g.periodId));
}

/** Casa "Dia a dia" que recebe uma tarefa sem objetivo: a do bingo do ano da tarefa; sem bingo nesse ano, a do ano atual. */
export function dailyGoalFor(s: State, dateIso: string): string | null {
  const vidaOf = (year: number) => {
    const p = s.periods.find((x) => x.year === year);
    return p ? s.goals.find((g) => g.periodId === p.id && g.kind === "vida")?.id ?? null : null;
  };
  // Ano que já terminou não recebe mais eventos: vai para o bingo do ano atual.
  const thisYear = new Date().getFullYear();
  return vidaOf(Math.max(Number(dateIso.slice(0, 4)), thisYear)) ?? vidaOf(thisYear);
}

const nextLevel: Record<Level, Level | null> = { metona: "meta", meta: "metinha", metinha: null };

function descendants(items: Item[], id: string): string[] {
  const kids = items.filter((i) => i.parentId === id).map((i) => i.id);
  return [id, ...kids.flatMap((k) => descendants(items, k))];
}

const actions = {
  setActivePeriod: (id: string) => commit({ ...state, activePeriodId: id }),
  /** Cria o bingo de um ano. Só um bingo por ano, e só nos anos que yearsAvailable() libera. */
  addYearBingo: (year: number, bingoSize: BingoSize): boolean => {
    if (!yearsAvailable(state).includes(year)) return false;
    const id = uid();
    commit({
      ...state,
      activePeriodId: id,
      periods: [...state.periods, { id, name: String(year), kind: "ano", bingoSize, year }],
      goals: [...state.goals, { id: uid(), periodId: id, title: DAILY_GOAL_NAME, kind: "vida" }],
    });
    return true;
  },
  setBingoSize: (periodId: string, bingoSize: BingoSize) =>
    commit({ ...state, periods: state.periods.map((p) => (p.id === periodId ? { ...p, bingoSize } : p)) }),
  removePeriod: (periodId: string) => {
    const goalIds = state.goals.filter((g) => g.periodId === periodId).map((g) => g.id);
    const periods = state.periods.filter((p) => p.id !== periodId);
    commit({
      periods,
      goals: state.goals.filter((g) => g.periodId !== periodId),
      items: state.items.filter((i) => !goalIds.includes(i.goalId)),
      activePeriodId: periods[0]?.id ?? null,
    });
  },
  addGoal: (periodId: string, title: string, emoji?: string | null): string => {
    const id = uid();
    commit({ ...state, goals: [...state.goals, { id, periodId, title, kind: "normal", emoji: emoji || null }] });
    return id;
  },
  updateGoal: (id: string, patch: { title?: string; emoji?: string | null }) =>
    commit({ ...state, goals: state.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }),
  updateItem: (id: string, title: string) =>
    commit({ ...state, items: state.items.map((i) => (i.id === id ? { ...i, title } : i)) }),
  removeGoal: (goalId: string) =>
    commit({
      ...state,
      goals: state.goals.filter((g) => g.id !== goalId),
      items: state.items.filter((i) => i.goalId !== goalId),
    }),
  addItem: (goalId: string, parentId: string | null, parentLevel: Level | null, title: string) => {
    const level: Level | null = parentLevel === null ? (state.goals.find((g) => g.id === goalId)?.kind === "vida" ? "metinha" : "metona") : nextLevel[parentLevel];
    if (!level) return;
    commit({
      ...state,
      items: [
        ...state.items,
        { id: uid(), goalId, parentId, level, title, done: false, dueDate: null, durationMin: null, googleEventId: null },
      ],
    });
  },
  toggleItem: (id: string) =>
    commit({ ...state, items: state.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }),
  removeItem: (id: string) => {
    const gone = descendants(state.items, id);
    commit({ ...state, items: state.items.filter((i) => !gone.includes(i.id)) });
  },
};

export function useGoalsStore() {
  const s = useSyncExternalStore(subscribe, getState, getState);
  return {
    ...s,
    ...actions,
    yearsAvailable: () => yearsAvailable(s),
    dailyGoalFor: (dateIso: string) => dailyGoalFor(s, dateIso),
    goalOpen: (goalId: string | null | undefined) => goalOpen(s, goalId),
  };
}
