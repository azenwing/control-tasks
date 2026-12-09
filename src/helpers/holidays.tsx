import { dateUtils } from "./dateUtils";
import { countryNow } from "./country";
import type { Country } from "./country";

// Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher).
function easter(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Feriados nacionais do Brasil, mais Carnaval e Corpus Christi (pontos facultativos muito comuns).
function brazil(year: number): [string, string][] {
  const p = easter(year);
  return [
    [`${year}-01-01`, "Confraternização Universal"],
    [`${year}-04-21`, "Tiradentes"],
    [`${year}-05-01`, "Dia do Trabalho"],
    [`${year}-09-07`, "Independência"],
    [`${year}-10-12`, "Nossa Senhora Aparecida"],
    [`${year}-11-02`, "Finados"],
    [`${year}-11-15`, "Proclamação da República"],
    [`${year}-11-20`, "Consciência Negra"],
    [`${year}-12-25`, "Natal"],
    [dateUtils.addDays(p, -48), "Carnaval"],
    [dateUtils.addDays(p, -47), "Carnaval"],
    [dateUtils.addDays(p, -2), "Sexta-feira Santa"],
    [dateUtils.addDays(p, 60), "Corpus Christi"],
  ];
}

// Feriados nacionais de Portugal, mais o Carnaval (tolerância muito comum).
function portugal(year: number): [string, string][] {
  const p = easter(year);
  return [
    [`${year}-01-01`, "Ano Novo"],
    [`${year}-04-25`, "Dia da Liberdade"],
    [`${year}-05-01`, "Dia do Trabalhador"],
    [`${year}-06-10`, "Dia de Portugal"],
    [`${year}-08-15`, "Assunção de Nossa Senhora"],
    [`${year}-10-05`, "Implantação da República"],
    [`${year}-11-01`, "Todos os Santos"],
    [`${year}-12-01`, "Restauração da Independência"],
    [`${year}-12-08`, "Imaculada Conceição"],
    [`${year}-12-25`, "Natal"],
    [dateUtils.addDays(p, -47), "Carnaval"],
    [dateUtils.addDays(p, -2), "Sexta-feira Santa"],
    [p, "Páscoa"],
    [dateUtils.addDays(p, 60), "Corpus Christi"],
  ];
}

/** Feriados do ano no país escolhido em Configurações (padrão: Brasil). */
export function holidaysOf(year: number, country: Country = countryNow()): { date: string; name: string }[] {
  const list = country === "PT" ? portugal(year) : brazil(year);
  return list.map(([date, name]) => ({ date, name })).sort((a, b) => a.date.localeCompare(b.date));
}

export function holidayOn(iso: string): string | null {
  return holidaysOf(Number(iso.slice(0, 4))).find((x) => x.date === iso)?.name ?? null;
}
