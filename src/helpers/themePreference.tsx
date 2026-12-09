import { switchToAutoMode, switchToDarkMode, switchToLightMode, syncSystemBars } from "./themeMode";
import type { ThemeMode } from "./themeMode";

const KEY = "control-tasks:theme:v1";

function apply(mode: ThemeMode) {
  if (mode === "dark") switchToDarkMode();
  else if (mode === "auto") switchToAutoMode();
  else switchToLightMode();
}

// Aplica o tema guardado ao abrir o app. Sem escolha salva, o app abre no tema claro.
function restore() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "auto" || saved === "light") apply(saved);
  } catch {
    // armazenamento indisponível: fica no tema padrão
  }
  syncSystemBars();
}

function current(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "auto" || saved === "light") return saved;
  } catch {
    // sem escolha guardada
  }
  return "light";
}

function save(mode: ThemeMode) {
  apply(mode);
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    // a escolha vale até fechar o app
  }
}

export const themePreference = { restore, save, current };
