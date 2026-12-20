import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import GlassCard from "./GlassCard";

// Icon bubble colours, written in full so Tailwind can see them
const tones = {
  primary: "bg-primary/20 text-accent",
  safe: "bg-safe/15 text-safe",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
};

// Props: label, value (number), prefix ("₹"), suffix, decimals,
//        icon (a lucide icon), tone, delay
export default function StatCard({
  label, value = 0, prefix = "", suffix = "", decimals = 0,
  icon: Icon, tone = "primary", delay = 0,
}) {
  // A motion value is a number Framer Motion can change smoothly
  // without re-rendering React on every frame.
  const count = useMotionValue(0);

  // Turn the raw number into text like "₹12,450" (Indian number format)
  const text = useTransform(count, (v) =>
    prefix +
    v.toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) +
    suffix
  );

  // Whenever `value` changes, animate the count to the new value
  useEffect(() => {
    const controls = animate(count, Number(value) || 0, { duration: 1.2, ease: "easeOut" });
    return () => controls.stop(); // clean up if the component disappears
  }, [value]);

  return (
    <GlassCard delay={delay} className="flex items-center gap-4">
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[tone]}`}>
          <Icon size={22} />
        </div>
      )}
      <div>
        <p className="text-sm text-muted">{label}</p>
        {/* motion.p can display a motion value directly */}
        <motion.p className="font-display text-2xl font-bold">{text}</motion.p>
      </div>
    </GlassCard>
  );
}