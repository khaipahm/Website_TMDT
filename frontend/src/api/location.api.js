import api from './axios.js';

export const getProvincesApi = () => api.get('/locations/provinces');
export const getWardsByProvinceApi = (provinceCode) =>
  api.get(`/locations/provinces/${provinceCode}/wards`);
