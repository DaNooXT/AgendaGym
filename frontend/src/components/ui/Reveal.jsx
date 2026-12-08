import { useInView } from "../../hooks/useInView";

/** Revela o conteúdo com fade + slide ao entrar na tela. */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.15 });
  return (
    <Tag ref={ref} style={{ "--d": `${delay}ms` }} className={`reveal ${inView ? "is-visible" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
