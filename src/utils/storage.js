// LocalStorage helpers. Every key used by the app starts with "ach_" (AutoCare Hub)
// so the demo data can be reset without touching other websites' data.

export const STORAGE_PREFIX = 'ach_';
const SESSION_KEY = `${STORAGE_PREFIX}session`;

export function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    // Corrupted or blocked storage: fall back to the sample data.
    return fallback;
  }
}

/** Returns true when saving worked, false when storage is full or blocked. */
export function saveData(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`AutoCare Hub could not save "${key}" to LocalStorage.`, error);
    return false;
  }
}

/** Removes every AutoCare Hub key except the ones listed in `keep`. */
export function clearAppData(keep = []) {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(STORAGE_PREFIX))
    .filter((key) => !keep.includes(key.slice(STORAGE_PREFIX.length)))
    .forEach((key) => localStorage.removeItem(key));
}

/** Approximate size in bytes of everything AutoCare Hub keeps in LocalStorage. */
export function storageUsage() {
  return Object.keys(localStorage)
    .filter((key) => key.startsWith(STORAGE_PREFIX))
    .reduce((total, key) => total + key.length + (localStorage.getItem(key) || '').length, 0) * 2;
}

// ---- Login session ----------------------------------------------------------
// "Remember me" keeps the session in localStorage (survives closing the browser);
// otherwise it is kept in sessionStorage (cleared when the tab is closed).

export function loadSession() {
  return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
}

export function saveSession(userId, remember) {
  clearSession();
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, userId);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
