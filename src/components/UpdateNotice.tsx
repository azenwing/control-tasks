import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { APP_VERSION, compareVersions, fetchLatestRelease } from "../helpers/appVersion";
import type { LatestRelease } from "../helpers/appVersion";
import { openExternal } from "../helpers/googleCalendarLink";
import { tx } from "../i18n";
import styles from "./UpdateNotice.module.css";

const DISMISS_KEY = "control-tasks:update-dismissed:v1";

// Aviso de versão nova: confere as Releases do GitHub ao abrir o app (só com internet).
// "Depois" esconde o aviso daquela versão; quando sair outra, ele volta.
export function UpdateNotice() {
  const [latest, setLatest] = useState<LatestRelease | null>(null);

  useEffect(() => {
    if (APP_VERSION === "dev") return;
    let alive = true;
    const check = () =>
      fetchLatestRelease().then((r) => {
        if (!alive || !r || compareVersions(r.version, APP_VERSION) <= 0) return;
        let dismissed: string | null = null;
        try {
          dismissed = localStorage.getItem(DISMISS_KEY);
        } catch {
          // sem armazenamento: mostra o aviso
        }
        if (dismissed !== r.version) setLatest(r);
      });
    check();
    window.addEventListener("online", check);
    return () => {
      alive = false;
      window.removeEventListener("online", check);
    };
  }, []);

  if (!latest) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, latest.version);
    } catch {
      // vale até fechar o app
    }
    setLatest(null);
  };

  return (
    <div className={`ct-notice ${styles.notice}`} role="status">
      <div className={styles.text}>
        <strong>{tx("update.title", { v: latest.version })}</strong>
        <span>{tx("update.text")}</span>
      </div>
      <a className={styles.download} href={latest.url} target="_blank" rel="noopener noreferrer" onClick={openExternal}>
        <Download size={16} /> {tx("update.download")}
      </a>
      <button type="button" className={styles.close} onClick={dismiss} aria-label={tx("update.later")}>
        <X size={16} />
      </button>
    </div>
  );
}
