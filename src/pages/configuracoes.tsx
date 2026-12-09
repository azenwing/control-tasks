import { useRef } from "react";
import type { ReactNode } from "react";
import { Helmet } from "react-helmet";
import { Check, Download, Moon, Sun, SunMoon, Upload } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { confirmAction } from "../components/ConfirmDialog";
import { useThemeMode } from "../helpers/themeMode";
import type { ThemeMode } from "../helpers/themeMode";
import { themePreference } from "../helpers/themePreference";
import { useWidgetTheme } from "../helpers/widgetTheme";
import type { WidgetTheme } from "../helpers/widgetTheme";
import { countries, useCountry } from "../helpers/country";
import { exportBackup, readBackup, restoreBackup } from "../helpers/backup";
import { toast } from "../helpers/toast";
import styles from "./configuracoes.module.css";

const options: { mode: ThemeMode; label: string; text: string; icon: ReactNode }[] = [
  { mode: "light", label: "Claro", text: "Fundo creme e detalhes em azul.", icon: <Sun size={20} /> },
  { mode: "dark", label: "Escuro", text: "Fundo azul-marinho bem escuro.", icon: <Moon size={20} /> },
  { mode: "auto", label: "Igual ao celular", text: "Acompanha o modo escuro do seu celular.", icon: <SunMoon size={20} /> },
];

const widgetOptions: { value: WidgetTheme; label: string; text: string; icon: ReactNode }[] = [
  { value: "escuro", label: "Escuro", text: "Fundo azul-marinho, como o app no modo escuro.", icon: <Moon size={20} /> },
  { value: "claro", label: "Claro", text: "Fundo claro e texto escuro.", icon: <Sun size={20} /> },
  { value: "auto", label: "Igual ao celular", text: "Muda junto com o modo escuro do celular.", icon: <SunMoon size={20} /> },
];

// Mesmas cores de src/base.css (mudou lá, mude aqui).
const palette = [
  { hex: "#0B4DA2", name: "Azul" },
  { hex: "#C8211B", name: "Vermelho" },
  { hex: "#F4F1EA", name: "Creme" },
  { hex: "#F2C230", name: "Amarelo" },
  { hex: "#FF5D35", name: "Laranja" },
];

// Configurações: tema do app e do widget, país do calendário e backup dos dados.
export default function ConfiguracoesPage() {
  const { mode } = useThemeMode();
  const saved = themePreference.current();
  const current = mode === "auto" ? "auto" : saved;
  const { widgetTheme, setWidgetTheme } = useWidgetTheme();
  const { country, setCountry } = useCountry();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const doExport = async () => {
    try {
      if (await exportBackup()) toast.success("Backup salvo", { description: "Guarde o arquivo num lugar seguro (Drive, e-mail...)." });
    } catch {
      toast.error("Não foi possível salvar o backup");
    }
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    const b = await readBackup(file);
    if (fileRef.current) fileRef.current.value = "";
    if (!b) {
      toast.error("Esse arquivo não é um backup do Control Tasks");
      return;
    }
    const when = b.exportedAt ? new Date(b.exportedAt).toLocaleString("pt-BR") : "data desconhecida";
    const ok = await confirmAction({
      title: "Trocar todos os dados pelos do backup?",
      message: `Backup de ${when}. Tudo o que está no app agora será substituído. Não dá para desfazer.`,
      confirmLabel: "Restaurar",
    });
    if (ok) restoreBackup(b);
  };

  return (
    <>
      <Helmet>
        <title>Configurações · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Do seu jeito</p>
            <h1 className={styles.title}>Configurações</h1>
          </div>
          <SideMenu />
        </header>

        <section className={styles.card}>
          <div className={styles.cardHead}>Tema do app</div>
          <ul className={styles.list}>
            {options.map((o) => (
              <li key={o.mode}>
                <button
                  type="button"
                  className={`${styles.option} ${current === o.mode ? styles.optionOn : ""}`}
                  onClick={() => themePreference.save(o.mode)}
                >
                  <span className={styles.icon}>{o.icon}</span>
                  <span className={styles.text}>
                    <strong>{o.label}</strong>
                    <small>{o.text}</small>
                  </span>
                  {current === o.mode && <Check size={18} />}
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
          <div className={styles.cardHead}>País do calendário</div>
          <p className={styles.hint}>Define os feriados que aparecem no app e no widget.</p>
          <ul className={styles.list}>
            {countries.map((c) => (
              <li key={c.value}>
                <button
                  type="button"
                  className={`${styles.option} ${country === c.value ? styles.optionOn : ""}`}
                  onClick={() => setCountry(c.value)}
                >
                  <span className={styles.icon}>{c.flag}</span>
                  <span className={styles.text}>
                    <strong>{c.label}</strong>
                  </span>
                  {country === c.value && <Check size={18} />}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>Backup dos dados</div>
          <p className={styles.hint}>
            Seus dados ficam só neste celular. Salve um backup de vez em quando: se trocar de celular ou reinstalar o app, é só
            restaurar o arquivo.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.actionBtn} onClick={doExport}>
              <Download size={17} /> Salvar backup
            </button>
            <button type="button" className={`${styles.actionBtn} ${styles.actionGhost}`} onClick={() => fileRef.current?.click()}>
              <Upload size={17} /> Restaurar
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className={styles.hiddenFile}
              onChange={(e) => doImport(e.target.files?.[0])}
            />
          </div>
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
