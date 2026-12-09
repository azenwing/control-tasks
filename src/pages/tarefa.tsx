import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Helmet } from "react-helmet";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Heart,
  Lock,
  MapPin,
  Repeat as RepeatIcon,
  Shapes,
  Shuffle,
  Tags,
  Target,
  Timer,
  Trash2,
} from "lucide-react";
import { Input } from "../components/Input";
import { EmojiPicker } from "../components/EmojiPicker";
import { RepeatPicker } from "../components/RepeatPicker";
import { taskKinds, useTasksStore } from "../helpers/useTasksStore";
import type { Mood, Repeat, Task, TaskKind } from "../helpers/useTasksStore";
import { useGoalsStore } from "../helpers/useGoalsStore";
import { dateUtils } from "../helpers/dateUtils";
import { googleCalendarLink, openExternal } from "../helpers/googleCalendarLink";
import { goBackOr } from "../helpers/backButton";
import styles from "./tarefa.module.css";

const durations = [15, 30, 60, 90, 120, 180];
const durationLabel = (m: number) => (m < 60 ? `${m}min` : dateUtils.formatHours(m / 60));
const moods: { value: Mood; label: string }[] = [
  { value: null, label: "Neutra" },
  { value: "quero", label: "Quero muito" },
  { value: "nao", label: "Sem vontade" },
];

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const shortDate = (iso: string) =>
  dateUtils.fromISO(iso).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });

function Row({ icon, label, children, right }: { icon: ReactNode; label: string; children?: ReactNode; right?: ReactNode }) {
  return (
    <div className={styles.row}>
      <div className={styles.rowHead}>
        <span className={styles.rowIcon}>{icon}</span>
        <span className={styles.rowLabel}>{label}</span>
        {right}
      </div>
      {children && <div className={styles.rowBody}>{children}</div>}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`${styles.switch} ${on ? styles.switchOn : ""}`}
      onClick={() => onChange(!on)}
    >
      <span className={styles.knob} />
    </button>
  );
}

// Tela cheia para criar ou editar uma tarefa/evento.
// /tarefa?id=ID edita; /tarefa?dia=AAAA-MM-DD&cat=Categoria cria uma nova.
export default function TarefaPage() {
  const t = useTasksStore();
  const g = useGoalsStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const editing: Task | undefined = useMemo(() => t.tasks.find((x) => x.id === params.get("id")), []); // eslint-disable-line react-hooks/exhaustive-deps
  const startDay = (() => {
    const d = params.get("dia");
    return d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : dateUtils.today();
  })();
  const startCat = (() => {
    const c = params.get("cat");
    if (editing) return editing.category;
    if (c && t.categories.includes(c)) return c;
    return t.categories.includes("Pessoal") ? "Pessoal" : t.categories[0] ?? "Pessoal";
  })();
  const linkedGoal = (c: string) => {
    const id = t.categoryGoals[c];
    return id && g.goalOpen(id) ? id : null;
  };

  const [title, setTitle] = useState(editing?.title ?? "");
  const [emoji, setEmoji] = useState<string | null>(editing?.emoji ?? null);
  const [category, setCategory] = useState(startCat);
  const [goalId, setGoalId] = useState<string | null>(editing ? editing.goalId : linkedGoal(startCat));
  const [date, setDate] = useState(editing?.date ?? startDay);
  const [allDay, setAllDay] = useState(editing ? !editing.startTime : false);
  const [startTime, setStartTime] = useState(editing?.startTime ?? "09:00");
  const [duration, setDuration] = useState(editing?.durationMin ?? 60);
  const [customDur, setCustomDur] = useState(editing ? !durations.includes(editing.durationMin) : false);
  const [kind, setKind] = useState<TaskKind>(editing?.kind ?? "tarefa");
  const [presencial, setPresencial] = useState(!!editing?.presencial);
  const [floating, setFloating] = useState(!!editing?.floating);
  const [repeat, setRepeat] = useState<Repeat | null>(editing?.repeat ?? null);
  const [mood, setMood] = useState<Mood>(editing?.mood ?? null);
  const [fixed, setFixed] = useState(!!editing?.fixed);
  const [done, setDone] = useState(!!editing?.done);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Objetivos do bingo do ano da tarefa aparecem primeiro.
  const eventYear = Number((floating ? dateUtils.today() : date).slice(0, 4));
  const yearOf = (periodId: string) => g.periods.find((p) => p.id === periodId)?.year ?? 0;
  // Bingos de anos que já terminaram não recebem eventos novos (só o objetivo que a tarefa já tinha continua aparecendo).
  const goalOptions = g.goals
    .filter((x) => g.goalOpen(x.id) || (editing && editing.goalId === x.id))
    .sort((a, b) => Number(yearOf(b.periodId) === eventYear) - Number(yearOf(a.periodId) === eventYear))
    .map((goal) => {
      const period = g.periods.find((p) => p.id === goal.periodId);
      return { id: goal.id, label: `${goal.emoji ? goal.emoji + " " : ""}${goal.title}${period ? " · " + period.name : ""}` };
    });
  // Sem objetivo escolhido: vai para o "Dia a dia" do bingo do ano da tarefa (ou do ano atual, se esse ano não tiver bingo).
  const chosenGoal = goalId && g.goals.some((x) => x.id === goalId) ? goalId : g.dailyGoalFor(floating ? dateUtils.today() : date);
  const endTime = toHHMM(toMin(startTime) + duration);

  const pickCategory = (c: string) => {
    setCategory(c);
    const linked = linkedGoal(c);
    if (linked) setGoalId(linked);
  };

  // Cancelar e Salvar voltam para a tela de onde a tarefa foi aberta.
  const close = (day: string) => goBackOr(navigate, `/calendario?dia=${day}`);

  const save = () => {
    const name = title.trim();
    if (!name) return;
    const data = {
      title: name,
      goalId: chosenGoal,
      category,
      date,
      startTime: allDay || floating ? null : startTime,
      durationMin: duration,
      mood,
      fixed: floating ? false : fixed,
      emoji,
      repeat,
      kind,
      presencial,
      floating,
    };
    if (editing) {
      t.updateTask(editing.id, data);
      // Concluir pelo toggleTask mantém a regra das tarefas que se repetem (gera a próxima).
      if (done !== editing.done) t.toggleTask(editing.id);
    } else t.addTask(data);
    close(floating ? dateUtils.today() : date);
  };

  const remove = () => {
    if (!editing) return;
    t.removeTask(editing.id);
    close(editing.date);
  };

  return (
    <>
      <Helmet>
        <title>{editing ? "Editar evento" : "Novo evento"} · Control Tasks</title>
      </Helmet>
      <div className={styles.screen}>
        <h1 className={styles.heading}>{editing ? "Editar evento" : "Novo evento"}</h1>

        <div className={styles.card}>
          <div className={styles.titleRow}>
            <input
              className={styles.titleInput}
              value={title}
              placeholder="Título"
              onChange={(e) => setTitle(e.target.value)}
              autoFocus={!editing}
            />
            <EmojiPicker value={emoji} onChange={setEmoji} />
            <span className={styles.catDot} style={{ background: t.colorOf(category) }} />
          </div>

          {editing && (
            <Row icon={<CheckCircle2 size={20} />} label="Concluída" right={<Toggle on={done} onChange={setDone} label="Concluída" />} />
          )}

          <Row icon={<Shuffle size={20} />} label="Sem dia definido" right={<Toggle on={floating} onChange={setFloating} label="Sem dia definido" />}>
            {floating && (
              <p className={styles.hint}>O app coloca no primeiro dia com espaço e remaneja sozinho se o dia lotar ou se não for feita.</p>
            )}
          </Row>

          {!floating && (
            <Row icon={<Clock size={20} />} label="Sem horário" right={<Toggle on={allDay} onChange={setAllDay} label="Sem horário" />}>
              <div className={styles.when}>
                <div className={styles.whenCol}>
                  <label className={styles.whenDate}>
                    {shortDate(date)}
                    <input type="date" className={styles.hiddenInput} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
                  </label>
                  {!allDay && (
                    <input type="time" className={styles.timeInput} value={startTime} onChange={(e) => e.target.value && setStartTime(e.target.value)} />
                  )}
                </div>
                {!allDay && (
                  <>
                    <span className={styles.arrow}>→</span>
                    <div className={styles.whenCol}>
                      <span className={styles.whenDate}>{shortDate(toMin(startTime) + duration >= 1440 ? dateUtils.addDays(date, 1) : date)}</span>
                      <input
                        type="time"
                        className={styles.timeInput}
                        value={endTime}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          let d = toMin(e.target.value) - toMin(startTime);
                          if (d <= 0) d += 1440;
                          setDuration(d);
                          setCustomDur(!durations.includes(d));
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            </Row>
          )}

          <Row icon={<Timer size={20} />} label={`Duração: ${durationLabel(duration)}`}>
            <div className={styles.pills}>
              {durations.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`${styles.pill} ${!customDur && duration === m ? styles.pillOn : ""}`}
                  onClick={() => { setDuration(m); setCustomDur(false); }}
                >
                  {durationLabel(m)}
                </button>
              ))}
              <button type="button" className={`${styles.pill} ${customDur ? styles.pillOn : ""}`} onClick={() => setCustomDur(true)}>
                Personalizar
              </button>
            </div>
            {customDur && (
              <div className={styles.inline}>
                <Input
                  type="number"
                  min={0}
                  max={23}
                  aria-label="Horas"
                  value={Math.floor(duration / 60)}
                  onChange={(e) => setDuration(Math.max(5, Math.min(23, Number(e.target.value) || 0) * 60 + (duration % 60)))}
                />
                <span className={styles.hint}>h</span>
                <Input
                  type="number"
                  min={0}
                  max={59}
                  step={5}
                  aria-label="Minutos"
                  value={duration % 60}
                  onChange={(e) => setDuration(Math.max(5, Math.floor(duration / 60) * 60 + Math.min(59, Number(e.target.value) || 0)))}
                />
                <span className={styles.hint}>min</span>
              </div>
            )}
          </Row>

          <Row icon={<Shapes size={20} />} label="Tipo">
            <div className={styles.pills}>
              {taskKinds.map((k) => (
                <button key={k.value} type="button" className={`${styles.pill} ${kind === k.value ? styles.pillOn : ""}`} onClick={() => setKind(k.value)}>
                  {k.emoji} {k.label}
                </button>
              ))}
            </div>
          </Row>

          <Row icon={<MapPin size={20} />} label="Exige presença física" right={<Toggle on={presencial} onChange={setPresencial} label="Exige presença física" />} />

          <Row icon={<Tags size={20} />} label="Categoria">
            <div className={styles.pills}>
              {t.categories.map((c) => (
                <button key={c} type="button" className={`${styles.pill} ${category === c ? styles.pillOn : ""}`} onClick={() => pickCategory(c)}>
                  <span className={styles.dot} style={{ background: t.colorOf(c) }} /> {c}
                </button>
              ))}
            </div>
          </Row>

          <Row icon={<Target size={20} />} label="Objetivo">
            {goalOptions.length === 0 ? (
              <p className={styles.hint}>Crie o bingo do ano (botão do troféu) para ligar a tarefa a um objetivo.</p>
            ) : (
              <div className={styles.pills}>
                {goalOptions.map((o) => (
                  <button key={o.id} type="button" className={`${styles.pill} ${chosenGoal === o.id ? styles.pillOn : ""}`} onClick={() => setGoalId(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            )}
          </Row>

          <Row icon={<RepeatIcon size={20} />} label={repeat ? `Repete ${dateUtils.repeatLabel(repeat.every, repeat.unit)}` : "Não repetir"}>
            <RepeatPicker value={repeat} onChange={setRepeat} />
          </Row>

          <Row icon={<Heart size={20} />} label="Vontade">
            <div className={styles.pills}>
              {moods.map((m) => (
                <button key={m.label} type="button" className={`${styles.pill} ${mood === m.value ? styles.pillOn : ""}`} onClick={() => setMood(m.value)}>
                  {m.label}
                </button>
              ))}
            </div>
          </Row>

          {!floating && (
            <Row
              icon={<Lock size={20} />}
              label="Prazo ou horário fixo (não remanejar)"
              right={<Toggle on={fixed} onChange={setFixed} label="Prazo ou horário fixo" />}
            />
          )}

          {editing && (
            <a
              href={googleCalendarLink(editing, goalOptions.find((o) => o.id === editing.goalId)?.label)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={openExternal}
              className={styles.linkRow}
            >
              <CalendarPlus size={20} /> Adicionar ao Google Agenda
            </a>
          )}

          {editing && (
            <div className={styles.deleteArea}>
              {!confirmDelete ? (
                <button type="button" className={styles.deleteBtn} onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={18} /> Excluir evento
                </button>
              ) : (
                <div className={styles.inline}>
                  <span className={styles.hint}>Excluir mesmo?</span>
                  <button type="button" className={styles.deleteBtn} onClick={remove}>Sim, excluir</button>
                  <button type="button" className={styles.cancelSmall} onClick={() => setConfirmDelete(false)}>Não</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={styles.actionBar}>
        <button type="button" className={styles.action} onClick={() => close(editing?.date ?? startDay)}>
          Cancelar
        </button>
        <span className={styles.sep} />
        <button type="button" className={`${styles.action} ${styles.actionMain}`} onClick={save} disabled={!title.trim()}>
          Salvar
        </button>
      </div>
    </>
  );
}
