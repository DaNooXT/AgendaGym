import { useEffect, useRef, useState } from "react";

/** Marca `inView` quando o elemento entra na viewport (uma vez). */
const SUPPORTED = typeof IntersectionObserver !== "undefined";

export function useInView({ threshold = 0.2, once = true } = {}) {
  const ref = useRef(null);
  // Sem suporte a IntersectionObserver, já nasce visível (sem setState no efeito).
  const [inView, setInView] = useState(() => !SUPPORTED);

  useEffect(() => {
    const el = ref.current;
    if (!el || !SUPPORTED) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);

  return [ref, inView];
}
