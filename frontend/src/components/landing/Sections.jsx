import Reveal from "../ui/Reveal";

const SectionShell = ({ id, labelledBy, eyebrow, title, children, className = "" }) => (
  <section id={id} aria-labelledby={labelledBy} className={`snap-section relative min-h-dvh flex items-center py-24 ${className}`}>
    <div className="max-w-6xl w-full mx-auto px-5">
      <Reveal>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#00D4A8] mb-3">{eyebrow}</p>
        <h2 id={labelledBy} className="font-display font-bold text-white text-3xl sm:text-5xl tracking-tight max-w-3xl leading-tight">{title}</h2>
      </Reveal>
      {children}
    </div>
  </section>
);

/* ─── Como funciona ──────────────────────────────────────────────────────────── */
const STEPS = [
  { n: "1", icon: "📅", title: "Escolha o horário", text: "Veja a semana inteira de relance e toque em um horário livre.", color: "#00D4A8" },
  { n: "2", icon: "🏐", title: "Informe a modalidade", text: "Vôlei, futsal, frisbee ou outra atividade — leva menos de 10 segundos.", color: "#A78BFA" },
  { n: "3", icon: "✅", title: "Receba a aprovação", text: "O professor responde em até 24h e a grade mostra o resultado na hora.", color: "#F5A623" },
];

export function HowItWorks({ onScrollDown }) {
  return (
    <SectionShell id="como-funciona" labelledBy="how-title" eyebrow="Como funciona" title="Três passos entre você e a quadra.">
      <ol className="mt-14 grid md:grid-cols-3 gap-6 relative">
        <span aria-hidden="true" className="hidden md:block absolute top-9 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#00D4A8] via-[#A78BFA] to-[#F5A623] opacity-50" />
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.n} delay={i * 140} className="relative rounded-3xl border border-white/10 bg-[#161B22]/70 backdrop-blur p-7 hover:-translate-y-1.5 hover:border-white/25 transition-all duration-300">
            <div className="flex items-center gap-4 mb-5">
              <span aria-hidden="true" className="w-[4.5rem] h-[4.5rem] -mt-14 rounded-2xl flex items-center justify-center text-3xl bg-[#0D1117] border-2" style={{ borderColor: s.color }}>{s.icon}</span>
              <span className="font-display text-5xl font-bold opacity-30" style={{ color: s.color }} aria-hidden="true">{s.n}</span>
            </div>
            <h3 className="text-white font-semibold text-xl mb-2"><span className="sr-only">Passo {s.n}: </span>{s.title}</h3>
            <p className="text-[#9AA8B8] leading-relaxed">{s.text}</p>
          </Reveal>
        ))}
      </ol>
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
    </SectionShell>
  );
}

