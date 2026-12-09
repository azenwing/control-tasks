import { useSyncExternalStore } from "react";

// País do calendário: define os feriados (e, no futuro, o idioma pt-BR ou pt-PT).
export type Country = "BR" | "PT";
export const countries: { value: Country; label: string; flag: string }[] = [
  { value: "BR", label: "Brasil", flag: "🇧🇷" },
  { value: "PT", label: "Portugal", flag: "🇵🇹" },
];

const KEY = "control-tasks:country:v1";

/** Palpite pelo próprio celular (idioma e fuso horário). */
export function guessCountry(): Country {
  try {
    const langs = [...(navigator.languages ?? []), navigator.language].filter(Boolean).map((l) => l.toLowerCase());
    if (langs.some((l) => l === "pt-pt" || l.endsWith("-pt"))) return "PT";
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if (tz === "Europe/Lisbon" || tz === "Atlantic/Madeira" || tz === "Atlantic/Azores") return "PT";
  } catch {
    // sem informação: Brasil
  }
  return "BR";
}

function load(): Country {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "BR" || v === "PT") return v;
  } catch {
    // armazenamento indisponível
  }
  return "BR"; // quem já usava o app antes desta opção continua com os feriados do Brasil
}

let current: Country = typeof window === "undefined" ? "BR" : load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setCountry(next: Country) {
  current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // vale até fechar o app
  }
  listeners.forEach((l) => l());
}

export const countryNow = () => current;

export function useCountry() {
  const country = useSyncExternalStore(subscribe, () => current, () => current);
  return { country, setCountry };
}
