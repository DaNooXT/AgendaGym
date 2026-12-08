import { useEffect, useState } from "react";
import Hero from "../../components/landing/Hero";
import { HowItWorks } from "../../components/landing/Sections";
import LoginSection from "../../components/auth/LoginSection";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const NAV = [
  ["inicio", "Início"],
  ["como-funciona", "Como funciona"],
  ["login", "Entrar"],
];

/** Apresentação: o usuário rola a página (ou clica na seta) até chegar ao login. */
export default function Home() {
  const reducedPref = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState("inicio");
  const [progress, setProgress] = useState(0);
  const motionOff = paused || reducedPref;

  // snap suave só nesta página
  useEffect(() => {
    document.documentElement.classList.add("snap-page");
    return () => document.documentElement.classList.remove("snap-page");
  }, []);

  // seção ativa + barra de progresso de rolagem
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { threshold: 0.5 },
    );
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedPref ? "auto" : "smooth", block: "start" });
    el.querySelector("input, h1, h2")?.focus?.({ preventScroll: true });
  };

  return (
    <div className={`bg-[#0D1117] text-white ${motionOff ? "motion-paused" : ""}`}>
      <a href="#login" className="skip-link" onClick={(e) => { e.preventDefault(); goTo("login"); }}>Pular para o login</a>

      {/* progresso de rolagem (decorativo) */}
      <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-1 z-[60]">
        <div className="h-full bg-gradient-to-r from-[#00D4A8] via-[#A78BFA] to-[#F5A623]" style={{ width: `${progress * 100}%` }} />
      </div>

      {/* navegação por pontos */}
      <nav aria-label="Seções da página" className="fixed right-3 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col gap-1">
        {NAV.map(([id, label]) => (
          <button key={id} onClick={() => goTo(id)} aria-label={label} aria-current={active === id ? "true" : undefined} className="group w-11 h-11 flex items-center justify-center">
            <span className={`block rounded-full transition-all duration-300 ${active === id ? "w-3.5 h-3.5 bg-[#00D4A8]" : "w-2.5 h-2.5 bg-[#9AA8B8]/60 group-hover:bg-white"}`} />
            <span aria-hidden="true" className="absolute right-11 px-2.5 py-1 rounded-md bg-[#161B22] border border-[#2D3A4A] text-xs text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">{label}</span>
          </button>
        ))}
      </nav>

      {/* pausar animações (WCAG 2.2.2) */}
      <button onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="fixed left-3 bottom-3 z-50 min-h-11 px-4 rounded-full bg-[#161B22]/90 backdrop-blur border border-[#2D3A4A] text-sm text-[#9AA8B8] hover:text-white">
        <span aria-hidden="true">{paused ? "▶" : "⏸"}</span> {paused ? "Retomar animações" : "Pausar animações"}
      </button>

      <main id="conteudo">
        <Hero paused={motionOff} onScrollDown={() => goTo("como-funciona")} />
        <HowItWorks onScrollDown={() => goTo("login")} />
        <LoginSection id="login" headingAs="h2" />
      </main>

      <footer className="border-t border-[#1E2733] py-5 text-center">
        <p className="text-[#9AA8B8] text-xs">© AgendaGym 2026 · Todos os direitos reservados</p>
      </footer>
    </div>
  );
}
