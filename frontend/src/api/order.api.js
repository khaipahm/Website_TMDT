import api from './axios.js';

export const createOrderApi = (data) => api.post('/orders', data);
export const getMyOrdersApi = (params) => api.get('/orders/my', { params });
export const getOrderDetailApi = (id) => api.get(`/orders/${id}`);
