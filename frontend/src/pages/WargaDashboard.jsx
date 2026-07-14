import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Clock,
  Settings,
  MapPin,
  MessageSquare,
  ChevronRight,
  Maximize2,
  Megaphone
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import { useAuth } from '../hooks/useAuth';
import { LanguageContext } from '../context/LanguageContext';
import { getStatusConfig } from '../constants/laporan';

export const WargaDashboard = () => {
  const { user } = useAuth();
  const { t } = useContext(LanguageContext);

  const [stats, setStats] = useState([
    { label: "Total Laporan Saya", value: 0, badge: "Total", color: "text-text-main" },
    { label: "Sedang Diproses", value: 0, badge: "Proses", color: "text-blue-500 bg-blue-500/10" },
    { label: "Selesai", value: 0, badge: "Selesai", color: "text-emerald-500 bg-emerald-500/10" },
    { label: "Ditolak/Hoax", value: 0, badge: "Ditolak", color: "text-red-500 bg-red-500/10" },
  ]);
  const [myReports, setMyReports] = useState([]);
  const [publicReports, setPublicReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [myRes, publicRes] = await Promise.all([
          axiosInstance.get('/laporan/saya'),
          axiosInstance.get('/laporan')
        ]);

        const myData = myRes.data.data;
        const publicData = publicRes.data.data;

        setMyReports(myData.slice(0, 5));
        setPublicReports(publicData.slice(0, 4));

        // Calculate stats from myData
        const newStats = [...stats];
        newStats[0].value = myData.length;
        newStats[1].value = myData.filter(r => r.status === 'diproses').length;
        newStats[2].value = myData.filter(r => r.status === 'selesai').length;
        newStats[3].value = myData.filter(r => r.status === 'ditolak' || r.status === 'hoax').length;
        setStats(newStats);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-12 dark:bg-bg-app transition-colors">
      {/* Greeting Banner */}
      <section className="bg-gradient-to-r from-[#2DB8A8] to-[#56DFCF] rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-teal">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-black font-display tracking-tight flex items-center gap-2 justify-center md:justify-start">
            {t('welcome')}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-white/80 font-bold text-sm tracking-wide">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • Jakarta, ID</p>
        </div>
        <Link to="/laporan/buat" className="bg-btn-ghost-bg text-btn-ghost-text px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-btn-ghost-hover hover:shadow-2xl transition-all transform active:scale-95 shadow-lg">
          <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center">
            <Plus size={16} />
          </div>
          {t('newReport')}
        </Link>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-bg-card p-6 rounded-3xl border border-border-custom shadow-sm flex flex-col gap-2 relative group hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-bg-app rounded-xl text-text-muted">
                <Clock size={16} />
              </div>
              <span className={`text-[10px] font-black tracking-widest px-2 py-0.5 rounded-lg uppercase ${s.color.includes('bg') ? s.color : 'bg-bg-card-muted text-text-muted'}`}>
                {s.badge}
              </span>
            </div>
            <p className="text-xs font-bold text-text-muted uppercase tracking-wider">{s.label}</p>
            <p className={`text-4xl font-black font-display ${s.color.split(' ')[0]}`}>{s.value}</p>
          </div>
        ))}
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Laporan Saya */}
        <div className="lg:col-span-4 bg-bg-card p-8 rounded-[32px] border border-border-custom shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-text-main font-display">Laporan Saya Terbaru</h2>
            <Link to="/laporan/saya" className="text-xs font-bold text-primary hover:underline uppercase tracking-widest">Semua</Link>
          </div>

          <div className="relative space-y-8 pl-4 min-h-[100px]">
            {myReports.length > 0 ? (
              <>
                <div className="absolute left-[7.5px] top-2 bottom-2 w-0.5 bg-border-custom"></div>
                {myReports.map((r, i) => (
                  <div key={i} className="relative space-y-1">
                    <div className={`absolute -left-[11px] top-1.5 w-3 h-3 rounded-full border-2 border-bg-card ring-2 ring-transparent ${getStatusConfig(r.status).color === 'emerald' ? 'bg-[#56DFCF]' : getStatusConfig(r.status).color === 'blue' ? 'bg-blue-500' : 'bg-red-500'
                      }`}></div>
                    <div className="text-[10px] font-bold text-text-muted">{new Date(r.created_at).toLocaleDateString('id-ID')}</div>
                    <h4 className="text-sm font-bold text-text-main leading-snug">{r.judul}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-text-muted bg-bg-app px-1.5 py-0.5 rounded uppercase tracking-wider">{r.kategori}</span>
                      <Link to={`/laporan/${r.id}`} className="text-[9px] font-black text-primary hover:underline uppercase tracking-wider">Lihat Detail</Link>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <p className="text-xs text-text-muted font-bold italic py-4">Belum ada laporan aktif.</p>
            )}
          </div>
        </div>

        {/* Right: Laporan Publik */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-text-main font-display uppercase tracking-tight">{t('publicReports')}</h2>
            <div className="flex bg-bg-card-muted p-1 rounded-xl">
              <button className="px-4 py-2 bg-bg-card text-text-main shadow-sm rounded-lg text-[10px] font-black uppercase tracking-wider transition-all">Terbaru</button>
              <button className="px-4 py-2 text-[10px] font-black text-text-muted uppercase tracking-wider hover:text-primary transition-all">Terdekat</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publicReports.length > 0 ? publicReports.map((r, i) => (
              <Link key={i} to={`/laporan/${r.id}`} className="bg-bg-card rounded-3xl overflow-hidden border border-border-custom shadow-sm hover:shadow-xl transition-all group cursor-pointer">
                <div className="relative h-44 overflow-hidden bg-bg-app">
                  {r.foto ? (
                    <img src={getUploadUrl(r.foto)} alt={r.judul} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted/30">
                      <Megaphone size={40} />
                    </div>
                  )}
                  <div className={`absolute top-4 right-4 text-[9px] font-black tracking-widest uppercase shadow-sm bg-bg-card/80 backdrop-blur px-2 py-1 rounded border ${getStatusConfig(r.status).border} ${getStatusConfig(r.status).text}`}>
                    {getStatusConfig(r.status).badge}
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[10px] text-text-muted font-bold">
                    <MapPin size={12} className="text-primary" /> {r.latitude ? `${r.latitude}, ${r.longitude}` : 'Lokasi Terproteksi'}
                  </div>
                  <h3 className="text-base font-black text-text-main line-clamp-1 leading-snug group-hover:text-primary transition-colors">{r.judul}</h3>
                  <p className="text-xs text-text-muted italic leading-relaxed line-clamp-2">{r.deskripsi}</p>
                  <div className="pt-4 border-t border-border-custom flex items-center justify-between">
                    <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-1 rounded-lg uppercase tracking-widest">{r.kategori}</span>
                    <span className="text-[10px] font-bold text-text-muted">{new Date(r.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
              </Link>
            )) : (
              <div className="col-span-2 text-center py-20 bg-bg-card rounded-3xl border-2 border-dashed border-border-custom">
                <p className="text-text-muted font-bold">Belum ada laporan publik yang tersedia.</p>
              </div>
            )}
          </div>

          <Link to="/laporan" className="block w-full py-3 bg-bg-card border border-border-custom rounded-xl text-center text-xs font-black text-text-muted uppercase tracking-widest hover:bg-bg-card-muted transition-all">
            Lihat Semua Laporan
          </Link>
        </div>
      </div>

      {/* Peta Sekitar Anda */}
      <section className="bg-bg-card p-6 rounded-3xl border border-border-custom shadow-sm space-y-6">
        <h2 className="text-lg font-black text-text-main font-display">Peta Sekitar Anda</h2>
        <div className="relative h-[400px] rounded-2xl overflow-hidden bg-bg-app border border-border-custom grayscale-[50%] contrast-[1.1]">
          <Link to="/peta" className="absolute top-4 right-4 z-[400] bg-primary text-white p-2 rounded-xl shadow-lg hover:scale-110 transition-transform">
            <Maximize2 size={20} />
          </Link>
          {/* Static leafet map representation for performance, or we can use small Leaflet one if needed */}
          <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center opacity-60">
            <MapPin size={48} className="text-primary animate-bounce" />
            <p className="absolute bottom-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Buka Peta Sebaran Untuk Detail Lokasi Lengkap</p>
          </div>
        </div>
      </section>
    </div>

  );
};

export default WargaDashboard;
