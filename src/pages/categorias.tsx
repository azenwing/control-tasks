import { useState } from "react";
import { Helmet } from "react-helmet";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { BottomNav } from "../components/BottomNav";
import { TopBar } from "../components/TopBar";
import { useTasksStore } from "../helpers/useTasksStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import styles from "./categorias.module.css";

// Cores do app primeiro, depois cores extras bem diferentes entre si.
const swatches = [
  "#ff0000", "#ff5d35", "#ccff00", "#000000", "#808080", "#e6e6e6",
  "#ff7eb6", "#ffc93c", "#3ddc97", "#4dabf7", "#9b6bff", "#8d6e63",
];

const luminance = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

export default function CategoriasPage() {
  const t = useTasksStore();
  const g = useGoalsStore();
  const [linking, setLinking] = useState<string | null>(null);
  const goalOptions = g.goals.filter((x) => g.goalOpen(x.id)).map((goal) => {
    const period = g.periods.find((p) => p.id === goal.periodId);
    return { id: goal.id, label: `${goal.emoji ? goal.emoji + " " : ""}${goal.title}${period ? " · " + period.name : ""}` };
  });
  const linkedLabel = (c: string) => goalOptions.find((o) => o.id === t.categoryGoals[c])?.label ?? null;
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [moveTo, setMoveTo] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(swatches[0]);

  // Avisos de contraste e de cor repetida (a cor vale para todas as tarefas da categoria na hora).
  const colorWarning = (cat: string) => {
    const color = t.colorOf(cat).toLowerCase();
    const same = t.categories.filter((o) => o !== cat && t.colorOf(o).toLowerCase() === color);
    if (same.length > 0) return `Mesma cor de ${same.join(", ")}: no calendário fica difícil separar.`;
    const l = luminance(color);
    if (l > 0.86) return "Cor bem clara: no tema claro os cartões ficam sutis.";
    if (l < 0.12) return "Cor bem escura: no tema escuro os cartões ficam sutis.";
    return null;
  };

  const countOf = (cat: string) => t.tasks.filter((x) => x.category === cat).length;
  const nameTaken = (n: string, except: string | null) => t.categories.some((c) => c === n && c !== except);

  const saveRename = (from: string) => {
    const n = draft.trim();
    if (!n || nameTaken(n, from)) return;
    t.renameCategory(from, n);
    setEditing(null);
  };

  const createNew = () => {
    const n = newName.trim();
    if (!n || nameTaken(n, null)) return;
    t.addCategory(n, newColor);
    setNewName("");
  };

  const confirmDelete = (name: string) => {
    const dest = moveTo ?? t.categories.find((c) => c !== name);
    if (!dest) return;
    t.removeCategory(name, dest);
    setDeleting(null);
    setMoveTo(null);
  };

  return (
    <>
      <Helmet>
        <title>Categorias · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <TopBar />
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Do seu jeito</p>
            <h1 className={styles.title}>Categorias</h1>
          </div>
        </header>

        <p className={styles.hint}>
          As categorias organizam as tarefas do calendário, como pessoal e trabalho. Mudar o nome ou a cor vale para todas as tarefas dela.
        </p>

        <section className={styles.card}>
          <ul className={styles.list}>
            {t.categories.map((c) => (
              <li key={c} className={styles.item}>
                <div className={styles.itemTop}>
                  <span className={styles.dot} style={{ background: t.colorOf(c) }} />
                  {editing === c ? (
                    <div className={styles.inline}>
                      <Input value={draft} onChange={(e) => setDraft(e.target.value)} />
                      <Button onClick={() => saveRename(c)}><Check size={16} /></Button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.name}>{c}</span>
                      <span className={styles.meta}>{countOf(c)} tarefas</span>
                      <button type="button" aria-label="Renomear" className={styles.iconBtn} onClick={() => { setEditing(c); setDraft(c); setDeleting(null); }}>
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Excluir categoria"
                        className={styles.iconBtn}
                        disabled={t.categories.length <= 1}
                        onClick={() => { setDeleting(c); setMoveTo(null); setEditing(null); }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
                {editing === c && nameTaken(draft.trim(), c) && <p className={styles.hint}>Já existe uma categoria com esse nome.</p>}
                <div className={styles.row}>
                  {swatches.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Cor ${color}`}
                      className={`${styles.swatch} ${t.colorOf(c).toLowerCase() === color ? styles.swatchOn : ""}`}
                      style={{ background: color }}
                      onClick={() => t.setCategoryColor(c, color)}
                    />
                  ))}
                  <label className={styles.customColor} aria-label={`Escolher outra cor para ${c}`}>
                    <input type="color" value={t.colorOf(c)} onChange={(e) => t.setCategoryColor(c, e.target.value)} />
                    Outra
                  </label>
                </div>
                {colorWarning(c) && <p className={styles.hint}>{colorWarning(c)}</p>}
                <button type="button" className={styles.linkBtn} onClick={() => setLinking(linking === c ? null : c)}>
                  {linkedLabel(c) ? `Objetivo ligado: ${linkedLabel(c)}` : "Ligar a um objetivo (opcional)"}
                </button>
                {linking === c && (
                  <div className={styles.confirm}>
                    <p className={styles.hint}>
                      Novas tarefas criadas com esta categoria selecionada já vêm ligadas ao objetivo escolhido.
                    </p>
                    {goalOptions.length === 0 ? (
                      <p className={styles.hint}>Crie um bingo com objetivos primeiro, pelo menu lateral.</p>
                    ) : (
                      <div className={styles.row}>
                        <button
                          type="button"
                          className={`${styles.pill} ${!t.categoryGoals[c] ? styles.pillActive : ""}`}
                          onClick={() => { t.setCategoryGoal(c, null); setLinking(null); }}
                        >
                          Sem objetivo
                        </button>
                        {goalOptions.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            className={`${styles.pill} ${t.categoryGoals[c] === o.id ? styles.pillActive : ""}`}
                            onClick={() => { t.setCategoryGoal(c, o.id); setLinking(null); }}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {deleting === c && (
                  <div className={styles.confirm}>
                    <p className={styles.hint}>
                      {countOf(c) > 0 ? `As ${countOf(c)} tarefas desta categoria vão para:` : "Esta categoria não tem tarefas. Excluir mesmo assim?"}
                    </p>
                    {countOf(c) > 0 && (
                      <div className={styles.row}>
                        {t.categories.filter((o) => o !== c).map((o) => (
                          <button
                            key={o}
                            type="button"
                            className={`${styles.pill} ${(moveTo ?? t.categories.find((x) => x !== c)) === o ? styles.pillActive : ""}`}
                            onClick={() => setMoveTo(o)}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className={styles.inline}>
                      <Button onClick={() => confirmDelete(c)}>Excluir categoria</Button>
                      <Button variant="outline" onClick={() => setDeleting(null)}>Cancelar</Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>Nova categoria</div>
          <Input value={newName} placeholder="Ex.: Estudos, Casa, Saúde" onChange={(e) => setNewName(e.target.value)} />
          {nameTaken(newName.trim(), null) && <p className={styles.hint}>Já existe uma categoria com esse nome.</p>}
          <div className={styles.row}>
            {swatches.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Cor ${color}`}
                className={`${styles.swatch} ${newColor === color ? styles.swatchOn : ""}`}
                style={{ background: color }}
                onClick={() => setNewColor(color)}
              />
            ))}
            <label className={styles.customColor} aria-label="Escolher outra cor">
              <input type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
              Outra
            </label>
          </div>
          <Button onClick={createNew}><Plus size={16} /> Criar categoria</Button>
        </section>
      </div>
      <BottomNav active="categorias" />
    </>
  );
}
