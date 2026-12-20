// App shell. Only CheckTransaction is added for now, because the other page files are still empty.
// An empty page file has no default export and would crash the whole app if imported.
import CheckTransaction from "./pages/CheckTransaction";

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-xl px-4 pt-6">
        <h1 className="font-display text-3xl font-bold">UPI Guardian</h1>
        <p className="text-muted">Check a payment before you send it.</p>
      </header>
      <main>
        <CheckTransaction />
      </main>
    </div>
  );
}
