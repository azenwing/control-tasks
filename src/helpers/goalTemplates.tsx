import type { Repeat } from "./useTasksStore";

export type TemplateTask = { title: string; emoji: string; every: number; unit: Repeat["unit"]; durationMin: number };
export type GoalTemplate = { id: string; emoji: string; title: string; description: string; tasks: TemplateTask[] };

const t = (title: string, emoji: string, every: number, unit: Repeat["unit"], durationMin: number): TemplateTask => ({
  title, emoji, every, unit, durationMin,
});

export const goalTemplates: GoalTemplate[] = [
  {
    id: "lar",
    emoji: "🏠",
    title: "Manutenção do lar",
    description: "Rotina de casa em dia, sem acumular.",
    tasks: [
      t("Trocar roupa de cama", "🛏️", 7, "dia", 20),
      t("Trocar toalhas do banheiro", "🛁", 3, "dia", 10),
      t("Preparar comida da semana", "🍱", 7, "dia", 120),
      t("Tirar a poeira do quarto", "🧹", 7, "dia", 30),
      t("Passar pano na casa", "🧽", 7, "dia", 45),
      t("Lavar o banheiro", "🚿", 7, "dia", 40),
      t("Lavar roupas", "🧺", 4, "dia", 30),
      t("Limpar a geladeira", "🧊", 2, "semana", 30),
      t("Tirar o lixo", "🗑️", 2, "dia", 5),
      t("Regar as plantas", "🪴", 3, "dia", 10),
    ],
  },
  {
    id: "saude",
    emoji: "💪",
    title: "Saúde e movimento",
    description: "Corpo e rotina de cuidado.",
    tasks: [
      t("Treino de 40 minutos", "🏃", 2, "dia", 40),
      t("Caminhada leve", "🚶", 1, "dia", 30),
      t("Planejar refeições da semana", "🥗", 1, "semana", 30),
      t("Beber 2 litros de água", "💧", 1, "dia", 5),
      t("Consulta ou exame de rotina", "🩺", 6, "mes", 60),
    ],
  },
  {
    id: "financas",
    emoji: "💰",
    title: "Finanças em dia",
    description: "Contas, notas e revisão do mês.",
    tasks: [
      t("Conferir contas a pagar", "🧾", 1, "semana", 20),
      t("Organizar notas fiscais", "📂", 2, "semana", 40),
      t("Revisar gastos do mês", "📈", 1, "mes", 60),
      t("Separar valor da reserva", "💰", 1, "mes", 15),
    ],
  },
  {
    id: "trabalho",
    emoji: "💼",
    title: "Organização do trabalho",
    description: "Caixa de entrada limpa e semana planejada.",
    tasks: [
      t("Responder e-mails", "📧", 1, "dia", 30),
      t("Planejar a semana", "🗓️", 1, "semana", 30),
      t("Retornar clientes pendentes", "📞", 3, "dia", 30),
      t("Revisar metas do mês", "🎯", 1, "mes", 45),
    ],
  },
  {
    id: "autocuidado",
    emoji: "🧴",
    title: "Autocuidado",
    description: "Pausas e cuidados só seus.",
    tasks: [
      t("Esfoliar o corpo", "🧼", 1, "semana", 15),
      t("Máscara facial", "🧴", 1, "semana", 20),
      t("Leitura sem tela", "📚", 1, "dia", 20),
      t("Dormir cedo", "😴", 1, "dia", 10),
    ],
  },
];
