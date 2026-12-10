import axios from 'axios';

// Browser → /api/* (forwarded to the Express server by next.config.mjs). The session lives in an HTTP-only cookie.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 30000,
});

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Please try again.';
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.request && !error.response) return 'Cannot reach the server. Please check your connection and try again.';
  return fallback;
};

// → { email: 'Please enter a valid email', password: '…' } for showing messages under each field
export const getFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, e) => {
    if (e.field && !acc[e.field]) acc[e.field] = e.message;
    return acc;
  }, {});
};

export default api;
