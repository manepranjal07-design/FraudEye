// UPI ID box with an instant keyword warning. The parent stores the value so it can affect the score.
const SCAM_WORDS = ["prize", "lottery", "reward", "cashback", "kyc", "refund", "winner"];

export const scamWordsIn = (id) => SCAM_WORDS.filter((word) => id.toLowerCase().includes(word));
export const isValidUpi = (id) => /^[\w.-]+@[a-z][a-z0-9]+$/i.test(id.trim());

export default function UpiIdField({ value, onChange, className }) {
  const id = value.trim();
  const found = scamWordsIn(id);

  let message = "";
  if (id && !isValidUpi(id)) message = "Enter a valid UPI ID, like name@bank";
  else if (found.length) message = `Warning: this ID contains "${found.join(", ")}"`;
  else if (id) message = "No scam words found. Still verify the receiver's name.";

  return (
    <label className="block text-sm text-muted">UPI ID (optional)
      <input className={className} value={value} placeholder="name@bank"
        onChange={(e) => onChange(e.target.value)} />
      {message && <span className="mt-2 block text-sm text-amber-400">{message}</span>}
    </label>
  );
}