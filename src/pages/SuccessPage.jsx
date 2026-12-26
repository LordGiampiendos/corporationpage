import React, { useEffect, useRef, useState } from 'react';
import api from '../api/axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Container, Spinner } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

import { t } from '../i18n';
const messageForStatus = (status) => {
  switch (status) {
    case 409:
      return { message: t("This order has already been paid."), success: true };
    case 403:
      return { message: t("This order does not belong to your account."), success: false };
    case 400:
      return { message: t("The payment amount does not match the order. No money was charged."), success: false };
    case 402:
      return { message: t("The payment was not approved by PayPal."), success: false };
    case 404:
      return { message: t("Order not found."), success: false };
    case 401:
      return { message: t("Session expired. Please log in again."), success: false };
    default:
      return { message: t("Error during payment execution."), success: false };
  }
};

const SuccessPage = () => {
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const { authToken } = useAuth();
  const navigate = useNavigate();
  const alreadySent = useRef(false);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const paymentId = query.get('paymentId');
    const payerId = query.get('PayerID');

    if (!paymentId || !payerId) {
      setPaymentStatus({ message: t("No payment found."), success: false });
      setIsLoading(false);
      return;
    }
    
    if (!authToken || alreadySent.current) {
      return;
    }
    alreadySent.current = true;

    axios
      .get('https://servercorporation.pagekite.me/api/purchases/PayPal/success', {
        params: { paymentId, PayerID: payerId },
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      })
      .then(() => {
        setPaymentStatus({ message: t("Payment completed successfully!"), success: true });
      })
      .catch((error) => {
        setPaymentStatus(messageForStatus(error.response?.status));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [location, authToken]);

  const handleGoToOrders = () => {
    navigate('/purchases');
  };

  return (
    <Container
      className="d-flex flex-column justify-content-center align-items-center px-4 py-5"
      style={{ minHeight: '100vh' }}
    >
      <div className="text-center mb-4" style={{ maxWidth: '600px', width: '100%' }}>
        <h1
          className="mb-5"
          style={{
            fontSize: '3rem',
            color: paymentStatus?.success ? '#28a745' : '#dc3545',
            marginBottom: '30px',
          }}
        >
          {isLoading ? (
            <Spinner animation="border" size="sm" style={{ marginRight: "10px" }} />
          ) : paymentStatus?.success ? (
            <FaCheckCircle style={{ marginRight: "10px" }} />
          ) : (
            <FaTimesCircle style={{ marginRight: "10px" }} />
          )}
          {isLoading ? t("Processing...") : paymentStatus?.success ? t("Success") : t("Failed")}
        </h1>

        <Alert variant={paymentStatus?.success ? 'success' : 'danger'} className="shadow-lg mb-4">
          {isLoading ? t("Payment is being processed...") : paymentStatus?.message || t("Payment processing...")}
        </Alert>

        <Button
          variant="primary"
          size="lg"
          onClick={handleGoToOrders}
          style={{
            width: '100%',
            maxWidth: '250px',
            marginTop: '20px',
            fontWeight: '600',
            padding: '12px',
          }}
          className="mt-3"
        >{t("Go to Orders")}</Button>
      </div>
    </Container>
  );
};

export default SuccessPage;