// Nome e descrizione dei servizi nella lingua scelta. Il testo inglese (name/description) resta il riferimento
// e viene mostrato quando la traduzione manca.
import api from './api/axios';
import { currentLanguage } from './i18n';

const API = 'https://servercorporation.pagekite.me/api/products/products';

function translation(product) {
  const lang = currentLanguage();
  if (!product || lang === 'en') return null;
  let tr = product.translations;
  if (typeof tr === 'string') {
    try { tr = JSON.parse(tr); } catch { tr = null; }
  }
  return tr && tr[lang] ? tr[lang] : null;
}

export const productName = (product) => translation(product)?.name || product?.name || '';
export const productDescription = (product) => translation(product)?.description || product?.description || '';

// Elenco dei servizi scaricato una sola volta, per tradurre carrello, preferiti e checkout (che contengono solo l'id).
let catalog = null;
function loadCatalog() {
  if (!catalog) {
    catalog = api.get(API)
      .then((r) => new Map((r.data || []).map((p) => [String(p.id), p])))
      .catch(() => { catalog = null; return new Map(); });
  }
  return catalog;
}

/** Restituisce gli articoli con nome (e descrizione, se c'è) nella lingua scelta. Non cambia nulla in inglese. */
export async function localizeItems(items) {
  if (!Array.isArray(items) || items.length === 0 || currentLanguage() === 'en') return items;
  const map = await loadCatalog();
  return items.map((item) => {
    const p = map.get(String(item.id));
    if (!p || !translation(p)) return item;
    const out = { ...item, name: productName(p) };
    if ('description' in item) out.description = productDescription(p);
    return out;
  });
}

export const TRANSLATION_LANGUAGES = ['it', 'es', 'fr', 'ru', 'zh'];

/** Valori iniziali del form: tutte le lingue presenti, anche vuote, così i campi sono controllati. */
export function translationFormValues(product) {
  let tr = product?.translations;
  if (typeof tr === 'string') {
    try { tr = JSON.parse(tr); } catch { tr = null; }
  }
  const out = {};
  for (const l of TRANSLATION_LANGUAGES) {
    out[l] = { name: tr?.[l]?.name || '', description: tr?.[l]?.description || '' };
  }
  return out;
}
