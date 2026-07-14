import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MessageSquare, ArrowUpRight, MapPin, Grid, List as ListIcon } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import { LanguageContext } from '../context/LanguageContext';
import socket from '../socket/socketClient';
import { getStatusConfig } from '../constants/laporan';

export const LaporanDaftar = () => {
  const { t, locale } = useContext(LanguageContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch reports and settings
    const fetchData = async () => {
      try {
        const [repRes, setRes] = await Promise.all([
          axiosInstance.get('/laporan'),
          axiosInstance.get('/settings')
        ]);
        setReports(repRes.data.data);
        if (setRes.data.data.categories) {
          setCategories(setRes.data.data.categories);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Listen socket events
    const handleNewReport = (newReport) => {
      setReports(prev => [newReport, ...prev]);
    };

    const handleStatusUpdated = (data) => {
      setReports(prev => prev.map(r =>
        r.id === data.reportId ? data.laporan : r
      ));
    };

    const handleNewComment = (data) => {
      setReports(prev => prev.map(r =>
        r.id == data.reportId ? { ...r, komentar_count: (r.komentar_count || 0) + 1 } : r
      ));
    };

    // Connect socket if not connected
    if (!socket.connected) {
      socket.connect();
    }

    socket.on('new_report', handleNewReport);
    socket.on('status_updated', handleStatusUpdated);
    socket.on('new_comment', handleNewComment);

    // Cleanup
    return () => {
      socket.off('new_report', handleNewReport);
      socket.off('status_updated', handleStatusUpdated);
      socket.off('new_comment', handleNewComment);
    };
  }, []);

  const filteredReports = reports.filter(r => {
    const matchesSearch = r.judul.toLowerCase().includes(search.toLowerCase()) ||
      r.deskripsi.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'Semua' || r.kategori === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black font-display text-text-main uppercase tracking-tight">{t('publicReports')}</h1>
          <p className="text-sm text-text-muted font-bold">Pantau transparansi penanganan masalah di sekitar Anda</p>
        </div>
        <div className="flex bg-bg-card-muted p-1 rounded-xl">
          <button className="p-2 bg-bg-card shadow-sm rounded-lg text-text-main"><Grid size={18} /></button>
          <button className="p-2 text-text-muted"><ListIcon size={18} /></button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-center bg-bg-card border border-border-custom p-4 rounded-3xl shadow-sm">
        <div className="relative flex-1 w-full group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <Search size={18} className="text-text-muted group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Cari berdasarkan judul atau isi laporan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 rounded-2xl bg-bg-app border border-border-custom pl-11 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-bold text-text-main"
          />
        </div>

        <div className="flex gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-56 group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Filter size={18} className="text-text-muted group-focus-within:text-primary transition-colors" />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-12 rounded-2xl bg-bg-app border border-border-custom pl-11 pr-10 text-sm focus:outline-none focus:border-primary appearance-none cursor-pointer font-black text-text-muted uppercase tracking-widest"
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-bg-card rounded-[32px] border border-border-custom animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredReports.length > 0 ? filteredReports.map((r) => (
            <Link key={r.id} to={`/laporan/${r.id}`} className="bg-bg-card rounded-[32px] overflow-hidden border border-border-custom shadow-sm hover:shadow-xl transition-all group flex flex-col cursor-pointer">
              <div className="relative h-52 overflow-hidden bg-bg-app text-text-muted/20">
                {r.foto ? (
                  <img src={getUploadUrl(r.foto)} alt={r.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                    <Grid size={48} />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-lg backdrop-blur-md border ${getStatusConfig(r.status).bg} ${getStatusConfig(r.status).text} ${getStatusConfig(r.status).border}`}>
                    {getStatusConfig(r.status).badge}
                  </span>
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col gap-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10px] text-text-muted font-black uppercase tracking-widest">
                    <MapPin size={14} className="text-primary" /> {r.latitude ? `${r.latitude}, ${r.longitude}` : 'Lokasi Terproteksi'}
                  </div>
                  <h3 className="text-lg font-black text-text-main line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {r.judul}
                  </h3>
                  <p className="text-xs text-text-muted italic leading-relaxed line-clamp-3">{r.deskripsi}</p>
                </div>
                <div className="mt-auto pt-6 border-t border-border-custom flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-black text-text-muted uppercase tracking-widest">
                    <MessageSquare size={16} className="text-text-muted" /> {r.komentar_count || 0} {locale === 'id' ? 'Komentar' : 'Comments'}
                  </div>
                  <span className="text-[10px] font-black text-primary bg-primary/10 px-3 py-1.5 rounded-lg uppercase tracking-widest border border-primary/20">{r.kategori}</span>
                </div>
              </div>
            </Link>
          )) : (
            <div className="col-span-full py-24 text-center space-y-6 bg-bg-card rounded-[40px] border-2 border-dashed border-border-custom shadow-inner">
              <Search size={64} className="mx-auto text-border-custom" />
              <div className="space-y-2">
                <h4 className="text-xl font-black text-text-main uppercase tracking-tight">Laporan tidak ditemukan</h4>
                <p className="text-sm text-text-muted font-bold">Coba cari dengan kata kunci lain atau ubah filter.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LaporanDaftar;

