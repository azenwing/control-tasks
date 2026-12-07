import { useEffect, useSyncExternalStore } from "react";
import { dateUtils } from "./dateUtils";

const KEY = "control-tasks:battery:v1";
const DEFAULT = 60;

type Saved = { date: string; value: number };

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Saved;
  } catch {
    // armazenamento indisponível
  }
  return null;
}

let saved: Saved | null = typeof window === "undefined" ? null : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const notify = () => listeners.forEach((l) => l());

// O valor escolhido vale só para o dia em que foi escolhido; em outro dia volta ao padrão de 60%.
const current = () => (saved && saved.date === dateUtils.today() ? saved.value : DEFAULT);

function set(value: number) {
  saved = { date: dateUtils.today(), value };
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // segue em memória
  }
  notify();
}

export function useBattery() {
  const battery = useSyncExternalStore(subscribe, current, () => DEFAULT);
  // Reinicia à meia-noite com o app aberto.
  useEffect(() => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const id = window.setTimeout(notify, next.getTime() - now.getTime());
    return () => window.clearTimeout(id);
  }, [battery]);
  return { battery, setBattery: set };
}
