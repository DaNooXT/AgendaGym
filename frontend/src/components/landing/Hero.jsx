import { useEffect, useRef } from "react";
import Logo from "../ui/Logo";
import ScheduleDemo from "./ScheduleDemo";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const FLOATERS = [
  { e: "🏐", cls: "top-[14%] left-[6%] text-5xl animate-float", depth: 26 },
  { e: "⚽", cls: "top-[68%] left-[3%] text-4xl animate-float-slow", depth: -18 },
  { e: "🥏", cls: "top-[18%] right-[5%] text-4xl animate-float-slow", depth: 22 },
  { e: "🏅", cls: "top-[72%] right-[8%] text-5xl animate-float", depth: -28 },
];

export default function Hero({ paused, onScrollDown }) {
  const root = useRef(null);
  const reduced = useReducedMotion();

  // Parallax com variáveis CSS: sem re-render a cada movimento do mouse.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced || paused) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
      el.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, [reduced, paused]);

  return (
    <section id="inicio" ref={root} aria-labelledby="hero-title" className="snap-section relative min-h-dvh flex flex-col overflow-hidden" style={{ "--mx": 0, "--my": 0 }}>
      {/* fundo vivo */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-32 w-[34rem] h-[34rem] rounded-full bg-[#00D4A8]/25 blur-[110px] animate-drift" />
        <div className="absolute top-1/3 -right-40 w-[32rem] h-[32rem] rounded-full bg-[#A78BFA]/25 blur-[120px] animate-drift [animation-delay:-6s]" />
        <div className="absolute -bottom-48 left-1/3 w-[28rem] h-[28rem] rounded-full bg-[#F5A623]/15 blur-[120px] animate-drift [animation-delay:-11s]" />
        <div className="absolute inset-0 bg-grid" />
        {FLOATERS.map((f) => (
          <span key={f.e} className={`absolute hidden md:block ${f.cls}`} style={{ translate: `calc(var(--mx) * ${f.depth}px) calc(var(--my) * ${f.depth}px)` }}>
            {f.e}
          </span>
        ))}
      </div>

      <header className="relative z-10 max-w-6xl w-full mx-auto px-5 h-16 flex items-center gap-2">
        <Logo size={30} />
        <span className="font-display font-bold text-white text-lg tracking-tight">AgendaGym</span>
      </header>

      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center py-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#00D4A8]/40 bg-[#00D4A8]/10 px-3 py-1.5 text-xs font-semibold text-[#00D4A8] mb-6 animate-slide-in">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#00D4A8] animate-ring" />
            Agendamento do ginásio escolar
          </p>
          <h1 id="hero-title" className="font-display font-bold text-white text-5xl sm:text-6xl xl:text-7xl leading-[1.02] tracking-tight">
            Reserve o ginásio <span className="text-gradient">em segundos.</span>
          </h1>
          <p className="mt-6 text-lg text-[#9AA8B8] max-w-xl leading-relaxed">
            Escolha o dia, o horário e a modalidade. O professor aprova e a grade se atualiza sozinha — sem planilhas, sem conflito de horário.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={onScrollDown}
              className="group relative inline-flex items-center gap-3 rounded-full bg-[#00D4A8] text-[#0D1117] font-bold pl-6 pr-3 py-3 min-h-12 hover:bg-[#1be5ba] transition-colors"
            >
              Arraste para baixo para entrar
              <span aria-hidden="true" className="w-9 h-9 rounded-full bg-[#0D1117] text-[#00D4A8] flex items-center justify-center animate-bob">↓</span>
            </button>
            <span className="text-sm text-[#9AA8B8]">ou role a página</span>
          </div>
        </div>

        <div style={{ translate: "calc(var(--mx) * -14px) calc(var(--my) * -14px)" }} className="will-change-transform">
          <ScheduleDemo paused={paused} />
        </div>
      </div>

      {/* indicador de rolagem */}
      <div aria-hidden="true" className="relative z-10 flex flex-col items-center gap-2 pb-7 text-[#9AA8B8] text-xs tracking-[0.25em] uppercase">
        <span>Role</span>
        <span className="w-6 h-10 rounded-full border-2 border-[#9AA8B8]/60 flex justify-center pt-2">
          <span className="w-1 h-2 rounded-full bg-[#00D4A8] animate-wheel" />
        </span>
      </div>
    </section>
  );
}
