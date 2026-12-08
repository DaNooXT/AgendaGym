import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "./Logo";
import Modal from "./Modal";
import HelpModal from "./HelpModal";
import { logout } from "../../auth/session";

/** Cabeçalho compartilhado entre as dashboards (Nielsen #4 consistência). */
export default function AppHeader({ roleLabel, roleColor = "#00D4A8", userInitial, userText }) {
  const navigate = useNavigate();
  const [help, setHelp] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const exit = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <header className="bg-[#0D1117] border-b border-[#1E2733] sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={26} />
            <span className="font-bold text-white tracking-tight font-display">AgendaGym</span>
            {roleLabel && (
              <span className="hidden sm:inline text-[11px] font-semibold px-2 py-0.5 rounded-full ml-1" style={{ background: `${roleColor}33`, color: roleColor }}>
                {roleLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:flex items-center gap-2 bg-[#161B22] border border-[#2D3A4A] rounded-lg px-3 py-1.5 mr-1">
              <span aria-hidden="true" className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: `${roleColor}33`, color: roleColor }}>
                {userInitial}
              </span>
              <span className="text-xs text-[#9AA8B8]"><span className="sr-only">Usuário: </span>{userText}</span>
            </div>
            <button onClick={() => setHelp(true)} className="min-h-11 px-3 text-sm text-[#9AA8B8] hover:text-white rounded-lg hover:bg-[#1E2733]">
              <span aria-hidden="true">?</span> Ajuda
            </button>
            <button onClick={() => setConfirmExit(true)} className="min-h-11 flex items-center gap-1.5 text-sm text-[#9AA8B8] hover:text-[#FF7B72] py-1.5 px-3 rounded-lg hover:bg-[#3D0D0D]/50">
              Sair <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </header>

      {help && <HelpModal onClose={() => setHelp(false)} />}
      {confirmExit && (
        <Modal labelledBy="exit-title" onClose={() => setConfirmExit(false)} className="max-w-xs text-center">
          <h2 id="exit-title" className="text-white font-semibold mb-2">Sair da conta?</h2>
          <p className="text-[#9AA8B8] text-sm mb-5">Você voltará para a tela de login.</p>
          <div className="flex gap-3">
            <button onClick={() => setConfirmExit(false)} className="flex-1 py-3 rounded-xl border border-[#2D3A4A] text-[#9AA8B8] text-sm hover:bg-[#1E2733]">Continuar aqui</button>
            <button onClick={exit} className="flex-1 py-3 rounded-xl bg-[#FF7B72] text-[#0D1117] text-sm font-semibold hover:bg-[#ff958d]">Sair</button>
          </div>
        </Modal>
      )}
    </>
  );
}
