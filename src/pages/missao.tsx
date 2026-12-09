import { Helmet } from "react-helmet";
import { Lock, Send } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { showLocked } from "../helpers/locked";
import styles from "./info.module.css";

// Texto aprovado em triagem/nossa-missao.md (versão 3). Promessa pública: manter "parte do lucro" e "pretendemos".
const sections: { title: string; text: string }[] = [
  {
    title: "Quem somos",
    text: "Somos uma equipe pequena que cria o Control Tasks para ajudar você a organizar a rotina sem culpa: respeitando a energia de cada dia, sem cobranças e sem contar falhas.",
  },
  {
    title: "A diferença que queremos fazer",
    text: "Acreditamos que um app de organização também pode ajudar a organizar um pouquinho o mundo. Por isso, nossa meta é destinar parte do lucro de cada ano a ONGs, movimentos e causas humanitárias.",
  },
  {
    title: "Como vai funcionar",
    text: "Somos um app pequeno e estamos só começando, então isso ainda não acontece hoje. É um plano para quando o app crescer o suficiente para gerar lucro. Quando chegar a hora, vai ser assim: no fim de cada ano, publicamos aqui uma lista de causas. Quem assina o app escolhe as favoritas, e as mais votadas recebem a verba. Depois, contamos aqui quanto foi doado e para quem.",
  },
  {
    title: "Você faz parte disso",
    text: "Essa é só a primeira de várias ideias que queremos tirar do papel. Cada assinatura ajuda a manter o app de pé e a fazer esses planos acontecerem. Obrigada por estar com a gente. 💚",
  },
];

export default function MissaoPage() {
  return (
    <>
      <Helmet>
        <title>Nossa missão · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Equipe e propósito</p>
            <h1 className={styles.title}>Nossa missão</h1>
          </div>
          <SideMenu />
        </header>
        {sections.map((s) => (
          <section key={s.title} className={styles.card}>
            <h2 className={styles.cardHead}>{s.title}</h2>
            <p className={styles.text}>{s.text}</p>
          </section>
        ))}
        <section className={styles.card}>
          <h2 className={styles.cardHead}>Tem uma ideia?</h2>
          <p className={styles.text}>Queremos crescer junto com quem usa o app. Conta pra gente o que deixaria a sua rotina mais leve.</p>
          <button type="button" className={`${styles.button} ${styles.buttonLocked}`} onClick={() => showLocked("Enviar sugestão")}>
            <Send size={16} /> Enviar sugestão <Lock size={14} />
          </button>
        </section>
      </div>
      <BottomNav />
    </>
  );
}
