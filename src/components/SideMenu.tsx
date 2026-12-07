import { useState } from "react";
import { Link } from "react-router-dom";
import { Cake, Clock, Grid3x3, Heart, Menu, Palette, Tags, X } from "lucide-react";
import styles from "./SideMenu.module.css";

export function SideMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" aria-label="Abrir menu" className={styles.trigger} onClick={() => setOpen(true)}>
        <Menu size={22} />
      </button>
      {open && (
        <div className={styles.overlay} onClick={close}>
          <aside className={styles.panel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.head}>
              <span className={styles.brand}>Control Tasks</span>
              <button type="button" aria-label="Fechar menu" className={styles.trigger} onClick={close}>
                <X size={20} />
              </button>
            </div>
            <Link to="/objetivos" className={styles.link} onClick={close}><Grid3x3 size={18} /> Meus bingos e objetivos</Link>
            <Link to="/habitos" className={styles.link} onClick={close}><Heart size={18} /> Hábitos</Link>
            <Link to="/categorias" className={styles.link} onClick={close}><Tags size={18} /> Categorias</Link>
            <Link to="/horas-uteis" className={styles.link} onClick={close}><Clock size={18} /> Horas úteis por categoria</Link>
            <Link to="/aniversarios" className={styles.link} onClick={close}><Cake size={18} /> Aniversários e feriados</Link>
            <Link to="/tema" className={styles.link} onClick={close}><Palette size={18} /> Tema</Link>
          </aside>
        </div>
      )}
    </>
  );
}
