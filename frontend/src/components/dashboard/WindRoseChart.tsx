interface WindRoseChartProps {
  direction: number;
  speed: number;
}

export function WindRoseChart({ direction, speed }: WindRoseChartProps) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

  // Conversion : système utilisateur (0°=Est, 90°=Nord) vers SVG (0°=Nord, sens horaire)
  const svgRotation = 90 - direction;

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full max-w-[140px] max-h-[140px]">
      {/* Cercles */}
      <circle cx="100" cy="100" r="85" fill="#f0fdf4" stroke="#d1fae5" strokeWidth="1" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="#d1fae5" strokeWidth="1" strokeDasharray="3,3" />
      <circle cx="100" cy="100" r="35" fill="none" stroke="#d1fae5" strokeWidth="1" strokeDasharray="3,3" />

      {/* Lignes et labels */}
      {directions.map((dir, i) => {
        const angle = (i * 45 - 90) * (Math.PI / 180);
        const x2 = 100 + Math.cos(angle) * 80;
        const y2 = 100 + Math.sin(angle) * 80;
        const lx = 100 + Math.cos(angle) * 92;
        const ly = 100 + Math.sin(angle) * 92;
        return (
          <g key={dir}>
            <line x1="100" y1="100" x2={x2} y2={y2} stroke="#a7f3d0" strokeWidth="1" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className="text-[9px] font-bold fill-emerald-700">
              {dir}
            </text>
          </g>
        );
      })}

      {/* Flèche - rotation corrigée */}
      <g transform={`rotate(${svgRotation}, 100, 100)`}>
        <polygon points="100,25 92,100 100,85 108,100" fill="#059669" />
        <polygon points="100,175 92,100 100,115 108,100" fill="#d1fae5" />
      </g>

      {/* Centre */}
      <circle cx="100" cy="100" r="18" fill="#059669" />
      <text x="100" y="98" textAnchor="middle" dominantBaseline="middle" className="text-xs font-bold fill-white">
        {speed.toFixed(1)}
      </text>
      <text x="100" y="110" textAnchor="middle" dominantBaseline="middle" className="text-[7px] fill-white/80">
        m/s
      </text>
    </svg>
  );
}