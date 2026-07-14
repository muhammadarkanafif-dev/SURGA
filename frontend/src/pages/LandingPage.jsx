import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LanguageContext } from '../context/LanguageContext';
import axiosInstance from '../api/axiosInstance';
import { getUploadUrl } from '../utils/mediaUrl';
import { getStatusConfig } from '../constants/laporan';
import {
  MapPin,
  Camera,
  Bell,
  Activity,
  Map as MapIcon,
  ShieldCheck,
  ChevronRight,
  UserPlus,
  FileText,
  Clock,
  Mail,
  Phone,
  Grid
} from 'lucide-react';

export const LandingPage = () => {
  const { t } = useContext(LanguageContext);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const response = await axiosInstance.get('/laporan');
        // Ambil 3 laporan terbaru
        setRecentReports((response.data.data || []).slice(0, 3));
      } catch (error) {
        console.error('Error fetching recent reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  const features = [
    {
      title: "Lokasi GPS",
      desc: "Penentuan lokasi laporan otomatis yang akurat menggunakan koordinat GPS untuk penanganan lebih cepat.",
      icon: MapPin
    },
    {
      title: t('newReport'),
      desc: "Lampirkan bukti foto langsung dari kamera ponsel Anda untuk memberikan gambaran masalah yang lebih jelas.",
      icon: Camera
    },
    {
      title: t('notifications'),
      desc: "Dapatkan pembaruan status laporan secara langsung melalui aplikasi setiap kali ada progres dari admin.",
      icon: Bell
    },
    {
      title: "Status Online",
      desc: "Pantau apakah petugas sedang bertugas atau tidak untuk ekspektasi waktu penyelesaian yang lebih baik.",
      icon: Activity
    },
    {
      title: t('distributionMap'),
      desc: "Visualisasi laporan di seluruh wilayah RW dalam peta interaktif untuk melihat tren permasalahan wilayah.",
      icon: MapIcon
    },
    {
      title: "Terverifikasi",
      desc: "Hanya warga terdaftar yang dapat melapor, menjamin validitas dan mencegah penyalahgunaan platform.",
      icon: ShieldCheck
    },
  ];


  const workflow = [
    { title: t('register'), desc: "Registrasi menggunakan NIK untuk verifikasi domisili warga.", icon: UserPlus },
    { title: t('newReport'), desc: "Tulis aduan, lampirkan foto, dan tandai lokasi kejadian.", icon: FileText },
    { title: "Pantau Status", desc: "Dapatkan pembaruan berkala saat admin memproses laporan.", icon: Activity },
    { title: "Masalah Selesai", desc: "Berikan feedback setelah petugas menyelesaikan masalah Anda.", icon: ShieldCheck },
  ];

  return (
    <div className="bg-bg-app text-text-main transition-colors">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center bg-[#1A1A2E] overflow-hidden" style={{ background: 'linear-gradient(160deg, #1A1A2E 0%, #0F3460 60%, #2DB8A8 100%)' }}>
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-20 relative z-10">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#56DFCF] animate-pulse"></span>
              Platform Resmi Pengaduan RW
            </div>
            <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight font-display tracking-tight">
              {t('landingHeroTitle').split('&')[0]} <br />
              <span className="text-[#56DFCF]">{t('landingHeroTitle').split('&')[1] || 'Aksi Nyata'}</span>
            </h1>
            <p className="text-white/70 text-lg max-w-lg leading-relaxed font-body">
              {t('landingHeroSub')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/laporan/buat" className="flex items-center gap-2 px-6 py-4 bg-btn-solid-bg hover:bg-btn-solid-hover text-btn-solid-text font-bold rounded-md transition-all transform hover:-translate-y-1 shadow-teal">
                {t('reportNow')} <ChevronRight size={18} />
              </Link>
              <Link to="/laporan" className="flex items-center gap-2 px-6 py-4 bg-transparent border border-white/30 hover:bg-white/10 text-white font-bold rounded-md transition-all">
                {t('publicReports')}
              </Link>
            </div>
          </div>
          <div className="hidden lg:block relative">
            <div className="relative z-10 transform hover:scale-105 transition-transform duration-700">
              <img
                src="https://img.freepik.com/premium-photo/3d-isometric-illustration-office-workspace-with-computer-desk-chair-laptop-books-potted-plant_285885-1560.jpg?w=800"
                alt="Illustration"
                className="rounded-3xl shadow-2xl mix-blend-screen opacity-90"
              />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#56DFCF] rounded-full blur-[100px] opacity-20 -z-10"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#3B82F6] rounded-full blur-[100px] opacity-20 -z-10"></div>
          </div>
        </div>
        {/* Background Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-bg-app">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl font-black text-text-main font-display">Fitur Utama SuaraWarga</h2>
            <p className="text-text-muted leading-relaxed font-body">
              Dirancang untuk memudahkan koordinasi antara warga dan pengurus lingkungan dengan teknologi terkini.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="bg-bg-card p-8 rounded-2xl shadow-sm border border-border-custom hover:shadow-xl transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-text-main mb-3">{f.title}</h3>
                  <p className="text-text-muted text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Reports Section */}
      <section className="py-24 bg-bg-card-muted">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-text-main font-display">Laporan Terkini Warga</h2>
              <p className="text-text-muted font-body">Transparansi aduan dari berbagai wilayah RW saat ini.</p>
            </div>
            <Link to="/laporan" className="text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all">
              Lihat Semua Laporan <ChevronRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="h-96 bg-bg-card rounded-2xl border border-border-custom animate-pulse"></div>
              ))
            ) : recentReports.length > 0 ? (
              recentReports.map((r) => (
                <Link key={r.id} to={`/laporan/${r.id}`} className="bg-bg-card rounded-2xl overflow-hidden border border-border-custom shadow-sm hover:shadow-lg transition-all group flex flex-col cursor-pointer">
                  <div className="relative h-48 overflow-hidden bg-bg-app">
                    {r.foto ? (
                      <img src={getUploadUrl(r.foto)} alt={r.judul} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-muted/20">
                        <Grid size={48} />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${getStatusConfig(r.status).bg} ${getStatusConfig(r.status).text} ${getStatusConfig(r.status).border}`}>
                        {getStatusConfig(r.status).badge}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 space-y-4 flex-1 flex flex-col">
                    <span className="text-[10px] font-black tracking-widest text-primary bg-primary/10 px-2 py-1 rounded uppercase w-fit">{r.kategori}</span>
                    <h3 className="text-lg font-bold text-text-main line-clamp-1 group-hover:text-primary transition-colors">
                      {r.judul}
                    </h3>
                    <p className="text-text-muted text-sm line-clamp-2 leading-relaxed italic">{r.deskripsi}</p>
                    <div className="pt-4 mt-auto border-t border-border-custom flex items-center justify-between text-[10px] text-text-muted font-black uppercase tracking-widest">
                      <div className="flex items-center gap-1.5 line-clamp-1">
                        <MapPin size={14} className="text-primary" /> {r.latitude ? `${r.latitude.substring(0, 5)}...` : 'Privat'}
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <Clock size={14} className="text-primary" /> {new Date(r.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-text-muted font-bold bg-bg-card rounded-2xl border border-dashed border-border-custom">
                Belum ada laporan publik tersedia.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-bg-app">
        <div className="container mx-auto px-6">
          <div className="bg-gradient-to-r from-primary-dark to-primary rounded-[32px] p-12 text-center space-y-8 shadow-teal">
            <h2 className="text-4xl font-black text-white font-display">Ayo Bangun Lingkungan Lebih Baik</h2>
            <p className="text-white/80 max-w-2xl mx-auto leading-relaxed">
              Gabung dengan ribuan warga lainnya yang sudah berkontribusi aktif dalam meningkatkan kualitas lingkungan RW mereka.
            </p>
            <Link to="/daftar" className="inline-block px-10 py-4 bg-btn-ghost-bg text-btn-ghost-text hover:bg-btn-ghost-hover font-black rounded-lg hover:shadow-2xl transition-all transform hover:-translate-y-1">
              Daftar Sekarang — Gratis
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
