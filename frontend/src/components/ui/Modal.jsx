import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Diálogo acessível (WCAG 2.1.1, 2.1.2, 2.4.3, 4.1.2 · Nielsen #3):
 * - role="dialog" + aria-modal + título associado
 * - foco vai para dentro, fica preso (Tab/Shift+Tab) e volta ao gatilho ao fechar
 * - Esc e clique no fundo fecham (saída de emergência clara)
 */
export default function Modal({ labelledBy, onClose, className = "max-w-sm", children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const panel = panelRef.current;
    const nodes = () => [...panel.querySelectorAll(FOCUSABLE)];
    (nodes()[0] ?? panel).focus();

    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose?.();
        return;
      }
      if (e.key !== "Tab") return;
      const list = nodes();
      if (!list.length) return e.preventDefault();
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-6 w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-pop ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
