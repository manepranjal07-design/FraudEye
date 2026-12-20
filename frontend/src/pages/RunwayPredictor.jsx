// Predicts how many days the user's money will last, using /predict-balance.
import { useEffect, useState } from "react";
import GlassCard from "../components/GlassCard";
import { getSampleData, predictBalance } from "../api";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function RunwayPredictor() {
  const [txns, setTxns] = useState(null); // the transactions the prediction is based on
  const [balance, setBalance] = useState("");
  const [daysToGo, setDaysToGo] = useState(""); // optional: days until next pocket money
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Runs once when the page opens: load the sample transactions.
  useEffect(() => {
    getSampleData()
      .then((d) => setTxns(d.transactions))
      .catch(() => setError("Cannot reach the server. Check that the backend is running."));
  }, []);

  async function submit(e) {
    e.preventDefault(); // stops the browser from reloading the page
    if (!(Number(balance) > 0)) return setError("Enter your balance, greater than 0.");
    if (!txns) return setError("Transactions are still loading. Try again in a moment.");
    setLoading(true);
    setError("");
    try {
      setResult(await predictBalance(balance, txns));
    } catch {
      setError("Could not predict. Check that the backend is running.");
    }
    setLoading(false);
  }

  // Colour by urgency: 7 days or less is red, 15 or less is amber, otherwise green.
  const tone = result && (result.days_left <= 7 ? "text-danger" : result.days_left <= 15 ? "text-warning" : "text-safe");
  const target = Number(daysToGo);
  const short = result && target > 0 && result.days_left < target;
  const field = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <div className="mx-auto max-w-xl space-y-5 p-4">
      <GlassCard>
        <form onSubmit={submit} noValidate className="space-y-4">
          <h2 className="font-display text-2xl font-bold">Will my money last?</h2>

          <label className="block text-sm text-muted">Balance now (₹)
            <input className={field} type="number" min="1" value={balance} placeholder="2000"
              onChange={(e) => { setBalance(e.target.value); setError(""); }} />
          </label>

          <label className="block text-sm text-muted">Days until next pocket money (optional)
            <input className={field} type="number" min="1" value={daysToGo} placeholder="15"
              onChange={(e) => setDaysToGo(e.target.value)} />
          </label>

          <p role="alert" className="min-h-5 text-sm text-danger">{error}</p>

          <button disabled={loading} className="w-full rounded-xl bg-primary py-3 font-semibold text-ink transition hover:bg-accent disabled:opacity-60">
            {loading ? "Predicting…" : "Predict"}
          </button>
        </form>
      </GlassCard>

      {/* aria-live makes screen readers announce the result when it appears */}
      <div aria-live="polite">
        {result && (
          <GlassCard>
            <div className="text-center">
              <div className={"font-display text-6xl font-bold " + tone}>{Math.round(result.days_left)}</div>
              <div className="text-muted">days left</div>
              <p className="mt-3 font-semibold">{result.message}</p>
              <p className="mt-1 text-sm text-muted">You spend about {inr(result.avg_daily_spend)} a day.</p>
              {target > 0 && (
                <p className={"mt-3 text-sm font-semibold " + (short ? "text-warning" : "text-safe")}>
                  {short
                    ? `You need ${target} days. Spend at most ${inr(Number(balance) / target)} a day to make it.`
                    : `Good news: this covers the ${target} days until your next pocket money.`}
                </p>
              )}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}