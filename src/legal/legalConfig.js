// =====================================================================================
// TESTI LEGALI DEL SITO — Corporation
// Qui ci sono i dati del titolare (uguali per tutte le lingue); i testi sono in content/<lingua>.js.
// La versione italiana (content/it.js) è quella valida: le altre sono traduzioni.
// Questi testi sono un ESEMPIO: sostituisci i valori tra [parentesi quadre] con i dati reali
// (finché restano tra parentesi, sul sito compaiono evidenziati in giallo) e fai verificare
// il contenuto da un consulente. Quando cambi i testi aggiorna "aggiornamento" e le versioni,
// e le stesse versioni in application.properties del server (app.privacy.*-version).
// =====================================================================================

import { currentLanguage } from '../i18n';
import * as it from './content/it';
import * as en from './content/en';
import * as es from './content/es';
import * as fr from './content/fr';
import * as ru from './content/ru';
import * as zh from './content/zh';

export const LEGAL = {
  titolare: '[NOME E COGNOME O RAGIONE SOCIALE]',
  indirizzo: '[VIA, NUMERO, CAP, CITTÀ, PROVINCIA]',
  piva: '[PARTITA IVA]',
  codiceFiscale: '[CODICE FISCALE]',
  email: '[EMAIL PER LA PRIVACY]',
  pec: '[PEC]',
  telefono: '[TELEFONO]',
  rea: '[NUMERO REA, SE ISCRITTI AL REGISTRO IMPRESE]',
  aggiornamento: '[GG/MM/AAAA]',
  policyVersion: '1.0',
  termsVersion: '1.0',
};

export const SITE = {
  name: 'Corporation',
  url: 'https://corporationpage.vercel.app',
  privacyPath: '/privacy',
  cookiePath: '/cookie',
  termsPath: '/terms',
};


const CONTENT = { it, en, es, fr, ru, zh };
const content = CONTENT[currentLanguage()] || CONTENT.en;

export const LABELS = content.LABELS;
export const PRIVACY = content.PRIVACY;
export const TERMS = content.TERMS;
export const COOKIES = {
  version: '1.0',
  storageKey: 'corp_cookie_consent',
  embedOrigins: '*',
  ...content.COOKIES,
};
