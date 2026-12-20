// All backend calls live here. Pages import these functions instead of calling fetch themselves.
// Address of the backend. If your .env uses a different variable name, change it here.
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Sends JSON to the backend and returns the JSON reply. Throws an error if the server says no.
async function post(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Server error " + res.status);
  return res.json();
}

// The three field names must match your backend's CheckRequest exactly.
export const checkTransaction = (amount, hour, isNewMerchant) =>
  post("/check-transaction", { amount: Number(amount), hour: Number(hour), is_new_merchant: isNewMerchant });

// Subscriptions and predict-balance functions will be added once we know their request fields.
