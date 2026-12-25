// Pagine legali generate dai testi in legalConfig.js: modifica quel file, non questo.
import { Container, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { COOKIES, LEGAL, PRIVACY, SITE, TERMS } from './legalConfig';

const markStyle = { background: '#fff3cd', padding: '0 .2em', borderRadius: 3 };

/** Sostituisce {{chiave}} con i dati di LEGAL; i valori ancora tra [parentesi] restano evidenziati. */
export function T({ children }) {
  const text = String(children ?? '');
  const parts = text.split(/(\{\{[a-zA-Z]+\}\}|\[[^\]]+\])/g);
  return parts.map((p, i) => {
    const key = p.match(/^\{\{([a-zA-Z]+)\}\}$/)?.[1];
    const value = key ? String(LEGAL[key] ?? SITE[key] ?? p) : p;
    return /^\[[^\]]+\]$/.test(value) ? <mark key={i} style={markStyle}>{value}</mark> : <span key={i}>{value}</span>;
  });
}

function Paragraphs({ items }) {
  return (items || []).map((p, i) => (Array.isArray(p)
    ? <ul key={i}>{p.map((li, j) => <li key={j}><T>{li}</T></li>)}</ul>
    : <p key={i}><T>{p}</T></p>));
}

function Grid({ head, rows }) {
  return (
    <Table responsive bordered size="sm" className="small align-top">
      <thead className="table-light"><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><T>{c}</T></td>)}</tr>)}</tbody>
    </Table>
  );
}

function Page({ title, children }) {
  return (
    <Container className="py-5 legal-page" style={{ maxWidth: 900 }}>
      <h1 className="h2 mb-2">{title}</h1>
      <p className="text-muted small mb-4"><T>{`Ultimo aggiornamento: {{aggiornamento}}`}</T></p>
      {children}
    </Container>
  );
}

export function PrivacyPolicy() {
  return (
    <Page title="Informativa sul trattamento dei dati personali">
      <p><T>{PRIVACY.intro}</T></p>

      <h2 className="h5 mt-4">1. Titolare del trattamento</h2>
      <p className="mb-1"><T>{'{{titolare}}'}</T></p>
      <p className="mb-1"><T>{'Sede: {{indirizzo}}'}</T></p>
      <p className="mb-1"><T>{'P. IVA: {{piva}} · Codice fiscale: {{codiceFiscale}}'}</T></p>
      <p className="mb-1"><T>{'Email per la privacy: {{email}} · PEC: {{pec}}'}</T></p>
      <p><T>{LEGAL.dpo}</T></p>

      <h2 className="h5 mt-4">2. Quali dati trattiamo</h2>
      <Grid head={['Categoria', 'Dati']} rows={PRIVACY.dati} />
      <Paragraphs items={PRIVACY.datiNote} />

      <h2 className="h5 mt-4">3. Perché li trattiamo e su quale base giuridica</h2>
      <Grid head={['Finalità', 'Base giuridica (art. 6 GDPR)']} rows={PRIVACY.finalita} />
      <Paragraphs items={PRIVACY.finalitaNote} />

      <h2 className="h5 mt-4">4. Obbligatorietà del conferimento</h2>
      <Paragraphs items={PRIVACY.conferimento} />

      <h2 className="h5 mt-4">5. A chi comunichiamo i dati</h2>
      <p>I dati sono trattati dal titolare e da persone autorizzate e istruite. Possono essere comunicati a:</p>
      <Grid head={['Destinatario', 'Ruolo', 'Per cosa']} rows={PRIVACY.destinatari} />
      <p>I dati non vengono venduti né diffusi, salvo i contenuti che scegli di pubblicare (per esempio le recensioni, con il nome che indichi).</p>

      <h2 className="h5 mt-4">6. Trasferimenti fuori dall'Unione europea</h2>
      <Paragraphs items={PRIVACY.estero} />

      <h2 className="h5 mt-4">7. Per quanto tempo conserviamo i dati</h2>
      <Grid head={['Dati', 'Tempo di conservazione']} rows={PRIVACY.conservazione} />
      <p>Alla scadenza i dati vengono cancellati automaticamente o resi anonimi.</p>

      <h2 className="h5 mt-4">8. I tuoi diritti</h2>
      <p>In qualsiasi momento puoi esercitare i diritti previsti dagli articoli 15-22 del GDPR:</p>
      <ul>
        <li><strong>accesso</strong> e <strong>portabilità</strong>: dall'area personale, con il pulsante «Scarica i miei dati», ottieni subito una copia dei tuoi dati in formato JSON;</li>
        <li><strong>rettifica</strong>: puoi modificare i tuoi dati dal profilo;</li>
        <li><strong>cancellazione</strong>: puoi eliminare l'account dall'area personale; restano solo i dati che la legge ci obbliga a conservare;</li>
        <li><strong>limitazione</strong> e <strong>opposizione</strong> al trattamento basato sul legittimo interesse;</li>
        <li><strong>revoca del consenso</strong>, quando il trattamento si basa sul consenso, senza effetto sui trattamenti già svolti.</li>
      </ul>
      <p><T>{'Per tutte le richieste puoi scrivere a {{email}}: rispondiamo entro un mese. Hai inoltre diritto di proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).'}</T></p>

      <h2 className="h5 mt-4">9. Sicurezza</h2>
      <Paragraphs items={PRIVACY.sicurezza} />

      <h2 className="h5 mt-4">10. Minori</h2>
      <Paragraphs items={PRIVACY.minori} />

      {(PRIVACY.extra || []).map((s, i) => (
        <div key={s.titolo}>
          <h2 className="h5 mt-4">{11 + i}. {s.titolo}</h2>
          <Paragraphs items={s.testo} />
        </div>
      ))}

      <h2 className="h5 mt-4">{11 + (PRIVACY.extra || []).length}. Cookie e modifiche</h2>
      <p>Per gli strumenti salvati nel tuo browser leggi la <Link to={SITE.cookiePath}>cookie policy</Link>. Possiamo aggiornare questa informativa: la data di aggiornamento è indicata in alto e, in caso di modifiche importanti, te lo segnaleremo sul sito.</p>
      <p className="text-muted small"><T>{`Versione {{policyVersion}}`}</T></p>
    </Page>
  );
}

export function CookiePolicy() {
  const open = () => window.dispatchEvent(new Event('open-cookie-preferences'));
  return (
    <Page title="Cookie policy">
      <Paragraphs items={COOKIES.intro} />
      <h2 className="h5 mt-4">Strumenti tecnici necessari</h2>
      <p>Servono al funzionamento del sito e non richiedono il consenso (art. 122 del Codice privacy).</p>
      <Grid head={['Nome', 'Tipo', 'A cosa serve', 'Durata']} rows={COOKIES.tecnici} />
      <h2 className="h5 mt-4">Servizi di terze parti</h2>
      <Grid head={['Servizio', 'Quando viene usato', 'Informativa del fornitore']} rows={COOKIES.terzi} />
      <h2 className="h5 mt-4">Statistiche e profilazione</h2>
      <p>Non usiamo cookie di statistica, di profilazione o pubblicitari. Se in futuro li introdurremo, ti chiederemo prima il consenso.</p>
      <h2 className="h5 mt-4">Come gestire le preferenze</h2>
      <p>Puoi rivedere la tua scelta in qualsiasi momento dal link «Preferenze cookie» in fondo a ogni pagina, oppure <button type="button" className="btn btn-link p-0 align-baseline" onClick={open}>da qui</button>. Puoi anche cancellare i dati salvati dalle impostazioni del browser: in quel caso dovrai accedere di nuovo.</p>
      <p>Per tutto il resto vale l'<Link to={SITE.privacyPath}>informativa privacy</Link>.</p>
    </Page>
  );
}

export function TermsOfSale() {
  if (!TERMS) return null;
  return (
    <Page title={TERMS.titolo}>
      <Paragraphs items={TERMS.intro} />
      {TERMS.sezioni.map((s, i) => (
        <div key={s.titolo}>
          <h2 className="h5 mt-4">{i + 1}. {s.titolo}</h2>
          <Paragraphs items={s.testo} />
        </div>
      ))}
      <p className="text-muted small mt-4"><T>{`Versione {{termsVersion}}`}</T></p>
    </Page>
  );
}
