import axiosInstance from './axiosInstance';

export const loginApi = (email, password) =>
  axiosInstance.post('/auth/login', { email, password });

export const daftarApi = (data) =>
  axiosInstance.post('/auth/daftar', data);

export const verifyOtpApi = (data) =>
  axiosInstance.post('/auth/verify-otp', data);

export const updateProfileApi = (formData) =>
  axiosInstance.put('/auth/update-profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
