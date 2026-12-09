import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { falaDoDia, lembretesFimDeAno } from "../figa/mensagens";
import type { NivelLinguagem } from "../figa/mensagens";

// Lembretes de fim de ano: nos 5 últimos dias do ano (27 a 31 de dezembro, no fuso do celular),
// 1 notificação por dia às 10h pedindo para atualizar o bingo e os eventos antes de o ano virar
// (depois da virada o bingo do ano fecha e fica só para consulta).
// Funciona sem internet: as notificações ficam agendadas no próprio celular.
const BASE_ID = 7000;
const DAYS = 5;
const HOUR = 10;
const NIVEL: NivelLinguagem = "fofo"; // o nível de linguagem vai poder ser escolhido no futuro

export async function scheduleYearEndReminders() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const now = new Date();
    const year = now.getFullYear();
    const ids = Array.from({ length: DAYS }, (_, i) => BASE_ID + i);
    await LocalNotifications.cancel({ notifications: ids.map((id) => ({ id }) ) }).catch(() => undefined);

    const lastDay = new Date(year, 11, 31);
    const plan = ids
      .map((id, i) => {
        const at = new Date(year, 11, 31 - (DAYS - 1) + i, HOUR, 0, 0);
        const last = at.getDate() === lastDay.getDate();
        const lista = lembretesFimDeAno[NIVEL];
        // O último dia usa a fala de "último aviso"; os outros variam conforme o ano e o dia.
        const fala = last
          ? falaDoDia(lista, lista.findIndex((f) => f.titulo.startsWith("Último")), { ano: year })
          : falaDoDia(lista, year + i * 3, { ano: year });
        return { id, at, fala };
      })
      .filter((x) => x.at.getTime() > now.getTime());
    if (plan.length === 0) return;

    let perm = await LocalNotifications.checkPermissions();
    if (perm.display === "prompt" || perm.display === "prompt-with-rationale") perm = await LocalNotifications.requestPermissions();
    if (perm.display !== "granted") return;

    await LocalNotifications.schedule({
      notifications: plan.map((x) => ({
        id: x.id,
        title: x.fala.titulo,
        body: x.fala.texto,
        largeBody: x.fala.texto,
        schedule: { at: x.at, allowWhileIdle: true },
        smallIcon: "ct_notify",
        iconColor: "#0B4DA2",
        extra: { route: "/objetivos" },
      })),
    });
  } catch {
    // sem o plugin ou sem permissão: segue sem lembretes
  }
}

/** Tocar na notificação abre a tela de bingos. */
export function listenReminderTaps(open: (route: string) => void) {
  if (!Capacitor.isNativePlatform()) return () => undefined;
  const handle = LocalNotifications.addListener("localNotificationActionPerformed", (a) => {
    const route = (a.notification.extra as { route?: string } | undefined)?.route;
    if (route) open(route);
  });
  return () => {
    handle.then((h) => h.remove()).catch(() => undefined);
  };
}
