import { useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "../components/Button";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { useHabitsStore } from "../helpers/useHabitsStore";
import type { NewHabit } from "../helpers/useHabitsStore";
import { skincareCatalog } from "../helpers/skincareCatalog";
import type { Area, Moment, Profile } from "../helpers/skincareCatalog";
import styles from "./habitos.skincare.module.css";

const areas: Area[] = ["facial", "corporal1", "corporal2"];
const moments: Moment[] = ["manha", "noite"];
const momentLabel: Record<Moment, string> = { manha: "Manhã", noite: "Noite" };
const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
const levels: { value: Profile["level"]; label: string }[] = [
  { value: "minimo", label: "Mínimo · até 3 etapas" },
  { value: "moderado", label: "Moderado · até 5" },
  { value: "completo", label: "Completo · até 8" },
];
const sensitivities: { value: Profile["sensitivity"]; label: string }[] = [
  { value: "baixa", label: "Baixa" },
  { value: "media", label: "Média" },
  { value: "alta", label: "Alta" },
];

export default function SkincarePage() {
  const h = useHabitsStore();
  const { profile } = h;
  const [created, setCreated] = useState<number | null>(null);

  const routine = skincareCatalog.buildRoutine(profile);
  const total = areas.reduce((n, a) => n + moments.reduce((m, mo) => m + routine[a][mo].length, 0), 0);

  const create = () => {
    const list: NewHabit[] = [];
    for (const area of areas) {
      for (const mo of moments) {
        for (const st of routine[area][mo]) {
          list.push({
            title: `${skincareCatalog.stepLabel[st.product.step]} · ${st.product.name}`,
            area,
            moment: mo,
            days: st.days,
            productId: st.product.id,
            source: "skincare",
          });
        }
      }
    }
    h.replaceSkincareHabits(list);
    setCreated(list.length);
  };

  const daysText = (days: number[]) => (days.length === 7 ? "todo dia" : days.map((d) => weekdays[d]).join(" "));

  return (
    <>
      <Helmet>
        <title>Skincare · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <Link to="/habitos" className={styles.back}><ArrowLeft size={14} /> Hábitos</Link>
            <h1 className={styles.title}>Skincare</h1>
          </div>
          <SideMenu />
        </header>

        <p className={styles.hint}>
          Sugestões gerais de organização da rotina, que não substituem orientação médica. Se você tem uma condição
          diagnosticada, vale combinar com dermatologista.
        </p>

        <section className={styles.card}>
          <div className={styles.cardHead}><span>1 · Seu perfil</span></div>
          <p className={styles.label}>Sensibilidade da pele</p>
          <div className={styles.row}>
            {sensitivities.map((s) => (
              <button key={s.value} type="button" className={`${styles.pill} ${profile.sensitivity === s.value ? styles.pillActive : ""}`} onClick={() => h.setProfile({ sensitivity: s.value })}>
                {s.label}
              </button>
            ))}
          </div>
          <p className={styles.hint}>Com sensibilidade alta, os produtos com ácido ficam fora da rotina.</p>
          <p className={styles.label}>Quantas etapas você aceita por rotina</p>
          <div className={styles.row}>
            {levels.map((l) => (
              <button key={l.value} type="button" className={`${styles.pill} ${profile.level === l.value ? styles.pillActive : ""}`} onClick={() => h.setProfile({ level: l.value })}>
                {l.label}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}><span>2 · Áreas e queixas</span></div>
          {areas.map((area) => {
            const on = profile.areas.includes(area);
            return (
              <div key={area} className={styles.area}>
                <div className={styles.areaHead}>
                  <span className={styles.areaName}>{skincareCatalog.areaLabel[area]}</span>
                  <button type="button" className={`${styles.pill} ${on ? styles.pillActive : ""}`} onClick={() => h.toggleArea(area)}>
                    {on ? "Incluída" : "Pulada"}
                  </button>
                </div>
                {area === "corporal2" && (
                  <p className={styles.hint}>Perguntas curtas e discretas. Você pode pular esta área sem responder nada.</p>
                )}
                {on && (
                  <div className={styles.row}>
                    {skincareCatalog.concernOptions[area].map((c) => (
                      <button
                        key={c.tag}
                        type="button"
                        className={`${styles.pill} ${profile.concerns[area].includes(c.tag) ? styles.pillActive : ""}`}
                        onClick={() => h.toggleConcern(area, c.tag)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}><span>3 · Produtos que você já tem</span></div>
          <p className={styles.hint}>Os que você marcar entram primeiro na rotina.</p>
          <div className={styles.row}>
            {skincareCatalog.products.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.pill} ${profile.owned.includes(p.id) ? styles.pillActive : ""}`}
                onClick={() => h.toggleOwned(p.id)}
              >
                {p.brand} · {p.name}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}><span>4 · Sua rotina sugerida</span></div>
          {total === 0 && <p className={styles.hint}>Inclua pelo menos uma área para ver a rotina.</p>}
          {areas.map((area) =>
            moments.map((mo) => {
              const steps = routine[area][mo];
              if (steps.length === 0) return null;
              return (
                <div key={`${area}-${mo}`} className={styles.block}>
                  <p className={styles.label}>{skincareCatalog.areaLabel[area].split(" · ")[0]} · {momentLabel[mo]}</p>
                  <ol className={styles.steps}>
                    {steps.map((st) => (
                      <li key={st.product.id} className={styles.step}>
                        <span className={styles.stepName}>{skincareCatalog.stepLabel[st.product.step]}</span>
                        <span className={styles.stepProduct}>
                          {st.product.brand} · {st.product.name}
                          {profile.owned.includes(st.product.id) ? " (você tem)" : ""}
                        </span>
                        <span className={styles.meta}>{daysText(st.days)}{st.product.note ? ` · ${st.product.note}` : ""}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })
          )}
          <Button onClick={create} disabled={total === 0}>
            Criar hábitos desta rotina
          </Button>
          {created !== null && (
            <p className={styles.ok}>
              <Check size={14} /> {created} hábitos criados. Eles já aparecem em Hábitos e contam na casa extra do bingo.
            </p>
          )}
          <p className={styles.hint}>Criar de novo substitui só os hábitos de skincare. Os seus hábitos manuais ficam como estão.</p>
        </section>
      </div>
      <BottomNav />
    </>
  );
}
