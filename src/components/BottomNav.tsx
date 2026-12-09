import { CalendarDays, Heart, ListChecks, Lock, Plus, Tags } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTasksStore } from "../helpers/useTasksStore";
import { useCategoryFilter } from "../helpers/useCategoryFilter";
import { dateUtils } from "../helpers/dateUtils";
import { showLocked } from "../helpers/locked";
import { tx } from "../i18n";
import styles from "./BottomNav.module.css";

type Active = "hoje" | "calendario" | "habitos" | "categorias";
type Props = { active?: Active };

// Cápsula com o + no centro, só com ícones: Dia | Início | + | Hábitos (trancado) | área nova (trancada).
// Fica no fim da coluna do app (não cobre o conteúdo).
export function BottomNav({ active }: Props) {
  const navigate = useNavigate();
  const { categories } = useTasksStore();
  const { filter } = useCategoryFilter(categories);
  const cls = (a: Active) => `${styles.item} ${active === a ? styles.itemActive : ""}`;

  const add = () =>
    navigate(`/tarefa?dia=${dateUtils.today()}${filter ? `&cat=${encodeURIComponent(filter)}` : ""}`);

  return (
    <div className={styles.wrap}>
      <nav className={styles.nav} aria-label={tx("nav.main")}>
        <Link to={`/calendario?dia=${dateUtils.today()}`} className={cls("calendario")} aria-label={tx("nav.day")} title={tx("nav.day")}>
          <ListChecks size={24} />
        </Link>
        <Link to="/" className={cls("hoje")} aria-label={tx("nav.home")} title={tx("nav.home")}>
          <CalendarDays size={24} />
        </Link>
        <button type="button" className={styles.add} onClick={add} aria-label={tx("nav.new")}>
          <Plus size={28} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          className={`${styles.item} ${styles.itemLocked}`}
          onClick={() => showLocked(tx("menu.habits"))}
          aria-label={tx("nav.habits")}
          title={tx("nav.habits")}
        >
          <Heart size={24} />
          <Lock size={11} className={styles.lockBadge} />
        </button>
        {/* Este botão vai virar outra área; por enquanto fica trancado (Categorias continua no menu lateral). */}
        <button
          type="button"
          className={`${styles.item} ${styles.itemLocked}`}
          onClick={() => showLocked()}
          aria-label={tx("nav.soon")}
          title={tx("nav.soon")}
        >
          <Tags size={24} />
          <Lock size={11} className={styles.lockBadge} />
        </button>
      </nav>
    </div>
  );
}
