import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updatePincode: (pincode) => api.patch('/auth/pincode', { pincode }).then((r) => r.data)
};

export const catalogApi = {
  getCategories: () => api.get('/categories').then((r) => r.data),
  getProducts: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    return api.get('/products', { params: clean }).then((r) => r.data);
  },
  getProductBySlug: (slug) => api.get(`/products/${slug}`).then((r) => r.data),
  getReviews: (productId) => api.get(`/products/${productId}/reviews`).then((r) => r.data),
  addReview: (productId, data) => api.post(`/products/${productId}/reviews`, data).then((r) => r.data)
};

export const zoneApi = {
  listZones: () => api.get('/zones').then((r) => r.data),
  searchZones: (q = '') => api.get('/zones/search', { params: { q } }).then((r) => r.data),
  checkPincode: (pincode) => api.get(`/zones/check/${pincode}`).then((r) => r.data),
  listCoupons: () => api.get('/coupons').then((r) => r.data),
  validateCoupon: (code, subtotal) =>
    api.get('/coupons/validate', { params: { code, subtotal } }).then((r) => r.data)
};

export const cartApi = {
  getCart: () => api.get('/cart').then((r) => r.data),
  updateItem: (productId, quantity) => api.put('/cart/items', { productId, quantity }).then((r) => r.data),
  syncCart: (items) => api.post('/cart/sync', { items }).then((r) => r.data),
  clearCart: () => api.delete('/cart').then((r) => r.data)
};

export const addressApi = {
  list: () => api.get('/addresses').then((r) => r.data),
  create: (data) => api.post('/addresses', data).then((r) => r.data),
  update: (id, data) => api.put(`/addresses/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/addresses/${id}`)
};

export const orderApi = {
  placeOrder: (data) => api.post('/orders', data).then((r) => r.data),
  list: () => api.get('/orders').then((r) => r.data),
  getOne: (orderNumber) => api.get(`/orders/${orderNumber}`).then((r) => r.data),
  cancel: (orderNumber) => api.post(`/orders/${orderNumber}/cancel`).then((r) => r.data)
};

export const adminApi = {
  getCategories: () => api.get('/admin/categories').then((r) => r.data),
  createCategory: (data) => api.post('/admin/categories', data).then((r) => r.data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data).then((r) => r.data),
  getProducts: () => api.get('/admin/products').then((r) => r.data),
  createProduct: (data) => api.post('/admin/products', data).then((r) => r.data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data).then((r) => r.data),
  getOrders: () => api.get('/admin/orders').then((r) => r.data),
  updateOrderStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }).then((r) => r.data)
};

export default api;
