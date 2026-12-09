import { ptBR } from "./pt-BR";
import type { TextKey } from "./pt-BR";

// Textos das telas separados do código (base para a versão pt-PT).
// Hoje só existe pt-BR; quando houver pt-PT, basta criar o arquivo e escolher aqui pelo país/idioma.
type Dict = Record<TextKey, string>;
const dictionaries: Record<string, Partial<Dict>> = { "pt-BR": ptBR };
let locale = "pt-BR";

export function setLocale(next: string) {
  if (dictionaries[next]) locale = next;
}

/** Texto da tela pela chave, com valores no lugar de {nome}. */
export function tx(key: TextKey, vars?: Record<string, string | number>): string {
  let text = dictionaries[locale]?.[key] ?? ptBR[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  return text;
}

export type { TextKey };
