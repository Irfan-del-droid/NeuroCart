import api from './api';

// ── Stores ──────────────────────────────────
export const storesAPI = {
  create: (data) => api.post('/stores', data),
  getAll: () => api.get('/stores'),
  getOne: (id) => api.get(`/stores/${id}`),
  update: (id, data) => api.patch(`/stores/${id}`, data),
  remove: (id) => api.delete(`/stores/${id}`),
  getSnippet: (id) => api.get(`/stores/${id}/snippet`),
  getHealth: (id) => api.get(`/stores/${id}/health`),
};

// ── Verification ──────────────────────────────
export const verificationAPI = {
  verifyMeta: (storeId) => api.post(`/stores/${storeId}/verify/meta`),
  verifyScript: (storeId) => api.post(`/stores/${storeId}/verify/script`),
  verifyHtml: (storeId) => api.post(`/stores/${storeId}/verify/html`),
  verifyDns: (storeId) => api.post(`/stores/${storeId}/verify/dns`),
  verifyManual: (storeId) => api.post(`/stores/${storeId}/verify/manual`),
  getStatus: (storeId) => api.get(`/stores/${storeId}/verification-status`),
};

// ── Interventions ─────────────────────────────
export const interventionsAPI = {
  getAll: (storeId) => api.get('/interventions', { params: { storeId } }),
  create: (data) => api.post('/interventions', data),
  update: (id, data) => api.patch(`/interventions/${id}`, data),
  remove: (id) => api.delete(`/interventions/${id}`),
  getStats: (storeId, days) => api.get('/interventions/stats', { params: { storeId, days } }),
};

// ── Billing ───────────────────────────────────
export const billingAPI = {
  getPlan: () => api.get('/billing/plan'),
  getUsage: () => api.get('/billing/usage'),
  upgrade: (plan) => api.post('/billing/upgrade', { plan }),
};

// ── Team ──────────────────────────────────────
export const teamAPI = {
  getAll: () => api.get('/team'),
  invite: (email, role) => api.post('/team/invite', { email, role }),
  changeRole: (id, role) => api.patch(`/team/${id}/role`, { role }),
  remove: (id) => api.delete(`/team/${id}`),
};

// ── API Keys ──────────────────────────────────
export const apiKeysAPI = {
  getAll: () => api.get('/keys'),
  rotate: (id) => api.post(`/keys/${id}/rotate`),
};

// ── Webhooks ──────────────────────────────────
export const webhooksAPI = {
  getAll: () => api.get('/webhooks'),
  create: (data) => api.post('/webhooks', data),
  update: (id, data) => api.patch(`/webhooks/${id}`, data),
  remove: (id) => api.delete(`/webhooks/${id}`),
  test: (id) => api.post(`/webhooks/${id}/test`),
};

// ── Notifications ─────────────────────────────
export const notificationsAPI = {
  getAll: (limit) => api.get('/notifications', { params: { limit } }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};
