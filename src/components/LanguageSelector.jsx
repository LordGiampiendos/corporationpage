import React from 'react';
import { NavDropdown } from 'react-bootstrap';
import { LANGUAGES, currentLanguage, setLanguage, t } from '../i18n';

/** Menu per scegliere la lingua, nella barra in alto. */
const LanguageSelector = () => {
  const current = LANGUAGES.find((l) => l.code === currentLanguage()) || LANGUAGES[0];
  return (
    <NavDropdown title={<span aria-label={t('Language')}>🌐 {current.code.toUpperCase()}</span>} id="language-selector" align="end">
      {LANGUAGES.map((l) => (
        <NavDropdown.Item key={l.code} active={l.code === current.code} lang={l.code} onClick={() => l.code !== current.code && setLanguage(l.code)}>
          {l.label}
        </NavDropdown.Item>
      ))}
    </NavDropdown>
  );
};

export default LanguageSelector;
