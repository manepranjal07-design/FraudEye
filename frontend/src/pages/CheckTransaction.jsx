// Main demo screen: sends a payment to POST /check-transaction and shows the risk ring + explanation.
import { useState } from "react";
import { motion } from "framer-motion";

// Backend address. If your .env uses a different variable name, change it here.
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Ring maths: circumference = 2 * pi * radius. The coloured arc is a fraction of it.
const R = 70;
const C = 2 * Math.PI * R;

// risk_level from the backend -> colour class (from your @theme tokens) and wording
const TONE = { low: "text-safe", medium: "text-warning", high: "text-danger" };
const LABEL = { low: "Safe to pay", medium: "Check first", high: "Do not pay" };

// If risk_level is ever missing, fall back to the score
const levelOf = (r) => {
  const l = String(r.risk_level || "").toLowerCase();
  if (TONE[l]) return l;
  return r.risk_score >= 60 ? "high" : r.risk_score >= 30 ? "medium" : "low";
};

export default function CheckTransaction() {
  const [amount, setAmount] = useState("");
  const [hour, setHour] = useState(String(new Date().getHours())); // current hour by default
  const [isNew, setIsNew] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Quick-fill buttons so you can demo a safe and a risky payment in one click
  const fill = (a, h, n) => { setAmount(String(a)); setHour(String(h)); setIsNew(n); setError(""); };

  async function submit(e) {
    e.preventDefault(); // stop the browser reloading the page
    const h = Number(hour);
    if (!(Number(amount) > 0)) return setError("Enter an amount greater than 0.");
    if (!Number.isInteger(h) || h < 0 || h > 23) return setError("Hour must be a whole number from 0 to 23.");
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API + "/check-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // These three names must match your backend's CheckRequest exactly
        body: JSON.stringify({ amount: Number(amount), hour: h, is_new_merchant: isNew }),
      });
      if (!res.ok) throw new Error("bad status");
      setResult(await res.json());
    } catch {
      setError("Cannot reach the server. Check that the backend is running.");
    }
    setLoading(false);
  }

  const level = result && levelOf(result);
  const field = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <div className="mx-auto max-w-xl space-y-5 p-4">
      <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
        <h2 className="font-display text-2xl font-bold">Check before you pay</h2>

        <label className="block text-sm text-muted">Amount (₹)
          <input className={field} type="number" min="1" value={amount} onChange={(e) => { setAmount(e.target.value); setError(""); }} placeholder="500" />
        </label>

        <label className="block text-sm text-muted">Hour of payment (0 to 23)
          <input className={field} type="number" min="0" max="23" value={hour} onChange={(e) => { setHour(e.target.value); setError(""); }} />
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

      <div aria-live="polite">
        {result && (
          <motion.section
            key={result.risk_score + result.explanation}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur"
          >
            <div className={"relative mx-auto h-44 w-44 " + TONE[level]}>
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="80" cy="80" r={R} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="12" />
                {/* The arc grows from empty to the score, which shows the result of the click */}
                <motion.circle
                  cx="80" cy="80" r={R} fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: C * (1 - result.risk_score / 100) }}
                  transition={{ duration: 0.8 }}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div>
                  <div className="font-display text-5xl font-bold">{Math.round(result.risk_score)}</div>
                  <div className="text-sm text-muted">Risk</div>
                </div>
              </div>
            </div>
            <h3 className={"mt-3 font-display text-xl font-bold " + TONE[level]}>{LABEL[level]}</h3>
            <p className="mt-2 text-ink">{result.explanation}</p>
          </motion.section>
        )}
      </div>
    </div>
  );
}
