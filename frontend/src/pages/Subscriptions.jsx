// Finds hidden repeating payments. Loads the sample transactions, then asks /subscriptions to detect them.
import { useEffect, useState } from "react";
import GlassCard from "../components/GlassCard";
import { getSampleData, getSubscriptions } from "../api";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function Subscriptions() {
  const [list, setList] = useState(null); // null means still loading
  const [error, setError] = useState("");

  // Runs once when the page opens: step 1 get the transactions, step 2 detect subscriptions in them.
  useEffect(() => {
    getSampleData()
      .then((d) => getSubscriptions(d.transactions))
      .then((r) => setList(r.subscriptions || []))
      .catch(() => setError("Cannot reach the server. Check that the backend is running."));
  }, []);

  if (error) return <p role="alert" className="mx-auto max-w-xl p-4 text-danger">{error}</p>;
  if (!list) return <p className="mx-auto max-w-xl p-4 text-muted">Looking for repeating payments…</p>;

  // Reads the name and amount from each item, whichever field names the backend uses.
  const nameOf = (s) => s.merchant ?? s.name ?? "Subscription";
  const amountOf = (s) => s.amount ?? s.monthly_amount ?? s.avg_amount;
  const total = list.reduce((sum, s) => sum + (Number(amountOf(s)) || 0), 0);

  return (
    <div className="mx-auto max-w-xl space-y-4 p-4">
      <GlassCard>
        <h2 className="font-display text-2xl font-bold">Hidden subscriptions</h2>
        {list.length === 0 ? (
          <p className="mt-2 text-muted">No repeating payments found in these transactions.</p>
        ) : (
          <p className="mt-2 text-muted">
            {list.length} repeating payment{list.length > 1 ? "s" : ""}, about {inr(total)} per cycle and {inr(total * 12)} a year if monthly.
          </p>
        )}
      </GlassCard>

      {list.map((s, i) => {
        // Any other fields the backend sends (like count or frequency) are shown as small grey text.
        const extra = Object.entries(s).filter(([k]) => !["merchant", "name", "amount", "monthly_amount", "avg_amount"].includes(k));
        return (
          <GlassCard key={i}>
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{nameOf(s)}</span>
              {amountOf(s) != null && <span className="font-display text-lg text-warning">{inr(amountOf(s))}</span>}
            </div>
            {extra.length > 0 && (
              <p className="mt-1 text-sm text-muted">{extra.map(([k, v]) => k.replace(/_/g, " ") + ": " + String(v)).join(" · ")}</p>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}