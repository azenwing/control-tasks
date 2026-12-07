import type { MouseEvent } from "react";
import { Capacitor } from "@capacitor/core";
import type { Task } from "./useTasksStore";

// No app Android, abre o link fora do app (o Android escolhe o Google Agenda ou o navegador).
export function openExternal(e: MouseEvent<HTMLAnchorElement>) {
  if (!Capacitor.isNativePlatform()) return;
  e.preventDefault();
  window.location.href = e.currentTarget.href;
}
import { dateUtils } from "./dateUtils";

const compact = (iso: string) => iso.replace(/-/g, "");

function addMinutes(date: string, time: string, minutes: number): { date: string; time: string } {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const days = Math.floor(total / 1440);
  const rest = total % 1440;
  const hh = String(Math.floor(rest / 60)).padStart(2, "0");
  const mm = String(rest % 60).padStart(2, "0");
  return { date: dateUtils.addDays(date, days), time: `${hh}:${mm}` };
}

const freq = { dia: "DAILY", semana: "WEEKLY", mes: "MONTHLY" } as const;

// Link que abre o Google Agenda com o evento da tarefa já preenchido (só do app para a agenda).
export function googleCalendarLink(task: Task, goalTitle?: string): string {
  const params = new URLSearchParams({ action: "TEMPLATE" });
  params.set("text", `${task.emoji ? `${task.emoji} ` : ""}${task.title}`);

  if (task.startTime) {
    const end = addMinutes(task.date, task.startTime, task.durationMin);
    const start = `${compact(task.date)}T${task.startTime.replace(":", "")}00`;
    const finish = `${compact(end.date)}T${end.time.replace(":", "")}00`;
    params.set("dates", `${start}/${finish}`);
    params.set("ctz", Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo");
  } else {
    // Sem horário: evento de dia inteiro.
    params.set("dates", `${compact(task.date)}/${compact(dateUtils.addDays(task.date, 1))}`);
  }

  const lines = [
    `Categoria: ${task.category}`,
    goalTitle ? `Objetivo: ${goalTitle}` : null,
    `Duração: ${dateUtils.formatHours(task.durationMin / 60)}`,
    "Criado pelo Control Tasks",
  ].filter(Boolean);
  params.set("details", lines.join("\n"));

  if (task.repeat) params.set("recur", `RRULE:FREQ=${freq[task.repeat.unit]};INTERVAL=${task.repeat.every}`);

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

