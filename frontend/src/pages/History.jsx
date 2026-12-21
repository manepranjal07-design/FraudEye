// Log of every payment the user has checked, with its risk level.
import { useState } from "react";
import GlassCard from "../components/GlassCard";
import RiskBadge from "../components/RiskBadge";
import { loadHistory, clearHistory } from "../history";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function History() {
  const [list, setList] = useState(loadHistory); // read once when the page opens
  const risky = list.filter((h) => h.level === "high").length;

  return (
    <div className="mx-auto max-w-xl space-y-4 p-4">
      <GlassCard>
        <h2 className="font-display text-2xl font-bold">Check history</h2>
        <p className="mt-2 text-muted">
          {list.length === 0
            ? "No payments checked yet. Use the Check payment tab first."
            : `${list.length} checked, ${risky} flagged as high risk.`}
        </p>
        {list.length > 0 && (
          <button onClick={() => { clearHistory(); setList([]); }}
            className="mt-3 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted hover:bg-white/10">
            Clear history
          </button>
        )}
      </GlassCard>

      {list.map((h, i) => (
        <GlassCard key={i}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold">{inr(h.amount)} <span className="text-muted">at {h.hour}:00</span></div>
              <div className="text-sm text-muted">
                {h.isNew ? "New merchant" : "Known merchant"} · risk {h.score}/100 · {new Date(h.time).toLocaleString()}
              </div>
            </div>
            <RiskBadge level={h.level.toUpperCase()} />
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
