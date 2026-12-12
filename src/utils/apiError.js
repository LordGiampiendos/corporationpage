/**
 * Messaggio da mostrare all'utente per un errore di axios.
 * Il server a volte risponde con una stringa, a volte con { error: "..." }, a volte senza body.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (status === 429) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data && typeof data.error === 'string') {
    return data.error;
  }
  return fallback;
};

// Stesse regole del server (InputValidator)
export const PASSWORD_RULES_MESSAGE = 'At least 8 characters, with at least one letter and one number.';
export const isValidPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  password.length <= 72 &&
  /[A-Za-z]/.test(password) &&
  /[0-9]/.test(password);
