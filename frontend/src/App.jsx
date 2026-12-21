// App shell with a simple menu. Add a page here only after its file has code (an empty file crashes the app).
import { useState } from "react";
import CheckTransaction from "./pages/CheckTransaction";
import ScanPay from "./pages/ScanPay";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Subscriptions from "./pages/Subscriptions";
import RunwayPredictor from "./pages/RunwayPredictor";

const TABS = [
  { id: "check", label: "Check payment", Page: CheckTransaction },
  { id: "scan", label: "Scan QR", Page: ScanPay },
  { id: "dash", label: "Dashboard", Page: Dashboard },
  { id: "history", label: "History", Page: History },
  { id: "subs", label: "Subscriptions", Page: Subscriptions },
  { id: "runway", label: "Runway", Page: RunwayPredictor },
];

export default function App() {
  const [tab, setTab] = useState("check");
  const { Page } = TABS.find((t) => t.id === tab); // the page for the selected tab

  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-3xl px-4 pt-6">
        <h1 className="font-display text-3xl font-bold">UPI Guardian</h1>
        <p className="text-muted">Check a payment before you send it.</p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={"rounded-xl px-4 py-2 text-sm font-semibold transition " +
                (tab === t.id ? "bg-primary text-ink" : "border border-white/10 text-muted hover:bg-white/10")}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      {/* key={tab} remounts the page on each switch, so History always shows the latest checks */}
      <main key={tab}><Page /></main>
    </div>
  );
}