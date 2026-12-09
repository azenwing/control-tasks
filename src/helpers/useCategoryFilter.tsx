import { useSyncExternalStore } from "react";

// Filtro por categoria compartilhado entre a tela inicial, o dia e o botão +.
// Fica guardado enquanto o app está aberto, para não sumir ao trocar de tela ou de mês.
const KEY = "control-tasks:category-filter:v1";

function load(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

let current: string | null = typeof window === "undefined" ? null : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function set(next: string | null) {
  current = next;
  try {
    if (next) sessionStorage.setItem(KEY, next);
    else sessionStorage.removeItem(KEY);
  } catch {
    // segue em memória
  }
  listeners.forEach((l) => l());
}

/** Filtro ativo; se a categoria foi apagada ou renomeada, o filtro some sozinho. */
export function useCategoryFilter(categories: string[]) {
  const value = useSyncExternalStore(subscribe, () => current, () => current);
  const filter = value && categories.includes(value) ? value : null;
  return { filter, setFilter: set };
}

export const categoryFilterNow = () => current;
