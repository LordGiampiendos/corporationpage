import api from '../api/axios';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Container, Spinner, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import { t } from '../i18n';
import { localizeItems } from '../productText';
// Deve coincidere con CartService.MAX_QUANTITY nel back-end
const MAX_QUANTITY = 99;

const CartPage = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const { authToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState({ cart: false, checkout: false });

  const updateCart = useCallback(() => {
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
          setLoading(false);
        })
        .catch(() => {
          setAlertMessage(t("Error in updating or loading the cart"));
          setShowAlert(true);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    setLoading(true);
    updateCart();
  }, [updateCart]);

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    if (quantity > MAX_QUANTITY) {
      setAlertMessage(t("You can add at most {{MAX_QUANTITY}} units of a product.", {
        MAX_QUANTITY: MAX_QUANTITY
      }));
      setShowAlert(true);
      return;
    }

    const updatedCart = cart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );

    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));

    if (authToken) {
      api.put('https://servercorporation.pagekite.me/api/cart', { productId, quantity }, { headers: { Authorization: `Bearer ${authToken}` } })
        .catch((error) => {
          setAlertMessage(error.response?.status === 400
            ? t("Invalid quantity: the cart has been reloaded.")
            : t("Error in updating the cart."));
          setShowAlert(true);
          // Il server ha rifiutato la modifica: riallinea il carrello con quello salvato nel DB
          updateCart();
        });
    }
  };

  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(item => item.id !== productId);
    setCart(updatedCart);
    updatedCart.length === 0
      ? localStorage.removeItem('cart')
      : localStorage.setItem('cart', JSON.stringify(updatedCart));

    if (authToken) {
      const formData = new FormData();
      formData.append("productId", productId);
      api.post('https://servercorporation.pagekite.me/api/cart/delete', formData, { headers: { Authorization: `Bearer ${authToken}` } })
        .catch(() => {
          setAlertMessage(t("Error in removing from the cart."));
          setShowAlert(true);
        });
    }
  };

  const clearCart = () => {
    setIsLoading(prev => ({ ...prev, cart: true }));
    setCart([]);
    localStorage.removeItem('cart');

    if (authToken) {
      api.delete('https://servercorporation.pagekite.me/api/cart/clear', { headers: { Authorization: `Bearer ${authToken}` } })
        .then(() => {
          setIsLoading(prev => ({ ...prev, cart: false }));
        })
        .catch(() => {
          setAlertMessage(t("Error in clearing the cart..."));
          setShowAlert(true);
          setIsLoading(prev => ({ ...prev, cart: false }));
          updateCart();
        });
    } else {
      setIsLoading(prev => ({ ...prev, cart: false }));
    }
  };

  const checkOut = () => {
    setIsLoading(prev => ({ ...prev, checkout: true }));
    if (authToken) {
      navigate("/checkout");
    }
    else {
      setIsLoading(prev => ({ ...prev, checkout: false }));
      navigate("/login");
    }
  };

  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="loader">
          <Spinner animation="border" variant="primary" />
          <span className="ms-2">{t("Loading...")}</span>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <h2 className="mb-5 text-center">{t("🛒 Your Cart")}</h2>

      {showAlert && (
        <Alert variant="danger" onClose={() => setShowAlert(false)} dismissible>
          {alertMessage}
        </Alert>
      )}

      {cart.length === 0 ? (
        <Alert variant="info">{t("Your cart is empty.")}</Alert>
      ) : (
        <>
          <Table striped bordered hover responsive className="shadow-sm">
            <thead className="bg-light">
              <tr>
                <th>{t("Product")}</th>
                <th className="text-center">{t("Quantity")}</th>
                <th className="text-end">{t("Total")}</th>
                <th className="text-center">{t("Action")}</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td className="text-center">
                    <Button size="sm" variant="outline-secondary" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</Button>{' '}
                    <span className="mx-2">{item.quantity}</span>
                    <Button size="sm" variant="outline-secondary" onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= MAX_QUANTITY}>+</Button>
                  </td>
                  <td className="text-end">
                    <strong>{(item.quantity * item.price).toFixed(2)} €</strong>
                  </td>
                  <td className="text-center">
                    <Button size="sm" variant="outline-danger" onClick={() => removeFromCart(item.id)}>{t("Remove")}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <Card className="text-end p-3 my-3 shadow-sm">
            <h5>{t("Order Total:")} <strong>{totalPrice.toFixed(2)} €</strong></h5>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button variant="danger" onClick={clearCart}>
                {isLoading.cart ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                    <span className="visually-hidden">{t("Loading...")}</span>
                  </>
                ) : (
                  t('Clear Cart')
                )}
              </Button>
              <Button variant="success" onClick={checkOut}>
                {isLoading.checkout ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                    <span className="visually-hidden">{t("Loading...")}</span>
                  </>
                ) : (
                  t('Proceed to Checkout')
                )}
              </Button>
            </div>
          </Card>
        </>
      )}
    </Container>
  );
};

export default CartPage;