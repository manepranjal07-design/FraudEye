import GlassCard from "./components/GlassCard";
import RiskRing from "./components/RiskRing";
import RiskBadge from "./components/RiskBadge"; // <- this line was missing

export default function App() {
  return (
    <div className="p-8 max-w-md">
      <GlassCard>
        <h1 className="font-display text-2xl">Hello glass</h1>
      </GlassCard>

      <div className="flex gap-6 mt-6">
        <RiskRing score={15} />
        <RiskRing score={45} />
        <RiskRing score={82} />
      </div>

      <div className="flex gap-2 mt-6">
        <RiskBadge level="LOW" />
        <RiskBadge level="MEDIUM" />
        <RiskBadge level="HIGH" />
      </div>
    </div>
  );
}