import React, { useState, useContext, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, AlertTriangle, AlertCircle, CheckSquare, MessageSquare, Clock, XCircle, ShieldAlert, Send, User, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { LanguageContext } from '../context/LanguageContext';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import socket from '../socket/socketClient';
import { useAuth } from '../hooks/useAuth';
import { getStatusConfig, STATUS_CONFIG } from '../constants/laporan';

export const AdminPengaduanDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { locale, t } = useContext(LanguageContext);
  const { user: currentUser } = useAuth();
  const [status, setStatus] = useState('menunggu');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await axiosInstance.get(`/laporan/${id}`);
        setReport(response.data.data);
        setStatus(response.data.data.status);
      } catch (error) {
        console.error('Error fetching report:', error);
        toast.error('Gagal memuat detail laporan');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();

    // Socket setup
    socket.emit('join_report', id);

    const handleReceiveComment = (comment) => {
      setReport(prev => ({
        ...prev,
        komentar: [...prev.komentar, comment]
      }));
    };

    const handleStatusUpdated = (data) => {
      if (data.reportId == id) {
        setReport(prev => data.laporan);
      }
    };

    if (!socket.connected) {
      socket.connect();
    }

    socket.on('receive_comment', handleReceiveComment);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      socket.emit('leave_report', id);
      socket.off('receive_comment', handleReceiveComment);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, [id]);

  const handleUpdateStatus = async () => {
    try {
      await axiosInstance.put(`/laporan/${id}/status`, { status });

      if (socket && socket.connected) {
        socket.emit('update_status', { reportId: id, status });
      }

      toast.success(`Berhasil memperbarui status aduan #${id} menjadi ${status.toUpperCase()}!`);
      navigate('/admin/pengaduan');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Gagal memperbarui status');
    }
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSendingComment(true);
    try {
      await axiosInstance.post(`/laporan/${id}/komentar`, { text: newComment });
      // Tidak perlu update state manual karena socket `receive_comment` akan handle ini
      setNewComment('');
      toast.success('Komentar terkirim!');
    } catch (error) {
      console.error('Error sending comment:', error);
      toast.error('Gagal mengirim komentar');
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0F172A]">
      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-[#2DB8A8] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="rounded-2xl p-3 border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#1A1A2E] text-[#94A3B8] hover:text-[#1A1A2E] dark:hover:text-white hover:shadow-lg transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="text-2xl font-black font-display text-[#1A1A2E] dark:text-white uppercase tracking-tight">Review Pengaduan #{id}</h2>
                <p className="text-sm text-[#94A3B8] font-bold mt-1">Lakukan analisis laporan dan update status penyelesaian masalah</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Bagian Kiri - Detail Laporan */}
            <div className="flex-1">
              <div className="rounded-[32px] border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#16213E] p-8 shadow-sm space-y-8">
                <div className="pb-6 border-b border-[#F1F5F9] dark:border-[#2A2A4A] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[10px] font-black text-[#2DB8A8] bg-[#E8FAF8] dark:bg-[#2DB8A8]/10 px-3 py-1.5 rounded-lg uppercase tracking-widest border border-[#56DFCF]/20">
                      {report.kategori}
                    </span>
                    <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest">
                      {new Date(report.created_at).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-[#1A1A2E] dark:text-white leading-tight">{report.judul}</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#F8FAFC] dark:bg-[#1A1A2E] flex items-center justify-center font-black text-[#64748B] border border-[#E2E8F0] dark:border-[#2A2A4A] shrink-0">
                      {report.pelapor_avatar ? (
                        <img
                          key={report.pelapor_avatar}
                          src={getUploadUrl(report.pelapor_avatar)}
                          alt={report.pelapor_nama}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        report.pelapor_nama.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-black text-[#1A1A2E] dark:text-white">{report.pelapor_nama}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em]">Deskripsi Laporan</h4>
                  <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed font-medium bg-[#F8FAFC] dark:bg-[#1A1A2E] p-6 rounded-2xl border border-[#F1F5F9] dark:border-[#2A2A4A]">
                    {report.deskripsi}
                  </p>
                </div>

                {report.hoax_reports && report.hoax_reports.length > 0 && (
                  <div className="space-y-4 p-6 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-[32px]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-rose-500 rounded-xl text-white">
                        <ShieldAlert size={20} />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider">Indikasi Hoax Terdeteksi</h4>
                        <p className="text-[10px] font-bold text-rose-600/70 dark:text-rose-400/50 uppercase tracking-widest">Dilaporkan oleh {report.hoax_reports.length} warga</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {report.hoax_reports.map((hr, idx) => (
                        <div key={idx} className="bg-white/50 dark:bg-[#1A1A2E]/40 p-4 rounded-2xl border border-rose-200/50 dark:border-rose-900/20">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest">{hr.user_nama}</span>
                            <span className="text-[9px] font-bold text-[#94A3B8]">
                              {new Date(hr.created_at).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1] italic">"{hr.alasan || 'Tidak ada alasan spesifik'}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {report.foto && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em]">Lampiran Foto</h4>
                    <div className="aspect-video rounded-3xl bg-[#F5F7FA] dark:bg-[#1A1A2E] border border-[#E2E8F0] dark:border-[#2A2A4A] overflow-hidden">
                      <img src={getUploadUrl(report.foto)} alt="Lampiran" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}

                {/* Komentar */}
                <div className="space-y-4 pt-4 border-t border-[#F1F5F9] dark:border-[#2A2A4A]">
                  <h4 className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-[#2DB8A8]" /> Komentar ({report.komentar?.length || 0})
                  </h4>

                  {/* Form Kirim Komentar */}
                  <form onSubmit={handleSendComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Tulis komentar..."
                      className="flex-1 px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-[#1A1A2E] border border-[#E2E8F0] dark:border-[#2A2A4A] text-sm text-[#1A1A2E] dark:text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#56DFCF]/30"
                    />
                    <button
                      type="submit"
                      disabled={sendingComment || !newComment.trim()}
                      className="px-5 py-3 rounded-2xl bg-[#56DFCF] hover:bg-[#2DB8A8] text-[#1A1A2E] font-black text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>

                  {/* Daftar Komentar */}
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    {report.komentar && report.komentar.length > 0 ? (
                      report.komentar.map((comment) => (
                        <div
                          key={comment.id}
                          className="bg-[#F8FAFC] dark:bg-[#1A1A2E] rounded-2xl p-4 border border-[#E2E8F0] dark:border-[#2A2A4A]"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs overflow-hidden ${comment.user_role === 'superadmin'
                              ? 'bg-purple-100 dark:bg-purple-950/30 text-purple-600'
                              : comment.user_role === 'admin'
                                ? 'bg-blue-100 dark:bg-blue-950/30 text-blue-600'
                                : 'bg-[#E8FAF8] dark:bg-[#2DB8A8]/10 text-[#2DB8A8]'
                              }`}>
                              {comment.user_avatar ? (
                                <img
                                  key={comment.user_avatar}
                                  src={getUploadUrl(comment.user_avatar)}
                                  alt={comment.user_nama}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                comment.user_nama?.charAt(0) || 'U'
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-[#1A1A2E] dark:text-white">
                                  {comment.user_nama}
                                </span>
                                {(comment.user_role === 'admin' || comment.user_role === 'superadmin') && (
                                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${comment.user_role === 'superadmin'
                                    ? 'bg-purple-100 dark:bg-purple-950/20 text-purple-600'
                                    : 'bg-blue-100 dark:bg-blue-950/20 text-blue-600'
                                    }`}>
                                    <ShieldCheck className="h-3 w-3" />
                                    {comment.user_role === 'superadmin' ? 'S.Admin' : 'Petugas'}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#94A3B8]">
                                {new Date(comment.created_at).toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                            {comment.text}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <MessageSquare className="h-10 w-10 text-[#E2E8F0] mx-auto mb-2" />
                        <p className="text-xs font-bold text-[#94A3B8]">Belum ada komentar</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian Kanan - Status Update (untuk desktop saja) */}
            <div className="w-full lg:w-96">
              <div className="rounded-[32px] border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#16213E] p-8 shadow-xl space-y-6 lg:sticky lg:top-24">
                <h4 className="text-[10px] font-black text-[#1A1A2E] dark:text-white uppercase tracking-[0.2em] flex items-center gap-2">
                  <CheckSquare className="h-5 w-5 text-[#2DB8A8]" /> Update Status
                </h4>

                <div className="flex flex-col gap-3">
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => setStatus(key)}
                      className={`flex items-center gap-4 w-full rounded-2xl border-2 p-4 text-left transition-all group ${status === key
                        ? `${cfg.bg} ${cfg.text} ${cfg.border} font-black shadow-md scale-[1.02]`
                        : 'border-[#F1F5F9] dark:border-[#2A2A4A] hover:border-[#2DB8A8] dark:hover:border-[#2DB8A8] text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1A1A2E]'
                        }`}
                    >
                      <div className={`p-2 rounded-xl transition-colors ${status === key ? `${cfg.text.replace('text', 'bg').replace('-600', '-500')} text-white` : 'bg-[#F1F5F9] dark:bg-[#2A2A4A] group-hover:bg-[#E8FAF8] group-hover:text-[#2DB8A8]'}`}>
                        <span className="text-lg">{cfg.emoji}</span>
                      </div>
                      <span className="text-xs font-black uppercase tracking-widest">{cfg.label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-4 space-y-3">
                  <button
                    onClick={handleUpdateStatus}
                    className="w-full rounded-2xl bg-[#1A1A2E] dark:bg-[#56DFCF] text-white dark:text-[#1A1A2E] py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-[#1A1A2E]/20 dark:shadow-[#56DFCF]/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    onClick={() => navigate('/admin/pengaduan')}
                    className="w-full rounded-2xl border border-[#E2E8F0] dark:border-[#2A2A4A] bg-white dark:bg-[#1A1A2E] py-4 text-xs font-black text-[#94A3B8] uppercase tracking-widest hover:bg-[#F8FAFC] dark:hover:bg-[#1A1A2E] transition-all"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPengaduanDetail;
