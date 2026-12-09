import { Lock } from "lucide-react";
import { toast } from "./toast";
import { tx } from "../i18n";

// Padrão único para o que ainda está trancado (moedas, perfil, hábitos, enviar sugestão).
export function showLocked(what?: string) {
  toast(what ? `${what}: ${tx("common.soon").toLowerCase()}` : tx("common.soon"), {
    id: "locked",
    description: tx("common.soonText"),
    icon: <Lock size={16} />,
    duration: 2500,
  });
}
