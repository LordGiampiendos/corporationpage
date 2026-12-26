import React from 'react';
import { Accordion, Form } from 'react-bootstrap';
import { Field, ErrorMessage } from 'formik';
import { t, LANGUAGES } from '../i18n';
import { TRANSLATION_LANGUAGES } from '../productText';

const label = (code) => LANGUAGES.find((l) => l.code === code)?.label || code;

/** Campi per tradurre nome e descrizione di un servizio, da usare dentro un form Formik. */
export default function ProductTranslationFields() {
  return (
    <Accordion className="mt-3">
      <Accordion.Item eventKey="tr">
        <Accordion.Header>{t("Translations (optional)")}</Accordion.Header>
        <Accordion.Body>
          <p className="small text-muted">{t("Name and description above are in English. Fill in the languages you want: empty fields show the English text.")}</p>
          {TRANSLATION_LANGUAGES.map((code) => (
            <fieldset key={code} className="mb-3">
              <legend className="fs-6 fw-semibold">{label(code)}</legend>
              <Form.Group controlId={`tr-${code}-name`} className="mb-2">
                <Form.Label className="small">{t("Name")}</Form.Label>
                <Field type="text" name={`translations.${code}.name`} maxLength={100} className="form-control" lang={code} />
                <ErrorMessage name={`translations.${code}.name`} component="div" className="text-danger small" />
              </Form.Group>
              <Form.Group controlId={`tr-${code}-description`}>
                <Form.Label className="small">{t("Description")}</Form.Label>
                <Field as="textarea" rows={2} name={`translations.${code}.description`} maxLength={2000} className="form-control" lang={code} />
                <ErrorMessage name={`translations.${code}.description`} component="div" className="text-danger small" />
              </Form.Group>
            </fieldset>
          ))}
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
