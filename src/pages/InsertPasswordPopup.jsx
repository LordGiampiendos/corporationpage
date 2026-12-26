import api from '../api/axios';
import React, { useState } from 'react';
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap';

import { t } from '../i18n';
const InsertPasswordPopup = ({ show, handleClose, authToken }) => {
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');
    if (!newPassword) {
      setError(t("Please enter a password."));
      return;
    }

    setLoading(true);
    api.post('https://servercorporation.pagekite.me/api/users/insert-password', { newPassword }, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    })
      .then(() => {
        setLoading(false);
        setNewPassword('');
        handleClose();
        window.location.reload();
      })
      .catch(() => {
        setLoading(false);
        setError(t("Error while inserting the password."));
      });
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      backdrop="static"
      keyboard={!loading}
    >
      <Modal.Header closeButton={!loading}>
        <Modal.Title>{t("Enter Password")}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form>
          <Form.Group controlId="formNewPassword" className="mb-3">
            <Form.Label>{t("New Password")}</Form.Label>
            <Form.Control
              type="password"
              placeholder={t("Enter the new password")}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={loading}
              autoFocus
              isInvalid={error && !newPassword}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>{t("Cancel")}</Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={loading || !newPassword}
        >
          {loading ? (
            <>
              <Spinner animation="border" size="sm" />
              <span className="ms-2">{t("Saving...")}</span>
            </>
          ) : (
            t('Save Changes')
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default InsertPasswordPopup;