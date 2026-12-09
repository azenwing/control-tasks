import { useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Battery, Coins, Lock, Trophy, UserRound } from "lucide-react";
import { SideMenu } from "./SideMenu";
import { useBattery } from "../helpers/useBattery";
import { useBackClose } from "../helpers/backButton";
import { showLocked } from "../helpers/locked";
import { tx } from "../i18n";
import styles from "./TopBar.module.css";

const presets = [20, 40, 60, 80, 100];

// Barra superior padrão de todas as telas, com o menu lateral sempre à esquerda.
// "full" (telas do menu inferior): menu | bateria | moedas | horas úteis | bingos | perfil.
// "simple" (demais telas): menu | bateria.
export function TopBar({ variant = "simple" }: { variant?: "full" | "simple" }) {
  const { battery, setBattery } = useBattery();
  const [open, setOpen] = useState(false);
  useBackClose(open, () => setOpen(false));

  return (
    <div className={styles.wrap}>
      <header className={styles.bar}>
        <SideMenu />
        <button
          type="button"
          className={styles.battery}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={tx("top.battery", { n: battery })}
        >
          <Battery size={18} /> {battery}%
        </button>
        <span className={styles.spacer} />
        {variant === "full" && (
          <>
            <button type="button" className={`${styles.round} ${styles.locked}`} onClick={() => showLocked("Moedas")} aria-label={tx("top.coins")}>
              <Coins size={19} />
              <Lock size={10} className={styles.lockBadge} />
            </button>
            <Link to="/horas-uteis" className={styles.round} aria-label={tx("top.hours")}>
              <BarChart3 size={19} />
            </Link>
            <Link to="/objetivos" className={styles.round} aria-label={tx("top.goals")}>
              <Trophy size={19} />
            </Link>
            <button type="button" className={`${styles.round} ${styles.locked}`} onClick={() => showLocked("Perfil")} aria-label={tx("top.profile")}>
              <UserRound size={19} />
              <Lock size={10} className={styles.lockBadge} />
            </button>
          </>
        )}
      </header>
      {open && (
        <div className={styles.presets} role="group" aria-label="Bateria de hoje">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={`${styles.preset} ${battery === p ? styles.presetOn : ""}`}
              onClick={() => {
                setBattery(p);
                setOpen(false);
              }}
            >
              {p}%
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
