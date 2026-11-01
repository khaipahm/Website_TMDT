import api from './axios.js';

export const getCartApi = () => api.get('/cart');
export const addCartItemApi = (data) => api.post('/cart/items', data);
export const updateCartItemApi = (itemId, quantity) =>
  api.put(`/cart/items/${itemId}`, { quantity });
export const removeCartItemApi = (itemId) => api.delete(`/cart/items/${itemId}`);
export const clearCartApi = () => api.delete('/cart');
