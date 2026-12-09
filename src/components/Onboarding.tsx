import { useState } from "react";
import type { ReactNode } from "react";
import { Check, Minus, Moon, Plus, Sun, SunMoon } from "lucide-react";
import { useTasksStore } from "../helpers/useTasksStore";
import { useWorkHours } from "../helpers/useWorkHours";
import { countries, guessCountry, setCountry } from "../helpers/country";
import type { Country } from "../helpers/country";
import { themePreference } from "../helpers/themePreference";
import type { ThemeMode } from "../helpers/themeMode";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./Onboarding.module.css";

const KEY = "control-tasks:onboarding:v1";
const COUNTRY_KEY = "control-tasks:country:v1";

function alreadyDone(): boolean {
  try {
    return localStorage.getItem(KEY) === "feito";
  } catch {
    return true;
  }
}

function savedCountry(): Country | null {
  try {
    const v = localStorage.getItem(COUNTRY_KEY);
    return v === "BR" || v === "PT" ? v : null;
  } catch {
    return null;
  }
}

const themes: { mode: ThemeMode; label: string; icon: ReactNode }[] = [
  { mode: "light", label: "Claro", icon: <Sun size={18} /> },
  { mode: "dark", label: "Escuro", icon: <Moon size={18} /> },
  { mode: "auto", label: "Igual ao celular", icon: <SunMoon size={18} /> },
];

// Boas-vindas curtas, só na primeira vez: país (já vem marcado pelo celular), horas úteis e tema.
// Tudo pode ser mudado depois em Configurações e Horas úteis.
export function Onboarding() {
  const [open, setOpen] = useState(() => !alreadyDone());
  const t = useTasksStore();
  const wh = useWorkHours(t.categories);
  const [country, setLocalCountry] = useState<Country>(() => savedCountry() ?? guessCountry());
  const [theme, setTheme] = useState<ThemeMode>(() => themePreference.current());

  if (!open) return null;

  const finish = () => {
    setCountry(country);
    themePreference.save(theme);
    try {
      localStorage.setItem(KEY, "feito");
    } catch {
      // aparece de novo na próxima vez
    }
    setOpen(false);
    window.dispatchEvent(new Event("ct-onboarding-done"));
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="ct-onb-title">
      <div className={styles.scroll}>
        <h1 id="ct-onb-title" className={styles.title}>Boas-vindas ao Control Tasks</h1>
        <p className={styles.lead}>Três ajustes rápidos e pronto. Dá para mudar tudo depois em Configurações.</p>

        <section className={styles.card}>
          <h2 className={styles.step}>1. Onde você mora?</h2>
          <p className={styles.hint}>Os feriados do calendário seguem o país.</p>
          <div className={styles.options}>
            {countries.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`${styles.option} ${country === c.value ? styles.optionOn : ""}`}
                onClick={() => setLocalCountry(c.value)}
              >
                <span>{c.flag}</span> {c.label}
                {country === c.value && <Check size={16} className={styles.check} />}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.step}>2. Quantas horas por dia para cada área?</h2>
          <p className={styles.hint}>O app usa isso para dizer quanto cabe no seu dia.</p>
          <ul className={styles.hours}>
            {t.categories.map((c) => (
              <li key={c} className={styles.hourRow}>
                <span className={styles.dot} style={{ background: t.colorOf(c) }} />
                <span className={styles.cat}>{c}</span>
                <button type="button" className={styles.stepBtn} aria-label={`Menos meia hora em ${c}`} onClick={() => wh.setCategoryHours(c, wh.hoursFor(c) - 0.5)}>
                  <Minus size={14} />
                </button>
                <strong className={styles.value}>{dateUtils.formatHours(wh.hoursFor(c))}</strong>
                <button type="button" className={styles.stepBtn} aria-label={`Mais meia hora em ${c}`} onClick={() => wh.setCategoryHours(c, wh.hoursFor(c) + 0.5)}>
                  <Plus size={14} />
                </button>
              </li>
            ))}
          </ul>
          <p className={styles.hint}>Total por dia: {dateUtils.formatHours(wh.hours)}</p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.step}>3. Tema</h2>
          <div className={styles.options}>
            {themes.map((o) => (
              <button
                key={o.mode}
                type="button"
                className={`${styles.option} ${theme === o.mode ? styles.optionOn : ""}`}
                onClick={() => {
                  setTheme(o.mode);
                  themePreference.save(o.mode);
                }}
              >
                {o.icon} {o.label}
                {theme === o.mode && <Check size={16} className={styles.check} />}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className={styles.footer}>
        <button type="button" className={styles.start} onClick={finish}>
          Começar
        </button>
      </div>
    </div>
  );
}
