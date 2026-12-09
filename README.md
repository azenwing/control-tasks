# Control Tasks

App Android de organização pessoal: tarefas, hábitos e objetivos em formato de bingo. Uso pessoal, em teste, com os dados guardados no próprio celular (sem login).

> O app é distribuído **apenas por este repositório**, na seção [Releases](../../releases). Não está na Play Store.

## Como instalar no celular

1. No celular, abra a página [Releases](../../releases) deste repositório.
2. Na versão mais recente, toque no arquivo `.apk` para baixar.
3. Abra o arquivo baixado. Se o Android pedir, permita "instalar apps desta fonte" para o navegador ou o gerenciador de arquivos.
4. Toque em **Instalar**.

Para atualizar, baixe o `.apk` da versão nova e instale por cima: os dados continuam no aparelho.

## O que o app faz

- **Início**: calendário contínuo em semanas (rola para baixo e para cima atravessando os meses, ou use as setas do mês) com os cartões das tarefas de cada dia, resumo do dia (carga, Remanejar e Desfazer) e filtro por categoria. Tocar num dia abre esse dia.
- **Dia**: as tarefas de um dia em cartões (ícone na cor da categoria, duração em destaque e o tipo do evento num selo). Abre sempre em hoje; as setas passam para o dia anterior ou o próximo. Tarefas novas são criadas pelo botão +.
- **Barra superior**: menu lateral sempre à esquerda. No Início e no Dia: menu, bateria, moedas e perfil (em breve), horas úteis e bingos; nas outras telas, menu e bateria.
- **Bingo do ano**: cada ano do calendário tem um bingo (3x3, 5x5 ou 7x7) com seus objetivos, que se desdobram em metonas (mensais), metas (semanais) e metinhas (diárias). O bingo do ano seguinte pode ser criado a partir de 1º de dezembro. A casa central, **Dia a dia**, recebe as tarefas sem objetivo. Apagar bingo, objetivo ou item sempre pede confirmação. Depois que o ano termina, o bingo dele fica só para consulta e não recebe eventos novos. Nos 5 dias antes da virada do ano, a Figa manda uma notificação por dia (10h) lembrando de atualizar o bingo.
- **Tarefas**: data, horário opcional, duração (inclusive personalizada), tipo (tarefa, reunião, curso/workshop, consulta, evento social, prazo, viagem), categoria, repetição, presença física e marcação "quero muito fazer" ou "sem vontade". Tarefas **sem dia definido** entram sozinhas no primeiro dia com espaço e são remanejadas pelo app. Uma categoria pode ter um objetivo ligado: com ela selecionada, a tarefa nova já nasce nela e no objetivo.
- **Bateria e carga do dia**: você define sua energia do dia (%) e as horas úteis por categoria; o app mostra quanto do dia está ocupado e remaneja as tarefas flexíveis para outros dias quando passa da conta.
- **Hábitos e skincare**: trancados por enquanto ("em breve"); os dados que já existiam continuam guardados no celular.
- **Menu inferior**: Dia, Início, +, Hábitos (trancado) e Categorias (trancado; Categorias fica no menu lateral).
- **Google Agenda**: na tela da tarefa, o botão **Adicionar ao Google Agenda** abre o Google Agenda com o evento já preenchido. O envio é só do app para a agenda.
- **Widget de calendário** (Android 12 ou mais recente): o mês inteiro à esquerda e, à direita, a data de hoje, um botão **+** para criar tarefa e os eventos do dia.
  - Hoje fica marcado; dias com compromisso que **exige presença física** ficam em amarelo.
  - Feriados têm um asterisco (*) e aniversários têm um chapeuzinho em cima do número.
  - Tocar em um dia abre o app naquele dia.
  - O widget segue o tema do app (claro, escuro ou igual ao celular), escolhido em **Configurações** ou no menu lateral.

- **Widget do mês**: igual ao de calendário, mas à direita mostra a lista do mês inteiro (dá para rolar) com eventos, aniversários 🎂 e feriados 🎉.

  Para adicionar: toque e segure na tela inicial, **Widgets**, procure **Control Tasks** e escolha **Calendário do mês** ou **Calendário e eventos do mês**.
- **Aniversários e feriados**: cadastre os aniversários no menu lateral; os feriados do Brasil ou de Portugal (escolha em Configurações) são calculados sozinhos.
- **Configurações**: tema (claro, escuro ou igual ao celular, vale também para o widget), país do calendário e **backup** (salvar e restaurar um arquivo com todos os dados).
- **Pop-ups do dia**: na primeira abertura do dia, o app pergunta a bateria de hoje e mostra os eventos de dias anteriores que não foram feitos, para remanejar ou marcar como cancelados.
- **Boas-vindas**: na primeira vez, o app pergunta o país (já vem marcado pelo celular), as horas úteis e o tema.
- **Aviso de versão nova**: com internet, o app confere as Releases e mostra um aviso com o botão **Baixar** quando sai uma versão nova.
- **Ajuda, Sobre e Nossa missão** no menu lateral.
- O botão voltar do Android volta para a tela anterior (ou fecha o menu aberto); na primeira tela, sai do app.

## Como o app é feito

O app nasceu no [Floot](https://floot.com), mas este repositório é independente dele: o app funciona sem conta, sem servidor e sem internet.

- `src/`: o app (React + TypeScript + Vite). Os textos das telas novas ficam em `src/i18n/` (base para a versão pt-PT). As cores do tema ficam em `src/base.css`.
- `native/android/`: o código Android dos 2 widgets, o botão voltar e a ponte que leva os dados do app para o widget (e salva o arquivo de backup).
- `.github/workflows/apk.yml`: a cada mudança no código, o GitHub monta o app com o Capacitor, gera o APK e publica uma nova versão em Releases (também dá para rodar à mão em Actions → "Gerar APK" → "Run workflow").

## Versões

Veja o [CHANGELOG](CHANGELOG.md).
