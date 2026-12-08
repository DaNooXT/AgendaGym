import { useId, useRef, useState } from "react";
import AppHeader from "../../components/ui/AppHeader";
import Modal from "../../components/ui/Modal";
import Toast from "../../components/ui/Toast";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_USER = {
  nome: "Jaykson Gostoso",
  matricula: "2025310052",
  curso: "Técnico em Informática",
  turma: "2º ADM",
};

const DAYS = ["SEG", "TER", "QUA", "QUI", "SEX"];
const FULL_DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];
const SLOTS = [
  { id: "A", label: "11:30 – 12:30" },
  { id: "B", label: "12:30 – 13:30" },
];

const SPORTS = [
  { id: "volei", label: "Vôlei", icon: "🏐" },
  { id: "futsal", label: "Futsal", icon: "⚽" },
  { id: "frisbee", label: "Frisbee", icon: "🥏" },
  { id: "outros", label: "Outros", icon: "🏅" },
];

// status: "vago" | "confirmado" | "pendente" | "recusado" | "recorrente" | "indisponivel"
const INITIAL_SCHEDULE = {
  SEG: {
    A: { status: "vago" },
    B: { status: "recusado", turma: "2º ADM", motivo: "Conflito de horário" },
  },
  TER: {
    A: { status: "confirmado", turma: "2º INFO", responsavel: "Eduarda Ayala", professor: "Prof. Marcos" },
    B: { status: "pendente", turma: "2º INFO", responsavel: "Jaykson Silva" },
  },
  QUA: {
    A: { status: "vago" },
    B: { status: "vago" },
  },
  QUI: {
    A: { status: "recorrente", turma: "Vôlei", descricao: "Treino Semanal", professor: "Prof. Ana" },
    B: { status: "vago" },
  },
  SEX: {
    A: { status: "indisponivel", motivo: "Manutenção do ginásio" },
    B: { status: "indisponivel", motivo: "Manutenção do ginásio" },
  },
};

// ─── Status Config (cores revisadas para contraste WCAG AA em texto pequeno) ───
const STATUS_CONFIG = {
  vago: {
    bg: "bg-[#1E2733] hover:bg-[#253040] border border-[#2D3A4A] hover:border-[#00D4A8]/40 cursor-pointer",
    label: "Disponível",
    labelColor: "text-[#9AA8B8]",
    icon: "＋",
    iconColor: "text-[#00D4A8]",
  },
  confirmado: {
    bg: "bg-[#0D3D2E] border border-[#00D4A8]/50",
    label: "Confirmado",
    labelColor: "text-[#00D4A8]",
    icon: "✓",
    iconColor: "text-[#00D4A8]",
  },
  pendente: {
    bg: "bg-[#3D2E0D] border border-[#F5A623]/50",
    label: "Aguard. aprovação",
    labelColor: "text-[#F5A623]",
    icon: "⏳",
    iconColor: "text-[#F5A623]",
  },
  recusado: {
    bg: "bg-[#3D0D0D] border border-[#FF7B72]/50",
    label: "Recusado",
    labelColor: "text-[#FF7B72]",
    icon: "✕",
    iconColor: "text-[#FF7B72]",
  },
  recorrente: {
    bg: "bg-[#1E1040] border border-[#A78BFA]/50",
    label: "Recorrente",
    labelColor: "text-[#A78BFA]",
    icon: "↻",
    iconColor: "text-[#A78BFA]",
  },
  indisponivel: {
    bg: "bg-[#0D1117] border border-[#1E2733]",
    label: "Indisponível",
    labelColor: "text-[#7F8EA0]",
    icon: "⊘",
    iconColor: "text-[#7F8EA0]",
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getWeekLabel(offset) {
  if (offset === 0) return "Semana Atual";
  if (offset === 1) return "Próxima Semana";
  if (offset === -1) return "Semana Passada";
  return offset > 0 ? `+${offset} semanas` : `${offset} semanas`;
}

function getDateRange(offset) {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offset * 7);
  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);
  const fmt = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  return `${fmt(monday)} – ${fmt(friday)}`;
}

function userHasBookingThisWeek(schedule, userTurma) {
  for (const day of DAYS) {
    for (const slot of SLOTS) {
      const cell = schedule[day]?.[slot.id];
      if (cell && (cell.status === "confirmado" || cell.status === "pendente") && cell.turma === userTurma) return true;
    }
  }
  return false;
}

function slotDescription(day, slot, cell) {
  const when = `${FULL_DAYS[DAYS.indexOf(day)]}-feira, ${slot.label}`;
  const cfg = STATUS_CONFIG[cell.status];
  if (cell.status === "vago") return `${when}: horário disponível.`;
  const who = cell.turma ? ` — ${cell.turma}` : "";
  return `${when}: ${cfg.label}${who}.`;
}

// ─── Modal de Agendamento ──────────────────────────────────────────────────────
function BookingModal({ day, slot, onConfirm, onClose }) {
  const uid = useId();
  const [selectedSport, setSelectedSport] = useState(null);
  const [outroDesc, setOutroDesc] = useState("");
  const [touched, setTouched] = useState(false);

  const needsDesc = selectedSport === "outros";
  const descError = touched && needsDesc && !outroDesc.trim() ? "Descreva a atividade para continuar." : null;
  const sportError = touched && !selectedSport ? "Escolha uma modalidade esportiva." : null;
  const canSubmit = selectedSport && (!needsDesc || outroDesc.trim().length > 0);

  const submit = () => {
    setTouched(true);
    if (!canSubmit) return;
    onConfirm({ sport: selectedSport, descricao: needsDesc ? outroDesc : SPORTS.find((s) => s.id === selectedSport)?.label });
  };

  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div aria-hidden="true" className="w-10 h-10 rounded-xl bg-[#00D4A8]/15 flex items-center justify-center text-[#00D4A8] text-lg">📅</div>
        <div>
          <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Novo Agendamento</h2>
          <p className="text-[#9AA8B8] text-xs">Solicitar uso do ginásio</p>
        </div>
      </div>

      {/* Info do slot */}
      <dl className="bg-[#0D1117] rounded-xl p-4 mb-5 space-y-2">
        <Row label="Dia" value={`${FULL_DAYS[DAYS.indexOf(day)]}-feira`} />
        <Row label="Horário" value={slot.label} />
        <Row label="Turma" value={MOCK_USER.turma} />
        <Row label="Responsável" value={MOCK_USER.nome} />
      </dl>

      {/* Seleção de esporte */}
      <fieldset className="mb-5">
        <legend className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest mb-3">
          Modalidade esportiva <span aria-hidden="true" className="text-[#FF7B72]">*</span><span className="sr-only">(obrigatório)</span>
        </legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-describedby={sportError ? `${uid}-sport-err` : undefined}>
          {SPORTS.map((sport) => {
            const isSelected = selectedSport === sport.id;
            return (
              <button
                key={sport.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedSport(sport.id)}
                className={`min-h-11 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all duration-150
                  ${isSelected ? "bg-[#00D4A8]/10 border-[#00D4A8]/60 shadow-[0_0_0_1px_rgba(0,212,168,0.3)]" : "bg-[#0D1117] border-[#2D3A4A] hover:border-[#3D4A5A] hover:bg-[#1E2733]"}`}
              >
                <span aria-hidden="true" className="text-base">{sport.icon}</span>
                <span className={`text-sm font-medium ${isSelected ? "text-[#00D4A8]" : "text-[#9AA8B8]"}`}>{sport.label}</span>
                {isSelected && <span aria-hidden="true" className="ml-auto text-[#00D4A8] text-xs">✓</span>}
              </button>
            );
          })}
        </div>
        {sportError && <p id={`${uid}-sport-err`} role="alert" className="text-[#FF7B72] text-xs mt-2"><span aria-hidden="true">⚠ </span>{sportError}</p>}

        {needsDesc && (
          <div className="mt-3">
            <label htmlFor={`${uid}-desc`} className="sr-only">Descreva a atividade</label>
            <input
              id={`${uid}-desc`}
              type="text"
              placeholder="Descreva a atividade..."
              value={outroDesc}
              onChange={(e) => setOutroDesc(e.target.value)}
              maxLength={40}
              aria-invalid={Boolean(descError)}
              aria-describedby={descError ? `${uid}-desc-err` : undefined}
              className={`w-full min-h-11 bg-[#0D1117] border ${descError ? "border-[#FF7B72]" : "border-[#2D3A4A]"} focus:border-[#00D4A8]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#7F8EA0] transition-colors`}
            />
            {descError && <p id={`${uid}-desc-err`} role="alert" className="text-[#FF7B72] text-xs mt-1.5"><span aria-hidden="true">⚠ </span>{descError}</p>}
          </div>
        )}
      </fieldset>

      {/* Aviso */}
      <p className="text-[#9AA8B8] text-xs mb-5 leading-relaxed">
        O agendamento ficará <span className="text-[#F5A623] font-medium">pendente</span> até aprovação do professor responsável. Confirmação em até 24h.
      </p>

      {/* Botões */}
      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">
          Cancelar
        </button>
        <button
          type="button"
          onClick={submit}
          aria-disabled={!canSubmit}
          className={`flex-1 min-h-12 py-2.5 rounded-xl text-sm font-semibold transition-all
            ${canSubmit ? "bg-[#00D4A8] text-[#0D1117] hover:bg-[#00BF97]" : "bg-[#1E2733] text-[#7F8EA0] hover:bg-[#253040]"}`}
        >
          Solicitar
        </button>
      </div>
    </Modal>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <dt className="text-[#9AA8B8] text-xs">{label}</dt>
      <dd className="text-white text-xs font-medium m-0 text-right">{value}</dd>
    </div>
  );
}

// ─── Modal de Detalhes ─────────────────────────────────────────────────────────
function DetailModal({ cell, day, slot, onClose, onCancel }) {
  const uid = useId();
  const cfg = STATUS_CONFIG[cell.status];
  const bgMap = { confirmado: "bg-[#0D3D2E]", pendente: "bg-[#3D2E0D]", recusado: "bg-[#3D0D0D]", recorrente: "bg-[#1E1040]" };
  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Detalhes do Slot</h2>
        <button type="button" onClick={onClose} aria-label="Fechar detalhes" className="w-9 h-9 rounded-lg text-[#7F8EA0] hover:text-white hover:bg-[#1E2733] flex items-center justify-center">
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className={`rounded-xl p-4 mb-4 ${bgMap[cell.status] || "bg-[#1E1040]"}`}>
        <div className="flex items-center gap-2 mb-1">
          <span aria-hidden="true" className={`text-lg ${cfg.iconColor}`}>{cfg.icon}</span>
          <span className={`text-sm font-semibold ${cfg.labelColor}`}>{cfg.label}</span>
        </div>
        <p className="text-white font-bold text-base">{cell.turma}</p>
        {cell.descricao && <p className="text-[#C9BBFB] text-xs mt-0.5">{cell.descricao}</p>}
      </div>

      <dl className="bg-[#0D1117] rounded-xl p-4 mb-5 space-y-2">
        <Row label="Dia" value={`${FULL_DAYS[DAYS.indexOf(day)]}-feira`} />
        <Row label="Horário" value={slot.label} />
        {cell.responsavel && <Row label="Responsável" value={cell.responsavel} />}
        {cell.professor && <Row label="Professor" value={cell.professor} />}
        {cell.motivo && <Row label="Motivo da recusa" value={cell.motivo} />}
      </dl>

      <div className="flex gap-3">
        {cell.status === "pendente" && cell.turma === MOCK_USER.turma && (
          <button type="button" onClick={onCancel} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#FF7B72]/40 text-[#FF7B72] text-sm hover:bg-[#3D0D0D] transition-colors">
            Cancelar pedido
          </button>
        )}
        <button type="button" onClick={onClose} className="flex-1 min-h-12 py-2.5 rounded-xl bg-[#1E2733] text-white text-sm hover:bg-[#253040] transition-colors">
          Fechar
        </button>
      </div>
    </Modal>
  );
}

// ─── Confirmação de cancelamento (Nielsen #5: prevenção de erros) ──────────────
function ConfirmCancelModal({ onConfirm, onClose }) {
  const uid = useId();
  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose} className="max-w-xs text-center">
      <p aria-hidden="true" className="text-4xl mb-3">🗑️</p>
      <h2 id={`${uid}-title`} className="text-white font-semibold mb-2">Cancelar este pedido?</h2>
      <p className="text-[#9AA8B8] text-sm mb-5">O horário ficará disponível novamente para outras turmas.</p>
      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-12 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">Voltar</button>
        <button type="button" onClick={onConfirm} className="flex-1 min-h-12 rounded-xl bg-[#FF7B72] text-[#0D1117] text-sm font-semibold hover:bg-[#ff958d] transition-colors">Cancelar pedido</button>
      </div>
    </Modal>
  );
}

// ─── Cell do Slot ──────────────────────────────────────────────────────────────
function SlotCell({ cell, day, slot, canBook, onVacantClick, onOccupiedClick }) {
  const cfg = STATUS_CONFIG[cell.status];
  const isVago = cell.status === "vago";
  const isIndisponivel = cell.status === "indisponivel";
  const isClickable = isVago ? canBook : !isIndisponivel;
  const sportIcon = cell.sport ? SPORTS.find((s) => s.id === cell.sport)?.icon : null;
  const description = slotDescription(day, slot, cell);

  return (
    <button
      type="button"
      disabled={(isVago && !canBook) || isIndisponivel}
      aria-disabled={(isVago && !canBook) || isIndisponivel}
      aria-label={isVago && !canBook ? `${description} Indisponível: sua turma já tem um agendamento nesta semana.` : description}
      onClick={() => {
        if (isVago && canBook) onVacantClick();
        else if (!isVago && !isIndisponivel) onOccupiedClick();
      }}
      className={`
        w-full min-h-[4.5rem] rounded-xl p-3.5 text-left transition-all duration-200
        ${cfg.bg}
        ${(isVago && !canBook) || isIndisponivel ? "cursor-not-allowed" : ""}
        ${isVago && !canBook ? "opacity-50" : ""}
        ${isClickable ? "active:scale-[0.97]" : ""}
      `}
    >
      {isIndisponivel ? (
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center py-1 gap-1.5"
          style={{ backgroundImage: "repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.02) 4px, rgba(255,255,255,0.02) 8px)" }}
        >
          <span className="text-[#7F8EA0] text-lg">⊘</span>
          <span className="text-[#7F8EA0] text-[10px] font-semibold uppercase tracking-widest">Indisponível</span>
          {cell.motivo && <span className="text-[#5A6B7D] text-[9px] text-center leading-tight">{cell.motivo}</span>}
        </div>
      ) : (
        <div aria-hidden="true">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {isVago ? (
                <span className={`text-xs font-medium ${canBook ? "text-[#9AA8B8]" : "text-[#7F8EA0]"}`}>
                  {canBook ? "Disponível — toque para agendar" : "Disponível"}
                </span>
              ) : (
                <>
                  <div className="flex items-center gap-1.5">
                    {sportIcon && <span className="text-sm">{sportIcon}</span>}
                    <p className="text-white text-sm font-semibold leading-tight truncate">{cell.turma}</p>
                  </div>
                  {cell.descricao && <p className={`text-xs mt-0.5 ${cfg.labelColor} italic`}>{cell.descricao}</p>}
                  {cell.responsavel && <p className="text-[#9AA8B8] text-xs mt-0.5 truncate">{cell.responsavel}</p>}
                </>
              )}
            </div>
            <span className={`text-base shrink-0 mt-0.5 ${cfg.iconColor}`}>{cfg.icon}</span>
          </div>
          {!isVago && (
            <div className="mt-2 pt-2 border-t border-white/10">
              <span className={`text-[10px] font-semibold uppercase tracking-widest ${cfg.labelColor}`}>{cfg.label}</span>
            </div>
          )}
        </div>
      )}
    </button>
  );
}

// ─── Status Badge ──────────────────────────────────────────────────────────────
function MyBookingBadge({ schedule }) {
  for (const day of DAYS) {
    for (const slot of SLOTS) {
      const cell = schedule[day]?.[slot.id];
      if (cell && (cell.status === "confirmado" || cell.status === "pendente") && cell.turma === MOCK_USER.turma) {
        const cfg = STATUS_CONFIG[cell.status];
        return (
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${cell.status === "confirmado" ? "bg-[#0D3D2E] border-[#00D4A8]/30" : "bg-[#3D2E0D] border-[#F5A623]/30"}`}>
            <span aria-hidden="true" className={`text-xs ${cfg.iconColor}`}>{cfg.icon}</span>
            <span className={`text-xs font-medium ${cfg.labelColor}`}>
              <span className="sr-only">Seu agendamento: </span>{FULL_DAYS[DAYS.indexOf(day)]} · {slot.label} · {cfg.label}
            </span>
          </div>
        );
      }
    }
  }
  return null;
}

// ─── Dashboard Principal ───────────────────────────────────────────────────────
export default function StudentDashboard() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [bookingModal, setBookingModal] = useState(null); // { day, slot }
  const [detailModal, setDetailModal] = useState(null); // { day, slot, cell }
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [toast, setToast] = useState(null);
  const lastRemoved = useRef(null);

  const showToast = (msg, type = "success", action) => setToast({ msg, type, action });

  const hasBooking = userHasBookingThisWeek(schedule, MOCK_USER.turma);

  const handleConfirmBooking = ({ sport, descricao }) => {
    const { day, slot } = bookingModal;
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [slot.id]: { status: "pendente", turma: MOCK_USER.turma, responsavel: MOCK_USER.nome, sport, descricao } },
    }));
    setBookingModal(null);
    showToast(
      `Solicitação enviada para ${FULL_DAYS[DAYS.indexOf(day)]}-feira, ${slot.label}. Aguardando aprovação do professor.`,
      "success",
      { label: "Desfazer", onClick: () => setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { status: "vago" } } })) },
    );
  };

  const handleCancelBooking = () => {
    const { day, slot, cell } = detailModal;
    lastRemoved.current = { day, slot: slot.id, cell };
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { status: "vago" } } }));
    setDetailModal(null);
    setConfirmCancel(false);
    showToast(`Agendamento de ${FULL_DAYS[DAYS.indexOf(day)]}-feira cancelado.`, "warning", {
      label: "Desfazer",
      onClick: () => {
        const r = lastRemoved.current;
        if (r) setSchedule((prev) => ({ ...prev, [r.day]: { ...prev[r.day], [r.slot]: r.cell } }));
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#0D1117] text-white">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {bookingModal && <BookingModal day={bookingModal.day} slot={bookingModal.slot} onConfirm={handleConfirmBooking} onClose={() => setBookingModal(null)} />}
      {detailModal && (
        <DetailModal
          {...detailModal}
          onClose={() => setDetailModal(null)}
          onCancel={() => setConfirmCancel(true)}
        />
      )}
      {confirmCancel && <ConfirmCancelModal onConfirm={handleCancelBooking} onClose={() => setConfirmCancel(false)} />}

      <AppHeader roleLabel="Aluno" roleColor="#00D4A8" userInitial={MOCK_USER.nome.charAt(0)} userText={MOCK_USER.matricula} />

      <main id="conteudo" className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="sr-only">Painel do aluno</h1>

        {/* User info + booking status */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <p className="text-2xl font-bold text-white" aria-hidden="true">Olá, {MOCK_USER.nome.split(" ")[0]} 👋</p>
            <p className="sr-only">Bem-vindo(a), {MOCK_USER.nome}.</p>
            <p className="text-[#9AA8B8] text-sm mt-0.5">{MOCK_USER.turma} · {MOCK_USER.curso}</p>
          </div>
          <MyBookingBadge schedule={schedule} />
        </div>

        {/* Week Navigation */}
        <div className="flex items-center justify-between mb-5 bg-[#161B22] border border-[#2D3A4A] rounded-xl px-2 py-2">
          <button
            type="button"
            onClick={() => setWeekOffset((o) => o - 1)}
            aria-label="Ver semana anterior"
            className="min-h-11 text-[#9AA8B8] hover:text-white transition-colors px-3 rounded-lg hover:bg-[#1E2733]"
          >
            <span aria-hidden="true">←</span> Anterior
          </button>
          <div className="text-center" aria-live="polite">
            <p className="text-white text-sm font-semibold">{getWeekLabel(weekOffset)}</p>
            <p className="text-[#9AA8B8] text-xs mt-0.5">{getDateRange(weekOffset)}</p>
          </div>
          <button
            type="button"
            onClick={() => setWeekOffset((o) => o + 1)}
            aria-label="Ver próxima semana"
            className="min-h-11 text-[#9AA8B8] hover:text-white transition-colors px-3 rounded-lg hover:bg-[#1E2733]"
          >
            Próxima <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Aviso: já tem agendamento */}
        {hasBooking && weekOffset === 0 && (
          <div role="status" className="flex items-start gap-3 bg-[#0D2A1F] border border-[#00D4A8]/20 rounded-xl px-4 py-3 mb-5 text-sm">
            <span aria-hidden="true" className="text-[#00D4A8] mt-0.5">ℹ</span>
            <p className="text-[#9AA8B8]">Sua turma já tem um agendamento nesta semana. Apenas um agendamento por turma por semana é permitido.</p>
          </div>
        )}

        {/* Legenda */}
        <ul className="flex flex-wrap gap-x-4 gap-y-2 mb-5" aria-label="Legenda dos status de horário">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <li key={key} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`text-xs ${cfg.iconColor}`}>{cfg.icon}</span>
              <span className="text-xs text-[#9AA8B8]">{cfg.label}</span>
            </li>
          ))}
        </ul>

        {/* Grade */}
        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl overflow-hidden" role="table" aria-label={`Grade de horários — ${getWeekLabel(weekOffset)}`}>
          <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-[#1E2733]" role="row">
            <div className="p-3" role="columnheader" aria-hidden="true" />
            {DAYS.map((day, i) => (
              <div key={day} role="columnheader" className="p-3 text-center border-l border-[#1E2733]">
                <p className="text-white text-xs font-bold tracking-widest" aria-hidden="true">{day}</p>
                <span className="sr-only">{FULL_DAYS[i]}-feira</span>
                <p aria-hidden="true" className="text-[#9AA8B8] text-[10px] mt-0.5">{FULL_DAYS[i].slice(0, 3)}</p>
              </div>
            ))}
          </div>

          {SLOTS.map((slot, si) => (
            <div key={slot.id} role="row" className={`grid grid-cols-[80px_repeat(5,1fr)] ${si < SLOTS.length - 1 ? "border-b border-[#1E2733]" : ""}`}>
              <div role="rowheader" className="p-3 flex items-center justify-center">
                <p className="text-[#9AA8B8] text-[10px] font-medium leading-tight text-center">
                  {slot.label.split(" – ").map((t, i) => (
                    <span key={i} className="block">{t}</span>
                  ))}
                </p>
              </div>

              {DAYS.map((day) => {
                const cell = schedule[day]?.[slot.id] ?? { status: "vago" };
                const canBook = cell.status === "vago" && !hasBooking;
                return (
                  <div key={day} role="cell" className="p-2 border-l border-[#1E2733]">
                    <SlotCell
                      cell={cell}
                      day={day}
                      slot={slot}
                      canBook={canBook}
                      onVacantClick={() => setBookingModal({ day, slot })}
                      onOccupiedClick={() => setDetailModal({ day, slot, cell })}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Info rodapé */}
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 bg-[#161B22] border border-[#2D3A4A] rounded-xl px-4 py-3">
            <p className="text-[#9AA8B8] text-[10px] font-semibold uppercase tracking-widest mb-1">Regras</p>
            <p className="text-[#9AA8B8] text-xs leading-relaxed">
              Máximo de 1 agendamento por turma por semana · Aprovação obrigatória do professor · Cancelamentos até 30min antes
            </p>
          </div>
          <div className="bg-[#161B22] border border-[#2D3A4A] rounded-xl px-4 py-3 flex items-center gap-3">
            <span aria-hidden="true" className="text-2xl">📞</span>
            <div>
              <p className="text-[#9AA8B8] text-[10px] font-semibold uppercase tracking-widest">Suporte</p>
              <p className="text-[#9AA8B8] text-xs">
                <a href="mailto:ginasio@escola.edu.br" className="hover:text-white underline underline-offset-2">ginasio@escola.edu.br</a>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1E2733] mt-10 py-5 text-center">
        <p className="text-[#9AA8B8] text-xs">© AgendaGym 2026 · Todos os direitos reservados</p>
      </footer>
    </div>
  );
}
