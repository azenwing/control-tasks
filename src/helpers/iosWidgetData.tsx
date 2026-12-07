import { Capacitor, registerPlugin } from "@capacitor/core";

const FlootWidgets = registerPlugin<{
  setData(options: { key: string; value: string }): Promise<void>;
  removeData(options: { key: string }): Promise<void>;
  reloadTimelines(options?: { kind?: string }): Promise<void>;
}>("FlootWidgets");

// Envia os dados de um widget (key = campo data do spec; kind = id do widget). No navegador não faz nada.
export async function updateIosWidget(key: string, data: Record<string, unknown> | null, kind?: string) {
  if (Capacitor.getPlatform() !== "ios" && Capacitor.getPlatform() !== "android") return;
  try {
    if (data) await FlootWidgets.setData({ key, value: JSON.stringify(data) });
    else await FlootWidgets.removeData({ key });
    await FlootWidgets.reloadTimelines({ kind });
  } catch {
    // App gerado antes de os widgets existirem: sem o plugin FlootWidgets.
  }
}

