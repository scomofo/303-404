/* One local date per weekday. No history of individual actions or audio. */
(() => {
  const prefix = '303-404/practice-day/';
  const dateKey = day => [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
  function mark(now = new Date()) {
    try {
      const key = prefix + now.getDay(), date = dateKey(now);
      if (localStorage.getItem(key) !== date) localStorage.setItem(key, date);
    } catch { /* Counting is optional. Never make a successful save depend on it. */ }
  }
  function days() {
    try { return Array.from({ length: 7 }, (_, i) => localStorage.getItem(prefix + i)); }
    catch { return []; }
  }
  globalThis.DCActivity = { mark, days, prefix };
})();
