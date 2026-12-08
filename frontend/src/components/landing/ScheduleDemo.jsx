import { useEffect, useState } from "react";

const DAYS = ["SEG", "TER", "QUA", "QUI", "SEX"];
const SLOTS = ["11:30", "12:30"];

const CFG = {
  vago: { cls: "bg-[#1E2733] border-[#2D3A4A] text-[#9AA8B8]", icon: "＋", label: "Livre" },
  pendente: { cls: "bg-[#3D2E0D] border-[#F5A623]/60 text-[#F5A623]", icon: "⏳", label: "Aguardando" },
  confirmado: { cls: "bg-[#0D3D2E] border-[#00D4A8]/60 text-[#00D4A8]", icon: "✓", label: "Confirmado" },
  recorrente: { cls: "bg-[#1E1040] border-[#A78BFA]/60 text-[#A78BFA]", icon: "↻", label: "Recorrente" },
  indisponivel: { cls: "bg-[#0D1117] border-[#1E2733] text-[#7F8EA0]", icon: "⊘", label: "Bloqueado" },
};

const BASE = { "QUI-0": "recorrente", "SEX-0": "indisponivel", "SEX-1": "indisponivel" };

// Roteiro: cada passo muda um horário e mostra uma legenda do que está acontecendo.
const STEPS = [
  { key: "TER-0", status: "pendente", note: "2º INFO solicitou terça às 11:30" },
  { key: "TER-0", status: "confirmado", note: "Professor aprovou a reserva ✓" },
  { key: "QUA-1", status: "pendente", note: "1º ADM solicitou quarta às 12:30" },
  { key: "QUA-1", status: "confirmado", note: "Reserva confirmada automaticamente na grade" },
  { key: "SEG-1", status: "pendente", note: "2º AGRO solicitou segunda às 12:30" },
  { key: "SEG-1", status: "vago", note: "Pedido recusado — horário volta a ficar livre" },
];

/** Prévia animada da grade semanal. Decorativa: a descrição textual é lida por leitores de tela. */
export default function ScheduleDemo({ paused }) {
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setStep((s) => (s + 1 >= STEPS.length + 2 ? -1 : s + 1)), 1700);
    return () => clearInterval(id);
  }, [paused]);

  const state = { ...BASE };
  STEPS.slice(0, Math.max(0, Math.min(step + 1, STEPS.length))).forEach((s) => (state[s.key] = s.status));
  const note = STEPS[step]?.note ?? "Grade da semana pronta para reservas";

  return (
    <div className="relative">
      <p className="sr-only">
        Prévia ilustrativa: a grade semanal de segunda a sexta com dois horários por dia, mostrando pedidos pendentes, confirmados, recusados, treinos recorrentes e horários bloqueados.
      </p>
      <div aria-hidden="true" className="rounded-3xl border border-white/10 bg-[#161B22]/80 backdrop-blur-xl p-4 sm:p-5 shadow-[0_30px_80px_-20px_rgba(0,212,168,.35)]">
        <div className="flex items-center gap-1.5 mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF7B72]" /><span className="w-2.5 h-2.5 rounded-full bg-[#F5A623]" /><span className="w-2.5 h-2.5 rounded-full bg-[#00D4A8]" />
          <span className="ml-3 text-xs text-[#9AA8B8] font-medium">Semana atual</span>
        </div>
        <div className="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 sm:gap-2">
          <span />
          {DAYS.map((d) => <span key={d} className="text-center text-[11px] font-bold tracking-widest text-white pb-1">{d}</span>)}
          {SLOTS.map((t, si) => (
            <div key={t} className="contents">
              <span className="text-[11px] text-[#9AA8B8] self-center">{t}</span>
              {DAYS.map((d) => {
                const status = state[`${d}-${si}`] ?? "vago";
                const c = CFG[status];
                const active = STEPS[step]?.key === `${d}-${si}`;
                return (
                  <div key={d} className={`h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all duration-500 ${c.cls} ${active ? "scale-110 shadow-[0_0_24px_rgba(0,212,168,.5)] z-10" : ""}`}>
                    <span key={status} className="text-base animate-pop">{c.icon}</span>
                    <span className="hidden sm:block text-[10px] font-semibold">{c.label}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#0D1117] border border-[#2D3A4A] px-3 py-2.5 min-h-11">
          <span className="w-2 h-2 rounded-full bg-[#00D4A8] animate-ring" />
          <span key={note} className="text-xs text-[#9AA8B8] animate-slide-in">{note}</span>
        </div>
      </div>
    </div>
  );
}
