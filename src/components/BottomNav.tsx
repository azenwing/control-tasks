import { CalendarDays, Home } from "lucide-react";
import { Link } from "react-router-dom";
import styles from "./BottomNav.module.css";

type Props = { active?: "hoje" | "calendario" };

export function BottomNav({ active }: Props) {
  return (
    <nav className={styles.nav}>
      <Link to="/" className={active === "hoje" ? styles.itemActive : styles.item}>
        <Home size={20} />Hoje
      </Link>
      <Link to="/calendario" className={active === "calendario" ? styles.itemActive : styles.item}>
        <CalendarDays size={20} />Calendário
      </Link>
    </nav>
  );
}
