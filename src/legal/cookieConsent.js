// Scelta sui cookie salvata nel browser con data e versione della cookie policy.
import { COOKIES } from './legalConfig';

export function readCookieChoice() {
  try {
    const v = JSON.parse(localStorage.getItem(COOKIES.storageKey) || 'null');
    return v && v.version === COOKIES.version ? v : null;
  } catch {
    return null;
  }
}

export function saveCookieChoice() {
  const value = { version: COOKIES.version, date: new Date().toISOString(), technical: true, analytics: false, marketing: false };
  try { localStorage.setItem(COOKIES.storageKey, JSON.stringify(value)); } catch { /* storage non disponibile */ }
  return value;
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event('open-cookie-preferences'));
}
