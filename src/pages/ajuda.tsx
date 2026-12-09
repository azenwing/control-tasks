import { Helmet } from "react-helmet";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import styles from "./info.module.css";

const faq: { q: string; a: string }[] = [
  {
    q: "O que é a bateria do dia?",
    a: "É quanto de energia você tem hoje. Ela diminui as horas úteis do dia: com 60% de bateria, cabe 60% do que você costuma fazer. Toque na porcentagem no topo para mudar. No dia seguinte ela volta para 60%.",
  },
  {
    q: "Para que servem as horas úteis por categoria?",
    a: "Você diz quantas horas por dia quer dedicar a cada categoria (botão do gráfico no topo). O app usa isso para avisar quando o dia está carregado e para encaixar tarefas.",
  },
  {
    q: "O que faz o Remanejar?",
    a: "Quando o dia passa do que cabe, o Remanejar leva as tarefas flexíveis para os próximos dias com espaço. As com prazo ou horário fixo ficam. Se não gostar, toque em Desfazer.",
  },
  {
    q: "O que é uma tarefa sem dia definido?",
    a: "É algo que precisa ser feito, mas sem data certa. O app coloca no primeiro dia com espaço e, se ficar para trás, encaixa de novo a partir de hoje.",
  },
  {
    q: "Como funciona o bingo?",
    a: "Cada ano tem um bingo com seus objetivos. A casa do centro, Dia a dia, recebe as tarefas que não têm objetivo. O bingo do ano seguinte pode ser criado a partir de 1º de dezembro.",
  },
  {
    q: "Ligar uma categoria a um objetivo",
    a: "Em Categorias, ligue a categoria a um objetivo do bingo. Toda tarefa nova dessa categoria já vem com o objetivo marcado.",
  },
  {
    q: "Meus dados ficam onde?",
    a: "Só no seu celular. Para não perder nada ao trocar de aparelho, salve um backup em Configurações.",
  },
  {
    q: "Como atualizo o app?",
    a: "Quando sair uma versão nova, aparece um aviso no topo com o botão Baixar. Instale por cima da atual: seus dados continuam.",
  },
];

export default function AjudaPage() {
  return (
    <>
      <Helmet>
        <title>Ajuda · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Dúvidas comuns</p>
            <h1 className={styles.title}>Ajuda</h1>
          </div>
          <SideMenu />
        </header>
        {faq.map((f) => (
          <section key={f.q} className={styles.card}>
            <h2 className={styles.cardHead}>{f.q}</h2>
            <p className={styles.text}>{f.a}</p>
          </section>
        ))}
      </div>
      <BottomNav />
    </>
  );
}
