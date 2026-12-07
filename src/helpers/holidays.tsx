import { dateUtils } from "./dateUtils";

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
export function holidaysOf(year: number): { date: string; name: string }[] {
  const fixed: [string, string][] = [
    ["01-01", "Confraternização Universal"],
    ["04-21", "Tiradentes"],
    ["05-01", "Dia do Trabalho"],
    ["09-07", "Independência"],
    ["10-12", "Nossa Senhora Aparecida"],
    ["11-02", "Finados"],
    ["11-15", "Proclamação da República"],
    ["11-20", "Consciência Negra"],
    ["12-25", "Natal"],
  ];
  const p = easter(year);
  const movable: [string, string][] = [
    [dateUtils.addDays(p, -48), "Carnaval"],
    [dateUtils.addDays(p, -47), "Carnaval"],
    [dateUtils.addDays(p, -2), "Sexta-feira Santa"],
    [dateUtils.addDays(p, 60), "Corpus Christi"],
  ];
  return [...fixed.map(([md, name]) => ({ date: `${year}-${md}`, name })), ...movable.map(([date, name]) => ({ date, name }))].sort(
    (a, b) => a.date.localeCompare(b.date)
  );
}

export function holidayOn(iso: string): string | null {
  return holidaysOf(Number(iso.slice(0, 4))).find((x) => x.date === iso)?.name ?? null;
}
