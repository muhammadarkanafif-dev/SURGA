import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.apiUrl ||
  'http://192.168.1.100:5002/api';

if (__DEV__) {
  console.log('[SURGA] API URL:', API_URL);
}

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(API_URL.includes('ngrok') ? { 'ngrok-skip-browser-warning': 'true' } : {}),
  },
});

export function getApiErrorMessage(error, fallback = 'Terjadi kesalahan') {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') {
      return 'Koneksi timeout. Periksa jaringan internet Anda.';
    }
    return `Tidak dapat terhubung ke server (${API_URL}). Pastikan backend + ngrok berjalan, lalu restart Expo dengan: npx expo start -c`;
  }
  if (error.response.status === 503) {
    return error.response.data?.message || 'Database tidak terhubung. Nyalakan MySQL di Laragon.';
  }
  const data = error.response.data;
  if (typeof data === 'string' && data.includes('<!DOCTYPE')) {
    return 'Server mengembalikan respons tidak valid. Periksa URL API di file .env.';
  }
  return data?.message || fallback;
}

async function getToken() {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem('surga_token');
    }
    return await SecureStore.getItemAsync('surga_token');
  } catch {
    return null;
  }
}

async function removeToken() {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem('surga_token');
      localStorage.removeItem('surga_user');
    } else {
      await SecureStore.deleteItemAsync('surga_token');
      await SecureStore.deleteItemAsync('surga_user');
    }
  } catch {
    // ignore
  }
}

// Request interceptor — attach JWT token
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await removeToken();
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
