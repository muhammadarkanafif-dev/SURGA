import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, Clock, CheckCircle2, AlertCircle, ArrowRight, Eye, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import { LanguageContext } from '../context/LanguageContext';
import socket from '../socket/socketClient';

export const AdminDashboard = () => {
  const { locale } = useContext(LanguageContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axiosInstance.get('/laporan');
        setReports(response.data.data);
      } catch (error) {
        console.error('Error fetching reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();

    const handleNewReport = (newReport) => {
      setReports(prev => [newReport, ...prev]);
    };
    const handleStatusUpdated = (data) => {
      setReports(prev => prev.map(r =>
        r.id === data.reportId ? data.laporan : r
      ));
    };

    if (!socket.connected) {
      socket.connect();
    }

    socket.on('new_report', handleNewReport);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      socket.off('new_report', handleNewReport);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, []);

  const stats = {
    total: reports.length,
    menunggu: reports.filter(r => r.status === 'menunggu').length,
    diproses: reports.filter(r => r.status === 'diproses').length,
    selesai: reports.filter(r => r.status === 'selesai').length,
  };

  const handleVerify = async (e, id, newStatus) => {
    e.stopPropagation();
    try {
      await axiosInstance.put(`/laporan/${id}/status`, { status: newStatus });
      toast.success(`Laporan #${id} berhasil diubah ke ${newStatus.toUpperCase()}!`);
    } catch (error) {
      toast.error('Gagal mengubah status laporan');
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
        <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm flex items-center gap-4">
          <div className="rounded-full bg-slate-50 dark:bg-slate-900 p-3 text-text-muted">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold font-display text-text-main">{stats.total}</p>
            <p className="text-xs font-semibold text-text-muted uppercase">Total Pengaduan</p>
          </div>
        </div>

        <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm flex items-center gap-4">
          <div className="rounded-full bg-yellow-50 dark:bg-yellow-950/20 p-3 text-yellow-600">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold font-display text-text-main">{stats.menunggu}</p>
            <p className="text-xs font-semibold text-text-muted uppercase">Menunggu Review</p>
          </div>
        </div>

        <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm flex items-center gap-4">
          <div className="rounded-full bg-blue-50 dark:bg-blue-950/20 p-3 text-blue-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold font-display text-text-main">{stats.diproses}</p>
            <p className="text-xs font-semibold text-text-muted uppercase">Dalam Proses</p>
          </div>
        </div>

        <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm flex items-center gap-4">
          <div className="rounded-full bg-emerald-50 dark:bg-emerald-950/20 p-3 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold font-display text-text-main">{stats.selesai}</p>
            <p className="text-xs font-semibold text-text-muted uppercase">Selesai Ditangani</p>
          </div>
        </div>
      </div>

      {/* Main Section */}
      <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold font-display text-text-main">Menunggu Verifikasi & Review</h3>
            <p className="text-xs text-text-muted">Aduan masyarakat yang perlu ditinjau untuk validitasnya</p>
          </div>
          <Link to="/admin/pengaduan" className="text-sm font-semibold text-primary hover:text-primary-hover flex items-center gap-1">
            Kelola Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-custom text-xs font-bold text-text-muted uppercase tracking-wider">
                <th className="pb-3 pt-2">Pelapor</th>
                <th className="pb-3 pt-2">Judul Laporan</th>
                <th className="pb-3 pt-2">Kategori</th>
                <th className="pb-3 pt-2">Tanggal</th>
                <th className="pb-3 pt-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-sm">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4"><div className="h-5 w-24 bg-border-custom rounded"></div></td>
                    <td className="py-4"><div className="h-5 w-48 bg-border-custom rounded"></div></td>
                    <td className="py-4"><div className="h-5 w-20 bg-border-custom rounded-full"></div></td>
                    <td className="py-4"><div className="h-5 w-20 bg-border-custom rounded"></div></td>
                    <td className="py-4 text-right"><div className="h-8 w-40 bg-border-custom rounded-xl ml-auto"></div></td>
                  </tr>
                ))
              ) : (
                reports.filter(r => r.status === 'menunggu').slice(0, 5).map((aduan) => (
                  <tr
                    key={aduan.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => navigate(`/admin/pengaduan/${aduan.id}`)}
                  >
                    <td className="py-4 font-bold text-text-main">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-primary-light flex items-center justify-center text-xs font-black text-primary border border-primary/20 shrink-0">
                          {aduan.pelapor_avatar ? (
                            <img
                              key={aduan.pelapor_avatar}
                              src={getUploadUrl(aduan.pelapor_avatar)}
                              alt={aduan.pelapor_nama}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            aduan.pelapor_nama?.charAt(0)
                          )}
                        </div>
                        {aduan.pelapor_nama}
                      </div>
                    </td>
                    <td className="py-4 text-text-main max-w-xs truncate">{aduan.judul}</td>
                    <td className="py-4">
                      <span className="bg-primary-light text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        {aduan.kategori}
                      </span>
                    </td>
                    <td className="py-4 text-text-muted">
                      {new Date(aduan.created_at).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/pengaduan/${aduan.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg border border-border-custom hover:bg-slate-100 dark:hover:bg-slate-800 text-text-muted hover:text-text-main transition-all"
                          title="Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={(e) => handleVerify(e, aduan.id, 'diproses')}
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-200 dark:border-emerald-900/30 hover:bg-emerald-100 transition-colors"
                          title="Setujui & Proses"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => handleVerify(e, aduan.id, 'ditolak')}
                          className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-600 border border-red-200 dark:border-red-900/30 hover:bg-red-100 transition-colors"
                          title="Tolak"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default AdminDashboard;
