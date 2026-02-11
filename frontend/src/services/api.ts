import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) =>
    api.post('/auth/register', data),
  getCurrentUser: () =>
    api.get('/auth/me'),
  updateProfile: (data: any) =>
    api.put('/auth/profile', data),
  changePassword: (data: any) =>
    api.put('/auth/change-password', data),
};

// Campaigns APIs
export const campaignsAPI = {
  getCampaigns: (params?: any) =>
    api.get('/campaigns', { params }),
  getCampaignById: (id: number) =>
    api.get(`/campaigns/${id}`),
  syncCampaigns: (data?: any) =>
    api.post('/campaigns/sync', data),
  getStats: (params?: any) =>
    api.get('/campaigns/stats', { params }),
  analyzeCampaigns: (params?: any) =>
    api.get('/campaigns/analyze', { params }),
  exportCampaigns: (params?: any) =>
    api.get('/campaigns/export', { params, responseType: 'blob' }),
  deleteCampaign: (id: number) =>
    api.delete(`/campaigns/${id}`),
};

// Users APIs
export const usersAPI = {
  getUsers: () =>
    api.get('/users'),
  getUserById: (id: number) =>
    api.get(`/users/${id}`),
  createUser: (data: any) =>
    api.post('/users', data),
  updateUser: (id: number, data: any) =>
    api.put(`/users/${id}`, data),
  deleteUser: (id: number) =>
    api.delete(`/users/${id}`),
  deactivateUser: (id: number) =>
    api.post(`/users/${id}/deactivate`),
  activateUser: (id: number) =>
    api.post(`/users/${id}/activate`),
};

// Integrations APIs
export const integrationsAPI = {
  getIntegrations: () =>
    api.get('/integrations'),
  getIntegrationById: (id: number) =>
    api.get(`/integrations/${id}`),
  createIntegration: (data: any) =>
    api.post('/integrations', data),
  updateIntegration: (id: number, data: any) =>
    api.put(`/integrations/${id}`, data),
  deleteIntegration: (id: number) =>
    api.delete(`/integrations/${id}`),
  testConnection: (provider: string) =>
    api.post(`/integrations/${provider}/test`),
  syncIntegration: (provider: string, data?: any) =>
    api.post(`/integrations/${provider}/sync`, data),
};

export default api;
