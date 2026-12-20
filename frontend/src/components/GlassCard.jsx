import { motion } from "framer-motion";

// The frosted-glass box used on every page.
// Props: children  = what goes inside
//        className = extra Tailwind classes from outside
//        delay     = seconds to wait before animating in
export default function GlassCard({ children, className = "", delay = 0, ...rest }) {
  return (
    <motion.div
      // Start invisible and 16px lower, then glide into place
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      // 5% white, blur, 1px border at 8% white, rounded-2xl
      className={`rounded-2xl border border-white/[0.08] bg-white/5 backdrop-blur-xl p-5 ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}