import api from './axios.js';

export const getProductsApi = (params) => api.get('/products', { params });
export const getProductDetailApi = (idOrSlug) => api.get(`/products/${idOrSlug}`);
export const getBrandsApi = () => api.get('/catalog/brands');
export const getCategoriesApi = () => api.get('/catalog/categories');
export const getProductReviewsApi = (productId, params) =>
  api.get(`/products/${productId}/reviews`, { params });
export const createReviewApi = (productId, data) =>
  api.post(`/products/${productId}/reviews`, data);
