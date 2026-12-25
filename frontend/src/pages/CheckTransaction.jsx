// Main demo screen: sends a payment to /check-transaction and shows the result with your own components.
import { useState } from "react";
import UpiIdField, { scamWordsIn, isValidUpi } from "./UpiIdField";
import GlassCard from "../components/GlassCard";
import RiskRing from "../components/RiskRing";
import RiskBadge from "../components/RiskBadge";
import { checkTransaction } from "../api";
import { addHistory } from "../history";
import MessageCheck from "./MessageCheck";

// Advice shown under the badge for each risk level
const TIP = {
  low: "Looks normal. Go ahead.",
  medium: "Check with the person before you pay.",
  high: "Do not pay. Block and report this ID.",
};

// Uses the backend's risk_level, or the score if the level is missing
const levelOf = (r) => {
  const l = String(r.risk_level || "").toLowerCase();
  if (TIP[l]) return l;
  return r.risk_score >= 60 ? "high" : r.risk_score >= 30 ? "medium" : "low";
};

// Adds extra risk when the UPI ID contains scam words
const addUpiRisk = (r, upiId) => {
  const found = scamWordsIn(upiId.trim());
  if (!found.length) return r; // nothing suspicious: keep the backend result
  const score = Math.min(99, r.risk_score + 40);
  const level = levelOf(r) === "high" || score >= 60 ? "high" : "medium";
  return {
    ...r,
    risk_score: score,
    risk_level: level,
    explanation: `The UPI ID contains "${found.join(", ")}", a word often used in scams.`,
  };
};

export default function CheckTransaction() {
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [hour, setHour] = useState(String(new Date().getHours())); // current hour by default
  const [isNew, setIsNew] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // One-click examples for your demo video
  const fill = (a, h, n) => { setUpiId(""); setAmount(String(a)); setHour(String(h)); setIsNew(n); setError(""); setResult(null); };

  async function submit(e) {
    e.preventDefault(); // stops the browser from reloading the page
    const h = Number(hour);
    if (upiId.trim() && !isValidUpi(upiId)) return setError("Enter a valid UPI ID or leave it empty.");
    if (!(Number(amount) > 0)) return setError("Enter an amount greater than 0.");
    if (!Number.isInteger(h) || h < 0 || h > 23) return setError("Hour must be a whole number from 0 to 23.");
    setLoading(true);
    setError("");
    try {
      const r = addUpiRisk(await checkTransaction(amount, h, isNew), upiId);
      setResult(r);
      // Save this check so the History and Dashboard pages can show it
      addHistory({ amount: Number(amount), hour: h, isNew, score: Math.round(r.risk_score), level: levelOf(r), time: new Date().toISOString() });
    } catch {
      setError("Cannot reach the server. Check that the backend is running.");
    }
    setLoading(false);
  }

  const level = result && levelOf(result);
  const field = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <div className="mx-auto max-w-xl space-y-5 p-4">
      <GlassCard>
        <form onSubmit={submit} noValidate className="space-y-4">
          <h2 className="font-display text-2xl font-bold">Check before you pay</h2>

          <UpiIdField className={field} value={upiId}
            onChange={(v) => { setUpiId(v); setError(""); setResult(null); }} />

          <label className="block text-sm text-muted">Amount (₹)
            <input className={field} type="number" min="1" value={amount} placeholder="500"
              onChange={(e) => { setAmount(e.target.value); setError(""); }} />
          </label>

          <label className="block text-sm text-muted">Hour of payment (0 to 23)
            <input className={field} type="number" min="0" max="23" value={hour}
              onChange={(e) => { setHour(e.target.value); setError(""); }} />
          </label>

          <label className="flex items-center gap-3 text-ink">
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} className="h-5 w-5 accent-primary" />
            First time paying this person or shop
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fill(60, 13, false)} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted hover:bg-white/10">Example: canteen</button>
            <button type="button" onClick={() => fill(4999, 2, true)} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted hover:bg-white/10">Example: late-night scam</button>
          </div>

          <p role="alert" className="min-h-5 text-sm text-danger">{error}</p>

          <button disabled={loading} className="w-full rounded-xl bg-primary py-3 font-semibold text-ink transition hover:bg-accent disabled:opacity-60">
            {loading ? "Checking…" : "Check payment"}
          </button>
        </form>
      </GlassCard>

      {/* aria-live makes screen readers announce the result when it appears */}
      <div aria-live="polite">
        {result && (
          <GlassCard>
            <div className="flex flex-col items-center gap-3 text-center">
              <RiskRing score={Math.round(result.risk_score)} level={level.toUpperCase()} />
              <RiskBadge level={level.toUpperCase()} />
              <p className="font-semibold">{TIP[level]}</p>
              <p className="text-muted">{result.explanation}</p>
            </div>
          </GlassCard>
        )}
      </div>
       <MessageCheck />
    </div>
  );
}