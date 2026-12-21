// Overview: key numbers, spending by merchant, and daily spending with spikes highlighted.
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from "recharts";
import GlassCard from "../components/GlassCard";
import { getSampleData, getSubscriptions } from "../api";
import { loadHistory } from "../history";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
// Dark tooltip so the chart hover box matches the glass theme
const tip = { backgroundColor: "#14141f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#f5f5fa" };

function Stat({ label, value, note, tone = "text-ink" }) {
  return (
    <GlassCard>
      <div className="text-sm text-muted">{label}</div>
      <div className={"font-display text-2xl font-bold " + tone}>{value}</div>
      <div className="text-sm text-muted">{note}</div>
    </GlassCard>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Runs once: load the transactions, then ask the backend which ones are subscriptions.
  useEffect(() => {
    getSampleData()
      .then(async (d) => {
        const s = await getSubscriptions(d.transactions);
        setData({ txns: d.transactions, subs: s.subscriptions || [] });
      })
      .catch(() => setError("Cannot reach the server. Check that the backend is running."));
  }, []);

  if (error) return <p role="alert" className="mx-auto max-w-3xl p-4 text-danger">{error}</p>;
  if (!data) return <p className="mx-auto max-w-3xl p-4 text-muted">Loading dashboard…</p>;

  const { txns, subs } = data;
  const total = txns.reduce((s, t) => s + t.amount, 0);

  // Add up spending per merchant, then keep the six biggest
  const perMerchant = {};
  txns.forEach((t) => { perMerchant[t.merchant] = (perMerchant[t.merchant] || 0) + t.amount; });
  const merchants = Object.entries(perMerchant).map(([name, sum]) => ({ name, total: Math.round(sum) }))
    .sort((a, b) => b.total - a.total).slice(0, 6);

  // Add up spending per day, then mark days above twice the average as spikes
  const perDay = {};
  txns.forEach((t) => { perDay[t.date] = (perDay[t.date] || 0) + t.amount; });
  const days = Object.keys(perDay).sort().map((d) => ({ day: d.slice(5), total: Math.round(perDay[d]) }));
  const avg = total / (days.length || 1);
  const spikes = days.filter((d) => d.total > avg * 2);

  const subMonthly = subs.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const caught = loadHistory().filter((h) => h.level === "high").length;

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Total spent" value={inr(total)} note={`across ${txns.length} payments`} />
        <Stat label="Daily average" value={inr(avg)} note="on days you spend" />
        <Stat label="Top merchant" value={merchants[0]?.name ?? "-"} note={merchants[0] ? inr(merchants[0].total) : ""} />
        <Stat label="Subscriptions" value={inr(subMonthly)} note={`${subs.length} repeating, per month`} tone="text-warning" />
        <Stat label="Spending spikes" value={spikes.length} note="days above 2x average" tone={spikes.length ? "text-danger" : "text-safe"} />
        <Stat label="Risky payments caught" value={caught} note="from your checks" tone={caught ? "text-danger" : "text-safe"} />
      </div>

      <GlassCard>
        <h2 className="mb-2 font-display text-xl font-bold">Spending by merchant</h2>
        <div role="img" aria-label={`Bar chart. Top merchant is ${merchants[0]?.name}.`} className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={merchants} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={90} stroke="#9ca3af" />
              <Tooltip contentStyle={tip} formatter={(v) => inr(v)} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
              <Bar dataKey="total" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="mb-2 font-display text-xl font-bold">Daily spending</h2>
        <div role="img" aria-label={`Bar chart of daily spending. ${spikes.length} spike days in red.`} className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={days}>
              <XAxis dataKey="day" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" width={40} fontSize={11} />
              <Tooltip contentStyle={tip} formatter={(v) => inr(v)} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
              <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                {days.map((d, i) => <Cell key={i} fill={d.total > avg * 2 ? "#ef4444" : "#8b5cf6"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-sm text-muted">
          {spikes.length ? "Red days spent more than twice your average: " + spikes.map((d) => d.day).join(", ") + "." : "No unusual spending days."}
        </p>
      </GlassCard>
    </div>
  );
}