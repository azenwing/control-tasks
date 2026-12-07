import { Helmet } from "react-helmet";
import { Check, Moon, Sun, SunMoon } from "lucide-react";
import type { ReactNode } from "react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useThemeMode } from "../helpers/themeMode";
import type { ThemeMode } from "../helpers/themeMode";
import { themePreference } from "../helpers/themePreference";
import { useWidgetTheme } from "../helpers/widgetTheme";
import type { WidgetTheme } from "../helpers/widgetTheme";
import styles from "./tema.module.css";

const options: { mode: ThemeMode; label: string; text: string; icon: ReactNode }[] = [
  { mode: "light", label: "Claro", text: "Fundo cinza claro e texto preto.", icon: <Sun size={20} /> },
  { mode: "dark", label: "Escuro", text: "Fundo preto e texto cinza claro.", icon: <Moon size={20} /> },
  { mode: "auto", label: "Automático", text: "Acompanha o tema do seu celular.", icon: <SunMoon size={20} /> },
];

const widgetOptions: { value: WidgetTheme; label: string; text: string; icon: ReactNode }[] = [
  { value: "escuro", label: "Escuro", text: "Fundo preto, como no modelo.", icon: <Moon size={20} /> },
  { value: "claro", label: "Claro", text: "Fundo branco e texto escuro.", icon: <Sun size={20} /> },
  { value: "auto", label: "Igual ao celular", text: "Muda junto com o modo escuro do celular.", icon: <SunMoon size={20} /> },
];

const palette = [
  { hex: "#000000", name: "Preto" },
  { hex: "#FF0000", name: "Vermelho" },
  { hex: "#E6E6E6", name: "Cinza claro" },
  { hex: "#CCFF00", name: "Verde-limão" },
  { hex: "#FF5D35", name: "Laranja" },
];

export default function TemaPage() {
  const { mode } = useThemeMode();
  const { widgetTheme, setWidgetTheme } = useWidgetTheme();

  return (
    <>
      <Helmet>
        <title>Tema · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Aparência</p>
            <h1 className={styles.title}>Tema</h1>
          </div>
          <SideMenu />
        </header>

        <section className={styles.card}>
          <ul className={styles.list}>
            {options.map((o) => (
              <li key={o.mode}>
                <button
                  type="button"
                  className={`${styles.option} ${mode === o.mode ? styles.optionOn : ""}`}
                  onClick={() => themePreference.save(o.mode)}
                >
                  <span className={styles.icon}>{o.icon}</span>
                  <span className={styles.text}>
                    <strong>{o.label}</strong>
                    <small>{o.text}</small>
                  </span>
                  {mode === o.mode && <Check size={18} />}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>Widget do calendário</div>
          <ul className={styles.list}>
            {widgetOptions.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  className={`${styles.option} ${widgetTheme === o.value ? styles.optionOn : ""}`}
                  onClick={() => setWidgetTheme(o.value)}
                >
                  <span className={styles.icon}>{o.icon}</span>
                  <span className={styles.text}>
                    <strong>{o.label}</strong>
                    <small>{o.text}</small>
                  </span>
                  {widgetTheme === o.value && <Check size={18} />}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>Cores do app</div>
          <div className={styles.swatches}>
            {palette.map((c) => (
              <div key={c.hex} className={styles.swatchItem}>
                <span className={styles.swatch} style={{ background: c.hex }} />
                <span className={styles.swatchName}>{c.name}</span>
                <span className={styles.swatchHex}>{c.hex}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <BottomNav />
    </>
  );
}
