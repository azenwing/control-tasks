import { useSyncExternalStore } from "react";

// Horas úteis por dia, configuradas por categoria da agenda (ex.: Pessoal 3h, Trabalho 1 4h).
const KEY = "control-tasks:workhours-cat:v1";
const OLD_KEY = "control-tasks:workhours:v1"; // versão antiga: um único total por dia

type HoursMap = Record<string, number>;

function loadOldTotal(): number {
  try {
    const n = Number(localStorage.getItem(OLD_KEY));
    if (n >= 1 && n <= 16) return n;
  } catch {
    // armazenamento indisponível
  }
  return 8;
}

function load(): HoursMap {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as HoursMap;
  } catch {
    // armazenamento vazio ou indisponível
  }
  return {};
}

const isBrowser = typeof window !== "undefined";
const oldTotal = isBrowser ? loadOldTotal() : 8;
let map: HoursMap = isBrowser ? load() : {};
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function commit(next: HoursMap) {
  map = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // segue em memória
  }
  listeners.forEach((l) => l());
}

const half = (n: number) => Math.round(n * 2) / 2;

/** Horas úteis por dia de uma categoria. Sem configuração, divide o total antigo entre as categorias. */
export function hoursFor(category: string, categories: string[]): number {
  if (category in map) return map[category];
  return half(oldTotal / Math.max(1, categories.length));
}

export function totalHours(categories: string[]): number {
  return categories.reduce((sum, c) => sum + hoursFor(c, categories), 0);
}

export function setCategoryHours(category: string, hours: number) {
  commit({ ...map, [category]: Math.min(16, Math.max(0, half(hours))) });
}

export function renameCategoryHours(from: string, to: string) {
  if (!(from in map)) return;
  const next = { ...map, [to]: map[from] };
  delete next[from];
  commit(next);
}

export function removeCategoryHours(name: string) {
  if (!(name in map)) return;
  const next = { ...map };
  delete next[name];
  commit(next);
}

export function useWorkHours(categories: string[]) {
  useSyncExternalStore(subscribe, () => map, () => map);
  return {
    hours: totalHours(categories),
    hoursFor: (c: string) => hoursFor(c, categories),
    setCategoryHours,
  };
}
