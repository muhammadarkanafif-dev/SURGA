import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MessageSquare,
  Clock,
  MapPin,
  Send,
  ArrowLeft,
  User,
  ShieldCheck,
  Megaphone,
  MoreVertical,
  ThumbsUp,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { LanguageContext } from '../context/LanguageContext';
import socket, { connectSocket } from '../socket/socketClient';
import { getUploadUrl } from '../utils/mediaUrl';
import { getStatusConfig } from '../constants/laporan';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export const LaporanDetail = () => {
  const { id } = useParams();
  const { user: currentUser, token } = useAuth();
  const { t, locale } = useContext(LanguageContext);
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await axiosInstance.get(`/laporan/${id}`);
        setReport(response.data.data);
      } catch (error) {
        toast.error(locale === 'id' ? 'Gagal mengambil detail laporan' : 'Failed to fetch report details');
        navigate('/laporan');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();

    // Join room untuk laporan ini
    socket.emit('join_report', id);

    // Listen socket events
    const handleReceiveComment = (comment) => {
      setReport((prev) => {
        if (!prev) return prev;
        const list = prev.komentar || [];
        if (list.some((c) => c.id === comment.id)) return prev;
        return { ...prev, komentar: [...list, comment] };
      });
    };

    const handleStatusUpdated = (data) => {
      if (String(data.reportId) === String(id)) {
        setReport((prev) => (data.laporan ? data.laporan : { ...prev, status: data.status }));
      }
    };

    if (token) connectSocket(token);

    socket.on('receive_comment', handleReceiveComment);
    socket.on('status_updated', handleStatusUpdated);

    // Cleanup
    return () => {
      socket.emit('leave_report', id);
      socket.off('receive_comment', handleReceiveComment);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, [id, locale, token, navigate]);

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSendingComment(true);
    try {
      await axiosInstance.post(`/laporan/${id}/komentar`, { text: newComment });
      // Tidak perlu update state manual karena socket `receive_comment` akan handle ini
      setNewComment('');
      toast.success(locale === 'id' ? 'Komentar terkirim!' : 'Comment sent!');
    } catch (error) {
      toast.error(locale === 'id' ? 'Gagal mengirim komentar' : 'Failed to send comment');
    } finally {
      setSendingComment(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!window.confirm(locale === 'id' ? 'Apakah Anda yakin ingin menghapus laporan ini?' : 'Are you sure you want to delete this report?')) return;
    try {
      await axiosInstance.delete(`/laporan/${id}`);
      toast.success(locale === 'id' ? 'Laporan berhasil dihapus' : 'Report deleted successfully');
      navigate('/laporan');
    } catch (error) {
      toast.error(error.response?.data?.message || (locale === 'id' ? 'Gagal menghapus laporan' : 'Failed to delete report'));
    }
  };

  const handleMarkHoax = async () => {
    if (report.user_id === currentUser?.id) {
      return toast.error(locale === 'id' ? 'Anda tidak dapat melaporkan hoax pada laporan sendiri' : 'You cannot report your own report as hoax');
    }

    const alasan = window.prompt(locale === 'id' ? 'Alasan melaporkan hoax (opsional):' : 'Reason for reporting hoax (optional):');
    if (alasan === null) return; // Cancelled

    try {
      const res = await axiosInstance.post(`/laporan/${id}/hoax`, { alasan });
      toast.success(res.data.message);

      // Update local state for count
      setReport(prev => ({
        ...prev,
        hoax_count: (prev.hoax_count || 0) + 1
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal melaporkan hoax');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm(locale === 'id' ? 'Apakah Anda yakin ingin menghapus komentar ini?' : 'Are you sure you want to delete this comment?')) return;
    try {
      await axiosInstance.delete(`/laporan/komentar/${commentId}`);
      setReport(prev => ({
        ...prev,
        komentar: (prev.komentar || []).filter(c => c.id !== commentId)
      }));
      toast.success(locale === 'id' ? 'Komentar berhasil dihapus' : 'Comment deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || (locale === 'id' ? 'Gagal menghapus komentar' : 'Failed to delete comment'));
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#2DB8A8] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!report) return null;

  return (
    <div className="max-w-5xl mx-auto pb-12 animate-fade-in dark:bg-[#1A1A2E] transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-5">
          <button onClick={() => navigate(-1)} className="p-3 hover:bg-bg-app rounded-2xl transition-colors border border-border-custom bg-bg-card text-text-main shadow-sm">
            <ArrowLeft size={20} className="text-text-muted hover:text-text-main" />
          </button>
          <div>
            <h1 className="text-2xl font-black font-display text-text-main uppercase tracking-tight">Laporan #{report.id}</h1>
            <p className="text-[10px] text-text-muted font-black uppercase tracking-[0.2em]">Detail & Diskusi Pengaduan</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {(currentUser?.id === report.user_id || currentUser?.role === 'admin' || currentUser?.role === 'superadmin') && (
            <button
              onClick={handleDeleteReport}
              className="p-3 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-2xl transition-colors text-red-500 border border-red-100 dark:border-red-900/30 bg-white dark:bg-[#16213E] shadow-sm tooltip"
              title="Hapus Laporan"
            >
              <Trash2 size={20} />
            </button>
          )}
          {currentUser?.role === 'warga' && currentUser?.id !== report.user_id && (
            <button
              onClick={handleMarkHoax}
              className="p-3 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-2xl transition-colors text-amber-500 border border-amber-100 dark:border-amber-900/30 bg-white dark:bg-[#16213E] shadow-sm tooltip"
              title="Laporkan Hoax"
            >
              <AlertTriangle size={20} />
            </button>
          )}
          <button className="p-3 hover:bg-bg-app rounded-2xl transition-colors text-text-muted border border-border-custom bg-bg-card">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Detail */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-bg-card rounded-[40px] overflow-hidden border border-border-custom shadow-md transition-colors">
            <div className="aspect-video bg-bg-app flex items-center justify-center">
              {report.foto ? (
                <img src={getUploadUrl(report.foto)} alt={report.judul} className="w-full h-full object-cover" />
              ) : (
                <Megaphone size={80} className="text-text-muted/20" />
              )}
            </div>
            <div className="p-10 space-y-8">
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black rounded-lg uppercase tracking-widest border border-primary/20">
                  {report.kategori}
                </span>
                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase shadow-sm border ${getStatusConfig(report.status).bg} ${getStatusConfig(report.status).text} ${getStatusConfig(report.status).border}`}>
                  {getStatusConfig(report.status).badge}
                </span>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-black text-text-main font-display leading-tight">{report.judul}</h2>
                <p className="text-text-muted leading-relaxed text-base italic">{report.deskripsi}</p>

                {report.hoax_count > 0 && (
                  <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-900/30">
                    <AlertTriangle size={20} className="text-amber-500 shrink-0" />
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-500">
                      {report.hoax_count} {locale === 'id' ? 'warga telah menandai laporan ini sebagai hoax.' : 'people have marked this report as a hoax.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-8 border-t border-border-custom grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none">Pelapor</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-bg-app flex items-center justify-center text-sm font-black text-primary border-2 border-primary/30 shrink-0">
                      {report.pelapor_avatar ? (
                        <img
                          key={report.pelapor_avatar}
                          src={getUploadUrl(report.pelapor_avatar)}
                          alt={report.pelapor_nama}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        report.pelapor_nama?.charAt(0)
                      )}
                    </div>
                    <span className="text-sm font-black text-text-main">{report.pelapor_nama}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none">Waktu Kejadian</p>
                  <div className="flex items-center gap-3 h-10 text-sm font-black text-text-main">
                    <Clock size={18} className="text-primary" />
                    {new Date(report.created_at).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>

              <div className="pt-6 space-y-4">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none">Lokasi Kejadian</p>
                <div className="flex items-center gap-3 text-sm font-black text-text-muted">
                  <MapPin size={18} className="text-[#EF4444]" />
                  Lat: {report.latitude}, Lng: {report.longitude}
                </div>
                <div className="h-64 rounded-3xl bg-bg-app border border-border-custom overflow-hidden relative group shadow-inner">
                  <MapContainer
                    center={[report.latitude, report.longitude]}
                    zoom={15}
                    className="w-full h-full z-0"
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[report.latitude, report.longitude]} />
                  </MapContainer>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Discussion */}
        <div className="lg:col-span-5 bg-bg-card rounded-[40px] border border-border-custom shadow-md flex flex-col h-[750px] transition-colors">
          <div className="p-8 border-b border-border-custom">
            <h3 className="text-xl font-black text-text-main font-display flex items-center gap-3 uppercase tracking-tight">
              <MessageSquare size={24} className="text-primary" /> Diskusi Publik
            </h3>
            <p className="text-[10px] text-text-muted font-black uppercase tracking-widest mt-1">Pantau respon petugas secara langsung</p>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
            {report.komentar && report.komentar.length > 0 ? report.komentar.map((c, i) => (
              <div key={i} className={`flex gap-4 animate-slide-up`} style={{ animationDelay: `${i * 100}ms` }}>
                <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-black text-sm border-2 overflow-hidden ${c.user_role === 'superadmin'
                  ? 'bg-purple-100 dark:bg-purple-950/30 text-purple-600 border-purple-300'
                  : c.user_role === 'admin'
                    ? 'bg-blue-100 dark:bg-blue-950/30 text-blue-600 border-blue-300'
                    : 'bg-primary/10 text-primary border-primary/30'
                  }`}>
                  {c.user_avatar ? (
                    <img
                      key={c.user_avatar}
                      src={getUploadUrl(c.user_avatar)}
                      alt={c.user_nama}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    c.user_nama?.charAt(0)
                  )}
                </div>
                <div className="flex flex-col gap-2 max-w-[85%]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-text-main uppercase tracking-wider">{c.user_nama}</span>
                      {c.user_role === 'superadmin' && (
                        <span className="text-[8px] font-black bg-purple-100 dark:bg-purple-950/20 text-purple-600 px-2 py-1 rounded-lg uppercase tracking-tighter border border-purple-200 dark:border-purple-900/30">S.Admin</span>
                      )}
                      {c.user_role === 'admin' && (
                        <span className="text-[8px] font-black bg-blue-100 dark:bg-blue-950/20 text-blue-600 px-2 py-1 rounded-lg uppercase tracking-tighter border border-blue-200 dark:border-blue-900/30">Petugas</span>
                      )}
                    </div>
                    {(currentUser?.id === c.user_id || currentUser?.role === 'admin' || currentUser?.role === 'superadmin') && (
                      <button onClick={() => handleDeleteComment(c.id)} className="text-red-400 hover:text-red-500 transition-colors">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                  <div className={`p-5 rounded-[24px] text-sm leading-relaxed shadow-sm ${c.user_role === 'superadmin'
                    ? 'bg-bg-app border-l-4 border-purple-500 text-text-main font-medium'
                    : c.user_role === 'admin'
                      ? 'bg-bg-app border-l-4 border-blue-500 text-text-main font-medium'
                      : 'bg-bg-app text-text-muted border border-border-custom'
                    }`}>
                    {c.text}
                  </div>
                  <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">{new Date(c.created_at).toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-20 h-20 rounded-full bg-bg-app flex items-center justify-center border-2 border-dashed border-border-custom">
                  <MessageSquare size={40} className="text-text-muted/20" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-black text-text-main uppercase tracking-tight">Belum Ada Diskusi</h4>
                  <p className="text-xs text-text-muted font-bold">Jadilah yang pertama memberikan tanggapan.</p>
                </div>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-border-custom bg-bg-app/50">
            {currentUser ? (
              <form onSubmit={handleSendComment} className="relative">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={locale === 'id' ? "Tulis tanggapan Anda..." : "Write your response..."}
                  className="w-full pl-6 pr-14 py-5 bg-bg-card border border-border-custom rounded-2xl text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-bold text-text-main shadow-inner"
                />
                <button
                  type="submit"
                  disabled={sendingComment || !newComment.trim()}
                  className="absolute right-2.5 top-2.5 w-11 h-11 bg-btn-solid-bg text-btn-solid-text rounded-xl flex items-center justify-center hover:bg-btn-solid-hover transition-all disabled:opacity-50 shadow-teal active:scale-95"
                >
                  <Send size={20} />
                </button>
              </form>
            ) : (
              <div className="p-6 bg-primary/5 rounded-3xl border border-dashed border-primary/30 flex flex-col items-center gap-4 text-center">
                <p className="text-sm font-bold text-text-main">
                  {locale === 'id' ? 'Ingin ikut memberikan tanggapan?' : 'Want to join the discussion?'}
                </p>
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-dark transition-all"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/daftar"
                    className="px-6 py-2 border border-primary/30 text-primary rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary/10 transition-all"
                  >
                    Daftar
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaporanDetail;

