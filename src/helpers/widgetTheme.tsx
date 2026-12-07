import { useSyncExternalStore } from "react";

// Tema do widget de calendário, escolhido pela usuária (independente do tema do app).
export type WidgetTheme = "escuro" | "claro" | "auto";

const KEY = "control-tasks:widget-theme:v1";

function load(): WidgetTheme {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "escuro" || v === "claro" || v === "auto") return v;
  } catch {
    // armazenamento indisponível
  }
  return "escuro";
}

let theme: WidgetTheme = typeof window === "undefined" ? "escuro" : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function set(next: WidgetTheme) {
  theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // segue em memória
  }
  listeners.forEach((l) => l());
}

export function useWidgetTheme() {
  const value = useSyncExternalStore(subscribe, () => theme, () => theme);
  return { widgetTheme: value, setWidgetTheme: set };
}
