import axios from 'axios';

// Membuat instance axios dengan konfigurasi default
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5002/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor request untuk menyisipkan JWT Token secara otomatis
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('surga_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor response untuk menangani error secara terpadu (misal token kedaluwarsa)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login')
        || error.config?.url?.includes('/auth/daftar');
      if (!isAuthRoute) {
        localStorage.removeItem('surga_token');
        localStorage.removeItem('surga_user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
