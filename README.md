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

- **Objetivos e bingo**: objetivos de 1, 5 ou 10 anos viram as casas de um bingo (3x3, 5x5 ou 7x7). Cada objetivo se desdobra em metonas (mensais), metas (semanais) e metinhas (diárias). A casa central é a "Vida pessoal", para tarefas avulsas.
- **Tarefas e calendário**: tarefas com data, horário opcional, duração, categoria (Pessoal, Trabalho 1, Trabalho 2...), repetição e marcação "quero muito fazer" ou "sem vontade".
- **Bateria e carga do dia**: você define sua energia do dia (%) e as horas úteis; o app mostra quanto do dia está ocupado e remaneja as tarefas flexíveis para outros dias quando passa da conta.
- **Hábitos e skincare**: rotina de skincare montada por questionário (facial, corporal 1 e corporal 2) e calendário mensal suave, sem sequências nem contagem de falhas.
- **Google Agenda**: cada tarefa do calendário tem o botão **Adicionar ao Google Agenda**, que abre o Google Agenda com o evento já preenchido (título, horário, duração, categoria, objetivo e repetição). O envio é só do app para a agenda.
- **Widgets na tela inicial** (Android 12 ou mais recente):
  - **Tarefas de hoje**: quantas faltam e a próxima (pequeno), 3 tarefas com horário (médio) ou 6 com categoria e progresso (grande).
  - **Bateria e carga do dia**: energia do dia e horas ocupadas em relação ao que cabe, com barra verde-limão (ou laranja quando o dia está sobrecarregado).

  Para adicionar: toque e segure na tela inicial, **Widgets**, procure **Control Tasks**.

## Como o app é feito

O app nasceu no [Floot](https://floot.com), mas este repositório é independente dele: o app funciona sem conta, sem servidor e sem internet.

- `src/`: o app (React + TypeScript + Vite).
- `native/android/`: o código Android dos 2 widgets e a ponte que leva os dados do app para eles.
- `.github/workflows/apk.yml`: a cada mudança no código, o GitHub monta o app com o Capacitor, gera o APK e publica uma nova versão em Releases (também dá para rodar à mão em Actions → "Gerar APK" → "Run workflow").

## Versões

Veja o [CHANGELOG](CHANGELOG.md).
