import axiosInstance from './axiosInstance';

export const getNotificationsApi = () =>
  axiosInstance.get('/notifications');

export const markReadApi = (id) =>
  axiosInstance.patch(`/notifications/${id}/read`);

export const markAllReadApi = () =>
  axiosInstance.patch('/notifications/read-all');
