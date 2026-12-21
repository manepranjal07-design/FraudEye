// Scan & verify: reads a UPI QR code, checks the payee for red flags, then runs the backend risk check.
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import GlassCard from "../components/GlassCard";
import RiskRing from "../components/RiskRing";
import RiskBadge from "../components/RiskBadge";
import { checkTransaction } from "../api";
import { addHistory } from "../history";

const SCAM_WORDS = /prize|win|lottery|reward|free|cash|bonus|refund|kyc|lucky/i;
const TIP = { low: "Looks normal. Go ahead.", medium: "Check with the person before you pay.", high: "Do not pay. Block and report this ID." };
const levelOf = (s) => (s >= 70 ? "high" : s >= 40 ? "medium" : "low");

// UPI IDs already paid or scanned before are remembered in the browser, so the backend knows if a payee is new.
const KNOWN_KEY = "upi-guardian-known";
const readKnown = () => { try { return JSON.parse(localStorage.getItem(KNOWN_KEY)) || []; } catch { return []; } };
const saveKnown = (id) => { try { localStorage.setItem(KNOWN_KEY, JSON.stringify([...new Set([id, ...readKnown()])].slice(0, 100))); } catch { /* ignore */ } };

// A UPI QR holds a link like upi://pay?pa=name@bank&pn=Name&am=100&tn=note. This pulls the parts out.
function parseUpi(text) {
  try {
    const u = new URL(text);
    if (u.protocol !== "upi:" || !u.searchParams.get("pa")) return null;
    const p = u.searchParams;
    return { pa: p.get("pa"), pn: p.get("pn") || "", am: p.get("am") || "", tn: p.get("tn") || "" };
  } catch {
    return null;
  }
}

// Red flags found from the QR itself, before the backend is even asked
function redFlags(p) {
  const f = [];
  if (SCAM_WORDS.test(p.pa) || SCAM_WORDS.test(p.pn)) f.push("The payee name or UPI ID looks like a prize or lottery trick.");
  if (SCAM_WORDS.test(p.tn)) f.push("The payment note uses pressure words that scammers use.");
  if (!/^[\w.\-]+@[\w]+$/.test(p.pa)) f.push("This UPI ID has an unusual format.");
  if (Number(p.am) > 5000) f.push("The QR asks for a large amount.");
  return f;
}

export default function ScanPay() {
  const scannerRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [payee, setPayee] = useState(null);
  const [amount, setAmount] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Switch the camera off if the user leaves this tab
  useEffect(() => () => { const s = scannerRef.current; if (s && s.isScanning) s.stop().catch(() => {}); }, []);

  function handle(text) {
    const p = parseUpi(text);
    if (!p) return setError("That is not a UPI payment QR code.");
    setError(""); setResult(null); setPayee(p); setAmount(p.am);
  }

  async function stop() {
    const s = scannerRef.current;
    try { if (s && s.isScanning) await s.stop(); } catch { /* ignore */ }
    setScanning(false);
  }

  async function start() {
    setError(""); setPayee(null); setResult(null);
    setScanning(true);
    await new Promise((r) => setTimeout(r, 60)); // wait for the camera box to appear on screen
    try {
      const s = new Html5Qrcode("qr-reader");
      scannerRef.current = s;
      // Opens the back camera, and calls our function when a QR code is read
      await s.start({ facingMode: "environment" }, { fps: 10, qrbox: 240 }, (text) => { stop(); handle(text); }, () => {});
    } catch {
      setScanning(false);
      setError("Could not open the camera. Allow camera access, or upload a QR image instead.");
    }
  }

  async function fromImage(e) {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be picked again later
    if (!file) return;
    try {
      handle(await new Html5Qrcode("qr-reader").scanFile(file, false));
    } catch {
      setError("No QR code found in that image.");
    }
  }

  async function verify() {
    const amt = Number(amount);
    if (!(amt > 0)) return setError("Enter the amount you want to pay.");
    setLoading(true); setError("");
    try {
      const hour = new Date().getHours();
      const isNew = !readKnown().includes(payee.pa);
      const r = await checkTransaction(amt, hour, isNew);
      const flags = redFlags(payee);
      // Each QR red flag adds 25 points on top of the backend score
      const score = Math.min(99, Math.round(r.risk_score) + flags.length * 25);
      const level = levelOf(score);
      setResult({ score, level, flags, explanation: r.explanation });
      addHistory({ amount: amt, hour, isNew, score, level, time: new Date().toISOString() });
      saveKnown(payee.pa);
    } catch {
      setError("Cannot reach the server. Check that the backend is running.");
    }
    setLoading(false);
  }

  const btn = "rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-muted hover:bg-white/10";
  const field = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <div className="mx-auto max-w-xl space-y-5 p-4">
      <GlassCard>
        <h2 className="font-display text-2xl font-bold">Scan and verify</h2>
        <p className="mt-1 text-sm text-muted">Scan a UPI QR code before you pay. We check the payee for scam signs.</p>

        {/* The camera preview appears inside this box */}
        <div id="qr-reader" className={scanning ? "mt-4 overflow-hidden rounded-xl" : "h-0 overflow-hidden"} />

        <div className="mt-4 flex flex-wrap gap-2">
          {scanning
            ? <button onClick={stop} className={btn}>Stop camera</button>
            : <button onClick={start} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-ink hover:bg-accent">Scan with camera</button>}
          <label className={btn + " cursor-pointer"}>
            Upload QR image
            <input type="file" accept="image/*" onChange={fromImage} className="sr-only" />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => handle("upi://pay?pa=canteen@sbi&pn=College%20Canteen&am=60")} className={btn}>Demo: shop QR</button>
          <button onClick={() => handle("upi://pay?pa=win-prize@upi&pn=Lucky%20Reward&am=4999&tn=urgent%20KYC")} className={btn}>Demo: scam QR</button>
        </div>
        <p role="alert" className="mt-2 min-h-5 text-sm text-danger">{error}</p>
      </GlassCard>

      {payee && (
        <GlassCard>
          <div className="text-sm text-muted">Paying</div>
          <div className="font-display text-xl font-bold">{payee.pn || "Unknown name"}</div>
          <div className="text-muted">{payee.pa}</div>
          {payee.tn && <div className="text-sm text-muted">Note: {payee.tn}</div>}
          <label className="mt-3 block text-sm text-muted">Amount (₹)
            <input className={field} type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <button onClick={verify} disabled={loading} className="mt-3 w-full rounded-xl bg-primary py-3 font-semibold text-ink hover:bg-accent disabled:opacity-60">
            {loading ? "Checking…" : "Verify payment"}
          </button>
        </GlassCard>
      )}

      {/* aria-live makes screen readers announce the result when it appears */}
      <div aria-live="polite">
        {result && (
          <GlassCard>
            <div className="flex flex-col items-center gap-3 text-center">
              <RiskRing score={result.score} />
              <RiskBadge level={result.level.toUpperCase()} />
              <p className="font-semibold">{TIP[result.level]}</p>
              <p className="text-muted">{result.explanation}</p>
              {result.flags.length > 0 && (
                <ul className="list-disc pl-5 text-left text-sm text-warning">
                  {result.flags.map((f) => <li key={f}>{f}</li>)}
                </ul>
              )}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
