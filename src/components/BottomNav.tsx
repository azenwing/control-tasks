import { CalendarDays, Heart, ListChecks, Plus, Tags } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTasksStore } from "../helpers/useTasksStore";
import { useCategoryFilter } from "../helpers/useCategoryFilter";
import { dateUtils } from "../helpers/dateUtils";
import styles from "./BottomNav.module.css";

type Active = "hoje" | "calendario" | "habitos" | "categorias";
type Props = { active?: Active };

// Cápsula flutuante com o + no centro. Fica no fim da coluna do app (não cobre o conteúdo).
export function BottomNav({ active }: Props) {
  const navigate = useNavigate();
  const { categories } = useTasksStore();
  const { filter } = useCategoryFilter(categories);
  const cls = (a: Active) => `${styles.item} ${active === a ? styles.itemActive : ""}`;

  const add = () =>
    navigate(`/tarefa?dia=${dateUtils.today()}${filter ? `&cat=${encodeURIComponent(filter)}` : ""}`);

  return (
    <div className={styles.wrap}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <Link to="/" className={cls("hoje")} aria-label="Início">
          <CalendarDays size={22} />
          <span>Início</span>
        </Link>
        <Link to="/calendario" className={cls("calendario")} aria-label="Dia">
          <ListChecks size={22} />
          <span>Dia</span>
        </Link>
        <button type="button" className={styles.add} onClick={add} aria-label="Nova tarefa">
          <Plus size={28} strokeWidth={2.5} />
        </button>
        <Link to="/habitos" className={cls("habitos")} aria-label="Hábitos">
          <Heart size={22} />
          <span>Hábitos</span>
        </Link>
        <Link to="/categorias" className={cls("categorias")} aria-label="Categorias">
          <Tags size={22} />
          <span>Categorias</span>
        </Link>
      </nav>
    </div>
  );
}
