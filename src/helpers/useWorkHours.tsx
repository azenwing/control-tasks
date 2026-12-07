import { useSyncExternalStore } from "react";

const KEY = "control-tasks:workhours:v1";

function load(): number {
  try {
    const n = Number(localStorage.getItem(KEY));
    if (n >= 1 && n <= 16) return n;
  } catch {
    // armazenamento indisponível
  }
  return 8;
}

let hours = typeof window === "undefined" ? 8 : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function set(n: number) {
  hours = Math.min(16, Math.max(1, n));
  try {
    localStorage.setItem(KEY, String(hours));
  } catch {
    // segue em memória
  }
  listeners.forEach((l) => l());
}

// Leitura fora de componentes (ex.: encaixar tarefas sem dia).
export const workHoursNow = () => hours;

export function useWorkHours() {
  const h = useSyncExternalStore(subscribe, () => hours, () => hours);
  return { hours: h, setHours: set };
}
