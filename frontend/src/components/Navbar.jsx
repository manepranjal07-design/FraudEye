import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, ShieldCheck, Bell, Repeat, TrendingDown, Shield,
} from "lucide-react";

// One list drives both the sidebar and the bottom bar
const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/simulator", label: "Simulator", icon: ShieldCheck },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/subscriptions", label: "Subscriptions", icon: Repeat },
  { to: "/forecast", label: "Forecast", icon: TrendingDown },
];

export default function Navbar() {
  return (
    <>
      {/* ===== DESKTOP: fixed sidebar on the left (hidden on phones) ===== */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 z-50 flex-col gap-2 p-5 border-r border-white/[0.08] bg-white/[0.03] backdrop-blur-xl">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-9 h-9 rounded-xl bg-primary/25 flex items-center justify-center">
            <Shield size={20} className="text-accent" />
          </div>
          <span className="font-display text-xl font-bold">UPI Guardian</span>
        </div>

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"} // "/" is only active on the exact home page
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive ? "text-ink" : "text-muted hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* The purple highlight slides between links thanks to layoutId */}
                {isActive && (
                  <motion.span
                    layoutId="sidebar-pill"
                    className="absolute inset-0 rounded-xl bg-primary/20 border border-primary/30"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon size={19} className="relative" />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </aside>

      {/* ===== MOBILE: bottom bar (hidden on desktop) ===== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-around px-2 py-2 border-t border-white/[0.08] bg-[#0B0B14]/85 backdrop-blur-xl pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] ${
                isActive ? "text-accent" : "text-muted"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-xl bg-primary/20"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon size={20} className="relative" />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}