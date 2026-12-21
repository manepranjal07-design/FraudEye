// Saves every checked payment in the browser (localStorage), so the History and Dashboard pages can use it.
// try/catch is there because localStorage can be blocked, and the app should still work if it is.
const KEY = "upi-guardian-history";

export function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

// Newest first, and only the latest 50 are kept.
export function addHistory(entry) {
  try {
    localStorage.setItem(KEY, JSON.stringify([entry, ...loadHistory()].slice(0, 50)));
  } catch {
    /* ignore: history is a bonus feature */
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
