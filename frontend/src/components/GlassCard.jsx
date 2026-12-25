import { motion } from "framer-motion";

// The frosted-glass box used on every page.
export default function GlassCard({ children, className = "", delay = 0, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4, delay }}
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.03] backdrop-blur-xl p-6 shadow-xl shadow-black/30 transition-[border-color,box-shadow] duration-300 hover:border-violet-400/50 hover:shadow-violet-500/20 ${className}`}
      {...rest}
    >
      {/* thin light line along the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
      {children}
    </motion.div>
  );
}