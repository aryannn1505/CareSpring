// Simple inline SVG illustration (no external image needed, so it never breaks).
export function HospitalIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 340" fill="none" className={className} role="img" aria-label="Illustration of a hospital building">
      <ellipse cx="240" cy="310" rx="210" ry="14" fill="#ffffff" fillOpacity="0.25" />
      {/* clouds */}
      <rect x="40" y="70" width="70" height="18" rx="9" fill="#ffffff" fillOpacity="0.35" />
      <rect x="60" y="56" width="44" height="18" rx="9" fill="#ffffff" fillOpacity="0.35" />
      <rect x="370" y="110" width="64" height="16" rx="8" fill="#ffffff" fillOpacity="0.3" />
      {/* side wings */}
      <rect x="70" y="180" width="110" height="130" rx="12" fill="#e6f7f6" />
      <rect x="300" y="180" width="110" height="130" rx="12" fill="#e6f7f6" />
      {/* main building */}
      <rect x="150" y="100" width="180" height="210" rx="16" fill="#ffffff" />
      {/* cross sign */}
      <rect x="200" y="46" width="80" height="64" rx="14" fill="#1f7f86" />
      <rect x="233" y="58" width="14" height="40" rx="3" fill="#ffffff" />
      <rect x="220" y="71" width="40" height="14" rx="3" fill="#ffffff" />
      {/* windows */}
      {[0, 1, 2].flatMap((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={176 + col * 50} y={126 + row * 44} width="30" height="26" rx="6" fill="#aee6e2" />
        ))
      )}
      {[0, 1].map((row) => (
        <g key={row}>
          <rect x={90} y={202 + row * 44} width="30" height="26" rx="6" fill="#aee6e2" />
          <rect x={130} y={202 + row * 44} width="30" height="26" rx="6" fill="#aee6e2" />
          <rect x={320} y={202 + row * 44} width="30" height="26" rx="6" fill="#aee6e2" />
          <rect x={360} y={202 + row * 44} width="30" height="26" rx="6" fill="#aee6e2" />
        </g>
      ))}
      {/* entrance */}
      <rect x="212" y="252" width="56" height="58" rx="10" fill="#1f7f86" />
      <rect x="219" y="260" width="19" height="50" rx="4" fill="#7cd2d0" />
      <rect x="242" y="260" width="19" height="50" rx="4" fill="#7cd2d0" />
      {/* heartbeat line */}
      <polyline
        points="20,290 90,290 108,262 126,318 146,276 162,290 460,290"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
