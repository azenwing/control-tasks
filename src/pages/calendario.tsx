import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Heart, Pencil, Plus, Repeat as RepeatIcon, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { EmojiPicker } from "../components/EmojiPicker";
import { RepeatPicker } from "../components/RepeatPicker";
import { useWorkHours } from "../helpers/useWorkHours";
import { useTasksStore } from "../helpers/useTasksStore";
import type { Mood, Repeat, Task } from "../helpers/useTasksStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { dateUtils } from "../helpers/dateUtils";
import { googleCalendarLink, openExternal } from "../helpers/googleCalendarLink";
import styles from "./calendario.module.css";

const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
const durations = [15, 30, 60, 90, 120, 180];
const durationLabel = (m: number) => (m < 60 ? `${m}min` : dateUtils.formatHours(m / 60));
const moods: { value: Mood; label: string }[] = [
  { value: null, label: "Neutra" },
  { value: "quero", label: "Quero muito" },
  { value: "nao", label: "Sem vontade" },
];
export default function CalendarioPage() {
  const { hours: DAY_HOURS } = useWorkHours();
  const t = useTasksStore();
  const g = useGoalsStore();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(dateUtils.today());
  const [filter, setFilter] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [emoji, setEmoji] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<Repeat | null>(null);
  const [taskDate, setTaskDate] = useState(dateUtils.today());

  const [title, setTitle] = useState("");
  const [goalId, setGoalId] = useState<string | null>(null);
  const [category, setCategory] = useState("Pessoal");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [mood, setMood] = useState<Mood>(null);
  const [fixed, setFixed] = useState(false);
  const [newCat, setNewCat] = useState("");

  const colorOf = t.colorOf;
  const cells = useMemo(() => dateUtils.monthMatrix(year, month), [year, month]);
  const today = dateUtils.today();

  const visible = t.tasks.filter((x) => filter === null || x.category === filter);
  const dayTasks = visible
    .filter((x) => x.date === selected)
    .sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99"));
  const dayHours = dayTasks.filter((x) => !x.done).reduce((sum, x) => sum + x.durationMin / 60, 0);

  const goalOptions = g.goals.map((goal) => {
    const period = g.periods.find((p) => p.id === goal.periodId);
    return { id: goal.id, label: `${period ? period.name + " · " : ""}${goal.title}` };
  });
  const goalLabel = (id: string | null) => goalOptions.find((o) => o.id === id)?.label ?? "Sem objetivo";
  const chosenGoal = goalId ?? goalOptions[0]?.id ?? null;

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const save = () => {
    const name = title.trim();
    if (!name || !chosenGoal) return;
    const data = {
      title: name,
      goalId: chosenGoal,
      category,
      date: taskDate || selected,
      startTime: startTime || null,
      durationMin: duration,
      mood,
      fixed,
      emoji,
      repeat,
    };
    if (editingId) t.updateTask(editingId, data);
    else t.addTask(data);
    if (data.date !== selected) setSelected(data.date);
    setEditingId(null);
    setEmoji(null);
    setRepeat(null);
    setTitle("");
    setStartTime("");
    setMood(null);
    setFixed(false);
    setAdding(false);
  };

  const startNew = () => {
    setEditingId(null);
    setTitle("");
    setEmoji(null);
    setRepeat(null);
    setStartTime("");
    setMood(null);
    setFixed(false);
    setTaskDate(selected);
    setAdding(true);
  };

  const startEdit = (x: Task) => {
    setEditingId(x.id);
    setTitle(x.title);
    setEmoji(x.emoji ?? null);
    setRepeat(x.repeat ?? null);
    setGoalId(x.goalId);
    setCategory(x.category);
    setStartTime(x.startTime ?? "");
    setDuration(x.durationMin);
    setMood(x.mood);
    setFixed(x.fixed);
    setTaskDate(x.date);
    setAdding(true);
  };

  return (
    <>
      <Helmet>
        <title>Calendário · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Tarefas com data e hora</p>
            <h1 className={styles.title}>Calendário</h1>
          </div>
          <SideMenu />
        </header>

        <div className={styles.row}>
          <button type="button" className={`${styles.pill} ${filter === null ? styles.pillActive : ""}`} onClick={() => setFilter(null)}>
            Todas
          </button>
          {t.categories.map((c) => (
            <button key={c} type="button" className={`${styles.pill} ${filter === c ? styles.pillActive : ""}`} onClick={() => setFilter(c)}>
              <span className={styles.dot} style={{ background: colorOf(c) }} /> {c}
            </button>
          ))}
        </div>

        <section className={styles.card}>
          <div className={styles.monthHead}>
            <button type="button" aria-label="Mês anterior" className={styles.iconBtn} onClick={() => shiftMonth(-1)}>
              <ChevronLeft size={20} />
            </button>
            <span className={styles.monthTitle}>{dateUtils.monthTitle(year, month)}</span>
            <button type="button" aria-label="Próximo mês" className={styles.iconBtn} onClick={() => shiftMonth(1)}>
              <ChevronRight size={20} />
            </button>
          </div>
          <div className={styles.week}>
            {weekdays.map((d, i) => (
              <span key={i} className={styles.weekday}>{d}</span>
            ))}
          </div>
          <div className={styles.days}>
            {cells.map((iso, i) => {
              if (!iso) return <span key={i} />;
              const cats = Array.from(new Set(visible.filter((x) => x.date === iso).map((x) => x.category))).slice(0, 3);
              return (
                <button
                  key={iso}
                  type="button"
                  className={`${styles.day} ${iso === selected ? styles.daySel : ""} ${iso === today ? styles.dayToday : ""}`}
                  onClick={() => setSelected(iso)}
                >
                  <span>{Number(iso.slice(8))}</span>
                  <span className={styles.dots}>
                    {cats.map((c) => (
                      <span key={c} className={styles.dot} style={{ background: colorOf(c) }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.capital}>{dateUtils.longDate(selected)}</span>
            <span className={dayHours > DAY_HOURS ? styles.over : styles.count}>{dateUtils.formatHours(dayHours)}</span>
          </div>
          {dayTasks.length === 0 && <p className={styles.hint}>Nada planejado para este dia.</p>}
          <ul className={styles.list}>
            {dayTasks.map((x) => (
              <li key={x.id} className={styles.task}>
                <button
                  type="button"
                  aria-label="Concluir"
                  className={`${styles.check} ${x.done ? styles.checkDone : ""}`}
                  onClick={() => t.toggleTask(x.id)}
                >
                  {x.done && <Check size={14} />}
                </button>
                <div className={styles.taskText}>
                  <span className={x.done ? styles.titleDone : styles.taskTitle}>{x.emoji ? `${x.emoji} ` : ""}{x.title}</span>
                  <span className={styles.meta}>
                    <span className={styles.dot} style={{ background: colorOf(x.category) }} /> {x.category} · {goalLabel(x.goalId)}
                    {x.repeat && (
                      <>
                        {" · "}<RepeatIcon size={11} /> {dateUtils.repeatLabel(x.repeat.every, x.repeat.unit)}
                      </>
                    )}
                  </span>
                </div>
                <div className={styles.side}>
                  <span className={styles.time}>{x.startTime ?? "sem hora"}</span>
                  <span className={styles.meta}>{durationLabel(x.durationMin)}</span>
                  {x.mood === "quero" && <Heart size={13} className={styles.want} />}
                </div>
                <a
                  href={googleCalendarLink(x, goalLabel(x.goalId))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={openExternal}
                  aria-label="Adicionar ao Google Agenda"
                  title="Adicionar ao Google Agenda"
                  className={styles.iconBtn}
                >
                  <CalendarPlus size={15} />
                </a>
                <button type="button" aria-label="Editar" className={styles.iconBtn} onClick={() => startEdit(x)}>
                  <Pencil size={15} />
                </button>
                <button type="button" aria-label="Excluir" className={styles.iconBtn} onClick={() => t.removeTask(x.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>

          {!adding ? (
            <Button onClick={startNew}>
              <Plus size={16} /> Nova tarefa neste dia
            </Button>
          ) : (
            <div className={styles.form}>
              <p className={styles.label}>{editingId ? "Editando tarefa" : "Nova tarefa"}</p>
              <div className={styles.inline}>
                <EmojiPicker value={emoji} onChange={setEmoji} />
                <Input value={title} placeholder="O que precisa ser feito?" onChange={(e) => setTitle(e.target.value)} />
              </div>

              <p className={styles.label}>Data</p>
              <Input type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} />

              <p className={styles.label}>Repetição</p>
              <RepeatPicker value={repeat} onChange={setRepeat} />

              <p className={styles.label}>Objetivo ao qual ela pertence</p>
              {goalOptions.length === 0 ? (
                <p className={styles.hint}>Crie um bingo primeiro, pelo menu lateral, para vincular a tarefa a um objetivo.</p>
              ) : (
                <div className={styles.row}>
                  {goalOptions.map((o) => (
                    <button key={o.id} type="button" className={`${styles.pill} ${chosenGoal === o.id ? styles.pillActive : ""}`} onClick={() => setGoalId(o.id)}>
                      {o.label}
                    </button>
                  ))}
                </div>
              )}

              <p className={styles.label}>Categoria</p>
              <div className={styles.row}>
                {t.categories.map((c) => (
                  <button key={c} type="button" className={`${styles.pill} ${category === c ? styles.pillActive : ""}`} onClick={() => setCategory(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <div className={styles.inline}>
                <Input value={newCat} placeholder="Nova categoria" onChange={(e) => setNewCat(e.target.value)} />
                <Button
                  variant="outline"
                  onClick={() => {
                    const n = newCat.trim();
                    if (!n) return;
                    t.addCategory(n);
                    setCategory(n);
                    setNewCat("");
                  }}
                >
                  Criar
                </Button>
              </div>

              <Link to="/categorias" className={styles.manageLink}>Renomear, trocar cores ou excluir categorias</Link>

              <p className={styles.label}>Hora de início (opcional)</p>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />

              <p className={styles.label}>Duração</p>
              <div className={styles.row}>
                {durations.map((m) => (
                  <button key={m} type="button" className={`${styles.pill} ${duration === m ? styles.pillActive : ""}`} onClick={() => setDuration(m)}>
                    {durationLabel(m)}
                  </button>
                ))}
              </div>

              <p className={styles.label}>Vontade</p>
              <div className={styles.row}>
                {moods.map((m) => (
                  <button key={m.label} type="button" className={`${styles.pill} ${mood === m.value ? styles.pillActive : ""}`} onClick={() => setMood(m.value)}>
                    {m.label}
                  </button>
                ))}
              </div>

              <button type="button" className={`${styles.pill} ${fixed ? styles.pillActive : ""}`} onClick={() => setFixed((v) => !v)}>
                Tem prazo ou horário fixo (não remanejar)
              </button>

              <div className={styles.inline}>
                <Button onClick={save}>{editingId ? "Salvar alterações" : "Salvar tarefa"}</Button>
                <Button variant="outline" onClick={() => { setAdding(false); setEditingId(null); }}>Cancelar</Button>
              </div>
            </div>
          )}
        </section>
      </div>
      <BottomNav active="calendario" />
    </>
  );
}
