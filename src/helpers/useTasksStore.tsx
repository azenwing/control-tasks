import { useSyncExternalStore } from "react";
import { dateUtils } from "./dateUtils";

import { hoursFor, removeCategoryHours, renameCategoryHours } from "./useWorkHours";

export type Mood = "quero" | "nao" | null;
export type Repeat = { every: number; unit: "dia" | "semana" | "mes" };

export type TaskKind = "tarefa" | "reuniao" | "curso" | "consulta" | "evento" | "prazo" | "viagem" | "outro";
export const taskKinds: { value: TaskKind; label: string; emoji: string }[] = [
  { value: "tarefa", label: "Tarefa", emoji: "📝" },
  { value: "reuniao", label: "Reunião", emoji: "👥" },
  { value: "curso", label: "Curso / workshop", emoji: "🎓" },
  { value: "consulta", label: "Consulta", emoji: "🩺" },
  { value: "evento", label: "Evento social", emoji: "🎉" },
  { value: "prazo", label: "Prazo / entrega", emoji: "📌" },
  { value: "viagem", label: "Viagem", emoji: "✈️" },
  { value: "outro", label: "Outro", emoji: "•" },
];
export const kindOf = (k: TaskKind | undefined | null) => taskKinds.find((x) => x.value === (k ?? "tarefa")) ?? taskKinds[0];

// googleEventId fica pronto para a futura sincronização com o Google Agenda.
export type Task = {
  id: string;
  title: string;
  goalId: string | null;
  category: string;
  date: string; // AAAA-MM-DD
  startTime: string | null; // HH:MM
  durationMin: number;
  mood: Mood;
  fixed: boolean; // tem prazo ou compromisso fixo: não é remanejada
  done: boolean;
  googleEventId: string | null;
  emoji?: string | null;
  repeat?: Repeat | null; // repete de forma contínua: ao concluir, cria a próxima
  nextId?: string | null; // próxima ocorrência já gerada
  kind?: TaskKind; // tipo do evento (padrão: tarefa)
  presencial?: boolean; // exige presença física
  floating?: boolean; // sem dia definido: o app escolhe e remaneja o dia sozinho
};

export type NewTask = Omit<Task, "id" | "done" | "googleEventId" | "nextId">;

type State = {
  categories: string[];
  colors: Record<string, string>;
  categoryGoals: Record<string, string>; // categoria -> objetivo vinculado (opcional)
  tasks: Task[];
  lastMove: Record<string, string>;
};

// Primeiro dia, a partir de `from`, em que a tarefa cabe nas horas úteis da categoria dela.
function findSlot(tasks: Task[], from: string, hours: number, category: string, ignoreId?: string): string {
  const dayHours = hoursFor(category, state.categories);
  let d = from;
  for (let guard = 0; guard < 120; guard++) {
    const used = tasks
      .filter((x) => x.date === d && !x.done && x.id !== ignoreId && x.category === category)
      .reduce((a, x) => a + x.durationMin / 60, 0);
    if (used + hours <= dayHours || hours > dayHours) return d;
    d = dateUtils.addDays(d, 1);
  }
  return from;
}

// Cores automáticas para categorias sem cor escolhida (paleta do tema).
const defaultColors = ["#c8211b", "#0b4da2", "#f2c230", "#ff5d35", "#808080"];

const KEY = "control-tasks:tasks:v1";
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function seed(): State {
  const t = dateUtils.today();
  const tomorrow = dateUtils.addDays(t, 1);
  const mk = (
    title: string, category: string, date: string, durationMin: number, fixed: boolean, mood: Mood, startTime: string | null
  ): Task => ({ id: uid(), title, goalId: null, category, date, startTime, durationMin, mood, fixed, done: false, googleEventId: null });
  return {
    categories: ["Pessoal", "Trabalho 1", "Trabalho 2"],
    colors: {},
    categoryGoals: {},
    lastMove: {},
    tasks: [
      mk("Entregar relatório do cliente", "Trabalho 1", t, 180, true, null, "09:00"),
      mk("Montar criativos da campanha", "Trabalho 2", t, 150, false, "quero", null),
      mk("Treino de 40 minutos", "Pessoal", t, 60, false, "quero", "18:00"),
      mk("Organizar notas fiscais", "Pessoal", t, 120, false, "nao", null),
      mk("Responder e-mails atrasados", "Trabalho 1", t, 90, false, "nao", null),
      mk("Reunião de alinhamento", "Trabalho 2", tomorrow, 60, true, null, "10:00"),
    ],
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      return { ...parsed, colors: parsed.colors ?? {}, categoryGoals: parsed.categoryGoals ?? {} };
    }
  } catch {
    // armazenamento vazio ou indisponível
  }
  return seed();
}

let state: State =
  typeof window === "undefined" ? { categories: [], colors: {}, categoryGoals: {}, tasks: [], lastMove: {} } : load();
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // segue só em memória
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getState = () => state;

const actions = {
  addTask: (t: NewTask) => {
    // Sem dia definido: entra no primeiro dia com espaço a partir de hoje.
    const date = t.floating ? findSlot(state.tasks, dateUtils.today(), t.durationMin / 60, t.category) : t.date;
    const startTime = t.floating ? null : t.startTime;
    commit({ ...state, tasks: [...state.tasks, { ...t, date, startTime, id: uid(), done: false, googleEventId: null }] });
  },
  // Tarefas sem dia que ficaram para trás sem serem feitas voltam a ser encaixadas a partir de hoje.
  reflowFloating: () => {
    const today = dateUtils.today();
    const late = state.tasks.filter((x) => x.floating && !x.done && x.date < today);
    if (late.length === 0) return;
    let tasks = state.tasks;
    for (const x of late) {
      const d = findSlot(tasks, today, x.durationMin / 60, x.category, x.id);
      tasks = tasks.map((y) => (y.id === x.id ? { ...y, date: d } : y));
    }
    commit({ ...state, tasks });
  },
  /** Tarefas de dias que já passaram e não foram feitas (sem contar as sem dia definido, que o app já reencaixa). */
  lateTasks: (): Task[] => {
    const today = dateUtils.today();
    return state.tasks.filter((x) => !x.done && !x.floating && x.date < today);
  },
  // Depois do pop-up do dia: apaga as canceladas e encaixa as outras nos próximos dias com espaço,
  // seguindo as horas úteis da categoria (o mesmo padrão das tarefas sem dia definido). O horário é mantido.
  rescheduleLate: (keepIds: string[], cancelIds: string[]) => {
    const today = dateUtils.today();
    let tasks = state.tasks.filter((x) => !cancelIds.includes(x.id));
    for (const id of keepIds) {
      const x = tasks.find((y) => y.id === id);
      if (!x) continue;
      const d = findSlot(tasks, today, x.durationMin / 60, x.category, x.id);
      tasks = tasks.map((y) => (y.id === id ? { ...y, date: d } : y));
    }
    commit({ ...state, tasks });
  },
  setCategoryGoal: (cat: string, goalId: string | null) => {
    const categoryGoals = { ...state.categoryGoals };
    if (goalId) categoryGoals[cat] = goalId;
    else delete categoryGoals[cat];
    commit({ ...state, categoryGoals });
  },
  addTasks: (list: NewTask[]) =>
    commit({ ...state, tasks: [...state.tasks, ...list.map((t) => ({ ...t, id: uid(), done: false, googleEventId: null }))] }),
  updateTask: (id: string, patch: Partial<NewTask>) => {
    const cur = state.tasks.find((t) => t.id === id);
    const next = { ...patch };
    if (cur && patch.floating && !cur.floating) {
      next.date = findSlot(state.tasks, dateUtils.today(), (patch.durationMin ?? cur.durationMin) / 60, patch.category ?? cur.category, id);
      next.startTime = null;
    }
    commit({ ...state, tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...next } : t)) });
  },
  toggleTask: (id: string) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    if (!t.done) {
      // Concluir: se repete, gera a próxima ocorrência a partir de hoje (ou da data, se for futura).
      let tasks = state.tasks.map((x) => (x.id === id ? { ...x, done: true } : x));
      if (t.repeat && !t.nextId) {
        const base = t.date > dateUtils.today() ? t.date : dateUtils.today();
        const nid = uid();
        const next: Task = {
          ...t,
          id: nid,
          date: dateUtils.addInterval(base, t.repeat.every, t.repeat.unit),
          done: false,
          nextId: null,
          googleEventId: null,
        };
        tasks = [...tasks.map((x) => (x.id === id ? { ...x, nextId: nid } : x)), next];
      }
      commit({ ...state, tasks });
      return;
    }
    // Desfazer: remove a próxima ocorrência se ainda não foi feita.
    const nextTask = t.nextId ? state.tasks.find((x) => x.id === t.nextId) : undefined;
    const dropNext = !!nextTask && !nextTask.done;
    commit({
      ...state,
      tasks: state.tasks
        .filter((x) => !(dropNext && x.id === t.nextId))
        .map((x) => (x.id === id ? { ...x, done: false, nextId: dropNext ? null : x.nextId } : x)),
    });
  },
  removeTask: (id: string) => commit({ ...state, tasks: state.tasks.filter((t) => t.id !== id) }),
  addCategory: (name: string, color?: string) => {
    const n = name.trim();
    if (!n || state.categories.includes(n)) return;
    commit({
      ...state,
      categories: [...state.categories, n],
      colors: color ? { ...state.colors, [n]: color } : state.colors,
    });
  },
  setCategoryColor: (name: string, color: string) => commit({ ...state, colors: { ...state.colors, [name]: color } }),
  // Renomeia a categoria e leva junto as tarefas e a cor dela.
  renameCategory: (from: string, to: string) => {
    const n = to.trim();
    if (!n || n === from || state.categories.includes(n)) return;
    const colors = { ...state.colors };
    if (colors[from]) {
      colors[n] = colors[from];
      delete colors[from];
    }
    renameCategoryHours(from, n);
    const categoryGoals = { ...state.categoryGoals };
    if (categoryGoals[from]) {
      categoryGoals[n] = categoryGoals[from];
      delete categoryGoals[from];
    }
    commit({
      ...state,
      categories: state.categories.map((c) => (c === from ? n : c)),
      colors,
      categoryGoals,
      tasks: state.tasks.map((t) => (t.category === from ? { ...t, category: n } : t)),
    });
  },
  // Exclui a categoria e move as tarefas dela para outra. Sempre sobra pelo menos uma categoria.
  removeCategory: (name: string, moveTo: string) => {
    if (state.categories.length <= 1 || name === moveTo || !state.categories.includes(moveTo)) return;
    const colors = { ...state.colors };
    delete colors[name];
    removeCategoryHours(name);
    const categoryGoals = { ...state.categoryGoals };
    delete categoryGoals[name];
    commit({
      ...state,
      categories: state.categories.filter((c) => c !== name),
      colors,
      categoryGoals,
      tasks: state.tasks.map((t) => (t.category === name ? { ...t, category: moveTo } : t)),
    });
  },
  // Mantém as tarefas fixas e as que cabem; move as flexíveis para os próximos dias com espaço.
  rearrangeDay: (date: string, capacityHours: number, fullDayHours: number) => {
    const day = state.tasks.filter((t) => t.date === date && !t.done);
    const fixed = day.filter((t) => t.fixed);
    const flex = day.filter((t) => !t.fixed && !t.floating);
    const floating = day.filter((t) => !t.fixed && t.floating); // sem dia definido: são as primeiras a sair
    const wanted = flex.filter((t) => t.mood === "quero");
    const unwanted = flex.filter((t) => t.mood === "nao");
    const neutral = flex.filter((t) => t.mood === null);
    const inter: Task[] = [];
    for (let i = 0; i < Math.max(wanted.length, unwanted.length); i++) {
      if (wanted[i]) inter.push(wanted[i]);
      if (unwanted[i]) inter.push(unwanted[i]);
    }
    let total = 0;
    const move: Task[] = [];
    for (const t of [...fixed, ...neutral, ...inter, ...floating]) {
      const h = t.durationMin / 60;
      if (t.fixed || total + h <= capacityHours) total += h;
      else move.push(t);
    }
    if (move.length === 0) return;
    const load = new Map<string, number>();
    const moved: Record<string, string> = {};
    const previous: Record<string, string> = {};
    for (const t of move) {
      const h = t.durationMin / 60;
      let d = dateUtils.addDays(date, 1);
      for (let guard = 0; guard < 60; guard++) {
        const used =
          load.get(d) ?? state.tasks.filter((x) => x.date === d && !x.done).reduce((a, x) => a + x.durationMin / 60, 0);
        if (used + h <= fullDayHours || h > fullDayHours) {
          load.set(d, used + h);
          moved[t.id] = d;
          break;
        }
        d = dateUtils.addDays(d, 1);
      }
      previous[t.id] = date;
    }
    commit({
      ...state,
      lastMove: previous,
      tasks: state.tasks.map((t) => (moved[t.id] ? { ...t, date: moved[t.id] } : t)),
    });
  },
  undoMove: () =>
    commit({
      ...state,
      lastMove: {},
      tasks: state.tasks.map((t) => (state.lastMove[t.id] ? { ...t, date: state.lastMove[t.id] } : t)),
    }),
};

export function useTasksStore() {
  const s = useSyncExternalStore(subscribe, getState, getState);
  const colorOf = (cat: string) => s.colors[cat] ?? defaultColors[Math.max(0, s.categories.indexOf(cat)) % defaultColors.length];
  return { ...s, ...actions, colorOf };
}
