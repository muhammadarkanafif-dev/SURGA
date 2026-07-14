import axiosInstance from './axiosInstance';

export const getWilayahApi = () =>
  axiosInstance.get('/wilayah');

export const getSettingsApi = () =>
  axiosInstance.get('/settings');
