import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, ChevronRight, MessageSquare } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import socket from '../socket/socketClient';
import { getStatusConfig } from '../constants/laporan';

export const LaporanSaya = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyReports = async () => {
      try {
        const response = await axiosInstance.get('/laporan/saya');
        setReports(response.data.data);
      } catch (error) {
        console.error('Error fetching my reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyReports();

    // Listen socket events
    const handleStatusUpdated = (data) => {
      setReports(prev => prev.map(r =>
        r.id === data.reportId ? { ...r, status: data.status } : r
      ));
    };

    const handleNewComment = (data) => {
      setReports(prev => prev.map(r =>
        r.id == data.reportId ? { ...r, komentar_count: (r.komentar_count || 0) + 1 } : r
      ));
    };

    socket.on('status_updated', handleStatusUpdated);
    socket.on('new_comment', handleNewComment);

    return () => {
      socket.off('status_updated', handleStatusUpdated);
      socket.off('new_comment', handleNewComment);
    };
  }, []);


  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#2DB8A8] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 dark:bg-[#1A1A2E] transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-text-main">Laporan Saya</h1>
          <p className="text-sm text-text-muted font-bold">Semua laporan yang Anda kirim</p>
        </div>
        <Link to="/laporan/buat" className="flex items-center gap-2 px-6 py-3 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text font-bold rounded-xl transition-all shadow-teal">
          Buat Laporan Baru
        </Link>
      </div>

      {reports.length > 0 ? (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="bg-bg-card p-6 rounded-2xl border border-border-custom hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusConfig(r.status).bg} ${getStatusConfig(r.status).text} ${getStatusConfig(r.status).border}`}>
                      {getStatusConfig(r.status).badge}
                    </span>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded uppercase">
                      {r.kategori}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-text-main">{r.judul}</h3>
                  <p className="text-sm text-text-muted line-clamp-2">{r.deskripsi}</p>
                  <div className="flex items-center gap-4 text-xs text-text-muted font-bold">
                    <div className="flex items-center gap-1">
                      <Clock size={14} /> {new Date(r.created_at).toLocaleDateString('id-ID')}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare size={14} /> {r.komentar_count || 0}
                    </div>
                    {r.latitude && r.longitude && (
                      <div className="flex items-center gap-1">
                        <MapPin size={14} /> {r.latitude}, {r.longitude}
                      </div>
                    )}
                  </div>
                </div>
                <Link to={`/laporan/${r.id}`} className="flex items-center gap-1 text-primary font-bold hover:underline shrink-0">
                  Lihat Detail <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-bg-card rounded-3xl border border-border-custom shadow-inner">
          <p className="text-text-muted font-bold">Anda belum membuat laporan apapun.</p>
        </div>
      )}
    </div>
  );
};

export default LaporanSaya;
