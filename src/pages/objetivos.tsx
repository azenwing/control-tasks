import { useState } from "react";
import { Helmet } from "react-helmet";
import { Check, Pencil, Plus, Trash2, Sparkles } from "lucide-react";
import { confirmAction } from "../components/ConfirmDialog";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { BottomNav } from "../components/BottomNav";
import { TopBar } from "../components/TopBar";
import { EmojiPicker } from "../components/EmojiPicker";
import { TemplatePicker } from "../components/TemplatePicker";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { useHabitsStore } from "../helpers/useHabitsStore";
import { vidaPersonal } from "../helpers/vidaPersonal";
import { dateUtils } from "../helpers/dateUtils";
import { DAILY_GOAL_NAME, isClosed } from "../helpers/useGoalsStore";
import type { BingoSize, Item, Level, Period, PeriodKind } from "../helpers/useGoalsStore";
import styles from "./objetivos.module.css";

const levelLabel: Record<Level, string> = {
  metona: "Metona · mensal",
  meta: "Meta · semanal",
  metinha: "Metinha · diária",
};
const childLabel: Record<Level, string> = {
  metona: "Nova meta da semana",
  meta: "Nova metinha do dia",
  metinha: "",
};
const kindLabel: Record<PeriodKind, string> = { ano: "1 ano", "5anos": "5 anos", "10anos": "10 anos" };
const sizes: BingoSize[] = [3, 5, 7];
const sizeLabel = (n: number) => `${n}×${n} · ${n * n - 1} objetivos`;

export default function ObjetivosPage() {
  const s = useGoalsStore();
  const hab = useHabitsStore();
  const period = s.periods.find((p) => p.id === s.activePeriodId) ?? s.periods[0] ?? null;
  const goals = s.goals.filter((g) => g.periodId === period?.id && g.kind === "normal");
  const vida = s.goals.find((g) => g.periodId === period?.id && g.kind === "vida") ?? null;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newPeriod, setNewPeriod] = useState(false);
  const available = s.yearsAvailable();
  const [pYear, setPYear] = useState<number | null>(null);
  const [pSize, setPSize] = useState<BingoSize>(5);
  const [addingGoal, setAddingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState("");
  const [goalEmoji, setGoalEmoji] = useState<string | null>(null);
  const [showTpl, setShowTpl] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editEmoji, setEditEmoji] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [itemTitle, setItemTitle] = useState("");
  const [addTo, setAddTo] = useState<string | null>(null); // "root" ou id do item pai
  const [draft, setDraft] = useState("");

  const stats = (goalId: string) => {
    const its = s.items.filter((i) => i.goalId === goalId);
    const done = its.filter((i) => i.done).length;
    return { total: its.length, done, complete: its.length > 0 && done === its.length };
  };

  const size: BingoSize = period?.bingoSize ?? 5;
  const total = size * size;
  const center = (total - 1) / 2;
  const slots = total - 1;
  const shown = goals.slice(0, slots);
  const completeCount = shown.filter((g) => stats(g.id).complete).length;
  const bingoDone = slots > 0 && shown.length === slots && completeCount === slots;
  const vidaStats = vida ? stats(vida.id) : { total: 0, done: 0, complete: false };
  const vidaCalc = vida ? vidaPersonal.percent(s.items, vida.id, hab.habits, hab.logs, dateUtils.today()) : null;
  const vidaPct = vidaCalc ? vidaCalc.pct : 0;

  const everyGoal = vida ? [...goals, vida] : goals;
  const selected = everyGoal.find((g) => g.id === selectedId) ?? goals[0] ?? vida ?? null;
  const isVida = selected?.kind === "vida";
  // Ano que já terminou: bingo só para consulta.
  const closed = isClosed(period);

  // Apagar sempre pede confirmação.
  const deleteBingo = async (p: Period) => {
    const ok = await confirmAction({
      title: `Apagar o bingo ${p.name} e todos os objetivos dele?`,
      message: "As tarefas da agenda continuam, só perdem o objetivo ligado. Não dá para desfazer.",
    });
    if (ok) {
      s.removePeriod(p.id);
      setSelectedId(null);
    }
  };
  const deleteGoal = async (id: string, title: string) => {
    const ok = await confirmAction({ title: `Apagar o objetivo "${title}"?`, message: "Metonas, metas e metinhas dele também saem. Não dá para desfazer." });
    if (ok) {
      s.removeGoal(id);
      setSelectedId(null);
    }
  };
  const deleteItem = async (it: Item) => {
    const hasKids = s.items.some((i) => i.parentId === it.id);
    const ok = await confirmAction({
      title: `Apagar "${it.title}"?`,
      message: hasKids ? "Os itens dentro dele também saem. Não dá para desfazer." : "Não dá para desfazer.",
    });
    if (ok) s.removeItem(it.id);
  };

  const submitDraft = (goalId: string, parent: Item | null) => {
    const t = draft.trim();
    if (!t) return;
    s.addItem(goalId, parent ? parent.id : null, parent ? parent.level : null, t);
    setDraft("");
    setAddTo(null);
  };

  const renderAddRow = (goalId: string, parent: Item | null, label: string) => {
    const key = parent ? parent.id : "root";
    if (addTo !== key) {
      return (
        <button type="button" className={styles.addLink} onClick={() => { setAddTo(key); setDraft(""); }}>
          <Plus size={14} /> {label}
        </button>
      );
    }
    return (
      <div className={styles.addForm}>
        <Input value={draft} placeholder={label} onChange={(e) => setDraft(e.target.value)} />
        <Button onClick={() => submitDraft(goalId, parent)}>Adicionar</Button>
      </div>
    );
  };

  const renderBranch = (goalId: string, parentId: string | null) => (
    <ul className={styles.tree}>
      {s.items
        .filter((i) => i.goalId === goalId && i.parentId === parentId)
        .map((it) => (
          <li key={it.id} className={styles.node}>
            <div className={styles.nodeRow}>
              <button
                type="button"
                aria-label="Concluir"
                className={`${styles.check} ${it.done ? styles.checkDone : ""}`}
                onClick={() => !closed && s.toggleItem(it.id)}
                disabled={closed}
              >
                {it.done && <Check size={14} />}
              </button>
              <div className={styles.nodeText}>
                {editingItem === it.id ? (
                  <div className={styles.addForm}>
                    <Input value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} />
                    <Button onClick={() => { const v = itemTitle.trim(); if (v) s.updateItem(it.id, v); setEditingItem(null); }}>Salvar</Button>
                  </div>
                ) : (
                  <>
                    <span className={it.done ? styles.titleDone : styles.nodeTitle}>{it.title}</span>
                    <span className={styles.level}>{levelLabel[it.level]}</span>
                  </>
                )}
              </div>
              {!closed && (
                <>
                  <button type="button" aria-label="Editar" className={styles.iconBtn} onClick={() => { setEditingItem(it.id); setItemTitle(it.title); }}>
                    <Pencil size={15} />
                  </button>
                  <button type="button" aria-label="Excluir" className={styles.iconBtn} onClick={() => deleteItem(it)}>
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
            <div className={styles.children}>
              {it.level !== "metinha" && renderBranch(goalId, it.id)}
              {it.level !== "metinha" && !closed && renderAddRow(goalId, it, childLabel[it.level])}
            </div>
          </li>
        ))}
    </ul>
  );

  return (
    <>
      <Helmet>
        <title>Meus bingos · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <TopBar />
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Do macro ao micro</p>
            <h1 className={styles.title}>Meus bingos</h1>
          </div>
        </header>

        <div className={styles.periods}>
          {s.periods.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`${styles.pill} ${period?.id === p.id ? styles.pillActive : ""}`}
              onClick={() => { s.setActivePeriod(p.id); setSelectedId(null); }}
            >
              {p.year ? p.name : `${p.name} · ${kindLabel[p.kind]}`}
            </button>
          ))}
          <button type="button" className={styles.pill} onClick={() => setNewPeriod((v) => !v)}>
            <Plus size={14} /> Novo bingo
          </button>
        </div>

        {(newPeriod || s.periods.length === 0) && available.length === 0 && (
          <section className={styles.card}>
            <p className={styles.hint}>
              Cada bingo é de um ano do calendário. O de {new Date().getFullYear()} já existe; o de {new Date().getFullYear() + 1} pode ser
              criado a partir de 1º de dezembro.
            </p>
          </section>
        )}

        {(newPeriod || s.periods.length === 0) && available.length > 0 && (
          <section className={styles.card}>
            <p className={styles.hint}>Bingo de 1 ano, preso ao ano do calendário.</p>
            <div className={styles.row}>
              {available.map((y) => (
                <button key={y} type="button" className={`${styles.pill} ${(pYear ?? available[0]) === y ? styles.pillActive : ""}`} onClick={() => setPYear(y)}>
                  {y}
                </button>
              ))}
            </div>
            <div className={styles.row}>
              {sizes.map((n) => (
                <button key={n} type="button" className={`${styles.pill} ${pSize === n ? styles.pillActive : ""}`} onClick={() => setPSize(n)}>
                  {sizeLabel(n)}
                </button>
              ))}
            </div>
            <Button
              onClick={() => {
                if (s.addYearBingo(pYear ?? available[0], pSize)) {
                  setPYear(null);
                  setNewPeriod(false);
                  setSelectedId(null);
                }
              }}
            >
              Criar bingo {pYear ?? available[0]}
            </Button>
          </section>
        )}

        {period && (
          <>
            <section className={styles.card}>
              <div className={styles.cardHead}>
                <span>Bingo {period.name}</span>
                <span className={styles.count}>{completeCount}/{slots}</span>
              </div>
              {closed ? (
                <p className={styles.hint}>🔒 O ano de {period.name} terminou: este bingo fica só para consulta.</p>
              ) : (
                <div className={styles.row}>
                  {sizes.map((n) => (
                    <button key={n} type="button" className={`${styles.pill} ${size === n ? styles.pillActive : ""}`} onClick={() => s.setBingoSize(period.id, n)}>
                      {n}×{n}
                    </button>
                  ))}
                </div>
              )}
              <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                {Array.from({ length: total }).map((_, idx) => {
                  if (idx === center) {
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`${styles.cellCenter} ${vida && selected?.id === vida.id ? styles.cellSel : ""}`}
                        onClick={() => vida && setSelectedId(vida.id)}
                      >
                        <span>{vida?.title ?? DAILY_GOAL_NAME}</span>
                        <strong>{vidaPct}%</strong>
                      </button>
                    );
                  }
                  const g = shown[idx < center ? idx : idx - 1];
                  if (!g) {
                    return (
                      <button key={idx} type="button" className={styles.cellEmpty} onClick={() => !closed && setAddingGoal(true)} disabled={closed} aria-label="Novo objetivo">
                        <Plus size={16} />
                      </button>
                    );
                  }
                  const done = stats(g.id).complete;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      className={`${styles.cell} ${done ? styles.cellDone : ""} ${selected?.id === g.id ? styles.cellSel : ""}`}
                      onClick={() => setSelectedId(g.id)}
                    >
                      {g.emoji ? `${g.emoji} ` : ""}{g.title}
                    </button>
                  );
                })}
              </div>
              {bingoDone && (
                <p className={styles.win}><Sparkles size={16} /> Bingo completo!</p>
              )}
              {showTpl && (
                <TemplatePicker
                  periodId={period.id}
                  onCancel={() => setShowTpl(false)}
                  onDone={(id) => { setShowTpl(false); setAddingGoal(false); setSelectedId(id); }}
                />
              )}
              {addingGoal && !showTpl && (
                <div className={styles.addForm}>
                  <EmojiPicker value={goalEmoji} onChange={setGoalEmoji} />
                  <Input value={goalDraft} placeholder="Objetivo bem específico (ex.: emagrecer 10 kg de gordura)" onChange={(e) => setGoalDraft(e.target.value)} />
                  <Button
                    onClick={() => {
                      const t = goalDraft.trim();
                      if (!t || goals.length >= slots) return;
                      const id = s.addGoal(period.id, t, goalEmoji);
                      setSelectedId(id);
                      setGoalEmoji(null);
                      setGoalDraft("");
                      setAddingGoal(false);
                    }}
                  >
                    Criar
                  </Button>
                </div>
              )}
              {goals.length < slots && !showTpl && !closed && (
                <Button variant="outline" onClick={() => { setShowTpl(true); setAddingGoal(false); }}>
                  <Sparkles size={16} /> Escolher objetivo pronto
                </Button>
              )}
              {goals.length > slots && <p className={styles.hint}>Há mais objetivos do que casas. Aumente o bingo para ver todos.</p>}
              <p className={styles.hint}>
                A casa central é o {DAILY_GOAL_NAME}: recebe as tarefas sem objetivo e vale só pela porcentagem, no último dia do ano.
              </p>
              <button type="button" className={styles.deleteBingo} onClick={() => deleteBingo(period)}>
                <Trash2 size={15} /> Apagar bingo {period.name}
              </button>
            </section>

            {selected && (
              <section className={styles.card}>
                <div className={styles.cardHead}>
                  <span>{selected.emoji ? `${selected.emoji} ` : ""}{selected.title}</span>
                  {!closed && <button
                    type="button"
                    aria-label="Editar objetivo"
                    className={styles.iconBtn}
                    onClick={() => { setEditingGoal((v) => !v); setEditTitle(selected.title); setEditEmoji(selected.emoji ?? null); }}
                  >
                    <Pencil size={16} />
                  </button>}
                  {!isVida && !closed && (
                    <button type="button" aria-label="Excluir objetivo" className={styles.iconBtn} onClick={() => deleteGoal(selected.id, selected.title)}>
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                {editingGoal && (
                  <div className={styles.addForm}>
                    <EmojiPicker value={editEmoji} onChange={setEditEmoji} />
                    {!isVida && <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />}
                    <Button
                      onClick={() => {
                        const v = editTitle.trim();
                        s.updateGoal(selected.id, { emoji: editEmoji, ...(isVida || !v ? {} : { title: v }) });
                        setEditingGoal(false);
                      }}
                    >
                      Salvar
                    </Button>
                  </div>
                )}
                {isVida ? (
                  <>
                    <div className={styles.bar}><div className={styles.barFill} style={{ width: `${vidaPct}%` }} /></div>
                    <p className={styles.hint}>
                      Tarefas avulsas e hábitos. {vidaStats.done} de {vidaStats.total} tarefas concluídas e {vidaCalc?.habitDone ?? 0} de {vidaCalc?.habitExpected ?? 0} hábitos feitos nos últimos 30 dias.
                    </p>
                  </>
                ) : (
                  <p className={styles.hint}>
                    {stats(selected.id).done} de {stats(selected.id).total} concluídos. A casa acende quando tudo estiver feito.
                  </p>
                )}
                {renderBranch(selected.id, null)}
                {!closed && renderAddRow(selected.id, null, isVida ? "Nova tarefa avulsa" : "Nova metona do mês")}
              </section>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </>
  );
}
