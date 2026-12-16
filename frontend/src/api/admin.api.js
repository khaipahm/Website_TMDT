import api from './axios.js';

export const getDashboardSummaryApi = () => api.get('/admin/dashboard');
export const getRevenueStatsApi = (year) =>
  api.get('/admin/revenue', { params: year ? { year } : undefined });
export const getTopProductsApi = (limit = 5) =>
  api.get('/admin/top-products', { params: { limit } });
export const getOrderStatusStatsApi = () => api.get('/admin/order-stats');

export const getAllOrdersApi = (params) => api.get('/orders', { params });
export const updateOrderStatusApi = (id, status) =>
  api.patch(`/orders/${id}/status`, { status });

export const createProductApi = (data) => api.post('/products', data);
export const updateProductApi = (id, data) => api.put(`/products/${id}`, data);
export const deleteProductApi = (id) => api.delete(`/products/${id}`);

// ── Quản trị tài khoản ─────────────────────────────────────
export const getAdminUsersApi = (params) => api.get('/admin/users', { params });
export const createAdminUserApi = (data) => api.post('/admin/users', data);
export const updateAdminUserApi = (id, data) => api.patch(`/admin/users/${id}`, data);
export const deleteAdminUserApi = (id) => api.delete(`/admin/users/${id}`);
