/** Marca do AgendaGym (SVG inline, decorativo — o nome vem como texto ao lado). */
export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="#00D4A8" />
      <rect x="7" y="9" width="18" height="16" rx="3" fill="none" stroke="#0D1117" strokeWidth="2.2" />
      <path d="M7 14h18" stroke="#0D1117" strokeWidth="2.2" />
      <path d="M12 6v5M20 6v5" stroke="#0D1117" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12.5 19.5l2.5 2.5 4.5-4.5" fill="none" stroke="#0D1117" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
