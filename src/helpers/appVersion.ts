// Versão deste APK (ex.: "0.1.10"). Em testes no computador vale "dev".
export const APP_VERSION: string = __APP_VERSION__;

const REPO = "azenwing/control-tasks";
export const RELEASES_URL = `https://github.com/${REPO}/releases/latest`;

export type LatestRelease = { version: string; url: string };

/** Compara "0.1.12" com "0.1.9": positivo se a primeira for mais nova. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number(n) || 0);
  const pb = b.split(".").map((n) => Number(n) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** Última versão publicada nas Releases do GitHub. Sem internet, devolve null e não faz nada. */
export async function fetchLatestRelease(): Promise<LatestRelease | null> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return null;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      assets?: { name: string; browser_download_url: string }[];
    };
    const version = (data.tag_name ?? "").replace(/^v/, "");
    if (!/^\d+(\.\d+)*$/.test(version)) return null;
    const apk = data.assets?.find((a) => a.name.endsWith(".apk"));
    return { version, url: apk?.browser_download_url ?? data.html_url ?? RELEASES_URL };
  } catch {
    return null;
  }
}
