import React, { useState, useEffect, useCallback } from 'react';
import { Button, Spinner, Toast, Table, Card, Container, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaCheckCircle } from 'react-icons/fa';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

import { t } from '../i18n';
import { localizeItems } from '../productText';
const CheckoutPage = () => {
    const { authToken } = useAuth();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);
    const [toastVariant, setToastVariant] = useState('success');
    const [loadingCart, setLoadingCart] = useState(true);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const amount = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const description = cart.map(item => item.name).join(', ') || 'No product';

    const loadCart = useCallback(() => {
        setLoadingCart(true);
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
            localizeItems(JSON.parse(storedCart)).then(setCart);
        }

        if (authToken) {
            api.get('https://servercorporation.pagekite.me/api/cart', {
                headers: { Authorization: `Bearer ${authToken}` }
            })
                .then(response => {
                    localizeItems(response.data).then(setCart);
                    localStorage.setItem('cart', JSON.stringify(response.data));
                    setLoadingCart(false);
                })
                .catch(() => {
                    setToastMessage(t("Error loading the cart."));
                    setToastVariant('danger');
                    setShowToast(true);
                    setLoadingCart(false);
                });
        } else {
            setLoadingCart(false);
        }
    }, [authToken]);

    useEffect(() => {
        loadCart();
    }, [loadCart]);

    const showError = (message) => {
        setToastMessage(message);
        setToastVariant('danger');
        setShowToast(true);
    };

    const handlePayment = async () => {
        if (cart.length === 0) {
            showError(t("The cart is empty."));
            return;
        }
        if (!termsAccepted) {
            showError(t("Please accept the terms and conditions of sale."));
            return;
        }

        setLoading(true);
        setToastMessage('');
        try {
            const response = await api.post(
                'https://servercorporation.pagekite.me/api/purchases/PayPal/pay',
                null,
                { headers: { 'Authorization': `Bearer ${authToken}` }, params: { termsAccepted: true } }
            );
            window.location.href = response.data;
        } catch (error) {
            setLoading(false);
            if (error.response?.status === 400) {
                showError(typeof error.response.data === 'string' ? error.response.data : t("Invalid cart."));
                loadCart();
            } else if (error.response?.status === 401 || error.response?.status === 403) {
                showError(t("Session expired. Please log in again."));
            } else {
                showError(t("Error while creating the payment session."));
            }
        }
    };

    if (loadingCart) {
        return (
            <Container className="mt-4">
                <div className="loader text-center">
                    <Spinner animation="border" variant="primary" />
                    <span className="ms-2">{t("Loading...")}</span>
                </div>
            </Container>
        );
    }

    return (
        <Container className="my-5">
            <h2 className="mb-5 text-center text-primary d-flex justify-content-center align-items-center" style={{ fontWeight: '700', fontSize: '2.8rem', letterSpacing: '1.5px' }}>
                <FaShoppingCart style={{ marginRight: '10px' }} />{t("Checkout")}</h2>

            {cart.length === 0 ? (
                <p className="text-center">{t("The cart is empty.")}</p>
            ) : (
                <>
                    <Table striped bordered hover responsive className="shadow-sm mb-4">
                        <thead>
                            <tr>
                                <th>{t("Product")}</th>
                                <th>{t("Quantity")}</th>
                                <th>{t("Unit Price")}</th>
                                <th>{t("Total")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.map(item => (
                                <tr key={item.id}>
                                    <td>{item.name}</td>
                                    <td>{item.quantity}</td>
                                    <td>{item.price.toFixed(2)} €</td>
                                    <td>{(item.price * item.quantity).toFixed(2)} €</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>

                    <Card className="p-3 mb-4 text-end shadow-lg rounded" style={{ backgroundColor: '#f8f9fa' }}>
                        <h4 style={{ fontWeight: '600' }}>{t("Total:")} <strong>{amount.toFixed(2)} €</strong></h4>
                        <p><strong>{t("Description:")}</strong> {description}</p>
                    </Card>
                </>
            )}

            <Form.Check
                className="mb-3 d-flex justify-content-center gap-2 small"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                label={<>{t("I accept the")} <Link to="/terms" target="_blank">{t("terms and conditions of sale")}</Link> {t("and I have read the")} <Link to="/privacy" target="_blank">{t("privacy policy")}</Link>.</>}
            />

            <Button
                variant="success"
                onClick={handlePayment}
                disabled={loading || cart.length === 0 || !termsAccepted}
                style={{ minWidth: '180px', fontWeight: '600', transition: 'all 0.3s ease' }}
                className="d-block mx-auto mb-4 shadow-lg"
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(40,167,69,0.6)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 6px rgba(40,167,69,0.3)'}
            >
                <div className='d-flex justify-content-center align-items-center'>{loading ? <Spinner animation="border" size="sm" /> : <><FaCheckCircle className="me-2" /> {t("Pay")}</>}</div>
            </Button>

            <Toast
                show={showToast}
                onClose={() => setShowToast(false)}
                delay={3000}
                autohide
                bg={toastVariant}
                className="position-fixed bottom-0 end-0 m-3"
            >
                <Toast.Body>{toastMessage}</Toast.Body>
            </Toast>
        </Container>
    );
};

export default CheckoutPage;