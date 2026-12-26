// Lingue del sito. Il testo di partenza (inglese) è la chiave: ogni file in src/locales traduce quelle frasi.
// Una frase che manca in un file viene mostrata in inglese.
import i18next from 'i18next';
import it from './locales/it.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import ru from './locales/ru.json';
import zh from './locales/zh.json';

export const LANGUAGES = [
  { code: 'en', label: 'English', locale: 'en-GB' },
  { code: 'it', label: 'Italiano', locale: 'it-IT' },
  { code: 'es', label: 'Español', locale: 'es-ES' },
  { code: 'fr', label: 'Français', locale: 'fr-FR' },
  { code: 'ru', label: 'Русский', locale: 'ru-RU' },
  { code: 'zh', label: '中文', locale: 'zh-CN' },
];
const STORAGE_KEY = 'lang';
const SOURCE = 'en';

function detect() {
  try {
    // ?lang=xx arriva dai link dell'app (pagine legali): ha la precedenza e viene ricordata.
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (LANGUAGES.some((l) => l.code === fromUrl)) {
      try { localStorage.setItem(STORAGE_KEY, fromUrl); } catch { /* storage non disponibile */ }
      return fromUrl;
    }
  } catch { /* URL non leggibile */ }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch { /* storage non disponibile */ }
  for (const l of navigator.languages || [navigator.language || SOURCE]) {
    const code = String(l).slice(0, 2).toLowerCase();
    if (LANGUAGES.some((x) => x.code === code)) return code;
  }
  return SOURCE;
}

i18next.init({
  lng: detect(),
  fallbackLng: SOURCE,
  resources: { en: { translation: {} }, it: { translation: it }, es: { translation: es }, fr: { translation: fr }, ru: { translation: ru }, zh: { translation: zh } },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
  initImmediate: false,
});
document.documentElement.lang = i18next.language;

export const t = (key, options) => (typeof key === 'string' && key ? i18next.t(key, options) : key);
export const currentLanguage = () => i18next.language;
export const currentLocale = () => (LANGUAGES.find((l) => l.code === i18next.language) || LANGUAGES[0]).locale;

/** Cambia lingua: la scelta viene ricordata e la pagina si ricarica già tradotta. */
export function setLanguage(code) {
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* storage non disponibile */ }
  window.location.reload();
}

export default i18next;
