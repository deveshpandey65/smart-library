import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle responses
apiClient.interceptors.response.use(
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

export const bookAPI = {
  getAll: (query = {}) => apiClient.get('/books', { params: query }),
  getById: (id) => apiClient.get(`/books/${id}`),
  create: (data) => apiClient.post('/books', data),
  update: (id, data) => apiClient.put(`/books/${id}`, data),
  delete: (id) => apiClient.delete(`/books/${id}`),
};

export const borrowAPI = {
  borrow: (data) => apiClient.post('/borrows/borrow', data),
  return: (data) => apiClient.post('/borrows/return', data),
  getHistory: () => apiClient.get('/borrows/history'),
  getActive: () => apiClient.get('/borrows/active'),
};

export const paymentAPI = {
  getPending: () => apiClient.get('/payments/pending'),
  getHistory: () => apiClient.get('/payments/history'),
  getDebt: () => apiClient.get('/payments/debt'),
  makePayment: (data) => apiClient.post('/payments/pay', data),
  makeFullPayment: () => apiClient.post('/payments/pay-all'),
};

export default apiClient;
