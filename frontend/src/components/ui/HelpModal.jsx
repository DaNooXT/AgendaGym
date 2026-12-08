import Modal from "./Modal";

const LEGEND = [
  ["＋", "Disponível", "Horário livre: toque para solicitar."],
  ["⏳", "Aguard. aprovação", "Pedido enviado; o professor decide em até 24h."],
  ["✓", "Confirmado", "Reserva aprovada pelo professor."],
  ["✕", "Recusado", "Pedido negado — o motivo aparece nos detalhes."],
  ["↻", "Recorrente", "Treino fixo que se repete toda semana."],
  ["⊘", "Indisponível", "Horário bloqueado (ex.: manutenção)."],
];

/** Ajuda e documentação in-app (Nielsen #10). */
export default function HelpModal({ onClose }) {
  return (
    <Modal labelledBy="help-title" onClose={onClose} className="max-w-md">
      <div className="flex items-center justify-between mb-4">
        <h2 id="help-title" className="text-white font-semibold text-lg">Como usar o AgendaGym</h2>
        <button onClick={onClose} aria-label="Fechar ajuda" className="w-9 h-9 rounded-lg text-[#9AA8B8] hover:text-white hover:bg-[#1E2733]">
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <h3 className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest mb-2">Legenda dos horários</h3>
      <ul className="space-y-2 mb-5">
        {LEGEND.map(([icon, name, desc]) => (
          <li key={name} className="flex gap-3 text-sm">
            <span aria-hidden="true" className="w-6 text-center text-[#00D4A8]">{icon}</span>
            <span><strong className="text-white font-semibold">{name}.</strong> <span className="text-[#9AA8B8]">{desc}</span></span>
          </li>
        ))}
      </ul>

      <h3 className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest mb-2">Regras</h3>
      <ul className="list-disc pl-5 text-sm text-[#9AA8B8] space-y-1 mb-5">
        <li>Máximo de 1 agendamento por turma por semana.</li>
        <li>Toda reserva precisa da aprovação do professor.</li>
        <li>Cancelamentos até 30 minutos antes.</li>
      </ul>

      <h3 className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest mb-2">Atalhos de teclado</h3>
      <p className="text-sm text-[#9AA8B8] mb-5">
        <kbd className="px-1.5 py-0.5 rounded bg-[#1E2733] text-white text-xs">Tab</kbd> navega ·{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-[#1E2733] text-white text-xs">Enter</kbd> ou{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-[#1E2733] text-white text-xs">Espaço</kbd> seleciona ·{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-[#1E2733] text-white text-xs">Esc</kbd> fecha janelas.
      </p>

      <p className="text-sm text-[#9AA8B8] mb-5">
        Precisa de ajuda? Escreva para <a className="text-[#00D4A8] underline" href="mailto:ginasio@escola.edu.br">ginasio@escola.edu.br</a>.
      </p>
      <button onClick={onClose} className="w-full py-3 rounded-xl bg-[#00D4A8] text-[#0D1117] font-semibold hover:bg-[#00BF97]">Entendi</button>
    </Modal>
  );
}
