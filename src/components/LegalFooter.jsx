import React from 'react';
import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { openCookiePreferences } from '../legal/cookieConsent';
import { LEGAL } from '../legal/legalConfig';

import { t } from '../i18n';
/** Link alle pagine legali in fondo a ogni pagina. */
const LegalFooter = () => (
  <footer className="border-top mt-5 py-4 small text-muted bg-light" style={{ fontSize: '0.875rem' }}>
    <Container className="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-center">
      <span>© {new Date().getFullYear()} {LEGAL.titolare.startsWith('[') ? 'Corporation' : LEGAL.titolare}</span>
      <nav className="d-flex flex-wrap gap-3">
        <Link to="/terms" className="text-reset">{t("Terms of sale")}</Link>
        <Link to="/privacy" className="text-reset">{t("Privacy policy")}</Link>
        <Link to="/cookie" className="text-reset">{t("Cookie policy")}</Link>
        <button type="button" className="btn btn-link p-0 text-reset align-baseline" style={{ fontSize: 'inherit', lineHeight: 'inherit' }} onClick={openCookiePreferences}>{t("Cookie preferences")}</button>
      </nav>
    </Container>
  </footer>
);

export default LegalFooter;
