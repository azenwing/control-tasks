const pad = (n: number): string => String(n).padStart(2, "0");

function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fromISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(iso: string, n: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

function today(): string {
  return toISO(new Date());
}

// Soma meses mantendo o dia (31 de jan + 1 mês = último dia de fev).
function addMonths(iso: string, n: number): string {
  const d = fromISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
}

function addInterval(iso: string, every: number, unit: "dia" | "semana" | "mes"): string {
  if (unit === "dia") return addDays(iso, every);
  if (unit === "semana") return addDays(iso, every * 7);
  return addMonths(iso, every);
}

function repeatLabel(every: number, unit: "dia" | "semana" | "mes"): string {
  if (every === 1) return unit === "dia" ? "todo dia" : unit === "semana" ? "toda semana" : "todo mês";
  const name = unit === "dia" ? "dias" : unit === "semana" ? "semanas" : "meses";
  return `a cada ${every} ${name}`;
}

// Células do mês: null para dias vazios antes do dia 1 e no fim da última semana.
function monthMatrix(year: number, month0: number): (string | null)[] {
  const lead = new Date(year, month0, 1).getDay();
  const days = new Date(year, month0 + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month0 + 1)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function monthTitle(year: number, month0: number): string {
  return new Date(year, month0, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

function longDate(iso: string): string {
  return fromISO(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}

function formatHours(h: number): string {
  const whole = Math.floor(h);
  const min = Math.round((h - whole) * 60);
  if (min === 0) return `${whole}h`;
  if (whole === 0) return `${min}min`;
  return `${whole}h${pad(min)}`;
}

export const dateUtils = { toISO, fromISO, addDays, addMonths, addInterval, repeatLabel, today, monthMatrix, monthTitle, longDate, formatHours };
