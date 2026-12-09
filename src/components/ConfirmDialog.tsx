import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useBackClose } from "../helpers/backButton";
import { tx } from "../i18n";
import styles from "./ConfirmDialog.module.css";

// Tela de confirmação padrão do app (apagar bingo, objetivo, item, tarefa, importar backup...).
// Uso: if (await confirmAction({ title: "Apagar?", confirmLabel: "Apagar" })) { ... }
type Request = {
  title: ReactNode;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
};

let current: Request | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const emit = () => listeners.forEach((l) => l());

export function confirmAction(opts: Omit<Request, "resolve">): Promise<boolean> {
  current?.resolve(false);
  return new Promise((resolve) => {
    current = { danger: true, ...opts, resolve };
    emit();
  });
}

function answer(ok: boolean) {
  const req = current;
  current = null;
  emit();
  req?.resolve(ok);
}

/** Montado uma vez, junto dos outros provedores globais. */
export function ConfirmHost() {
  const req = useSyncExternalStore(subscribe, () => current, () => current);
  useBackClose(!!req, () => answer(false));
  if (!req) return null;
  return (
    <div className={styles.overlay} onClick={() => answer(false)}>
      <div className={styles.box} role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>{req.title ?? tx("confirm.default")}</h2>
        {req.message && <p className={styles.message}>{req.message}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={() => answer(false)}>
            {req.cancelLabel ?? tx("common.cancel")}
          </button>
          <button type="button" className={req.danger ? styles.danger : styles.ok} onClick={() => answer(true)} autoFocus>
            {req.confirmLabel ?? tx("common.delete")}
          </button>
        </div>
      </div>
    </div>
  );
}
