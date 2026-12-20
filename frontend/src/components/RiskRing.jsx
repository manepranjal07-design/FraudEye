import { motion } from "framer-motion";

// Colour for each risk level
const COLORS = { LOW: "#22C55E", MEDIUM: "#F59E0B", HIGH: "#EF4444" };

// Props: score (0-100), level ("LOW"|"MEDIUM"|"HIGH"), size in px, label text.
// If no level is passed, we work it out: <30 LOW, 30-59 MEDIUM, >=60 HIGH.
export default function RiskRing({ score = 0, level, size = 140, label = "Risk" }) {
  const value = Math.min(100, Math.max(0, score)); // keep between 0 and 100
  const lvl = level || (value >= 60 ? "HIGH" : value >= 30 ? "MEDIUM" : "LOW");
  const color = COLORS[lvl];

  const stroke = 12;                      // ring thickness
  const r = (size - stroke) / 2;          // radius
  const circumference = 2 * Math.PI * r;  // length of the circle line

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* -rotate-90 makes the ring start at the top instead of the right */}
      <svg width={size} height={size} className="-rotate-90">
        {/* Grey background track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none"
        />
        {/* Coloured ring. strokeDashoffset hides part of the line:
            full offset = empty ring, 0 = full ring. We animate it. */}
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color}99)` }} // soft glow
        />
      </svg>

      {/* Number and label in the middle */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold" style={{ color }}>
          {Math.round(value)}
        </span>
        <span className="text-xs text-muted">{label}</span>
      </div>
    </div>
  );
}