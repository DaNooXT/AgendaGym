import { useEffect, useRef } from "react";

const STYLES = {
  success: "bg-[#0D3D2E] border-[#00D4A8]/50 text-[#00D4A8]",
  warning: "bg-[#3D2E0D] border-[#F5A623]/50 text-[#F5A623]",
  error: "bg-[#3D0D0D] border-[#FF7B72]/50 text-[#FF7B72]",
};
const ICONS = { success: "✓", warning: "⚠", error: "✕" };

/**
 * Feedback do sistema (Nielsen #1, #3, #9):
 * - anunciado por leitores de tela (role status/alert)
 * - permanece 7s, pausa com mouse/foco (WCAG 2.2.1), tem botão fechar
 * - aceita ação "Desfazer" (controle e liberdade do usuário)
 */
export default function Toast({ toast, onDismiss }) {
  const timer = useRef(null);
  const stop = () => clearTimeout(timer.current);
  const start = () => {
    stop();
    timer.current = setTimeout(onDismiss, 7000);
  };

  useEffect(() => {
    if (toast) start();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  if (!toast) return null;
  const type = toast.type || "success";

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto z-[100] flex justify-end pointer-events-none">
      <div
        role={type === "error" ? "alert" : "status"}
        aria-live={type === "error" ? "assertive" : "polite"}
        onMouseEnter={stop}
        onMouseLeave={start}
        onFocus={stop}
        onBlur={start}
        className={`pointer-events-auto flex items-center gap-3 pl-4 pr-2 py-2.5 rounded-xl shadow-xl border text-sm font-medium max-w-md animate-slide-in ${STYLES[type]}`}
      >
        <span aria-hidden="true">{ICONS[type]}</span>
        <span className="flex-1">{toast.msg}</span>
        {toast.action && (
          <button
            onClick={() => {
              toast.action.onClick();
              onDismiss();
            }}
            className="underline underline-offset-2 font-semibold px-2 py-1.5 rounded-lg hover:bg-white/10"
          >
            {toast.action.label}
          </button>
        )}
        <button onClick={onDismiss} aria-label="Fechar notificação" className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center">
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </div>
  );
}
