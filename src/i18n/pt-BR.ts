// Textos das telas em português do Brasil. Para criar o pt-PT, copie este arquivo e troque só o que muda.
// As chaves usam {nome} para valores que entram no meio do texto.
export const ptBR = {
  "app.name": "Control Tasks",
  "common.cancel": "Cancelar",
  "common.delete": "Apagar",
  "common.close": "Fechar",
  "common.save": "Salvar",
  "common.soon": "Em breve",
  "common.soonText": "Essa parte ainda está sendo preparada.",
  "common.noUndo": "Não dá para desfazer.",

  "nav.main": "Navegação principal",
  "nav.day": "Dia",
  "nav.home": "Início",
  "nav.new": "Nova tarefa",
  "nav.habits": "Hábitos (em breve)",
  "nav.categories": "Categorias",
  "nav.soon": "Categorias (trancado; use o menu lateral)",

  "menu.open": "Abrir menu",
  "menu.close": "Fechar menu",
  "menu.plan": "Planejar",
  "menu.habits": "Hábitos",
  "menu.categories": "Categorias",
  "menu.birthdays": "Aniversários e feriados",
  "menu.help": "Ajuda",
  "menu.about": "Sobre",
  "menu.mission": "Nossa missão",
  "menu.settings": "Configurações",
  "menu.darkMode": "Modo escuro",
  "menu.lightMode": "Modo claro",

  "top.battery": "Bateria de hoje: {n}%",
  "top.coins": "Moedas (em breve)",
  "top.hours": "Horas úteis por categoria",
  "top.goals": "Meus bingos e objetivos",
  "top.profile": "Perfil (em breve)",

  "day.prev": "Dia anterior",
  "day.next": "Próximo dia",
  "day.today": "Hoje",
  "day.backToToday": "Voltar para hoje",
  "day.empty": "Nada planejado para este dia.",
  "day.new": "Nova tarefa neste dia",
  "day.pending": "A fazer",
  "day.done": "Feitas",
  "day.markDone": "Marcar como feita",
  "day.markUndone": "Desmarcar",
  "day.delete": "Apagar tarefa",
  "day.noTime": "sem hora",
  "day.all": "Todas",
  "day.deleteTitle": "Apagar \"{title}\"?",
  "day.deleteText": "A tarefa sai da agenda. Não dá para desfazer.",

  "update.title": "Nova versão {v} disponível",
  "update.text": "Baixe e instale por cima da atual: seus dados continuam no celular.",
  "update.download": "Baixar",
  "update.later": "Depois",

  "confirm.default": "Tem certeza?",
} as const;

export type TextKey = keyof typeof ptBR;
