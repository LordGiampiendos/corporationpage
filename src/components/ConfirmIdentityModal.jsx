import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import React, { useEffect, useState } from 'react';
import { Alert, Button, Form, Modal, Spinner } from 'react-bootstrap';

const GOOGLE_CLIENT_ID = '608372132439-b6gpetv4i83u76qe3rho3u4t4dfmog24.apps.googleusercontent.com';

/**
 * Popup di conferma per le operazioni delicate (cancellare il profilo, disattivare la MFA).
 * Account LOCAL: chiede la password. Account Google: chiede di accedere di nuovo con Google.
 * onConfirm riceve { password } oppure { tokenId }, da inviare così com'è al server.
 */
const ConfirmIdentityModal = ({ show, title, message, confirmLabel = 'Confirm', provider, loading, error, onCancel, onConfirm }) => {
  const [password, setPassword] = useState('');
  const [googleError, setGoogleError] = useState(null);
  const isLocal = provider === 'LOCAL';

  useEffect(() => {
    if (!show) {
      setPassword('');
      setGoogleError(null);
    }
  }, [show]);

  const submitPassword = (e) => {
    if (e) e.preventDefault();
    if (password) {
      onConfirm({ password });
    }
  };

  return (
    <Modal show={show} onHide={loading ? undefined : onCancel} centered>
      <Modal.Header closeButton={!loading}>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>{message}</p>
        {(error || googleError) && <Alert variant="danger">{error || googleError}</Alert>}

        {isLocal ? (
          <Form onSubmit={submitPassword}>
            <Form.Group controlId="confirmPassword">
              <Form.Label>Confirm with your password</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Current password"
                disabled={loading}
                autoFocus
              />
            </Form.Group>
          </Form>
        ) : (
          <>
            <p className="mb-2">Confirm with your Google account:</p>
            {loading ? (
              <Spinner animation="border" size="sm" />
            ) : (
              <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                <GoogleLogin
                  onSuccess={(response) => onConfirm({ tokenId: response.credential })}
                  onError={() => setGoogleError('Google sign-in failed. Please try again.')}
                />
              </GoogleOAuthProvider>
            )}
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
        {isLocal && (
          <Button variant="danger" onClick={submitPassword} disabled={loading || !password}>
            {loading ? <Spinner animation="border" size="sm" /> : confirmLabel}
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmIdentityModal;
