import { Capacitor, registerPlugin } from "@capacitor/core";
import { APP_VERSION } from "./appVersion";

// Backup: todos os dados do app (chaves "control-tasks:...") num arquivo .json que a pessoa guarda onde quiser.
const PREFIX = "control-tasks:";
const SKIP = new Set(["control-tasks:update-dismissed:v1"]);

const FileSaver = registerPlugin<{ saveFile(o: { filename: string; text: string }): Promise<{ saved: boolean }> }>("FlootWidgets");

type BackupFile = { app: "control-tasks"; version: string; exportedAt: string; data: Record<string, string> };

function collect(): Record<string, string> {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX) && !SKIP.has(k)) data[k] = localStorage.getItem(k) ?? "";
  }
  return data;
}

/** Gera o arquivo e abre o "Salvar como" (no celular) ou baixa o arquivo (no navegador). Devolve false se a pessoa cancelou. */
export async function exportBackup(): Promise<boolean> {
  const file: BackupFile = { app: "control-tasks", version: APP_VERSION, exportedAt: new Date().toISOString(), data: collect() };
  const text = JSON.stringify(file, null, 2);
  const filename = `control-tasks-backup-${new Date().toISOString().slice(0, 10)}.json`;
  if (Capacitor.isNativePlatform()) {
    const r = await FileSaver.saveFile({ filename, text });
    return r.saved;
  }
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

/** Lê um arquivo de backup. Devolve null se não for um backup do app. */
export async function readBackup(file: File): Promise<BackupFile | null> {
  try {
    const parsed = JSON.parse(await file.text()) as Partial<BackupFile>;
    if (parsed.app !== "control-tasks" || !parsed.data || typeof parsed.data !== "object") return null;
    const data: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.data)) if (k.startsWith(PREFIX) && typeof v === "string") data[k] = v;
    return { app: "control-tasks", version: String(parsed.version ?? "?"), exportedAt: String(parsed.exportedAt ?? ""), data };
  } catch {
    return null;
  }
}

/** Troca todos os dados atuais pelos do backup e reabre o app. */
export function restoreBackup(b: BackupFile) {
  const old = Object.keys(collect());
  old.forEach((k) => localStorage.removeItem(k));
  for (const [k, v] of Object.entries(b.data)) localStorage.setItem(k, v);
  window.location.replace("/");
}
