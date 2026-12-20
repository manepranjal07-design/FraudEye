// Small pill showing LOW / MEDIUM / HIGH in the right colour.
// Tailwind needs full class names written out, so we keep them in an object.
const styles = {
  LOW: "bg-safe/15 text-safe border-safe/30",
  MEDIUM: "bg-warning/15 text-warning border-warning/30",
  HIGH: "bg-danger/15 text-danger border-danger/30",
};

export default function RiskBadge({ level = "LOW" }) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[level] || styles.LOW}`}
    >
      {level}
    </span>
  );
}