import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor – attach token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('aurum_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor – handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('aurum_token');
      localStorage.removeItem('aurum_user');
      if (!window.location.pathname.startsWith('/auth')) {
        window.location.href = '/auth/login?session=expired';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ───────────────────────────────────────────────────
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/update-profile', data),
  changePassword: (data: any) => api.put('/auth/change-password', data),
  forgotPassword: (data: any) => api.post('/auth/forgot-password', data),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
};

// ─── Menu ────────────────────────────────────────────────────
export const menuAPI = {
  getAll: (params?: Record<string, any>) => api.get('/menu', { params }),
  getOne: (slug: string) => api.get(`/menu/${slug}`),
  getFeatured: () => api.get('/menu/featured'),
  getChefSpecials: () => api.get('/menu/chef-specials'),
  create: (data: FormData) => api.post('/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: FormData) => api.put(`/menu/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/menu/${id}`),
};

// ─── Categories ──────────────────────────────────────────────
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data: FormData) => api.post('/categories', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

// ─── Reservations ────────────────────────────────────────────
export const reservationAPI = {
  create: (data: any) => api.post('/reservations', data),
  getMine: (params?: any) => api.get('/reservations/mine', { params }),
  getOne: (id: number) => api.get(`/reservations/${id}`),
  cancel: (id: number, data?: any) => api.patch(`/reservations/${id}/cancel`, data),
  getAll: (params?: any) => api.get('/reservations', { params }),
  updateStatus: (id: number, data: any) => api.patch(`/reservations/${id}/status`, data),
};

// ─── Orders ──────────────────────────────────────────────────
export const orderAPI = {
  create: (data: any) => api.post('/orders', data),
  getMine: (params?: any) => api.get('/orders/mine', { params }),
  getOne: (id: number) => api.get(`/orders/${id}`),
  getAll: (params?: any) => api.get('/orders', { params }),
  updateStatus: (id: number, data: any) => api.patch(`/orders/${id}/status`, data),
};

// ─── Reviews ─────────────────────────────────────────────────
export const reviewAPI = {
  getAll: (params?: any) => api.get('/reviews', { params }),
  create: (data: any) => api.post('/reviews', data),
  getAdmin: (params?: any) => api.get('/reviews/admin', { params }),
  approve: (id: number) => api.patch(`/reviews/${id}/approve`),
  reply: (id: number, data: any) => api.patch(`/reviews/${id}/reply`, data),
  delete: (id: number) => api.delete(`/reviews/${id}`),
};

// ─── Contact ─────────────────────────────────────────────────
export const contactAPI = {
  send: (data: any) => api.post('/contact', data),
  getAll: (params?: any) => api.get('/contact', { params }),
};

// ─── Gallery ─────────────────────────────────────────────────
export const galleryAPI = {
  getAll: (params?: any) => api.get('/gallery', { params }),
  create: (data: FormData) => api.post('/gallery', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/gallery/${id}`),
};

// ─── Analytics ───────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getRevenue: (params?: any) => api.get('/analytics/revenue', { params }),
};

// ─── Admin ───────────────────────────────────────────────────
export const adminAPI = {
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  toggleUser: (id: number) => api.patch(`/admin/users/${id}/toggle`),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data: any) => api.put('/admin/settings', data),
};

// ─── User ────────────────────────────────────────────────────
export const userAPI = {
  getDashboard: () => api.get('/users/dashboard'),
};

export default api;
