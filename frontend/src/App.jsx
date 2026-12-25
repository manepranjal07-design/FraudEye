// App shell: animated header, sliding tab highlight and page transitions
import { useState } from "react";
import { motion } from "framer-motion";
import CheckTransaction from "./pages/CheckTransaction";
import ScanPay from "./pages/ScanPay";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Subscriptions from "./pages/Subscriptions";
import RunwayPredictor from "./pages/RunwayPredictor";

const TABS = [
  { id: "check", icon: "🛡️", label: "Check payment", Page: CheckTransaction },
  { id: "scan", icon: "📷", label: "Scan QR", Page: ScanPay },
  { id: "dash", icon: "📊", label: "Dashboard", Page: Dashboard },
  { id: "history", icon: "🕘", label: "History", Page: History },
  { id: "subs", icon: "🔁", label: "Subscriptions", Page: Subscriptions },
  { id: "runway", icon: "⏳", label: "Runway", Page: RunwayPredictor },
];

export default function App() {
  const [tab, setTab] = useState("check");
  const { Page } = TABS.find((t) => t.id === tab);

  return (
    <div className="min-h-screen">
      <motion.header className="mx-auto max-w-3xl px-4 pt-8 text-center"
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <motion.div className="text-5xl"
          animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          👁️
        </motion.div>
        <h1 className="font-display text-4xl font-bold">FraudEye</h1>
        <p className="text-muted">See the risk. Stop the fraud.</p>

        <nav className="mt-6 flex flex-wrap justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2" aria-label="Main">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={"relative rounded-xl px-4 py-2 text-sm font-semibold " +
                (tab === t.id ? "text-ink" : "text-muted hover:bg-white/10")}>
              {tab === t.id && (
                <motion.span layoutId="pill" className="absolute inset-0 rounded-xl bg-primary"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }} />
              )}
              <span className="relative">{t.icon} {t.label}</span>
            </button>
          ))}
        </nav>
      </motion.header>

      <motion.main key={tab} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}>
        <Page />
      </motion.main>
    </div>
  );
}