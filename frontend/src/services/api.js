import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nc_token');
      localStorage.removeItem('nc_user');
      if (!window.location.pathname.includes('/auth')) {
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  refreshApiKey: () => api.post('/auth/refresh-api-key'),
};

// ── Products ──────────────────────────────────────────────────────────────────
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id) => api.get(`/products/${id}`),
  getCategories: (tenantId) => api.get('/products/categories', { params: { tenantId } }),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// ── Tracking ──────────────────────────────────────────────────────────────────
export const trackingAPI = {
  startSession: (tenantId, userId) =>
    api.post('/tracking/session/start', { tenantId, userId }),
  trackEvent: (sessionId, tenantId, type, data) =>
    api.post('/tracking/event', { sessionId, tenantId, type, data }),
  batchEvents: (sessionId, tenantId, events) =>
    api.post('/tracking/events/batch', { sessionId, tenantId, events }),
  endSession: (sessionId, tenantId, converted, conversionProductId) =>
    api.post('/tracking/session/end', { sessionId, tenantId, converted, conversionProductId }),
};

// ── Fatigue ───────────────────────────────────────────────────────────────────
export const fatigueAPI = {
  getScore: (sessionId, tenantId) =>
    api.get(`/fatigue/${sessionId}`, { params: { tenantId } }),
  getHistory: (tenantId, days) =>
    api.get(`/fatigue/history/${tenantId}`, { params: { days } }),
};

// ── Recommendations ───────────────────────────────────────────────────────────
export const recommendationsAPI = {
  get: (sessionId, tenantId, limit = 3, category) =>
    api.get(`/recommendations/${sessionId}`, { params: { tenantId, limit, category } }),
  compare: (productIds, tenantId) =>
    api.get('/recommendations/compare/products', {
      params: { productIds: productIds.join(','), tenantId },
    }),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getOverview: (days = 30) => api.get('/dashboard/overview', { params: { days } }),
  getProducts: (limit = 10) => api.get('/dashboard/products', { params: { limit } }),
  getSessions: (page = 1, limit = 20) =>
    api.get('/dashboard/sessions', { params: { page, limit } }),
  getHeatmap: (days = 7) => api.get('/dashboard/heatmap', { params: { days } }),
};

export default api;
