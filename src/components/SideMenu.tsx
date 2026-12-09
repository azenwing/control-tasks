import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Cake, CircleHelp, HandHeart, Heart, Info, Lock, Menu, Moon, Settings, Sun, Tags, X } from "lucide-react";
import { useThemeMode, isDarkNow } from "../helpers/themeMode";
import { themePreference } from "../helpers/themePreference";
import { useBackClose } from "../helpers/backButton";
import { showLocked } from "../helpers/locked";
import { tx } from "../i18n";
import styles from "./SideMenu.module.css";

// Menu lateral em grupos (sem perfil no topo). Bingos e horas úteis ficam só nos botões da barra superior.
export function SideMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useBackClose(open, close);
  useThemeMode(); // redesenha quando o tema muda
  const dark = isDarkNow();

  const item = (to: string, icon: ReactNode, label: string) => (
    <Link to={to} className={styles.link} onClick={close}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{label}</span>
    </Link>
  );

  return (
    <>
      <button type="button" aria-label={tx("menu.open")} className={styles.trigger} onClick={() => setOpen(true)}>
        <Menu size={22} />
      </button>
      {open && (
        <div className={styles.overlay} onClick={close}>
          <aside className={styles.panel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.head}>
              <span className={styles.brand}>{tx("app.name")}</span>
              <button type="button" aria-label={tx("menu.close")} className={styles.trigger} onClick={close}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.scroll}>
              <p className={styles.group}>{tx("menu.plan")}</p>
              <button type="button" className={`${styles.link} ${styles.linkLocked}`} onClick={() => showLocked(tx("menu.habits"))}>
                <span className={styles.icon}><Heart size={20} /></span>
                <span className={styles.label}>{tx("menu.habits")}</span>
                <Lock size={15} className={styles.lock} aria-label={tx("common.soon")} />
              </button>
              {item("/categorias", <Tags size={20} />, tx("menu.categories"))}
              {item("/aniversarios", <Cake size={20} />, tx("menu.birthdays"))}

              <hr className={styles.divider} />
              {item("/ajuda", <CircleHelp size={20} />, tx("menu.help"))}
              {item("/sobre", <Info size={20} />, tx("menu.about"))}
              {item("/missao", <HandHeart size={20} />, tx("menu.mission"))}

              <hr className={styles.divider} />
              {item("/configuracoes", <Settings size={20} />, tx("menu.settings"))}

              <hr className={styles.divider} />
              <button type="button" className={styles.link} onClick={() => themePreference.save(dark ? "light" : "dark")}>
                <span className={styles.icon}>{dark ? <Sun size={20} /> : <Moon size={20} />}</span>
                <span className={styles.label}>{dark ? tx("menu.lightMode") : tx("menu.darkMode")}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
