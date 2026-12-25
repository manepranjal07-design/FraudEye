import { useState } from "react";
import GlassCard from "../components/GlassCard";

const SIGNS = [
  { pattern: /kyc|expire|block|suspend/i, reason: "Creates fear about your account" },
  { pattern: /urgent|immediately|today|last chance/i, reason: "Pressures you to hurry" },
  { pattern: /prize|lottery|reward|cashback|refund|won\b/i, reason: "Offers money or a reward" },
  { pattern: /https?:\/\/|www\.|bit\.ly/i, reason: "Contains a link" },
  { pattern: /\botp\b|\bpin\b|password/i, reason: "Mentions OTP, PIN or password" },
  { pattern: /anydesk|teamviewer|screen.?shar/i, reason: "Mentions screen sharing" },
];

export default function MessageCheck() {
  const [text, setText] = useState("");
  const found = SIGNS.filter((s) => s.pattern.test(text));
  const level = found.length >= 2 ? "High risk" : found.length === 1 ? "Caution" : "No warning signs found";

  return (
    <GlassCard>
      <h2 className="font-display text-xl font-bold">Check a message</h2>
      <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Paste the SMS or WhatsApp message"
        className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-ink" />
      {text.trim() && (
        <div className="mt-3">
          <p className="font-semibold">{level}</p>
          {found.map((s) => <p key={s.reason} className="text-sm text-amber-400">• {s.reason}</p>)}
        </div>
      )}
    </GlassCard>
  );
}