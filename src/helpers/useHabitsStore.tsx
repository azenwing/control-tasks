import { useSyncExternalStore } from "react";
import type { Area, Profile } from "./skincareCatalog";
import { dateUtils } from "./dateUtils";

export type HabitMoment = "manha" | "dia" | "noite";

// Todo hábito alimenta a casa extra do bingo (Vida pessoal).
export type Habit = {
  id: string;
  title: string;
  area: Area | "geral";
  moment: HabitMoment;
  days: number[]; // 0 = domingo ... 6 = sábado; dias fora da lista são dias de descanso
  productId: string | null;
  source: "skincare" | "manual";
  createdAt: string;
};

export type NewHabit = Omit<Habit, "id" | "createdAt">;

type State = { habits: Habit[]; logs: Record<string, string[]>; profile: Profile };

const KEY = "control-tasks:habits:v1";
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function seed(): State {
  return {
    habits: [],
    logs: {},
    profile: {
      level: "moderado",
      sensitivity: "media",
      areas: ["facial", "corporal1", "corporal2"],
      concerns: { facial: [], corporal1: [], corporal2: [] },
      owned: [],
    },
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch {
    // armazenamento vazio ou indisponível
  }
  return seed();
}

let state: State = typeof window === "undefined" ? seed() : load();
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // segue só em memória
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getState = () => state;

const actions = {
  addHabit: (h: NewHabit) =>
    commit({ ...state, habits: [...state.habits, { ...h, id: uid(), createdAt: dateUtils.today() }] }),
  removeHabit: (id: string) => commit({ ...state, habits: state.habits.filter((h) => h.id !== id) }),
  toggleLog: (date: string, habitId: string) => {
    const cur = state.logs[date] ?? [];
    const next = cur.includes(habitId) ? cur.filter((x) => x !== habitId) : [...cur, habitId];
    commit({ ...state, logs: { ...state.logs, [date]: next } });
  },
  setProfile: (patch: Partial<Profile>) => commit({ ...state, profile: { ...state.profile, ...patch } }),
  toggleArea: (area: Area) => {
    const has = state.profile.areas.includes(area);
    const areas = has ? state.profile.areas.filter((a) => a !== area) : [...state.profile.areas, area];
    commit({ ...state, profile: { ...state.profile, areas } });
  },
  toggleConcern: (area: Area, tag: string) => {
    const cur = state.profile.concerns[area] ?? [];
    const next = cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag];
    commit({ ...state, profile: { ...state.profile, concerns: { ...state.profile.concerns, [area]: next } } });
  },
  toggleOwned: (productId: string) => {
    const cur = state.profile.owned;
    const next = cur.includes(productId) ? cur.filter((x) => x !== productId) : [...cur, productId];
    commit({ ...state, profile: { ...state.profile, owned: next } });
  },
  // Troca todos os hábitos de skincare pelos da rotina gerada; os hábitos manuais ficam como estão.
  replaceSkincareHabits: (list: NewHabit[]) =>
    commit({
      ...state,
      habits: [
        ...state.habits.filter((h) => h.source !== "skincare"),
        ...list.map((h) => ({ ...h, id: uid(), createdAt: dateUtils.today() })),
      ],
    }),
};

export function useHabitsStore() {
  const s = useSyncExternalStore(subscribe, getState, getState);
  return { ...s, ...actions };
}
