import { useId, useState } from "react";
import AppHeader from "../../components/ui/AppHeader";
import Modal from "../../components/ui/Modal";
import Toast from "../../components/ui/Toast";

// ─── Constantes ───────────────────────────────────────────────────────────────
const MOCK_TEACHER = { nome: "Prof. Marcos Oliveira", disciplina: "Ed. Física" };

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
const CURSOS = ["ALM", "INFO", "AGRO", "ADM"];

const STATUS_CONFIG = {
  vago: { bg: "bg-[#1E2733] hover:bg-[#253040] border border-[#2D3A4A] hover:border-[#00D4A8]/40", label: "Disponível", labelColor: "text-[#9AA8B8]", icon: "＋", iconColor: "text-[#00D4A8]" },
  confirmado: { bg: "bg-[#0D3D2E] border border-[#00D4A8]/50", label: "Confirmado", labelColor: "text-[#00D4A8]", icon: "✓", iconColor: "text-[#00D4A8]" },
  pendente: { bg: "bg-[#3D2E0D] border border-[#F5A623]/50", label: "Aguard. aprovação", labelColor: "text-[#F5A623]", icon: "⏳", iconColor: "text-[#F5A623]" },
  recusado: { bg: "bg-[#3D0D0D] border border-[#FF7B72]/50", label: "Recusado", labelColor: "text-[#FF7B72]", icon: "✕", iconColor: "text-[#FF7B72]" },
  recorrente: { bg: "bg-[#1E1040] border border-[#A78BFA]/50", label: "Recorrente", labelColor: "text-[#A78BFA]", icon: "↻", iconColor: "text-[#A78BFA]" },
  indisponivel: { bg: "bg-[#0D1117] border border-[#1E2733]", label: "Indisponível", labelColor: "text-[#7F8EA0]", icon: "⊘", iconColor: "text-[#7F8EA0]" },
};

// ─── Mock Schedule ─────────────────────────────────────────────────────────────
const INITIAL_SCHEDULE = {
  SEG: { A: { status: "vago" }, B: { status: "recusado", turma: "2º ADM", motivo: "Conflito de horário", sport: "futsal" } },
  TER: { A: { status: "confirmado", turma: "2º INFO", responsavel: "Eduarda Ayala", sport: "volei", descricao: "Vôlei" }, B: { status: "pendente", turma: "2º INFO", responsavel: "Jaykson Silva", sport: "frisbee", descricao: "Frisbee" } },
  QUA: { A: { status: "vago" }, B: { status: "vago" } },
  QUI: { A: { status: "recorrente", turma: "Atletismo", descricao: "Treino Semanal", sport: "outros" }, B: { status: "vago" } },
  SEX: { A: { status: "indisponivel", motivo: "Manutenção do ginásio" }, B: { status: "indisponivel", motivo: "Manutenção do ginásio" } },
};

// ─── Mock Treinos Recorrentes ──────────────────────────────────────────────────
const INITIAL_RECORRENTES = [
  { id: 1, turma: "Atletismo", dia: "QUI", slot: "A", sport: "outros", descricao: "Treino Semanal", ativo: true },
  { id: 2, turma: "Vôlei Feminino", dia: "TER", slot: "B", sport: "volei", descricao: "Treino Inter-turmas", ativo: false },
];

// ─── Mock Relatórios ───────────────────────────────────────────────────────────
const RELATORIO_STATS = {
  totalSemana: 5, pendentes: 1, confirmados: 2, recusados: 1,
  porCurso: { ALM: 3, INFO: 8, AGRO: 2, ADM: 4 },
  porSport: { volei: 6, futsal: 4, frisbee: 3, outros: 4 },
  porDia: { SEG: 2, TER: 4, QUA: 1, QUI: 3, SEX: 0 },
  historico: [
    { semana: "Jun 23–27", total: 6, confirmados: 4, recusados: 2 },
    { semana: "Jun 30–Jul 4", total: 8, confirmados: 6, recusados: 2 },
    { semana: "Jul 7–11", total: 5, confirmados: 3, recusados: 1 },
    { semana: "Jul 14–18", total: 7, confirmados: 5, recusados: 2 },
  ],
  ultimasAtividades: [
    { tipo: "confirmado", turma: "2º INFO", sport: "Vôlei", dia: "TER", hora: "08:14" },
    { tipo: "recusado", turma: "2º ADM", sport: "Futsal", dia: "SEG", hora: "07:50" },
    { tipo: "pendente", turma: "1º AGRO", sport: "Frisbee", dia: "QUA", hora: "07:22" },
    { tipo: "confirmado", turma: "1º ALM", sport: "Futsal", dia: "QUI", hora: "06:58" },
  ],
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getWeekLabel(o) { return o === 0 ? "Semana Atual" : o === 1 ? "Próxima Semana" : o === -1 ? "Semana Passada" : o > 0 ? `+${o} semanas` : `${o} semanas`; }
function getDateRange(offset) {
  const now = new Date(), day = now.getDay(), monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offset * 7);
  const friday = new Date(monday); friday.setDate(monday.getDate() + 4);
  const fmt = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  return `${fmt(monday)} – ${fmt(friday)}`;
}
function sportIcon(id) { return SPORTS.find((s) => s.id === id)?.icon ?? "🏅"; }
function sportLabel(id) { return SPORTS.find((s) => s.id === id)?.label ?? "Outro"; }
function slotDescription(day, slot, cell) {
  const when = `${FULL_DAYS[DAYS.indexOf(day)]}-feira, ${slot.label}`;
  if (cell.status === "vago") return `${when}: livre.`;
  const cfg = STATUS_CONFIG[cell.status];
  return `${when}: ${cfg.label}${cell.turma ? ` — ${cell.turma}` : ""}.`;
}

// ─── Shared Row ────────────────────────────────────────────────────────────────
function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <dt className="text-[#9AA8B8] text-xs">{label}</dt>
      <dd className="text-white text-xs font-medium m-0 text-right">{value}</dd>
    </div>
  );
}

// ─── Modal: Aprovar/Recusar ────────────────────────────────────────────────────
function ApprovalModal({ cell, day, slot, onApprove, onReject, onClose }) {
  const uid = useId();
  const [motivo, setMotivo] = useState("");
  const [view, setView] = useState("main"); // "main" | "rejeitar"
  const [touched, setTouched] = useState(false);
  const error = touched && !motivo.trim() ? "Informe o motivo da recusa para o aluno entender a decisão." : null;

  const submitReject = () => {
    setTouched(true);
    if (!motivo.trim()) return;
    onReject(day, slot, motivo);
  };

  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="w-10 h-10 rounded-xl bg-[#F5A623]/15 flex items-center justify-center text-xl">⏳</div>
          <div>
            <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Solicitação Pendente</h2>
            <p className="text-[#9AA8B8] text-xs">Aguardando sua decisão</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar" className="w-9 h-9 rounded-lg text-[#7F8EA0] hover:text-white hover:bg-[#1E2733] flex items-center justify-center">
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <dl className="bg-[#0D1117] rounded-xl p-4 mb-4 space-y-2">
        <Row label="Turma" value={cell.turma} />
        <Row label="Responsável" value={cell.responsavel} />
        <Row label="Dia" value={`${FULL_DAYS[DAYS.indexOf(day)]}-feira`} />
        <Row label="Horário" value={slot.label} />
        <Row label="Modalidade" value={`${sportIcon(cell.sport)} ${sportLabel(cell.sport)}`} />
        {cell.descricao && <Row label="Descrição" value={cell.descricao} />}
      </dl>

      {view === "main" ? (
        <div className="flex gap-3">
          <button type="button" onClick={() => setView("rejeitar")} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#FF7B72]/40 text-[#FF7B72] text-sm hover:bg-[#3D0D0D] transition-colors">
            <span aria-hidden="true">✕</span> Recusar
          </button>
          <button type="button" onClick={() => onApprove(day, slot)} className="flex-1 min-h-12 py-2.5 rounded-xl bg-[#00D4A8] text-[#0D1117] text-sm font-semibold hover:bg-[#00BF97] transition-colors">
            <span aria-hidden="true">✓</span> Aprovar
          </button>
        </div>
      ) : (
        <div>
          <label htmlFor={`${uid}-motivo`} className="block text-[#9AA8B8] text-xs mb-2">
            Motivo da recusa <span aria-hidden="true" className="text-[#FF7B72]">*</span><span className="sr-only">(obrigatório)</span>
          </label>
          <input
            id={`${uid}-motivo`} type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ex: Ginásio reservado para evento..." aria-invalid={Boolean(error)} aria-describedby={error ? `${uid}-motivo-err` : undefined}
            className={`w-full min-h-11 bg-[#0D1117] border ${error ? "border-[#FF7B72]" : "border-[#2D3A4A]"} focus:border-[#FF7B72]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#7F8EA0] mb-1.5 transition-colors`}
          />
          {error && <p id={`${uid}-motivo-err`} role="alert" className="text-[#FF7B72] text-xs mb-2"><span aria-hidden="true">⚠ </span>{error}</p>}
          <div className="flex gap-3 mt-2">
            <button type="button" onClick={() => setView("main")} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">Voltar</button>
            <button type="button" onClick={submitReject} className="flex-1 min-h-12 py-2.5 rounded-xl text-sm font-semibold transition-colors bg-[#FF7B72] text-[#0D1117] hover:bg-[#ff958d]">
              Confirmar recusa
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ─── Modal: Detalhe de slot (prof) ─────────────────────────────────────────────
function TeacherDetailModal({ cell, day, slot, onClose, onFree, onBlockToggle }) {
  const uid = useId();
  const cfg = STATUS_CONFIG[cell.status];
  const isIndisponivel = cell.status === "indisponivel";
  const bgMap = { confirmado: "bg-[#0D3D2E]", pendente: "bg-[#3D2E0D]", recusado: "bg-[#3D0D0D]", recorrente: "bg-[#1E1040]", indisponivel: "bg-[#0D1117]" };
  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Detalhes do Slot</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="w-9 h-9 rounded-lg text-[#7F8EA0] hover:text-white hover:bg-[#1E2733] flex items-center justify-center">
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className={`rounded-xl p-4 mb-4 ${bgMap[cell.status] || "bg-[#1E2733]"}`}>
        <div className="flex items-center gap-2 mb-1">
          <span aria-hidden="true" className={`text-lg ${cfg.iconColor}`}>{cfg.icon}</span>
          <span className={`text-sm font-semibold ${cfg.labelColor}`}>{cfg.label}</span>
        </div>
        {cell.turma && <p className="text-white font-bold">{cell.turma}</p>}
        {cell.sport && <p className="text-[#9AA8B8] text-xs mt-0.5">{sportIcon(cell.sport)} {sportLabel(cell.sport)}</p>}
        {cell.descricao && <p className={`text-xs italic mt-0.5 ${cfg.labelColor}`}>{cell.descricao}</p>}
      </div>
      <dl className="bg-[#0D1117] rounded-xl p-4 mb-5 space-y-2">
        <Row label="Dia" value={`${FULL_DAYS[DAYS.indexOf(day)]}-feira`} />
        <Row label="Horário" value={slot.label} />
        {cell.responsavel && <Row label="Responsável" value={cell.responsavel} />}
        {cell.motivo && <Row label="Motivo" value={cell.motivo} />}
      </dl>
      <div className="flex flex-col gap-2">
        {isIndisponivel ? (
          <button type="button" onClick={() => onBlockToggle(day, slot, false)} className="w-full min-h-12 py-2.5 rounded-xl bg-[#1E2733] border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#253040] hover:text-white transition-colors">
            <span aria-hidden="true">↩</span> Tornar disponível
          </button>
        ) : (
          <>
            {(cell.status === "confirmado" || cell.status === "recorrente") && (
              <button type="button" onClick={() => onFree(day, slot)} className="w-full min-h-12 py-2.5 rounded-xl border border-[#FF7B72]/40 text-[#FF7B72] text-sm hover:bg-[#3D0D0D] transition-colors">
                Liberar horário
              </button>
            )}
            <button type="button" onClick={() => onBlockToggle(day, slot, true)} className="w-full min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">
              <span aria-hidden="true">⊘</span> Marcar indisponível
            </button>
          </>
        )}
        <button type="button" onClick={onClose} className="w-full min-h-12 py-2.5 rounded-xl bg-[#1E2733] text-white text-sm hover:bg-[#253040] transition-colors">Fechar</button>
      </div>
    </Modal>
  );
}

// ─── Modal: Novo Treino Recorrente ─────────────────────────────────────────────
function RecurrentModal({ onConfirm, onClose }) {
  const uid = useId();
  const [form, setForm] = useState({ turma: "", dia: "SEG", slot: "A", sport: "", descricao: "" });
  const [touched, setTouched] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const needsDesc = form.sport === "outros";
  const canSave = form.turma.trim() && form.sport && (!needsDesc || form.descricao.trim());
  const errors = {
    turma: touched && !form.turma.trim() ? "Informe a turma ou grupo." : null,
    sport: touched && !form.sport ? "Escolha a modalidade." : null,
    descricao: touched && needsDesc && !form.descricao.trim() ? "Descreva a atividade." : null,
  };

  const submit = () => {
    setTouched(true);
    if (!canSave) return;
    onConfirm(form);
  };

  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      <div className="flex items-center gap-3 mb-5">
        <div aria-hidden="true" className="w-10 h-10 rounded-xl bg-[#A78BFA]/15 flex items-center justify-center text-xl">↻</div>
        <div>
          <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Novo Treino Recorrente</h2>
          <p className="text-[#9AA8B8] text-xs">Repete toda semana automaticamente</p>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        <div>
          <label htmlFor={`${uid}-turma`} className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest block mb-1.5">
            Turma / Grupo <span aria-hidden="true" className="text-[#FF7B72]">*</span><span className="sr-only">(obrigatório)</span>
          </label>
          <input
            id={`${uid}-turma`} type="text" value={form.turma} onChange={(e) => set("turma", e.target.value)} placeholder="Ex: Vôlei Feminino, Atletismo..."
            aria-invalid={Boolean(errors.turma)} aria-describedby={errors.turma ? `${uid}-turma-err` : undefined}
            className={`w-full min-h-11 bg-[#0D1117] border ${errors.turma ? "border-[#FF7B72]" : "border-[#2D3A4A]"} focus:border-[#A78BFA]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#7F8EA0] transition-colors`}
          />
          {errors.turma && <p id={`${uid}-turma-err`} role="alert" className="text-[#FF7B72] text-xs mt-1.5"><span aria-hidden="true">⚠ </span>{errors.turma}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${uid}-dia`} className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest block mb-1.5">Dia</label>
            <select id={`${uid}-dia`} value={form.dia} onChange={(e) => set("dia", e.target.value)}
              className="w-full min-h-11 bg-[#0D1117] border border-[#2D3A4A] focus:border-[#A78BFA]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white transition-colors">
              {DAYS.map((d, i) => <option key={d} value={d}>{FULL_DAYS[i].slice(0, 3)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-slot`} className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest block mb-1.5">Horário</label>
            <select id={`${uid}-slot`} value={form.slot} onChange={(e) => set("slot", e.target.value)}
              className="w-full min-h-11 bg-[#0D1117] border border-[#2D3A4A] focus:border-[#A78BFA]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white transition-colors">
              {SLOTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <fieldset>
          <legend className="text-[#9AA8B8] text-xs font-semibold uppercase tracking-widest mb-1.5">
            Modalidade <span aria-hidden="true" className="text-[#FF7B72]">*</span><span className="sr-only">(obrigatório)</span>
          </legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-describedby={errors.sport ? `${uid}-sport-err` : undefined}>
            {SPORTS.map((s) => {
              const sel = form.sport === s.id;
              return (
                <button key={s.id} type="button" role="radio" aria-checked={sel} onClick={() => set("sport", s.id)}
                  className={`min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-sm transition-all
                    ${sel ? "bg-[#A78BFA]/10 border-[#A78BFA]/60 text-[#A78BFA]" : "bg-[#0D1117] border-[#2D3A4A] text-[#9AA8B8] hover:border-[#3D4A5A]"}`}>
                  <span aria-hidden="true">{s.icon}</span><span className="font-medium">{s.label}</span>
                  {sel && <span aria-hidden="true" className="ml-auto text-xs">✓</span>}
                </button>
              );
            })}
          </div>
          {errors.sport && <p id={`${uid}-sport-err`} role="alert" className="text-[#FF7B72] text-xs mt-2"><span aria-hidden="true">⚠ </span>{errors.sport}</p>}
        </fieldset>
        {needsDesc && (
          <div>
            <label htmlFor={`${uid}-desc`} className="sr-only">Descreva a atividade</label>
            <input
              id={`${uid}-desc`} type="text" value={form.descricao} onChange={(e) => set("descricao", e.target.value)}
              placeholder="Descreva a atividade..." maxLength={40} aria-invalid={Boolean(errors.descricao)} aria-describedby={errors.descricao ? `${uid}-desc-err` : undefined}
              className={`w-full min-h-11 bg-[#0D1117] border ${errors.descricao ? "border-[#FF7B72]" : "border-[#2D3A4A]"} focus:border-[#A78BFA]/60 outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#7F8EA0] transition-colors`}
            />
            {errors.descricao && <p id={`${uid}-desc-err`} role="alert" className="text-[#FF7B72] text-xs mt-1.5"><span aria-hidden="true">⚠ </span>{errors.descricao}</p>}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">Cancelar</button>
        <button type="button" onClick={submit} aria-disabled={!canSave}
          className={`flex-1 min-h-12 py-2.5 rounded-xl text-sm font-semibold transition-colors ${canSave ? "bg-[#A78BFA] text-[#0D1117] hover:bg-[#9370e8]" : "bg-[#1E2733] text-[#7F8EA0] hover:bg-[#253040]"}`}>
          Salvar treino
        </button>
      </div>
    </Modal>
  );
}

// ─── Modal: Bloquear Horário ────────────────────────────────────────────────────
function BlockModal({ day, slot, onConfirm, onClose }) {
  const uid = useId();
  const [motivo, setMotivo] = useState("");
  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose}>
      <div className="flex items-center gap-3 mb-5">
        <div aria-hidden="true" className="w-10 h-10 rounded-xl bg-[#2D3A4A] flex items-center justify-center text-xl">⊘</div>
        <div>
          <h2 id={`${uid}-title`} className="text-white font-semibold text-base">Bloquear Horário</h2>
          <p className="text-[#9AA8B8] text-xs">{FULL_DAYS[DAYS.indexOf(day)]}-feira · {slot.label}</p>
        </div>
      </div>
      <label htmlFor={`${uid}-motivo`} className="block text-[#9AA8B8] text-xs mb-2">Motivo (opcional)</label>
      <input id={`${uid}-motivo`} type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)}
        placeholder="Ex: Evento escolar, manutenção..."
        className="w-full min-h-11 bg-[#0D1117] border border-[#2D3A4A] focus:border-[#9AA8B8] outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#7F8EA0] mb-5 transition-colors" />
      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">Cancelar</button>
        <button type="button" onClick={() => onConfirm(day, slot, motivo)} className="flex-1 min-h-12 py-2.5 rounded-xl bg-[#1E2733] border border-[#3D4A5A] text-white text-sm font-semibold hover:bg-[#253040] transition-colors">
          <span aria-hidden="true">⊘</span> Bloquear
        </button>
      </div>
    </Modal>
  );
}

// ─── Confirmação: liberar / remover (Nielsen #5) ───────────────────────────────
function ConfirmModal({ title, desc, confirmLabel, onConfirm, onClose, tone = "danger" }) {
  const uid = useId();
  const toneCls = tone === "danger" ? "bg-[#FF7B72] text-[#0D1117] hover:bg-[#ff958d]" : "bg-[#A78BFA] text-[#0D1117] hover:bg-[#9370e8]";
  return (
    <Modal labelledBy={`${uid}-title`} onClose={onClose} className="max-w-xs text-center">
      <p aria-hidden="true" className="text-4xl mb-3">{tone === "danger" ? "⚠️" : "🗑️"}</p>
      <h2 id={`${uid}-title`} className="text-white font-semibold mb-2">{title}</h2>
      <p className="text-[#9AA8B8] text-sm mb-5">{desc}</p>
      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-12 py-2.5 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733] transition-colors">Cancelar</button>
        <button type="button" onClick={onConfirm} className={`flex-1 min-h-12 py-2.5 rounded-xl text-sm font-semibold transition-colors ${toneCls}`}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

// ─── Grade Cell (professor) ────────────────────────────────────────────────────
function TeacherSlotCell({ day, slot, cell, onClick }) {
  const cfg = STATUS_CONFIG[cell.status];
  const isVago = cell.status === "vago";
  const isIndisponivel = cell.status === "indisponivel";
  return (
    <button type="button" onClick={onClick} aria-label={slotDescription(day, slot, cell)}
      className={`w-full min-h-[4.5rem] rounded-xl p-3 text-left transition-all duration-150 active:scale-[0.97] ${cfg.bg}`}>
      <div aria-hidden="true">
        {isIndisponivel ? (
          <div className="flex flex-col items-center justify-center py-1 gap-1" style={{ backgroundImage: "repeating-linear-gradient(-45deg,transparent,transparent 4px,rgba(255,255,255,0.02) 4px,rgba(255,255,255,0.02) 8px)" }}>
            <span className="text-[#7F8EA0] text-base">⊘</span>
            <span className="text-[#7F8EA0] text-[10px] font-semibold uppercase tracking-widest">Indisponível</span>
            {cell.motivo && <span className="text-[#5A6B7D] text-[9px] text-center">{cell.motivo}</span>}
          </div>
        ) : isVago ? (
          <div className="flex items-center justify-between">
            <span className="text-[#9AA8B8] text-xs">Livre</span>
            <span className="text-[10px] text-[#9AA8B8] border border-[#2D3A4A] rounded px-1.5 py-0.5">+ ação</span>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-1">
              <div className="min-w-0">
                {cell.sport && <span className="text-sm">{sportIcon(cell.sport)}</span>}
                <p className="text-white text-xs font-semibold truncate mt-0.5">{cell.turma}</p>
                {cell.responsavel && <p className="text-[#9AA8B8] text-[10px] truncate">{cell.responsavel}</p>}
              </div>
              <span className={`text-sm shrink-0 ${cfg.iconColor}`}>{cfg.icon}</span>
            </div>
            {cell.status === "pendente" && (
              <div className="mt-1.5 pt-1.5 border-t border-[#F5A623]/20">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#F5A623]">Aguarda aprovação</span>
              </div>
            )}
          </>
        )}
      </div>
    </button>
  );
}

// ─── Aba: Grade ────────────────────────────────────────────────────────────────
function TabGrade({ schedule, setSchedule, showToast }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [approvalModal, setApprovalModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [blockModal, setBlockModal] = useState(null);
  const [confirmFree, setConfirmFree] = useState(null);

  const pendentes = [];
  DAYS.forEach((d) => SLOTS.forEach((s) => {
    const c = schedule[d]?.[s.id];
    if (c?.status === "pendente") pendentes.push({ day: d, slot: s, cell: c });
  }));

  const handleApprove = (day, slot) => {
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { ...prev[day][slot.id], status: "confirmado" } } }));
    setApprovalModal(null);
    showToast(`Agendamento de ${FULL_DAYS[DAYS.indexOf(day)]}-feira aprovado!`, "success");
  };
  const handleReject = (day, slot, motivo) => {
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { ...prev[day][slot.id], status: "recusado", motivo } } }));
    setApprovalModal(null);
    showToast(`Agendamento de ${FULL_DAYS[DAYS.indexOf(day)]}-feira recusado.`, "warning");
  };
  const handleFree = () => {
    const { day, slot } = confirmFree;
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { status: "vago" } } }));
    setDetailModal(null);
    setConfirmFree(null);
    showToast("Horário liberado.", "warning");
  };
  const handleBlockToggle = (day, slot, block) => {
    if (block) { setDetailModal(null); setBlockModal({ day, slot }); }
    else { setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { status: "vago" } } })); setDetailModal(null); showToast("Horário disponibilizado.", "success"); }
  };
  const handleConfirmBlock = (day, slot, motivo) => {
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], [slot.id]: { status: "indisponivel", motivo: motivo || "Bloqueado pelo professor" } } }));
    setBlockModal(null);
    showToast("Horário bloqueado.", "warning");
  };

  const handleCellClick = (day, slot, cell) => {
    if (cell.status === "pendente") setApprovalModal({ day, slot, cell });
    else if (cell.status !== "vago") setDetailModal({ day, slot, cell });
  };

  return (
    <div>
      {approvalModal && <ApprovalModal {...approvalModal} onApprove={handleApprove} onReject={handleReject} onClose={() => setApprovalModal(null)} />}
      {detailModal && (
        <TeacherDetailModal
          {...detailModal}
          onClose={() => setDetailModal(null)}
          onFree={(day, slot) => setConfirmFree({ day, slot })}
          onBlockToggle={handleBlockToggle}
        />
      )}
      {blockModal && <BlockModal {...blockModal} onConfirm={handleConfirmBlock} onClose={() => setBlockModal(null)} />}
      {confirmFree && (
        <ConfirmModal
          title="Liberar este horário?"
          desc="A turma atual perderá a reserva e o horário ficará disponível para novos pedidos."
          confirmLabel="Liberar horário"
          onConfirm={handleFree}
          onClose={() => setConfirmFree(null)}
        />
      )}

      {pendentes.length > 0 && (
        <div role="status" className="bg-[#3D2E0D] border border-[#F5A623]/30 rounded-xl px-4 py-3 mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[#F5A623]">⏳</span>
            <p className="text-[#F5A623] text-sm font-medium">{pendentes.length} solicitação{pendentes.length > 1 ? "s" : ""} aguardando aprovação</p>
          </div>
          <button type="button" onClick={() => setApprovalModal(pendentes[0])} className="min-h-11 text-xs bg-[#F5A623]/20 text-[#F5A623] px-3 rounded-lg hover:bg-[#F5A623]/30 transition-colors shrink-0">
            Revisar <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-5 bg-[#161B22] border border-[#2D3A4A] rounded-xl px-2 py-2">
        <button type="button" onClick={() => setWeekOffset((o) => o - 1)} aria-label="Ver semana anterior" className="min-h-11 text-[#9AA8B8] hover:text-white transition-colors px-3 rounded-lg hover:bg-[#1E2733]"><span aria-hidden="true">←</span> Anterior</button>
        <div className="text-center" aria-live="polite">
          <p className="text-white text-sm font-semibold">{getWeekLabel(weekOffset)}</p>
          <p className="text-[#9AA8B8] text-xs mt-0.5">{getDateRange(weekOffset)}</p>
        </div>
        <button type="button" onClick={() => setWeekOffset((o) => o + 1)} aria-label="Ver próxima semana" className="min-h-11 text-[#9AA8B8] hover:text-white transition-colors px-3 rounded-lg hover:bg-[#1E2733]">Próxima <span aria-hidden="true">→</span></button>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4" aria-label="Legenda dos status de horário">
        {Object.entries(STATUS_CONFIG).map(([k, v]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`text-xs ${v.iconColor}`}>{v.icon}</span>
            <span className="text-xs text-[#9AA8B8]">{v.label}</span>
          </li>
        ))}
      </ul>

      <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl overflow-hidden" role="table" aria-label={`Grade de horários — ${getWeekLabel(weekOffset)}`}>
        <div className="grid grid-cols-[72px_repeat(5,1fr)] border-b border-[#1E2733]" role="row">
          <div className="p-3" role="columnheader" aria-hidden="true" />
          {DAYS.map((d, i) => (
            <div key={d} role="columnheader" className="p-3 text-center border-l border-[#1E2733]">
              <p className="text-white text-xs font-bold tracking-widest" aria-hidden="true">{d}</p>
              <span className="sr-only">{FULL_DAYS[i]}-feira</span>
              <p aria-hidden="true" className="text-[#9AA8B8] text-[10px] mt-0.5">{FULL_DAYS[i].slice(0, 3)}</p>
            </div>
          ))}
        </div>
        {SLOTS.map((slot, si) => (
          <div key={slot.id} role="row" className={`grid grid-cols-[72px_repeat(5,1fr)] ${si < SLOTS.length - 1 ? "border-b border-[#1E2733]" : ""}`}>
            <div role="rowheader" className="p-3 flex items-center justify-center">
              <p className="text-[#9AA8B8] text-[10px] font-medium text-center leading-tight">
                {slot.label.split(" – ").map((t, i) => <span key={i} className="block">{t}</span>)}
              </p>
            </div>
            {DAYS.map((day) => {
              const cell = schedule[day]?.[slot.id] ?? { status: "vago" };
              return (
                <div key={day} role="cell" className="p-2 border-l border-[#1E2733]">
                  <TeacherSlotCell day={day} slot={slot} cell={cell} onClick={() => handleCellClick(day, slot, cell)} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Aba: Treinos Recorrentes ──────────────────────────────────────────────────
function TabRecorrentes({ setSchedule, showToast }) {
  const [recorrentes, setRecorrentes] = useState(INITIAL_RECORRENTES);
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleAdd = (form) => {
    const novo = { id: Date.now(), turma: form.turma, dia: form.dia, slot: form.slot, sport: form.sport, descricao: form.descricao || sportLabel(form.sport), ativo: true };
    setRecorrentes((r) => [...r, novo]);
    setSchedule((prev) => ({
      ...prev,
      [form.dia]: { ...prev[form.dia], [form.slot]: { status: "recorrente", turma: form.turma, sport: form.sport, descricao: form.descricao || sportLabel(form.sport) } },
    }));
    setShowModal(false);
    showToast("Treino recorrente criado!", "success");
  };

  const handleToggle = (id) => {
    setRecorrentes((r) => r.map((x) => (x.id === id ? { ...x, ativo: !x.ativo } : x)));
    const t = recorrentes.find((x) => x.id === id);
    if (t) showToast(t.ativo ? "Treino pausado." : "Treino reativado.", t.ativo ? "warning" : "success");
  };

  const handleDelete = (id) => {
    const t = recorrentes.find((x) => x.id === id);
    setRecorrentes((r) => r.filter((x) => x.id !== id));
    setSchedule((prev) => ({ ...prev, [t.dia]: { ...prev[t.dia], [t.slot]: { status: "vago" } } }));
    setConfirmDelete(null);
    showToast("Treino removido.", "warning");
  };

  return (
    <div>
      {showModal && <RecurrentModal onConfirm={handleAdd} onClose={() => setShowModal(false)} />}
      {confirmDelete && (
        <ConfirmModal
          title="Remover treino?"
          desc="Esta ação também liberará o slot na grade semanal."
          confirmLabel="Remover"
          onConfirm={() => handleDelete(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
        />
      )}

      <div className="flex items-center justify-between mb-5 gap-3">
        <div>
          <h2 className="text-white font-semibold text-base">Treinos Recorrentes</h2>
          <p className="text-[#9AA8B8] text-xs mt-0.5">Reservas que se repetem toda semana automaticamente</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="min-h-11 flex items-center gap-2 bg-[#A78BFA] text-[#0D1117] text-xs font-bold px-4 rounded-xl hover:bg-[#9370e8] transition-colors shrink-0">
          <span aria-hidden="true">↻</span> Novo treino
        </button>
      </div>

      {recorrentes.length === 0 ? (
        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-10 text-center">
          <p aria-hidden="true" className="text-4xl mb-3">🗓️</p>
          <p className="text-white font-medium mb-1">Nenhum treino recorrente</p>
          <p className="text-[#9AA8B8] text-sm">Crie um para reservar automaticamente toda semana.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {recorrentes.map((t) => (
            <li key={t.id} className={`bg-[#161B22] border rounded-2xl p-4 flex items-center gap-4 transition-all ${t.ativo ? "border-[#A78BFA]/40" : "border-[#2D3A4A] opacity-70"}`}>
              <div aria-hidden="true" className="w-10 h-10 rounded-xl bg-[#A78BFA]/10 flex items-center justify-center text-xl shrink-0">{sportIcon(t.sport)}</div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm truncate">{t.turma}</p>
                <p className="text-[#9AA8B8] text-xs mt-0.5">{FULL_DAYS[DAYS.indexOf(t.dia)]}-feira · {SLOTS.find((s) => s.id === t.slot)?.label} · {sportLabel(t.sport)}</p>
                {t.descricao && <p className="text-[#C9BBFB] text-xs italic mt-0.5">{t.descricao}</p>}
                <p className="text-xs mt-1 font-medium" style={{ color: t.ativo ? "#A78BFA" : "#9AA8B8" }}>{t.ativo ? "Ativo" : "Pausado"}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button" role="switch" aria-checked={t.ativo} aria-label={`${t.ativo ? "Pausar" : "Reativar"} treino de ${t.turma}`}
                  onClick={() => handleToggle(t.id)}
                  className={`relative w-12 h-7 rounded-full transition-colors ${t.ativo ? "bg-[#A78BFA]" : "bg-[#2D3A4A]"}`}
                >
                  <span aria-hidden="true" className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${t.ativo ? "left-6" : "left-1"}`} />
                </button>
                <button type="button" onClick={() => setConfirmDelete(t.id)} aria-label={`Remover treino de ${t.turma}`} className="w-11 h-11 text-[#9AA8B8] hover:text-[#FF7B72] text-base transition-colors rounded-lg hover:bg-[#1E2733] flex items-center justify-center">
                  <span aria-hidden="true">🗑</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 bg-[#161B22] border border-[#2D3A4A] rounded-xl px-4 py-3">
        <p className="text-[#9AA8B8] text-[10px] font-semibold uppercase tracking-widest mb-1">Como funciona</p>
        <p className="text-[#9AA8B8] text-xs leading-relaxed">Treinos recorrentes reservam o slot automaticamente toda semana. Desative o controle para pausar sem remover. Conflitos com agendamentos pendentes serão sinalizados.</p>
      </div>
    </div>
  );
}

// ─── Aba: Relatórios ───────────────────────────────────────────────────────────
function TabRelatorios() {
  const s = RELATORIO_STATS;
  const maxDia = Math.max(...Object.values(s.porDia));
  const maxCurso = Math.max(...Object.values(s.porCurso));
  const maxSport = Math.max(...Object.values(s.porSport));
  const totalSport = Object.values(s.porSport).reduce((a, b) => a + b, 0);

  const statusBadge = (tipo) => {
    const map = { confirmado: "bg-[#0D3D2E] text-[#00D4A8]", recusado: "bg-[#3D0D0D] text-[#FF7B72]", pendente: "bg-[#3D2E0D] text-[#F5A623]" };
    const icons = { confirmado: "✓", recusado: "✕", pendente: "⏳" };
    return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${map[tipo]}`}><span aria-hidden="true">{icons[tipo]} </span>{tipo.charAt(0).toUpperCase() + tipo.slice(1)}</span>;
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Esta semana", value: s.totalSemana, color: "text-white", bg: "bg-[#161B22]" },
          { label: "Confirmados", value: s.confirmados, color: "text-[#00D4A8]", bg: "bg-[#0D3D2E]" },
          { label: "Pendentes", value: s.pendentes, color: "text-[#F5A623]", bg: "bg-[#3D2E0D]" },
          { label: "Recusados", value: s.recusados, color: "text-[#FF7B72]", bg: "bg-[#3D0D0D]" },
        ].map((k) => (
          <div key={k.label} className={`${k.bg} border border-[#2D3A4A] rounded-2xl px-4 py-4`}>
            <p className="text-[#9AA8B8] text-xs mb-1">{k.label}</p>
            <p className={`text-3xl font-bold ${k.color}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4">
          <h3 className="text-white text-sm font-semibold mb-4">Agendamentos por dia</h3>
          <div className="space-y-2.5">
            {DAYS.map((d, i) => {
              const v = s.porDia[d];
              return (
                <div key={d} className="flex items-center gap-3">
                  <span className="text-[#9AA8B8] text-xs w-8 shrink-0">{FULL_DAYS[i].slice(0, 3)}</span>
                  <div role="img" aria-label={`${FULL_DAYS[i]}: ${v} agendamento${v === 1 ? "" : "s"}`} className="flex-1 bg-[#0D1117] rounded-full h-2 overflow-hidden">
                    <div aria-hidden="true" className="h-full bg-[#00D4A8] rounded-full transition-all" style={{ width: `${maxDia ? (v / maxDia) * 100 : 0}%` }} />
                  </div>
                  <span aria-hidden="true" className="text-white text-xs font-bold w-4 text-right">{v}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4">
          <h3 className="text-white text-sm font-semibold mb-4">Modalidades mais agendadas</h3>
          <div className="space-y-2.5">
            {SPORTS.map((sp) => {
              const v = s.porSport[sp.id] || 0;
              const pct = totalSport ? Math.round((v / totalSport) * 100) : 0;
              return (
                <div key={sp.id} className="flex items-center gap-3">
                  <span aria-hidden="true" className="text-base w-6 shrink-0">{sp.icon}</span>
                  <span className="sr-only">{sp.label}</span>
                  <div role="img" aria-label={`${sp.label}: ${pct}%`} className="flex-1 bg-[#0D1117] rounded-full h-2 overflow-hidden">
                    <div aria-hidden="true" className="h-full bg-[#A78BFA] rounded-full transition-all" style={{ width: `${maxSport ? (v / maxSport) * 100 : 0}%` }} />
                  </div>
                  <span aria-hidden="true" className="text-[#9AA8B8] text-xs w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4">
          <h3 className="text-white text-sm font-semibold mb-4">Agendamentos por curso</h3>
          <div className="space-y-2.5">
            {CURSOS.map((c) => {
              const v = s.porCurso[c] || 0;
              return (
                <div key={c} className="flex items-center gap-3">
                  <span className="text-[#9AA8B8] text-xs w-10 shrink-0 font-semibold">{c}</span>
                  <div role="img" aria-label={`Curso ${c}: ${v} agendamentos`} className="flex-1 bg-[#0D1117] rounded-full h-2 overflow-hidden">
                    <div aria-hidden="true" className="h-full bg-[#F5A623] rounded-full transition-all" style={{ width: `${maxCurso ? (v / maxCurso) * 100 : 0}%` }} />
                  </div>
                  <span aria-hidden="true" className="text-white text-xs font-bold w-4 text-right">{v}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4">
          <h3 className="text-white text-sm font-semibold mb-4">Histórico semanal</h3>
          <ul className="space-y-2">
            {s.historico.map((h, i) => (
              <li key={i} className="flex items-center gap-3 bg-[#0D1117] rounded-xl px-3 py-2">
                <span className="text-[#9AA8B8] text-xs flex-1">{h.semana}</span>
                <span className="text-[#00D4A8] text-xs font-bold">{h.confirmados}<span aria-hidden="true">✓</span><span className="sr-only"> confirmados</span></span>
                <span className="text-[#FF7B72] text-xs font-bold">{h.recusados}<span aria-hidden="true">✕</span><span className="sr-only"> recusados</span></span>
                <span className="text-white text-xs font-semibold">{h.total} total</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4">
        <h3 className="text-white text-sm font-semibold mb-4">Últimas atividades</h3>
        <ul className="space-y-2">
          {s.ultimasAtividades.map((a, i) => (
            <li key={i} className="flex items-center gap-3 py-2 border-b border-[#1E2733] last:border-0">
              <div aria-hidden="true" className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${a.tipo === "confirmado" ? "bg-[#0D3D2E]" : a.tipo === "recusado" ? "bg-[#3D0D0D]" : "bg-[#3D2E0D]"}`}>
                {a.tipo === "confirmado" ? "✓" : a.tipo === "recusado" ? "✕" : "⏳"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium">{a.turma} · {a.sport}</p>
                <p className="text-[#9AA8B8] text-[10px]">{FULL_DAYS[DAYS.indexOf(a.dia)]}-feira</p>
              </div>
              <div className="text-right shrink-0">
                {statusBadge(a.tipo)}
                <p className="text-[#9AA8B8] text-[10px] mt-0.5">{a.hora}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-[#161B22] border border-[#2D3A4A] rounded-2xl p-4 flex items-center gap-5">
        <div className="relative w-16 h-16 shrink-0" role="img" aria-label={`Taxa de aprovação: ${Math.round((s.confirmados / (s.confirmados + s.recusados)) * 100)}%`}>
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1E2733" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#00D4A8" strokeWidth="3" strokeDasharray={`${(s.confirmados / (s.confirmados + s.recusados)) * 100} 100`} strokeLinecap="round" />
          </svg>
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">{Math.round((s.confirmados / (s.confirmados + s.recusados)) * 100)}%</span>
        </div>
        <div>
          <p className="text-white font-semibold text-sm">Taxa de aprovação</p>
          <p className="text-[#9AA8B8] text-xs mt-0.5">{s.confirmados} aprovados · {s.recusados} recusados · {s.pendentes} pendente{s.pendentes > 1 ? "s" : ""}</p>
        </div>
      </div>
    </div>
  );
}

function exportDashboardData(schedule) {
  const rows = [
    ["Painel do Professor"],
    ["Professor", MOCK_TEACHER.nome],
    ["Disciplina", MOCK_TEACHER.disciplina],
    [],
    ["Resumo semanal"],
    ["Indicador", "Quantidade"],
    ["Agendamentos", RELATORIO_STATS.totalSemana],
    ["Confirmados", RELATORIO_STATS.confirmados],
    ["Pendentes", RELATORIO_STATS.pendentes],
    ["Recusados", RELATORIO_STATS.recusados],
    [],
    ["Agendamentos por dia"],
    ["Dia", "Quantidade"],
    ...DAYS.map((day, index) => [FULL_DAYS[index], RELATORIO_STATS.porDia[day]]),
    [],
    ["Agendamentos por curso"],
    ["Curso", "Quantidade"],
    ...CURSOS.map((curso) => [curso, RELATORIO_STATS.porCurso[curso] || 0]),
    [],
    ["Agendamentos por modalidade"],
    ["Modalidade", "Quantidade"],
    ...SPORTS.map((sport) => [sport.label, RELATORIO_STATS.porSport[sport.id] || 0]),
    [],
    ["Histórico semanal"],
    ["Semana", "Total", "Confirmados", "Recusados"],
    ...RELATORIO_STATS.historico.map((week) => [week.semana, week.total, week.confirmados, week.recusados]),
    [],
    ["Últimas atividades"],
    ["Status", "Turma", "Modalidade", "Dia", "Horário"],
    ...RELATORIO_STATS.ultimasAtividades.map((activity) => [
      activity.tipo,
      activity.turma,
      activity.sport,
      FULL_DAYS[DAYS.indexOf(activity.dia)],
      activity.hora,
    ]),
    [],
    ["Grade semanal"],
    ["Dia", "Horário", "Status", "Turma", "Responsável", "Modalidade", "Descrição", "Motivo"],
    ...DAYS.flatMap((day, index) => SLOTS.map((slot) => {
      const cell = schedule[day]?.[slot.id] ?? { status: "vago" };
      return [
        FULL_DAYS[index],
        slot.label,
        STATUS_CONFIG[cell.status]?.label ?? cell.status,
        cell.turma || "",
        cell.responsavel || "",
        cell.sport ? sportLabel(cell.sport) : "",
        cell.descricao || "",
        cell.motivo || "",
      ];
    })),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(";")).join("\r\n")}`;
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `agendagym-dashboard-professor-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ─── Dashboard Principal ───────────────────────────────────────────────────────
export default function TeacherDashboard() {
  const [tab, setTab] = useState("grade");
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const pendentesCount = DAYS.reduce((acc, d) => acc + SLOTS.filter((s) => schedule[d]?.[s.id]?.status === "pendente").length, 0);

  const TABS = [
    { id: "grade", label: "Grade", icon: "📅", badge: pendentesCount || null },
    { id: "recorrentes", label: "Recorrentes", icon: "↻", badge: null },
    { id: "relatorios", label: "Relatórios", icon: "📊", badge: null },
  ];

  return (
    <div className="min-h-screen bg-[#0D1117] text-white">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      <AppHeader roleLabel="Professor" roleColor="#A78BFA" userInitial={MOCK_TEACHER.nome.split(" ").pop().charAt(0)} userText={MOCK_TEACHER.nome} />

      <main id="conteudo" className="max-w-5xl mx-auto px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white"><span aria-hidden="true">Painel do Professor 👨‍🏫</span><span className="sr-only">Painel do Professor</span></h1>
            <p className="text-[#9AA8B8] text-sm mt-0.5">{MOCK_TEACHER.nome} · {MOCK_TEACHER.disciplina}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              exportDashboardData(schedule);
              showToast("Dados do painel exportados em CSV.", "success");
            }}
            className="min-h-11 flex items-center gap-2 bg-[#A78BFA] text-[#0D1117] text-xs font-bold px-4 rounded-xl hover:bg-[#9370e8] transition-colors"
          >
            <span aria-hidden="true">⇩</span> Exportar dados
          </button>
        </div>

        <div role="tablist" aria-label="Seções do painel" className="flex gap-1 bg-[#161B22] border border-[#2D3A4A] rounded-xl p-1 mb-6">
          {TABS.map((t) => (
            <button
              key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`flex-1 min-h-11 flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all relative
                ${tab === t.id ? "bg-[#0D1117] text-white shadow-sm" : "text-[#9AA8B8] hover:text-white hover:bg-[#1E2733]"}`}
            >
              <span aria-hidden="true">{t.icon}</span>
              <span className="hidden sm:inline">{t.label}</span>
              {t.badge && (
                <span aria-hidden="true" className="absolute top-1 right-1 w-4 h-4 bg-[#F5A623] text-[#0D1117] text-[9px] font-bold rounded-full flex items-center justify-center">{t.badge}</span>
              )}
              {t.badge && <span className="sr-only">, {t.badge} pendente{t.badge > 1 ? "s" : ""}</span>}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === "grade" && <TabGrade schedule={schedule} setSchedule={setSchedule} showToast={showToast} />}
          {tab === "recorrentes" && <TabRecorrentes schedule={schedule} setSchedule={setSchedule} showToast={showToast} />}
          {tab === "relatorios" && <TabRelatorios />}
        </div>
      </main>

      <footer className="border-t border-[#1E2733] mt-10 py-5 text-center">
        <p className="text-[#9AA8B8] text-xs">© AgendaGym 2026 · Todos os direitos reservados</p>
      </footer>
    </div>
  );
}
