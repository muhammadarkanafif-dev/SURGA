import axiosInstance from './axiosInstance';

export const getSemuaLaporanApi = (params) =>
  axiosInstance.get('/laporan', { params });

export const getLaporanSayaApi = () =>
  axiosInstance.get('/laporan/saya');

export const getLaporanByIdApi = (id) =>
  axiosInstance.get(`/laporan/${id}`);

export const buatLaporanApi = (formData) =>
  axiosInstance.post('/laporan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteLaporanApi = (id) =>
  axiosInstance.delete(`/laporan/${id}`);

export const updateStatusApi = (id, status, catatan) =>
  axiosInstance.put(`/laporan/${id}/status`, { status, catatan });

export const markHoaxApi = (id, alasan) =>
  axiosInstance.post(`/laporan/${id}/hoax`, { alasan });

export const tambahKomentarApi = (id, text) =>
  axiosInstance.post(`/laporan/${id}/komentar`, { text });

export const hapusKomentarApi = (commentId) =>
  axiosInstance.delete(`/laporan/komentar/${commentId}`);
