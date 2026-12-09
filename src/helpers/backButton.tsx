import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// Botão "voltar" do Android (o triângulo).
// O código nativo (MainActivity.java) chama window.ctBack(): se devolver true, o app tratou o toque;
// se devolver false, o Android sai do app (só acontece na primeira tela aberta).

type Closer = () => void;
const stack: Closer[] = [];

/** Enquanto `open` for true, o voltar fecha esta janela (menu, aviso, confirmação) em vez de trocar de tela. */
export function useBackClose(open: boolean, onClose: Closer) {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => {
    if (!open) return;
    const fn: Closer = () => ref.current();
    stack.push(fn);
    return () => {
      const i = stack.lastIndexOf(fn);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [open]);
}

declare global {
  interface Window {
    ctBack?: () => boolean;
  }
}

/** Liga o voltar do Android ao histórico de telas do app. Montado uma vez, dentro do roteador. */
export function BackButtonBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    window.ctBack = () => {
      const top = stack[stack.length - 1];
      if (top) {
        top();
        return true;
      }
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) {
        navigate(-1);
        return true;
      }
      if (window.location.pathname !== "/") {
        navigate("/", { replace: true });
        return true;
      }
      return false;
    };
    return () => {
      delete window.ctBack;
    };
  }, [navigate]);
  return null;
}

/** Volta para a tela anterior; se não houver (app aberto direto nesta tela), vai para `fallback`. */
export function goBackOr(navigate: ReturnType<typeof useNavigate>, fallback: string) {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
  if (idx > 0) navigate(-1);
  else navigate(fallback, { replace: true });
}
