import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  const login = useCallback((token) => {
    localStorage.setItem('token', token);
    setAuthToken(token);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('cart');
    setAuthToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!authToken) return;

    api.get('https://servercorporation.pagekite.me/api/users/get-session-data', {
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
    })
      .then(response => {
        setUser(response.data);
      })
      .catch(error => {
        // Token non valido/scaduto: pulisci sempre la sessione.
        // Su un errore di rete (nessuna response) non sloggare: si ritenta.
        const status = error.response?.status;
        if (status === 401 || status === 403) {
          logout();
        }
      });
  }, [authToken, logout]);

  return (
    <AuthContext.Provider value={{ authToken, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
