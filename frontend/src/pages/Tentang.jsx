import React, { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { ShieldCheck, Users, MapPin, Megaphone, Clock, CheckCircle2 } from 'lucide-react';

export const Tentang = () => {
  const { t } = useContext(LanguageContext);

  const features = [
    {
      icon: ShieldCheck,
      title: 'Terverifikasi',
      desc: 'Hanya warga terdaftar yang dapat menggunakan platform, menjamin keamanan dan validitas data.'
    },
    {
      icon: Megaphone,
      title: 'Transparan',
      desc: 'Semua laporan dapat dilihat oleh warga lainnya untuk mendorong akuntabilitas bersama.'
    },
    {
      icon: Clock,
      title: 'Real-time',
      desc: 'Pembaruan status laporan dapat diterima secara langsung melalui notifikasi aplikasi.'
    },
    {
      icon: MapPin,
      title: 'Lokasi Akurat',
      desc: 'Dukungan GPS untuk menandai lokasi kejadian dengan presisi tinggi.'
    },
    {
      icon: Users,
      title: 'Kolaboratif',
      desc: 'Fitur diskusi pada setiap laporan untuk memfasilitasi komunikasi antara warga dan petugas.'
    },
    {
      icon: CheckCircle2,
      title: 'Terstruktur',
      desc: 'Alur penanganan laporan yang jelas dari penerimaan hingga penyelesaian masalah.'
    }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 animate-fade-in py-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#1A1A2E] via-[#0F3460] to-[#2DB8A8] rounded-[32px] p-8 md:p-12 lg:p-16 text-center text-white">
        <h1 className="text-4xl lg:text-5xl font-black font-display mb-4 uppercase tracking-tight">Tentang SURGA</h1>
        <p className="text-lg text-white/80 max-w-2xl mx-auto font-medium">
          Platform digital untuk aspirasi dan pengaduan warga yang transparan, akuntabel, dan real-time.
        </p>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-bg-card p-8 rounded-3xl border border-border-custom shadow-sm">
          <h2 className="text-2xl font-black text-text-main mb-4 font-display">Visi Kami</h2>
          <p className="text-text-muted leading-relaxed font-medium">
            Menjadikan lingkungan RW yang lebih aman, nyaman, dan terkoordinasi dengan memanfaatkan teknologi digital untuk memfasilitasi komunikasi antara warga dan pengurus.
          </p>
        </div>
        <div className="bg-bg-card p-8 rounded-3xl border border-border-custom shadow-sm">
          <h2 className="text-2xl font-black text-text-main mb-4 font-display">Misi Kami</h2>
          <ul className="space-y-4 text-text-muted">
            <li className="flex items-start gap-3">
              <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
              <span className="font-medium text-sm">Menyediakan platform yang mudah digunakan untuk melaporkan permasalahan di lingkungan</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
              <span className="font-medium text-sm">Mendorong transparansi dan akuntabilitas dalam penanganan pengaduan warga</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
              <span className="font-medium text-sm">Mempercepat proses penanganan masalah dengan real-time updates</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Features Grid */}
      <section>
        <h2 className="text-3xl font-black text-center text-text-main mb-12 font-display uppercase tracking-tight">Fitur Unggulan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="bg-bg-card p-8 rounded-3xl border border-border-custom hover:shadow-lg transition-all group shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-text-main mb-3 font-display">{f.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed font-medium">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Tentang;
