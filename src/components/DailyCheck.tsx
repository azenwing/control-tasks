import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { useBattery } from "../helpers/useBattery";
import { kindOf, useTasksStore } from "../helpers/useTasksStore";
import type { Task } from "../helpers/useTasksStore";
import { dateUtils } from "../helpers/dateUtils";
import { useBackClose } from "../helpers/backButton";
import styles from "./DailyCheck.module.css";

// Ao abrir o app pela primeira vez no dia:
// 1º pop-up: bateria de hoje. 2º pop-up (se houver): tarefas de dias anteriores que não foram feitas,
// para remanejar (padrão) ou marcar como canceladas.
const KEY = "control-tasks:daily-check:v1";
const ONBOARDING_KEY = "control-tasks:onboarding:v1";
const presets = [20, 40, 60, 80, 100];

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

type Step = "none" | "battery" | "late";

export function DailyCheck() {
  const { battery, setBattery } = useBattery();
  const t = useTasksStore();
  const [step, setStep] = useState<Step>("none");
  const [late, setLate] = useState<Task[]>([]);
  const [picking, setPicking] = useState(false); // escolhendo as canceladas
  const [cancelled, setCancelled] = useState<string[]>([]);

  useEffect(() => {
    const check = () => {
      if (read(ONBOARDING_KEY) !== "feito") return; // as boas-vindas vêm antes
      const today = dateUtils.today();
      if (read(KEY) === today) return;
      try {
        localStorage.setItem(KEY, today);
      } catch {
        // mostra de novo na próxima abertura
      }
      setStep("battery");
    };
    check();
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("ct-onboarding-done", check);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("ct-onboarding-done", check);
    };
  }, []);

  const afterBattery = () => {
    const list = t.lateTasks().sort((a, b) => a.date.localeCompare(b.date) || (a.startTime ?? "99").localeCompare(b.startTime ?? "99"));
    if (list.length === 0) {
      setStep("none");
      return;
    }
    setLate(list);
    setPicking(false);
    setCancelled([]);
    setStep("late");
  };

  const finishLate = () => {
    const keep = late.filter((x) => !cancelled.includes(x.id)).map((x) => x.id);
    t.rescheduleLate(keep, cancelled);
    setStep("none");
  };

  // Voltar do Android: na bateria mantém o valor atual; nas tarefas, só fecha (elas continuam onde estão).
  useBackClose(step === "battery", afterBattery);
  useBackClose(step === "late", () => setStep("none"));

  if (step === "none") return null;

  if (step === "battery") {
    return (
      <div className={styles.overlay}>
        <div className={styles.box} role="dialog" aria-modal="true" aria-labelledby="ct-bat-title">
          <h2 id="ct-bat-title" className={styles.title}>Bom dia! Como está sua bateria hoje?</h2>
          <p className={styles.text}>Ela define quanto cabe no seu dia. Dá para mudar depois tocando na bateria no topo.</p>
          <div className={styles.presets}>
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.preset} ${battery === p ? styles.presetOn : ""}`}
                onClick={() => {
                  setBattery(p);
                  afterBattery();
                }}
              >
                {p}%
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const toggle = (id: string) => setCancelled((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const keepCount = late.length - cancelled.length;

  return (
    <div className={styles.overlay}>
      <div className={`${styles.box} ${styles.boxTall}`} role="dialog" aria-modal="true" aria-labelledby="ct-late-title">
        <h2 id="ct-late-title" className={styles.title}>
          {late.length === 1 ? "1 evento ficou para trás" : `${late.length} eventos ficaram para trás`}
        </h2>
        <p className={styles.text}>
          {picking
            ? "Toque nos eventos que foram cancelados. Os outros vão ser remanejados para os próximos dias com espaço."
            : "Tudo bem. Remaneje para os próximos dias com espaço, ou marque antes os que foram cancelados."}
        </p>
        <ul className={styles.list}>
          {late.map((x) => {
            const off = cancelled.includes(x.id);
            return (
              <li key={x.id}>
                <button
                  type="button"
                  className={`${styles.item} ${off ? styles.itemOff : ""}`}
                  style={{ "--cat": t.colorOf(x.category) } as CSSProperties}
                  onClick={() => picking && toggle(x.id)}
                  disabled={!picking}
                  aria-pressed={picking ? off : undefined}
                >
                  {picking && <span className={`${styles.check} ${off ? styles.checkOn : ""}`}>{off && <Check size={14} strokeWidth={3} />}</span>}
                  <span className={styles.emoji}>{x.emoji || kindOf(x.kind).emoji}</span>
                  <span className={styles.itemText}>
                    <strong>{x.title}</strong>
                    <small>
                      {dateUtils.fromISO(x.date).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}
                      {x.startTime ? ` · ${x.startTime}` : ""} · {x.category}
                      {off ? " · cancelado" : ""}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={styles.actions}>
          {!picking ? (
            <button type="button" className={styles.ghost} onClick={() => setPicking(true)}>
              Cancelar eventos
            </button>
          ) : (
            <button type="button" className={styles.ghost} onClick={() => { setPicking(false); setCancelled([]); }}>
              Desmarcar
            </button>
          )}
          <button type="button" className={styles.main} onClick={finishLate}>
            {keepCount === 0 ? "Concluir" : "Remanejar eventos"}
          </button>
        </div>
      </div>
    </div>
  );
}
