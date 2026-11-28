// The newest Blizzard post the app knows about: the bundled hotfixes, or newer ones fetched when the Hotfixes tab opened.
import { useEffect, useState } from 'react';
import BUNDLED from '../data/hotfixes.json';

const KEY = 'everhart.hotfixes.latest';
const EVENT = 'everhart:hotfixes';

/** "2026-11-25": the newest hotfix day seen (bundled or fetched). */
export function latestHotfixDate() {
  let seen = '';
  try { seen = localStorage.getItem(KEY) ?? ''; } catch { /* storage unavailable */ }
  const bundled = BUNDLED.days?.[0]?.date ?? '';
  return seen > bundled ? seen : bundled;
}

/** Called by the Hotfixes tab after fetching, so the sidebar badge follows. */
export function rememberHotfixDate(date) {
  if (!date) return;
  try {
    if ((localStorage.getItem(KEY) ?? '') < date) localStorage.setItem(KEY, date);
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useLatestHotfixDate() {
  const [date, setDate] = useState(latestHotfixDate);
  useEffect(() => {
    const sync = () => setDate(latestHotfixDate());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return date;
}
