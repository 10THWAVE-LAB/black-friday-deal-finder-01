// Saved deals, kept in the browser only. Nothing leaves the device, and a
// saved deal is just its id — the prices still come from deals.js.

const KEY = "friday-verdict-saved-v1";

export function loadSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function toggleSaved(saved, id) {
  const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: the page still works, it just forgets.
  }
  return next;
}
