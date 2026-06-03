import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:80';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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

export const userAPI = {
  register: (data) => api.post('/api/users/register', data),
  login: (data) => api.post('/api/users/login', data),
  getMe: () => api.get('/api/users/me'),
  updateMe: (data) => api.put('/api/users/me', data),
};

export const activityAPI = {
  create: (data) => api.post('/api/activities', data),
  list: (params) => api.get('/api/activities', { params }),
  get: (id) => api.get(`/api/activities/${id}`),
  update: (id, data) => api.put(`/api/activities/${id}`, data),
  delete: (id) => api.delete(`/api/activities/${id}`),
  uploadPoster: (id, formData) => api.post(`/api/activities/${id}/poster`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getPoster: (id) => api.get(`/api/activities/${id}/poster`),
};

export const registrationAPI = {
  create: (data) => api.post('/api/registrations', data),
  delete: (id) => api.delete(`/api/registrations/${id}`),
  getActivityRegistrations: (activityId) => api.get(`/api/activities/${activityId}/registrations`),
  getUserRegistrations: (userId) => api.get(`/api/users/${userId}/registrations`),
  cancelByUser: (activityId, userId) => api.delete(`/api/activities/${activityId}/registrations/${userId}`),
};

export default api;
