import { useSyncExternalStore } from "react";

export type Birthday = { id: string; name: string; date: string }; // date = MM-DD

const KEY = "control-tasks:birthdays:v1";
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function load(): Birthday[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Birthday[];
  } catch {
    // armazenamento vazio ou indisponível
  }
  return [];
}

let list: Birthday[] = typeof window === "undefined" ? [] : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function commit(next: Birthday[]) {
  list = [...next].sort((a, b) => a.date.localeCompare(b.date));
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // segue em memória
  }
  listeners.forEach((l) => l());
}

const actions = {
  addBirthday: (name: string, date: string) => {
    const n = name.trim();
    if (!n || !/^\d{2}-\d{2}$/.test(date)) return;
    commit([...list, { id: uid(), name: n, date }]);
  },
  removeBirthday: (id: string) => commit(list.filter((b) => b.id !== id)),
};

export function useBirthdaysStore() {
  const birthdays = useSyncExternalStore(subscribe, () => list, () => list);
  return { birthdays, ...actions };
}
