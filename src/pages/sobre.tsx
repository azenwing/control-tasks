import { Helmet } from "react-helmet";
import { ExternalLink } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { SideMenu } from "../components/SideMenu";
import { APP_VERSION, RELEASES_URL } from "../helpers/appVersion";
import { openExternal } from "../helpers/googleCalendarLink";
import changelog from "../../CHANGELOG.md?raw";
import styles from "./info.module.css";

// As novidades vêm do próprio CHANGELOG.md (as 3 versões mais recentes).
function recentVersions(md: string, count: number) {
  const out: { title: string; items: string[] }[] = [];
  for (const line of md.split("\n")) {
    const h = /^##\s+(.+)$/.exec(line);
    if (h) {
      if (out.length === count) break;
      out.push({ title: h[1].trim(), items: [] });
    } else if (out.length > 0 && /^\s*-\s+/.test(line)) {
      out[out.length - 1].items.push(line.replace(/^\s*-\s+/, ""));
    }
  }
  return out;
}

export default function SobrePage() {
  const versions = recentVersions(changelog, 3);
  return (
    <>
      <Helmet>
        <title>Sobre · Control Tasks</title>
      </Helmet>
      <div className={styles.app}>
        <header className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Control Tasks</p>
            <h1 className={styles.title}>Sobre</h1>
          </div>
          <SideMenu />
        </header>

        <section className={styles.card}>
          <p className={styles.muted}>Versão instalada</p>
          <span className={styles.version}>{APP_VERSION === "dev" ? "teste" : APP_VERSION}</span>
          <p className={styles.text}>
            Agenda pessoal sem culpa: respeita a energia de cada dia, encaixa o que não tem dia certo e liga as tarefas aos seus
            objetivos do ano. Funciona sem internet e guarda tudo só no seu celular.
          </p>
          <a className={styles.button} href={RELEASES_URL} target="_blank" rel="noopener noreferrer" onClick={openExternal}>
            <ExternalLink size={16} /> Ver versões publicadas
          </a>
        </section>

        {versions.map((v) => (
          <section key={v.title} className={styles.card}>
            <h2 className={styles.cardHead}>Novidades da {v.title}</h2>
            <ul className={styles.list}>
              {v.items.map((it, i) => (
                <li key={i}>{it}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <BottomNav />
    </>
  );
}
