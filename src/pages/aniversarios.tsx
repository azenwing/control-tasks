import { useState } from "react";
import { Helmet } from "react-helmet";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useBirthdaysStore } from "../helpers/useBirthdaysStore";
import { holidaysOf } from "../helpers/holidays";
import { countries, useCountry } from "../helpers/country";
import styles from "./aniversarios.module.css";

const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const label = (md: string) => `${Number(md.slice(3))} de ${months[Number(md.slice(0, 2)) - 1]}`;

export default function AniversariosPage() {
  const b = useBirthdaysStore();
  const { country } = useCountry();
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const year = new Date().getFullYear();

  const add = () => {
    // day vem do campo de data (AAAA-MM-DD); só o mês e o dia importam.
    if (!day) return;
    b.addBirthday(name, day.slice(5));
    setName("");
    setDay("");
  };

  return (
    <>
      <Helmet>
        <title>Aniversários · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Datas especiais</p>
            <h1 className={styles.title}>Aniversários</h1>
          </div>
          <SideMenu />
        </header>

        <p className={styles.hint}>
          Os aniversários aparecem no widget com um chapeuzinho em cima do dia. Os feriados aparecem com um asterisco (*).
        </p>

        <section className={styles.card}>
          <div className={styles.cardHead}>Novo aniversário</div>
          <Input value={name} placeholder="Nome" onChange={(e) => setName(e.target.value)} />
          <Input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          <Button onClick={add} disabled={!name.trim() || !day}>
            <Plus size={16} /> Adicionar
          </Button>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>🥳 Aniversários</div>
          {b.birthdays.length === 0 && <p className={styles.hint}>Nenhum aniversário cadastrado ainda.</p>}
          <ul className={styles.list}>
            {b.birthdays.map((x) => (
              <li key={x.id} className={styles.item}>
                <span className={styles.date}>{label(x.date)}</span>
                <span className={styles.name}>{x.name}</span>
                <button type="button" aria-label="Excluir" className={styles.iconBtn} onClick={() => b.removeBirthday(x.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>* Feriados de {year} · {countries.find((c) => c.value === country)?.label}</div>
          <ul className={styles.list}>
            {holidaysOf(year).map((h) => (
              <li key={h.date} className={styles.item}>
                <span className={styles.date}>{label(h.date.slice(5))}</span>
                <span className={styles.name}>{h.name}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <BottomNav />
    </>
  );
}
