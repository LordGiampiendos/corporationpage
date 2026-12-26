import { useEffect, useState } from 'react';
import { Button, Container, Form, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { COOKIES, LABELS as L, SITE } from './legalConfig';
import { readCookieChoice, saveCookieChoice } from './cookieConsent';
import { currentLocale } from '../i18n';

/**
 * Avviso cookie: il sito usa solo strumenti tecnici, quindi non serve un consenso, ma la scelta viene
 * comunque registrata (data e versione) e si può rivedere da «Preferenze cookie».
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(() => !readCookieChoice());
  const [prefs, setPrefs] = useState(false);

  useEffect(() => {
    const onOpen = () => setPrefs(true);
    // anteprima dentro un altro sito: il banner viene nascosto su richiesta della pagina che incornicia
    const onMessage = (event) => {
      const allowed = COOKIES.embedOrigins === '*' || (COOKIES.embedOrigins || []).includes(event.origin);
      if (allowed && event.data?.type === 'HIDE_COOKIES_BANNER') setVisible(false);
    };
    window.addEventListener('open-cookie-preferences', onOpen);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('open-cookie-preferences', onOpen);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  const accept = () => {
    saveCookieChoice();
    setVisible(false);
    setPrefs(false);
  };

  return (
    <>
      {visible && (
        <div role="region" aria-label={L.consentRegion} style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1080, background: 'rgba(33,37,41,.96)', color: '#fff' }} className="py-3">
          <Container className="d-flex flex-column flex-md-row align-items-center gap-3 justify-content-between">
            <span className="small">
              {COOKIES.banner}{' '}
              <Link to={SITE.cookiePath} className="text-white text-decoration-underline">{L.cookieTitle}</Link>
            </span>
            <div className="d-flex gap-2 flex-shrink-0">
              <Button size="sm" variant="outline-light" onClick={() => setPrefs(true)}>{L.consentPrefs}</Button>
              <Button size="sm" variant="light" onClick={accept}>{L.consentOk}</Button>
            </div>
          </Container>
        </div>
      )}
      <Modal show={prefs} onHide={() => setPrefs(false)} centered>
        <Modal.Header closeButton><Modal.Title className="h5">{L.consentPrefsTitle}</Modal.Title></Modal.Header>
        <Modal.Body className="small">
          <Form.Check type="switch" id="ck-tech" checked disabled label={<><strong>{L.consentTech}</strong> · {L.consentAlways}</>} />
          <p className="text-muted ms-4">{COOKIES.techSummary}</p>
          <Form.Check type="switch" id="ck-third" checked disabled label={<><strong>{L.consentThird}</strong> · {L.consentWhenUsed}</>} />
          <p className="text-muted ms-4">{COOKIES.thirdSummary}</p>
          <Form.Check type="switch" id="ck-stats" checked={false} disabled label={<><strong>{L.consentStats}</strong> · {L.consentNotUsed}</>} />
          <p className="text-muted ms-4 mb-0">{L.consentStatsText}</p>
          {readCookieChoice() && <p className="text-muted mt-3 mb-0">{L.consentSaved} {new Date(readCookieChoice().date).toLocaleString(currentLocale())}.</p>}
        </Modal.Body>
        <Modal.Footer>
          <Link to={SITE.cookiePath} className="me-auto small" onClick={() => setPrefs(false)}>{L.consentRead}</Link>
          <Button onClick={accept}>{L.consentSave}</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
