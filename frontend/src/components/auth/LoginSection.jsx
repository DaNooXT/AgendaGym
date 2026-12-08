import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../ui/Logo";
import Modal from "../ui/Modal";
import { authenticate, DEMO_USERS, getRemembered, setRemembered } from "../../auth/session";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const ROLES = [
  { id: "aluno", label: "Aluno", icon: "🎒" },
  { id: "professor", label: "Professor", icon: "👨‍🏫" },
];

const FIELD = {
  aluno: { label: "Matrícula", placeholder: "Ex.: 2025310052", hint: "10 dígitos, como no seu cartão escolar.", type: "text", inputMode: "numeric", autoComplete: "username" },
  professor: { label: "E-mail institucional", placeholder: "nome@escola.edu.br", hint: "Use o e-mail fornecido pela escola.", type: "email", inputMode: "email", autoComplete: "username" },
};

function validate(role, id, senha) {
  const errors = {};
  const v = id.trim();
  if (!v) errors.id = role === "aluno" ? "Informe sua matrícula." : "Informe seu e-mail institucional.";
  else if (role === "aluno" && !/^\d{10}$/.test(v)) errors.id = "A matrícula tem 10 dígitos numéricos (você digitou " + v.length + ").";
  else if (role === "professor" && !/^\S+@\S+\.\S+$/.test(v)) errors.id = "Digite um e-mail válido, como nome@escola.edu.br.";
  if (!senha) errors.senha = "Informe sua senha.";
  else if (senha.length < 6) errors.senha = "A senha tem pelo menos 6 caracteres.";
  return errors;
}

function Spinner() {
  return <span aria-hidden="true" className="inline-block w-5 h-5 rounded-full border-2 border-[#0D1117]/30 border-t-[#0D1117] animate-spin" />;
}

/**
 * Login (usado na última seção da apresentação e em /login).
 * Movimento: orbes que seguem o mouse, cartão com tilt 3D, seletor deslizante,
 * botão com brilho, shake em erro e transição de sucesso.
 */
export default function LoginSection({ id = "login", headingAs: Heading = "h2", footer }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const uid = useId();
  const [remembered] = useState(() => getRemembered());

  const [role, setRole] = useState(() => remembered?.role ?? "aluno");
  const [ident, setIdent] = useState(() => remembered?.id ?? "");
  const [senha, setSenha] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(() => Boolean(remembered));
  const [caps, setCaps] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success
  const [shakeKey, setShakeKey] = useState(0);
  const [forgot, setForgot] = useState(false);

  const section = useRef(null);
  const card = useRef(null);
  const idRef = useRef(null);
  const pwRef = useRef(null);
  const f = FIELD[role];
  const busy = status !== "idle";

  // Orbes e cartão reagem ao mouse (variáveis CSS, sem re-render).
  useEffect(() => {
    const el = section.current;
    if (!el || reduced) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", String(x));
      el.style.setProperty("--my", String(y));
      if (card.current) card.current.style.transform = `perspective(1100px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    };
    const leave = () => { if (card.current) card.current.style.transform = ""; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [reduced]);

  const changeRole = (next) => {
    setRole(next);
    setErrors({});
    setIdent("");
  };

  const fillDemo = (r) => {
    setRole(r);
    setIdent(DEMO_USERS[r].id);
    setSenha(DEMO_USERS[r].senha);
    setErrors({});
  };

  const fail = (errs) => {
    setErrors(errs);
    setShakeKey((k) => k + 1);
    (errs.id ? idRef : pwRef).current?.focus(); // leva o foco ao primeiro problema
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = validate(role, ident, senha);
    if (Object.keys(errs).length) return fail(errs);
    setErrors({});
    setStatus("loading");
    try {
      const user = await authenticate({ role, id: ident, senha });
      setRemembered(remember ? { role, id: ident.trim() } : null);
      setStatus("success");
      setTimeout(() => navigate(user.redirect), reduced ? 300 : 1100);
    } catch (err) {
      setStatus("idle");
      fail({ [err.field ?? "id"]: err.message ?? "Não foi possível entrar. Tente novamente." });
    }
  };

  const errorList = Object.entries(errors);
  const inputBase = "w-full min-h-12 rounded-xl bg-[#0D1117] border px-4 text-white placeholder-[#7F8EA0] transition-all duration-200 focus:border-[#00D4A8] focus:shadow-[0_0_0_4px_rgba(0,212,168,.15)]";

  return (
    <section ref={section} id={id} aria-labelledby={`${uid}-title`} className="snap-section relative min-h-dvh flex items-center justify-center overflow-hidden py-16" style={{ "--mx": 0, "--my": 0 }}>
      {/* fundo vivo */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D1117] via-[#0F1A22] to-[#0D1117]" />
        <div className="absolute top-[8%] left-[10%] w-[30rem] h-[30rem] rounded-full bg-[#00D4A8]/25 blur-[110px] animate-drift" style={{ translate: "calc(var(--mx) * 60px) calc(var(--my) * 60px)" }} />
        <div className="absolute bottom-[5%] right-[8%] w-[28rem] h-[28rem] rounded-full bg-[#A78BFA]/25 blur-[110px] animate-drift [animation-delay:-8s]" style={{ translate: "calc(var(--mx) * -70px) calc(var(--my) * -50px)" }} />
        <div className="absolute inset-0 bg-grid opacity-70" />
        <span className="absolute top-[18%] right-[14%] text-5xl animate-float hidden md:block">🏐</span>
        <span className="absolute bottom-[16%] left-[9%] text-5xl animate-float-slow hidden md:block">⚽</span>
        <span className="absolute top-[60%] right-[4%] text-4xl animate-float-slow hidden lg:block">🥏</span>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-12 items-center">
        {/* Texto de boas-vindas */}
        <div className="hidden lg:block">
          <div className="flex items-center gap-3 mb-8"><Logo size={44} /><span className="font-display text-2xl font-bold text-white">AgendaGym</span></div>
          <p className="font-display text-5xl xl:text-6xl font-bold text-white leading-[1.05] tracking-tight">
            Pronto para <span className="text-gradient">entrar em quadra?</span>
          </p>
          <p className="mt-6 text-lg text-[#9AA8B8] max-w-md leading-relaxed">Entre com sua conta escolar para ver a grade da semana e solicitar seu horário.</p>
          <ul className="mt-8 space-y-3 text-[#9AA8B8]">
            {["Grade atualizada em tempo real", "Aprovação do professor em até 24h", "Funciona no celular e no teclado"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 animate-slide-in" style={{ animationDelay: `${i * 120 + 200}ms` }}>
                <span aria-hidden="true" className="w-6 h-6 rounded-full bg-[#00D4A8]/15 text-[#00D4A8] flex items-center justify-center text-sm">✓</span>{t}
              </li>
            ))}
          </ul>
        </div>

        {/* Cartão de login */}
        <div className="w-full max-w-md mx-auto lg:ml-auto">
          <div ref={card} className="transition-transform duration-200 ease-out will-change-transform">
            <div key={shakeKey} className={`relative rounded-3xl border border-white/10 bg-[#161B22]/85 backdrop-blur-2xl p-7 sm:p-9 shadow-[0_40px_100px_-30px_rgba(0,212,168,.4)] ${shakeKey ? "animate-shake" : ""}`}>
              {status === "success" && (
                <div role="status" className="absolute inset-0 z-20 rounded-3xl bg-[#0D3D2E] flex flex-col items-center justify-center gap-3 animate-fade-in text-center px-6">
                  <span aria-hidden="true" className="w-16 h-16 rounded-full bg-[#00D4A8] text-[#0D1117] text-3xl font-bold flex items-center justify-center animate-pop">✓</span>
                  <p className="text-white text-xl font-semibold">Tudo certo! Entrando…</p>
                  <p className="text-[#9AE8D3] text-sm">Levando você para o seu painel.</p>
                </div>
              )}

              <div className="lg:hidden flex items-center gap-2 mb-5"><Logo size={30} /><span className="font-display text-lg font-bold text-white">AgendaGym</span></div>
              <Heading id={`${uid}-title`} className="font-display text-3xl font-bold text-white">Entrar</Heading>
              <p className="text-[#9AA8B8] mt-1 mb-6">Escolha seu perfil e informe seus dados.</p>

              <form onSubmit={onSubmit} noValidate aria-busy={status === "loading"}>
                {errorList.length > 0 && (
                  <div role="alert" className="mb-5 rounded-xl border border-[#FF7B72]/50 bg-[#3D0D0D] px-4 py-3 text-sm text-[#FF7B72] animate-slide-in">
                    <p className="font-semibold">Não foi possível entrar:</p>
                    <ul className="list-disc pl-5 mt-1">
                      {errorList.map(([k, m]) => <li key={k}><a href={`#${uid}-${k}`} onClick={(e) => { e.preventDefault(); (k === "id" ? idRef : pwRef).current?.focus(); }} className="underline">{m}</a></li>)}
                    </ul>
                  </div>
                )}

                {/* Perfil */}
                <fieldset className="mb-5" disabled={busy}>
                  <legend className="text-sm font-semibold text-white mb-2">Eu sou</legend>
                  <div className="relative grid grid-cols-2 p-1 rounded-2xl bg-[#0D1117] border border-[#2D3A4A]">
                    <span aria-hidden="true" className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-xl bg-[#00D4A8] transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]" style={{ transform: role === "aluno" ? "translateX(0)" : "translateX(100%)", left: 4 }} />
                    {ROLES.map((r) => (
                      <label key={r.id} className={`relative z-10 min-h-11 flex items-center justify-center gap-2 rounded-xl cursor-pointer font-semibold text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-white ${role === r.id ? "text-[#0D1117]" : "text-[#9AA8B8] hover:text-white"}`}>
                        <input type="radio" name={`${uid}-role`} value={r.id} checked={role === r.id} onChange={() => changeRole(r.id)} className="sr-only" />
                        <span aria-hidden="true">{r.icon}</span>{r.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Identificação */}
                <div className="mb-4">
                  <label htmlFor={`${uid}-id`} className="block text-sm font-semibold text-white mb-1.5">{f.label}</label>
                  <input
                    ref={idRef} id={`${uid}-id`} key={role} type={f.type} inputMode={f.inputMode} autoComplete={f.autoComplete}
                    value={ident} onChange={(e) => setIdent(e.target.value)} placeholder={f.placeholder} maxLength={role === "aluno" ? 10 : 80}
                    required aria-required="true" aria-invalid={Boolean(errors.id)} aria-describedby={`${uid}-id-d`} disabled={busy}
                    className={`${inputBase} ${errors.id ? "border-[#FF7B72]" : "border-[#2D3A4A]"}`}
                  />
                  <p id={`${uid}-id-d`} className={`mt-1.5 text-sm ${errors.id ? "text-[#FF7B72]" : "text-[#9AA8B8]"}`}>{errors.id ? <><span aria-hidden="true">⚠ </span>{errors.id}</> : f.hint}</p>
                </div>

                {/* Senha */}
                <div className="mb-4">
                  <label htmlFor={`${uid}-senha`} className="block text-sm font-semibold text-white mb-1.5">Senha</label>
                  <div className="relative">
                    <input
                      ref={pwRef} id={`${uid}-senha`} type={show ? "text" : "password"} autoComplete="current-password"
                      value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha"
                      onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)} onBlur={() => setCaps(false)}
                      required aria-required="true" aria-invalid={Boolean(errors.senha)} aria-describedby={`${uid}-pw-d`} disabled={busy}
                      className={`${inputBase} pr-14 ${errors.senha ? "border-[#FF7B72]" : "border-[#2D3A4A]"}`}
                    />
                    <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label="Mostrar senha" disabled={busy}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg text-[#9AA8B8] hover:text-white hover:bg-white/5 flex items-center justify-center">
                      <span aria-hidden="true">{show ? "🙈" : "👁"}</span>
                    </button>
                  </div>
                  <p id={`${uid}-pw-d`} className={`mt-1.5 text-sm ${errors.senha ? "text-[#FF7B72]" : "text-[#9AA8B8]"}`}>
                    {errors.senha ? <><span aria-hidden="true">⚠ </span>{errors.senha}</> : caps ? <span className="text-[#F5A623]"><span aria-hidden="true">⇪ </span>Caps Lock está ativado.</span> : "Mínimo de 6 caracteres."}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 mb-6">
                  <label className="flex items-center gap-2.5 min-h-11 cursor-pointer text-sm text-[#9AA8B8] select-none">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-5 h-5 accent-[#00D4A8]" disabled={busy} />
                    Lembrar de mim
                  </label>
                  <button type="button" onClick={() => setForgot(true)} className="min-h-11 px-1 text-sm text-[#00D4A8] underline underline-offset-4 hover:text-[#5cf0cf]">Esqueci minha senha</button>
                </div>

                <button type="submit" disabled={busy} aria-disabled={busy}
                  className="group relative w-full min-h-13 py-3.5 rounded-xl font-bold text-[#0D1117] overflow-hidden bg-[length:200%_100%] bg-gradient-to-r from-[#00D4A8] via-[#5cf0cf] to-[#00D4A8] animate-gradient hover:shadow-[0_10px_40px_-8px_rgba(0,212,168,.7)] hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-80 disabled:cursor-wait">
                  <span aria-hidden="true" className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                  <span className="relative flex items-center justify-center gap-2.5" aria-live="polite">
                    {status === "loading" ? <><Spinner /> Entrando…</> : <>Entrar como {role === "aluno" ? "aluno" : "professor"} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></>}
                  </span>
                </button>
              </form>

              {/* Contas de demonstração */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#9AA8B8] mb-2">Conta de demonstração</p>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <button key={r.id} type="button" onClick={() => fillDemo(r.id)} disabled={busy} className="min-h-11 px-3.5 rounded-lg border border-[#2D3A4A] text-sm text-white hover:border-[#00D4A8] hover:bg-[#00D4A8]/10 transition-colors">
                      Preencher como {r.label.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
              {footer}
            </div>
          </div>
        </div>
      </div>

      {forgot && (
        <Modal labelledBy={`${uid}-forgot`} onClose={() => setForgot(false)}>
          <h2 id={`${uid}-forgot`} className="text-white font-semibold text-lg mb-2">Recuperar acesso</h2>
          <p className="text-[#9AA8B8] text-sm leading-relaxed mb-3">
            {role === "aluno"
              ? "Alunos: procure a secretaria da escola com seu documento para redefinir a senha."
              : "Professores: envie um e-mail à coordenação informando seu nome completo para receber uma nova senha."}
          </p>
          <p className="text-sm text-[#9AA8B8] mb-5">Contato: <a className="text-[#00D4A8] underline" href="mailto:ginasio@escola.edu.br">ginasio@escola.edu.br</a></p>
          <button onClick={() => setForgot(false)} className="w-full min-h-12 rounded-xl bg-[#00D4A8] text-[#0D1117] font-semibold hover:bg-[#00BF97]">Entendi</button>
        </Modal>
      )}
    </section>
  );
}
