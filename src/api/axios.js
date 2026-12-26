import axios from 'axios';
import i18n, { t } from '../i18n';

// Istanza axios centralizzata.
// - Request interceptor: allega il Bearer token (se presente) a ogni chiamata,
//   cosi' le pagine non devono piu' passarlo a mano.
// - Response interceptor: su 401/403 pulisce la sessione e reindirizza al login,
//   TRANNE sugli endpoint di autenticazione (dove un 401 e' una normale
//   risposta a credenziali/OTP errati e non deve sloggare).
const api = axios.create();

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Percorsi del flusso di autenticazione: qui un 401/403 e' atteso.
const AUTH_PATHS = [
  '/users/login',
  '/users/google-login',
  '/users/register',
  '/users/register-google',
  '/users/send-otp',
  '/users/verify-otp',
  '/users/reset-password',
  '/users/recovery-password',
  '/users/verify-email',
];

// Pagine pubbliche: non reindirizzare se gia' qui (evita loop).
const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/otp',
];

api.interceptors.response.use(
  (response) => {
    // anche i messaggi di conferma del server (in inglese) si mostrano nella lingua scelta
    const d = response.data;
    if (typeof d === 'string' && i18n.exists(d)) response.data = t(d);
    else if (d && typeof d.message === 'string' && i18n.exists(d.message)) d.message = t(d.message);
    return response;
  },
  (error) => {
    // i messaggi del server sono in inglese: li traduce nella lingua scelta (se la frase è nei file di traduzione)
    if (error.response && typeof error.response.data === 'string' && !/^https?:/.test(error.response.data)) {
      error.response.data = t(error.response.data);
    } else if (error.response?.data && typeof error.response.data.message === 'string') {
      error.response.data.message = t(error.response.data.message);
    }
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthFlow = AUTH_PATHS.some((p) => url.includes(p));

    if ((status === 401 || status === 403) && !isAuthFlow) {
      localStorage.removeItem('token');
      localStorage.removeItem('cart');
      if (!PUBLIC_ROUTES.includes(window.location.pathname)) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
